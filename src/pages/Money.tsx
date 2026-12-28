import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AudioLines, Briefcase, Check, Download, IndianRupee, MessageCircle, ShieldCheck, TrendingUp } from 'lucide-react';
import { Btn, Count, IconBox, Ring, Rise, Tag, rupees, useToast } from '@rh/ui';
import type { Tone } from '@rh/ui';
import { Head } from '../App';
import { useStore } from '../store';
import type { Payment } from '../store';
import { Kpi } from './Overview';

const PT: Record<Payment['status'], Tone> = { Paid: 'ok', 'Refund asked': 'warn', Failed: 'bad', Refunded: 'grey' };

export function Payments() {
  const s = useStore();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const r = s.payments.find((p) => p.status === 'Refund asked');
  const amount = r ? Math.round((r.amount * 28) / 30) : 0;
  const end = (status: Payment['status'], text: string) => {
    if (!r) return;
    setBusy(true);
    setTimeout(() => { setBusy(false); s.setPayments((l) => l.map((p) => (p.id === r.id ? { ...p, status } : p))); s.log(text, `${r.by}, ${r.id}`, 'Money', 'warn'); toast(text); }, 800);
  };
  return (
    <>
      <Head title="Payments"><Tag tone="grey">December 2026</Tag><Btn small kind="soft" icon={Download} onClick={() => toast('Export sent for approval')}>Export</Btn></Head>
      <div className="grid pay4">
        <Rise className="card blue"><span>Collected this month</span><div className="big">₹<Count to={214900} /></div><div className="split" aria-hidden><i style={{ flex: 77 }} /><i style={{ flex: 23 }} /></div><p className="sm">Before GST and refunds. Sample figures.</p></Rise>
        <Kpi i={1} icon={Briefcase} tone="blue" pre="₹" to={164945} label="Broker plans" sub="55 payments" /><Kpi i={2} icon={TrendingUp} tone="warn" pre="₹" to={49955} label="Listing boosts" sub="97 payments" /><Kpi i={3} icon={Check} tone="ok" pre="₹" to={0} label="Unmatched" sub="Checked today, 6 am" />
      </div>
      <div className="grid main-side">
        <Rise i={3} className="card"><h4>Recent payments</h4><div className="scroll"><table><thead><tr><th>Invoice</th><th>Paid by</th><th>For</th><th className="num">Amount</th><th>Gateway</th><th>Status</th></tr></thead><tbody>
          {s.payments.map((p) => <tr key={p.id}><td>{p.id}</td><td><b>{p.by}</b></td><td>{p.what}</td><td className="num"><b>{rupees(p.amount)}</b></td><td>{p.gateway}</td><td><Tag tone={PT[p.status]}>{p.status}</Tag></td></tr>)}</tbody></table></div></Rise>
        <AnimatePresence mode="wait">
          {r ? <motion.div key="r" className="card stack" exit={{ opacity: 0, scale: 0.95 }}><div className="row"><span className="av">E</span><div><h4>Refund request</h4><p className="mut sm">{r.by}, {r.id}</p></div></div><div className="big">{rupees(amount)}</div><p className="mut">28 of 30 days unused, from {rupees(r.amount)}</p><div className="meter"><i style={{ width: '93%' }} /></div><div className="mistbox"><b>Reason given</b><p>Account was suspended two days after payment.</p></div>
            <Btn full busy={busy} onClick={() => end('Refunded', `Refunded ${rupees(amount)}`)}>Refund {rupees(amount)}</Btn><Btn full kind="danger" disabled={busy} onClick={() => end('Paid', 'Declined a refund')}>Decline</Btn><p className="mut sm center">In the live product a second person must approve.</p></motion.div>
            : <motion.div key="d" className="card stack center" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}><IconBox icon={Check} tone="ok" /><h4>No refunds waiting</h4></motion.div>}
        </AnimatePresence>
      </div>
    </>
  );
}

const FIXES = [['95 tak', '₹95,000', '₹95 lakh'], ['Do kamre ka flat', '2 BHK', '2 rooms, any type'], ['Highway ke paas nahi', 'Near highway', 'Away from highway'], ['Ground ya first floor', 'Ground floor', 'Ground or 1st'], ['Office se 30 minute', 'Within 30 km', 'Within 30 minutes']];
const WAYS: [string, number, string][] = [['WhatsApp reply', 48, '#3152F5'], ['Tap in the app', 16, '#7E95FF'], ['Automated call', 7, '#FFB547'], ['No answer', 29, '#D5DCF0']];

export function AiMonitor() {
  const s = useStore();
  const toast = useToast();
  const [added, setAdded] = useState<string[]>([]);
  return (
    <>
      <Head title="AI monitor"><Tag tone={s.aiOn ? 'ok' : 'bad'}>{s.aiOn ? 'AI is on' : 'AI is off'}</Tag><Btn small kind={s.aiOn ? 'danger' : 'primary'} onClick={() => { s.setAiOn(!s.aiOn); s.log(s.aiOn ? 'Switched AI off' : 'Switched AI on', 'Changed on the AI monitor', 'Setting', 'plum'); toast(s.aiOn ? 'AI is off. Filters still work.' : 'AI is on'); }}>{s.aiOn ? 'Switch AI off' : 'Switch AI on'}</Btn></Head>
      <div className="grid k4"><Kpi i={0} icon={AudioLines} tone="ok" to={92} unit="%" label="Brief fields read right" sub="Target 90%" ok /><Kpi i={1} icon={ShieldCheck} tone="ok" to={0} label="Invented facts" sub="In 200 test requests" ok /><Kpi i={2} icon={MessageCircle} tone="blue" to={71} unit="%" label="Availability checks answered" sub="3,110 sent" /><Kpi i={3} icon={IndianRupee} tone="blue" pre="₹" to={1.8} label="AI cost per active user" sub="This week" /></div>
      <div className="grid main-side">
        <Rise i={2} className="card"><h4>Answers people corrected</h4><div className="scroll"><table><thead><tr><th>They said</th><th>AI understood</th><th>Corrected to</th><th /></tr></thead><tbody>
          {FIXES.map(([a, b, c]) => <tr key={a}><td><b>“{a}”</b></td><td className="mut"><s>{b}</s></td><td><Tag>{c}</Tag></td><td>{added.includes(a) ? <Tag tone="grey">Added</Tag> : <Btn small kind="soft" onClick={() => setAdded([...added, a])}>Add to tests</Btn>}</td></tr>)}</tbody></table></div>
          <div className="mistbox row mt"><IconBox icon={ShieldCheck} tone="ok" /><span><b>If AI is off,</b> filters, map, enquiries and visits keep working.</span></div></Rise>
        <div className="stack"><Rise i={3} className="card"><h4 className="mb">How people answered checks</h4><div className="stackbar" aria-hidden>{WAYS.map(([l, n, c], i) => <motion.i key={l} style={{ background: c }} initial={{ flexGrow: 0 }} animate={{ flexGrow: n }} transition={{ delay: i * 0.1, duration: 0.7 }} />)}</div>{WAYS.map(([l, n, c]) => <div key={l} className="row legend"><i style={{ background: c }} /><span className="g">{l}</span><b>{n}%</b></div>)}</Rise>
          <Rise i={4} className="card"><h4 className="mb">Right by language</h4><div className="row sb">{([['English', 95], ['Hindi', 90], ['Mixed', 90]] as const).map(([l, n]) => <div key={l} className="center"><Ring value={n / 100} label={`${n}%`} /><b>{l}</b></div>)}</div></Rise></div>
      </div>
    </>
  );
}
