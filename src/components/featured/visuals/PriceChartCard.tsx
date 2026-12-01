import React from 'react';

export const PriceChartCard: React.FC = () => {
  const pts: [number, number][] = [
    [28, 96],
    [48, 76],
    [68, 67],
    [88, 50],
    [108, 57],
    [128, 36],
    [148, 45],
    [168, 28],
    [186, 12],
  ];
  const lineD = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
  const areaD = `${lineD} L 186 96 L 28 96 Z`;

  return (
    <div className="fw-v-price-card">
      {/* Left: Line Chart */}
      <div className="fw-v-price-left">
        <svg viewBox="0 0 198 108" className="fw-v-price-svg" aria-hidden="true">
          <defs>
            <linearGradient id="fwPriceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {[
            { label: '100', y: 12 },
            { label: '80', y: 29 },
            { label: '60', y: 46 },
            { label: '40', y: 63 },
            { label: '20', y: 80 },
            { label: '0', y: 96 },
          ].map((row) => (
            <g key={row.label}>
              <text
                x="20"
                y={row.y + 3}
                textAnchor="end"
                fontSize="8.5"
                fontWeight="600"
                fill="#71717a"
              >
                {row.label}
              </text>
              <line
                x1="28"
                y1={row.y}
                x2="190"
                y2={row.y}
                stroke="#e5e7eb"
                strokeWidth="0.9"
              />
            </g>
          ))}

          <path d={areaD} fill="url(#fwPriceGrad)" />
          <path
            d={lineD}
            fill="none"
            stroke="#8B5CF6"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {pts.slice(1).map(([x, y], idx) => (
            <circle key={idx} cx={x} cy={y} r="3.2" fill="#8B5CF6" />
          ))}
        </svg>
      </div>

      {/* Right: Prediction Readout */}
      <div className="fw-v-price-right">
        <div className="fw-v-price-title">
          House Price
          <br />
          Prediction
        </div>
        <div className="fw-v-price-pill">₹ 58.4 L</div>
        <div className="fw-v-price-skel" aria-hidden="true">
          <span className="fw-v-skel-lg" />
          <span className="fw-v-skel-sm" />
        </div>
      </div>
    </div>
  );
};
