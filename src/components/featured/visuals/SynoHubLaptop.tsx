import React from 'react';
import { LaptopFrame } from './LaptopFrame';

export const SynoHubLaptop: React.FC = () => {
  const bars = [18, 28, 38, 52, 68, 86];
  return (
    <LaptopFrame>
      <div className="fw-v-syno">
        {/* Top Header */}
        <div className="fw-v-syno-top">
          <div className="fw-v-syno-brand">
            <span className="fw-v-syno-logo" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="none">
                <path
                  d="M8 2.5L2.5 7v6.5h4V9.5h3v4h4V7L8 2.5z"
                  stroke="#a78bfa"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span>SynoHub</span>
          </div>
          <div className="fw-v-syno-pills">
            <span className="fw-v-pill-ghost" />
            <span className="fw-v-pill-ghost" />
          </div>
        </div>

        {/* Body */}
        <div className="fw-v-syno-body">
          {/* Mini Sidebar */}
          <div className="fw-v-sidebar-dark" aria-hidden="true">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="fw-v-side-row">
                <span className="fw-v-side-dot" />
                <span className="fw-v-side-bar" />
              </div>
            ))}
          </div>

          {/* Main Area */}
          <div className="fw-v-syno-main">
            <div className="fw-v-syno-prompt">
              Ask your business data
              <br />
              in natural language
            </div>
            <div className="fw-v-syno-input">e.g. Show total sales by month</div>
            <div className="fw-v-syno-bars" aria-hidden="true">
              {bars.map((h, i) => (
                <div
                  key={i}
                  className="fw-v-syno-bar"
                  style={{
                    height: `${h}%`,
                    background: i >= 4 ? '#a78bfa' : '#8b5cf6',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </LaptopFrame>
  );
};
