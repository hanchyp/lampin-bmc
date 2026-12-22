'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { SceneId } from '@/lib/lampin-data';
import {
  createStage,
  webglOk,
  SCENE_MODEL,
  type ModelKey,
  type ModelStatus,
  type StageController,
} from '@/lib/three/stage';
import { StageFallback } from '@/components/story/StageFallback';
import { cn } from '@/components/ui';

interface StageCanvasProps {
  sceneId: SceneId;
  pileProgress: number;
  stageLabel: string;
}

/** Kalau frame pertama belum juga tergambar dalam waktu ini, panggung dianggap macet → gambar cadangan. */
const FIRST_FRAME_TIMEOUT_MS = 6000;

type Mode = 'webgl' | 'fallback';

function initialMode(): Mode {
  if (typeof window === 'undefined') return 'fallback';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return !reduced && webglOk() ? 'webgl' : 'fallback';
}

/**
 * Isi panggung (mengisi penuh kotak induknya yang `relative`).
 * Bingkai, warna latar, dan chip babak diatur oleh StorySection.
 */
export default function StageCanvas({ sceneId, pileProgress, stageLabel }: StageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<StageController | null>(null);
  const pileRef = useRef(pileProgress);
  const sceneRef = useRef(sceneId);
  pileRef.current = pileProgress;
  sceneRef.current = sceneId;

  const [mode, setMode] = useState<Mode>(initialMode);
  const [firstFrame, setFirstFrame] = useState(false);
  const firstFrameRef = useRef(false);
  const [models, setModels] = useState<Record<ModelKey, ModelStatus>>({
    popok: 'loading',
    mesin: 'loading',
  });

  useEffect(() => {
    if (mode !== 'webgl') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let alive = true;
    let ctrl: StageController | null = null;
    try {
      ctrl = createStage(canvas, {
        onFirstFrame: () => {
          if (!alive) return;
          firstFrameRef.current = true;
          setFirstFrame(true);
        },
        onModel: (key, status) => alive && setModels((m) => (m[key] === status ? m : { ...m, [key]: status })),
        onContextLost: () => alive && setMode('fallback'),
      });
    } catch (err) {
      console.warn('Panggung 3D gagal dibuat, memakai gambar cadangan:', err);
      ctrl = null;
    }

    if (!ctrl) {
      setMode('fallback');
      return;
    }

    controllerRef.current = ctrl;
    ctrl.go(sceneRef.current, true);
    ctrl.setPile(pileRef.current);

    // Jaring pengaman: kalau render pertama tidak kunjung selesai, jangan biarkan
    // pengguna menatap tulisan "menyiapkan panggung" selamanya.
    const timer = window.setTimeout(() => {
      if (alive && !firstFrameRef.current) setMode('fallback');
    }, FIRST_FRAME_TIMEOUT_MS);

    return () => {
      alive = false;
      window.clearTimeout(timer);
      ctrl?.dispose();
      controllerRef.current = null;
    };
  }, [mode]);

  useEffect(() => {
    controllerRef.current?.go(sceneId);
  }, [sceneId]);

  useEffect(() => {
    controllerRef.current?.setPile(pileProgress);
  }, [pileProgress]);

  const isWebgl = mode === 'webgl';
  const neededModel = SCENE_MODEL[sceneId];
  const modelStatus = neededModel ? models[neededModel] : 'ready';
  // Babak yang butuh model GLB tapi modelnya belum siap/gagal → tampilkan gambar di atas kanvas.
  const showSceneFallback = !isWebgl || (firstFrame && modelStatus !== 'ready');
  const loading = isWebgl && !firstFrame;

  return (
    <div className="absolute inset-0">
      {isWebgl && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={cn(
            'absolute inset-0 block h-full w-full transition-opacity duration-500',
            firstFrame && !showSceneFallback ? 'opacity-100' : 'opacity-0'
          )}
        />
      )}

      {showSceneFallback && (
        <StageFallback sceneId={sceneId} pileProgress={pileProgress} label={stageLabel} />
      )}
      {isWebgl && <span className="sr-only">{stageLabel}</span>}

      {isWebgl && firstFrame && neededModel && modelStatus === 'loading' && (
        <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-paper/90 px-3 py-1 text-xs font-semibold text-ink-soft">
          Memuat model 3D…
        </span>
      )}

      {/* Overlay memuat: hanya sampai frame pertama tergambar (bukan menunggu model GLB). */}
      <div
        className={cn(
          'pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 transition-opacity duration-500',
          loading ? 'opacity-100' : 'opacity-0'
        )}
        aria-hidden="true"
      >
        <Image
          src="/img/maskot-si-pin.png"
          alt=""
          width={64}
          height={75}
          className="h-16 w-auto animate-pulse object-contain"
        />
        <span className="font-display text-sm font-medium text-forest-deep">Menyiapkan panggung…</span>
      </div>
    </div>
  );
}
