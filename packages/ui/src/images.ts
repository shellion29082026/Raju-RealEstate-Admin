import a from '../assets/a.jpg';
import b from '../assets/b.jpg';
import c from '../assets/c.jpg';
import d from '../assets/d.jpg';
import e from '../assets/e.jpg';
import living from '../assets/living.jpg';
import kitchen from '../assets/kitchen.jpg';
import bedroom from '../assets/bedroom.jpg';
import h1 from '../assets/h_fffff.webp';
import h2 from '../assets/h_ffffn.webp';
import h3 from '../assets/h_hffnf.webp';
import h4 from '../assets/h_nfffn.webp';
import h5 from '../assets/h_bffff.webp';
import h6 from '../assets/h_hfnfn.webp';
import h7 from '../assets/h_fnffn.webp';
import h8 from '../assets/h_fffnf.webp';

export const photos = { a, b, c, d, e, living, kitchen, bedroom };
export type Photo = keyof typeof photos;

/** Rendered floor plans by proof code. */
export const houses: Record<string, string> = {
  fffff: h1, ffffn: h2, hffnf: h3, nfffn: h4, bffff: h5, hfnfn: h6, fnffn: h7, fffnf: h8,
};
