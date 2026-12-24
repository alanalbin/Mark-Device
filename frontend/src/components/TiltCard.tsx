"use client";

import React from "react";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxDeg?: number;
  onClick?: () => void;
}

export default function TiltCard({ children, className = "", maxDeg = 4.2, onClick }: TiltCardProps) {
  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || window.innerWidth < 768) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const rx = (0.5 - py) * 2 * maxDeg;
    const ry = (px - 0.5) * 2 * maxDeg;
    el.classList.add("tilt-active");
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    el.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(8px)`;
  };

  const handleLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.classList.remove("tilt-active");
    el.style.transform = "";
  };

  return (
    <div
      className={`tilt-card ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
