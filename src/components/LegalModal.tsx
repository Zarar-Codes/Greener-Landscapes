import { useEffect } from 'react';
import { X } from 'lucide-react';
import { CONTACT_DETAILS } from '../data/siteContent';

export type LegalTopic = 'privacy' | 'terms' | 'guarantee' | null;

interface LegalModalProps {
  topic: LegalTopic;
  onClose: () => void;
}

export function LegalModal({ topic, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!topic) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [topic, onClose]);

  if (!topic) return null;

  const titles: Record<Exclude<LegalTopic, null>, string> = {
    privacy: 'Privacy Policy Summary',
    terms: 'Terms and Conditions Overview',
    guarantee: 'Five-Year Workmanship Guarantee Terms',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 bg-[#121814]/82 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#F7F6F2] text-[#1D231F] border border-[#DCD8CE] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DCD8CE]">
          <div>
            <p className="text-xs text-[#4E5851] mb-1">Greener Landscapes · Cheltenham, Gloucestershire</p>
            <h3 id="legal-modal-title" className="font-display text-2xl text-[#1D231F]">
              {titles[topic]}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 inline-flex items-center justify-center border border-[#DCD8CE] text-[#1D231F] hover:bg-[#ECEAE2] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="pt-5 space-y-4 text-sm text-[#39423B] leading-relaxed">
          {topic === 'guarantee' && (
            <>
              <p>
                Greener Landscapes provides a five-year workmanship warranty on qualifying hard landscaping and structural construction works, subject to full written contract terms and appropriate ongoing care.
              </p>
              <p>
                <strong className="font-semibold text-[#1D231F]">What workmanship cover addresses:</strong>{' '}
                Defects arising directly from faulty installation or construction workmanship by Greener Landscapes on agreed structural works.
              </p>
              <p>
                <strong className="font-semibold text-[#1D231F]">Natural materials and weathering:</strong>{' '}
                Natural stone, timber, concrete and metal surfaces age outdoors. Natural weathering, colour variation, timber movement, hairline shrinkage or surface staining are characteristics of outdoor materials rather than workmanship defects.
              </p>
              <p>
                <strong className="font-semibold text-[#1D231F]">Plants, turf and living systems:</strong>{' '}
                Living materials—including turf lawns, ornamental borders, wildflower meadows, living walls and green roofs—depend on seasonal watering, drainage checks and appropriate maintenance once handed over, and are not covered in the same way as structural hard landscaping.
              </p>
              <p>
                Damage resulting from extreme weather, ground heave, third-party interference or lack of recommended maintenance is excluded. Full written guarantee terms are issued alongside every project quotation.
              </p>
            </>
          )}

          {topic === 'privacy' && (
            <>
              <p>
                Greener Landscapes respects your privacy and processes personal information solely to respond to your garden consultation enquiry, prepare written quotations and deliver agreed landscaping works.
              </p>
              <p>
                Details submitted through our consultation form—including your name, contact details, location, project notes and any optional garden photographs—are used strictly to assess and discuss your project. We do not sell or trade your personal information to third parties.
              </p>
              <p>
                While we maintain appropriate safeguards to protect submitted information, no internet transmission can be guaranteed completely risk-free. You may request access to, correction of, or deletion of your personal data at any time by contacting{' '}
                <a href={CONTACT_DETAILS.emailHref} className="text-[#2C5436] underline underline-offset-2">
                  {CONTACT_DETAILS.email}
                </a>
                .
              </p>
            </>
          )}

          {topic === 'terms' && (
            <>
              <p>
                All garden design, landscaping, green roof and construction commissions undertaken by Greener Landscapes are governed by a written project scope and quotation agreed with the client prior to commencement.
              </p>
              <p>
                Quotations detail the agreed materials, groundworks, construction stages and exclusions. Where unforeseen below-ground conditions, concealed utilities or client-requested variations arise during construction, any adjustments are discussed and agreed transparently before proceeding.
              </p>
              <p>
                Qualifying structural workmanship is backed by our five-year workmanship warranty subject to maintenance conditions and standard exclusions for natural weathering, living plant establishment and extreme weather. For a full copy of our latest written terms, please contact{' '}
                <a href={CONTACT_DETAILS.emailHref} className="text-[#2C5436] underline underline-offset-2">
                  {CONTACT_DETAILS.email}
                </a>
                .
              </p>
            </>
          )}
        </div>

        <div className="pt-6 mt-6 border-t border-[#DCD8CE] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-[#1D231F] text-[#F7F6F2] text-sm font-medium hover:bg-[#2C5436] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
