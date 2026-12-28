import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BRAND, SPLASH_MS } from './brand';

const ROOMS = [
  [0, 0, 58, 52], [0, 56, 58, 34], [62, 0, 58, 34], [62, 38, 27, 52], [93, 38, 27, 52],
];

/** Shows for three seconds: rooms light up one by one, then the name appears. */
export function Splash({ tagline, children }: { tagline: string; children: React.ReactNode }) {
  const [on, setOn] = useState(true);
  const still = useReducedMotion();
  useEffect(() => {
    const t = setTimeout(() => setOn(false), SPLASH_MS);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      {!on && children}
      <AnimatePresence>
        {on && (
          <motion.div className="splash" role="status" aria-label={`${BRAND}. Loading`}
            exit={{ opacity: 0, scale: still ? 1 : 1.04 }} transition={{ duration: 0.55 }}>
            <motion.svg viewBox="-16 -16 152 122" width="210" aria-hidden
              initial={still ? false : { scale: 0.82 }} animate={{ scale: 1 }}
              transition={{ type: 'spring', bounce: 0.35, duration: 1 }}>
              {ROOMS.map(([x, y, w, h], i) => (
                <motion.rect key={i} x={x} y={y} width={w} height={h} rx="7"
                  initial={still ? false : { fill: '#3A488A', filter: 'drop-shadow(0 0 0px rgba(255,181,71,0))' }}
                  animate={{ fill: '#FFB547', filter: 'drop-shadow(0 0 9px rgba(255,181,71,.75))' }}
                  transition={{ delay: 0.25 + i * 0.27, duration: 0.35 }} />
              ))}
            </motion.svg>
            <div className="splash-name" aria-hidden>
              {[...BRAND].map((ch, i) => (
                <motion.span key={i} initial={still ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2 + i * 0.055, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}>
                  {ch === ' ' ? '\u00A0' : ch}
                </motion.span>
              ))}
            </div>
            <motion.p initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.15 }}>
              {tagline}
            </motion.p>
            <div className="splash-bar" aria-hidden>
              <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
                transition={{ duration: SPLASH_MS / 1000, ease: 'linear' }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
