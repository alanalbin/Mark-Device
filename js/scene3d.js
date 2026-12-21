/* ============================================================================
   MARK DEVICE — Interactive 3D Background Canvas Engine
   Zero-dependency, offline-safe, 60fps 3D projection with mouse & scroll depth
   ============================================================================ */

(function () {
  "use strict";

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  const canvas = document.getElementById("bg3dCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Camera & pointer state
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false };
  let scrollProgress = 0;
  let smoothScroll = 0;
  let time = 0;

  // 3D wireframe box geometry (unit cube centered at 0)
  const CUBE_VERTS = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1],  [1, -1, 1],  [1, 1, 1],  [-1, 1, 1]
  ];
  const CUBE_EDGES = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7]
  ];

  // Floating 3D packaging carton wireframes
  const boxes = [];
  const BOX_COUNT = 14;
  for (let i = 0; i < BOX_COUNT; i++) {
    const spreadX = 1100;
    const spreadY = 760;
    boxes.push({
      x: (Math.random() - 0.5) * spreadX * 1.4,
      y: (Math.random() - 0.5) * spreadY * 1.2,
      z: 220 + Math.random() * 900,
      size: 26 + Math.random() * 54,
      sx: 0.9 + Math.random() * 0.55,
      sy: 0.7 + Math.random() * 0.5,
      sz: 0.8 + Math.random() * 0.6,
      rx: Math.random() * Math.PI * 2,
      ry: Math.random() * Math.PI * 2,
      vrx: (Math.random() - 0.5) * 0.0055,
      vry: (Math.random() - 0.5) * 0.007,
      accent: i % 3 === 0 ? "orange" : "blue",
      drift: 0.3 + Math.random() * 0.7
    });
  }

  // Interconnected 3D engineering precision nodes
  const nodes = [];
  const NODE_COUNT = 44;
  for (let i = 0; i < NODE_COUNT; i++) {
    nodes.push({
      x: (Math.random() - 0.5) * 1450,
      y: (Math.random() - 0.5) * 900,
      z: 180 + Math.random() * 880,
      r: 1.6 + Math.random() * 2.1,
      accent: i % 4 === 0,
      phase: Math.random() * Math.PI * 2
    });
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updateScroll() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  }

  function rotatePoint(x, y, z, rx, ry) {
    // Rotate around Y
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    // Rotate around X
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const y2 = y * cx - z1 * sx;
    const z2 = y * sx + z1 * cx;
    return [x1, y2, z2];
  }

  function project(x, y, z, camYaw, camPitch, camZOffset) {
    const fov = 720;
    const pz = z - camZOffset;
    if (pz < 40) return null;
    const [rx, ry, rz] = rotatePoint(x, y, pz, camPitch, camYaw);
    if (rz < 40) return null;
    const scale = fov / rz;
    return {
      x: width * 0.5 + rx * scale,
      y: height * 0.5 + ry * scale,
      s: scale,
      z: rz
    };
  }

  function renderFrame() {
    time += 0.012;
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    smoothScroll += (scrollProgress - smoothScroll) * 0.07;

    ctx.clearRect(0, 0, width, height);

    const camYaw = pointer.x * 0.14 + Math.sin(time * 0.35) * 0.025 + (smoothScroll - 0.5) * 0.18;
    const camPitch = pointer.y * 0.10 + Math.cos(time * 0.28) * 0.02;
    const camZOffset = smoothScroll * 160;

    // 1. Subtle 3D tilted floor grid plane at bottom
    ctx.save();
    const gridLines = 14;
    const gridSpan = 1350;
    const floorY = 390 - smoothScroll * 90;
    ctx.lineWidth = 1;
    for (let i = -gridLines / 2; i <= gridLines / 2; i++) {
      const gx = (i / (gridLines / 2)) * (gridSpan * 0.55);
      const a = project(gx, floorY, 180, camYaw * 0.65, camPitch * 0.55, 0);
      const b = project(gx, floorY, 1180, camYaw * 0.65, camPitch * 0.55, 0);
      if (a && b) {
        const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        grad.addColorStop(0, "rgba(19, 57, 139, 0.10)");
        grad.addColorStop(1, "rgba(19, 57, 139, 0.0)");
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    for (let j = 0; j < 9; j++) {
      const gz = 210 + j * 115;
      const a = project(-gridSpan * 0.55, floorY, gz, camYaw * 0.65, camPitch * 0.55, 0);
      const b = project(gridSpan * 0.55, floorY, gz, camYaw * 0.65, camPitch * 0.55, 0);
      if (a && b) {
        const alpha = Math.max(0, 0.095 - j * 0.01);
        ctx.strokeStyle = `rgba(19, 57, 139, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 2. Project 3D precision nodes & draw proximity connections
    const projectedNodes = [];
    for (const n of nodes) {
      const ny = n.y + Math.sin(time * 0.8 + n.phase) * 18 - smoothScroll * 80;
      let nz = ((n.z - camZOffset * 0.6 + 900) % 920) + 160;
      const p = project(n.x, ny, nz, camYaw, camPitch, 0);
      if (p && p.x > -80 && p.x < width + 80 && p.y > -80 && p.y < height + 80) {
        projectedNodes.push({ ...p, r: n.r, accent: n.accent });
      }
    }

    // Connection lines between close nodes
    ctx.lineWidth = 0.85;
    for (let i = 0; i < projectedNodes.length; i++) {
      const a = projectedNodes[i];
      for (let j = i + 1; j < projectedNodes.length; j++) {
        const b = projectedNodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 155) {
          const alpha = (1 - dist / 155) * 0.11;
          ctx.strokeStyle = a.accent || b.accent
            ? `rgba(234, 98, 11, ${(alpha * 1.15).toFixed(3)})`
            : `rgba(19, 57, 139, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      // Subtle cursor tether
      if (pointer.active) {
        const mx = (pointer.x * 0.5 + 0.5) * width;
        const my = (pointer.y * 0.5 + 0.5) * height;
        const md = Math.hypot(a.x - mx, a.y - my);
        if (md < 185) {
          const alpha = (1 - md / 185) * 0.20;
          ctx.strokeStyle = `rgba(234, 98, 11, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mx, my);
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    for (const p of projectedNodes) {
      const radius = Math.max(1.1, p.r * p.s * 0.72);
      ctx.fillStyle = p.accent ? "rgba(234, 98, 11, 0.34)" : "rgba(19, 57, 139, 0.26)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Draw floating 3D packaging carton wireframes
    for (const b of boxes) {
      b.rx += b.vrx;
      b.ry += b.vry;
      const by = b.y + Math.sin(time * b.drift + b.x * 0.005) * 20;
      const bz = ((b.z - camZOffset * 0.8 + 940) % 940) + 200;

      const verts2d = [];
      let valid = true;
      for (const v of CUBE_VERTS) {
        const [lx, ly, lz] = rotatePoint(
          v[0] * b.size * b.sx,
          v[1] * b.size * b.sy,
          v[2] * b.size * b.sz,
          b.rx + smoothScroll * 1.1,
          b.ry + pointer.x * 0.28
        );
        const p = project(b.x + lx, by + ly, bz + lz, camYaw, camPitch, 0);
        if (!p) {
          valid = false;
          break;
        }
        verts2d.push(p);
      }
      if (!valid) continue;

      const depthAlpha = Math.max(0.05, Math.min(0.24, 150 / bz));
      ctx.strokeStyle = b.accent === "orange"
        ? `rgba(234, 98, 11, ${(depthAlpha * 0.95).toFixed(3)})`
        : `rgba(19, 57, 139, ${(depthAlpha * 0.82).toFixed(3)})`;
      ctx.lineWidth = b.accent === "orange" ? 1.25 : 1.05;

      // Subtle translucent face fill for tactile 3D volume
      ctx.fillStyle = b.accent === "orange"
        ? `rgba(234, 98, 11, ${(depthAlpha * 0.14).toFixed(3)})`
        : `rgba(19, 57, 139, ${(depthAlpha * 0.12).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(verts2d[0].x, verts2d[0].y);
      ctx.lineTo(verts2d[1].x, verts2d[1].y);
      ctx.lineTo(verts2d[2].x, verts2d[2].y);
      ctx.lineTo(verts2d[3].x, verts2d[3].y);
      ctx.closePath();
      ctx.fill();

      // Draw crisp wireframe edges
      ctx.beginPath();
      for (const [i, j] of CUBE_EDGES) {
        ctx.moveTo(verts2d[i].x, verts2d[i].y);
        ctx.lineTo(verts2d[j].x, verts2d[j].y);
      }
      ctx.stroke();
    }

    requestAnimationFrame(renderFrame);
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("pointermove", (e) => {
    pointer.tx = (e.clientX / Math.max(1, width) - 0.5) * 2;
    pointer.ty = (e.clientY / Math.max(1, height) - 0.5) * 2;
    pointer.active = true;
  }, { passive: true });
  window.addEventListener("pointerleave", () => {
    pointer.active = false;
    pointer.tx = 0;
    pointer.ty = 0;
  }, { passive: true });

  resize();
  updateScroll();
  requestAnimationFrame(renderFrame);
})();
