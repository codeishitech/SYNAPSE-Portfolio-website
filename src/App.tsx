import {useEffect, useState} from 'react';
import {HashRouter, Navigate, Route, Routes, useLocation} from 'react-router-dom';
import {AnimatePresence, motion} from 'motion/react';
import {AmbientBackdrop} from './components/AmbientBackdrop';
import {CinematicIntro} from './components/CinematicIntro';
import {Footer} from './components/Footer';
import {Navbar} from './components/Navbar';
import {PortfolioAssistant} from './components/PortfolioAssistant';
import {ResumeModal} from './components/ResumeModal';
import {AboutPage} from './pages/AboutPage';
import {ContactPage} from './pages/ContactPage';
import {HomePage} from './pages/HomePage';
import {MissionControlPage} from './pages/MissionControlPage';
import {ProjectDetailPage} from './pages/ProjectDetailPage';
import {ResearchPage} from './pages/ResearchPage';
import {UniversePage} from './pages/UniversePage';
import {WorldPage} from './pages/WorldPage';
import {useReducedMotionPreference} from './utils/webgl';

const INTRO_STORAGE_KEY = 'synapse_intro_seen_v1';

function ScrollToTop() {
  const {pathname} = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const location = useLocation();
  const reducedMotion = useReducedMotionPreference();
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      const seen = sessionStorage.getItem(INTRO_STORAGE_KEY);
      return !seen && window.location.hash !== '#/universe';
    } catch {
      return false;
    }
  });
  const [resumeOpen, setResumeOpen] = useState(false);

  const finishIntro = () => {
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // Ignore sessionStorage restrictions
    }
    setShowIntro(false);
  };

  const replayIntro = () => {
    window.scrollTo(0, 0);
    setShowIntro(true);
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#080B18] text-[#F1F2FF]">
      <ScrollToTop />

      <AmbientBackdrop />

      {showIntro && <CinematicIntro onFinish={finishIntro} />}

      <Navbar onOpenResume={() => setResumeOpen(true)} />

      <main className="relative z-10 flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={reducedMotion ? false : {opacity: 0, y: 6}}
            animate={{opacity: 1, y: 0}}
            exit={reducedMotion ? undefined : {opacity: 0, y: -4}}
            transition={{duration: reducedMotion ? 0 : 0.2, ease: [0.16, 1, 0.3, 1]}}
          >
            <Routes location={location}>
              <Route path="/" element={<HomePage suspendHero3D={showIntro} />} />
              <Route path="/universe" element={<UniversePage />} />
              <Route path="/universe/neuroverse" element={<WorldPage worldId="neuroverse" />} />
              <Route path="/universe/vision-world" element={<WorldPage worldId="vision-world" />} />
              <Route
                path="/universe/applied-intelligence"
                element={<WorldPage worldId="applied-intelligence" />}
              />
              <Route
                path="/universe/research-station"
                element={<WorldPage worldId="research-station" />}
              />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/mission-control" element={<MissionControlPage />} />
              <Route path="/research" element={<ResearchPage />} />
              <Route path="/about" element={<AboutPage onOpenResume={() => setResumeOpen(true)} />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>

      <div className="relative z-10">
        <Footer onReplayIntro={replayIntro} />
      </div>

      {!showIntro && <PortfolioAssistant />}

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  );
}
