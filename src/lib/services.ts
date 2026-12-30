// The two services and their fees, shown on the Services page. The summary and what is
// included for each part of consulting are for the PDF that is still being drafted.

export const firstCall = 'Your first phone call is always free.';

export const placement = {
  name: 'Placement',
  fee: 'Free to families',
  short: 'We find communities that fit your budget and location, and go with you on every tour. Then we give you a side-by-side comparison sheet, answer your questions, and help you decide with confidence. The community you choose pays us.',
};

export const consulting = {
  name: 'Consulting',
  // To publish the retainer, put the amount here, for example '$500 retainer'.
  fee: 'We’ll go over the fee on your free call',
  short: 'For when you need more than placement, or aren’t ready to move. No paid work begins until you’ve agreed to the retainer.',
};

export type ConsultingItem = { name: string; summary: string; includes: string[] };

const items: ConsultingItem[] = [
  {
    name: 'Care assessments',
    summary: 'Not sure how much help is needed? We meet with you, look at the whole picture, and give you a written plan.',
    includes: ['Daily life, safety, health needs and budget', 'A recommended level of care', 'A call to go over next steps'],
  },
  {
    name: 'Searches beyond our partners',
    summary: 'Sometimes the right place isn’t one of our partner communities. We search the ones that don’t pay us, too.',
    includes: ['A shortlist matched to your needs', 'Tours we schedule, and go on with you every time', 'A comparison sheet to review afterward'],
  },
  {
    name: 'Downsizing and family planning',
    summary: 'Talk through what comes next with Kit, at your own pace.',
    includes: ['A plan for sorting, selling and moving', 'How care is paid for, in plain language', 'Help getting the family on the same page'],
  },
];

/** Shown only while the nursing home switch in the admin area is on. */
const nursingHomes: ConsultingItem = {
  name: 'Nursing home searches',
  summary: 'When skilled nursing is the right level of care, we help you compare homes and get ready for admission.',
  includes: ['A shortlist that fits your care and payment needs', 'Tours with you, and a comparison sheet', 'A checklist for the paperwork'],
};

export const consultingItems = (showNursingHomes: boolean) => (showNursingHomes ? [...items, nursingHomes] : items);
