import * as THREE from 'three';

/**
 * Pemuat aset untuk intro. Model 3D diunduh sekali lalu disimpan di
 * THREE.Cache, sehingga GLTFLoader di hero & panggung cerita langsung
 * memakainya tanpa mengunduh ulang.
 */
THREE.Cache.enabled = true;

export const MODEL_URLS = ['/models/popok.glb', '/models/mesin-cuci.glb'];

export const HERO_READY_EVENT = 'lampin:hero-ready';

type Progress = (loaded: number, total: number) => void;

/** Unduh lewat FileLoader three.js: hasilnya masuk THREE.Cache, dan unduhan yang
 *  sedang berjalan untuk URL yang sama dipakai bersama oleh GLTFLoader. */
function fetchToCache(url: string, onBytes: (n: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    let last = 0;
    new THREE.FileLoader().setResponseType('arraybuffer').load(
      url,
      () => resolve(),
      (e) => {
        onBytes(e.loaded - last);
        last = e.loaded;
      },
      reject
    );
  });
}

function waitImage(img: HTMLImageElement): Promise<void> {
  // next/image memberi loading="lazy" pada gambar di bawah layar: paksa dimuat sekarang
  if (img.loading === 'lazy') img.loading = 'eager';
  if (img.complete && img.naturalWidth > 0) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => resolve();
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  });
}

function waitHero(timeoutMs: number): Promise<void> {
  return new Promise((resolve) => {
    if ((window as unknown as { __lampinHeroReady?: boolean }).__lampinHeroReady) return resolve();
    const t = window.setTimeout(resolve, timeoutMs);
    window.addEventListener(
      HERO_READY_EVENT,
      () => {
        window.clearTimeout(t);
        resolve();
      },
      { once: true }
    );
  });
}

/** Muat semua aset halaman. Progres dilaporkan sebagai bobot 0..total. */
export async function preloadAll(onProgress: Progress): Promise<void> {
  // Bobot: model dihitung per KB, tiap gambar 40 KB, font & hero masing-masing 60 KB
  const MODEL_BYTES = 1273408 + 746152;
  const imgs = Array.from(document.images);
  const total = MODEL_BYTES / 1024 + imgs.length * 40 + 120;
  let loaded = 0;
  const bump = (n: number) => {
    loaded = Math.min(total, loaded + n);
    onProgress(loaded, total);
  };
  onProgress(0, total);

  const modelJobs = MODEL_URLS.map((u) =>
    fetchToCache(u, (b) => bump(b / 1024)).catch(() => {
      /* gagal → biarkan panggung memakai gambar pengganti */
    })
  );
  const imgJobs = imgs.map((img) => waitImage(img).then(() => bump(40)));
  const fontJob = document.fonts.ready.then(() => bump(60));

  await Promise.all([...modelJobs, ...imgJobs, fontJob]);
  // Model hero harus sudah tergambar saat tirai dibuka
  await waitHero(4000);
  bump(60);
  onProgress(total, total);
}
