// The two services and their fees, shown on the Services page and in the PDF, which
// guide/make.mjs makes from this file.

export const firstCall = 'Your first phone call is always free.';

export const placement = {
  name: 'Placement',
  fee: 'Free to families',
  short: 'We find communities that fit your budget and location, then book your tours. A Certified Senior Advisor or a member of our team will accompany you on every one, and your first three tours are free. After your tours, we create a side-by-side comparison sheet, answer your questions, and help you decide with confidence. The community you choose pays us.',
  limit: 'A Certified Senior Advisor or a member of our team will accompany you on every tour, and your first three are free, for up to 60 days. After that, tours are part of consulting',
};

export const consulting = {
  name: 'Consulting',
  fee: '$150 an hour',
  short: 'For more than three tours, communities that don’t pay us, or help planning ahead. A $1,500 retainer covers your first 10 hours.',
  refund: 'If you move into a community that pays us, we refund your $1,500 retainer.',
};

export const areas = 'We work primarily in Central Texas: Georgetown, Austin, Round Rock, Cedar Park, Pflugerville and San Antonio.';
export const nationwide = 'Moving farther away? We help families nationwide through our National Placement & Referral Alliance (NPRA) and Certified Senior Advisor (CSA) networks.';

export const moveHelp = 'Need help downsizing or moving? We’ll connect you with a NASMM-certified move manager. Move managers and other professionals we recommend don’t pay us.';

export type Received = { short?: string; full: string };

/** What families receive for consulting hours. The page lists the short ones, the PDF lists them all. */
const received: Received[] = [
  { short: 'A care assessment', full: 'A care assessment: needs, budget, location and timing' },
  { short: 'A personal shortlist', full: 'A personal shortlist, including communities that don’t pay us' },
  { full: 'A license and state inspection check on each community' },
  { short: 'Tours arranged, with an advisor or team member at every one', full: 'Tours arranged for you, with a Certified Senior Advisor or a member of our team at every one' },
  { short: 'A side-by-side comparison sheet', full: 'A side-by-side comparison sheet' },
  { full: 'Help with pricing, fees and what to ask before you sign' },
  { full: 'Family calls or meetings' },
  { short: 'A written summary with next steps', full: 'A written summary of recommendations and next steps' },
];

/** Shown only while the nursing home switch in the admin area is on. */
const nursingHomes: Received = { short: 'Nursing home searches', full: 'Nursing home searches, when skilled nursing is the right level of care' };

export const whatYouReceive = (showNursingHomes: boolean) => (showNursingHomes ? [...received, nursingHomes] : received);
