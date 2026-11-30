import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Three hand-drawn diagonal radiant spark strokes.
 * Used for headline (yellow, 28px tall, stroke 3px),
 * polaroid (black, 36px, outside top-right),
 * currently building (pink #F06292).
 */
export const SparkDoodles: React.FC<{
  color?: string;
  className?: string;
  size?: number;
  strokeWidth?: number;
}> = ({
  color = '#FFE55C',
  className = '',
  size = 28,
  strokeWidth = 3,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none overflow-visible ${className}`}
      aria-hidden="true"
    >
      <path
        d="M 5 23 L 13 16"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M 12 12 L 23 4"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M 21 21 L 28 15"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
};

/**
 * Highlight on "real-world products.":
 * Thick lemon-yellow (#FFE45E) marker stroke BEHIND the lower ~45% of the text,
 * 6px wider than text on each side, rough rounded ends, rotated about -1deg,
 * with a thin darker-yellow (#E6B800) wavy line right under it.
 */
export const ThickMarkerHighlight: React.FC<{ className?: string }> = ({ className = '' }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <span
      className={`absolute -left-[8px] -right-[8px] bottom-[2px] h-[50%] pointer-events-none select-none -z-0 -rotate-1 ${className}`}
      aria-hidden="true"
    >
      <motion.svg
        viewBox="0 0 280 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        preserveAspectRatio="none"
        initial={shouldReduceMotion ? { opacity: 0.95 } : { scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 0.95 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45, delay: 0.2, ease: 'easeOut' }}
        style={{ transformOrigin: 'left center' }}
      >
        {/* Rough rounded highlighter stroke */}
        <path
          d="M 5 11 C 45 8, 125 13, 205 9 C 245 7, 268 10, 275 9.5 C 278 13.5, 276 18.5, 273 20 C 235 22, 140 18.5, 70 21.5 C 30 22.5, 10 19.5, 5 18 C 1.5 16, 1.5 12.5, 5 11 Z"
          fill="#FFE45E"
        />
        {/* Darker yellow wavy underline */}
        <path
          d="M 8 21 C 60 19, 140 22.5, 210 20 C 240 19, 265 21, 272 20.5"
          stroke="#E6B800"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeOpacity="0.75"
        />
      </motion.svg>
    </span>
  );
};

/**
 * Thick lemon-yellow marker arrow (~46px wide, stroke ~5px) curving up-right.
 */
export const ThickYellowMarkerArrow: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <svg
      width="46"
      height="26"
      viewBox="0 0 46 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none overflow-visible ${className}`}
      aria-hidden="true"
    >
      <path
        d="M 3 18 C 13 23, 26 23, 37 13 C 39 11, 41 8, 42 6"
        stroke="#FFE45E"
        strokeWidth="4.75"
        strokeLinecap="round"
      />
      {/* Arrowhead */}
      <path
        d="M 31 6 C 37 5, 41 6, 42 6 C 41.5 9, 40 13, 37 17"
        stroke="#FFE45E"
        strokeWidth="4.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/**
 * Line-art waving hand icon (black stroke, line-art, NOT emoji).
 */
export const LineArtHandIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="#1A1A1A"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`${className} shrink-0`}
    aria-hidden="true"
  >
    <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" />
    <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2" />
    <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8" />
    <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
  </svg>
);

/**
 * Filled maroon map pin (#8B1A3A) with a small white hole.
 */
export const FilledMapPin: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="#8B1A3A"
    className={`${className} shrink-0`}
    aria-hidden="true"
  >
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
    <circle cx="12" cy="9" r="2.5" fill="#FCFBF7" />
  </svg>
);

/**
 * Python two-tone blue and yellow logo.
 */
