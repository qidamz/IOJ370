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
      this.selectedNik = null;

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
          if (hit) {
            this.selectedBuilding = hit;
            this.selectedNik = hit.data && hit.data.nik ? hit.data.nik : null;
            if (typeof this.options.onSelectCreation === 'function') {
              this.options.onSelectCreation(hit.data);
            }
          }
        }
      });

      this.canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.08 : 0.92;
        this.camera.zoom = Math.max(0.6, Math.min(1.8, this.camera.zoom * factor));
      }, { passive: false });
    }

    resize() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(320, rect.width || window.innerWidth);
      this.height = Math.max(240, rect.height || window.innerHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      if (this.ctx) {
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      }
    }

    setSelectedNik(nik) {
      this.selectedNik = nik || null;
      const found = this.buildings.find(b => String(b.data && b.data.nik) === String(nik));
      if (found) this.selectedBuilding = found;
    }

    applyWorldSnapshot(world) {
      if (!world || typeof world !== 'object') return;
      this.worldSnapshot = Object.assign({}, this.worldSnapshot, world);
      this._rebuildBuildingsAndRoads();
    }

    _buildDefaultLayout() {
      const fallbackCreations = [
        { id: 'pusat-informasi-j370', nik: 'HUB-J370', name: 'Pusat Informasi J370', type: 'hub' },
        { id: 'smt-building-SMT-001', nik: 'SMT-001', name: 'SMT Alpha J370', type: 'smt' }
      ];
      this.worldSnapshot.creations = fallbackCreations;
      this._rebuildBuildingsAndRoads();
    }

    _rebuildBuildingsAndRoads() {
      const creations = Array.isArray(this.worldSnapshot.creations) && this.worldSnapshot.creations.length
        ? this.worldSnapshot.creations
        : [{ id: 'pusat-informasi-j370', nik: 'HUB-J370', name: 'Pusat Informasi J370', type: 'hub' }];

      const hubItem = creations.find(c => c.type === 'hub' || c.nik === 'HUB-J370') || {
        id: 'pusat-informasi-j370',
        nik: 'HUB-J370',
        name: 'Pusat Informasi J370',
        type: 'hub'
      };

      const smtItems = creations.filter(c => c.type !== 'hub' && c.nik !== 'HUB-J370');
      const built = [];

      // Gedung Hub utama (Info Akun MGR)
      built.push({
        id: hubItem.id || 'pusat-informasi-j370',
        wx: 0,
        wz: -75,
        w: 96,
        h: 58,
        color: '#0ea5e9',
        roofColor: '#38bdf8',
        data: hubItem
      });

      // Gedung SMT diatur rapi melingkar/grid di sekitar jalanan utama
      const cols = Math.max(1, Math.min(4, Math.ceil(Math.sqrt(Math.max(1, smtItems.length)))));
      const spacingX = 128;
      const spacingZ = 104;
      const startX = -((cols - 1) * spacingX) / 2;

      smtItems.forEach((item, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const wx = startX + col * spacingX;
        const wz = 25 + row * spacingZ;
        const achieved = Boolean(item.smtAccount && item.smtAccount.meets8020);

        built.push({
          id: item.id || ('smt-' + idx),
          wx: wx,
          wz: wz,
          w: 76,
          h: 46,
          color: achieved ? '#10b981' : '#f59e0b',
          roofColor: achieved ? '#34d399' : '#fbbf24',
          data: item
        });
      });

      this.buildings = built;

      // Jaringan jalanan menghubungkan Hub ke jalur utama dan setiap gedung SMT
      const roads = [
        { from: { wx: 0, wz: -75 }, to: { wx: 0, wz: -15 } }
      ];
      built.slice(1).forEach((b) => {
        roads.push({ from: { wx: 0, wz: -15 }, to: { wx: b.wx, wz: -15 } });
        roads.push({ from: { wx: b.wx, wz: -15 }, to: { wx: b.wx, wz: b.wz } });
      });
      this.roads = roads;
    }

    _worldToScreen(wx, wz) {
      const cx = this.width * 0.5 + this.camera.x;
      const cy = this.height * 0.42 + this.camera.y;
      return {
        x: cx + wx * this.camera.zoom,
        y: cy + wz * this.camera.zoom
      };
    }

    _hitTestBuilding(sx, sy) {
      for (let i = this.buildings.length - 1; i >= 0; i--) {
        const b = this.buildings[i];
        const pos = this._worldToScreen(b.wx, b.wz);
        const bw = b.w * this.camera.zoom;
        const bh = b.h * this.camera.zoom;
        if (sx >= pos.x - bw * 0.5 && sx <= pos.x + bw * 0.5 && sy >= pos.y - bh * 0.65 && sy <= pos.y + bh * 0.35) {
          return b;
        }
      }
      return null;
    }

    start() {
      if (this.rafId) return;
      const loop = () => {
        this.time += 0.016;
        this.render();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    destroy() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      window.removeEventListener('resize', this._onResize);
    }

    render() {
      if (!this.ctx) return;
      const ctx = this.ctx;

      // Latar belakang pulau & laut
      const grad = ctx.createLinearGradient(0, 0, 0, this.height);
      grad.addColorStop(0, '#071324');
      grad.addColorStop(1, '#0c243c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);

      // Daratan pulau
      const islandCenter = this._worldToScreen(0, 45);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(
        islandCenter.x,
        islandCenter.y,
        340 * this.camera.zoom,
        215 * this.camera.zoom,
        0,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = '#134e4a';
      ctx.fill();
      ctx.lineWidth = 3 * this.camera.zoom;
      ctx.strokeStyle = '#2dd4bf';
      ctx.stroke();
      ctx.restore();

      // Gambar jalanan / jalur
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      this.roads.forEach((r) => {
        const p1 = this._worldToScreen(r.from.wx, r.from.wz);
        const p2 = this._worldToScreen(r.to.wx, r.to.wz);

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineWidth = 14 * this.camera.zoom;
        ctx.strokeStyle = '#334155';
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineWidth = 2 * this.camera.zoom;
        ctx.setLineDash([8 * this.camera.zoom, 8 * this.camera.zoom]);
        ctx.strokeStyle = '#eab308';
        ctx.stroke();
        ctx.setLineDash([]);
      });
      ctx.restore();

      // Gambar gedung & hologram di atas atap
      this.buildings.forEach((b) => {
        const pos = this._worldToScreen(b.wx, b.wz);
        const bw = b.w * this.camera.zoom;
        const bh = b.h * this.camera.zoom;
        const isSelected = (this.selectedNik && b.data && String(b.data.nik) === String(this.selectedNik)) ||
          this.selectedBuilding === b;
        const isHovered = this.hoveredBuilding === b;

        ctx.save();

        // Badan gedung
        ctx.fillStyle = b.color;
        ctx.fillRect(pos.x - bw * 0.5, pos.y - bh * 0.45, bw, bh * 0.75);

        // Atap gedung
        ctx.fillStyle = b.roofColor;
        ctx.beginPath();
        ctx.moveTo(pos.x - bw * 0.56, pos.y - bh * 0.45);
        ctx.lineTo(pos.x, pos.y - bh * 0.85);
        ctx.lineTo(pos.x + bw * 0.56, pos.y - bh * 0.45);
        ctx.closePath();
        ctx.fill();

        if (isSelected || isHovered) {
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#ffffff';
          ctx.strokeRect(pos.x - bw * 0.52, pos.y - bh * 0.47, bw * 1.04, bh * 0.79);
        }

        // Hologram mengambang di atas gedung SMT terpilih
        if (b.data && b.data.smtAccount && isSelected) {
          const bob = Math.sin(this.time * 3) * 4;
          const totalVal = Number(b.data.smtAccount.totalActualSmt || 0);
          const holoText = 'SMT: Rp ' + Math.round(totalVal).toLocaleString('id-ID');
          ctx.font = `bold ${Math.max(10, Math.round(11 * this.camera.zoom))}px Inter, sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(14, 165, 233, 0.25)';
          ctx.fillRect(pos.x - 68, pos.y - bh * 1.15 + bob - 12, 136, 18);
          ctx.fillStyle = '#7dd3fc';
          ctx.fillText(holoText, pos.x, pos.y - bh * 1.15 + bob + 1);
        }

        // Label nama gedung
        ctx.font = `bold ${Math.max(10, Math.round(11 * this.camera.zoom))}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(b.data && b.data.name ? b.data.name : b.id, pos.x, pos.y + bh * 0.48);

        ctx.restore();
      });
    }
  }

  global.MeadowEngine = MeadowEngine;
})(window);
