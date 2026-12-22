import * as THREE from 'three';
import '@/lib/preload';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import type { SceneId } from '@/lib/lampin-data';
import {
  makePile,
  makeHeap,
  makePhone,
  makeParcel,
  makeBucket,
  makeMajun,
  makeScanner,
  type PileGroup,
  type PhoneGroup,
} from './props';

interface ObjTransform {
  s: number;
  p?: [number, number, number];
}

interface StageState {
  objs: Partial<
    Record<
      'pile' | 'heap' | 'phone' | 'parcel' | 'bucket' | 'majun' | 'popok' | 'mesin' | 'scanner',
      ObjTransform
    >
  >;
  cam: [number, number, number];
  look: [number, number, number];
  spin?: boolean;
  shake?: boolean;
  screen?: 'pesan' | 'laporan';
}

const STATES: Record<SceneId, StageState> = {
  pile: { objs: { pile: { s: 1.1 } }, cam: [0, 2.55, 5.75], look: [0, 0.72, 0] },
  heap: { objs: { heap: { s: 1 } }, cam: [0.5, 4.5, 9.5], look: [0, 0.7, 0] },
  why: {
    objs: {
      pile: { s: 0.74, p: [-1.18, 0, 0] },
      bucket: { s: 0.8, p: [1.12, 0, 0.2] },
    },
    cam: [0.25, 2.35, 7.7],
    look: [0.2, 0.8, 0],
  },
  popok: {
    objs: { popok: { s: 1.04 } },
    cam: [0, 2.25, 5.4],
    look: [0, 0.9, 0],
    spin: true,
  },
  'j-pesan': {
    objs: { phone: { s: 1 } },
    cam: [0, 1.55, 5.05],
    look: [0, 1.2, 0],
    screen: 'pesan',
  },
  'j-antar': {
    objs: { parcel: { s: 1.04 } },
    cam: [0.2, 2.5, 5.25],
    look: [0, 0.6, 0],
  },
  'j-pakai': {
    objs: { popok: { s: 1.04 } },
    cam: [1.25, 1.95, 5.1],
    look: [0, 0.82, 0],
    spin: true,
  },
  'j-jemput': {
    objs: { bucket: { s: 0.92 } },
    cam: [0, 2.55, 6.2],
    look: [0, 0.82, 0],
  },
  'j-cuci': {
    objs: { mesin: { s: 0.88 } },
    cam: [-0.85, 2.35, 6.8],
    look: [0, 1.08, 0],
    shake: true,
  },
  'j-qc': {
    objs: { popok: { s: 1.02 }, scanner: { s: 1 } },
    cam: [0, 2.25, 6.4],
    look: [0, 1.0, 0],
  },
  'j-laporan': {
    objs: { phone: { s: 1 } },
    cam: [0, 1.55, 5.05],
    look: [0, 1.2, 0],
    screen: 'laporan',
  },
  majun: {
    objs: { majun: { s: 1.15 } },
    cam: [0.15, 2.55, 5.15],
    look: [0, 0.52, 0],
  },
};

/** Model GLB yang dibutuhkan tiap babak. Babak tanpa entri hanya memakai benda buatan kode. */
export type ModelKey = 'popok' | 'mesin';
export type ModelStatus = 'loading' | 'ready' | 'failed';
export const SCENE_MODEL: Partial<Record<SceneId, ModelKey>> = {
  popok: 'popok',
  'j-pakai': 'popok',
  'j-qc': 'popok',
  'j-cuci': 'mesin',
};

/** Batas waktu memuat satu model GLB. Lewat dari ini dianggap gagal → gambar cadangan. */
const MODEL_TIMEOUT_MS = 15000;

let webglCache: boolean | null = null;
export function webglOk(): boolean {
  if (webglCache !== null) return webglCache;
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    webglCache = !!gl;
    // Lepas konteks uji supaya tidak menghabiskan jatah konteks WebGL browser.
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webglCache = false;
  }
  return webglCache;
}

function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = window.setTimeout(() => reject(new Error(`${label}: lewat batas waktu ${ms} ms`)), ms);
    p.then(
      (v) => {
        window.clearTimeout(t);
        resolve(v);
      },
      (e) => {
        window.clearTimeout(t);
        reject(e);
      }
    );
  });
}

export interface StageOptions {
  reducedMotion?: boolean;
  /** Dipanggil sekali setelah frame pertama benar-benar digambar. */
  onFirstFrame?: () => void;
  /** Status tiap model GLB (loading → ready/failed). */
  onModel?: (key: ModelKey, status: ModelStatus) => void;
  /** Konteks WebGL hilang (GPU reset, tab terlalu banyak) → pakai gambar cadangan. */
  onContextLost?: () => void;
}

