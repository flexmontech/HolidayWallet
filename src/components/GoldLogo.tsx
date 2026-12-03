import React from 'react';

interface GoldLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  showGlints?: boolean;
  className?: string;
}

export const GoldLogo: React.FC<GoldLogoProps> = ({
  size = 'md',
  showWordmark = true,
  showGlints = false,
  className = '',
}) => {
  const dimensions =
    size === 'sm' ? 32 : size === 'lg' ? 68 : 42;

  const textClass =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
        ? 'text-3xl sm:text-4xl'
        : 'text-xl';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className="relative inline-flex items-center justify-center shrink-0">
        {showGlints && (
          <>
            {/* Top-right star glint */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="gold-glint absolute -top-2 -right-2 w-4 h-4 pointer-events-none"
            >
              <path
                d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
                fill="url(#hwGlintGrad)"
              />
            </svg>
            {/* Bottom-left star glint */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="gold-glint-delayed absolute -bottom-1.5 -left-2 w-3.5 h-3.5 pointer-events-none"
            >
              <path
                d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
                fill="url(#hwGlintGrad)"
              />
            </svg>
            {/* Upper-left tiny glint */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="gold-glint-delayed absolute -top-1 -left-3 w-2.5 h-2.5 pointer-events-none opacity-80"
            >
              <path
                d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10L12 2Z"
                fill="#FFF8EA"
              />
            </svg>
          </>
        )}

        <svg
          width={dimensions}
          height={dimensions}
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="drop-shadow-[0_4px_10px_rgba(148,108,38,0.22)]"
        >
          <defs>
            <linearGradient id="hwGoldBody" x1="8" y1="12" x2="72" y2="68" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FAF0DA" />
              <stop offset="28%" stopColor="#DFB76D" />
              <stop offset="52%" stopColor="#FFF7E6" />
              <stop offset="76%" stopColor="#C29242" />
              <stop offset="100%" stopColor="#E9D6B9" />
            </linearGradient>
            <linearGradient id="hwGoldBevel" x1="10" y1="14" x2="70" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFBF2" />
              <stop offset="45%" stopColor="#C79745" />
              <stop offset="100%" stopColor="#8F6722" />
            </linearGradient>
            <linearGradient id="hwGoldFlap" x1="14" y1="16" x2="64" y2="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F5E5C7" />
              <stop offset="50%" stopColor="#D6AD62" />
              <stop offset="100%" stopColor="#B88939" />
            </linearGradient>
            <linearGradient id="hwGoldClasp" x1="48" y1="36" x2="72" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFDF7" />
              <stop offset="48%" stopColor="#E9D6B9" />
              <stop offset="100%" stopColor="#B68736" />
            </linearGradient>
            <linearGradient id="hwGlintGrad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFDF8" />
              <stop offset="50%" stopColor="#E9D6B9" />
              <stop offset="100%" stopColor="#D6AD62" />
            </linearGradient>
          </defs>

          {/* Back recessed layer for 3D depth */}
          <rect
            x="10"
            y="18"
            width="58"
            height="46"
            rx="11"
            fill="#9A722A"
            opacity="0.35"
          />

          {/* Main wallet body with metallic bevel */}
          <rect
            x="10"
            y="16"
            width="58"
            height="46"
            rx="11"
            fill="url(#hwGoldBody)"
            stroke="url(#hwGoldBevel)"
            strokeWidth="2"
          />

          {/* Inner stitched champagne border */}
          <rect
            x="14.5"
            y="20.5"
            width="49"
            height="37"
            rx="7.5"
            stroke="#FFF8EB"
            strokeOpacity="0.65"
            strokeWidth="1"
            strokeDasharray="3 2.5"
          />

          {/* Dimensional top envelope / wallet fold */}
          <path
            d="M12 24C12 19.5817 15.5817 16 20 16H58C62.4183 16 66 19.5817 66 24V27L39 39.5L12 27V24Z"
            fill="url(#hwGoldFlap)"
          />
          <path
            d="M12 27L39 39.5L66 27"
            stroke="#FFF9EE"
            strokeWidth="1.25"
            strokeOpacity="0.85"
          />

          {/* Raised metallic clasp */}
          <rect
            x="49"
            y="36"
            width="22"
            height="14"
            rx="7"
            fill="url(#hwGoldClasp)"
            stroke="#9A722A"
            strokeWidth="1.25"
          />
          <circle cx="56" cy="43" r="2.75" fill="#9A722A" fillOpacity="0.55" />
          <circle cx="55.5" cy="42.5" r="1.4" fill="#FFFDF8" />

          {/* Subtle embossed diamond highlight */}
          <path
            d="M27 45L30.5 41.5L34 45L30.5 48.5L27 45Z"
            fill="#FFF9EC"
            fillOpacity="0.72"
          />
        </svg>
      </div>

      {showWordmark && (
        <span
          className={`font-display font-bold tracking-tight whitespace-nowrap shrink-0 bg-gradient-to-r from-[#594119] via-[#9A722A] to-[#594119] bg-clip-text text-transparent ${textClass}`}
        >
          HolidayWallet
        </span>
      )}
    </div>
  );
};
