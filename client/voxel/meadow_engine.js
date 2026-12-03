/**
 * ISLAND OF J370 - 3D World Engine (meadow_engine.js)
 * Merender terrain pulau, jalanan, gedung berlabel, karakter SMT,
 * hologram 3D karakter terpilih, dan hologram 3D SMT terbaik di Pusat Info.
 */

(function initMeadowEngine() {
  if (typeof THREE === 'undefined') {
    console.warn('THREE tidak ditemukan; MeadowEngine berjalan dalam mode stub.');
    window.MeadowEngine = createStubEngine();
    window.IslandEngine = window.MeadowEngine;
    return;
  }

  const state = {
    scene: null,
    camera: null,
    renderer: null,
    clock: new THREE.Clock(),
    raycaster: new THREE.Raycaster(),
    pointer: new THREE.Vector2(),

    structuresGroup: new THREE.Group(),
    roadsGroup: new THREE.Group(),
    charactersGroup: new THREE.Group(),
    hologramGroup: new THREE.Group(),
    topSmtHoloGroup: new THREE.Group(),

    structures: [],
    roads: [],
    characters: [],
    creationEntities: [],
    clickableMeshes: [],
    topSmt: null,
    selectedCharacterId: null,

    walkMode: false,
    walkYaw: 0,
    walkPitch: 0,
    walkPos: new THREE.Vector3(0, 2, 16),
    keysPressed: new Set(),

    isTouchDevice:
      'ontouchstart' in window || (navigator.maxTouchPoints && navigator.maxTouchPoints > 0),
    isLowTierGpu: false,
    animationFrameId: null
  };

  function detectGpuTier(renderer) {
    try {
      const gl = renderer.getContext();
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const gpuName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
      const lowPattern = /mali|adreno\s*[1-5]|powervr|swiftshader|angle.*intel/i;
      state.isLowTierGpu = state.isTouchDevice || lowPattern.test(gpuName);
    } catch (_e) {
      state.isLowTierGpu = state.isTouchDevice;
    }
  }

  function getIslandInlandMargin(x, z) {
    const r = Math.hypot(x, z);
    const maxRadius = 62;
    return Math.max(0, maxRadius - r);
  }

  function getIslandGroundHeight(x, z) {
    const margin = getIslandInlandMargin(x, z);
    if (margin <= 0) return -1.6;
    const edgeFactor = Math.min(1, margin / 10);
    const gentleWave =
      Math.sin(x * 0.08) * Math.cos(z * 0.08) * 0.65 +
      Math.sin(x * 0.19 + z * 0.14) * 0.22;
    return Math.max(0.15, (1.1 + gentleWave) * edgeFactor);
  }

  function getWalkSurfaceHeight(x, z, curFeetY = 0) {
    let groundY = getIslandGroundHeight(x, z);
    for (let i = 0; i < state.creationEntities.length; i++) {
      const ent = state.creationEntities[i];
      if (!ent || !ent.box) continue;
      if (
        x >= ent.box.minX &&
        x <= ent.box.maxX &&
        z >= ent.box.minZ &&
        z <= ent.box.maxZ &&
        ent.box.maxY <= curFeetY + 1.25 &&
        ent.box.maxY > groundY
      ) {
        groundY = ent.box.maxY;
      }
    }
    return groundY;
  }

  function resolveWalkPosition(nextX, nextZ, curFeetY) {
    const clampedR = Math.hypot(nextX, nextZ);
    const maxWalkR = 56;
    let x = nextX;
    let z = nextZ;
    if (clampedR > maxWalkR) {
      const scale = maxWalkR / clampedR;
      x *= scale;
      z *= scale;
    }

    for (let i = 0; i < state.creationEntities.length; i++) {
      const ent = state.creationEntities[i];
      if (!ent || !ent.solid || !ent.box) continue;
      const pad = 0.55;
      const insideX = x > ent.box.minX - pad && x < ent.box.maxX + pad;
      const insideZ = z > ent.box.minZ - pad && z < ent.box.maxZ + pad;
      const belowRoof = curFeetY < ent.box.maxY - 0.35;
      if (insideX && insideZ && belowRoof) {
        const dxMin = Math.abs(x - (ent.box.minX - pad));
        const dxMax = Math.abs(ent.box.maxX + pad - x);
        const dzMin = Math.abs(z - (ent.box.minZ - pad));
        const dzMax = Math.abs(ent.box.maxZ + pad - z);
        const minPen = Math.min(dxMin, dxMax, dzMin, dzMax);
        if (minPen === dxMin) x = ent.box.minX - pad;
        else if (minPen === dxMax) x = ent.box.maxX + pad;
        else if (minPen === dzMin) z = ent.box.minZ - pad;
        else z = ent.box.maxZ + pad;
      }
    }

    const surfaceY = getWalkSurfaceHeight(x, z, curFeetY);
    return { x, z, y: surfaceY };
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
      metalness: 0.35,
      transparent: true,
      opacity: 0.92
    });
  }

  function createTextSprite(text, bgColor = 'rgba(15, 23, 42, 0.85)', textColor = '#f8fafc') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(12, 18, 488, 92, 18);
    ctx.fill();

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(text || '').slice(0, 32), 256, 65);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(6.5, 1.65, 1);
    return sprite;
  }

  function createContributorSignboard(label = 'J370 BOARD', x = 0, z = 11) {
    const group = new THREE.Group();
    const groundY = getIslandGroundHeight(x, z);

    const postGeo = new THREE.BoxGeometry(0.28, 2.4, 0.28);
    const postMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    const leftPost = new THREE.Mesh(postGeo, postMat);
    leftPost.position.set(-1.3, 1.2, 0);
    const rightPost = new THREE.Mesh(postGeo, postMat);
    rightPost.position.set(1.3, 1.2, 0);

    const boardGeo = new THREE.BoxGeometry(3.4, 1.5, 0.22);
    const boardMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    const board = new THREE.Mesh(boardGeo, boardMat);
    board.position.set(0, 2.35, 0);

    const tag = createTextSprite(label, 'rgba(15, 23, 42, 0.92)', '#38bdf8');
    tag.position.set(0, 2.35, 0.2);
    tag.scale.set(3.2, 0.85, 1);

    group.add(leftPost, rightPost, board, tag);
    group.position.set(x, groundY, z);
    return group;
  }

  function createFloatingSkyBanner(text = 'ISLAND OF J370') {
    const sprite = createTextSprite(text, 'rgba(2, 132, 199, 0.85)', '#ffffff');
    sprite.position.set(0, 14.5, -18);
    sprite.scale.set(11, 2.75, 1);
    return sprite;
  }

  function createSmtHologram(smtData) {
    const group = new THREE.Group();
    const title = smtData
      ? `${smtData.code || ''} ${smtData.name || ''} · ${Number(smtData.achievementPct || 0).toFixed(1)}%`
      : 'SMT HOLOGRAM';

    const ringGeo = new THREE.RingGeometry(0.85, 1.15, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.name = 'holo-ring';

    const pillarGeo = new THREE.CylinderGeometry(0.65, 0.85, 1.6, 20, 1, true);
    const pillarMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide
    });
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.y = 0.85;

    const labelSprite = createTextSprite(title.trim(), 'rgba(8, 47, 73, 0.9)', '#67e8f9');
    labelSprite.position.set(0, 2.15, 0);
    labelSprite.scale.set(5.2, 1.3, 1);

    group.add(ring, pillar, labelSprite);
    return group;
  }

  function rebuildRoads(roads) {
    state.roads = Array.isArray(roads) ? roads : [];
    while (state.roadsGroup.children.length > 0) {
      state.roadsGroup.remove(state.roadsGroup.children[0]);
    }

    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x374151,
      roughness: 0.88,
      metalness: 0.06
    });

    state.roads.forEach((road) => {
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

        const segGeo = new THREE.BoxGeometry(width, 0.14, segLen + 0.12);
        const mesh = new THREE.Mesh(segGeo, roadMat);
        mesh.position.set(px, py, pz);
        mesh.rotation.y = angleY;
        mesh.receiveShadow = true;
        state.roadsGroup.add(mesh);
      }
    });
  }

  function rebuildStructures(structures) {
    state.structures = Array.isArray(structures) ? structures : [];
    while (state.structuresGroup.children.length > 0) {
      state.structuresGroup.remove(state.structuresGroup.children[0]);
    }

    state.creationEntities = state.creationEntities.filter((e) => e.kind !== 'structure');

    state.structures.forEach((bldg) => {
      const x = Number(bldg.x || 0);
      const z = Number(bldg.z || 0);
      const w = Number(bldg.w || 9);
      const d = Number(bldg.d || 8);
      const h = Number(bldg.h || 6.5);
      const groundY = getIslandGroundHeight(x, z);

      const bldgGroup = new THREE.Group();
      bldgGroup.position.set(x, groundY, z);

      const colorHex = bldg.color || '#334155';
      const wallMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex),
        roughness: 0.72,
        metalness: 0.1
      });
      const roofMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.65,
        metalness: 0.2
      });

      const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      bodyMesh.position.y = h / 2;
      bodyMesh.castShadow = !state.isLowTierGpu;
      bodyMesh.receiveShadow = true;

      const roofMesh = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.55, d + 0.5), roofMat);
      roofMesh.position.y = h + 0.25;

      const label = createTextSprite(bldg.name || 'Gedung J370', 'rgba(15, 23, 42, 0.88)', '#f8fafc');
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
    while (state.charactersGroup.children.length > 0) {
      state.charactersGroup.remove(state.charactersGroup.children[0]);
    }
    state.clickableMeshes = [];

    const total = state.characters.length;
    state.characters.forEach((ch, idx) => {
      const x = typeof ch.x === 'number' ? ch.x : (idx - (total - 1) / 2) * 7.5;
      const z = typeof ch.z === 'number' ? ch.z : 6;
      const groundY = getIslandGroundHeight(x, z);

      const charGroup = new THREE.Group();
      charGroup.position.set(x, groundY, z);
      charGroup.userData = { character: ch };

      const shirtColor = (ch.avatar && ch.avatar.shirtColor) || 0x2563eb;
      const skinColor = (ch.avatar && ch.avatar.skinColor) || 0xf1c27d;

      const bodyMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.7 });
      const headMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.65 });

      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.5), bodyMat);
      torso.position.y = 1.15;
      torso.castShadow = !state.isLowTierGpu;
      torso.userData = { character: ch };

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.68), headMat);
      head.position.y = 2.1;
      head.castShadow = !state.isLowTierGpu;
      head.userData = { character: ch };

      const nameLabel = createTextSprite(
        `${ch.code ? ch.code + ' · ' : ''}${ch.name || 'SMT'}`,
        'rgba(15, 23, 42, 0.85)',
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
    while (state.topSmtHoloGroup.children.length > 0) {
      state.topSmtHoloGroup.remove(state.topSmtHoloGroup.children[0]);
    }
    if (!state.topSmt) return;

    const infoPosX = 0;
    const infoPosZ = -6.2;
    const groundY = getIslandGroundHeight(infoPosX, infoPosZ) + 0.35;

    const holo = createSmtHologram(state.topSmt);
    holo.position.set(infoPosX, groundY, infoPosZ);
    state.topSmtHoloGroup.add(holo);
  }

  function focusCharacterHologram(character) {
    while (state.hologramGroup.children.length > 0) {
      state.hologramGroup.remove(state.hologramGroup.children[0]);
    }
    if (!character) return;

    const idx = state.characters.findIndex(
      (c) =>
        (character.id && c.id === character.id) ||
        (character.code && c.code === character.code) ||
        (character.name && c.name === character.name)
    );
    const targetChar = idx >= 0 ? state.characters[idx] : character;
    state.selectedCharacterId = targetChar.id || targetChar.code || targetChar.name;

    const x = typeof targetChar.x === 'number' ? targetChar.x : (idx - 1.5) * 7.5;
    const z = typeof targetChar.z === 'number' ? targetChar.z : 6;
    const groundY = getIslandGroundHeight(x, z) + 0.25;

    const holo = createSmtHologram(targetChar.smtData || targetChar);
    holo.position.set(x, groundY, z);
    state.hologramGroup.add(holo);
  }

  function isAnyDialogOpen() {
    const openDialogs = document.querySelectorAll('dialog[open]');
    if (openDialogs && openDialogs.length > 0) return true;
    const holoPanel = document.getElementById('smt-hologram-panel');
    if (holoPanel && !holoPanel.classList.contains('hidden')) return true;
    return false;
  }

  function onPointerDown(ev) {
    if (!state.camera || !state.renderer) return;
    const rect = state.renderer.domElement.getBoundingClientRect();
    const clientX = ev.touches && ev.touches[0] ? ev.touches[0].clientX : ev.clientX;
    const clientY = ev.touches && ev.touches[0] ? ev.touches[0].clientY : ev.clientY;
    if (typeof clientX !== 'number' || typeof clientY !== 'number') return;

    state.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    state.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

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
      if (isAnyDialogOpen()) {
        return;
      }
      if (state.walkMode) {
        state.walkMode = false;
      }
      return;
    }
    state.keysPressed.add(ev.key.toLowerCase());
  }

  function onKeyUp(ev) {
    state.keysPressed.delete(ev.key.toLowerCase());
  }

  function updateWalkMovement(dt) {
    if (!state.walkMode || !state.camera) return;
    const speed = 7.5;
    let moveForward = 0;
    let moveRight = 0;
    if (state.keysPressed.has('w') || state.keysPressed.has('arrowup')) moveForward += 1;
    if (state.keysPressed.has('s') || state.keysPressed.has('arrowdown')) moveForward -= 1;
    if (state.keysPressed.has('d') || state.keysPressed.has('arrowright')) moveRight += 1;
    if (state.keysPressed.has('a') || state.keysPressed.has('arrowleft')) moveRight -= 1;

    if (moveForward !== 0 || moveRight !== 0) {
      const forwardX = Math.sin(state.walkYaw);
      const forwardZ = Math.cos(state.walkYaw);
      const rightX = Math.cos(state.walkYaw);
      const rightZ = -Math.sin(state.walkYaw);

      const vx = (forwardX * moveForward + rightX * moveRight) * speed * dt;
      const vz = (forwardZ * moveForward + rightZ * moveRight) * speed * dt;

      const resolved = resolveWalkPosition(state.walkPos.x + vx, state.walkPos.z + vz, state.walkPos.y);
      state.walkPos.set(resolved.x, resolved.y, resolved.z);
    }

    state.camera.position.set(state.walkPos.x, state.walkPos.y + 1.7, state.walkPos.z);
    state.camera.lookAt(
      state.walkPos.x + Math.sin(state.walkYaw) * 10,
      state.walkPos.y + 1.7 + Math.sin(state.walkPitch) * 10,
      state.walkPos.z + Math.cos(state.walkYaw) * 10
    );
  }

  function animate() {
    state.animationFrameId = window.requestAnimationFrame(animate);
    const dt = Math.min(state.clock.getDelta(), 0.05);
    const elapsed = state.clock.getElapsedTime();

    updateWalkMovement(dt);

    state.hologramGroup.children.forEach((holo) => {
      const ring = holo.getObjectByName('holo-ring');
      if (ring) ring.rotation.z = elapsed * 1.4;
    });

    state.topSmtHoloGroup.children.forEach((holo) => {
      const ring = holo.getObjectByName('holo-ring');
      if (ring) ring.rotation.z = -elapsed * 1.2;
    });

    if (state.renderer && state.scene && state.camera) {
      state.renderer.render(state.scene, state.camera);
    }
  }

  function initScene(containerId = 'canvas-container') {
    if (state.renderer) return;

    const container =
      document.getElementById(containerId) ||
      document.querySelector('[data-3d-container]') ||
      document.body;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    state.scene = new THREE.Scene();
    state.scene.background = new THREE.Color(0x87ceeb);
    state.scene.fog = new THREE.FogExp2(0x87ceeb, 0.008);

    state.camera = new THREE.PerspectiveCamera(55, width / height, 0.2, 240);
    state.camera.position.set(0, 18, 28);
    state.camera.lookAt(0, 1, -4);

    state.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    state.renderer.setSize(width, height);
    state.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, state.isTouchDevice ? 1.5 : 2));
    detectGpuTier(state.renderer);

    container.appendChild(state.renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x3b6e4c, 1.05);
    state.scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
    dirLight.position.set(22, 34, 18);
    state.scene.add(dirLight);

    // Pulau & lautan
    const islandGeo = new THREE.CylinderGeometry(62, 68, 3.5, 48);
    const islandMesh = new THREE.Mesh(islandGeo, buildEndlessGrassMaterial());
    islandMesh.position.y = -1.6;
    islandMesh.receiveShadow = true;
    state.scene.add(islandMesh);

    const oceanGeo = new THREE.PlaneGeometry(360, 360);
    const oceanMesh = new THREE.Mesh(oceanGeo, buildIslandOceanMaterial());
    oceanMesh.rotation.x = -Math.PI / 2;
    oceanMesh.position.y = -1.35;
    state.scene.add(oceanMesh);

    // Papan skor & banner langit
    state.scene.add(createContributorSignboard('ISLAND OF J370', 0, 12));
    state.scene.add(createFloatingSkyBanner('ISLAND OF J370 · SMT & MGR'));

    // Kelompok objek dinamis
    state.scene.add(state.roadsGroup);
    state.scene.add(state.structuresGroup);
    state.scene.add(state.charactersGroup);
    state.scene.add(state.hologramGroup);
    state.scene.add(state.topSmtHoloGroup);

    state.renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', () => {
      if (!state.camera || !state.renderer) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      state.camera.aspect = w / h;
      state.camera.updateProjectionMatrix();
      state.renderer.setSize(w, h);
    });

    animate();
  }

  function createStubEngine() {
    return {
      init: () => {},
      setStructures: () => {},
      setRoads: () => {},
      setCharacters: () => {},
      setTopSmtHologram: () => {},
      focusCharacterHologram: () => {}
    };
  }

  const publicApi = {
    init(containerId) {
      initScene(containerId);
    },
    setStructures(structures) {
      initScene();
      rebuildStructures(structures);
    },
    setRoads(roads) {
      initScene();
      rebuildRoads(roads);
    },
    setCharacters(characters) {
      initScene();
      rebuildCharacters(characters);
    },
    setTopSmtHologram(topSmt) {
      initScene();
      updateTopSmtHologram(topSmt);
    },
    focusCharacterHologram(character) {
      initScene();
      focusCharacterHologram(character);
    },
    setWalkMode(enabled) {
      state.walkMode = Boolean(enabled);
      if (state.walkMode) {
        const groundY = getIslandGroundHeight(state.walkPos.x, state.walkPos.z);
        state.walkPos.y = groundY;
      }
    }
  };

  window.MeadowEngine = publicApi;
  window.IslandEngine = publicApi;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initScene());
  } else {
    initScene();
  }
})();
