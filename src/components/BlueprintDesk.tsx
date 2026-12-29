"use client";

import { useEffect, useRef } from "react";

/**
 * Lazy three.js accent for the contact section: a slowly turning wireframe
 * of the birch desk, drawn in pale line-work on the dark forest background.
 * three.js is only fetched when the canvas approaches the viewport, and the
 * whole scene is skipped for reduced-motion visitors.
 */
export function BlueprintDesk({
  caption,
  captionRight,
}: {
  caption: string;
  captionRight: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;
    let started = false;

    const boot = async () => {
      started = true;

      // Probe for WebGL before pulling in three.js; hide the whole figure
      // (canvas + captions) when the browser can't render it.
      let probe: WebGLRenderingContext | WebGL2RenderingContext | null = null;
      try {
        const test = document.createElement("canvas");
        probe = test.getContext("webgl2") ?? test.getContext("webgl");
      } catch {
        probe = null;
      }
      if (!probe) {
        wrap.dataset.webgl = "off";
        return;
      }
      probe.getExtension("WEBGL_lose_context")?.loseContext();

      const THREE = await import("three");
      if (disposed) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
      } catch {
        wrap.dataset.webgl = "off";
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 60);
      camera.position.set(0, 2.55, 7.8);
      camera.lookAt(0, 1.0, 0);

      const oak = new THREE.Color("#9db8ee");
      const lineMaterial = new THREE.LineBasicMaterial({
        color: oak,
        transparent: true,
        opacity: 0.92,
      });
      const softMaterial = new THREE.LineBasicMaterial({
        color: oak,
        transparent: true,
        opacity: 0.36,
      });

      const group = new THREE.Group();
      group.rotation.y = -0.62;
      scene.add(group);

      const geometries: Array<{ dispose: () => void }> = [];

      const addBox = (
        w: number,
        h: number,
        d: number,
        x: number,
        y: number,
        z: number,
        material: typeof lineMaterial = lineMaterial,
      ) => {
        const box = new THREE.BoxGeometry(w, h, d);
        const edges = new THREE.EdgesGeometry(box);
        const line = new THREE.LineSegments(edges, material);
        line.position.set(x, y, z);
        group.add(line);
        box.dispose();
        geometries.push(edges);
      };

      // Top & apron
      addBox(3.1, 0.11, 1.52, 0, 1.48, 0);
      addBox(2.9, 0.05, 1.34, 0, 1.4, 0, softMaterial);

      // Two steel side frames
      for (const side of [-1, 1]) {
        addBox(0.09, 1.44, 0.09, side * 1.38, 0.72, -0.6);
        addBox(0.09, 1.44, 0.09, side * 1.38, 0.72, 0.6);
        addBox(0.07, 0.07, 1.2, side * 1.38, 0.14, 0);
        addBox(0.07, 0.07, 1.2, side * 1.38, 1.3, 0);
        addBox(0.05, 0.05, 1.2, side * 1.38, 0.72, 0);
      }

      // Back stretcher
      addBox(2.76, 0.06, 0.06, 0, 0.72, -0.6, softMaterial);

      // Drawer box under the top (left-hand side)
      addBox(0.98, 0.3, 1.12, -0.68, 1.16, 0.02);

      // Floating shelf above the desk
      addBox(1.72, 0.07, 0.3, 0.36, 2.28, -0.58);

      // A slim reading stand resting on the shelf
      addBox(0.36, 0.03, 0.24, 0.52, 2.36, -0.5, softMaterial);

      // Faint floor grid (does not rotate with the desk)
      const grid = new THREE.GridHelper(11, 18, 0x40527a, 0x9db8ee);
      const gridMaterial = grid.material as typeof lineMaterial;
      gridMaterial.transparent = true;
      gridMaterial.opacity = 0.14;
      gridMaterial.depthWrite = false;
      grid.position.y = -0.02;
      scene.add(grid);

      let pointerX = 0;
      let pointerY = 0;
      let visible = true;
      let raf = 0;
      let last = performance.now();
      const startedAt = performance.now();

      const resize = () => {
        const width = wrap.clientWidth;
        const height = wrap.clientHeight;
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };

      const onPointerMove = (event: PointerEvent) => {
        const rect = wrap.getBoundingClientRect();
        pointerX = (event.clientX - rect.left) / rect.width - 0.5;
        pointerY = (event.clientY - rect.top) / rect.height - 0.5;
      };

      const onPointerLeave = () => {
        pointerX = 0;
        pointerY = 0;
      };

      const render = (now: number) => {
        raf = requestAnimationFrame(render);
        if (!visible) return;
        const delta = Math.min((now - last) / 1000, 0.05);
        last = now;
        const elapsed = now - startedAt;

        const targetRotation = -0.62 + Math.sin(elapsed * 0.00032) * 0.34;
        group.rotation.y += (targetRotation - group.rotation.y) * Math.min(1, delta * 3);

        const targetX = pointerX * 0.9;
        const targetCamY = 2.55 - pointerY * 0.5;
        camera.position.x += (targetX - camera.position.x) * Math.min(1, delta * 3.2);
        camera.position.y += (targetCamY - camera.position.y) * Math.min(1, delta * 3.2);
        camera.lookAt(0, 1.0, 0);

        renderer.render(scene, camera);
      };

      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(wrap);

      const intersectionObserver = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          if (visible) last = performance.now();
        },
        { threshold: 0.02 },
      );
      intersectionObserver.observe(wrap);

      const onContextLost = (event: Event) => {
        event.preventDefault();
        visible = false;
      };

      wrap.addEventListener("pointermove", onPointerMove, { passive: true });
      wrap.addEventListener("pointerleave", onPointerLeave);
      canvas.addEventListener("webglcontextlost", onContextLost);

      resize();
      raf = requestAnimationFrame(render);

      cleanup = () => {
        cancelAnimationFrame(raf);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        wrap.removeEventListener("pointermove", onPointerMove);
        wrap.removeEventListener("pointerleave", onPointerLeave);
        canvas.removeEventListener("webglcontextlost", onContextLost);
        geometries.forEach((geometry) => geometry.dispose());
        grid.geometry.dispose();
        gridMaterial.dispose();
        lineMaterial.dispose();
        softMaterial.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
      };
    };

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadObserver.disconnect();
          if (!started) void boot();
        }
      },
      { rootMargin: "320px 0px" },
    );
    loadObserver.observe(wrap);

    return () => {
      disposed = true;
      loadObserver.disconnect();
      cleanup?.();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      data-blueprint-desk=""
      className="relative h-[260px] w-full max-w-[440px] select-none data-[webgl=off]:hidden"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="h-full w-full cursor-default"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 font-mono text-[9px] tracking-[0.18em] text-paper/35 uppercase">
        <span>{caption}</span>
        <span className="hidden sm:inline">{captionRight}</span>
      </div>
    </div>
  );
}
