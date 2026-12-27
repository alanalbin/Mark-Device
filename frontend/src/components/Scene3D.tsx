"use client";

import { useEffect, useRef, useState } from "react";

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

// Domain-warped FBM Fluid Smoke shader using the user's exact palette
// (#0b1020 base, #475569 slate shadow, #94a3b8 silver mist, subtle #3b82f6 sapphire depth)
const FRAGMENT_SHADER = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
  #else
    precision mediump float;
  #endif
  varying vec2 v_uv;
  uniform vec2 u_res;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_scroll;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 uv = (v_uv - 0.5) * aspect;
    vec2 m = (u_mouse - 0.5) * aspect;

    // Gentle upward & horizontal drift + scroll parallax
    vec2 p = uv * 1.65;
    p.y -= u_time * 0.08 + u_scroll * 0.65;
    p.x += sin(u_time * 0.09) * 0.14;

    // Smooth interactive cursor swirl
    vec2 md = uv - m;
    float md2 = dot(md, md);
    float swirl = exp(-md2 * 4.5);
    p += vec2(-md.y, md.x) * swirl * 0.55;

    // Two-stage domain warping for silky fluid smoke curls
    vec2 q = vec2(
      fbm(p + vec2(0.0, 0.0) + u_time * 0.06),
      fbm(p + vec2(5.2, 1.3) - u_time * 0.05)
    );

    vec2 r = vec2(
      fbm(p + 2.4 * q + vec2(1.7, 9.2) + u_time * 0.075),
      fbm(p + 2.4 * q + vec2(8.3, 2.8) - u_time * 0.06)
    );

    float f = fbm(p + 2.2 * r);

    // Palette matching #0b1020, #334155, #475569, #94a3b8 + subtle sapphire glow
    vec3 bg = vec3(0.043, 0.063, 0.125);        // #0b1020
    vec3 slateDeep = vec3(0.118, 0.161, 0.231); // #1e293b
    vec3 slateMid = vec3(0.278, 0.333, 0.412);  // #475569
    vec3 silver = vec3(0.580, 0.639, 0.722);    // #94a3b8
    vec3 sapphire = vec3(0.145, 0.388, 0.922);  // #2563eb

    float veil = smoothstep(0.16, 0.90, f);
    float crest = smoothstep(0.42, 0.94, length(q) * 0.88 + r.x * 0.48);
    float sheen = smoothstep(0.48, 0.96, f + r.y * 0.25);

    vec3 col = mix(bg, slateDeep, veil);
    col = mix(col, slateMid, clamp(veil * 0.98 + crest * 0.46, 0.0, 1.0));
    col = mix(col, silver, sheen * 0.76);

    // Subtle cool sapphire atmospheric rim near cursor & central crests
    col += sapphire * (swirl * 0.22 + sheen * 0.11);

    // Gentle vignette so edges stay rich and deep while smoke reads unmistakably
    float vig = 1.0 - smoothstep(0.58, 1.48, length((v_uv - 0.5) * vec2(1.12, 1.02)));
    col = mix(bg * 0.78, col, 0.68 + 0.32 * vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Self-hosted, watermark-free, 60fps interactive WebGL Fluid Smoke background
 * using the user's exact #0b1020 / #475569 / #94a3b8 palette + smooth cursor swirl.
 */
export default function Scene3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollP = Math.min(1, Math.max(0, window.scrollY / max));
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${scrollP.toFixed(4)})`;
      }
      scrollRef.current = scrollP;
    };

    const scrollRef = { current: 0 };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const isMobileLike =
      window.innerWidth < 768 ||
      window.matchMedia?.("(pointer: coarse)").matches;

    const canvas = canvasRef.current;
    if (!canvas) {
      setFallback(true);
      return () => window.removeEventListener("scroll", onScroll);
    }

    const gl =
      (canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" }) as WebGLRenderingContext | null) ||
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);

    if (!gl) {
      setFallback(true);
      return () => window.removeEventListener("scroll", onScroll);
    }

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      setFallback(true);
      return () => window.removeEventListener("scroll", onScroll);
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallback(true);
      return () => window.removeEventListener("scroll", onScroll);
    }

    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_res");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uMouse = gl.getUniformLocation(program, "u_mouse");
    const uScroll = gl.getUniformLocation(program, "u_scroll");

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let lastW = 0;
    let lastH = 0;

    const resize = (force = false) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      // Skip tiny mobile address-bar height jitters so scrolling never flickers
      if (!force && isMobileLike && Math.abs(vw - lastW) < 4 && Math.abs(vh - lastH) < 140) {
        return;
      }
      lastW = vw;
      lastH = vh;
      // Soft fluid smoke uses ultra-low GPU fill rate on phones so touch scrolling stays locked 60fps
      const scale = isMobileLike ? 0.34 : Math.min(window.devicePixelRatio || 1, 1.0);
      const w = Math.max(1, Math.floor(vw * scale));
      const h = Math.max(1, Math.floor(vh * scale));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };

    const onPointerMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / Math.max(1, window.innerWidth);
      mouse.ty = 1.0 - e.clientY / Math.max(1, window.innerHeight);
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      mouse.tx = t.clientX / Math.max(1, window.innerWidth);
      mouse.ty = 1.0 - t.clientY / Math.max(1, window.innerHeight);
    };

    const onResize = () => resize(false);

    resize(true);
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    let rafId = 0;
    const start = performance.now();
    let lastDraw = 0;
    // Throttle mobile shader updates to ~22 fps so touch scroll stays butter-smooth
    const minFrameMs = isMobileLike ? 45 : 0;

    const draw = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      if (minFrameMs > 0 && now - lastDraw < minFrameMs && !reduced) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      lastDraw = now;
      // Slightly livelier drift speed on mobile so motion reads immediately on small screens
      const speedMult = isMobileLike ? 1.45 : 1.0;
      const elapsed = reduced ? 12.0 : ((now - start) * 0.001 * speedMult) + 8.0;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uScroll, scrollRef.current);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!reduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onVisibility = () => {
      if (!document.hidden && !rafId && !reduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <>
      {fallback ? (
        <div className="fluid-smoke-fallback" aria-hidden="true" />
      ) : (
        <canvas ref={canvasRef} id="bg3dCanvas" aria-hidden="true" />
      )}
      <div ref={progressRef} id="scrollProgress3d" aria-hidden="true" />
    </>
  );
}
