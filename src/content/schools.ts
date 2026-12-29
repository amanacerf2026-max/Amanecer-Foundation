import type { Lang } from './types';

export type StateId = 'wb' | 'od' | 'tr';

/** District names, in the three languages of the site. */
const PLACES: Record<string, Record<Lang, string>> = {
  kolkata: { en: 'Kolkata', bn: 'কলকাতা', hi: 'कोलकाता' },
  s24: { en: 'South 24 Parganas', bn: 'দক্ষিণ ২৪ পরগনা', hi: 'दक्षिण 24 परगना' },
  coochbehar: { en: 'Cooch Behar', bn: 'কোচবিহার', hi: 'कूचबिहार' },
  purulia: { en: 'Purulia', bn: 'পুরুলিয়া', hi: 'पुरुलिया' },
  sdinajpur: { en: 'South Dinajpur', bn: 'দক্ষিণ দিনাজপুর', hi: 'दक्षिण दिनाजपुर' },
  pmedinipur: { en: 'Purba Medinipur', bn: 'পূর্ব মেদিনীপুর', hi: 'पूर्व मेदिनीपुर' },
  wmedinipur: { en: 'Paschim Medinipur', bn: 'পশ্চিম মেদিনীপুর', hi: 'पश्चिम मेदिनीपुर' },
  jalpaiguri: { en: 'Jalpaiguri', bn: 'জলপাইগুড়ি', hi: 'जलपाईगुड़ी' },
  birbhum: { en: 'Birbhum', bn: 'বীরভূম', hi: 'बीरभूम' },
  hooghly: { en: 'Hooghly', bn: 'হুগলি', hi: 'हुगली' },
  dhenpur: { en: 'Dhenpur', bn: 'Dhenpur', hi: 'Dhenpur' },
  ntripura: { en: 'North Tripura', bn: 'উত্তর ত্রিপুরা', hi: 'उत्तर त्रिपुरा' },
  khowai: { en: 'Khowai', bn: 'খোয়াই', hi: 'खोवाई' },
  sepahijala: { en: 'Sepahijala', bn: 'সিপাহীজলা', hi: 'सिपाहीजाला' },
};

/** The foundation's people are already working in these seven, all in Jalpaiguri. */
export const WORKING = [
  'Sonali Girls High School',
  'Bhabesh Chandra Girls School',
  'Kadamtala Girls High School',
  'Deshbandhu Balika Vidyalaya',
  'Deshbandhu Nagar R.R. Primary School',
  'Jogomaya Girls High School',
  'Berubari Tapashili Free High School',
];

/**
 * Work is starting in these 25. When it has begun in one, move its name to WORKING
 * and change the numbers in en.ts, bn.ts and hi.ts.
 * From the foundation's own list. Three schools in Odisha have no district yet, and the
 * list marks the location of two others there as "probable", so those are left out.
 */
const LIST: Record<StateId, [name: string, place?: keyof typeof PLACES][]> = {
  wb: [
    ['Jadavpur N.K. Pal Adarsha Sikshayatan', 'kolkata'],
    ['Adarsha Balika Sikshayatan', 'kolkata'],
    ['Sonarpur Vidyapith', 's24'],
    ['Manindra Nath High School', 'coochbehar'],
    ['Taherena Junior High School', 'purulia'],
    ['Hatpukuria F.P. School', 'sdinajpur'],
    ['Palna Junior High School', 'purulia'],
    ['Kazi Sahanuddin High School', 'coochbehar'],
    ['Hakola High School', 'pmedinipur'],
    ['Baneswar Girls High School', 'coochbehar'],
    ['Jalpaiguri FDI School', 'jalpaiguri'],
    ['Sainthia High School', 'birbhum'],
    ['Sunitibala Girls High School', 'jalpaiguri'],
    ['Khunkhunya Bama Charan Sikshayatan', 'wmedinipur'],
    ['Udna Paschimpana Primary School', 'hooghly'],
  ],
  od: [
    ['G.P. High School', 'dhenpur'],
    ['Panchapalli High School'],
    ['Mundel Government High School'],
    ['Balangi Government Girls High School'],
    ['Saral Chandra Government High School'],
  ],
  tr: [
    ['Bagbasa High School', 'ntripura'],
    ['Dewanpasha JB School', 'ntripura'],
    ['PM Shri Ganganagar HS School', 'ntripura'],
    ['Naitalim High School', 'khowai'],
    ['Kathalia HS School', 'sepahijala'],
  ],
};

export const STATE_IDS: StateId[] = ['wb', 'od', 'tr'];

export const schoolsIn = (state: StateId, lang: Lang) =>
  LIST[state].map(([name, place]) => ({ name, place: place ? PLACES[place][lang] : '' }));
