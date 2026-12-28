import { useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, Calendar, Check, FileText, Image, IndianRupee, Lock, MapPin, Plus, Search, ShieldCheck, Sparkles, TrendingUp, TriangleAlert } from 'lucide-react';
import { Btn, Chip, Field, IconBox, MapArt, Rise, Seg, Switch, Tag, photos, useToast } from '@rh/ui';
import { Head } from '../App';
import { useStore } from '../store';

const TABS = [['areas', 'Areas'], ['plans', 'Plans and fees'], ['content', 'Content'], ['staff', 'Staff'], ['audit', 'Audit log']] as const;

export function SettingsPage() {
  const { tab = 'areas' } = useParams();
  return (
    <>
      <Head title="Settings"><nav className="tabs" aria-label="Settings">{TABS.map(([k, l]) => <NavLink key={k} to={`/settings/${k}`} className={tab === k ? 'on' : ''}>{tab === k && <motion.i layoutId="stab" transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }} />}<span>{l}</span></NavLink>)}</nav></Head>
      <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
        {tab === 'plans' ? <Plans /> : tab === 'content' ? <Content /> : tab === 'staff' ? <Staff /> : tab === 'audit' ? <AuditLog /> : <Areas />}
      </motion.div>
    </>
  );
}

function Areas() {
  const s = useStore();
  const toast = useToast();
  const [rows, setRows] = useState([['Baner', 46, 71, true], ['Balewadi', 21, 64, true], ['Aundh', 19, 48, true], ['Wakad', 7, 39, false], ['Hinjawadi', 4, 58, false]] as [string, number, number, boolean][]);
  const [sel, setSel] = useState('Baner');
  const [name, setName] = useState('');
  const [am, setAm] = useState(['Parking', 'Lift', 'Balcony', 'Power backup', 'Step-free entry', 'Garden', 'Pets allowed']);
  const [newAm, setNewAm] = useState('');
  return (
    <div className="grid main-side">
      <div className="stack">
        <div className="card"><h4>Areas in Pune</h4><div className="scroll"><table><thead><tr><th>Area</th><th className="num">Homes</th><th className="num">Briefs</th><th>Shown to buyers</th></tr></thead><tbody>
          {rows.map(([a, h, b, on]) => <tr key={a} className={`pickrow ${a === sel ? 'on' : ''}`} onClick={() => setSel(a)}><td><button onClick={() => setSel(a)}><b>{a}</b></button></td><td className="num">{h}</td><td className="num">{b}</td><td><Switch label={`Show ${a} to buyers`} on={on} onChange={(v) => { setRows(rows.map((r) => (r[0] === a ? [r[0], r[1], r[2], v] : r))); s.log(`${v ? 'Opened' : 'Hid'} ${a}`, 'Changed in Settings', 'Setting', 'plum'); toast(`${a} is ${v ? 'live' : 'hidden'}`); }} /></td></tr>)}</tbody></table></div>
          <form className="row mt" onSubmit={(e) => { e.preventDefault(); const n = name.trim(); if (!n || rows.some((r) => r[0].toLowerCase() === n.toLowerCase())) return; setRows([...rows, [n, 0, 0, false]]); setName(''); setSel(n); }}><label className="field g"><span><input aria-label="New area" placeholder="Name of a new area" value={name} onChange={(e) => setName(e.target.value)} /></span></label><Btn small type="submit" icon={Plus} disabled={!name.trim()}>Add area</Btn></form></div>
        <div className="card"><h4 className="mb">Amenities buyers can filter by</h4><div className="row wrap">{am.map((a) => <Chip key={a} onClick={() => setAm(am.filter((x) => x !== a))} aria-label={`Remove ${a}`}>{a} ×</Chip>)}</div>
          <form className="row mt" onSubmit={(e) => { e.preventDefault(); const n = newAm.trim(); if (n && !am.includes(n)) setAm([...am, n]); setNewAm(''); }}><label className="field g"><span><input aria-label="New amenity" placeholder="Add an amenity" value={newAm} onChange={(e) => setNewAm(e.target.value)} /></span></label><Btn small kind="soft" type="submit" disabled={!newAm.trim()}>Add</Btn></form></div>
      </div>
      <div className="stack"><div className="mapbox"><MapArt /><motion.span key={sel} className="maplabel" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.4 }}>{sel}</motion.span></div>
        <div className="note row"><IconBox icon={TrendingUp} tone="warn" /><span><b>Hinjawadi: 58 briefs, 4 homes</b><p>Sign up owners there before you show it to buyers.</p></span></div></div>
    </div>
  );
}

