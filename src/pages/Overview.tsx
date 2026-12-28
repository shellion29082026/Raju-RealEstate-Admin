import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ChevronRight, Clock, Download, Eye, House, KeyRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Btn, Count, IconBox, Ring, Rise, Tag, useToast } from '@rh/ui';
import type { Tone } from '@rh/ui';
import { Head } from '../App';
import { useStore } from '../store';

export const Kpi = ({ i, icon, tone, to, unit = '', pre = '', label, sub, ok }: { i: number; icon: LucideIcon; tone: Tone; to: number; unit?: string; pre?: string; label: string; sub: string; ok?: boolean }) => (
  <Rise i={i} className="card kpi">
    <div className="row sb"><IconBox icon={icon} tone={tone} />{ok !== undefined && <Tag tone={ok ? 'ok' : 'warn'}>{ok ? 'On target' : 'Below target'}</Tag>}</div>
    <div className="big">{pre}<Count to={to} format={(n) => (to % 1 ? n.toFixed(2) : Math.round(n).toLocaleString('en-IN'))} />{unit}</div>
    <b>{label}</b><p className="mut sm">{sub}</p>
  </Rise>
);

function AreaChart({ v, target }: { v: number[]; target: number }) {
  const W = 700, H = 230, X = (i: number) => 44 + (i * (W - 64)) / (v.length - 1), Y = (n: number) => H - 30 - ((n - 40) * (H - 48)) / 60;
  const p = v.map((n, i) => [X(i), Y(n)]);
  const d = `M${p[0]}` + p.slice(1).map(([x, y], i) => { const m = (p[i][0] + x) / 2; return `C${m} ${p[i][1]} ${m} ${y} ${x} ${y}`; }).join('');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={`Rose from ${v[0]}% to ${v[v.length - 1]}% in ${v.length} weeks. Target ${target}%.`}>
      <defs><linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#3152F5" stopOpacity=".32" /><stop offset="1" stopColor="#3152F5" stopOpacity="0" /></linearGradient></defs>
      {[40, 60, 80, 100].map((n) => <g key={n}><path d={`M44 ${Y(n)}H${W - 20}`} stroke={n === target ? '#FFB547' : '#E4E9F6'} strokeWidth={n === target ? 2 : 1} strokeDasharray={n === target ? '6 5' : undefined} /><text x="0" y={Y(n) + 4}>{n}%</text></g>)}
      <motion.path d={`${d}V${H - 30}H44Z`} fill="url(#ar)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.6 }} />
      <motion.path d={d} fill="none" stroke="#3152F5" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: 'easeInOut' }} />
      {p.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="16" fill="transparent"><title>{`Week ${i + 1}: ${v[i]}%`}</title></circle>{i === p.length - 1 && <motion.circle cx={x} cy={y} r="7" fill="#3152F5" stroke="#fff" strokeWidth="3" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1 }} />}<text x={x} y={H - 6} textAnchor="middle">W{i + 1}</text></g>)}
    </svg>
  );
}

export const HBars = ({ rows, max }: { rows: [string, number, string?][]; max: number }) => (
  <div className="hbars">{rows.map(([l, n, c], i) => (
    <div key={l}><span className="mut">{l}</span><div><motion.i style={{ background: c ?? '#3152F5' }} initial={{ width: 0 }} whileInView={{ width: `${(n / max) * 100}%` }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }} /></div><b>{n.toLocaleString('en-IN')}</b></div>
  ))}</div>
);
export const Meter = ({ v, color }: { v: number; color?: string }) => (
  <div className="meter"><motion.i style={{ background: color }} initial={{ width: 0 }} whileInView={{ width: `${v}%` }} viewport={{ once: true }} transition={{ duration: 0.8 }} /></div>
);

