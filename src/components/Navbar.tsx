import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../data/siteContent';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  onConsultClick: () => void;
}

export function Navbar({ onConsultClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleNavJump = (href: string) => {
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'bg-[#F7F6F2]/96 border-b border-[#DCD8CE] text-[#1D231F]'
          : 'bg-gradient-to-b from-[#131915]/70 to-transparent text-[#F7F6F2]'
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavJump('#home');
          }}
          aria-label="Greener Landscapes Home"
          className="whitespace-nowrap shrink-0 focus-visible:outline-2"
        >
          <BrandLogo tone={scrolled || mobileOpen ? 'dark' : 'light'} />
        </a>

        {/* Zone 2: Clean Single-Line Text Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                handleNavJump(item.href);
              }}
              className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 hover:after:w-full after:transition-all after:duration-200 ${
                scrolled
                  ? 'text-[#39423B] hover:text-[#1D231F] after:bg-[#2C5436]'
                  : 'text-[#F1EFE9]/90 hover:text-white after:bg-[#F7F6F2]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Consultation CTA + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onConsultClick();
            }}
            className={`hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
              scrolled || mobileOpen
                ? 'bg-[#2C5436] text-[#F7F6F2] hover:bg-[#1E3B25]'
                : 'bg-[#F7F6F2] text-[#1D231F] hover:bg-white'
            }`}
          >
            Arrange a Consultation
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-panel"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`lg:hidden inline-flex items-center justify-center w-11 h-11 transition-colors ${
              scrolled || mobileOpen
                ? 'text-[#1D231F] hover:bg-[#ECEAE2]'
                : 'text-[#F7F6F2] hover:bg-white/10'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileOpen && (
        <div
          id="mobile-navigation-panel"
          className="lg:hidden bg-[#F7F6F2] border-t border-[#DCD8CE] px-5 pt-4 pb-6"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#E4E0D7]">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavJump(item.href);
                }}
                className="py-3.5 text-base font-medium text-[#1D231F] hover:text-[#2C5436] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="pt-5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onConsultClick();
              }}
              className="w-full py-3.5 px-5 bg-[#2C5436] text-[#F7F6F2] text-sm font-medium hover:bg-[#1E3B25] transition-colors"
            >
              Arrange a Consultation
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
