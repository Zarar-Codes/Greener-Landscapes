import { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import {
  APPROACH_PILLARS,
  CONTACT_DETAILS,
  ENVIRONMENTAL_PRACTICES,
  NAV_LINKS,
  PORTFOLIO_PROJECTS,
  PROCESS_STAGES,
  SERVICE_AREAS,
  SERVICE_CATEGORIES,
  SITE_IMAGES,
  TESTIMONIALS,
  type PortfolioProject,
  type ProjectCategoryOption,
} from './data/siteContent';
import { Navbar } from './components/Navbar';
import { BrandLogo } from './components/BrandLogo';
import { EditorialImage } from './components/EditorialImage';
import { GreenRoofStudio3D } from './components/GreenRoofStudio3D';
import { ProjectLightbox } from './components/ProjectLightbox';
import { LegalModal, type LegalTopic } from './components/LegalModal';
import { EnquiryForm } from './components/EnquiryForm';

type PortfolioFilter = 'All Projects' | PortfolioProject['filterGroup'];

const PORTFOLIO_FILTERS: PortfolioFilter[] = [
  'All Projects',
  'Design & Build',
  'Green Roofs & Eco',
  'Stone & Structure',
  'Water & Bridges',
];

export default function App() {
  const [selectedProjectType, setSelectedProjectType] = useState<ProjectCategoryOption>('Garden design');
  const [portfolioFilter, setPortfolioFilter] = useState<PortfolioFilter>('All Projects');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [legalTopic, setLegalTopic] = useState<LegalTopic>(null);
  const [heroParallaxY, setHeroParallaxY] = useState(0);

  // Subtle restrained hero parallax (respects prefers-reduced-motion)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 700);
        setHeroParallaxY(y * 0.14);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const filteredProjects = useMemo(() => {
    if (portfolioFilter === 'All Projects') return PORTFOLIO_PROJECTS;
    return PORTFOLIO_PROJECTS.filter((p) => p.filterGroup === portfolioFilter);
  }, [portfolioFilter]);

  const primaryServices = SERVICE_CATEGORIES.filter((s) => s.tier === 'primary');
  const flagshipService = SERVICE_CATEGORIES.find((s) => s.tier === 'flagship');
  const secondaryServices = SERVICE_CATEGORIES.filter((s) => s.tier === 'secondary');

  const scrollToSection = (id: string) => {
    const el = document.querySelector(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleEnquireForCategory = (category: ProjectCategoryOption) => {
    setSelectedProjectType(category);
    setLightboxIndex(null);
    scrollToSection('#contact');
  };

  const activeLightboxProject =
    lightboxIndex !== null && filteredProjects[lightboxIndex]
      ? filteredProjects[lightboxIndex]
      : null;

  const activeTestimonial = TESTIMONIALS[testimonialIndex];

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#1D231F] overflow-x-clip">
      <Navbar onConsultClick={() => scrollToSection('#contact')} />

      <main>
        {/* =================================================================
            HERO SECTION
           ================================================================= */}
        <section
          id="home"
          className="relative min-h-[92vh] lg:min-h-[95vh] flex flex-col justify-end overflow-hidden bg-[#17201A] text-[#F7F6F2]"
        >
          {/* Full-bleed LCP Hero Image (Eager, Priority High, Zero Lazy-Loading) */}
          <div className="absolute inset-0 overflow-hidden">
            <img
              src={SITE_IMAGES.hero}
              alt="Bespoke Cotswold garden with honed limestone terrace, dark cedar pergola, reflective stone-edged rill and perennial planting borders"
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              style={{ transform: `translate3d(0, ${heroParallaxY}px, 0) scale(1.04)` }}
              className="w-full h-full object-cover object-center will-change-transform"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#111814]/90 via-[#111814]/48 to-[#111814]/35"
            />
          </div>

          <div className="relative z-10 max-w-[1380px] w-full mx-auto px-5 sm:px-8 pt-28 pb-12 sm:pb-16 lg:pb-20">
            <div className="max-w-3xl space-y-6">
              <p className="text-xs sm:text-sm font-medium tracking-[0.04em] text-[#D7E2D4]">
                Garden Design <span aria-hidden="true">·</span> Landscaping{' '}
                <span aria-hidden="true">·</span> Construction
              </p>

              <h1 className="font-display font-normal text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[1.05] tracking-[-0.02em] text-[#F7F6F2]">
                Outdoor Spaces, Designed Around Nature.
              </h1>

              <p className="text-base sm:text-lg text-[#E6E8E2] leading-relaxed max-w-2xl tracking-[0.005em]">
                From considered garden design to complete landscaping and construction, Greener Landscapes creates distinctive outdoor spaces with a focus on quality workmanship and environmentally conscious practice.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('#contact')}
                  className="px-7 py-3.5 bg-[#F7F6F2] text-[#17201A] text-sm font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0"
                >
                  Start Your Garden Project
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('#projects')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#F7F6F2]/55 text-[#F7F6F2] text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore Our Work</span>
                  <ArrowDownRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quiet Positioning Strip */}
            <div className="mt-14 pt-6 border-t border-white/18 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-[#D6DBD4]">
              <p className="font-medium text-[#F1EFE9]">
                Thoughtfully Designed Gardens. Expertly Built. Naturally Better.
              </p>
              <p>Cheltenham, Gloucestershire · Serving Gloucestershire &amp; Beyond</p>
            </div>
          </div>
        </section>

        {/* =================================================================
            INTRODUCTION — MORE THAN LANDSCAPING
           ================================================================= */}
        <section id="approach" className="py-20 sm:py-28 lg:py-32">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              {/* Left Visual Column */}
              <div className="lg:col-span-5 space-y-6">
                <p className="text-xs font-medium text-[#2C5436]">Our Approach</p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.12] tracking-[-0.02em] text-[#1D231F]">
                  A Garden Should Be More Than an Outdoor Space.
                </h2>
                <p className="text-base text-[#464F48] leading-relaxed">
                  Every garden has its own character, opportunities and challenges. We bring design thinking, practical landscaping experience and thoughtful construction together to create outdoor spaces that work beautifully for the people who use them.
                </p>
                <div className="pt-2">
                  <EditorialImage
                    src={SITE_IMAGES.approach}
                    alt="Cotswold residential courtyard with hand-built honey limestone dry-stone retaining walls, honed sandstone paving and layered ornamental planting"
                    aspectClass="aspect-[4/3]"
                    fallbackLabel="Cotswold Garden Architecture"
                  />
                  <p className="text-xs text-[#646D66] mt-3">
                    Design thinking, durable Gloucestershire stone and natural planting brought together in one build.
                  </p>
                </div>
              </div>

              {/* Right Structured Principles Column */}
              <div className="lg:col-span-7 lg:pt-12">
                <div className="border-t border-[#DCD8CE] divide-y divide-[#DCD8CE]">
                  {APPROACH_PILLARS.map((pillar) => (
                    <div
                      key={pillar.index}
                      className="py-6 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
                    >
                      <span className="sm:col-span-2 font-mono text-xs tabular-nums text-[#2C5436]">
                        {pillar.index}
                      </span>
                      <div className="sm:col-span-10 space-y-1.5">
                        <h3 className="font-display text-xl sm:text-[1.35rem] text-[#1D231F] leading-snug">
                          {pillar.title}
                        </h3>
                        <p className="text-sm sm:text-[0.95rem] text-[#4E5851] leading-relaxed">
                          {pillar.body}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            SERVICES — SIX CLEAR VISUAL PATHWAYS + 3D ARCHITECTURAL STUDIO
           ================================================================= */}
        <section id="services" className="py-20 sm:py-28 bg-[#ECEAE2]/65 border-y border-[#DCD8CE]">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-16 lg:space-y-20">
            {/* Section Header */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
              <div className="lg:col-span-7 space-y-3">
                <p className="text-xs font-medium text-[#2C5436]">Services &amp; Capabilities</p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.1] tracking-[-0.02em] text-[#1D231F]">
                  From Initial Garden Concept to Specialist Construction.
                </h2>
              </div>
              <p className="lg:col-span-5 text-sm sm:text-base text-[#4E5851] leading-relaxed">
                Six focused service pathways structured around how real garden commissions unfold—whether you need full garden design, complete landscaping, or specialist green roof construction.
              </p>
            </div>

            {/* A & B: Primary Visual Prominence — Garden Design & Landscape Construction */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
              {primaryServices.map((service, idx) => (
                <article
                  key={service.id}
                  className="group bg-[#F7F6F2] border border-[#DCD8CE] flex flex-col justify-between"
                >
                  <div>
                    <EditorialImage
                      src={service.image}
                      alt={service.imageAlt}
                      aspectClass="aspect-[16/10]"
                      fallbackLabel={service.categoryLabel}
                    />
                    <div className="p-6 sm:p-8 lg:p-9 space-y-5">
                      <div className="flex items-center gap-3 text-xs text-[#4E5851]">
                        <span className="font-mono tabular-nums text-[#2C5436]">
                          0{idx + 1}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#2C5436]">{service.categoryLabel}</span>
                      </div>

                      <h3 className="font-display text-2xl sm:text-3xl leading-tight text-[#1D231F]">
                        {service.heading}
                      </h3>

                      <p className="text-sm sm:text-base text-[#464F48] leading-relaxed">
                        {service.description}
                      </p>

                      {service.secondaryNote && (
                        <p className="text-sm text-[#555F58] leading-relaxed">
                          {service.secondaryNote}
                        </p>
                      )}

                      <ul className="pt-4 border-t border-[#E2DFD6] grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs sm:text-sm text-[#2A332C]">
                        {service.capabilities.map((cap) => (
                          <li key={cap} className="flex items-start gap-2">
                            <span className="text-[#5E9448] font-mono text-xs mt-0.5">—</span>
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="px-6 sm:px-8 lg:px-9 pb-7 sm:pb-8">
                    <button
                      type="button"
                      onClick={() => handleEnquireForCategory(service.enquiryCategory)}
                      className="inline-flex items-center gap-2 text-sm font-medium text-[#2C5436] hover:text-[#1D231F] transition-colors group/btn"
                    >
                      <span className="underline underline-offset-4 decoration-[#2C5436]/50 group-hover/btn:decoration-[#1D231F]">
                        {service.ctaLabel}
                      </span>
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* C: Flagship Visual Prominence — Green Roofs & Living Walls + Interactive 3D Studio */}
            {flagshipService && (
              <div className="space-y-8">
                <article className="group bg-[#17201A] text-[#F7F6F2] border border-[#2A372F] grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
                    <div className="space-y-5">
                      <div className="flex items-center gap-3 text-xs text-[#A7C79B]">
                        <span className="font-mono tabular-nums">03</span>
                        <span aria-hidden="true">·</span>
                        <span>Specialist Capability · {flagshipService.categoryLabel}</span>
                      </div>

                      <h3 className="font-display text-3xl sm:text-4xl leading-[1.12] text-[#F7F6F2]">
                        {flagshipService.heading}
                      </h3>

                      <p className="text-sm sm:text-base text-[#DCE0DA] leading-relaxed tracking-[0.008em]">
                        {flagshipService.description}
                      </p>

                      {flagshipService.secondaryNote && (
                        <p className="text-sm text-[#BFC6BE] leading-relaxed tracking-[0.008em]">
                          {flagshipService.secondaryNote}
                        </p>
                      )}

                      <ul className="pt-5 border-t border-white/14 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#E9ECE7]">
                        {flagshipService.capabilities.map((cap) => (
                          <li key={cap} className="flex items-start gap-2">
                            <span className="text-[#8FB880] font-mono text-xs mt-0.5">—</span>
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => handleEnquireForCategory(flagshipService.enquiryCategory)}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-[#F7F6F2] text-[#17201A] text-sm font-medium hover:bg-white transition-colors whitespace-nowrap"
                      >
                        <span>{flagshipService.ctaLabel}</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-6 min-h-[320px] lg:min-h-full">
                    <EditorialImage
                      src={flagshipService.image}
                      alt={flagshipService.imageAlt}
                      aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full"
                      fallbackLabel="Green Roofs & Living Walls"
                    />
                  </div>
                </article>

                {/* Interactive Three.js Architectural Green Roof & Garden Studio */}
                <GreenRoofStudio3D
                  onDiscussGreenRoof={() => handleEnquireForCategory('Green roofs and living walls')}
                />
              </div>
            )}

            {/* D, E & F: Secondary Complementary Service Pathways */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
              {secondaryServices.map((service, idx) => (
                <article
                  key={service.id}
                  className="group bg-[#F7F6F2] border border-[#DCD8CE] flex flex-col justify-between"
                >
                  <div>
                    <EditorialImage
                      src={service.image}
                      alt={service.imageAlt}
                      aspectClass="aspect-[4/3]"
                      fallbackLabel={service.categoryLabel}
                    />
                    <div className="p-6 sm:p-7 space-y-4">
                      <div className="flex items-center gap-2.5 text-xs text-[#4E5851]">
                        <span className="font-mono tabular-nums text-[#2C5436]">0{idx + 4}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#2C5436]">{service.categoryLabel}</span>
                      </div>

                      <h3 className="font-display text-xl sm:text-2xl leading-snug text-[#1D231F]">
                        {service.heading}
                      </h3>

                      <p className="text-sm text-[#4E5851] leading-relaxed">
                        {service.description}
                      </p>

                      <ul className="pt-4 border-t border-[#E4E0D7] space-y-1.5 text-xs sm:text-sm text-[#2A332C]">
                        {service.capabilities.map((cap) => (
                          <li key={cap} className="flex items-start gap-2">
                            <span className="text-[#5E9448] font-mono text-xs mt-0.5">—</span>
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="px-6 sm:px-7 pb-6 sm:pb-7">
                    <button
                      type="button"
                      onClick={() => handleEnquireForCategory(service.enquiryCategory)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2C5436] hover:text-[#1D231F] transition-colors"
                    >
                      <span className="underline underline-offset-4 decoration-[#2C5436]/50">
                        {service.ctaLabel}
                      </span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* =================================================================
            FEATURED PROJECTS — VISUAL PORTFOLIO
           ================================================================= */}
        <section id="projects" className="py-20 sm:py-28 lg:py-32">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs font-medium text-[#2C5436]">Featured Portfolio</p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.1] tracking-[-0.02em] text-[#1D231F]">
                  Spaces We&apos;ve Brought to Life.
                </h2>
                <p className="text-sm sm:text-base text-[#4E5851] leading-relaxed">
                  Selected commissions across Cheltenham and the Cotswolds—from compact town courtyards and dry-stone terracing to domestic green roofs and stream-crossing garden bridges.
                </p>
              </div>

              {/* Interactive Filter Controls */}
              <div
                role="group"
                aria-label="Filter projects by discipline"
                className="flex flex-wrap items-center gap-1.5 bg-[#ECEAE2] p-1 border border-[#DCD8CE]"
              >
                {PORTFOLIO_FILTERS.map((filter) => {
                  const active = portfolioFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => {
                        setPortfolioFilter(filter);
                        setLightboxIndex(null);
                      }}
                      aria-pressed={active}
                      className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#1D231F] text-[#F7F6F2]'
                          : 'text-[#4E5851] hover:text-[#1D231F]'
                      }`}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Asymmetrical Editorial Portfolio Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-7 lg:gap-8">
              {filteredProjects.map((project, index) => {
                // Deliberate editorial asymmetry on desktop when showing full grid
                const spanClass =
                  portfolioFilter === 'All Projects'
                    ? index === 0 || index === 3
                      ? 'md:col-span-7'
                      : index === 1 || index === 2
                        ? 'md:col-span-5'
                        : 'md:col-span-6'
                    : 'md:col-span-6';

                return (
                  <article
                    key={project.id}
                    className={`group ${spanClass} bg-white border border-[#DCD8CE] flex flex-col justify-between transition-colors hover:border-[#A89578]`}
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(index)}
                      className="text-left block w-full focus-visible:outline-2"
                    >
                      <EditorialImage
                        src={project.image}
                        alt={project.imageAlt}
                        aspectClass={
                          spanClass === 'md:col-span-7' ? 'aspect-[16/10]' : 'aspect-[4/3]'
                        }
                        fallbackLabel={project.location}
                      />

                      <div className="p-6 sm:p-7 space-y-3">
                        <p className="text-xs text-[#4E5851]">
                          <span className="font-semibold text-[#2C5436]">{project.location}</span>{' '}
                          <span aria-hidden="true">·</span> {project.county}{' '}
                          <span aria-hidden="true">·</span> {project.projectType}
                        </p>

                        <h3 className="font-display text-xl sm:text-2xl text-[#1D231F] leading-snug group-hover:text-[#2C5436] transition-colors">
                          {project.headline}
                        </h3>

                        <p className="text-sm text-[#4E5851] leading-relaxed">
                          {project.summary}
                        </p>

                        <p className="text-xs text-[#5E6760] pt-2 border-t border-[#ECE9E0]">
                          {project.features.join(' · ')}
                        </p>
                      </div>
                    </button>

                    <div className="px-6 sm:px-7 pb-6 flex items-center justify-between gap-4 text-xs">
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(index)}
                        className="font-medium text-[#1D231F] hover:text-[#2C5436] underline underline-offset-4 decoration-[#DCD8CE] hover:decoration-[#2C5436] transition-colors"
                      >
                        View Project Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEnquireForCategory(project.enquiryCategory)}
                        className="inline-flex items-center gap-1 font-medium text-[#2C5436] hover:text-[#1D231F] transition-colors"
                      >
                        <span>Enquire Similar</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#DCD8CE] text-xs text-[#5E6760]">
              <p>
                Project locations and scopes reflect Greener Landscapes&apos; completed regional commissions across Gloucestershire. Representative architectural garden imagery is displayed; full client photo archives are shared during consultations.
              </p>
              <button
                type="button"
                onClick={() => scrollToSection('#contact')}
                className="self-start sm:self-auto px-5 py-2.5 bg-[#2C5436] text-[#F7F6F2] text-xs font-medium hover:bg-[#1E3B25] transition-colors whitespace-nowrap shrink-0"
              >
                Discuss a Similar Garden
              </button>
            </div>
          </div>
        </section>

        {/* =================================================================
            THE ENVIRONMENTAL APPROACH
           ================================================================= */}
        <section id="environment" className="py-20 sm:py-28 lg:py-32 bg-[#17201A] text-[#F7F6F2]">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              {/* Left Narrative & Visual Textures */}
              <div className="lg:col-span-5 space-y-7">
                <div className="space-y-3">
                  <p className="text-xs font-medium text-[#A7C79B]">Environmental Philosophy</p>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.1] tracking-[-0.02em] text-[#F7F6F2]">
                    Landscaping with a Lighter Footprint.
                  </h2>
                </div>

                <p className="text-sm sm:text-base text-[#D7DCD6] leading-relaxed tracking-[0.008em]">
                  Good landscaping should feel grounded in the natural environment rather than fighting against it. Our approach focuses on practical, honest choices—reusing sound materials where possible, building with longevity in mind, and weaving biodiversity-conscious planting into residential gardens.
                </p>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <EditorialImage
                    src={SITE_IMAGES.lawnsMeadow}
                    alt="Cotswold wildflower meadow with white daisies and native grasses"
                    aspectClass="aspect-[3/4]"
                    fallbackLabel="Wildflower Meadow"
                  />
                  <EditorialImage
                    src={SITE_IMAGES.waterFeatures}
                    alt="Natural ecological wildlife pond bordered by Cotswold stone and marginal reeds"
                    aspectClass="aspect-[3/4]"
                    className="mt-8"
                    fallbackLabel="Natural Water Habitat"
                  />
                </div>
              </div>

              {/* Right Honest Practices List */}
              <div className="lg:col-span-7 lg:pt-8">
                <div className="border-t border-white/15 divide-y divide-white/15">
                  {ENVIRONMENTAL_PRACTICES.map((practice, idx) => (
                    <div
                      key={practice.title}
                      className="py-6 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
                    >
                      <span className="sm:col-span-2 font-mono text-xs tabular-nums text-[#8FB880]">
                        0{idx + 1}
                      </span>
                      <div className="sm:col-span-10 space-y-2">
                        <h3 className="font-display text-xl sm:text-2xl text-[#F7F6F2] leading-snug">
                          {practice.title}
                        </h3>
                        <p className="text-sm sm:text-[0.95rem] text-[#C9D0C8] leading-relaxed tracking-[0.008em]">
                          {practice.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            ABOUT DANIEL — FOUNDER STORY, CREDENTIALS & FIVE-YEAR GUARANTEE
           ================================================================= */}
        <section id="about" className="py-20 sm:py-28 lg:py-32">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-20">
            {/* Founder Narrative Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              <div className="lg:col-span-5">
                <EditorialImage
                  src={SITE_IMAGES.gardenDesign}
                  alt="Garden design drawings, stone and cedar samples reflecting Daniel's engineering and landscaping background"
                  aspectClass="aspect-[4/4]"
                  fallbackLabel="Greener Landscapes Studio"
                />
                <p className="text-xs text-[#646D66] mt-3">
                  Engineering discipline meets hands-on horticulture—every build begins on the drawing board and finishes on site.
                </p>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <p className="text-xs font-medium text-[#2C5436]">Founder Story</p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.12] tracking-[-0.02em] text-[#1D231F]">
                  Meet Daniel. The Person Behind the Landscapes.
                </h2>

                <div className="space-y-4 text-sm sm:text-base text-[#464F48] leading-relaxed max-w-2xl">
                  <p>
                    Daniel began his career as an engineer before choosing to work outdoors—bringing a structured, problem-solving mindset to gardens from the very beginning.
                  </p>
                  <p>
                    His early years in horticulture were spent caring for substantial estates and private school grounds, building a deep practical knowledge of soils, planting and seasonal maintenance. That hands-on foundation naturally evolved into full garden design and landscape construction.
                  </p>
                  <p>
                    Alongside residential landscaping, Daniel developed extensive specialist experience within the UK green roof industry, encompassing design, planning and construction management on complex projects nationwide. Today, Greener Landscapes brings that combined engineering rigour, ecological awareness and attention to finish to residential gardens across Cheltenham and Gloucestershire.
                  </p>
                </div>

                {/* Verified Credentials Strip (Reconciled, No Conflicting Figures or Unverified Badges) */}
                <div className="pt-6 border-t border-[#DCD8CE] grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div>
                    <p className="font-display text-lg text-[#1D231F]">Decades in Practice</p>
                    <p className="text-xs text-[#555F58] leading-relaxed mt-1">
                      Extensive combined background across engineering, estate horticulture, landscape construction and UK green roofs.
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-lg text-[#1D231F]">Industry Qualifications</p>
                    <p className="text-xs text-[#555F58] leading-relaxed mt-1">
                      Relevant team qualifications include NPTC, City &amp; Guilds and LANTRA credentials for specialist landscaping tasks.
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-lg text-[#1D231F]">Fully Insured Practice</p>
                    <p className="text-xs text-[#555F58] leading-relaxed mt-1">
                      Comprehensive insurance cover paired with clear written scopes and transparent quotations before work begins.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Five-Year Workmanship Guarantee Block */}
            <div className="bg-[#ECEAE2]/75 border border-[#DCD8CE] p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-3">
                <p className="text-xs font-medium text-[#2C5436]">Five-Year Quality Guarantee</p>
                <h3 className="font-display text-2xl sm:text-3xl leading-snug text-[#1D231F]">
                  Workmanship You Can Feel Confident In.
                </h3>
              </div>

              <div className="lg:col-span-7 space-y-4 text-sm text-[#464F48] leading-relaxed">
                <p>
                  We stand behind our structural landscaping with a five-year workmanship warranty on qualifying construction works, subject to our written contract terms and sensible ongoing maintenance.
                </p>
                <p>
                  Because gardens are built from living and natural elements, our terms clearly distinguish installation workmanship from natural material weathering—such as subtle ageing in timber, Cotswold stone or concrete—and recognise that turf, borders and planted green roofs require appropriate seasonal care to thrive.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setLegalTopic('guarantee')}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2C5436] hover:text-[#1D231F] underline underline-offset-4 decoration-[#2C5436]/50 transition-colors"
                  >
                    <span>Read Full Workmanship Guarantee Terms</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            CUSTOMER TESTIMONIALS — GENUINE PUBLISHED REVIEWS ONLY
           ================================================================= */}
        <section id="testimonials" className="py-20 sm:py-28 bg-white border-y border-[#DCD8CE]">
          <div className="max-w-[1160px] mx-auto px-5 sm:px-8 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#2C5436]">Client Reflections</p>
                <h2 className="font-display text-3xl sm:text-4xl leading-tight text-[#1D231F]">
                  The Experience Matters as Much as the Result.
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-xs tabular-nums text-[#555F58]">
                  0{testimonialIndex + 1} / 0{TESTIMONIALS.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setTestimonialIndex((prev) =>
                      prev === 0 ? TESTIMONIALS.length - 1 : prev - 1,
                    )
                  }
                  aria-label="Previous customer testimonial"
                  className="w-10 h-10 inline-flex items-center justify-center border border-[#DCD8CE] text-[#1D231F] hover:bg-[#ECEAE2] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length)
                  }
                  aria-label="Next customer testimonial"
                  className="w-10 h-10 inline-flex items-center justify-center border border-[#DCD8CE] text-[#1D231F] hover:bg-[#ECEAE2] transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <figure className="pt-8 border-t border-[#DCD8CE] space-y-8">
              <blockquote className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] leading-[1.32] text-[#1D231F] max-w-4xl">
                &ldquo;{activeTestimonial.quote}&rdquo;
              </blockquote>

              <figcaption className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-[#4E5851]">
                <div>
                  <span className="font-medium text-[#1D231F]">{activeTestimonial.context}</span>
                  <span aria-hidden="true" className="mx-2">
                    ·
                  </span>
                  <span>{activeTestimonial.location}</span>
                </div>
                <span className="text-xs text-[#646D66]">{activeTestimonial.source}</span>
              </figcaption>
            </figure>

            {/* Restrained Selector Bar */}
            <div className="flex flex-wrap gap-6 pt-2 text-xs">
              {TESTIMONIALS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTestimonialIndex(idx)}
                  className={`pb-1.5 border-b transition-colors text-left ${
                    idx === testimonialIndex
                      ? 'border-[#2C5436] text-[#1D231F] font-medium'
                      : 'border-transparent text-[#6A736C] hover:text-[#1D231F]'
                  }`}
                >
                  0{idx + 1}. {item.context}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* =================================================================
            THE PROJECT PROCESS & CONSISTENT SERVICE AREA
           ================================================================= */}
        <section id="process" className="py-20 sm:py-28 lg:py-32">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-24">
            {/* Four Stages */}
            <div className="space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                <div className="lg:col-span-7 space-y-3">
                  <p className="text-xs font-medium text-[#2C5436]">How We Work</p>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.1] tracking-[-0.02em] text-[#1D231F]">
                    A Clear Journey from First Conversation to Completed Garden.
                  </h2>
                </div>
                <p className="lg:col-span-5 text-sm sm:text-base text-[#4E5851] leading-relaxed">
                  Every garden is different. Straightforward patio, walling or fencing commissions often move directly to quotation, while complete transformations benefit from structured design and planning stages.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-6 border-t border-[#DCD8CE]">
                {PROCESS_STAGES.map((stage) => (
                  <div key={stage.number} className="space-y-3">
                    <p className="font-mono text-xs tabular-nums text-[#2C5436]">{stage.number}</p>
                    <h3 className="font-display text-xl sm:text-2xl text-[#1D231F] leading-snug">
                      {stage.title}
                    </h3>
                    <p className="text-sm text-[#4E5851] leading-relaxed">{stage.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Service Area — Compact, Consistent Gloucestershire Presentation */}
            <div
              id="service-area"
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-14 border-t border-[#DCD8CE] items-start"
            >
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-medium text-[#2C5436]">Where We Work</p>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl leading-tight text-[#1D231F]">
                  {CONTACT_DETAILS.serviceAreaHeadline}
                </h2>
                <p className="text-sm sm:text-base text-[#4E5851] leading-relaxed">
                  {CONTACT_DETAILS.serviceRadiusSummary}
                </p>
                <p className="text-xs text-[#646D66] flex items-center gap-2 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#2C5436] shrink-0" />
                  <span>Operating base: {CONTACT_DETAILS.baseLocation} (consultations by appointment on site)</span>
                </p>
              </div>

              <div className="lg:col-span-7 bg-[#ECEAE2]/65 border border-[#DCD8CE] p-6 sm:p-8">
                <p className="text-xs font-medium text-[#4E5851] mb-4">
                  Areas Regularly Served Within ~30 Miles of Cheltenham
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm text-[#1D231F]">
                  {SERVICE_AREAS.map((area) => (
                    <li
                      key={area}
                      className="py-2 border-b border-[#DCD8CE]/80 flex items-baseline gap-2.5"
                    >
                      <span className="font-mono text-xs text-[#2C5436]">—</span>
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-[#5E6760] mt-5 leading-relaxed">
                  Unsure whether your property sits within our regular area? Send us your postcode and a brief outline of your project—we are always happy to advise.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            CONTACT & CONSULTATION SECTION
           ================================================================= */}
        <section id="contact" className="py-20 sm:py-28 lg:py-32 bg-[#ECEAE2]/75 border-t border-[#DCD8CE]">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
              {/* Left Direct Contact Details */}
              <div className="lg:col-span-5 space-y-8">
                <div className="space-y-4">
                  <p className="text-xs font-medium text-[#2C5436]">Start a Conversation</p>
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.1] tracking-[-0.02em] text-[#1D231F]">
                    Let&apos;s Create Something Beautiful Outdoors.
                  </h2>
                  <p className="text-sm sm:text-base text-[#464F48] leading-relaxed">
                    Whether you&apos;re considering a complete garden transformation, a new patio, a green roof or a more natural outdoor environment, tell us about your project and arrange an initial conversation.
                  </p>
                </div>

                <div className="space-y-5 pt-6 border-t border-[#DCD8CE]">
                  <a
                    href={CONTACT_DETAILS.phoneHref}
                    className="flex items-start gap-3.5 group"
                  >
                    <Phone className="w-4 h-4 text-[#2C5436] mt-1 shrink-0" />
                    <div>
                      <p className="text-xs text-[#5E6760]">Telephone</p>
                      <p className="text-base font-medium text-[#1D231F] group-hover:text-[#2C5436] transition-colors font-mono tabular-nums">
                        {CONTACT_DETAILS.phoneDisplay}
                      </p>
                    </div>
                  </a>

                  <a
                    href={CONTACT_DETAILS.emailHref}
                    className="flex items-start gap-3.5 group"
                  >
                    <Mail className="w-4 h-4 text-[#2C5436] mt-1 shrink-0" />
                    <div>
                      <p className="text-xs text-[#5E6760]">Email</p>
                      <p className="text-base font-medium text-[#1D231F] group-hover:text-[#2C5436] transition-colors break-all">
                        {CONTACT_DETAILS.email}
                      </p>
                    </div>
                  </a>

                  <div className="flex items-start gap-3.5">
                    <MapPin className="w-4 h-4 text-[#2C5436] mt-1 shrink-0" />
                    <div>
                      <p className="text-xs text-[#5E6760]">Service Area</p>
                      <p className="text-sm text-[#39423B] leading-relaxed">
                        Based in {CONTACT_DETAILS.baseLocation}. Serving Cheltenham, Gloucestershire and surrounding areas (~30-mile radius), with larger projects considered further afield.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-[#DCD8CE] flex items-center gap-6 text-xs font-medium text-[#39423B]">
                  <a
                    href={CONTACT_DETAILS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#2C5436] transition-colors"
                  >
                    <span>Instagram</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={CONTACT_DETAILS.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#2C5436] transition-colors"
                  >
                    <span>Facebook</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Right Validated Consultation Form */}
              <div className="lg:col-span-7">
                <EnquiryForm
                  selectedProjectType={selectedProjectType}
                  onProjectTypeChange={setSelectedProjectType}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* =================================================================
          FOOTER
         ================================================================= */}
      <footer className="bg-[#17201A] text-[#D7DCD6] border-t border-white/10">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/12">
            <div className="lg:col-span-4 space-y-4">
              <a
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('#home');
                }}
                aria-label="Back to top"
              >
                <BrandLogo tone="light" />
              </a>
              <p className="text-sm text-[#B8C0B8] leading-relaxed max-w-sm">
                Thoughtfully designed gardens, bespoke landscape construction, domestic green roofs and environmentally conscious outdoor spaces across Cheltenham and Gloucestershire.
              </p>
              <p className="text-xs text-[#919B92]">
                Based in {CONTACT_DETAILS.baseLocation} · Primary ~30-mile service area
              </p>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="text-xs font-medium text-[#A7C79B]">Services</p>
              <ul className="space-y-2 text-sm">
                {SERVICE_CATEGORIES.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection('#services')}
                      className="text-[#C7CEC6] hover:text-white transition-colors text-left"
                    >
                      {s.categoryLabel}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <p className="text-xs font-medium text-[#A7C79B]">Navigation</p>
              <ul className="space-y-2 text-sm">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(link.href);
                      }}
                      className="text-[#C7CEC6] hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="text-xs font-medium text-[#A7C79B]">Contact</p>
              <div className="space-y-2 text-sm">
                <p>
                  <a
                    href={CONTACT_DETAILS.phoneHref}
                    className="text-[#F1EFE9] hover:text-white font-mono tabular-nums"
                  >
                    {CONTACT_DETAILS.phoneDisplay}
                  </a>
                </p>
                <p>
                  <a
                    href={CONTACT_DETAILS.emailHref}
                    className="text-[#C7CEC6] hover:text-white break-all"
                  >
                    {CONTACT_DETAILS.email}
                  </a>
                </p>
              </div>
              <div className="pt-3 flex items-center gap-5 text-xs">
                <a
                  href={CONTACT_DETAILS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#C7CEC6] hover:text-white transition-colors"
                >
                  <span>Instagram</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href={CONTACT_DETAILS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#C7CEC6] hover:text-white transition-colors"
                >
                  <span>Facebook</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#9AA49B]">
            <p>© {new Date().getFullYear()} Greener Landscapes. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setLegalTopic('privacy')}
                className="hover:text-white transition-colors"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalTopic('terms')}
                className="hover:text-white transition-colors"
              >
                Terms &amp; Conditions
              </button>
              <button
                type="button"
                onClick={() => setLegalTopic('guarantee')}
                className="hover:text-white transition-colors"
              >
                Workmanship Guarantee
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Project Lightbox Modal */}
      <ProjectLightbox
        project={activeLightboxProject}
        onClose={() => setLightboxIndex(null)}
        onPrev={() =>
          setLightboxIndex((prev) =>
            prev === null
              ? null
              : prev === 0
                ? filteredProjects.length - 1
                : prev - 1,
          )
        }
        onNext={() =>
          setLightboxIndex((prev) =>
            prev === null ? null : (prev + 1) % filteredProjects.length,
          )
        }
        onEnquireSimilar={(proj) => handleEnquireForCategory(proj.enquiryCategory)}
      />

      {/* Single-Page Privacy / Terms / Guarantee Modal */}
      <LegalModal topic={legalTopic} onClose={() => setLegalTopic(null)} />
    </div>
  );
}
