import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'motion/react';
import { Check, KeyRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PROOF, pointsFor, score } from './data';
import { houses } from './images';

export type Tone = 'ok' | 'blue' | 'plum' | 'warn' | 'bad' | 'grey';

export const Tag = ({ tone = 'ok', icon: Icon, children }: { tone?: Tone; icon?: LucideIcon; children: ReactNode }) => (
  <span className={`tag ${tone}`}>{Icon && <Icon size={13} strokeWidth={2.5} />}{children}</span>
);
export const OwnerTag = () => <Tag tone="plum" icon={KeyRound}>Owner</Tag>;
export const BrokerTag = () => <Tag tone="blue">Broker</Tag>;

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  kind?: 'primary' | 'soft' | 'danger' | 'white' | 'glass'; small?: boolean; full?: boolean; icon?: LucideIcon; busy?: boolean;
};
export const Btn = ({ kind = 'primary', small, full, icon: Icon, busy, children, className = '', disabled, ...p }: BtnProps) => (
  <button type="button" {...p} disabled={disabled || busy} className={`btn ${kind} ${small ? 'small' : ''} ${full ? 'full' : ''} ${className}`}>
    {busy ? <span className="spin" aria-label="Working" /> : <>{Icon && <Icon size={small ? 17 : 20} />}{children}</>}
  </button>
);

export const Chip = ({ on, children, icon: Icon, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { on?: boolean; icon?: LucideIcon }) => (
  <button type="button" aria-pressed={on} {...p} className={`chip ${on ? 'on' : ''} ${p.className ?? ''}`}>{Icon && <Icon size={16} />}{children}</button>
);

export const IconBox = ({ icon: Icon, tone = 'blue' }: { icon: LucideIcon; tone?: Tone }) => (
  <span className={`iconbox ${tone}`}><Icon size={21} /></span>
);

/** Segmented control with a sliding thumb. */
export function Seg<T extends string>({ items, value, onChange, id, label }: { items: readonly T[]; value: T; onChange: (v: T) => void; id: string; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {items.map((x) => (
        <button type="button" key={x} aria-pressed={x === value} onClick={() => onChange(x)}>
          {x === value && <motion.i layoutId={`seg-${id}`} transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }} />}
          <span>{x}</span>
        </button>
      ))}
    </div>
  );
}

export const Switch = ({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} className={`switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)}><i /></button>
);

export const Tick = ({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) => (
  <label className="tick">
    <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
    <span className="box">{on && <Check size={15} strokeWidth={3.4} />}</span>
    <span>{children}</span>
  </label>
);

export const Field = ({ label, icon: Icon, ...p }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; icon?: LucideIcon }) => (
  <label className="field"><span><small>{label}</small><input {...p} /></span>{Icon && <Icon size={19} />}</label>
);

const ROOMS = [[0, 0, 58, 52], [0, 56, 58, 34], [62, 0, 58, 34], [62, 38, 27, 52], [93, 38, 27, 52]];
const FILL: Record<string, string> = { f: '#FFB547', h: '#8E744A', n: '#3A488A', b: '#FF5A4D' };

export const Plan = ({ proof, width = 30, tile }: { proof: string; width?: number; tile?: boolean }) => (
  <svg className="plan" width={width} viewBox={tile ? '-14 -12 148 115' : '0 0 120 90'} aria-hidden>
    {tile && <rect x="-14" y="-12" width="148" height="115" rx="24" fill="#141C46" />}
    {ROOMS.map(([x, y, w, h], i) => (
      <motion.rect key={i} x={x} y={y} width={w} height={h} rx="7" initial={{ fill: '#3A488A' }}
        animate={{ fill: FILL[proof[i]] ?? FILL.n }} transition={{ delay: i * 0.09, duration: 0.3 }} />
    ))}
  </svg>
);

export const ProofBadge = ({ proof, light }: { proof: string; light?: boolean }) => (
  <span className={`proof ${light ? 'light' : ''}`} role="img" aria-label={`Proof score ${score(proof)} of 100`}>
    <Plan proof={proof} width={light ? 31 : 27} tile={light} /><b>{score(proof)}</b>
  </span>
);

const AT = [[35.3, 33], [27.6, 61.7], [72.4, 39], [53.5, 60], [74.5, 73.5]];

/** Rendered 3D plan. Labels pop in when it scrolls into view. */
export function House({ proof, labels = true, className = '' }: { proof: string; labels?: boolean; className?: string }) {
  return (
    <div className={`house ${className}`} role="img" aria-label={`Floor plan of proof, ${score(proof)} of 100`}>
      <img src={houses[proof] ?? houses.ffffn} alt="" />
      {labels && PROOF.map((p, i) => (
        <span key={p.name} className="pin" style={{ left: `${AT[i][0]}%`, top: `${AT[i][1]}%` }}>
          <motion.b className={`c-${proof[i]}`} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}
            transition={{ delay: 0.25 + i * 0.12, type: 'spring', bounce: 0.45, duration: 0.6 }}>
            {p.name} {pointsFor(proof, i)}
          </motion.b>
        </span>
      ))}
    </div>
  );
}

/** Counts up when it comes into view. */
export function Count({ to, format = (n) => Math.round(n).toLocaleString('en-IN') }: { to: number; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const still = useReducedMotion();
  const last = useRef(0);
  const fmt = useRef(format);
  fmt.current = format;
  useEffect(() => {
    const el = ref.current;
    if (!el || !seen) return;
    if (still) { el.textContent = fmt.current(to); return; }
    const c = animate(last.current, to, { duration: 0.9, ease: [0.2, 0.8, 0.2, 1], onUpdate: (v) => { last.current = v; el.textContent = fmt.current(v); } });
    return () => c.stop();
  }, [to, seen, still]);
  return <span ref={ref}>{format(0)}</span>;
}

/** Staggered entrance. */
export const Rise = ({ children, i = 0, className, style }: { children: ReactNode; i?: number; className?: string; style?: React.CSSProperties }) => (
  <motion.div className={className} style={style} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-30px' }} transition={{ delay: Math.min(i, 8) * 0.06, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}>
    {children}
  </motion.div>
);

export function Ring({ value, label, size = 78, color = '#3152F5', track = '#E4E9F6' }: { value: number; label: string; size?: number; color?: string; track?: string }) {
  const w = size * 0.115, r = (size - w) / 2;
  return (
    <svg width={size} height={size} role="img" aria-label={label}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={w} />
      <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`} initial={{ pathLength: 0 }} whileInView={{ pathLength: value }}
        viewport={{ once: true }} transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }} />
      <text x="50%" y="50%" dy=".35em" textAnchor="middle" fontSize={size * 0.25} fontWeight={750} fill="currentColor">{label}</text>
    </svg>
  );
}

