import React from 'react';
import { LaptopFrame } from './LaptopFrame';

export const AttritionLaptop: React.FC = () => {
  const bars = [
    { h: 26, color: '#A78BFA', lbl: 'Jan' },
    { h: 38, color: '#A78BFA', lbl: 'Feb' },
    { h: 52, color: '#9D79F9', lbl: 'Mar' },
    { h: 64, color: '#8B5CF6', lbl: 'Apr' },
    { h: 58, color: '#8B5CF6', lbl: 'May' },
    { h: 80, color: '#7C3AED', lbl: 'Jun' },
    { h: 92, color: '#7C3AED', lbl: 'Jul' },
  ];

  // Donut: r=28, circumference = 2 * pi * 28 = 175.93; 24.6% = 43.28
  const r = 27;
  const circ = 2 * Math.PI * r;
  const arcLen = circ * 0.246;

  return (
    <LaptopFrame>
      <div className="fw-v-att">
        {/* Navy mini sidebar */}
        <div className="fw-v-att-side" aria-hidden="true">
          {[0, 1, 2, 3].map((idx) => (
            <span key={idx} className="fw-v-att-side-ico" />
          ))}
        </div>

        {/* White Light Content */}
        <div className="fw-v-att-main">
          <div className="fw-v-att-head">
            <span className="fw-v-att-title">Employee Attrition</span>
            <span className="fw-v-att-chip">Last 6 Months ▾</span>
          </div>

          <div className="fw-v-att-grid">
            {/* SVG Donut */}
            <div className="fw-v-att-donut">
              <svg viewBox="0 0 76 76" className="fw-v-att-donut-svg">
                <circle
                  cx="38"
                  cy="38"
                  r={r}
                  fill="none"
                  stroke="#E9E2FB"
                  strokeWidth="10"
                />
                <circle
                  cx="38"
                  cy="38"
                  r={r}
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="10"
                  strokeDasharray={`${arcLen} ${circ}`}
                  strokeLinecap="round"
                  transform="rotate(-90 38 38)"
                />
              </svg>
              <div className="fw-v-att-donut-center">
                <span className="fw-v-att-donut-lbl">Attrition</span>
                <span className="fw-v-att-donut-val">24.6%</span>
              </div>
            </div>

            {/* 7 Rising Purple Bars */}
            <div className="fw-v-att-bars-wrap" aria-hidden="true">
              <div className="fw-v-att-bars">
                {bars.map((b) => (
                  <div key={b.lbl} className="fw-v-att-bar-col">
                    <div
                      className="fw-v-att-bar"
                      style={{ height: `${b.h}%`, background: b.color }}
                    />
                    <span className="fw-v-att-lbl">{b.lbl}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </LaptopFrame>
  );
};