function Plans() {
  const s = useStore();
  const toast = useToast();
  const [p, setP] = useState([{ n: 'Starter', price: 0, on: true, r: [['Live homes', 3], ['Offers a month', 5], ['Brokers on it', 31]] }, { n: 'Broker', price: 2999, on: true, r: [['Live homes', 25], ['Offers a month', 60], ['Brokers on it', 55]] }, { n: 'Listing boost', price: 515, on: true, r: [['Days', 15], ['Per area at once', 6], ['Sold this month', 97]] }]);
  const [edit, setEdit] = useState<{ n: string; from: number; v: string } | null>(null);
  const [wait, setWait] = useState<{ n: string; from: number; to: number } | null>({ n: 'Broker', from: 2999, to: 3499 });
  const f = (n: number) => '₹' + n.toLocaleString('en-IN');
  return (
    <>
      <div className="grid k3">{p.map((x, i) => <Rise key={x.n} i={i} className="card"><div className="row sb"><h4>{x.n}</h4><Switch label={`Offer ${x.n}`} on={x.on} onChange={(on) => setP(p.map((y) => (y === x ? { ...y, on } : y)))} /></div><div className="big">{f(x.price)}</div><dl>{x.r.map(([a, b]) => <div key={a} style={{ display: 'contents' }}><dt>{a}</dt><dd><b>{b}</b></dd></div>)}</dl><Btn small full kind="soft" className="mt" onClick={() => setEdit({ n: x.n, from: x.price, v: String(x.price) })}>Change price</Btn></Rise>)}</div>
      <AnimatePresence>{edit && <motion.form className="card mt row wrap" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} onSubmit={(e) => { e.preventDefault(); setWait({ n: edit.n, from: edit.from, to: Number(edit.v) }); setEdit(null); }}><Field label={`New price for ${edit.n}`} type="number" min="0" required value={edit.v} onChange={(e) => setEdit({ ...edit, v: e.target.value })} /><Btn type="submit" disabled={edit.v === '' || Number(edit.v) === edit.from}>Prepare change</Btn><Btn kind="soft" onClick={() => setEdit(null)}>Cancel</Btn></motion.form>}</AnimatePresence>
      <div className="grid half">
        <div className="card"><h4>Tax and refunds</h4>{([[IndianRupee, 'GST', 'Added on the bill', '18%'], [Calendar, 'Refund window', 'Unused days, by the day', '30 days'], [ShieldCheck, 'Second approval', 'For refunds above', '₹1,000']] as const).map(([I, a, b, c]) => <div key={a} className="line"><IconBox icon={I} /><span className="g"><b>{a}</b><p className="mut sm">{b}</p></span><b className="pillv">{c}</b></div>)}</div>
        <div className="card night stack">{wait ? <><h4>{wait.n}: {f(wait.from)} to {f(wait.to)}</h4><p>This change is waiting. People keep today's price until they renew, and get a message 15 days before.</p><div className="glassbox row"><Calendar size={19} color="#FFB547" /><b>Starts 1 February 2027</b></div><div className="row"><Btn full kind="glass" onClick={() => setWait(null)}>Cancel change</Btn><Btn full kind="white" onClick={() => { s.log(`Asked to change ${wait.n} price`, `${f(wait.from)} to ${f(wait.to)}`, 'Money', 'warn'); toast('Sent for a second approval'); setWait(null); }}>Ask for approval</Btn></div></> : <><h4>No price change is waiting</h4><p>Choose a plan and tap Change price.</p></>}</div>
      </div>
      <p className="mut sm mt">Sample prices.</p>
    </>
  );
}

