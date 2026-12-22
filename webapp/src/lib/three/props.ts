import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const WARNA = {
  hijauTua: 0x143d2e,
  hijau: 0x1f5c46,
  hijauMuda: 0x8dbf98,
  segar: 0x5ea878,
  krem: 0xf7f3ea,
  kuning: 0xe5a435,
  terracotta: 0xd88c5a,
};

function acak(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function shadowAll<T extends THREE.Object3D>(obj: T): T {
  obj.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return obj;
}

function roundRect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export interface PileGroup extends THREE.Group {
  userData: {
    setProgress: (t: number) => void;
    full: () => void;
    tick?: (t: number) => void;
  };
}

/* Tumpukan popok sekali pakai yang tumbuh. 1 kotak = 10 popok, 400 kotak = 4.000 popok. */
export function makePile(N = 400): PileGroup {
  const rnd = acak(7);
  const geo = new RoundedBoxGeometry(0.42, 0.11, 0.3, 3, 0.045);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0.02 });
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  const warna = [0xffffff, 0xfaf7f0, 0xe7f1f8, 0xf7ebe7, 0xfaf2db, 0xf1efe9];
  const R = 1.48;
  const H = 1.72;
  const pts: Array<{ x: number; y: number; z: number; r: number }> = [];

  for (let i = 0; i < N; i++) {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * R;
    const maxY = H * Math.pow(1 - d / R, 1.15);
    pts.push({
      x: Math.cos(a) * d,
      z: Math.sin(a) * d,
      y: 0.055 + rnd() * maxY,
      r: rnd(),
    });
  }
  pts.sort((p, q) => p.y - q.y);

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const s = new THREE.Vector3(1, 1, 1);
  const c = new THREE.Color();

  pts.forEach((p, i) => {
    e.set((rnd() - 0.5) * 0.55, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.55);
    q.setFromEuler(e);
    m.compose(new THREE.Vector3(p.x, p.y, p.z), q, s);
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.setHex(warna[Math.floor(p.r * warna.length)]));
  });

  mesh.count = 0;
  shadowAll(mesh);
  const group = new THREE.Group() as PileGroup;
  group.add(mesh);
  group.userData.setProgress = (t: number) => {
    mesh.count = Math.round(THREE.MathUtils.clamp(t, 0, 1) * N);
  };
  group.userData.full = () => {
    mesh.count = N;
  };
  return group;
}

/* Gunungan sampah di TPA, dengan cahaya api hangat yang berkedip halus. */
export function makeHeap(N = 1500): THREE.Group {
  const rnd = acak(11);
  const geo = new RoundedBoxGeometry(0.42, 0.13, 0.32, 1, 0.05);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.96 });
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  const warna = [
    0x8a8376, 0x9b9487, 0xb7b0a0, 0x6e695f, 0xd6cfc0, 0x7c8791, 0xa28b6c, 0x5d584e,
  ];
  const R = 3.2;
  const H = 2.2;
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const c = new THREE.Color();

  for (let i = 0; i < N; i++) {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * R;
    const y = 0.06 + rnd() * H * Math.pow(1 - d / R, 1.3);
    e.set(rnd() * 3, rnd() * 6.3, rnd() * 3);
    q.setFromEuler(e);
    const k = 0.7 + rnd() * 0.8;
    m.compose(
      new THREE.Vector3(Math.cos(a) * d, y, Math.sin(a) * d),
      q,
      new THREE.Vector3(k, k, k)
    );
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.setHex(warna[Math.floor(rnd() * warna.length)]));
  }
  shadowAll(mesh);
  const group = new THREE.Group();
  group.add(mesh);

  const api = new THREE.PointLight(0xff7d34, 0, 7.5, 1.6);
  api.position.set(1.6, 0.75, 1.6);
  group.add(api);
  group.userData.tick = (t: number) => {
    api.intensity = 5.5 + Math.sin(t * 7.5) * 1.4 + Math.sin(t * 19) * 0.9;
  };
  return group;
}

