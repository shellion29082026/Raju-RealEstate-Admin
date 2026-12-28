import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FileCheck, Image, IndianRupee, MapPin, Sparkles, User } from 'lucide-react';
import { Btn, House, Ring, Rise, Tag, photos, useToast } from '@rh/ui';
import type { Tone } from '@rh/ui';
import { Head } from '../App';
import { useStore } from '../store';

const CHECKS = [
  { icon: User, t: 'Identity', d: 'Name on ID matches the account', tag: 'Matches', tone: 'ok' },
  { icon: FileCheck, t: 'Right to sell', d: 'Name matches. Registration date is hard to read.', tag: 'Needs a person', tone: 'warn' },
  { icon: Image, t: 'Photos', d: 'No copies found on this platform', tag: 'Clear', tone: 'ok' },
  { icon: MapPin, t: 'Location', d: 'Photo was taken 40 m from the map pin', tag: 'Matches', tone: 'ok' },
  { icon: IndianRupee, t: 'Price', d: 'Within the asking range of 11 similar homes', tag: 'Normal', tone: 'ok' },
] as const;

export function Verification() {
  const s = useStore();
  const toast = useToast();
  const [sel, setSel] = useState<number | null>(s.queue[1]?.id ?? s.queue[0]?.id ?? null);
  const [res, setRes] = useState<Record<string, boolean>>({});
  const [why, setWhy] = useState('');
  const q = s.queue.find((x) => x.id === sel) ?? s.queue[0];
  const pick = (id: number) => { setSel(id); setRes({}); setWhy(''); };
  const finish = (verb: string, tone: Tone) => {
    s.log(`${verb} a ${q.title}`, why ? `Reason: ${why}` : 'Reason: all five checks passed', 'Listing', tone);
    s.setQueue((l) => l.filter((x) => x.id !== q.id));
    toast(`${verb}: ${q.title}`);
    setRes({}); setWhy(''); setSel(null);
  };
  const passed = CHECKS.every((c) => res[c.t] === true);
  if (!q) return <><Head title="Verification" /><div className="card empty"><House proof="fffff" labels={false} /><h2>Nothing is waiting</h2><p className="mut">New homes appear here as owners and brokers post them.</p></div></>;
  return (
    <>
      <Head title="Verification"><Tag tone="grey">{s.queue.length} waiting, oldest first</Tag></Head>
      <div className="grid list-main">
        <div className="card qlist">
          <AnimatePresence initial={false}>
            {s.queue.map((x) => (
              <motion.button layout key={x.id} exit={{ opacity: 0, x: -40, height: 0 }} className={x.id === q.id ? 'on' : ''} onClick={() => pick(x.id)}>
                <img src={photos[x.photo]} alt="" /><span className="g"><b>{x.title}</b><small>{x.by}</small></span><small>{x.wait}</small>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
        <motion.div key={q.id} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
          <div className="gallery">
            <figure><img src={photos[q.photo]} alt="Outside of the building" /><figcaption><b>{q.price}</b>{q.title}, by {q.by === 'Owner' ? 'the owner' : 'a broker'}</figcaption></figure>
            <img src={photos.living} alt="Living room" /><img src={photos.kitchen} alt="Kitchen" />
            <div className="nightbox"><House proof="nfffn" labels={false} /></div>
          </div>
          <div className="card checks">
            {CHECKS.map((c) => (
              <div key={c.t} className="line">
                <span className={`iconbox ${res[c.t] === false ? 'bad' : c.tone}`}><c.icon size={21} /></span>
                <span className="g"><b>{c.t}</b><p className="mut sm">{c.d}</p></span><Tag tone={c.tone}>{c.tag}</Tag>
                <span className="row"><Btn small kind={res[c.t] === true ? 'primary' : 'soft'} aria-pressed={res[c.t] === true} onClick={() => setRes({ ...res, [c.t]: true })}>Pass</Btn>
                  <Btn small kind="danger" className={res[c.t] === false ? 'sel' : ''} aria-pressed={res[c.t] === false} onClick={() => setRes({ ...res, [c.t]: false })}>Fail</Btn></span>
              </div>
            ))}
          </div>
          <label className="field mt"><span><small>Reason. Needed to reject or ask for changes.</small><input value={why} onChange={(e) => setWhy(e.target.value)} placeholder="The person who posted will read this" /></span></label>
          <div className="row wrap mt actions"><span className="g mut sm row"><Sparkles size={17} color="#A86500" />AI compares. A person decides, and the reason is logged.</span>
            <Btn kind="danger" disabled={why.trim().length < 4} onClick={() => finish('Rejected', 'bad')}>Reject</Btn>
            <Btn kind="soft" disabled={why.trim().length < 4} onClick={() => finish('Sent back', 'warn')}>Ask for changes</Btn>
            <Btn disabled={!passed} title={passed ? '' : 'Pass all five checks first'} onClick={() => finish('Published', 'ok')}>Publish home</Btn></div>
        </motion.div>
      </div>
    </>
  );
}

export function Flags() {
  const s = useStore();
  const toast = useToast();
  const done = (what: string) => { s.log(`${what} for a 2 BHK in Baner`, '6 of 8 photos match', 'Listing'); s.setFlags((n) => Math.max(0, n - 1)); toast(what); };
  const cols = [
    { who: 'Broker A', when: '14 December', price: '₹94 lakh', diff: false, auth: true, last: '9 days ago' },
    { who: 'Broker B', when: '26 December', price: '₹97 lakh', diff: true, auth: false, last: '2 days ago' },
  ];
  if (!s.flags) return <><Head title="Flags" /><div className="card empty"><House proof="fffff" labels={false} /><h2>No duplicates left</h2></div></>;
  return (
    <>
      <Head title="Flags"><Tag tone="grey">{s.flags} possible duplicates</Tag></Head>
      <Rise className="note row" style={{ gap: 18, marginBottom: 18 }}><Ring value={0.75} label="6 of 8" size={76} color="#E08B00" track="#FFE0AE" /><div><h4>These look like the same home</h4>6 of 8 photos match. The building, floor and carpet area are the same.</div></Rise>
      <AnimatePresence mode="wait">
        <motion.div key={s.flags} className="grid flags" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}>
          {cols.map((c) => (
            <div key={c.who} className={`card tight ${c.auth ? 'lead' : ''}`}><img className="ph" src={photos.c} alt="Outside of the building" />
              <div className="row sb"><h4>{c.who}</h4><span className="mut sm">{c.when}</span></div>
              <dl><dt>Price</dt><dd><b>{c.price}</b> {c.diff && <Tag tone="warn">Differs</Tag>}</dd><dt>Floor</dt><dd>2nd of 4</dd><dt>Carpet</dt><dd>760 sq ft</dd><dt>Owner's authorisation</dt><dd><Tag tone={c.auth ? 'ok' : 'bad'}>{c.auth ? 'Reviewed' : 'Missing'}</Tag></dd><dt>Last confirmed</dt><dd>{c.last}</dd></dl></div>
          ))}
          <div className="card stack"><h4>If you merge them</h4><p>Buyers see one page with both brokers. Broker A comes first, because the owner authorised them.</p>
            <Btn full onClick={() => done('Merged two listings')}>Merge into one page</Btn><Btn full kind="soft" onClick={() => done('Kept both listings')}>Keep both</Btn><Btn full kind="danger" onClick={() => done("Paused Broker B's listing")}>Pause Broker B</Btn></div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
