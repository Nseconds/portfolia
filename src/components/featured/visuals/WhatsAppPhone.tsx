import React from 'react';

export const WhatsAppPhone: React.FC = () => {
  return (
    <div className="fw-v-wa-wrap">
      {/* Overlapping WhatsApp green circle + ink sparks */}
      <div className="fw-v-wa-badge-group" aria-hidden="true">
        <svg className="fw-v-wa-sparks" viewBox="0 0 24 24" fill="none">
          <path d="M5 6L12 10M3 14L10 15" stroke="#1a1a1a" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
        <div className="fw-v-wa-circle">
          <svg viewBox="0 0 32 32" fill="none">
            <path
              d="M22.2 19.3c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.5-.5.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.7-.9-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1.1 1-1.1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.3 5.2 4.6.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.4z"
              fill="#ffffff"
            />
          </svg>
        </div>
      </div>

      {/* Phone Bezel (cut off by .fw-visual overflow:hidden) */}
      <div className="fw-v-phone">
        <div className="fw-v-phone-screen">
          {/* Status + Teal WA Header */}
          <div className="fw-v-wa-header">
            <div className="fw-v-wa-status">
              <span>10:24</span>
              <span className="fw-v-wa-notch" />
              <span>5G</span>
            </div>
            <div className="fw-v-wa-nav">
              <span className="fw-v-wa-back">←</span>
              <span className="fw-v-wa-avatar" />
              <span className="fw-v-wa-actions">•••</span>
            </div>
          </div>

          {/* Chat body #ECE5DD */}
          <div className="fw-v-wa-chat">
            <div className="fw-v-wa-msg-in">
              <span>Quotation for 100 LED bulbs</span>
              <span className="fw-v-wa-time">10:20 AM</span>
            </div>

            <div className="fw-v-wa-msg-out">
              <span>
                Here&apos;s your quotation{' '}
                <span className="fw-v-wa-hand" aria-hidden="true">
                  👇
                </span>
              </span>
              <span className="fw-v-wa-time">10:22 AM</span>
            </div>

            <div className="fw-v-wa-pdf">
              <div className="fw-v-wa-pdf-badge">PDF</div>
              <div className="fw-v-wa-pdf-info">
                <div className="fw-v-wa-pdf-name">Quotation_Q-1024.pdf</div>
                <div className="fw-v-wa-pdf-size">342 KB</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