/* Layar HP beresolusi tinggi yang menyatu dengan palet Warm Editorial. */
function phoneScreen(jenis: 'pesan' | 'laporan'): THREE.CanvasTexture {
  const W = 512;
  const H = 1024;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d')!;

  const draw = () => {
    g.fillStyle = '#F7F3EA';
    g.fillRect(0, 0, W, H);

    // Top bar
    g.fillStyle = '#143D2E';
    g.fillRect(0, 0, W, 152);
    g.fillStyle = '#FCFBF7';
    g.font = '600 54px Lora, Georgia, serif';
    g.fillText('lampin', 38, 102);

    const kartu = (y: number, h: number, fill = '#FCFBF7', stroke = '#E3DFD3') => {
      g.fillStyle = fill;
      roundRect(g, 32, y, W - 64, h, 24);
      g.fill();
      if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = 2;
        g.stroke();
      }
    };

    if (jenis === 'pesan') {
      g.fillStyle = '#143D2E';
      g.font = '700 32px "Plus Jakarta Sans", sans-serif';
      g.fillText('Pilih paket langganan', 38, 212);

      kartu(242, 146, '#FCFBF7', '#E3DFD3');
      g.fillStyle = '#143D2E';
      g.font = '700 32px "Plus Jakarta Sans", sans-serif';
      g.fillText('LAMPIN Daycare', 64, 305);
      g.fillStyle = '#486257';
      g.font = '500 25px "Plus Jakarta Sans", sans-serif';
      g.fillText('Rp2.000 / ganti • Antar tiap hari', 64, 348);

      kartu(406, 152, '#1F5C46', '');
      g.fillStyle = '#FCFBF7';
      g.font = '700 32px "Plus Jakarta Sans", sans-serif';
      g.fillText('LAMPIN Rumah', 64, 470);
      g.fillStyle = '#DCE8DA';
      g.font = '500 25px "Plus Jakarta Sans", sans-serif';
      g.fillText('Rp80.500 / minggu • 35 ganti', 64, 514);
      // Selected indicator dot
      g.fillStyle = '#E5A435';
      g.beginPath();
      g.arc(W - 76, 464, 14, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#143D2E';
      g.font = '700 30px "Plus Jakarta Sans", sans-serif';
      g.fillText('Ukuran bayi', 38, 622);
      (['S', 'M', 'L'] as const).forEach((u, i) => {
        const active = i === 1;
        g.fillStyle = active ? '#E5A435' : '#FCFBF7';
        roundRect(g, 38 + i * 148, 652, 132, 86, 20);
        g.fill();
        if (!active) {
          g.strokeStyle = '#E3DFD3';
          g.lineWidth = 2;
          g.stroke();
        }
        g.fillStyle = active ? '#143D2E' : '#143D2E';
        g.font = '700 34px "Plus Jakarta Sans", sans-serif';
        g.textAlign = 'center';
        g.fillText(u, 38 + i * 148 + 66, 707);
        g.textAlign = 'left';
      });

      g.fillStyle = '#1F5C46';
      roundRect(g, 36, 842, W - 72, 102, 51);
      g.fill();
      g.fillStyle = '#FCFBF7';
      g.font = '700 30px "Plus Jakarta Sans", sans-serif';
      g.textAlign = 'center';
      g.fillText('Lanjut via WhatsApp', W / 2, 904);
      g.textAlign = 'left';
    } else {
      g.fillStyle = '#143D2E';
      g.font = '700 32px "Plus Jakarta Sans", sans-serif';
      g.fillText('Laporan dampak bulanan', 38, 212);

      kartu(242, 196);
      g.fillStyle = '#1F5C46';
      g.font = '700 92px Lora, Georgia, serif';
      g.fillText('140', 64, 354);
      g.fillStyle = '#486257';
      g.font = '600 24px "Plus Jakarta Sans", sans-serif';
      g.fillText('popok sekali pakai tergantikan', 64, 402);

      kartu(458, 296);
      g.fillStyle = '#486257';
      g.font = '600 23px "Plus Jakarta Sans", sans-serif';
      g.fillText('Sampah dicegah per minggu (kg)', 64, 504);
      const bars = [48, 76, 98, 122, 148, 174];
      bars.forEach((b, i) => {
        g.fillStyle = i === bars.length - 1 ? '#E5A435' : '#8DBF98';
        roundRect(g, 68 + i * 64, 718 - b, 42, b, 10);
        g.fill();
      });

      kartu(774, 168, '#143D2E', '');
      g.fillStyle = '#E5A435';
      g.beginPath();
      g.arc(82, 858, 22, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#FCFBF7';
      g.font = '700 30px "Plus Jakarta Sans", sans-serif';
      g.fillText('Keluarga Bebas Pospak', 124, 852);
      g.fillStyle = '#DCE8DA';
      g.font = '500 23px "Plus Jakarta Sans", sans-serif';
      g.fillText('21 kg sampah tercegah bulan ini', 124, 896);
    }
  };

  draw();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }
  return tex;
}

