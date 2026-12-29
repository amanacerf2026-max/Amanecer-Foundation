import type { Lang } from './types';

type Photo = {
  src: string;
  width: number;
  height: number;
  /** What the photo shows, for people who cannot see it. */
  alt: Record<Lang, string>;
  title: Record<Lang, string>;
  text: Record<Lang, string>;
};

/** The first photo is shown large. Put new photos at the top. */
export const PHOTOS: Photo[] = [
  {
    src: '/images/gallery/bharat-gaurav-award.webp',
    width: 1060,
    height: 795,
    alt: {
      en: 'A trophy being handed over on a stage, in front of a Bharat Gaurav Award banner',
      bn: 'Bharat Gaurav Award লেখা ব্যানারের সামনে মঞ্চে একটি ট্রফি তুলে দেওয়া হচ্ছে',
      hi: 'Bharat Gaurav Award लिखे बैनर के सामने मंच पर एक ट्रॉफ़ी दी जा रही है',
    },
    title: {
      en: 'Bharat Gaurav Award ceremony',
      bn: 'Bharat Gaurav Award অনুষ্ঠান',
      hi: 'Bharat Gaurav Award समारोह',
    },
    text: {
      en: 'Held by Vivekananda Sports Academy and Mahabanga Sahitya Parishad Charitable Trust.',
      bn: 'আয়োজনে Vivekananda Sports Academy ও Mahabanga Sahitya Parishad Charitable Trust।',
      hi: 'आयोजक: Vivekananda Sports Academy और Mahabanga Sahitya Parishad Charitable Trust.',
    },
  },
];
