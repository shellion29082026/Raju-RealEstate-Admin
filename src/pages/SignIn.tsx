import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { BRAND, Btn, Field, House, Otp, Plan, Tick } from '@rh/ui';
import { useStore } from '../store';

/** Demo sign-in: any email and password, then any code except 000000. */
export function SignIn() {
  const s = useStore();
  const [step, setStep] = useState<1 | 2>(1);
  const [mail, setMail] = useState('');
  const [pass, setPass] = useState('');
  const [code, setCode] = useState('');
  const [bad, setBad] = useState(false);
  const [left, setLeft] = useState(5);
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const check = (c: string) => {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      if (c === '000000') { setBad(true); setLeft((n) => n - 1); } else s.setSignedIn(true);
    }, 600);
  };
  return (
    <div className="signin">
      <section className="art">
        <div className="row"><Plan proof="fffff" width={50} /><b style={{ fontSize: 21 }}>{BRAND}</b></div>
        <h1>Keep the lights honest</h1>
        <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}><House proof="ffffn" /></motion.div>
      </section>
      <section className="form">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.form key="1" exit={{ opacity: 0, x: -30 }} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
              onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
              <p className="mut">Step 1 of 2</p><h2>Staff sign in</h2>
              <Field label="Work email" type="email" required autoComplete="username" value={mail} onChange={(e) => setMail(e.target.value)} />
              <Field label="Password" type="password" required autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} />
              <Btn type="submit" full>Continue</Btn>
              <p className="mut sm">New here? A super admin creates staff accounts.</p>
            </motion.form>
          ) : (
            <motion.div className="stack" key="2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
              <p className="mut">Step 2 of 2</p><h2>{bad ? "That code didn't match" : 'Enter your sign-in code'}</h2>
              <p className="mut">{bad ? (left > 0 ? `You have ${left} tries left.` : 'This account is locked. Ask a super admin.') : 'Open your authenticator app and type the 6-digit code.'}</p>
              <Otp autoFocus value={code} bad={bad} onChange={(v) => { if (left < 1) return; if (bad) { setBad(false); setCode(v.length > 6 || code.length === 6 ? v.slice(-1) : v); return; } setCode(v); if (v.length === 6) check(v); }} />
              <Tick on={remember} onChange={setRemember}>Remember this computer for 12 hours</Tick>
              <Btn full busy={busy} disabled={code.length < 6 || bad} onClick={() => check(code)}>Sign in</Btn>
              <button className="link" onClick={() => { setStep(1); setCode(''); setBad(false); }}>Back</button>
              <div className="row sm safe"><ShieldCheck size={21} color="#0B7F5B" />Every sign-in and change is recorded.</div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
