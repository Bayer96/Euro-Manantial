"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export function RibbonScene() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const testCanvas = document.createElement("canvas");
    const hasWebGl = Boolean(testCanvas.getContext("webgl2") || testCanvas.getContext("webgl"));
    if (reducedMotion || !hasWebGl) return;

    let active = true;
    let renderer: THREE.WebGLRenderer | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let frame = 0;

    const load = () => {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 0, 5);
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      const ambient = new THREE.HemisphereLight(0xfff6dc, 0x102a35, 2.2);
      scene.add(ambient);
      const light = new THREE.DirectionalLight(0xf4d89b, 3.6);
      light.position.set(3, 4, 5);
      scene.add(light);

      new GLTFLoader().load(
        "/models/cinta-laton.glb",
        (gltf) => {
          if (!active) return;
          const model = gltf.scene;
          model.scale.setScalar(1.45);
          model.rotation.set(0.15, -0.45, -0.15);
          scene.add(model);
          root.dataset.loaded = "true";

          const resize = () => {
            if (!renderer) return;
            const rect = root.getBoundingClientRect();
            renderer.setSize(rect.width, rect.height, false);
            camera.aspect = rect.width / Math.max(rect.height, 1);
            camera.updateProjectionMatrix();
          };
          resize();
          resizeObserver = new ResizeObserver(resize);
          resizeObserver.observe(root);

          const animate = () => {
            if (!active || !renderer) return;
            model.rotation.y += 0.002;
            model.rotation.z = -0.15 + Math.sin(performance.now() * 0.0008) * 0.08;
            renderer.render(scene, camera);
            frame = requestAnimationFrame(animate);
          };
          animate();
        },
        undefined,
        () => {
          root.dataset.loaded = "false";
        },
      );
    };

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      window.setTimeout(load, 120);
    }, { rootMargin: "160px" });
    observer.observe(root);

    return () => {
      active = false;
      observer.disconnect();
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      renderer?.dispose();
    };
  }, []);

  return (
    <div className="ribbon-scene" ref={rootRef} aria-hidden="true">
      <div className="ribbon-fallback" />
      <canvas ref={canvasRef} />
      <span className="ribbon-particle" />
    </div>
  );
}
