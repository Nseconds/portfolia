import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Hand, X } from 'lucide-react';

/**
 * Opt-in hand-gesture navigation.
 * - Camera starts only after the visitor clicks "Enable".
 * - Hand tracking runs fully in the browser (MediaPipe). No video is uploaded.
 *
 * Gestures (one hand, palm facing camera):
 *   index finger high in frame  -> scroll up
 *   index finger low in frame   -> scroll down
 *   pinch (thumb + index)       -> click whatever the pointer is over
 */

const WASM = '/mediapipe/wasm'; // self-hosted (copied from node_modules/@mediapipe/tasks-vision/wasm)
const MODEL = '/models/hand_landmarker.task'; // self-hosted: Google's bucket blocks cross-site loading (CORS)

type Status = 'off' | 'asking' | 'loading' | 'on' | 'error';

export const GestureControl: React.FC = () => {
  const [status, setStatus] = useState<Status>('off');
  const [error, setError] = useState('');
  const [pointer, setPointer] = useState<{ x: number; y: number; pinch: boolean } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const lastClick = useRef(0);

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setPointer(null);
    setStatus('off');
  }, []);

  useEffect(() => stop, [stop]);

  const start = async () => {
    setStatus('loading');
    try {
      const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision');
      const fileset = await FilesetResolver.forVisionTasks(WASM);
      const landmarker = await HandLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numHands: 1,
      });

      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
      streamRef.current = stream;
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      setStatus('on');

      let lastTime = -1;
      const loop = () => {
        if (!streamRef.current) return;
        if (video.currentTime !== lastTime) {
          lastTime = video.currentTime;
          const res = landmarker.detectForVideo(video, performance.now());
          const hand = res.landmarks?.[0];
          if (hand) {
            const tip = hand[8];   // index fingertip
            const thumb = hand[4]; // thumb tip
            // mirror x so moving your hand right moves the pointer right
            const x = (1 - tip.x) * window.innerWidth;
            const y = tip.y * window.innerHeight;
            const pinch = Math.hypot(tip.x - thumb.x, tip.y - thumb.y) < 0.05;
            setPointer({ x, y, pinch });

            if (tip.y < 0.28) window.scrollBy({ top: -18 * (1 - tip.y / 0.28) - 4 });
            else if (tip.y > 0.72) window.scrollBy({ top: 18 * ((tip.y - 0.72) / 0.28) + 4 });

            const now = performance.now();
            if (pinch && now - lastClick.current > 900) {
              lastClick.current = now;
              const el = document.elementFromPoint(x, y) as HTMLElement | null;
              el?.closest<HTMLElement>('a,button,[role="tab"]')?.click();
            }
          } else {
            setPointer(null);
          }
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();
    } catch (e) {
      stop();
      setError(
        e instanceof DOMException && e.name === 'NotAllowedError'
          ? 'Camera permission was blocked.'
          : 'Gesture mode could not start on this device.'
      );
      setStatus('error');
    }
  };

  return (
    <>
      {/* launcher */}
      {status !== 'on' && (
        <motion.button
          type="button"
          data-gesture-launcher
          onClick={() => setStatus('asking')}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          className="hidden md:inline-flex fixed bottom-5 left-5 z-40 items-center space-x-2 bg-paper-surface border-2 border-ink rounded-sm px-3 py-2 shadow-brutal font-mono text-[11px] font-bold uppercase tracking-wider text-ink hover:bg-crayon-yellow"
        >
          <Hand className="w-4 h-4" />
          <span>Try gesture control</span>
        </motion.button>
      )}

      {/* consent dialog */}
      <AnimatePresence>
        {(status === 'asking' || status === 'loading' || status === 'error') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-ink/40 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Gesture control"
          >
            <motion.div
              initial={{ scale: 0.92, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              className="relative max-w-sm w-full bg-paper-surface border-2 border-ink rounded-sm shadow-brutal-lg p-6"
            >
              <button onClick={stop} aria-label="Close" className="absolute top-3 right-3 text-ink/60 hover:text-ink">
                <X className="w-5 h-5" />
              </button>
              <div className="font-handwriting text-2xl font-bold text-crayon-pink -rotate-1">wave hello ✋</div>
              <h3 className="font-sans text-xl font-black uppercase text-ink mt-1">Browse with your hand</h3>
              <ul className="mt-3 space-y-1.5 font-sans text-sm text-ink-light">
                <li>☝️ Finger <b>high</b> in the frame → scroll up</li>
                <li>👇 Finger <b>low</b> in the frame → scroll down</li>
                <li>🤏 <b>Pinch</b> thumb + index → click</li>
              </ul>
              <p className="mt-3 font-mono text-[11px] text-ink/60">
                Uses your camera only while on. Hand tracking runs on your device; no video leaves your browser.
              </p>
              {status === 'error' && <p className="mt-2 font-mono text-xs text-crayon-pink font-bold">{error}</p>}
              <button
                onClick={start}
                disabled={status === 'loading'}
                className="mt-4 w-full bg-ink text-paper-surface border-2 border-ink rounded-sm py-2.5 font-mono text-xs font-bold uppercase tracking-wider shadow-brutal-sm hover:bg-crayon-pink disabled:opacity-60"
              >
                {status === 'loading' ? 'Loading hand tracker…' : status === 'error' ? 'Try again' : 'Enable camera'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* live preview + stop */}
      <div className={`fixed bottom-5 left-5 z-40 ${status === 'on' ? '' : 'hidden'}`}>
        <div className="relative bg-paper-surface border-2 border-ink rounded-sm shadow-brutal p-1.5">
          <video ref={videoRef} playsInline muted className="w-40 h-[120px] object-cover -scale-x-100 rounded-[2px] bg-ink" />
          <div className="flex items-center justify-between mt-1.5 px-0.5">
            <span className="font-mono text-[10px] font-bold uppercase text-ink">
              <span className="inline-block w-2 h-2 rounded-full bg-[#22C55E] mr-1 animate-pulse" />
              gesture mode
            </span>
            <button onClick={stop} className="font-mono text-[10px] font-bold uppercase text-crayon-pink hover:underline">
              stop
            </button>
          </div>
        </div>
      </div>

      {/* on-screen hand pointer */}
      {pointer && (
        <div
          className="fixed z-[60] pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-transform"
          style={{ left: pointer.x, top: pointer.y }}
        >
          <div
            className={`w-7 h-7 rounded-full border-[3px] border-ink ${pointer.pinch ? 'bg-crayon-pink scale-75' : 'bg-crayon-yellow/80'}`}
          />
        </div>
      )}
    </>
  );
};
