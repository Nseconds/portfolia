import React from 'react';
import { LaptopFrame } from './LaptopFrame';

export const FleetLaptop: React.FC = () => {
  const bars = [35, 50, 42, 74, 92];
  return (
    <LaptopFrame>
      <div className="fw-v-fleet">
        {/* Top bar */}
        <div className="fw-v-fleet-top">
          <div className="fw-v-fleet-brand">
            <span className="fw-v-fleet-ico" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="none">
                <rect x="2" y="5" width="12" height="6" rx="1.5" stroke="#2dd4bf" strokeWidth="1.4" />
                <circle cx="5" cy="11.5" r="1.3" fill="#2dd4bf" />
                <circle cx="11" cy="11.5" r="1.3" fill="#2dd4bf" />
              </svg>
            </span>
            <span>Fleet Intelligence</span>
          </div>
          <div className="fw-v-fleet-dots">
            <span className="fw-v-dot-sm" />
            <span className="fw-v-pill-ghost" />
          </div>
        </div>

        <div className="fw-v-fleet-body">
          {/* Sidebar */}
          <div className="fw-v-sidebar-dark" aria-hidden="true">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="fw-v-side-row">
                <span className="fw-v-side-dot" />
                <span className="fw-v-side-bar" />
              </div>
            ))}
          </div>

          {/* Map */}
          <div className="fw-v-fleet-map" aria-hidden="true">
            <svg viewBox="0 0 160 110" className="fw-v-fleet-svg" preserveAspectRatio="none">
              {/* Faint road network */}
              <path
                d="M0 22 L160 35 M0 68 L160 54 M28 0 L44 110 M95 0 L78 110 M132 0 L145 110 M12 95 L140 12"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="1"
                fill="none"
              />
              {/* Teal route */}
              <path
                d="M16 86 L46 66 L74 72 L102 42 L124 46 L136 28"
                stroke="#2DD4BF"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <circle cx="16" cy="86" r="2.5" fill="#2DD4BF" />
              <circle cx="46" cy="66" r="2.2" fill="#2DD4BF" />
              <circle cx="74" cy="72" r="2.2" fill="#2DD4BF" />
              <circle cx="102" cy="42" r="2.2" fill="#2DD4BF" />
              {/* Pink destination pin */}
              <path
                d="M136 12 C131 12 128 15.5 128 19.5 C128 24.5 136 32 136 32 C136 32 144 24.5 144 19.5 C144 15.5 141 12 136 12 Z"
                fill="#F43F5E"
              />
              <circle cx="136" cy="19.5" r="2.6" fill="#ffffff" />
            </svg>
          </div>

          {/* Right Stat Column */}
          <div className="fw-v-fleet-stats">
            <div className="fw-v-stat-card">
              <div className="fw-v-stat-val">360+</div>
              <div className="fw-v-stat-lbl">Devices</div>
            </div>
            <div className="fw-v-stat-card">
              <div className="fw-v-stat-val">6.7M+</div>
              <div className="fw-v-stat-lbl">GPS Records</div>
            </div>
            <div className="fw-v-fleet-bars" aria-hidden="true">
              {bars.map((h, i) => (
                <div key={i} className="fw-v-fleet-bar" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </LaptopFrame>
  );
};
