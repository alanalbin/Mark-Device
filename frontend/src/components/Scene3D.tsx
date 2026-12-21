"use client";

import { useEffect, useRef } from "react";

const CUBE_VERTS: [number, number, number][] = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1],  [1, -1, 1],  [1, 1, 1],  [-1, 1, 1]
];
const CUBE_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7]
];

export default function Scene3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let time = 0;
    let scrollP = 0;
    let smoothScroll = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false };

    const boxes = Array.from({ length: 14 }, (_, i) => ({
      x: (Math.random() - 0.5) * 1540,
      y: (Math.random() - 0.5) * 910,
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
    }));

    const nodes = Array.from({ length: 44 }, (_, i) => ({
      x: (Math.random() - 0.5) * 1450,
      y: (Math.random() - 0.5) * 900,
      z: 180 + Math.random() * 880,
      r: 1.6 + Math.random() * 2.1,
      accent: i % 4 === 0,
      phase: Math.random() * Math.PI * 2
    }));

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollP = Math.min(1, Math.max(0, window.scrollY / max));
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${scrollP.toFixed(4)})`;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / Math.max(1, width) - 0.5) * 2;
      pointer.ty = (e.clientY / Math.max(1, height) - 0.5) * 2;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.tx = 0;
      pointer.ty = 0;
    };

    const rotate = (x: number, y: number, z: number, rx: number, ry: number): [number, number, number] => {
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const cx = Math.cos(rx), sx = Math.sin(rx);
      return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
    };

    const project = (x: number, y: number, z: number, yaw: number, pitch: number) => {
      if (z < 40) return null;
      const [rx, ry, rz] = rotate(x, y, z, pitch, yaw);
      if (rz < 40) return null;
      const s = 720 / rz;
      return { x: width * 0.5 + rx * s, y: height * 0.5 + ry * s, s, z: rz };
    };

    const render = () => {
      time += 0.012;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      smoothScroll += (scrollP - smoothScroll) * 0.07;

      ctx.clearRect(0, 0, width, height);

      const camYaw = pointer.x * 0.14 + Math.sin(time * 0.35) * 0.025 + (smoothScroll - 0.5) * 0.18;
      const camPitch = pointer.y * 0.1 + Math.cos(time * 0.28) * 0.02;
      const camZ = smoothScroll * 160;

      // Subtle 3D perspective floor grid
      const floorY = 390 - smoothScroll * 90;
      ctx.lineWidth = 1;
      for (let i = -7; i <= 7; i++) {
        const gx = (i / 7) * 740;
        const a = project(gx, floorY, 180, camYaw * 0.65, camPitch * 0.55);
        const b = project(gx, floorY, 1180, camYaw * 0.65, camPitch * 0.55);
        if (a && b) {
          const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
          grad.addColorStop(0, "rgba(19, 57, 139, 0.10)");
          grad.addColorStop(1, "rgba(19, 57, 139, 0)");
          ctx.strokeStyle = grad;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Projected precision nodes
      const pNodes: { x: number; y: number; s: number; r: number; accent: boolean }[] = [];
      for (const n of nodes) {
        const ny = n.y + Math.sin(time * 0.8 + n.phase) * 18 - smoothScroll * 80;
        const nz = ((n.z - camZ * 0.6 + 900) % 920) + 160;
        const p = project(n.x, ny, nz, camYaw, camPitch);
        if (p && p.x > -80 && p.x < width + 80 && p.y > -80 && p.y < height + 80) {
          pNodes.push({ ...p, r: n.r, accent: n.accent });
        }
      }

      ctx.lineWidth = 0.85;
      for (let i = 0; i < pNodes.length; i++) {
        const a = pNodes[i];
        for (let j = i + 1; j < pNodes.length; j++) {
          const b = pNodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 155) {
            const alpha = (1 - d / 155) * 0.11;
            ctx.strokeStyle =
              a.accent || b.accent
                ? `rgba(234, 98, 11, ${(alpha * 1.15).toFixed(3)})`
                : `rgba(19, 57, 139, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        if (pointer.active) {
          const mx = (pointer.x * 0.5 + 0.5) * width;
          const my = (pointer.y * 0.5 + 0.5) * height;
          const md = Math.hypot(a.x - mx, a.y - my);
          if (md < 185) {
            ctx.strokeStyle = `rgba(234, 98, 11, ${((1 - md / 185) * 0.2).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mx, my);
            ctx.stroke();
          }
        }
      }

      for (const p of pNodes) {
        ctx.fillStyle = p.accent ? "rgba(234, 98, 11, 0.34)" : "rgba(19, 57, 139, 0.26)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.1, p.r * p.s * 0.72), 0, Math.PI * 2);
        ctx.fill();
      }

      // Rotating 3D wireframe packaging cartons
      for (const b of boxes) {
        b.rx += b.vrx;
        b.ry += b.vry;
        const by = b.y + Math.sin(time * b.drift + b.x * 0.005) * 20;
        const bz = ((b.z - camZ * 0.8 + 940) % 940) + 200;

        const verts: { x: number; y: number }[] = [];
        let ok = true;
        for (const v of CUBE_VERTS) {
          const [lx, ly, lz] = rotate(
            v[0] * b.size * b.sx,
            v[1] * b.size * b.sy,
            v[2] * b.size * b.sz,
            b.rx + smoothScroll * 1.1,
            b.ry + pointer.x * 0.28
          );
          const p = project(b.x + lx, by + ly, bz + lz, camYaw, camPitch);
          if (!p) {
            ok = false;
            break;
          }
          verts.push(p);
        }
        if (!ok) continue;

        const alpha = Math.max(0.05, Math.min(0.24, 150 / bz));
        ctx.fillStyle =
          b.accent === "orange"
            ? `rgba(234, 98, 11, ${(alpha * 0.14).toFixed(3)})`
            : `rgba(19, 57, 139, ${(alpha * 0.12).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(verts[0].x, verts[0].y);
        ctx.lineTo(verts[1].x, verts[1].y);
        ctx.lineTo(verts[2].x, verts[2].y);
        ctx.lineTo(verts[3].x, verts[3].y);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle =
          b.accent === "orange"
            ? `rgba(234, 98, 11, ${(alpha * 0.95).toFixed(3)})`
            : `rgba(19, 57, 139, ${(alpha * 0.82).toFixed(3)})`;
        ctx.lineWidth = b.accent === "orange" ? 1.25 : 1.05;
        ctx.beginPath();
        for (const [i, j] of CUBE_EDGES) {
          ctx.moveTo(verts[i].x, verts[i].y);
          ctx.lineTo(verts[j].x, verts[j].y);
        }
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    resize();
    onScroll();
    rafId = requestAnimationFrame(render);

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} id="bg3dCanvas" aria-hidden="true" />
      <div ref={progressRef} id="scrollProgress3d" aria-hidden="true" />
    </>
  );
}
