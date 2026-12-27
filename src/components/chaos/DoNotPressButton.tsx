import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface DoNotPressButtonProps {
  onTrigger: () => void;
  className?: string;
}

export function DoNotPressButton({ onTrigger, className = '' }: DoNotPressButtonProps) {
  const [hovered, setHovered] = useState(false);
  const [armed, setArmed] = useState(false);

  const showWarning = hovered || armed;

  const handleClick = () => {
    // On touch / first tap when not hovered, show warning first ("Mat dabao, beta!")
    const isTouchLike =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(hover: none)').matches || !hovered);

    if (isTouchLike && !armed) {
      setArmed(true);
      return;
    }

    setArmed(false);
    setHovered(false);
    onTrigger();
  };

  return (
    <div
      className={`relative inline-flex flex-col items-center ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setArmed(false);
      }}
    >
      {/* Floating warning bubble */}
      <AnimatePresence>
        {showWarning && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.9 }}
            transition={{ duration: 0.16 }}
            role="status"
            className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 z-30 whitespace-nowrap rounded-full border-2 border-amber-300 bg-[#2A040A] px-3.5 py-1 font-aunty text-sm sm:text-base font-bold text-amber-200 shadow-[0_6px_18px_rgba(0,0,0,0.55)]"
          >
            Mat dabao, beta!
            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-[#2A040A] border-r-2 border-b-2 border-amber-300"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={handleClick}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        animate={{
          boxShadow: [
            '0 0 18px rgba(239, 68, 68, 0.55), 0 6px 0 #7f1d1d',
            '0 0 36px rgba(255, 59, 59, 0.95), 0 6px 0 #7f1d1d',
            '0 0 18px rgba(239, 68, 68, 0.55), 0 6px 0 #7f1d1d',
          ],
        }}
        transition={{
          boxShadow: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="relative min-h-[54px] px-7 sm:px-9 py-3 rounded-full border-[3px] border-amber-200 bg-gradient-to-b from-red-500 via-red-600 to-red-800 text-white font-display text-xl sm:text-2xl tracking-wider uppercase cursor-pointer select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
      >
        <span className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]">
          DO NOT PRESS ⚠️
        </span>
      </motion.button>

      {armed && (
        <span className="mt-1.5 font-exe text-xs tracking-wider text-amber-200/90 uppercase">
          Tap again to unleash chaos...
        </span>
      )}
    </div>
  );
}