/** Six boxes, one hidden input, so paste and SMS autofill work. */
export function Otp({ value, onChange, bad, autoFocus }: { value: string; onChange: (v: string) => void; bad?: boolean; autoFocus?: boolean }) {
  return (
    <motion.label className={`otp ${bad ? 'bad' : ''}`} animate={bad ? { x: [0, -9, 9, -6, 6, 0] } : { x: 0 }} transition={{ duration: 0.4 }}>
      <input autoFocus={autoFocus} inputMode="numeric" autoComplete="one-time-code" aria-label="6-digit code" value={value}
        aria-invalid={bad} onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))} />
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className={i === value.length ? 'cur' : ''}>
          <AnimatePresence>{value[i] && <motion.b initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>{value[i]}</motion.b>}</AnimatePresence>
        </span>
      ))}
    </motion.label>
  );
}

const ToastCtx = createContext<(t: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastHost({ children }: { children: ReactNode }) {
  const [t, setT] = useState<{ id: number; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((text: string) => {
    clearTimeout(timer.current);
    setT({ id: Date.now(), text });
    timer.current = setTimeout(() => setT(null), 2600);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        <AnimatePresence mode="wait">
          {t && <motion.div key={t.id} initial={{ opacity: 0, y: 24, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }}>
            <Check size={18} />{t.text}</motion.div>}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/** Drawn sample map. Replace with your map SDK. */
export const MapArt = ({ area = true }: { area?: boolean }) => (
  <svg className="mapart" viewBox="0 0 486 700" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <rect width="486" height="700" fill="#EAEFFB" />
    <path d="M-10 560C110 500 160 600 285 545S450 470 500 505V640C430 600 390 650 285 660S120 690 -10 670Z" fill="#BFD8F7" />
    <rect x="30" y="100" width="117" height="92" rx="18" fill="#CFEBD3" /><rect x="337" y="395" width="160" height="80" rx="18" fill="#CFEBD3" />
    {[[176, 110, 68, 34], [266, 110, 87, 44], [285, 300, 68, 44], [41, 300, 81, 40], [163, 330, 73, 48], [394, 180, 68, 60], [405, 300, 62, 54], [170, 420, 81, 44]].map(([x, y, w, h]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="6" fill="#DCE4F6" />)}
    <g stroke="#fff" strokeLinecap="round">
      <path d="M-10 280L500 215M152 -10L264 720" strokeWidth="17" /><path d="M-10 400L500 370M27 0L82 720M373 -10L394 720M-10 80L500 65M-10 500L500 480" strokeWidth="9" />
    </g>
    {area && <motion.ellipse cx="256" cy="280" rx="192" ry="186" fill="#3152F5" fillOpacity=".11" stroke="#3152F5" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round"
      initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }} />}
  </svg>
);
