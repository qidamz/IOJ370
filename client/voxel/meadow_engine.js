/**
 * ISLAND OF J370 - 3D World Engine (meadow_engine.js)
 * Safe WebView/Mobile rendering for terrain, roads, buildings,
 * character hologram on click, and top SMT hologram at Info Center.
 */

(function initMeadowEngine() {
  if (typeof THREE === 'undefined') {
    const stub = {
      init: function () {},
      setStructures: function () {},
      setRoads: function () {},
      setCharacters: function () {},
      setTopSmtHologram: function () {},
      focusCharacterHologram: function () {},
      setWalkMode: function () {}
    };
    window.MeadowEngine = stub;
    window.IslandEngine = stub;
    return;
  }

  const state = {
    scene: null,
    camera: null,
    renderer: null,
    clock: new THREE.Clock(),
    raycaster: new THREE.Raycaster(),
    pointer: new THREE.Vector2(),

    roadsGroup: new THREE.Group(),
    structuresGroup: new THREE.Group(),
    charactersGroup: new THREE.Group(),
    hologramGroup: new THREE.Group(),
    topSmtHoloGroup: new THREE.Group(),

    roads: [],
    structures: [],
    characters: [],
    creationEntities: [],
    clickableMeshes: [],
    topSmt: null,

    walkMode: false,
    walkYaw: 0,
    walkPitch: 0,
    walkPos: new THREE.Vector3(0, 2, 16),
    keysPressed: new Set(),

    isTouchDevice:
      'ontouchstart' in window || (navigator.maxTouchPoints && navigator.maxTouchPoints > 0),
    isLowTierGpu: false,
    rafId: null,
    initialized: false
  };

  function detectGpuTier(renderer) {
    try {
      const gl = renderer.getContext();
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const gpuName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
      state.isLowTierGpu =
        state.isTouchDevice || /mali|adreno\s*[1-5]|powervr|swiftshader|intel/i.test(gpuName);
    } catch (_e) {
      state.isLowTierGpu = state.isTouchDevice;
    }
  }

  function getIslandInlandMargin(x, z) {
    return Math.max(0, 62 - Math.hypot(x, z));
  }

  function getIslandGroundHeight(x, z) {
    const margin = getIslandInlandMargin(x, z);
    if (margin <= 0) return -1.6;
    const edgeFactor = Math.min(1, margin / 10);
    const wave =
      Math.sin(x * 0.08) * Math.cos(z * 0.08) * 0.65 +
      Math.sin(x * 0.19 + z * 0.14) * 0.22;
    return Math.max(0.15, (1.1 + wave) * edgeFactor);
  }

  function getWalkSurfaceHeight(x, z, curFeetY) {
    let groundY = getIslandGroundHeight(x, z);
    for (let i = 0; i < state.creationEntities.length; i++) {
      const ent = state.creationEntities[i];
      if (!ent || !ent.box) continue;
      if (
        x >= ent.box.minX &&
        x <= ent.box.maxX &&
        z >= ent.box.minZ &&
        z <= ent.box.maxZ &&
        ent.box.maxY <= (curFeetY || 0) + 1.25 &&
        ent.box.maxY > groundY
      ) {
        groundY = ent.box.maxY;
      }
    }
    return groundY;
  }

  function resolveWalkPosition(nextX, nextZ, curFeetY) {
    let x = nextX;
    let z = nextZ;
    const r = Math.hypot(x, z);
    if (r > 56) {
      const s = 56 / r;
      x *= s;
      z *= s;
    }

    for (let i = 0; i < state.creationEntities.length; i++) {
      const ent = state.creationEntities[i];
      if (!ent || !ent.solid || !ent.box) continue;
      const pad = 0.55;
      if (
        x > ent.box.minX - pad &&
        x < ent.box.maxX + pad &&
        z > ent.box.minZ - pad &&
        z < ent.box.maxZ + pad &&
        (curFeetY || 0) < ent.box.maxY - 0.35
      ) {
        const dMinX = Math.abs(x - (ent.box.minX - pad));
        const dMaxX = Math.abs(ent.box.maxX + pad - x);
        const dMinZ = Math.abs(z - (ent.box.minZ - pad));
        const dMaxZ = Math.abs(ent.box.maxZ + pad - z);
        const m = Math.min(dMinX, dMaxX, dMinZ, dMaxZ);
        if (m === dMinX) x = ent.box.minX - pad;
        else if (m === dMaxX) x = ent.box.maxX + pad;
        else if (m === dMinZ) z = ent.box.minZ - pad;
        else z = ent.box.maxZ + pad;
      }
    }

    return { x: x, z: z, y: getWalkSurfaceHeight(x, z, curFeetY) };
  }

  function buildEndlessGrassMaterial() {
    return new THREE.MeshStandardMaterial({
      color: 0x3b873e,
      roughness: 0.9,
      metalness: 0.04
    });
  }

  function buildIslandOceanMaterial() {
    return new THREE.MeshStandardMaterial({
      color: 0x15659c,
      roughness: 0.25,
      metalness: 0.3,
      transparent: true,
      opacity: 0.92
    });
  }

  function createTextSprite(text, bgColor, textColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bgColor || 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(10, 16, 492, 96);

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.75)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 16, 492, 96);

    ctx.fillStyle = textColor || '#f8fafc';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(text || '').slice(0, 34), 256, 65);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(6.5, 1.65, 1);
    return sprite;
  }

  function createContributorSignboard(label, x, z) {
    const px = typeof x === 'number' ? x : 0;
    const pz = typeof z === 'number' ? z : 12;
    const group = new THREE.Group();
    const groundY = getIslandGroundHeight(px, pz);

    const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.4, 0.28), postMat);
    leftPost.position.set(-1.3, 1.2, 0);
    const rightPost = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.4, 0.28), postMat);
    rightPost.position.set(1.3, 1.2, 0);

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 1.5, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    board.position.set(0, 2.35, 0);

    const tag = createTextSprite(label || 'ISLAND OF J370', 'rgba(15, 23, 42, 0.95)', '#38bdf8');
    tag.position.set(0, 2.35, 0.2);
    tag.scale.set(3.2, 0.85, 1);

    group.add(leftPost, rightPost, board, tag);
    group.position.set(px, groundY, pz);
    return group;
  }

  function createFloatingSkyBanner(text) {
    const sprite = createTextSprite(text || 'ISLAND OF J370', 'rgba(2, 132, 199, 0.88)', '#ffffff');
    sprite.position.set(0, 14.5, -18);
    sprite.scale.set(11, 2.75, 1);
    return sprite;
  }

  function createSmtHologram(smtData) {
    const group = new THREE.Group();
    const pct = smtData && typeof smtData.achievementPct === 'number'
      ? smtData.achievementPct.toFixed(1) + '%'
      : '0.0%';
    const title = smtData
      ? `${smtData.code || ''} ${smtData.name || ''} · ${pct}`.trim()
      : 'SMT HOLOGRAM';

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.85, 1.15, 32),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.name = 'holo-ring';

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.85, 1.6, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide
      })
    );
    pillar.position.y = 0.85;

    const label = createTextSprite(title, 'rgba(8, 47, 73, 0.92)', '#67e8f9');
    label.position.set(0, 2.15, 0);
    label.scale.set(5.4, 1.35, 1);

    group.add(ring, pillar, label);
    return group;
  }

  function clearGroup(grp) {
    while (grp.children.length > 0) {
      grp.remove(grp.children[0]);
    }
  }

  function rebuildRoads(roads) {
    state.roads = Array.isArray(roads) ? roads : [];
    clearGroup(state.roadsGroup);

    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x374151,
      roughness: 0.88,
      metalness: 0.06
    });

    state.roads.forEach(function (road) {
      const fx = Number(road.fromX || 0);
      const fz = Number(road.fromZ || 0);
      const tx = Number(road.toX || 0);
      const tz = Number(road.toZ || 0);
      const width = Number(road.width || 4.6);

      const dx = tx - fx;
      const dz = tz - fz;
      const length = Math.max(1, Math.hypot(dx, dz));
      const segments = Math.max(6, Math.ceil(length / 2.5));
      const segLen = length / segments;
      const angleY = Math.atan2(dx, dz);

      for (let i = 0; i < segments; i++) {
        const t = (i + 0.5) / segments;
        const px = fx + dx * t;
        const pz = fz + dz * t;
        const py = getIslandGroundHeight(px, pz) + 0.06;

        const segMesh = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, segLen + 0.12), roadMat);
        segMesh.position.set(px, py, pz);
        segMesh.rotation.y = angleY;
        segMesh.receiveShadow = true;
        state.roadsGroup.add(segMesh);
      }
    });
  }

  function rebuildStructures(structures) {
    state.structures = Array.isArray(structures) ? structures : [];
    clearGroup(state.structuresGroup);
    state.creationEntities = state.creationEntities.filter(function (e) {
      return e.kind !== 'structure';
    });

    state.structures.forEach(function (bldg) {
      const x = Number(bldg.x || 0);
      const z = Number(bldg.z || 0);
      const w = Number(bldg.w || 9);
      const d = Number(bldg.d || 8);
      const h = Number(bldg.h || 6.5);
      const groundY = getIslandGroundHeight(x, z);

      const bldgGroup = new THREE.Group();
      bldgGroup.position.set(x, groundY, z);

      let wallColor = 0x334155;
      try {
        wallColor = new THREE.Color(bldg.color || '#334155');
      } catch (_e) {
        wallColor = 0x334155;
      }

      const bodyMesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.72, metalness: 0.1 })
      );
      bodyMesh.position.y = h / 2;
      bodyMesh.receiveShadow = true;

      const roofMesh = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.5, 0.55, d + 0.5),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.2 })
      );
      roofMesh.position.y = h + 0.25;

      const label = createTextSprite(bldg.name || 'Gedung J370', 'rgba(15, 23, 42, 0.9)', '#f8fafc');
      label.position.set(0, h + 1.55, 0);

      bldgGroup.add(bodyMesh, roofMesh, label);
      state.structuresGroup.add(bldgGroup);

      state.creationEntities.push({
        id: bldg.id || bldg.name,
        kind: 'structure',
        solid: true,
        box: {
          minX: x - w / 2,
          maxX: x + w / 2,
          minZ: z - d / 2,
          maxZ: z + d / 2,
          maxY: groundY + h + 0.5
        }
      });
    });
  }

  function rebuildCharacters(characters) {
    state.characters = Array.isArray(characters) ? characters : [];
    clearGroup(state.charactersGroup);
    state.clickableMeshes = [];

    const total = state.characters.length;
    state.characters.forEach(function (ch, idx) {
      const x = typeof ch.x === 'number' ? ch.x : (idx - (total - 1) / 2) * 7.5;
      const z = typeof ch.z === 'number' ? ch.z : 6;
      const groundY = getIslandGroundHeight(x, z);

      const charGroup = new THREE.Group();
      charGroup.position.set(x, groundY, z);

      const shirtColor = (ch.avatar && ch.avatar.shirtColor) || 0x2563eb;
      const skinColor = (ch.avatar && ch.avatar.skinColor) || 0xf1c27d;

      const torso = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1.1, 0.5),
        new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.7 })
      );
      torso.position.y = 1.15;
      torso.userData = { character: ch };

      const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.68, 0.68),
        new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.65 })
      );
      head.position.y = 2.1;
      head.userData = { character: ch };

      const nameLabel = createTextSprite(
        (ch.code ? ch.code + ' · ' : '') + (ch.name || 'SMT'),
        'rgba(15, 23, 42, 0.88)',
        '#fde68a'
      );
      nameLabel.position.set(0, 2.95, 0);
      nameLabel.scale.set(4.2, 1.05, 1);

      charGroup.add(torso, head, nameLabel);
      state.charactersGroup.add(charGroup);
      state.clickableMeshes.push(torso, head);
    });
  }

  function updateTopSmtHologram(topSmt) {
    state.topSmt = topSmt || null;
    clearGroup(state.topSmtHoloGroup);
    if (!state.topSmt) return;

    const px = 0;
    const pz = -6.2;
    const py = getIslandGroundHeight(px, pz) + 0.35;
    const holo = createSmtHologram(state.topSmt);
    holo.position.set(px, py, pz);
    state.topSmtHoloGroup.add(holo);
  }

  function focusCharacterHologram(character) {
    clearGroup(state.hologramGroup);
    if (!character) return;

    const idx = state.characters.findIndex(function (c) {
      return (
        (character.id && c.id === character.id) ||
        (character.code && c.code === character.code) ||
        (character.name && c.name === character.name)
      );
    });
    const target = idx >= 0 ? state.characters[idx] : character;
    const x = typeof target.x === 'number' ? target.x : (idx - 1.5) * 7.5;
    const z = typeof target.z === 'number' ? target.z : 6;
    const y = getIslandGroundHeight(x, z) + 0.25;

    const holo = createSmtHologram(target.smtData || target);
    holo.position.set(x, y, z);
    state.hologramGroup.add(holo);
  }

  function isAnyDialogOpen() {
    if (document.querySelectorAll('dialog[open]').length > 0) return true;
    const panel = document.getElementById('smt-hologram-panel');
    if (panel && !panel.classList.contains('hidden')) return true;
    return false;
  }

  function onPointerDown(ev) {
    if (!state.camera || !state.renderer) return;
    const rect = state.renderer.domElement.getBoundingClientRect();
    const cx = ev.touches && ev.touches[0] ? ev.touches[0].clientX : ev.clientX;
    const cy = ev.touches && ev.touches[0] ? ev.touches[0].clientY : ev.clientY;
    if (typeof cx !== 'number' || typeof cy !== 'number' || rect.width <= 0 || rect.height <= 0) {
      return;
    }

    state.pointer.x = ((cx - rect.left) / rect.width) * 2 - 1;
    state.pointer.y = -((cy - rect.top) / rect.height) * 2 + 1;

    state.raycaster.setFromCamera(state.pointer, state.camera);
    const hits = state.raycaster.intersectObjects(state.clickableMeshes, true);
    if (hits && hits.length > 0) {
      const hitChar = hits[0].object.userData && hits[0].object.userData.character;
      if (hitChar) {
        focusCharacterHologram(hitChar);
        window.dispatchEvent(new CustomEvent('j370:character-click', { detail: hitChar }));
      }
    }
  }

  function onKeyDown(ev) {
    if (ev.key === 'Escape') {
      if (isAnyDialogOpen()) return;
      state.walkMode = false;
      return;
    }
    state.keysPressed.add(String(ev.key || '').toLowerCase());
  }

  function onKeyUp(ev) {
    state.keysPressed.delete(String(ev.key || '').toLowerCase());
  }

  function updateWalkMovement(dt) {
    if (!state.walkMode || !state.camera) return;
    const speed = 7.5;
    let mf = 0;
    let mr = 0;
    if (state.keysPressed.has('w') || state.keysPressed.has('arrowup')) mf += 1;
    if (state.keysPressed.has('s') || state.keysPressed.has('arrowdown')) mf -= 1;
    if (state.keysPressed.has('d') || state.keysPressed.has('arrowright')) mr += 1;
    if (state.keysPressed.has('a') || state.keysPressed.has('arrowleft')) mr -= 1;

    if (mf !== 0 || mr !== 0) {
      const fx = Math.sin(state.walkYaw);
      const fz = Math.cos(state.walkYaw);
      const rx = Math.cos(state.walkYaw);
      const rz = -Math.sin(state.walkYaw);
      const res = resolveWalkPosition(
        state.walkPos.x + (fx * mf + rx * mr) * speed * dt,
        state.walkPos.z + (fz * mf + rz * mr) * speed * dt,
        state.walkPos.y
      );
      state.walkPos.set(res.x, res.y, res.z);
    }

    state.camera.position.set(state.walkPos.x, state.walkPos.y + 1.7, state.walkPos.z);
    state.camera.lookAt(
      state.walkPos.x + Math.sin(state.walkYaw) * 10,
      state.walkPos.y + 1.7 + Math.sin(state.walkPitch) * 10,
      state.walkPos.z + Math.cos(state.walkYaw) * 10
    );
  }

  function animate() {
    state.rafId = window.requestAnimationFrame(animate);
    try {
      const dt = Math.min(state.clock.getDelta(), 0.05);
      const elapsed = state.clock.getElapsedTime();

      updateWalkMovement(dt);

      state.hologramGroup.children.forEach(function (holo) {
        const ring = holo.getObjectByName('holo-ring');
        if (ring) ring.rotation.z = elapsed * 1.4;
      });

      state.topSmtHoloGroup.children.forEach(function (holo) {
        const ring = holo.getObjectByName('holo-ring');
        if (ring) ring.rotation.z = -elapsed * 1.2;
      });

      if (state.renderer && state.scene && state.camera) {
        state.renderer.render(state.scene, state.camera);
      }
    } catch (_e) {
      // Keep RAF alive even if a single frame hits a transient issue
    }
  }

  function initScene(containerId) {
    if (state.initialized) return;
    state.initialized = true;

    const container =
      document.getElementById(containerId || 'canvas-container') ||
      document.querySelector('[data-3d-container]') ||
      document.body;

    const width = Math.max(1, container.clientWidth || window.innerWidth || 360);
    const height = Math.max(1, container.clientHeight || window.innerHeight || 640);

    state.scene = new THREE.Scene();
    state.scene.background = new THREE.Color(0x87ceeb);
    state.scene.fog = new THREE.FogExp2(0x87ceeb, 0.007);

    state.camera = new THREE.PerspectiveCamera(55, width / height, 0.2, 260);
    state.camera.position.set(0, 18, 28);
    state.camera.lookAt(0, 1, -4);

    state.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    state.renderer.setSize(width, height);
    state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, state.isTouchDevice ? 1.5 : 2));
    detectGpuTier(state.renderer);

    container.appendChild(state.renderer.domElement);

    state.scene.add(new THREE.HemisphereLight(0xffffff, 0x3b6e4c, 1.05));
    const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
    dirLight.position.set(22, 34, 18);
    state.scene.add(dirLight);

    const island = new THREE.Mesh(new THREE.CylinderGeometry(62, 68, 3.5, 48), buildEndlessGrassMaterial());
    island.position.y = -1.6;
    island.receiveShadow = true;
    state.scene.add(island);

    const ocean = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), buildIslandOceanMaterial());
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -1.35;
    state.scene.add(ocean);

    state.scene.add(createContributorSignboard('ISLAND OF J370', 0, 12));
    state.scene.add(createFloatingSkyBanner('ISLAND OF J370 · SMT & MGR'));

    state.scene.add(state.roadsGroup);
    state.scene.add(state.structuresGroup);
    state.scene.add(state.charactersGroup);
    state.scene.add(state.hologramGroup);
    state.scene.add(state.topSmtHoloGroup);

    state.renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', function () {
      if (!state.camera || !state.renderer) return;
      const w = Math.max(1, container.clientWidth || window.innerWidth || 360);
      const h = Math.max(1, container.clientHeight || window.innerHeight || 640);
      state.camera.aspect = w / h;
      state.camera.updateProjectionMatrix();
      state.renderer.setSize(w, h);
    });

    animate();
  }

  const publicApi = {
    init: function (containerId) {
      initScene(containerId);
    },
    setStructures: function (structures) {
      initScene();
      rebuildStructures(structures);
    },
    setRoads: function (roads) {
      initScene();
      rebuildRoads(roads);
    },
    setCharacters: function (characters) {
      initScene();
      rebuildCharacters(characters);
    },
    setTopSmtHologram: function (topSmt) {
      initScene();
      updateTopSmtHologram(topSmt);
    },
    focusCharacterHologram: function (character) {
      initScene();
      focusCharacterHologram(character);
    },
    setWalkMode: function (enabled) {
      state.walkMode = Boolean(enabled);
      if (state.walkMode) {
        state.walkPos.y = getIslandGroundHeight(state.walkPos.x, state.walkPos.z);
      }
    }
  };

  window.MeadowEngine = publicApi;
  window.IslandEngine = publicApi;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initScene();
    });
  } else {
    initScene();
  }
})();
