interface BrandLogoProps {
  tone?: 'dark' | 'light';
  compact?: boolean;
}

export function BrandLogo({ tone = 'dark', compact = false }: BrandLogoProps) {
  const textColor = tone === 'light' ? 'text-[#F7F6F2]' : 'text-[#1D231F]';
  const primaryBlade = tone === 'light' ? '#79B35F' : '#2C5436';
  const accentBlade = tone === 'light' ? '#A4CE8E' : '#5E9448';
  const groundLine = tone === 'light' ? '#C7C3B8' : '#7E887F';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      {/* Refined botanical grass-blade architectural mark honouring Greener Landscapes' original grass identity */}
      <svg
        width={compact ? 26 : 30}
        height={compact ? 24 : 28}
        viewBox="0 0 32 30"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M7.5 25C7.2 19.8 6.2 14.5 3.6 9.8C7.6 12.6 9.8 18.2 10.2 25H7.5Z"
          fill={accentBlade}
        />
        <path
          d="M12.2 25C12.4 17.6 13.8 10.6 17.4 4.2C15.9 11.4 15.2 18.2 15.4 25H12.2Z"
          fill={primaryBlade}
        />
        <path
          d="M17.2 25C18.1 19.2 20.6 13.4 25.4 8.6C22.4 14.2 20.8 19.6 20.5 25H17.2Z"
          fill={accentBlade}
        />
        <path
          d="M22.2 25C23.4 21.4 25.4 18.2 28.4 15.8C26.4 18.8 25.1 21.9 24.6 25H22.2Z"
          fill={primaryBlade}
          fillOpacity="0.82"
        />
        <rect x="2.5" y="26.5" width="27" height="1.4" rx="0.7" fill={groundLine} />
      </svg>
      <span
        className={`font-display font-medium tracking-[-0.02em] leading-none ${
          compact ? 'text-lg' : 'text-[1.2rem]'
        } ${textColor}`}
      >
        Greener Landscapes
      </span>
    </span>
  );
}