function Content() {
  const toast = useToast();
  const [lang, setLang] = useState<'English' | 'हिन्दी'>('English');
  const [t, setT] = useState({ English: { h: 'What does home look like to you?', q: '2 BHK near my office' }, 'हिन्दी': { h: '', q: '' } });
  const [pic, setPic] = useState<'d' | 'a' | 'e'>('d');
  const c = t[lang];
  const ready = !!(t.English.h && t['हिन्दी'].h && t['हिन्दी'].q);
  const pages = [[Image, 'Home banner', 'App and website', 'Draft'], [MapPin, 'Living in Baner', 'Area page', 'Live'], [ShieldCheck, 'How the Proof Score works', 'Help', 'Live'], [IndianRupee, 'Refund policy', 'Legal', 'Live'], [Lock, 'Privacy notice', 'Legal', 'Live'], [Bell, 'Visit reminder', 'Message', 'Live']] as const;
  return (
    <div className="grid content3">
      <div className="card qlist"><h4 className="mb">Pages</h4>{pages.map(([I, a, b, st], i) => <button key={a} className={i === 0 ? 'on' : ''} onClick={() => i && toast('This page opens in the same editor')}><IconBox icon={I} /><span className="g"><b>{a}</b><small>{b}</small></span><Tag tone={st === 'Draft' ? 'warn' : 'ok'}>{st}</Tag></button>)}</div>
      <div className="card stack"><div className="row sb wrap"><h4>Home banner</h4><Seg id="lang" label="Language" items={['English', 'हिन्दी'] as const} value={lang} onChange={setLang} /></div>
        <Field label="Heading" value={c.h} placeholder={lang === 'English' ? '' : 'आपको कैसा घर चाहिए?'} onChange={(e) => setT({ ...t, [lang]: { ...c, h: e.target.value } })} /><Field label="Search hint" value={c.q} placeholder={lang === 'English' ? '' : 'ऑफिस के पास 2 BHK'} onChange={(e) => setT({ ...t, [lang]: { ...c, q: e.target.value } })} />
        <div className="row">{(['d', 'a', 'e'] as const).map((k) => <button key={k} aria-label={`Picture ${k.toUpperCase()}`} aria-pressed={pic === k} className={`thumb ${pic === k ? 'on' : ''}`} onClick={() => setPic(k)}><img src={photos[k]} alt="" /></button>)}</div>
        {!ready && <div className="note row"><TriangleAlert size={20} color="#A86500" /><span><b>Hindi is missing.</b> Add it before you publish.</span></div>}
        <div className="row"><Btn full kind="soft" onClick={() => toast('Draft saved')}>Save draft</Btn><Btn full disabled={!ready} onClick={() => toast('Published')}>Publish</Btn></div></div>
      <div className="mini" aria-label="Preview"><AnimatePresence mode="popLayout"><motion.img key={pic} src={photos[pic]} alt="" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} /></AnimatePresence><div><h2>{c.h || 'Heading'}</h2><span><Sparkles size={17} color="#E08B00" />{c.q || 'Search hint'}</span></div></div>
    </div>
  );
}

const ROLES = ['Verifier', 'Operations', 'Finance', 'Super admin'];
const PERMS: [string, string][] = [['Review listings and papers', 'yyny'], ['Pause a listing', 'yyny'], ['Reassign leads', 'nyny'], ['See phone numbers', 'aaay'], ['Suspend a broker', 'nany'], ['Give a refund', 'nnay'], ['Change prices', 'nnaa'], ['Export data', 'naaa'], ['Switch AI off', 'nyny']];

