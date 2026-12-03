import {useReducedMotionPreference} from '../utils/webgl';

export function AmbientBackdrop() {
  const reducedMotion = useReducedMotionPreference();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle architectural grid layer */}
      <div className="absolute inset-0 synapse-grid-bg opacity-40" />

      {/* Restrained ambient lighting pools (no harsh flashes or heavy noise) */}
      <div
        className={`absolute -top-40 -left-32 h-[540px] w-[540px] rounded-full bg-radial from-[#725BFF]/[0.065] via-[#725BFF]/[0.02] to-transparent ${
          reducedMotion ? '' : 'synapse-drift-slow'
        }`}
      />
      <div
        className={`absolute top-1/3 -right-40 h-[620px] w-[620px] rounded-full bg-radial from-[#35DDF5]/[0.05] via-[#35DDF5]/[0.015] to-transparent ${
          reducedMotion ? '' : 'synapse-drift-reverse'
        }`}
      />
    </div>
  );
}
