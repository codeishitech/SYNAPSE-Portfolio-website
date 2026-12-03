import {type PointerEvent, useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {motion, useMotionTemplate, useMotionValue, useSpring} from 'motion/react';
import {ArrowUpRight} from 'lucide-react';
import {WORLD_MAP} from '../data/worlds';
import {useReducedMotionPreference} from '../utils/webgl';
import type {ProjectCaseStudy} from '../types/portfolio';

interface ProjectCardProps {
  project: ProjectCaseStudy;
}

export function ProjectCard({project}: ProjectCardProps) {
  const world = WORLD_MAP[project.worldId];
  const accentHex = world?.accentHex ?? '#35DDF5';
  const reducedMotion = useReducedMotionPreference();
  const cardRef = useRef<HTMLDivElement>(null);
  const [hoverCapable, setHoverCapable] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setHoverCapable(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setHoverCapable(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const tiltEnabled = hoverCapable && !reducedMotion;

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, {stiffness: 240, damping: 24, mass: 0.5});
  const rotateY = useSpring(rawRotateY, {stiffness: 240, damping: 24, mass: 0.5});

  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(50);
  const sheenGradient = useMotionTemplate`radial-gradient(280px circle at ${pointerX}% ${pointerY}%, ${accentHex}18, transparent 70%)`;

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!tiltEnabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;

    rawRotateY.set((relX - 0.5) * 5.2);
    rawRotateX.set((0.5 - relY) * 5.2);
    pointerX.set(relX * 100);
    pointerY.set(relY * 100);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#35DDF5]"
    >
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          tiltEnabled
            ? {
                rotateX,
                rotateY,
                transformPerspective: 960,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        whileHover={reducedMotion ? undefined : {y: -3}}
        whileTap={reducedMotion ? undefined : {scale: 0.992}}
        transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
        className="relative flex h-full flex-col justify-between overflow-hidden rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 transition-[border-color,background-color,box-shadow] duration-300 group-hover:border-[#725BFF]/75 group-hover:bg-[#111732] group-hover:shadow-[0_14px_34px_-16px_rgba(53,221,245,0.22)]"
      >
        {/* Subtle pointer-tracking radial illumination */}
        {tiltEnabled && (
          <motion.div
            aria-hidden="true"
            style={{background: sheenGradient}}
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}

        <div className="relative z-10">
          {/* Quiet unboxed metadata line */}
          <div className="flex items-center justify-between gap-3 text-xs text-[#929AB5]">
            <span className="truncate">
              <span style={{color: accentHex}} className="font-medium">
                {world?.name ?? project.worldId}
              </span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span className="transition-colors duration-200 group-hover:text-[#F1F2FF]/85">
                {project.status}
              </span>
            </span>
            <span className="font-mono tabular-nums shrink-0 transition-colors duration-200 group-hover:text-[#35DDF5]">
              {project.year}
            </span>
          </div>

          <h3 className="mt-3 font-display text-xl font-semibold text-[#F1F2FF] group-hover:text-[#35DDF5] transition-colors duration-200">
            {project.title}
          </h3>
          <p className="mt-2 text-sm text-[#929AB5] leading-relaxed">
            {project.summary}
          </p>

          <p className="mt-3 font-mono text-[11px] text-[#929AB5] truncate">
            {project.categories.join(' · ')}
          </p>
        </div>

        <div className="relative z-10 mt-6 pt-5 border-t border-[#1C2344] transition-colors duration-200 group-hover:border-[#293463]">
          {/* Key quantitative metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
            {project.metrics.slice(0, 3).map((m) => (
              <div key={m.label}>
                <div className="font-mono text-base font-semibold text-[#F1F2FF] tabular-nums transition-colors duration-200 group-hover:text-[#F8F9FF]">
                  {m.value}
                </div>
                <div className="text-[11px] text-[#929AB5] truncate">{m.label}</div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-4 text-xs">
            <span className="text-[#929AB5] truncate">
              {project.techStack.slice(0, 4).join(' · ')}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-[#35DDF5] shrink-0">
              <span>Case Study</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
