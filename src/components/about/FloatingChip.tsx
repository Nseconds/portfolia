import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export interface FloatingChipProps {
  label: string;
  icon: React.ReactNode;
  rotation?: number;
  floatDelay?: number;
  floatDuration?: number;
  floatDistance?: number;
  className?: string;
}

export const FloatingChip: React.FC<FloatingChipProps> = ({
  label,
  icon,
  rotation = 0,
  floatDelay = 0,
  floatDuration = 3.6,
  floatDistance = 5,
  className = '',
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1, rotate: rotation } : { opacity: 0, scale: 0.9, rotate: rotation }}
      whileInView={shouldReduceMotion ? { opacity: 1, rotate: rotation } : { opacity: 1, scale: 1, rotate: rotation }}
      viewport={{ once: true }}
      animate={
        shouldReduceMotion
          ? undefined
          : {
              y: [0, -floatDistance, 0],
            }
      }
      transition={
        shouldReduceMotion
          ? { duration: 0.3 }
          : {
              y: {
                duration: floatDuration,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
                delay: floatDelay,
              },
              opacity: { duration: 0.4, delay: 0.2 + floatDelay * 0.2 },
              scale: { duration: 0.4, delay: 0.2 + floatDelay * 0.2 },
            }
      }
      className={`bg-white border-2 border-[#1A1A1A] rounded-full px-4 py-2 sm:py-2.5 flex items-center gap-2.5 shadow-[3px_3px_0px_#1A1A1A] font-clean font-bold text-[15px] sm:text-[16px] text-[#1A1A1A] whitespace-nowrap select-none hover:shadow-[4px_4px_0px_#1A1A1A] transition-shadow z-20 ${className}`}
    >
      <span className="flex items-center justify-center shrink-0">{icon}</span>
      <span>{label}</span>
    </motion.div>
  );
};
