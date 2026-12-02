import {lazy, Suspense, useCallback, useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowRight} from 'lucide-react';
import {detectWebGLCapabilities, useReducedMotionPreference} from '../utils/webgl';

const OpeningCanvas = lazy(() =>
  import('../three/OpeningCanvas').then((m) => ({default: m.OpeningCanvas})),
);

interface CinematicIntroProps {
  onFinish: () => void;
}

export function CinematicIntro({onFinish}: CinematicIntroProps) {
  const reducedMotion = useReducedMotionPreference();
  const [stage, setStage] = useState<'dark' | 'stars' | 'neural' | 'identity'>('dark');
  const [exiting, setExiting] = useState(false);
  const {available: webglAvailable, isSoftwareGl} = detectWebGLCapabilities();

  const handleComplete = useCallback(() => {
    setExiting(true);
    window.setTimeout(() => {
      onFinish();
    }, 520);
  }, [onFinish]);

  useEffect(() => {
    if (reducedMotion) {
      onFinish();
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        handleComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    // Fallback timer if WebGL is unavailable
    let fallbackTimer: number | undefined;
    if (!webglAvailable) {
      setStage('identity');
      fallbackTimer = window.setTimeout(handleComplete, 2600);
    }

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
    };
  }, [reducedMotion, webglAvailable, handleComplete, onFinish]);

  if (reducedMotion) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{opacity: 1}}
        animate={{opacity: exiting ? 0 : 1}}
        transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
        className="fixed inset-0 z-50 bg-[#080B18] text-[#F1F2FF] overflow-hidden select-none"
        role="dialog"
        aria-label="SYNAPSE Introduction Sequence"
      >
        {webglAvailable ? (
          <Suspense fallback={<div className="h-full w-full bg-[#080B18]" />}>
            <OpeningCanvas
              isSoftwareGl={isSoftwareGl}
              onSequenceStage={setStage}
              onComplete={handleComplete}
            />
          </Suspense>
        ) : (
          <div className="h-full w-full synapse-grid-bg flex items-center justify-center">
            <svg viewBox="0 0 260 180" className="w-64 h-44 opacity-80" aria-hidden="true">
              <g stroke="#293568" strokeWidth="1.2" fill="none">
                <path d="M40 120 Q95 70 130 90 T220 55" />
                <path d="M45 55 Q100 105 130 90 T215 130" />
                <path d="M85 32 Q115 72 130 90 T180 148" />
              </g>
              <circle cx="130" cy="90" r="7" fill="#F8F9FF" opacity="0.85" />
              <circle cx="40" cy="120" r="3.5" fill="#35DDF5" />
              <circle cx="45" cy="55" r="3.5" fill="#725BFF" />
              <circle cx="220" cy="55" r="3.5" fill="#35DDF5" />
              <circle cx="215" cy="130" r="3.5" fill="#725BFF" />
            </svg>
          </div>
        )}

        {/* Identity Reveal Overlay */}
        <div className="pointer-events-none fixed inset-0 flex flex-col items-center justify-center px-6 text-center">
          <motion.div
            initial={{opacity: 0, y: 12}}
            animate={{
              opacity: stage === 'identity' ? 1 : 0,
              y: stage === 'identity' ? 0 : 12,
            }}
            transition={{duration: 0.7, ease: [0.16, 1, 0.3, 1]}}
            className="max-w-xl"
          >
            <p className="font-mono text-xs tracking-[0.22em] uppercase mb-3">
              <span className="text-[#F8F9FF] font-semibold">Ishita Singh</span>
              <span className="text-[#3A4578] mx-2">·</span>
              <span className="text-[#35DDF5]">AI/ML &amp; NeuroAI</span>
            </p>
            <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-[#F1F2FF]">
              SYNAPSE
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#929AB5]">
              A Universe of Intelligence.
            </p>
          </motion.div>
        </div>

        {/* Skip Intro Button */}
        <button
          type="button"
          onClick={handleComplete}
          className="fixed bottom-6 right-6 z-10 inline-flex items-center gap-2 rounded-lg border border-[#262E54] bg-[#0D1226]/90 px-4 py-2.5 text-xs font-medium text-[#F1F2FF] hover:border-[#35DDF5]/60 hover:text-[#35DDF5] transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Skip Introduction</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
