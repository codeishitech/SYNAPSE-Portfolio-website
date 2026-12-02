import {Link} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import {PROFILE} from '../data/profile';

interface FooterProps {
  onReplayIntro?: () => void;
}

export function Footer({onReplayIntro}: FooterProps) {
  return (
    <footer className="border-t border-[#1D2445] bg-[#080B18] text-[#929AB5]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <div className="font-display text-base font-bold tracking-[0.14em] text-[#F1F2FF]">
              SYNAPSE
            </div>
            <p className="text-sm text-[#929AB5] max-w-sm leading-relaxed">
              {PROFILE.statement} Personal research and engineering portfolio of{' '}
              <span className="text-[#F1F2FF]">{PROFILE.owner.name}</span>.
            </p>
            <p className="font-mono text-xs text-[#929AB5]">
              {PROFILE.owner.degree} · {PROFILE.owner.institution}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[#F1F2FF]">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/universe" className="hover:text-[#35DDF5] transition-colors">
                  Interactive Universe
                </Link>
              </li>
              <li>
                <Link to="/research" className="hover:text-[#35DDF5] transition-colors">
                  Research &amp; Inquiry
                </Link>
              </li>
              <li>
                <Link to="/mission-control" className="hover:text-[#35DDF5] transition-colors">
                  Mission Control
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#35DDF5] transition-colors">
                  About Ishita Singh
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#35DDF5] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[#F1F2FF]">
              Worlds &amp; Channels
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/universe/neuroverse" className="hover:text-[#35DDF5] transition-colors">
                  Neuroverse — Computational Neuroscience
                </Link>
              </li>
              <li>
                <Link to="/universe/vision-world" className="hover:text-[#35DDF5] transition-colors">
                  Vision World — Computer Vision
                </Link>
              </li>
              <li>
                <Link
                  to="/universe/applied-intelligence"
                  className="hover:text-[#35DDF5] transition-colors"
                >
                  Applied Intelligence — AI Engineering
                </Link>
              </li>
              <li>
                <Link
                  to="/universe/research-station"
                  className="hover:text-[#35DDF5] transition-colors"
                >
                  Research Station — Experiments
                </Link>
              </li>
              <li className="pt-1">
                <a
                  href={PROFILE.links.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#F1F2FF] hover:text-[#35DDF5] transition-colors"
                >
                  <span>github.com/{PROFILE.links.githubUsername}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-[#1D2445] pt-6 text-xs">
          <p>
            © {new Date().getFullYear()} Ishita Singh · SYNAPSE Portfolio
          </p>
          <div className="flex items-center gap-5">
            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="text-[#929AB5] hover:text-[#35DDF5] transition-colors cursor-pointer"
              >
                Replay Opening Sequence
              </button>
            )}
            <Link to="/contact" className="hover:text-[#F1F2FF] transition-colors">
              Get in Touch
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
