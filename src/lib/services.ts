// The services and fees. The Services page shows each name, fee and short line. The PDF
// (guide/make.mjs) also shows the summary and what is included. To publish a price, replace FEE_TO_CONFIRM
// with it, for example fee: '$300'.

const FEE_TO_CONFIRM = 'Flat fee, agreed up front';

export const placement = {
  name: 'Senior Living Placement',
  fee: 'Free to families',
  short: 'We find communities that fit, schedule your tours, go with you on every one, and give you a comparison sheet. The community you choose pays us.',
  paidBy: 'The community you choose',
};

export type PaidService = { name: string; fee: string; short: string; summary: string; includes: string[] };

export const careAssessment: PaidService = {
  name: 'Care Assessment',
  fee: FEE_TO_CONFIRM,
  short: 'Not sure how much help is needed? We meet with you and write you a plan.',
  summary: 'Not sure how much help is needed? We meet with you, look at the whole picture, and give you a written plan.',
  includes: [
    'A conversation about daily life, safety, health needs and budget',
    'A written summary with a recommended level of care',
    'A follow-up call to go over your next steps',
  ],
};

export const independentSearch: PaidService = {
  name: 'Independent Community Search',
  fee: FEE_TO_CONFIRM,
  short: 'The same hands-on help, for communities outside our partner network.',
  summary: 'Sometimes the right place isn’t one of our partners. We search communities that don’t pay us, on your behalf.',
  includes: [
    'A shortlist matched to your care needs, location and budget',
    'Tours we schedule for you, and go on with you every time',
    'A comparison sheet to review after your tours',
    'Support through the move',
  ],
};

/** Shown only while the nursing home switch in the admin area is on. */
export const nursingHomeSearch: PaidService = {
  name: 'Nursing Home Search',
  fee: FEE_TO_CONFIRM,
  short: 'We help you compare homes, tour with you and organize the paperwork.',
  summary: 'When skilled nursing is the right level of care, we help you compare homes and get ready for admission.',
  includes: [
    'A shortlist of homes that fit your care and payment needs',
    'Tours we schedule for you, and go on with you every time',
    'A comparison sheet to review after your tours',
    'A checklist to keep the paperwork organized',
  ],
};

export const consulting = {
  name: 'Consulting',
  fee: '$150/hour',
  short: 'Not ready to move? Talk through care, downsizing or family decisions with Kit.',
  paidBy: 'You',
};
