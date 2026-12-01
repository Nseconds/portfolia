import React from 'react';

const leafAssets = import.meta.glob('../../../assets/projects/tomato-leaf.*', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const tomatoLeafSrc = Object.values(leafAssets)[0];

export const TomatoDetectCard: React.FC = () => {
  return (
    <div className="fw-v-tomato-wrap">
      {/* Left: Leaf photo or gradient vector leaf + 3 red 2px detection boxes */}
      <div className="fw-v-tomato-photo">
        {tomatoLeafSrc ? (
          <img
            src={tomatoLeafSrc}
            alt="Tomato leaf sample with blight detection boxes"
            className="fw-v-tomato-img"
          />
        ) : (
          <svg viewBox="0 0 200 150" className="fw-v-tomato-svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id="leafBg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1f4d18" />
                <stop offset="55%" stopColor="#357a28" />
                <stop offset="100%" stopColor="#1b3f14" />
              </linearGradient>
              <linearGradient id="leafMain" x1="0" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor="#65a832" />
                <stop offset="60%" stopColor="#468923" />
                <stop offset="100%" stopColor="#2e6418" />
              </linearGradient>
            </defs>
            <rect width="200" height="150" fill="url(#leafBg)" />
            {/* Leaf Silhouette */}
            <path
              d="M20 75 C32 30, 82 14, 145 24 C172 34, 186 58, 182 88 C172 122, 118 140, 62 128 C34 120, 14 96, 20 75 Z"
              fill="url(#leafMain)"
            />
            {/* Leaf veins */}
            <path
              d="M24 78 Q98 76 178 74 M60 76 L86 38 M95 75 L128 36 M68 78 L92 118 M108 75 L142 114"
              stroke="rgba(195,235,140,0.45)"
              strokeWidth="2"
              fill="none"
            />
            {/* 3 Disease Spots */}
            <circle cx="58" cy="54" r="14" fill="#d9a426" />
            <circle cx="58" cy="54" r="8.5" fill="#703514" />
            <circle cx="130" cy="70" r="13" fill="#d9a426" />
            <circle cx="130" cy="70" r="8" fill="#683012" />
            <circle cx="105" cy="112" r="14" fill="#dfac2a" />
            <circle cx="105" cy="112" r="8.5" fill="#7a3a18" />
          </svg>
        )}

        {/* 3 Red Detection Boxes (2px solid #dc2626) */}
        <div className="fw-v-bbox fw-v-bbox-1" aria-hidden="true" />
        <div className="fw-v-bbox fw-v-bbox-2" aria-hidden="true" />
        <div className="fw-v-bbox fw-v-bbox-3" aria-hidden="true" />
      </div>

      {/* Right overlapping white info card */}
      <div className="fw-v-tomato-info">
        <div className="fw-v-tomato-head">
          <span className="fw-v-leaf-ico" aria-hidden="true">
            <svg viewBox="0 0 20 20" fill="none">
              <path
                d="M16 4C10 4 5 7.5 4.5 14C8.5 14.5 14.5 12 16 4Z"
                fill="#65a30d"
                stroke="#1a1a1a"
                strokeWidth="1.4"
              />
              <path d="M4.5 14L11 8" stroke="#1a1a1a" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </span>
          <span className="fw-v-tomato-title">
            Tomato Disease
            <br />
            Detection
          </span>
        </div>

        <div className="fw-v-blight-pill">
          <span className="fw-v-blight-dot" aria-hidden="true">
            <svg viewBox="0 0 14 14" fill="none">
              <polygon
                points="7,1.5 12,4.3 12,9.7 7,12.5 2,9.7 2,4.3"
                stroke="#dc2626"
                strokeWidth="1.5"
              />
              <circle cx="7" cy="7" r="1.5" fill="#dc2626" />
            </svg>
          </span>
          <span>Early Blight</span>
        </div>

        <div className="fw-v-conf-label">Confidence: 96.2%</div>
        <div className="fw-v-conf-track" aria-hidden="true">
          <div className="fw-v-conf-fill" style={{ width: '96.2%' }} />
        </div>
      </div>
    </div>
  );
};
