"use client";

import { useEffect, useRef } from "react";

/**
 * Executive Architectural 3D Motion Background:
 * - Flowing parametric 3D precision wave surface (sapphire & cyan perspective mesh)
 * - Subtle concentric 3D rotary engineering rings (echoing rotary packaging turrets)
 * - Spring-damped mouse parallax & smooth scroll depth
 */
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
    let t = 0;
    let scrollP = 0;
    let smoothScroll = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const COLS = 34;
    const ROWS = 18;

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
    };

    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };

    const project = (x: number, y: number, z: number, yaw: number, pitch: number) => {
      // Rotate Y
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      // Rotate X
      const cx = Math.cos(pitch), sx = Math.sin(pitch);
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx + 760;
      if (z2 < 60) return null;
      const s = 680 / z2;
      return { x: width * 0.5 + x1 * s, y: height * 0.58 + y2 * s, s, z: z2 };
    };

    const drawRing3D = (
      radius: number,
      tiltX: number,
      tiltY: number,
      rotZ: number,
      stroke: string,
      dash: number[] = []
    ) => {
      const steps = 84;
      ctx.save();
      ctx.setLineDash(dash);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2 + rotZ;
        const px = Math.cos(a) * radius;
        const py = Math.sin(a) * radius * Math.cos(tiltX);
        const pz = Math.sin(a) * radius * Math.sin(tiltX);
        const p = project(px, py - 95, pz + 240, tiltY, 0.14);
        if (!p) continue;
        if (!started) {
          ctx.moveTo(p.x, p.y);
          started = true;
        } else {
          ctx.lineTo(p.x, p.y);
        }
      }
      ctx.stroke();
      ctx.restore();
    };

    const render = () => {
      t += 0.0085;
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;
      smoothScroll += (scrollP - smoothScroll) * 0.055;

      ctx.clearRect(0, 0, width, height);

      const yaw = pointer.x * 0.12 + Math.sin(t * 0.45) * 0.02 + (smoothScroll - 0.5) * 0.12;
      const pitch = 0.28 + pointer.y * 0.07;

      // 1. Subtle architectural 3D gyroscope rings (pewter / warm graphite)
      drawRing3D(250, 1.12, yaw * 0.7, t * 0.35 + smoothScroll * 1.4, "rgba(17, 19, 24, 0.065)");
      drawRing3D(330, 1.24, yaw * 0.5, -t * 0.22 - smoothScroll * 0.9, "rgba(15, 61, 145, 0.075)", [6, 10]);
      drawRing3D(410, 1.32, yaw * 0.35, t * 0.12, "rgba(17, 19, 24, 0.04)");

      // 2. Flowing satin 3D contour wave ribbon mesh
      const grid: ({ x: number; y: number; s: number; z: number } | null)[][] = [];
      for (let r = 0; r < ROWS; r++) {
        const row: ({ x: number; y: number; s: number; z: number } | null)[] = [];
        const rz = (r / (ROWS - 1) - 0.45) * 820;
        for (let c = 0; c < COLS; c++) {
          const cx = (c / (COLS - 1) - 0.5) * 1650;
          const wave =
            Math.sin(cx * 0.0052 + t * 1.35 + r * 0.28) * 34 +
            Math.cos(rz * 0.0068 - t * 0.95 + c * 0.14) * 24;
          const wy = 195 + wave - smoothScroll * 45;
          row.push(project(cx, wy, rz, yaw, pitch));
        }
        grid.push(row);
      }

      // Draw soft horizontal satin wave contour lines
      for (let r = 0; r < ROWS; r++) {
        const depthFade = 1 - r / ROWS;
        const alpha = Math.max(0.015, depthFade * 0.125);
        ctx.strokeStyle =
          r % 3 === 0
            ? `rgba(15, 61, 145, ${(alpha * 0.65).toFixed(3)})`
            : `rgba(17, 19, 24, ${(alpha * 0.58).toFixed(3)})`;
        ctx.lineWidth = r % 3 === 0 ? 1.05 : 0.8;
        ctx.beginPath();
        let active = false;
        for (let c = 0; c < COLS; c++) {
          const p = grid[r][c];
          if (!p) {
            active = false;
            continue;
          }
          if (!active) {
            ctx.moveTo(p.x, p.y);
            active = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.stroke();

        // Crisp subtle intersection dots along the leading wave crests
        if (r < ROWS - 4) {
          for (let c = 0; c < COLS; c += 2) {
            const p = grid[r][c];
            if (!p || p.x < -20 || p.x > width + 20) continue;
            const dotA = Math.max(0.02, depthFade * 0.22);
            ctx.fillStyle =
              (r + c) % 4 === 0
                ? `rgba(15, 61, 145, ${(dotA * 0.72).toFixed(3)})`
                : `rgba(17, 19, 24, ${(dotA * 0.55).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(0.9, p.s * 1.45), 0, Math.PI * 2);
            ctx.fill();
          }
        }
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
