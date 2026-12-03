(function (global) {
  'use strict';

  class MeadowEngine {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.options = Object.assign({
        onSelectCreation: null,
        onHoverCreation: null
      }, options);

      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.time = 0;
      this.rafId = null;

      this.camera = {
        x: 0,
        y: 36,
        zoom: 1.0,
        isDragging: false,
        lastX: 0,
        lastY: 0
      };

      this.worldSnapshot = {
        creations: [],
        smtList: [],
        mgrSummary: null,
        meta: {}
      };

      this.buildings = [];
      this.roads = [];
      this.hoveredBuilding = null;
      this.selectedBuilding = null;

      this._bindEvents();
      this.resize();
      this._buildDefaultLayout();
      this.start();
    }

    _bindEvents() {
      if (!this.canvas) return;

      this._onResize = () => this.resize();
      window.addEventListener('resize', this._onResize);

      this.canvas.addEventListener('pointerdown', (e) => {
        this.camera.isDragging = true;
        this.camera.lastX = e.clientX;
        this.camera.lastY = e.clientY;
        this._dragDistance = 0;
        this.canvas.setPointerCapture(e.pointerId);
      });

      this.canvas.addEventListener('pointermove', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;

        if (this.camera.isDragging) {
          const dx = e.clientX - this.camera.lastX;
          const dy = e.clientY - this.camera.lastY;
          this._dragDistance = (this._dragDistance || 0) + Math.hypot(dx, dy);
          this.camera.x += dx;
          this.camera.y += dy;
          this.camera.lastX = e.clientX;
          this.camera.lastY = e.clientY;
          return;
        }

        const hit = this._hitTestBuilding(sx, sy);
        if (hit !== this.hoveredBuilding) {
          this.hoveredBuilding = hit;
          this.canvas.style.cursor = hit ? 'pointer' : 'grab';
          if (typeof this.options.onHoverCreation === 'function') {
            this.options.onHoverCreation(hit ? hit.data : null);
          }
        }
      });

      this.canvas.addEventListener('pointerup', (e) => {
        const wasClick = (this._dragDistance || 0) < 6;
        this.camera.isDragging = false;
        if (this.canvas.hasPointerCapture(e.pointerId)) {
          this.canvas.releasePointerCapture(e.pointerId);
        }

        if (wasClick) {
          const rect = this.canvas.getBoundingClientRect();
          const sx = e.clientX - rect.left;
          const sy = e.clientY - rect.top;
          const hit = this._hitTestBuilding(sx, sy);
          this.selectedBuilding = hit || null;
          if (typeof this.options.onSelectCreation === 'function') {
            this.options.onSelectCreation(hit ? hit.data : null);
          }
        }
      });

      this.canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.08 : 0.92;
        this.camera.zoom = Math.max(0.55, Math.min(2.1, this.camera.zoom * factor));
      }, { passive: false });
    }

    resize() {
      if (!this.canvas) return;
      const rect = this.canvas.parentElement
        ? this.canvas.parentElement.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };

      this.width = Math.max(320, Math.floor(rect.width || window.innerWidth));
      this.height = Math.max(240, Math.floor(rect.height || window.innerHeight));
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      if (this.ctx) {
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      }
    }

    getIslandCliffFactor(theta) {
      const wave1 = Math.sin(theta * 3 + 0.6) * 0.14;
      const wave2 = Math.cos(theta * 5 - 1.1) * 0.08;
      const rawCliff = 0.65 + wave1 + wave2;
      const clamped = Math.max(0, Math.min(1, rawCliff));
      const terracedCliff = Math.round(clamped / 0.42) * 0.42;
      return Math.max(0.18, Math.min(1.0, terracedCliff));
    }

    getIslandGroundHeight(wx, wz) {
      const dist = Math.hypot(wx, wz);
      const radius = 340;
      const normDist = Math.min(1.2, dist / radius);
      const angle = Math.atan2(wz, wx);
      const cliff = this.getIslandCliffFactor(angle);
      const mound = Math.cos(normDist * Math.PI * 0.45) * 28 * cliff;
      const ripple = Math.sin(wx * 0.025) * Math.cos(wz * 0.025) * 3.5;
      return Math.max(-24, mound + ripple);
    }

    _worldToScreen(wx, wy, wz) {
      // Proyeksi isometrik ringan agar jalanan & gedung 2.5D terlihat jelas di pulau
      const isoX = (wx - wz) * 0.82;
      const isoY = (wx + wz) * 0.40 - wy;
      const cx = this.width * 0.5 + this.camera.x;
      const cy = this.height * 0.54 + this.camera.y;
      return {
        x: cx + isoX * this.camera.zoom,
        y: cy + isoY * this.camera.zoom
      };
    }

    _buildDefaultLayout() {
      const sampleCreations = [
        { id: 'hub-j370', nik: 'HUB-J370', name: 'Gedung Pusat Informasi J370', type: 'hub', cluster: 'HUB' }
      ];
      this.applyWorldSnapshot({ creations: sampleCreations });
    }

    applyWorldSnapshot(snapshot = {}) {
      this.worldSnapshot = Object.assign({}, this.worldSnapshot, snapshot);
      const creations = Array.isArray(snapshot.creations) ? snapshot.creations : [];

      const hubItem = creations.find(c => c.type === 'hub' || c.nik === 'HUB-J370') || {
        id: 'hub-j370',
        nik: 'HUB-J370',
        name: 'Gedung Pusat Informasi J370',
        type: 'hub',
        cluster: 'HUB'
      };

      const smtItems = creations.filter(c => c.type !== 'hub' && c.nik !== 'HUB-J370');
      const built = [];

      // Gedung Pusat Informasi J370 di tengah pulau
      const hubPos = { wx: 0, wz: 0 };
      built.push({
        id: hubItem.id || 'hub-j370',
        data: hubItem,
        wx: hubPos.wx,
        wz: hubPos.wz,
        wy: this.getIslandGroundHeight(hubPos.wx, hubPos.wz),
        w: 58,
        d: 44,
        h: 54,
        isHub: true,
        colorRoof: '#e0533c',
        colorWallLeft: '#f3efe6',
        colorWallRight: '#d8d2c5'
      });

      // Susun gedung-gedung SMT dalam cincin blok kota terhubung jalanan
      const count = smtItems.length;
      smtItems.forEach((item, idx) => {
        const ring = idx < 12 ? 0 : 1;
        const ringCap = ring === 0 ? Math.min(count, 12) : Math.max(1, count - 12);
        const indexInRing = ring === 0 ? idx : (idx - 12);
        const angle = (indexInRing / ringCap) * Math.PI * 2 - Math.PI / 2;
        const dist = ring === 0 ? 128 : 215;

        const wx = Math.cos(angle) * dist;
        const wz = Math.sin(angle) * dist * 0.85;
        const wy = this.getIslandGroundHeight(wx, wz);

        const ach = Number(item.clusterAchPct || 0);
        const heightBoost = Math.min(28, Math.max(0, ach * 0.25));

        built.push({
          id: item.id || ('smt-' + item.nik),
          data: item,
          wx,
          wz,
          wy,
          w: 36,
          d: 28,
          h: 30 + heightBoost,
          isHub: false,
          colorRoof: this._clusterRoofColor(item.cluster),
          colorWallLeft: '#ffffff',
          colorWallRight: '#e2e6ec'
        });
      });

      this.buildings = built;
      this._buildRoadNetwork(hubPos, built.filter(b => !b.isHub));
    }

    _clusterRoofColor(cluster) {
      const c = String(cluster || '').toUpperCase();
      if (c.includes('APS')) return '#2b7de9';
      if (c.includes('NEW')) return '#16a34a';
      if (c.includes('RUPA')) return '#d97706';
      return '#4f46e5';
    }

    _buildRoadNetwork(hubPos, smtBuildings) {
      const roads = [];

      // Jalan utama radial dari Hub J370 ke setiap gedung SMT
      smtBuildings.forEach((b) => {
        roads.push({
          from: { wx: hubPos.wx, wz: hubPos.wz },
          to: { wx: b.wx, wz: b.wz },
          width: 11,
          isMain: true
        });
      });

      // Jalan penghubung antar gedung bersebelahan (ring road)
      for (let i = 0; i < smtBuildings.length; i++) {
        const curr = smtBuildings[i];
        const next = smtBuildings[(i + 1) % smtBuildings.length];
        if (next && Math.hypot(curr.wx - next.wx, curr.wz - next.wz) < 150) {
          roads.push({
            from: { wx: curr.wx, wz: curr.wz },
            to: { wx: next.wx, wz: next.wz },
            width: 8,
            isMain: false
          });
        }
      }

      this.roads = roads;
    }

    _hitTestBuilding(sx, sy) {
      // Cek dari depan ke belakang (berdasarkan kedalaman isometrik wx + wz)
      const sorted = [...this.buildings].sort((a, b) => (b.wx + b.wz) - (a.wx + a.wz));
      for (const b of sorted) {
        const basePt = this._worldToScreen(b.wx, b.wy, b.wz);
        const topPt = this._worldToScreen(b.wx, b.wy + b.h, b.wz);
        const halfW = (b.w * 0.85) * this.camera.zoom;
        const left = basePt.x - halfW;
        const right = basePt.x + halfW;
        const top = Math.min(basePt.y, topPt.y) - 18 * this.camera.zoom;
        const bottom = Math.max(basePt.y, topPt.y) + 12 * this.camera.zoom;

        if (sx >= left && sx <= right && sy >= top && sy <= bottom) {
          return b;
        }
      }
      return null;
    }

    start() {
      if (this.rafId) return;
      const tick = (now) => {
        this.time = (now || 0) * 0.001;
        this._render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    _render() {
      if (!this.ctx || !this.width || !this.height) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Latar belakang langit & laut
      const skyGrad = ctx.createLinearGradient(0, 0, 0, this.height);
      skyGrad.addColorStop(0, '#0b192c');
      skyGrad.addColorStop(0.55, '#132e4a');
      skyGrad.addColorStop(1, '#0c2238');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, this.width, this.height);

      // Badan pulau utama
      this._drawIslandBase(ctx);

      // Jaringan jalanan antar gedung
      this._drawRoads(ctx);

      // Gedung-gedung SMT & Hub J370 terurut kedalaman
      const sortedBuildings = [...this.buildings].sort((a, b) => (a.wx + a.wz) - (b.wx + b.wz));
      sortedBuildings.forEach((b) => this._drawBuilding(ctx, b));
    }

    _drawIslandBase(ctx) {
      const steps = 72;
      const baseRadius = 315;

      // Sisi tebing bawah pulau
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const cliff = this.getIslandCliffFactor(theta);
        const r = baseRadius * (0.88 + cliff * 0.14);
        const wx = Math.cos(theta) * r;
        const wz = Math.sin(theta) * r;
        const pt = this._worldToScreen(wx, -26, wz);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.closePath();
      ctx.fillStyle = '#4a3728';
      ctx.fill();

      // Permukaan padang rumput pulau
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        const cliff = this.getIslandCliffFactor(theta);
        const r = baseRadius * (0.88 + cliff * 0.14);
        const wx = Math.cos(theta) * r;
        const wz = Math.sin(theta) * r;
        const wy = this.getIslandGroundHeight(wx, wz);
        const pt = this._worldToScreen(wx, wy, wz);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.closePath();
      ctx.fillStyle = '#3b873e';
      ctx.fill();
      ctx.lineWidth = 2 * this.camera.zoom;
      ctx.strokeStyle = '#5bb450';
      ctx.stroke();
    }

    _drawRoads(ctx) {
      this.roads.forEach((road) => {
        const segments = 12;
        for (let s = 0; s < segments; s++) {
          const t0 = s / segments;
          const t1 = (s + 1) / segments;

          const wx0 = road.from.wx + (road.to.wx - road.from.wx) * t0;
          const wz0 = road.from.wz + (road.to.wz - road.from.wz) * t0;
          const wy0 = this.getIslandGroundHeight(wx0, wz0) + 1.2;

          const wx1 = road.from.wx + (road.to.wx - road.from.wx) * t1;
          const wz1 = road.from.wz + (road.to.wz - road.from.wz) * t1;
          const wy1 = this.getIslandGroundHeight(wx1, wz1) + 1.2;

          const p0 = this._worldToScreen(wx0, wy0, wz0);
          const p1 = this._worldToScreen(wx1, wy1, wz1);

          // Trotoar / tepi jalan
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineCap = 'round';
          ctx.lineWidth = (road.width + 3) * this.camera.zoom;
          ctx.strokeStyle = '#cbd5e1';
          ctx.stroke();

          // Aspal jalan
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineCap = 'round';
          ctx.lineWidth = road.width * this.camera.zoom;
          ctx.strokeStyle = road.isMain ? '#334155' : '#475569';
          ctx.stroke();

          // Garis marka tengah putus-putus
          if (road.isMain && s % 2 === 0) {
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.lineWidth = 1.4 * this.camera.zoom;
            ctx.strokeStyle = '#facc15';
            ctx.stroke();
          }
        }
      });
    }

    _drawBuilding(ctx, b) {
      const z = this.camera.zoom;
      const base = this._worldToScreen(b.wx, b.wy, b.wz);
      const top = this._worldToScreen(b.wx, b.wy + b.h, b.wz);

      const hw = (b.w * 0.5) * z;
      const hd = (b.d * 0.35) * z;
      const hPx = Math.max(12 * z, base.y - top.y);

      const isHovered = this.hoveredBuilding === b;
      const isSelected = this.selectedBuilding === b;

      // Bayangan di tanah
      ctx.beginPath();
      ctx.ellipse(base.x, base.y + 3 * z, hw * 1.15, hd * 0.9, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fill();

      // Dinding kiri
      ctx.beginPath();
      ctx.moveTo(base.x - hw, base.y);
      ctx.lineTo(base.x, base.y + hd);
      ctx.lineTo(base.x, base.y + hd - hPx);
      ctx.lineTo(base.x - hw, base.y - hPx);
      ctx.closePath();
      ctx.fillStyle = b.colorWallLeft;
      ctx.fill();
      ctx.strokeStyle = (isSelected || isHovered) ? '#38bdf8' : '#94a3b8';
      ctx.lineWidth = (isSelected || isHovered) ? 2.2 : 1;
      ctx.stroke();

      // Dinding kanan
      ctx.beginPath();
      ctx.moveTo(base.x, base.y + hd);
      ctx.lineTo(base.x + hw, base.y);
      ctx.lineTo(base.x + hw, base.y - hPx);
      ctx.lineTo(base.x, base.y + hd - hPx);
      ctx.closePath();
      ctx.fillStyle = b.colorWallRight;
      ctx.fill();
      ctx.stroke();

      // Atap
      ctx.beginPath();
      ctx.moveTo(base.x, base.y - hd - hPx);
      ctx.lineTo(base.x + hw, base.y - hPx);
      ctx.lineTo(base.x, base.y + hd - hPx);
      ctx.lineTo(base.x - hw, base.y - hPx);
      ctx.closePath();
      ctx.fillStyle = b.colorRoof;
      ctx.fill();
      ctx.stroke();

      // Label nama gedung
      const label = b.isHub
        ? 'PUSAT INFO J370'
        : String((b.data && (b.data.smtName || b.data.name)) || b.id).replace(/^Gedung\s+/i, '');

      ctx.font = `600 ${Math.max(9, Math.round(10 * z))}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      const labelY = base.y - hPx - 8 * z;
      const textW = ctx.measureText(label).width + 10;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.fillRect(base.x - textW * 0.5, labelY - 10, textW, 14);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, base.x, labelY);
    }
  }

  global.MeadowEngine = MeadowEngine;
})(window);
