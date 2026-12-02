import {Link} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import {WORLD_MAP} from '../data/worlds';
import type {ProjectCaseStudy} from '../types/portfolio';

interface ProjectCardProps {
  project: ProjectCaseStudy;
}

export function ProjectCard({project}: ProjectCardProps) {
  const world = WORLD_MAP[project.worldId];

  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group flex flex-col justify-between rounded-xl border border-[#1E2547] bg-[#0D1226] p-6 transition-colors duration-200 hover:border-[#725BFF]/70 hover:bg-[#111732]"
    >
      <div>
        {/* Quiet unboxed metadata line */}
        <div className="flex items-center justify-between gap-3 text-xs text-[#929AB5]">
          <span className="truncate">
            <span style={{color: world?.accentHex ?? '#35DDF5'}} className="font-medium">
              {world?.name ?? project.worldId}
            </span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span>{project.status}</span>
          </span>
          <span className="font-mono tabular-nums shrink-0">{project.year}</span>
        </div>

        <h3 className="mt-3 font-display text-xl font-semibold text-[#F1F2FF] group-hover:text-[#35DDF5] transition-colors">
          {project.title}
        </h3>
        <p className="mt-2 text-sm text-[#929AB5] leading-relaxed">
          {project.summary}
        </p>

        <p className="mt-3 font-mono text-[11px] text-[#929AB5] truncate">
          {project.categories.join(' · ')}
        </p>
      </div>

      <div className="mt-6 pt-5 border-t border-[#1C2344]">
        {/* Key quantitative metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
          {project.metrics.slice(0, 3).map((m) => (
            <div key={m.label}>
              <div className="font-mono text-base font-semibold text-[#F1F2FF] tabular-nums">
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
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
