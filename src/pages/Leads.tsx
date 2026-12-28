import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, HandCoins, Inbox, Lock, Minus, Plus, Users } from 'lucide-react';
import { Btn, IconBox, Rise, Seg, Tag, useToast } from '@rh/ui';
import { Head } from '../App';
import { STAGES, useStore } from '../store';
import type { Stage } from '../store';
import { Meter } from './Overview';

const TABS = ['Live leads', 'Rules'] as const;

export function Leads() {
  const s = useStore();
  const toast = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Live leads');
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<Stage | null>(null);
  const [draft, setDraft] = useState(s.rules);
  const move = (id: number, stage: Stage) => {
    const l = s.leads.find((x) => x.id === id);
    if (!l || l.stage === stage) return;
    s.setLeads((all) => all.map((x) => (x.id === id ? { ...x, stage, tag: 'Moved by you', tone: 'blue' } : x)));
    s.log(`Moved a lead to ${stage}`, `${l.need} in ${l.area}`, 'Lead');
  };
  const rows = [
    { k: 'minutes', icon: Clock, t: 'Time to accept', d: 'In working hours', unit: ' min', step: 5, min: 5, max: 120 },
    { k: 'brokers', icon: Users, t: 'Brokers per lead', d: 'One after another, never together', unit: '', step: 1, min: 1, max: 5 },
    { k: 'open', icon: Inbox, t: 'Open leads each', d: 'New leads pause above this', unit: '', step: 1, min: 1, max: 50 },
    { k: 'offers', icon: HandCoins, t: 'Offers per brief', d: 'Buyers can stop earlier', unit: '', step: 1, min: 1, max: 20 },
  ] as const;
  const dirty = JSON.stringify(draft) !== JSON.stringify(s.rules);
  return (
    <>
      <Head title="Leads"><Seg id="leads" label="Leads view" items={TABS} value={tab} onChange={setTab} />
        {tab === 'Rules' && <Btn small disabled={!dirty} onClick={() => { s.setRules(draft); s.log('Changed the lead rules', `${draft.minutes} min, ${draft.brokers} brokers, ${draft.open} open, ${draft.offers} offers`, 'Setting', 'plum'); toast('Rules saved'); }}>Save rules</Btn>}</Head>
      {tab === 'Live leads' ? (
        <>
          <div className="kanban">
            {STAGES.map((st) => {
              const list = s.leads.filter((l) => l.stage === st);
              return (
                <section key={st} className={over === st ? 'over' : ''} aria-label={st} onDragOver={(e) => { e.preventDefault(); setOver(st); }} onDragLeave={() => setOver(null)}
                  onDrop={() => { if (drag !== null) move(drag, st); setOver(null); setDrag(null); }}>
                  <div className="row sb"><h4>{st}</h4><Tag tone="grey">{list.length}</Tag></div>
                  <AnimatePresence>
                    {list.map((l) => (
                      <motion.div layout layoutId={`lead-${l.id}`} key={l.id} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: drag === l.id ? 0.5 : 1, scale: 1 }}>
                        <article className="card lead-card" draggable onDragStart={() => setDrag(l.id)} onDragEnd={() => { setDrag(null); setOver(null); }}>
                          <b>{l.need}</b><p className="mut sm">{l.area}, Broker {l.broker}</p>
                          <div className="row sb"><Tag tone={l.tone}>{l.tag}</Tag>
                            <label><span className="sr">Move {l.need}</span><select value={l.stage} onChange={(e) => move(l.id, e.target.value as Stage)}>{STAGES.map((x) => <option key={x}>{x}</option>)}</select></label></div>
                        </article>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </section>
              );
            })}
          </div>
          <p className="mut mt">Drag a card, or use its menu, to move it. Red cards need someone now.</p>
        </>
      ) : (
        <div className="grid half">
          <Rise className="card"><h4>How leads are shared</h4>
            {rows.map((r) => <div key={r.k} className="line"><IconBox icon={r.icon} /><span className="g"><b>{r.t}</b><p className="mut sm">{r.d}</p></span>
              <span className="stepper"><button aria-label={`Less: ${r.t}`} disabled={draft[r.k] <= r.min} onClick={() => setDraft({ ...draft, [r.k]: draft[r.k] - r.step })}><Minus size={16} /></button><b aria-live="polite">{draft[r.k]}{r.unit}</b><button aria-label={`More: ${r.t}`} disabled={draft[r.k] >= r.max} onClick={() => setDraft({ ...draft, [r.k]: draft[r.k] + r.step })}><Plus size={16} /></button></span></div>)}
            <div className="plumnote"><Lock size={22} /><span><b>Owner enquiries never enter this queue.</b> This can't be switched off.</span></div></Rise>
          <Rise i={1} className="card"><h4 className="mb">Broker response this week</h4>
            {([['A', 41, 44, '9 min', 0], ['C', 30, 38, '21 min', 1], ['B', 17, 36, '1 h 40 min', 3]] as const).map(([b, a, t, r, c]) => <div key={b} className="line"><span className="av">{b}</span><span className="g"><div className="row sb"><b>Broker {b}</b><span className="mut sm">{a} of {t} accepted, {r}</span></div><Meter v={(a / t) * 100} color={c > 2 ? '#CF3428' : undefined} /></span><Tag tone={c > 2 ? 'bad' : c ? 'grey' : 'ok'}>{c ? `${c} complaint${c > 1 ? 's' : ''}` : 'No complaints'}</Tag></div>)}</Rise>
        </div>
      )}
    </>
  );
}
