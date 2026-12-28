import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, House as HouseIcon, Image, IndianRupee, Maximize, Phone, Search, User, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Btn, Chip, House, IconBox, Tag, photos, useToast } from '@rh/ui';
import type { Tone } from '@rh/ui';
import { Head } from '../App';
import { useStore } from '../store';
import type { Broker, Complaint } from '../store';

const TONE: Record<Broker['status'], Tone> = { Active: 'ok', Limited: 'warn', Waiting: 'grey', Suspended: 'bad' };

export function People() {
  const s = useStore();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [st, setSt] = useState<'All' | Broker['status']>('All');
  const [sel, setSel] = useState('B');
  const [shown, setShown] = useState(false);
  const list = s.brokers.filter((b) => (st === 'All' || b.status === st) && `broker ${b.id} ${b.areas}`.toLowerCase().includes(q.toLowerCase()));
  const b = s.brokers.find((x) => x.id === sel)!;
  const set = (status: Broker['status']) => { s.setBrokers((l) => l.map((x) => (x.id === b.id ? { ...x, status } : x))); s.log(`Set Broker ${b.id} to ${status}`, 'Changed on the People page', 'Broker', TONE[status]); toast(`Broker ${b.id} is ${status.toLowerCase()}`); };
  return (
    <>
      <Head title="People"><Tag tone="grey">{s.brokers.length} brokers shown</Tag></Head>
      <div className="grid main-side">
        <div className="card">
          <div className="row wrap mb"><label className="field g" style={{ minWidth: 220 }}><Search size={19} /><span><input aria-label="Search brokers" placeholder="Search by name or area" value={q} onChange={(e) => setQ(e.target.value)} /></span></label></div>
          <div className="row wrap mb">{(['All', 'Active', 'Limited', 'Waiting', 'Suspended'] as const).map((x) => <Chip key={x} on={st === x} onClick={() => setSt(x)}>{x}</Chip>)}</div>
          <div className="scroll"><table><thead><tr><th>Broker</th><th>Areas</th><th>RERA</th><th className="num">Homes</th><th className="num">Reply</th><th>Status</th></tr></thead><tbody>
            {list.map((x) => <tr key={x.id} className={`pickrow ${x.id === sel ? 'on' : ''}`} onClick={() => { setSel(x.id); setShown(false); }}><td><button className="row" onClick={() => { setSel(x.id); setShown(false); }}><span className="av">{x.id}</span><b>Broker {x.id}</b></button></td><td>{x.areas}</td><td><Tag tone={x.reraTone}>{x.rera}</Tag></td><td className="num">{x.homes}</td><td className="num">{x.reply}</td><td><Tag tone={TONE[x.status]}>{x.status}</Tag></td></tr>)}
          </tbody></table>{!list.length && <p className="mut center">No broker matches. Clear the search or pick another status.</p>}</div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={b.id} className="card person" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.22 }}>
            <div className="cover" /><span className="av xl">{b.id}</span><h2>Broker {b.id}</h2><p className="mut">{b.areas}</p>
            {b.status === 'Limited' && <div className="note"><b>Limited since 26 December</b><p className="sm">3 complaints this week, so no new leads.</p></div>}
            <dl><dt>Phone</dt><dd>{shown ? '97XXX XXX42' : <button className="link row" onClick={() => { setShown(true); s.log(`Opened Broker ${b.id}'s phone number`, 'Reason: opened on the People page', 'Private data', 'bad'); }}><Eye size={17} />Show</button>}</dd><dt>RERA</dt><dd><Tag tone={b.reraTone}>{b.rera}</Tag></dd><dt>Status</dt><dd><Tag tone={TONE[b.status]}>{b.status}</Tag></dd></dl>
            <p className="mut sm">Opening hidden details is written to the audit log.</p>
            <div className="row mt"><Btn small full kind="soft" disabled={b.status === 'Active'} onClick={() => set('Active')}>{b.status === 'Waiting' ? 'Approve' : 'Restore'}</Btn><Btn small full kind="danger" disabled={b.status === 'Suspended'} onClick={() => set('Suspended')}>Suspend</Btn></div>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}

const KIND: Record<Complaint['kind'], LucideIcon> = { sold: HouseIcon, call: Phone, price: IndianRupee, photo: Image, money: Wallet, person: User, size: Maximize };
const DECISIONS = ['Close listing', 'Restore it', 'Warn broker', 'Stop new leads', 'No action'] as const;

export function Complaints() {
  const s = useStore();
  const toast = useToast();
  const [sel, setSel] = useState(1);
  const [dec, setDec] = useState<string>('Close listing');
  const [why, setWhy] = useState('');
  const c = s.complaints.find((x) => x.id === sel) ?? s.complaints[0];
  if (!c) return <><Head title="Complaints" /><div className="card empty"><House proof="fffff" labels={false} /><h2>Every complaint is settled</h2></div></>;
  const steps = c.kind === 'sold'
    ? [['Broker said it was available', '19 December, in the app'], ['“The owner said it sold last week”', 'Visitor 1, 27 December, on site'], ['“Sold, nobody opened the door”', 'Visitor 2, 28 December, on site'], ['Listing hidden automatically', '28 December, 11:20 am'], ['Waiting for the broker to explain', 'Asked at 11:21 am']]
    : [['Complaint received', `About: ${c.sub}`], ['Both sides were told', 'In the app'], ['Waiting for a decision', c.due]];
  const close = () => { s.log(`Settled: ${c.title}`, `${dec}. ${why}`, 'Complaint', 'plum'); s.setComplaints((l) => l.filter((x) => x.id !== c.id)); toast('Complaint closed'); setWhy(''); };
  return (
    <>
      <Head title="Complaints"><Tag tone="grey">{s.complaints.length} open</Tag></Head>
      <div className="grid list-main">
        <div className="card qlist">
          <AnimatePresence initial={false}>{s.complaints.map((x) => <motion.button layout key={x.id} exit={{ opacity: 0, x: -40, height: 0 }} className={x.id === c.id ? 'on' : ''} onClick={() => { setSel(x.id); setWhy(''); }}><IconBox icon={KIND[x.kind]} tone={x.tone === 'grey' ? 'blue' : x.tone} /><span className="g"><b>{x.title}</b><small>{x.sub}</small></span><Tag tone={x.tone}>{x.due}</Tag></motion.button>)}</AnimatePresence>
        </div>
        <motion.div key={c.id} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }}>
          <div className="gallery two"><figure><img src={photos.e} alt="Outside of the building" /><figcaption><b>{c.title}</b>{c.sub}</figcaption></figure><div className="nightbox"><House proof={c.kind === 'sold' ? 'bffff' : 'ffffn'} labels={false} /></div></div>
          <div className="grid half">
            <div className="card"><h4 className="mb">What happened</h4><ol className="timeline">{steps.map(([a, d], i) => <motion.li key={a} className={i === steps.length - 1 ? 'open' : ''} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.09 }}><b>{a}</b><p className="mut sm">{d}</p></motion.li>)}</ol></div>
            <div className="card stack"><h4>Your decision</h4><div className="row wrap">{DECISIONS.map((d) => <Chip key={d} on={dec === d} onClick={() => setDec(d)}>{d}</Chip>)}</div>
              <label className="field"><span><small>Reason. Everyone involved will see it.</small><textarea rows={4} value={why} onChange={(e) => setWhy(e.target.value)} /></span></label>
              <Btn full disabled={why.trim().length < 5} onClick={close}>Close complaint</Btn></div>
          </div>
        </motion.div>
      </div>
    </>
  );
}
