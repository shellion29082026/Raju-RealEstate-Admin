import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Photo, Tone } from '@rh/ui';

/** Demo data. Replace the state here with calls to your API. */
export interface Queue { id: number; title: string; by: string; wait: string; photo: Photo; price: string }
export interface Broker { id: string; areas: string; rera: string; reraTone: Tone; homes: number; reply: string; status: 'Active' | 'Limited' | 'Waiting' | 'Suspended' }
export interface Payment { id: string; by: string; what: string; amount: number; gateway: string; status: 'Paid' | 'Refund asked' | 'Failed' | 'Refunded' }
export interface Complaint { id: number; title: string; sub: string; due: string; tone: Tone; kind: 'sold' | 'call' | 'price' | 'photo' | 'money' | 'person' | 'size' }
export interface Lead { id: number; need: string; area: string; broker: string; stage: Stage; tag: string; tone: Tone }
export interface Audit { time: string; who: string; what: string; why: string; type: string; tone: Tone }
export const STAGES = ['Waiting', 'Talking', 'Visit planned', 'Outcome'] as const;
export type Stage = (typeof STAGES)[number];

const queue0: Queue[] = [
  ['3 BHK, Baner', 'Owner', '22 h', 'd', '₹1.24 crore'], ['2 BHK, Baner', 'Owner', '19 h', 'a', '₹92 lakh'], ['2 BHK, Balewadi', 'Broker', '17 h', 'b', '₹88 lakh'],
  ['1 BHK, Aundh', 'Owner', '15 h', 'e', '₹54 lakh'], ['2 BHK, Baner', 'Broker', '12 h', 'c', '₹94 lakh'], ['2 BHK, Aundh', 'Broker', '11 h', 'd', '₹89 lakh'],
  ['3 BHK, Balewadi', 'Owner', '9 h', 'b', '₹1.18 crore'], ['2 BHK, Balewadi', 'Broker', '8 h', 'e', '₹85 lakh'],
].map(([title, by, wait, photo, price], id) => ({ id, title, by, wait, photo: photo as Photo, price }));