export interface PhoneGroup extends THREE.Group {
  userData: {
    setScreen: (k: 'pesan' | 'laporan') => void;
    float: THREE.Mesh;
    tick?: (t: number) => void;
  };
}

export function makePhone(): PhoneGroup {
  const group = new THREE.Group() as PhoneGroup;
  const body = new THREE.Mesh(
    new RoundedBoxGeometry(1.16, 2.34, 0.12, 5, 0.14),
    new THREE.MeshStandardMaterial({
      color: 0x16382b,
      roughness: 0.28,
      metalness: 0.32,
    })
  );
  const screens = {
    pesan: phoneScreen('pesan'),
    laporan: phoneScreen('laporan'),
  };
  const layar = new THREE.Mesh(
    new THREE.PlaneGeometry(1.04, 2.08),
    new THREE.MeshBasicMaterial({ map: screens.pesan, toneMapped: false })
  );
  layar.position.z = 0.062;
  body.add(layar);
  body.position.y = 1.25;
  body.rotation.set(-0.1, -0.32, 0.05);
  group.add(shadowAll(body));
  group.userData.setScreen = (k) => {
    layar.material.map = screens[k];
    layar.material.needsUpdate = true;
  };
  group.userData.float = body;
  return group;
}

/* Kemasan kain linen tertutup berisi popok bersih. */
export function makeParcel(): THREE.Group {
  const group = new THREE.Group();
  const kain = new THREE.MeshStandardMaterial({ color: WARNA.krem, roughness: 0.95 });
  const pita = new THREE.MeshStandardMaterial({ color: WARNA.hijau, roughness: 0.72 });
  const box = new THREE.Mesh(new RoundedBoxGeometry(1.82, 1.0, 1.32, 6, 0.22), kain);
  box.position.y = 0.5;
  const p1 = new THREE.Mesh(new RoundedBoxGeometry(1.86, 1.04, 0.2, 4, 0.08), pita);
  p1.position.y = 0.5;
  const p2 = new THREE.Mesh(new RoundedBoxGeometry(0.2, 1.04, 1.36, 4, 0.08), pita);
  p2.position.y = 0.5;

  const simpul = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.06, 14, 28), pita);
  simpul.position.set(-0.16, 1.08, 0);
  simpul.rotation.set(0, 0.35, 0.48);
  const simpul2 = simpul.clone();
  simpul2.position.x = 0.16;
  simpul2.rotation.z = -0.48;

  const tag = new THREE.Mesh(
    new RoundedBoxGeometry(0.52, 0.32, 0.025, 2, 0.04),
    new THREE.MeshStandardMaterial({ color: WARNA.kuning, roughness: 0.62 })
  );
  tag.position.set(0.54, 0.62, 0.68);
  tag.rotation.z = -0.14;

  group.add(box, p1, p2, simpul, simpul2, tag);
  return shadowAll(group);
}

/* Ember tertutup untuk popok kotor, dengan stiker Si Pin. */
export function makeBucket(stikerTex?: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  const hijau = new THREE.MeshStandardMaterial({ color: WARNA.hijau, roughness: 0.42 });
  const tua = new THREE.MeshStandardMaterial({ color: WARNA.hijauTua, roughness: 0.36 });
  const badan = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.62, 1.5, 48), hijau);
  badan.position.y = 0.75;
  const tutup = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.84, 0.16, 48), tua);
  tutup.position.y = 1.56;
  const tombol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.2, 0.08, 28),
    new THREE.MeshStandardMaterial({ color: WARNA.kuning, roughness: 0.45 })
  );
  tombol.position.y = 1.68;
  const gagang = new THREE.Mesh(
    new THREE.TorusGeometry(0.8, 0.032, 12, 48, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xd9d4c7, metalness: 0.65, roughness: 0.28 })
  );
  gagang.position.y = 1.15;
  gagang.rotation.set(-0.5, 0, 0);
  group.add(badan, tutup, tombol, gagang);

  if (stikerTex) {
    const stiker = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.72),
      new THREE.MeshStandardMaterial({
        map: stikerTex,
        transparent: true,
        roughness: 0.55,
      })
    );
    stiker.position.set(0, 0.8, 0.72);
    stiker.rotation.x = -0.1;
    group.add(stiker);
  }
  return shadowAll(group);
}

