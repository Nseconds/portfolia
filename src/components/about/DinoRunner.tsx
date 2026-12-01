import React, { useEffect, useRef } from 'react';
import { DinoEngine, DinoGameState } from './dinoEngine';

export interface DinoRunnerProps {
  className?: string;
  onStateChange?: (state: DinoGameState) => void;
}

export const DinoRunner: React.FC<DinoRunnerProps> = ({
  className = '',
  onStateChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onStateChangeRef = useRef(onStateChange);
  onStateChangeRef.current = onStateChange;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new DinoEngine();
    engine.init(canvas, {
      desktopHeight: 168,
      mobileHeight: 140,
      onStateChange: (state) => onStateChangeRef.current?.(state),
    });

    return () => {
      engine.destroy();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      tabIndex={0}
      role="application"
      aria-label="Dinosaur runner mini game. Press space or tap to play."
      className={`ab-dino-canvas ${className}`}
      style={{
        outline: 'none',
        boxShadow: 'none',
        border: 0,
        WebkitTapHighlightColor: 'transparent',
      }}
    />
  );
};