function Staff() {
  const s = useStore();
  const toast = useToast();
  const [perm, setPerm] = useState(PERMS);
  const [ask, setAsk] = useState(['Finance wants to export December payments', 'Operations wants to suspend Broker E']);
  const next = (r: number, c: number) => {
    const order = 'nay';
    const v = order[(order.indexOf(perm[r][1][c]) + 1) % 3];
    setPerm(perm.map(([l, p], i) => (i === r ? [l, p.slice(0, c) + v + p.slice(c + 1)] : [l, p])));
    s.log(`Changed “${perm[r][0]}” for ${ROLES[c]}`, `Now: ${v === 'y' ? 'yes' : v === 'a' ? 'with approval' : 'no'}`, 'Setting', 'plum');
  };
  return (
    <div className="grid main-side">
      <div className="card"><h4>What each role can do</h4><p className="mut sm mb">Click a cell to change it: no, with approval, yes.</p><div className="scroll"><table className="perm"><thead><tr><th />{ROLES.map((r) => <th key={r}>{r}</th>)}</tr></thead><tbody>
        {perm.map(([l, p], r) => <tr key={l}><td><b>{l}</b></td>{[...p].map((v, c) => <td key={c}><button disabled={c === 3 && v === 'y'} aria-label={`${l}, ${ROLES[c]}: ${v === 'y' ? 'yes' : v === 'a' ? 'with approval' : 'no'}`} onClick={() => next(r, c)}>{v === 'y' ? <Check size={20} strokeWidth={3} color="#0B7F5B" /> : v === 'a' ? <Tag tone="warn">With approval</Tag> : <span className="mut">No</span>}</button></td>)}</tr>)}</tbody></table></div></div>
      <div className="stack"><div className="card"><h4>People, 11</h4>{[['SA', 'Super admin', '2 people', true], ['OM', 'Operations', '3 people', true], ['VE', 'Verifier', '4 people', true], ['FM', 'Finance', '2 people', false]].map(([a, b, c, ok]) => <div key={String(a)} className="line"><span className="av">{a}</span><span className="g"><b>{b}</b><p className="mut sm">{c}</p></span><Tag tone={ok ? 'ok' : 'bad'}>{ok ? 'Two-step on' : '1 not set up'}</Tag></div>)}</div>
        <div className="card night stack"><h4>{ask.length ? `${ask.length} waiting for approval` : 'No approvals waiting'}</h4><AnimatePresence>{ask.map((a) => <motion.div layout key={a} exit={{ opacity: 0, x: 40 }} className="glassbox"><p>{a}</p><div className="row mt"><Btn small full kind="glass" onClick={() => { setAsk(ask.filter((x) => x !== a)); toast('Declined'); }}>Decline</Btn><Btn small full kind="white" onClick={() => { setAsk(ask.filter((x) => x !== a)); s.log(`Approved: ${a}`, 'Second approval', 'Approval', 'ok'); toast('Approved'); }}>Approve</Btn></div></motion.div>)}</AnimatePresence></div></div>
    </div>
  );
}

function AuditLog() {
  const s = useStore();
  const [q, setQ] = useState('');
  const [type, setType] = useState('All');
  const types = ['All', ...new Set(s.audit.map((a) => a.type))];
  const list = s.audit.filter((a) => (type === 'All' || a.type === type) && `${a.what} ${a.why} ${a.who}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="card"><label className="field mb"><Search size={19} /><span><input aria-label="Search the log" placeholder="Search a person, listing, broker or invoice" value={q} onChange={(e) => setQ(e.target.value)} /></span></label>
      <div className="row wrap mb">{types.map((t) => <Chip key={t} on={t === type} onClick={() => setType(t)}>{t}</Chip>)}</div>
      <div className="scroll"><table><thead><tr><th>Time</th><th>Who</th><th>What happened</th><th>Type</th></tr></thead><tbody>{list.map((a, i) => <motion.tr key={`${a.time}${a.what}${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}><td className="mut">{a.time}</td><td><span className="av">{a.who}</span></td><td><b>{a.what}</b><p className="mut sm">{a.why}</p></td><td><Tag tone={a.tone}>{a.type}</Tag></td></motion.tr>)}</tbody></table>{!list.length && <p className="mut center">Nothing matches.</p>}</div>
      <p className="mut row mt"><FileText size={18} />Your own changes in this demo appear at the top. Entries can't be edited.</p></div>
  );
}
