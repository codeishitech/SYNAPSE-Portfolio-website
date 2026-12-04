import {useCallback, useEffect, useRef, useState} from 'react';
import {motion} from 'motion/react';
import {ArrowRight} from 'lucide-react';
import {useReducedMotionPreference} from '../utils/webgl';
import {NeuralBrainVisual} from './NeuralBrainVisual';

interface CinematicIntroProps {
  onFinish: () => void;
}

export function CinematicIntro({onFinish}: CinematicIntroProps) {
  const reducedMotion = useReducedMotionPreference();

  const [titleVisible, setTitleVisible] = useState(() => reducedMotion);
  const [exiting, setExiting] = useState(false);

  const completedRef = useRef(false);
  const finishTimerRef = useRef<number | undefined>(undefined);
  const titleTimerRef = useRef<number | undefined>(undefined);
  const introTimerRef = useRef<number | undefined>(undefined);

  const handleComplete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;

    if (titleTimerRef.current) window.clearTimeout(titleTimerRef.current);
    if (introTimerRef.current) window.clearTimeout(introTimerRef.current);

    if (reducedMotion) {
      onFinish();
      return;
    }

    setExiting(true);
    finishTimerRef.current = window.setTimeout(() => {
      onFinish();
    }, 550);
  }, [onFinish, reducedMotion]);

  // Keyboard skip accessibility (Escape / Space)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        handleComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleComplete]);

  // Clean up all timers on unmount
  useEffect(() => {
    return () => {
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
      if (titleTimerRef.current) window.clearTimeout(titleTimerRef.current);
      if (introTimerRef.current) window.clearTimeout(introTimerRef.current);
    };
  }, []);

  // Choreography timeline (respects prefers-reduced-motion)
  useEffect(() => {
    if (reducedMotion) {
      setTitleVisible(true);
      introTimerRef.current = window.setTimeout(handleComplete, 2000);
      return () => {
        if (introTimerRef.current) window.clearTimeout(introTimerRef.current);
      };
    }

    titleTimerRef.current = window.setTimeout(() => {
      setTitleVisible(true);
    }, 850);

    introTimerRef.current = window.setTimeout(handleComplete, 6000);

    return () => {
      if (titleTimerRef.current) window.clearTimeout(titleTimerRef.current);
      if (introTimerRef.current) window.clearTimeout(introTimerRef.current);
    };
  }, [reducedMotion, handleComplete]);

  const transitionEasing: [number, number, number, number] = [0.16, 1, 0.3, 1];

  return (
    <motion.div
      initial={{opacity: 1}}
      animate={{opacity: exiting ? 0 : 1}}
      transition={{duration: reducedMotion ? 0 : 0.55, ease: transitionEasing}}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#040714] text-[#F1F2FF] overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="SYNAPSE Neural Brain Introduction"
    >
      {/* Subtle midnight-navy ambient backdrop blending cleanly with the homepage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_74%_58%_at_50%_42%,rgba(28,35,96,0.22)_0%,rgba(4,7,20,0)_72%)]"
      />

      {/* Centered Pure-Code Brain Neural Visualization */}
      <motion.div
        initial={reducedMotion ? false : {opacity: 0, scale: 0.98}}
        animate={{opacity: 1, scale: 1}}
        transition={{duration: reducedMotion ? 0 : 0.85, ease: transitionEasing}}
        className="relative z-10 flex-1 min-h-0 w-full flex items-center justify-center px-3 sm:px-8 pt-6 sm:pt-10 pb-2"
      >
        <NeuralBrainVisual reducedMotion={reducedMotion} />
      </motion.div>

      {/* Subtle dark bottom scrim ensuring clean text contrast below the brain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-48 sm:h-44 bg-gradient-to-t from-[#040714] via-[#040714]/88 to-transparent"
      />

      {/* SYNAPSE Title & Tagline — cleanly positioned below the brain */}
      <div className="relative z-20 shrink-0 w-full max-w-2xl px-6 pb-16 sm:pb-10 pt-1 text-center pointer-events-none">
        <motion.h1
          initial={reducedMotion ? false : {opacity: 0, y: 10, letterSpacing: '0.06em'}}
          animate={{
            opacity: titleVisible ? 1 : 0,
            y: titleVisible ? 0 : 10,
            letterSpacing: titleVisible ? '-0.02em' : '0.06em',
          }}
          transition={{duration: reducedMotion ? 0 : 0.7, ease: transitionEasing}}
          className="font-display text-3xl sm:text-5xl font-bold text-[#F1F2FF] drop-shadow-[0_4px_24px_rgba(4,7,20,0.95)]"
        >
          SYNAPSE
        </motion.h1>

        <motion.p
          initial={reducedMotion ? false : {opacity: 0, y: 8}}
          animate={{
            opacity: titleVisible ? 1 : 0,
            y: titleVisible ? 0 : 8,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.65,
            delay: reducedMotion ? 0 : 0.14,
            ease: transitionEasing,
          }}
          className="mt-1.5 sm:mt-2 text-sm sm:text-lg font-medium text-[#D6CEFF]"
        >
          A Universe of Intelligence
        </motion.p>

        <motion.p
          initial={reducedMotion ? false : {opacity: 0, y: 6}}
          animate={{
            opacity: titleVisible ? 1 : 0,
            y: titleVisible ? 0 : 6,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.6,
            delay: reducedMotion ? 0 : 0.26,
            ease: transitionEasing,
          }}
          className="mt-1.5 sm:mt-2 font-mono text-[11px] sm:text-xs tracking-[0.14em] text-[#9FA8C7]"
        >
          AI/ML Engineer · Researcher · Builder
        </motion.p>
      </div>

      {/* Instant Skip Control */}
      <button
        type="button"
        onClick={handleComplete}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 inline-flex items-center gap-2 rounded-lg border border-[#28306B] bg-[#080B18]/90 px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs font-medium text-[#DCD5FF] hover:border-[#725BFF]/80 hover:bg-[#10152C] hover:text-[#F1F2FF] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
      >
        <span>Skip Introduction</span>
        <ArrowRight className="h-3.5 w-3.5 text-[#B8ACFF]" />
      </button>
    </motion.div>
  );
}
