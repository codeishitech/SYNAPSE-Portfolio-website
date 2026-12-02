import {useEffect, useState} from 'react';
import {HashRouter, Navigate, Route, Routes, useLocation} from 'react-router-dom';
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

const INTRO_STORAGE_KEY = 'synapse_intro_seen_v1';

function ScrollToTop() {
  const {pathname} = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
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
    <div className="min-h-screen flex flex-col bg-[#080B18] text-[#F1F2FF]">
      <ScrollToTop />

      {showIntro && <CinematicIntro onFinish={finishIntro} />}

      <Navbar onOpenResume={() => setResumeOpen(true)} />

      <main className="flex-1">
        <Routes>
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
      </main>

      <Footer onReplayIntro={replayIntro} />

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
