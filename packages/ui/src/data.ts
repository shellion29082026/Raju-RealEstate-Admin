import type { Photo } from './images';

/** f = confirmed, h = getting old, n = not proven, b = reported wrong. */
export const PROOF = [
  { name: 'Available', points: 30 },
  { name: 'Owner', points: 20 },
  { name: 'Price', points: 20 },
  { name: 'Location', points: 15 },
  { name: 'Photos', points: 15 },
] as const;

export const pointsFor = (proof: string, i: number) =>
  proof[i] === 'f' ? PROOF[i].points : proof[i] === 'h' ? Math.floor(PROOF[i].points / 2) : 0;

export const score = (proof: string) => PROOF.reduce((t, _, i) => t + pointsFor(proof, i), 0);

export interface Listing {
  id: string;
  price: number;
  rent?: boolean;
  beds: number;
  area: string;
  sqft: number;
  floor: string;
  proof: string;
  photo: Photo;
  owner: boolean;
  sponsored?: boolean;
  checked: string;
  brokerage: number | null;
  upkeep: number;
  parking: 'Covered' | 'Open';
  x: number;
  y: number;
}

/** Sample homes. Replace with your API. `brokerage: null` means not given. */
export const LISTINGS: Listing[] = [
  { id: 'baner-92', price: 9200000, beds: 2, area: 'Baner', sqft: 780, floor: '3rd of 5', proof: 'ffffn', photo: 'a', owner: true, checked: 'Today', brokerage: 0, upkeep: 4200, parking: 'Covered', x: 42, y: 34 },
  { id: 'baner-94', price: 9400000, beds: 2, area: 'Baner', sqft: 760, floor: '2nd of 4', proof: 'hfnfn', photo: 'c', owner: false, sponsored: true, checked: '9 days ago', brokerage: null, upkeep: 4800, parking: 'Covered', x: 72, y: 26 },
  { id: 'balewadi-88', price: 8800000, beds: 2, area: 'Balewadi', sqft: 745, floor: '4th of 7', proof: 'hffnf', photo: 'b', owner: false, checked: '10 days ago', brokerage: 88000, upkeep: 3600, parking: 'Open', x: 64, y: 45 },
  { id: 'baner-90', price: 9000000, beds: 2, area: 'Baner', sqft: 770, floor: '6th of 9', proof: 'ffffn', photo: 'd', owner: true, checked: 'Today', brokerage: 0, upkeep: 4000, parking: 'Covered', x: 28, y: 48 },
  { id: 'balewadi-85', price: 8500000, beds: 2, area: 'Balewadi', sqft: 740, floor: '2nd of 4', proof: 'fnffn', photo: 'e', owner: true, checked: 'Today', brokerage: 0, upkeep: 3800, parking: 'Open', x: 50, y: 62 },
  { id: 'baner-115', price: 11500000, beds: 3, area: 'Baner', sqft: 1080, floor: '3rd of 4', proof: 'fffnf', photo: 'e', owner: false, checked: 'Today', brokerage: 115000, upkeep: 5600, parking: 'Covered', x: 58, y: 22 },
  { id: 'aundh-31k', price: 31000, rent: true, beds: 2, area: 'Aundh', sqft: 720, floor: '4th of 9', proof: 'ffffn', photo: 'd', owner: false, checked: 'Today', brokerage: 31000, upkeep: 0, parking: 'Open', x: 55, y: 36 },
  { id: 'baner-29k', price: 29000, rent: true, beds: 2, area: 'Baner', sqft: 700, floor: '1st of 4', proof: 'fffnf', photo: 'e', owner: true, checked: 'Today', brokerage: 0, upkeep: 0, parking: 'Open', x: 36, y: 44 },
];

export const rupees = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export const shortPrice = (n: number) => {
  if (n >= 1e7) return `₹${+(n / 1e7).toFixed(2)} crore`;
  if (n >= 1e5) return `₹${+(n / 1e5).toFixed(2)} lakh`;
  return rupees(n);
};

export const title = (l: Listing) => `${l.beds} BHK in ${l.area}`;

export const emi = (loan: number, ratePct: number, years: number) => {
  const r = ratePct / 1200;
  const f = (1 + r) ** (years * 12);
  return (loan * r * f) / (f - 1);
};
