import React from 'react';

export const LaptopFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="fw-laptop-wrap">
      <div className="fw-laptop-bezel">
        <div className="fw-laptop-screen">{children}</div>
      </div>
      <div className="fw-laptop-base">
        <div className="fw-laptop-notch" />
      </div>
    </div>
  );
};
