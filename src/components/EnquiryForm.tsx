import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Check, ImagePlus, Trash2, AlertCircle } from 'lucide-react';
import {
  CONTACT_DETAILS,
  PROJECT_TYPE_OPTIONS,
  type ProjectCategoryOption,
} from '../data/siteContent';

interface EnquiryFormProps {
  selectedProjectType: ProjectCategoryOption;
  onProjectTypeChange: (value: ProjectCategoryOption) => void;
}

interface AttachedPhoto {
  file: File;
  previewUrl: string;
}

interface SubmissionReceipt {
  reference: string;
  receivedAt: string;
  photoCount: number;
  summary: {
    name: string;
    location: string;
    projectType: string;
    consultationMethod: string;
  };
}

const CONSULTATION_METHODS = ['Phone call', 'Email', 'On-site consultation'] as const;

export function EnquiryForm({
  selectedProjectType,
  onProjectTypeChange,
}: EnquiryFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [requirements, setRequirements] = useState('');
  const [consultationMethod, setConsultationMethod] = useState<(typeof CONSULTATION_METHODS)[number]>('Phone call');
  const [message, setMessage] = useState('');
  const [photos, setPhotos] = useState<AttachedPhoto[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photosRef = useRef<AttachedPhoto[]>([]);
  photosRef.current = photos;

  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
  }, []);

  const handlePhotoSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const remainingSlots = Math.max(0, 3 - photos.length);
    const nextPhotos: AttachedPhoto[] = [];
    let uploadWarning: string | null = null;

    for (const file of selected.slice(0, remainingSlots)) {
      if (!allowedTypes.has(file.type)) {
        uploadWarning = 'Only JPG, PNG, and WebP photographs are supported.';
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        uploadWarning = 'Each photograph must be 5 MB or smaller.';
        continue;
      }
      nextPhotos.push({ file, previewUrl: URL.createObjectURL(file) });
    }

    if (selected.length > remainingSlots) {
      uploadWarning = 'You can attach up to 3 garden photographs.';
    }

    setFormError(uploadWarning);
    if (nextPhotos.length > 0) {
      setPhotos((prev) => [...prev, ...nextPhotos]);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const validateClient = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (name.trim().length < 2) errors.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (phone.trim() && !/^[0-9+\s()-]{7,25}$/.test(phone.trim())) {
      errors.phone = 'Please enter a valid UK telephone number.';
    }
    if (consultationMethod === 'Phone call' && !phone.trim()) {
      errors.phone = 'Please provide a telephone number if you prefer a phone call.';
    }
    if (location.trim().length < 2) {
      errors.location = 'Please enter your town, village, or postcode.';
    }
    if (message.trim().length < 10) {
      errors.message = 'Please share a brief outline of your project (at least 10 characters).';
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setFormError('Please check the highlighted fields before sending your enquiry.');
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('email', email.trim());
      formData.append('phone', phone.trim());
      formData.append('location', location.trim());
      formData.append('projectType', selectedProjectType);
      formData.append('requirements', requirements.trim());
      formData.append('consultationMethod', consultationMethod);
      formData.append('message', message.trim());
      for (const item of photos) {
        formData.append('photos', item.file);
      }

      const response = await fetch('/api/enquiries', {
        method: 'POST',
        body: formData,
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        if (payload?.fieldErrors && typeof payload.fieldErrors === 'object') {
          setFieldErrors(payload.fieldErrors);
        }
        setFormError(
          payload?.error ||
            'We were unable to send your consultation request. Please call 07955 269617 directly.',
        );
        return;
      }

      setReceipt(payload as SubmissionReceipt);
      photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      setPhotos([]);
      setName('');
      setEmail('');
      setPhone('');
      setLocation('');
      setRequirements('');
      setMessage('');
    } catch {
      setFormError(
        `Unable to reach the consultation service right now. You can call ${CONTACT_DETAILS.phoneDisplay} or email ${CONTACT_DETAILS.email}.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="bg-white border border-[#DCD8CE] p-7 sm:p-9 space-y-6"
      >
        <div className="inline-flex items-center gap-2 text-[#2C5436] text-sm font-medium">
          <Check className="w-4 h-4" />
          <span>Consultation Request Recorded</span>
        </div>

        <div className="space-y-2">
          <h3 className="font-display text-2xl sm:text-3xl text-[#1D231F]">
            Thank you, {receipt.summary.name}.
          </h3>
          <p className="text-sm sm:text-base text-[#4E5851] leading-relaxed">
            Your project details have been logged for Daniel and the Greener Landscapes team to review. We will follow up via your preferred contact method to arrange an initial conversation.
          </p>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-y border-[#E6E2D8] text-sm">
          <div>
            <dt className="text-xs text-[#5E6760]">Reference</dt>
            <dd className="font-mono tabular-nums font-medium text-[#1D231F] mt-0.5">
              {receipt.reference}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#5E6760]">Project Category</dt>
            <dd className="font-medium text-[#1D231F] mt-0.5">{receipt.summary.projectType}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#5E6760]">Location</dt>
            <dd className="font-medium text-[#1D231F] mt-0.5">{receipt.summary.location}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#5E6760]">Preferred Contact</dt>
            <dd className="font-medium text-[#1D231F] mt-0.5">
              {receipt.summary.consultationMethod}
              {receipt.photoCount > 0 ? ` · ${receipt.photoCount} photo${receipt.photoCount > 1 ? 's' : ''} attached` : ''}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-[#5E6760]">
            Need to add something urgent? Call{' '}
            <a href={CONTACT_DETAILS.phoneHref} className="text-[#2C5436] font-medium underline underline-offset-2">
              {CONTACT_DETAILS.phoneDisplay}
            </a>
            .
          </p>
          <button
            type="button"
            onClick={() => setReceipt(null)}
            className="px-4 py-2 text-xs font-medium border border-[#DCD8CE] text-[#1D231F] hover:bg-[#ECEAE2] transition-colors"
          >
            Send Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-[#DCD8CE] p-6 sm:p-8 lg:p-10 space-y-6"
    >
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 bg-[#FDF5F4] border border-[#E5B9B3] text-[#7D261D] text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="enquiry-name" className="block text-xs font-medium text-[#39423B] mb-1.5">
            Your Name *
          </label>
          <input
            id="enquiry-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sarah Mitchell"
            aria-invalid={Boolean(fieldErrors.name)}
            className={`w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border text-[#1D231F] placeholder:text-[#8E958F] focus:bg-white focus:border-[#2C5436] transition-colors ${
              fieldErrors.name ? 'border-[#B64335]' : 'border-[#DCD8CE]'
            }`}
          />
          {fieldErrors.name && (
            <p className="text-xs text-[#9C3226] mt-1">{fieldErrors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="enquiry-email" className="block text-xs font-medium text-[#39423B] mb-1.5">
            Email Address *
          </label>
          <input
            id="enquiry-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.co.uk"
            aria-invalid={Boolean(fieldErrors.email)}
            className={`w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border text-[#1D231F] placeholder:text-[#8E958F] focus:bg-white focus:border-[#2C5436] transition-colors ${
              fieldErrors.email ? 'border-[#B64335]' : 'border-[#DCD8CE]'
            }`}
          />
          {fieldErrors.email && (
            <p className="text-xs text-[#9C3226] mt-1">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="enquiry-phone" className="block text-xs font-medium text-[#39423B] mb-1.5">
            Phone Number {consultationMethod === 'Phone call' ? '*' : '(Optional)'}
          </label>
          <input
            id="enquiry-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="07xxx xxxxxx"
            aria-invalid={Boolean(fieldErrors.phone)}
            className={`w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border text-[#1D231F] placeholder:text-[#8E958F] focus:bg-white focus:border-[#2C5436] transition-colors ${
              fieldErrors.phone ? 'border-[#B64335]' : 'border-[#DCD8CE]'
            }`}
          />
          {fieldErrors.phone && (
            <p className="text-xs text-[#9C3226] mt-1">{fieldErrors.phone}</p>
          )}
        </div>

        <div>
          <label htmlFor="enquiry-location" className="block text-xs font-medium text-[#39423B] mb-1.5">
            Project Location or Postcode *
          </label>
          <input
            id="enquiry-location"
            name="location"
            type="text"
            autoComplete="postal-code"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Leckhampton, GL53"
            aria-invalid={Boolean(fieldErrors.location)}
            className={`w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border text-[#1D231F] placeholder:text-[#8E958F] focus:bg-white focus:border-[#2C5436] transition-colors ${
              fieldErrors.location ? 'border-[#B64335]' : 'border-[#DCD8CE]'
            }`}
          />
          {fieldErrors.location && (
            <p className="text-xs text-[#9C3226] mt-1">{fieldErrors.location}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="enquiry-project-type" className="block text-xs font-medium text-[#39423B] mb-1.5">
            Type of Project *
          </label>
          <select
            id="enquiry-project-type"
            name="projectType"
            value={selectedProjectType}
            onChange={(e) => onProjectTypeChange(e.target.value as ProjectCategoryOption)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#DCD8CE] text-[#1D231F] focus:bg-white focus:border-[#2C5436] transition-colors"
          >
            {PROJECT_TYPE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="enquiry-requirements" className="block text-xs font-medium text-[#39423B] mb-1.5">
            Approximate Scope or Requirements
          </label>
          <input
            id="enquiry-requirements"
            name="requirements"
            type="text"
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="e.g. Sloping rear garden, 40m² terrace, green roof"
            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#DCD8CE] text-[#1D231F] placeholder:text-[#8E958F] focus:bg-white focus:border-[#2C5436] transition-colors"
          />
        </div>
      </div>

      <fieldset>
        <legend className="block text-xs font-medium text-[#39423B] mb-2">
          Preferred Consultation Method
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {CONSULTATION_METHODS.map((method) => {
            const active = consultationMethod === method;
            return (
              <button
                key={method}
                type="button"
                onClick={() => setConsultationMethod(method)}
                aria-pressed={active}
                className={`px-3.5 py-2.5 text-xs font-medium border text-center transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#2C5436] border-[#2C5436] text-[#F7F6F2]'
                    : 'bg-[#FAF9F6] border-[#DCD8CE] text-[#39423B] hover:border-[#2C5436]/50'
                }`}
              >
                {method}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="enquiry-message" className="block text-xs font-medium text-[#39423B] mb-1.5">
          Tell Us About Your Garden *
        </label>
        <textarea
          id="enquiry-message"
          name="message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share what you would like to change, any existing plans you have, or practical challenges such as slopes, drainage or shade."
          aria-invalid={Boolean(fieldErrors.message)}
          className={`w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border text-[#1D231F] placeholder:text-[#8E958F] focus:bg-white focus:border-[#2C5436] transition-colors resize-y ${
            fieldErrors.message ? 'border-[#B64335]' : 'border-[#DCD8CE]'
          }`}
        />
        {fieldErrors.message && (
          <p className="text-xs text-[#9C3226] mt-1">{fieldErrors.message}</p>
        )}
      </div>

      {/* Optional Garden Photo Upload */}
      <div>
        <div className="flex items-center justify-between gap-4 mb-2">
          <label htmlFor="enquiry-photos" className="text-xs font-medium text-[#39423B]">
            Garden Photographs (Optional · up to 3 JPG, PNG or WebP files)
          </label>
          <span className="text-xs text-[#6B736C] tabular-nums">{photos.length}/3</span>
        </div>

        <input
          ref={fileInputRef}
          id="enquiry-photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handlePhotoSelect}
          className="sr-only"
        />

        <div className="flex flex-wrap items-center gap-3">
          {photos.length < 3 && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-dashed border-[#B9B3A5] bg-[#FAF9F6] text-[#39423B] hover:border-[#2C5436] hover:text-[#1D231F] transition-colors"
            >
              <ImagePlus className="w-4 h-4 text-[#2C5436]" />
              <span>Attach Site Photographs</span>
            </button>
          )}

          {photos.map((item, idx) => (
            <div
              key={item.previewUrl}
              className="relative group w-20 h-16 border border-[#DCD8CE] overflow-hidden bg-[#ECEAE2]"
            >
              <img
                src={item.previewUrl}
                alt={`Attached garden photo ${idx + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemovePhoto(idx)}
                aria-label={`Remove photograph ${idx + 1}`}
                className="absolute inset-0 bg-[#17201A]/70 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity flex items-center justify-center text-white"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="submit"
          disabled={submitting}
          className="px-7 py-3.5 bg-[#2C5436] text-[#F7F6F2] text-sm font-medium hover:bg-[#1E3B25] disabled:opacity-60 transition-colors whitespace-nowrap"
        >
          {submitting ? 'Sending Enquiry…' : 'Arrange My Consultation'}
        </button>
        <p className="text-xs text-[#5E6760] leading-relaxed">
          Your details are used solely to respond to your consultation request.
        </p>
      </div>
    </form>
  );
}
