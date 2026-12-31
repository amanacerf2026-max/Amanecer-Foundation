/**
 * Fill these in as the foundation confirms them.
 * Anything left as '' stays hidden on the website.
 */
export const DETAILS = {
  siteUrl: 'https://www.amanecerfoundation.org', // while this is empty, search engines are told to stay away
  demoUrl: 'https://amanecer-foundation.vercel.app', // used for the link picture until siteUrl is set

  email: 'amanacerf2026@gmail.com', // spelled this way in the Gmail account itself
  phone: '+91 96419 80231',
  whatsapp: '+91 96419 80231',
  address: {
    street: 'P-546, Top Floor, Block N, Tollygunge Circular Road, New Alipore',
    city: 'Kolkata',
    state: 'West Bengal',
    pin: '700053',
  },

  cin: '', // Corporate Identification Number from the MCA certificate
  darpan: '', // NGO Darpan unique ID
  registration12A: '',
  registration80G: '',

  facebook: '', // full link, https://...
  instagram: '',
  linkedin: '',
  youtube: '',
};

const a = DETAILS.address;
export const ADDRESS = `${a.street}, ${a.city}, ${a.state} ${a.pin}`;

export const DIRECTORS = [
  { name: 'Debashish Kangsabanik', photo: '/images/debashish-kangsabanik.webp' },
  { name: 'Biswajit Pramanik', photo: '/images/biswajit-pramanik.webp' },
];

/** The address search engines and shared links should use. */
export const BASE = DETAILS.siteUrl || DETAILS.demoUrl;