/* Tumpukan kain majun (kain lap) dari popok yang sudah aus. */
export function makeMajun(): THREE.Group {
  const rnd = acak(5);
  const group = new THREE.Group();
  const warna = [
    WARNA.hijau,
    WARNA.hijauMuda,
    WARNA.krem,
    WARNA.segar,
    WARNA.hijauTua,
    WARNA.krem,
    WARNA.hijauMuda,
    WARNA.hijau,
  ];
  warna.forEach((w, i) => {
    const kain = new THREE.Mesh(
      new RoundedBoxGeometry(1.52 - rnd() * 0.18, 0.09, 1.06 - rnd() * 0.14, 3, 0.04),
      new THREE.MeshStandardMaterial({ color: w, roughness: 0.96 })
    );
    kain.position.set((rnd() - 0.5) * 0.14, 0.05 + i * 0.095, (rnd() - 0.5) * 0.14);
    kain.rotation.y = (rnd() - 0.5) * 0.32;
    group.add(kain);
  });

  const besi = new THREE.MeshStandardMaterial({
    color: 0xd4d8db,
    metalness: 0.85,
    roughness: 0.22,
  });
  const gagang = new THREE.MeshStandardMaterial({ color: WARNA.kuning, roughness: 0.45 });
  const bilah1 = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.028, 0.095, 2, 0.012), besi);
  const bilah2 = bilah1.clone();
  bilah1.rotation.y = 0.18;
  bilah2.rotation.y = -0.18;
  const c1 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.034, 10, 24), gagang);
  const c2 = c1.clone();
  c1.rotation.x = c2.rotation.x = Math.PI / 2;
  c1.position.set(-0.55, 0, 0.12);
  c2.position.set(-0.55, 0, -0.12);

  const gunting = new THREE.Group();
  gunting.add(bilah1, bilah2, c1, c2);
  gunting.position.set(0.55, 0.84, 0.25);
  gunting.rotation.set(0, -0.6, 0.12);
  group.add(gunting);

  return shadowAll(group);
}

/* Sinar scan QR yang naik-turun di atas popok, plus lencana "+1 cuci". */
export function makeScanner(): THREE.Group {
  const group = new THREE.Group();
  const sinar = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 0.045),
    new THREE.MeshBasicMaterial({
      color: 0x56f09f,
      transparent: true,
      opacity: 0.9,
      toneMapped: false,
      side: THREE.DoubleSide,
    })
  );
  const cahaya = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 0.55),
    new THREE.MeshBasicMaterial({
      color: 0x5ea878,
      transparent: true,
      opacity: 0.16,
      toneMapped: false,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  sinar.position.z = cahaya.position.z = 1.2;
  group.add(cahaya, sinar);

  const cv = document.createElement('canvas');
  cv.width = 280;
  cv.height = 128;
  const g = cv.getContext('2d')!;
  const draw = () => {
    g.clearRect(0, 0, 280, 128);
    g.fillStyle = '#E5A435';
    roundRect(g, 8, 12, 264, 104, 52);
    g.fill();
    g.fillStyle = '#143D2E';
    g.font = '700 50px "Plus Jakarta Sans", sans-serif';
    g.textAlign = 'center';
    g.fillText('+1 cuci', 140, 82);
  };
  draw();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (typeof document !== 'undefined' && document.fonts) {
    document.fonts.ready.then(() => {
      draw();
      tex.needsUpdate = true;
    });
  }

  const label = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, toneMapped: false })
  );
  label.scale.set(0.88, 0.4, 1);
  label.position.set(1.12, 2.3, 0.4);
  group.add(label);

  group.userData.tick = (t: number) => {
    const y = 0.25 + (Math.sin(t * 1.8) * 0.5 + 0.5) * 1.6;
    sinar.position.y = cahaya.position.y = y;
    label.position.y = 2.05 + Math.sin(t * 2.2) * 0.08;
  };
  return group;
}
