export const site = {
  name: 'Senior Living Kit',
  legalName: 'Senior Living Kit, LLC',
  url: 'https://www.seniorlivingkit.com',
  /** Shown on the contact page and in form error messages. Set in the build environment. */
  email: import.meta.env.PUBLIC_CONTACT_EMAIL as string | undefined,
  phone: '(985) 778-3221',
  phoneLink: 'tel:+19857783221',
  instagram: 'https://instagram.com/seniorlivingkit',
  facebook: 'https://facebook.com/seniorlivingkit',
};

export const nav = [
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/process', label: 'Process' },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact' },
];

export type Theme = 'white' | 'light' | 'dark' | 'black' | 'bright';
