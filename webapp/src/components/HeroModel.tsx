'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { HERO_READY_EVENT } from '@/lib/preload';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Model 3D popok LAMPIN untuk hero: latar transparan, berputar pelan,
 * bisa diputar dengan diseret (mouse / jari). Tanpa kotak latar.
 */
export function HeroModel({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setState('failed');
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 50);
    camera.position.set(0, 0.6, 4.1);
    camera.lookAt(0, 0.05, 0);

    const key = new THREE.DirectionalLight(0xfff4e0, 2.2);
    key.position.set(2, 3.5, 2.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 6;
    key.shadow.camera.left = -4;
    key.shadow.camera.right = 4;
    key.shadow.camera.top = 4;
    key.shadow.camera.bottom = -4;
    scene.add(key);
    scene.add(new THREE.HemisphereLight(0xfffdf8, 0x8dbf98, 0.6));

    const pivot = new THREE.Group();
    scene.add(pivot);

    let disposed = false;
    let modelLoaded = false;
    let announced = false;
    const loader = new GLTFLoader();
    loader.load(
      '/models/popok.glb',
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        model.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });
        // Pusatkan & skalakan supaya lebar terpanjang ≈ 1,9 unit
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const s = 1.7 / Math.max(size.x, size.y, size.z);
        model.scale.setScalar(s);
        model.position.set(-center.x * s, -box.min.y * s, -center.z * s);
        pivot.add(model);
        pivot.position.y = -0.45;
        modelLoaded = true;
        setState('ready');
      },
      undefined,
      () => {
        if (disposed) return;
        setState('failed');
        announce();
      }
    );

    const announce = () => {
      if (announced) return;
      announced = true;
      (window as unknown as { __lampinHeroReady?: boolean }).__lampinHeroReady = true;
      window.dispatchEvent(new Event(HERO_READY_EVENT));
    };

    // Ukuran
    const resize = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    // Seret untuk memutar
    let dragging = false;
    let lastX = 0;
    let velocity = 0;
    let rotY = -0.6;
    let tiltX = 0;
    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      velocity = dx * 0.012;
      rotY += velocity;
    };
    const onUp = () => {
      dragging = false;
    };
    const onHover = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      tiltX = ((e.clientY - r.top) / r.height - 0.5) * 0.25;
    };
    const el = renderer.domElement;
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointermove', onHover);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.style.cursor = 'grab';

    // Hanya render saat terlihat
    let visible = true;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    io.observe(wrap);

    let raf = 0;
    const clock = new THREE.Clock();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!visible) return;
      if (!dragging) {
        velocity *= 0.94;
        rotY += velocity + (reduced ? 0 : dt * 0.35);
      }
      pivot.rotation.y = rotY;
      pivot.rotation.x += (tiltX - pivot.rotation.x) * 0.08;
      if (!reduced) pivot.position.y = -0.45 + Math.sin(clock.elapsedTime * 1.4) * 0.03;
      renderer.render(scene, camera);
      if (modelLoaded && !announced) announce();
    };
    loop();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointermove', onHover);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            Object.values(m).forEach((v) => v instanceof THREE.Texture && v.dispose());
            m.dispose();
          });
        }
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      el.remove();
    };
  }, []);

  return (
    <div ref={wrapRef} className={className} role="img" aria-label="Model 3D popok kain LAMPIN yang bisa diputar">
      {state === 'loading' && (
        <div className="absolute inset-0 grid place-items-center">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-forest/20 border-t-forest" />
        </div>
      )}
      {state === 'failed' && (
        <div className="absolute inset-0 grid place-items-center text-sm font-semibold text-forest-deep">
          Model 3D tidak bisa ditampilkan
        </div>
      )}
    </div>
  );
}
