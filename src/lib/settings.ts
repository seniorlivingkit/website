// Switches Kit can flip at /admin/settings, without a new release of the site.
import { openStore } from './store.ts';

export const switches = {
  showNursingHomes: {
    label: 'Show nursing home search as a paid service',
    help: 'When this is off, visitors see no mention of it on the website.',
  },
};
export type Settings = Record<keyof typeof switches, boolean>;

/** Only an explicit true counts, so a switch is off until someone turns it on. */
export const cleanSettings = (saved: Record<string, unknown> = {}) =>
  Object.fromEntries(Object.keys(switches).map((name) => [name, saved[name] === true])) as Settings;

/**
 * For public pages. Everything is off if the settings cannot be read, so this never throws.
 * A page that uses it needs `export const prerender = false`, or it keeps the answer from build time.
 */
export async function readSettings(): Promise<Settings> {
  try {
    return cleanSettings(await (await openStore())?.getSettings());
  } catch (error) {
    console.error('Settings not read:', error instanceof Error ? error.name : 'unknown error');
    return cleanSettings();
  }
}
