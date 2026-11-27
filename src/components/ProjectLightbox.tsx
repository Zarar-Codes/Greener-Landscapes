import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { PortfolioProject } from '../data/siteContent';

interface ProjectLightboxProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onEnquireSimilar: (project: PortfolioProject) => void;
}

export function ProjectLightbox({
  project,
  onClose,
  onPrev,
  onNext,
  onEnquireSimilar,
}: ProjectLightboxProps) {
  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose, onPrev, onNext]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-project-title"
      className="fixed inset-0 z-50 bg-[#121814]/88 flex items-center justify-center p-4 sm:p-6 md:p-10"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[#F7F6F2] text-[#1D231F] border border-[#DCD8CE]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Controls */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-[#DCD8CE]">
          <p className="text-xs text-[#4E5851] tracking-wide">
            {project.location} <span aria-hidden="true">·</span> {project.county}{' '}
            <span aria-hidden="true">·</span> {project.projectType}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous project"
              className="w-9 h-9 inline-flex items-center justify-center border border-[#DCD8CE] text-[#1D231F] hover:bg-[#ECEAE2] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next project"
              className="w-9 h-9 inline-flex items-center justify-center border border-[#DCD8CE] text-[#1D231F] hover:bg-[#ECEAE2] transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project view"
              className="w-9 h-9 inline-flex items-center justify-center bg-[#1D231F] text-[#F7F6F2] hover:bg-[#2C5436] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 bg-[#E7E4DC] relative min-h-[280px] sm:min-h-[380px]">
            <img
              src={project.image}
              alt={project.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#2C5436]">{project.location}, {project.county}</p>
              <h3 id="lightbox-project-title" className="font-display text-2xl sm:text-3xl leading-tight text-[#1D231F]">
                {project.headline}
              </h3>
              <p className="text-sm sm:text-base text-[#414A43] leading-relaxed">
                {project.details}
              </p>

              <div className="pt-4 border-t border-[#DCD8CE]">
                <p className="text-xs font-medium text-[#4E5851] mb-3">Key Landscaping Features</p>
                <ul className="space-y-2 text-sm text-[#1D231F]">
                  {project.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs text-[#2C5436] mt-0.5">—</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#DCD8CE]">
              <p className="text-xs text-[#5E6760] leading-relaxed">
                Project scope verified from Greener Landscapes&apos; regional portfolio. Representative Gloucestershire architectural imagery shown; full site portfolios are shared during consultations.
              </p>
              <button
                type="button"
                onClick={() => onEnquireSimilar(project)}
                className="w-full py-3 px-5 bg-[#2C5436] text-[#F7F6F2] text-sm font-medium hover:bg-[#1E3B25] transition-colors"
              >
                Enquire About Similar Work
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