export const PythonIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    className={`${className} shrink-0`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M11.91 2C6.38 2 6.75 4.39 6.75 4.39L6.76 6.87H12v.75H4.25S2 7.37 2 12.92c0 5.56 1.96 5.37 1.96 5.37h1.17v-2.58s-.06-3.08 3.03-3.08h5.21s2.91.05 2.91-2.83V4.39S16.73 2 11.91 2zm-2.47 1.77a.89.89 0 1 1 0 1.78.89.89 0 0 1 0-1.78z"
      fill="#387EB8"
    />
    <path
      d="M12.09 22c5.53 0 5.16-2.39 5.16-2.39l-.01-2.48H12v-.75h7.75s2.25.25 2.25-5.3c0-5.56-1.96-5.37-1.96-5.37h-1.17v2.58s.06 3.08-3.03 3.08H10.63s-2.91-.05-2.91 2.83v5.41s-.45 2.39 4.37 2.39zm2.47-1.77a.89.89 0 1 1 0-1.78.89.89 0 0 1 0 1.78z"
      fill="#FFE052"
    />
  </svg>
);

/**
 * Neutral swirl / sparkles icon for LLM / RAG.
 */
export const SwirlIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="#1A1A1A"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`${className} shrink-0`}
    aria-hidden="true"
  >
    <path d="M12 2v4m0 12v4M2 12h4m12 0h4" />
    <path d="m4.93 4.93 2.83 2.83m8.48 8.48 2.83 2.83M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83" />
    <circle cx="12" cy="12" r="3" strokeWidth="2.5" />
  </svg>
);

/**
 * Multi-colored Bar Chart icon for ML (teal, orange, blue bars).
 */
export const MLChartIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    className={`${className} shrink-0`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect x="2" y="2" width="20" height="20" rx="3" stroke="#1A1A1A" strokeWidth="2" fill="#FFFFFF" />
    <rect x="5.5" y="11" width="3" height="8" rx="0.5" fill="#2DD4BF" stroke="#1A1A1A" strokeWidth="0.75" />
    <rect x="10.5" y="7" width="3" height="12" rx="0.5" fill="#FB923C" stroke="#1A1A1A" strokeWidth="0.75" />
    <rect x="15.5" y="5" width="3" height="14" rx="0.5" fill="#387EB8" stroke="#1A1A1A" strokeWidth="0.75" />
  </svg>
);

/**
 * Filled yellow-orange lightning bolt for Automation.
 */
export const FilledZapIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    className={`${className} shrink-0`}
    fill="#F59E0B"
    stroke="#1A1A1A"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

/**
 * Dark Code </> icon for APIs.
 */
export const CodeApiIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <span className={`font-clean font-extrabold text-[15px] tracking-tighter text-[#1A1A1A] select-none ${className}`}>
    {'</>'}
  </span>
);

/**
 * Filled Car Icon for Fleet Intelligence.
 */
export const FilledCarIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="#1A1A1A"
    className={`${className} shrink-0`}
    aria-hidden="true"
  >
    <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.85 7h10.29l1.08 3.11H5.77L6.85 7zM19 17H5v-4.66l.12-.34h13.77l.11.34V17z" />
    <circle cx="7.5" cy="14.5" r="1.5" fill="#FCFBF7" />
    <circle cx="16.5" cy="14.5" r="1.5" fill="#FCFBF7" />
  </svg>
);

/**
 * Blue filled Chat Bubble Icon for Conversational AI.
 */
export const FilledChatIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="#2563EB"
    className={`${className} shrink-0`}
    aria-hidden="true"
  >
    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
    <circle cx="8" cy="10" r="1.25" fill="#FFFFFF" />
    <circle cx="12" cy="10" r="1.25" fill="#FFFFFF" />
    <circle cx="16" cy="10" r="1.25" fill="#FFFFFF" />
  </svg>
);

/**
 * Green filled WhatsApp Icon for WhatsApp Automation.
 */
export const FilledWhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    className={`${className} shrink-0`}
    fill="#22C55E"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 00-3.48-8.413Z"
      fill="#22C55E"
    />
  </svg>
);

/**
 * Dark filled Document Icon for Document Automation.
 */
export const FilledDocumentIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="#1A1A1A"
    className={`${className} shrink-0`}
    aria-hidden="true"
  >
    <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
  </svg>
);