export interface StageController {
  go: (name: SceneId, force?: boolean) => void;
  setPile: (t: number) => void;
  /** Selesai (berhasil atau gagal) setelah semua model dicoba dimuat. Tidak pernah reject. */
  ready: Promise<void>;
  dispose: () => void;
}

export function createStage(
  canvas: HTMLCanvasElement,
  { reducedMotion = false, onFirstFrame, onModel, onContextLost }: StageOptions = {}
): StageController | null {
  if (!webglOk()) return null;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    console.warn('WebGL tidak bisa dibuat, memakai gambar cadangan:', err);
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const camPos = new THREE.Vector3(0, 2.6, 6.2);
  const camLook = new THREE.Vector3(0, 0.8, 0);

  // 3-point warm studio lighting
  scene.add(new THREE.HemisphereLight(0xfff8ec, 0x8fb998, 0.95));

  const sun = new THREE.DirectionalLight(0xfff1d8, 2.25);
  sun.position.set(4.2, 8.2, 5.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -6,
    right: 6,
    top: 6,
    bottom: -6,
    near: 1,
    far: 30,
  });
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 6;
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0xd5ebd9, 0.75);
  rim.position.set(-5, 4, -4);
  scene.add(rim);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.ShadowMaterial({ opacity: 0.13 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const groups: Record<string, THREE.Group> = {};
  function add(name: string, obj: THREE.Object3D): THREE.Group {
    const g = new THREE.Group();
    g.add(obj);
    g.visible = false;
    g.scale.setScalar(0.0001);
    g.userData.inner = obj;
    scene.add(g);
    groups[name] = g;
    return g;
  }

  const texLoader = new THREE.TextureLoader();
  const stiker = texLoader.load('/img/maskot-si-pin.png');
  stiker.colorSpace = THREE.SRGBColorSpace;

  const pileInner = makePile();
  const phoneInner = makePhone();
  add('pile', pileInner);
  add('heap', makeHeap());
  add('phone', phoneInner);
  add('parcel', makeParcel());
  add('bucket', makeBucket(stiker));
  add('majun', makeMajun());

  const loader = new GLTFLoader();
  function fit(obj: THREE.Object3D, size: number): THREE.Group {
    const box = new THREE.Box3().setFromObject(obj);
    const dim = box.getSize(new THREE.Vector3());
    const k = size / Math.max(dim.x, dim.y, dim.z);
    obj.scale.setScalar(k);
    box.setFromObject(obj);
    const c = box.getCenter(new THREE.Vector3());
    obj.position.set(-c.x, -box.min.y, -c.z);
    const wrap = new THREE.Group();
    wrap.add(obj);
    obj.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return wrap;
  }

  const loadModel = (url: string, size: number) =>
    withTimeout(loader.loadAsync(url), MODEL_TIMEOUT_MS, url).then((gltf) => fit(gltf.scene, size));

  let disposed = false;
  let current: SceneId | null = null;
  let state: StageState = STATES.pile;
  const dur = reducedMotion ? 0 : 1.05;

  function go(name: SceneId, force = false) {
    if (disposed || !STATES[name] || (name === current && !force)) return;
    current = name;
    state = STATES[name];

    for (const [key, g] of Object.entries(groups)) {
      const t = state.objs[key as keyof StageState['objs']];
      gsap.killTweensOf(g.scale);
      gsap.killTweensOf(g.position);
      if (t) {
        g.visible = true;
        const [x, y, z] = t.p || [0, 0, 0];
        gsap.to(g.scale, {
          x: t.s,
          y: t.s,
          z: t.s,
          duration: dur,
          ease: 'back.out(1.25)',
        });
        gsap.to(g.position, {
          x,
          y,
          z,
          duration: dur,
          ease: 'power3.inOut',
        });
      } else if (g.visible) {
        gsap.to(g.scale, {
          x: 0.0001,
          y: 0.0001,
          z: 0.0001,
          duration: dur * 0.48,
          ease: 'power2.in',
          onComplete: () => {
            if (!state.objs[key as keyof StageState['objs']]) {
              g.visible = false;
            }
          },
        });
      }
    }

    if (state.screen) {
      (groups.phone.userData.inner as PhoneGroup).userData.setScreen(state.screen);
    }
    if (name !== 'pile' && groups.pile) {
      (groups.pile.userData.inner as PileGroup).userData.full();
    }

    const [cx, cy, cz] = state.cam;
    const [lx, ly, lz] = state.look;
    gsap.to(camPos, { x: cx, y: cy, z: cz, duration: dur * 1.15, ease: 'power3.inOut' });
    gsap.to(camLook, { x: lx, y: ly, z: lz, duration: dur * 1.15, ease: 'power3.inOut' });
  }

  // Model dimuat sendiri-sendiri: satu gagal tidak menahan yang lain, dan babak
  // yang tidak butuh model sudah bisa tampil sejak frame pertama.
  function reGo() {
    if (disposed) return;
    const now = current;
    current = null;
    if (now) go(now, true);
  }
  function track(key: ModelKey, p: Promise<void>): Promise<void> {
    onModel?.(key, 'loading');
    return p.then(
      () => {
        if (disposed) return;
        onModel?.(key, 'ready');
        reGo();
      },
      (err) => {
        if (disposed) return;
        console.warn(`Model 3D "${key}" gagal dimuat, memakai gambar cadangan:`, err);
        onModel?.(key, 'failed');
      }
    );
  }

  const ready: Promise<void> = Promise.all([
    track(
      'popok',
      loadModel('/models/popok.glb', 2.9).then((m) => {
        if (disposed) return;
        add('popok', m);
        add('scanner', makeScanner());
      })
    ),
    track(
      'mesin',
      loadModel('/models/mesin-cuci.glb', 2.5).then((m) => {
        if (disposed) return;
        add('mesin', m);
      })
    ),
  ]).then(() => undefined);

  function setPile(t: number) {
    (groups.pile.userData.inner as PileGroup).userData.setProgress(t);
  }

  const box = canvas.parentElement!;
  function resize() {
    if (disposed || !box) return;
    const w = Math.max(1, box.clientWidth);
    const h = Math.max(1, box.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(box);

  let onScreen = true;
  const intersectionObserver = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
  });
  intersectionObserver.observe(box);

  const mouse = { x: 0, y: 0 };
  const onPointerMove = (e: PointerEvent) => {
    const r = box.getBoundingClientRect();
    if (!r.width || !r.height) return;
    mouse.x = THREE.MathUtils.clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5);
    mouse.y = THREE.MathUtils.clamp((e.clientY - r.top) / r.height - 0.5, -0.5, 0.5);
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const clock = new THREE.Clock();
  let spinAngle = 0;
  const tmp = new THREE.Vector3();
  const lookAt = new THREE.Vector3();

  const onLost = (e: Event) => {
    e.preventDefault();
    if (!disposed) onContextLost?.();
  };
  canvas.addEventListener('webglcontextlost', onLost);

  // Frame pertama SELALU digambar (walau belum terlihat), lalu overlay "memuat" boleh hilang.
  let firstFrameDone = false;
  renderer.setAnimationLoop(() => {
    if (disposed) return;
    if (firstFrameDone && (document.hidden || !onScreen)) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (!reducedMotion) {
      spinAngle += dt * (state.spin ? 0.42 : 0.11);
      for (const g of Object.values(groups)) {
        if (!g.visible) continue;
        const inner = g.userData.inner as THREE.Object3D;
        if (g === groups.phone) inner.rotation.y = Math.sin(t * 0.6) * 0.28;
        else if (g === groups.mesin) inner.rotation.y = -0.35 + Math.sin(t * 0.4) * 0.14;
        else if (g !== groups.scanner)
          inner.rotation.y = spinAngle * (g === groups.heap ? 0.28 : 1);
        if (typeof inner.userData.tick === 'function') {
          inner.userData.tick(t);
        }
      }
      const phone = (groups.phone.userData.inner as PhoneGroup).userData.float;
      phone.position.y = 1.25 + Math.sin(t * 1.4) * 0.055;

      const mesin = groups.mesin?.userData.inner as THREE.Object3D | undefined;
      if (mesin) mesin.position.x = state.shake ? Math.sin(t * 38) * 0.012 : 0;
    }

    const far = camera.aspect >= 1.15 ? 1.0 : Math.min(2.1, 1.18 / camera.aspect);
    tmp.copy(camPos).sub(camLook).multiplyScalar(far).add(camLook);
    camera.position.set(tmp.x + mouse.x * 0.32, tmp.y - mouse.y * 0.18, tmp.z);
    lookAt.copy(camLook);
    lookAt.y -= 0.1;
    camera.lookAt(lookAt);
    renderer.render(scene, camera);

    if (!firstFrameDone) {
      firstFrameDone = true;
      // Tunggu satu frame browser supaya hasil render sudah tampil di layar.
      requestAnimationFrame(() => {
        if (!disposed) onFirstFrame?.();
      });
    }
  });

  function dispose() {
    disposed = true;
    renderer.setAnimationLoop(null);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    window.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('webglcontextlost', onLost);
    gsap.killTweensOf(camPos);
    gsap.killTweensOf(camLook);
    Object.values(groups).forEach((g) => {
      gsap.killTweensOf(g.scale);
      gsap.killTweensOf(g.position);
    });
    envTex.dispose();
    pmrem.dispose();
    stiker.dispose();
    renderer.dispose();
  }

  return { go, setPile, ready, dispose };
}
