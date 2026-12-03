import {useEffect, useState} from 'react';
import {Link, NavLink, useLocation} from 'react-router-dom';
import {AnimatePresence, motion} from 'motion/react';
import {FileText, Github, Menu, X} from 'lucide-react';
import {PROFILE} from '../data/profile';
import {useReducedMotionPreference} from '../utils/webgl';

interface NavbarProps {
  onOpenResume: () => void;
}

const NAV_ITEMS = [
  {label: 'Home', to: '/'},
  {label: 'Universe', to: '/universe'},
  {label: 'Research', to: '/research'},
  {label: 'Mission Control', to: '/mission-control'},
  {label: 'About', to: '/about'},
  {label: 'Contact', to: '/contact'},
];

export function Navbar({onOpenResume}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const reducedMotion = useReducedMotionPreference();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const isOverHero = location.pathname === '/' && !scrolled;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        isOverHero
          ? 'bg-transparent border-b border-transparent'
          : 'bg-[#080B18]/94 border-b border-[#1D2445]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-[0.14em] text-[#F1F2FF] hover:text-[#35DDF5] transition-colors whitespace-nowrap shrink-0"
        >
          SYNAPSE
        </Link>

        {/* Zone 2: Clean Single-Line Typographic Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#F1F2FF]'
                    : 'text-[#929AB5] hover:text-[#F1F2FF]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId={reducedMotion ? undefined : 'navbar-active-indicator'}
                    aria-hidden="true"
                    transition={{type: 'spring', stiffness: 420, damping: 34}}
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#35DDF5]"
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Zone 3: External GitHub & Resume Action */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <a
            href={PROFILE.links.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub Profile"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#929AB5] hover:text-[#F1F2FF] transition-colors whitespace-nowrap shrink-0"
          >
            <Github className="h-4 w-4" />
            <span>GitHub</span>
          </a>
          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2B3563] bg-[#151A35] px-4 py-2 text-xs font-medium text-[#F1F2FF] hover:border-[#35DDF5]/70 hover:text-[#35DDF5] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Resume</span>
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#252D52] bg-[#0D1226]/90 text-[#F1F2FF] hover:border-[#35DDF5]/60 active:scale-[0.96] transition-all cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={reducedMotion ? false : {opacity: 0, height: 0}}
            animate={{opacity: 1, height: 'auto'}}
            exit={reducedMotion ? undefined : {opacity: 0, height: 0}}
            transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
            className="lg:hidden overflow-hidden border-t border-[#1D2445] bg-[#080B18]"
          >
            <div className="px-4 py-4">
              <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive =
                    item.to === '/'
                      ? location.pathname === '/'
                      : location.pathname.startsWith(item.to);
                  return (
                    <motion.div
                      key={item.to}
                      initial={reducedMotion ? false : {opacity: 0, x: -8}}
                      animate={{opacity: 1, x: 0}}
                      transition={{duration: 0.2, delay: idx * 0.03, ease: [0.16, 1, 0.3, 1]}}
                    >
                      <NavLink
                        to={item.to}
                        className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[#151A35] text-[#35DDF5]'
                            : 'text-[#929AB5] hover:bg-[#10152C] hover:text-[#F1F2FF]'
                        }`}
                      >
                        <span>{item.label}</span>
                        {isActive && <span className="font-mono text-[11px] text-[#35DDF5]">Active</span>}
                      </NavLink>
                    </motion.div>
                  );
                })}
              </nav>

              <div className="mt-4 flex items-center gap-3 border-t border-[#1D2445] pt-4">
                <a
                  href={PROFILE.links.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-1 min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#252D52] bg-[#0D1226] text-xs font-medium text-[#F1F2FF] active:scale-[0.98] transition-transform"
                >
                  <Github className="h-4 w-4" />
                  <span>GitHub</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenResume();
                  }}
                  className="flex flex-1 min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#725BFF] text-xs font-medium text-[#F1F2FF] active:scale-[0.98] transition-transform cursor-pointer"
                >
                  <FileText className="h-4 w-4" />
                  <span>Resume</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