export function Overview() {
  const s = useStore();
  const refunds = s.payments.filter((p) => p.status === 'Refund asked').length;
  const todo: [number, string, string, string][] = [
    [s.queue.length, 'listings to verify', 'Oldest first', '/verification'], [s.flags, 'possible duplicates', 'Compare and merge', '/flags'],
    [s.complaints.length, 'open complaints', `${s.complaints.filter((c) => c.tone === 'bad').length} past their deadline`, '/complaints'], [refunds, refunds === 1 ? 'refund request' : 'refund requests', 'Needs a second person', '/payments'],
  ];
  return (
    <>
      <Head title="Overview"><Tag tone="grey">Last 7 days</Tag></Head>
      <div className="grid k4">
        <Kpi i={0} icon={House} tone="warn" to={76} unit="%" label="Homes confirmed in 7 days" sub="Target 80%" ok={false} />
        <Kpi i={1} icon={KeyRound} tone="warn" to={94} unit="%" label="Home was available on visit" sub="Target 95%" ok={false} />
        <Kpi i={2} icon={Eye} tone="ok" to={8} unit="%" label="Visits with a wrong detail" sub="Target under 10%" ok />
        <Kpi i={3} icon={Clock} tone="ok" to={24} unit=" min" label="Usual first reply" sub="Target under 30 min" ok />
      </div>
      <div className="grid main-side">
        <Rise i={2} className="card"><div className="row sb wrap"><h4>Live homes confirmed in the last 7 days</h4><span className="mut sm">Dashed line: 80% target</span></div><AreaChart v={[52, 58, 61, 67, 70, 73, 74, 76]} target={80} /></Rise>
        <Rise i={3} className="card night"><h4>Needs a decision</h4>
          {todo.map(([n, t, d, to]) => <Link key={t} to={to} className="todo"><span><Count to={n} /></span><div className="g"><b>{t}</b><p>{d}</p></div><ChevronRight size={18} /></Link>)}
        </Rise>
      </div>
      <div className="grid main-side">
        <Rise i={4} className="card"><h4 className="mb">Enquiry to closure</h4><HBars max={1240} rows={[['Enquiries', 1240], ['Accepted', 980, '#5E7BFF'], ['Visits planned', 236, '#7E95FF'], ['Visits done', 189, '#93A6FF'], ['Closed', 14, '#FFB547']]} /></Rise>
        <Rise i={5} className="card"><h4 className="mb">Areas short of homes</h4>
          {([['Balewadi', 21, 64], ['Aundh', 19, 48], ['Baner', 46, 71]] as const).map(([a, h, b]) => <div key={a} className="mb"><div className="row sb"><b>{a}</b><span className="mut sm">{h} homes for {b} briefs</span></div><Meter v={(h / b) * 100} /></div>)}
        </Rise>
      </div>
    </>
  );
}

export function Reports() {
  const toast = useToast();
  return (
    <>
      <Head title="Reports"><Tag tone="grey">December 2026</Tag><Btn small kind="soft" icon={Download} onClick={() => toast('Export sent for approval')}>Export</Btn></Head>
      <div className="grid half">
        <Rise className="card"><h4 className="mb">What people ask for, by budget</h4><HBars max={84} rows={[['Under ₹60 lakh', 28, '#93A6FF'], ['₹60 to 80 lakh', 52, '#5E7BFF'], ['₹80 to 95 lakh', 84], ['₹95 to 120 lakh', 47, '#5E7BFF'], ['Above ₹1.2 crore', 19, '#93A6FF']]} /></Rise>
        <Rise i={1} className="card"><h4 className="mb">Supply against demand</h4>
          <div className="scroll"><table><thead><tr><th>Area</th><th className="num">Briefs</th><th className="num">Homes</th><th className="num">Homes for each brief</th><th /></tr></thead><tbody>
            {([['Balewadi', 64, 21], ['Aundh', 48, 19], ['Baner', 71, 46]] as const).map(([a, b, h]) => <tr key={a}><td><b>{a}</b></td><td className="num">{b}</td><td className="num">{h}</td><td className="num">{(h / b).toFixed(2)}</td><td><Tag tone={h / b < 0.4 ? 'bad' : 'warn'}>{h / b < 0.4 ? 'Short' : 'Low'}</Tag></td></tr>)}
          </tbody></table></div></Rise>
      </div>
      <div className="grid k3">
        <Rise i={2} className="card"><h4 className="mb">How old are live homes?</h4><HBars max={76} rows={[['0 to 7 days', 76, '#0B7F5B'], ['8 to 14', 17, '#FFB547'], ['15 to 21', 7, '#CF3428']]} /><p className="mut sm">Share of live homes, %</p></Rise>
        <Rise i={3} className="card"><h4 className="mb">Where buyers come from</h4>{([['Search engines', 44], ['App stores', 23], ['Shared homes', 21], ['Ads', 12]] as const).map(([l, n]) => <div key={l} className="mb"><div className="row sb"><span>{l}</span><b>{n}%</b></div><Meter v={n} /></div>)}</Rise>
        <Rise i={4} className="card"><h4 className="mb">Broker plan renewals</h4><div className="row" style={{ gap: 18 }}><Ring value={0.54} label="54%" size={112} /><p><b>26 of 48</b> brokers renewed after their first month.<br /><Tag>Target 50%</Tag></p></div></Rise>
      </div>
    </>
  );
}