const B = (id: string, areas: string, rera: string, reraTone: Tone, homes: number, reply: string, status: Broker['status']): Broker => ({ id, areas, rera, reraTone, homes, reply, status });
const brokers0: Broker[] = [
  B('A', 'Baner, Balewadi', 'Checked', 'ok', 14, '9 min', 'Active'), B('B', 'Baner', 'Expires in 12 days', 'warn', 22, '1 h 40 min', 'Limited'),
  B('C', 'Aundh', 'Checked', 'ok', 9, '21 min', 'Active'), B('D', 'Balewadi', 'In review', 'warn', 0, 'None', 'Waiting'),
  B('E', 'Aundh, Baner', 'Expired', 'bad', 6, '35 min', 'Suspended'), B('F', 'Balewadi', 'Checked', 'ok', 17, '14 min', 'Active'),
  B('G', 'Baner', 'Checked', 'ok', 11, '18 min', 'Active'), B('H', 'Aundh', 'Checked', 'ok', 8, '27 min', 'Active'), B('J', 'Baner', 'Checked', 'ok', 13, '16 min', 'Active'),
];
const payments0: Payment[] = [
  ['INV-1152', 'Broker F', 'Broker plan', 2999, 'Matched', 'Paid'], ['INV-1151', 'Owner', 'Boost, 15 days', 515, 'Matched', 'Paid'], ['INV-1150', 'Broker C', 'Broker plan', 2999, 'Matched', 'Paid'],
  ['INV-1149', 'Broker E', 'Broker plan', 2999, 'Matched', 'Refund asked'], ['INV-1148', 'Owner', 'Boost, 15 days', 515, 'Not charged', 'Failed'], ['INV-1147', 'Broker H', 'Broker plan', 2999, 'Matched', 'Paid'],
  ['INV-1146', 'Owner', 'Boost, 15 days', 515, 'Matched', 'Refunded'], ['INV-1145', 'Broker G', 'Broker plan', 2999, 'Matched', 'Paid'],
].map(([id, by, what, amount, gateway, status]) => ({ id, by, what, amount, gateway, status }) as Payment);
const complaints0: Complaint[] = [
  { id: 1, title: 'Home was already sold', sub: '3 BHK in Baner, 2 reports', due: '4 h late', tone: 'bad', kind: 'sold' }, { id: 2, title: 'Unwanted calls', sub: 'Broker B', due: '1 h late', tone: 'bad', kind: 'call' },
  { id: 3, title: 'Hidden brokerage', sub: '2 BHK, Balewadi', due: '6 h left', tone: 'warn', kind: 'price' }, { id: 4, title: 'Wrong photos', sub: '1 BHK, Aundh', due: '9 h left', tone: 'warn', kind: 'photo' },
  { id: 5, title: 'Refund missing', sub: 'Owner, boost', due: '1 day left', tone: 'grey', kind: 'money' }, { id: 6, title: 'Rude on visit', sub: 'Broker C', due: '1 day left', tone: 'grey', kind: 'person' },
  { id: 7, title: 'Wrong carpet area', sub: '2 BHK, Baner', due: '2 days left', tone: 'grey', kind: 'size' },
];
const L = (id: number, need: string, area: string, broker: string, stage: Stage, tag: string, tone: Tone): Lead => ({ id, need, area, broker, stage, tag, tone });
const leads0: Lead[] = [
  L(1, '2 BHK, ₹95 lakh', 'Baner', 'A', 'Waiting', '18 min left', 'warn'), L(2, '2 BHK, ₹90 lakh', 'Balewadi', 'F', 'Waiting', '9 min left', 'bad'), L(3, '3 BHK, ₹1.2 crore', 'Baner', 'G', 'Waiting', '26 min left', 'grey'),
  L(4, '2 BHK rent, ₹32,000', 'Aundh', 'C', 'Talking', 'Replied', 'ok'), L(5, '3 BHK, ₹1.1 crore', 'Baner', 'J', 'Talking', 'Silent 2 days', 'bad'), L(6, '2 BHK, ₹88 lakh', 'Balewadi', 'A', 'Talking', 'Replied', 'ok'),
  L(7, '2 BHK, ₹95 lakh', 'Baner', 'A', 'Visit planned', 'Sat, 11 am', 'blue'), L(8, '2 BHK rent, ₹30,000', 'Aundh', 'C', 'Visit planned', 'Home not confirmed', 'warn'),
  L(9, '2 BHK, ₹91 lakh', 'Baner', 'A', 'Outcome', 'Both sides agree', 'ok'), L(10, '2 BHK, ₹87 lakh', 'Balewadi', 'F', 'Outcome', 'Answers differ', 'bad'),
];
const audit0: Audit[] = [
  { time: '11:21 am', who: 'AI', what: 'Asked Broker B to explain a report', why: 'Two visitors reported the same home', type: 'Automatic', tone: 'grey' },
  { time: '11:20 am', who: 'AI', what: 'Hid a 3 BHK in Baner', why: 'Rule: two independent reports', type: 'Automatic', tone: 'grey' },
  { time: '10:58 am', who: 'OM', what: "Opened Broker B's phone number", why: 'Reason: calling about an appeal', type: 'Private data', tone: 'bad' },
  { time: '10:12 am', who: 'SA', what: 'Changed the lead limit from 15 to 20', why: 'Reason: more brokers in Baner', type: 'Setting', tone: 'plum' },
];

function useStoreValue() {
  const [signedIn, setSignedIn] = useState(false);
  const [queue, setQueue] = useState(queue0);
  const [brokers, setBrokers] = useState(brokers0);
  const [payments, setPayments] = useState(payments0);
  const [complaints, setComplaints] = useState(complaints0);
  const [leads, setLeads] = useState(leads0);
  const [audit, setAudit] = useState(audit0);
  const [flags, setFlags] = useState(5);
  const [aiOn, setAiOn] = useState(true);
  const [rules, setRules] = useState({ minutes: 30, brokers: 3, open: 20, offers: 10 });
  /** Every change made by a person goes in the log. */
  const log = (what: string, why: string, type: string, tone: Tone = 'blue') =>
    setAudit((a) => [{ time: new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).toLowerCase(), who: 'OM', what, why, type, tone }, ...a]);
  return { signedIn, setSignedIn, queue, setQueue, brokers, setBrokers, payments, setPayments, complaints, setComplaints, leads, setLeads, audit, log, flags, setFlags, aiOn, setAiOn, rules, setRules };
}
type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const s = useStoreValue();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const v = useMemo(() => s, Object.values(s).filter((x) => typeof x !== 'function'));
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider is missing');
  return s;
};
