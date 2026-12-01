import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

/**
 * Sample entries (sample: true) and drafts (draft: true) appear in the local
 * preview (`npm run dev`) but are left out of every production build.
 * (INCLUDE_SAMPLES=true is only for testing a production build locally; the
 * GitHub workflow never sets it.)
 */
const showSamples = import.meta.env.DEV || process.env.INCLUDE_SAMPLES === 'true';
const visible = ({ data }: { data: { sample: boolean; draft: boolean } }) =>
  showSamples || (!data.sample && !data.draft);

export async function getArticles() {
  const all = await getCollection('articles', visible);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

const ymd = (d: Date) => d.toISOString().slice(0, 10);
/** Today's date in Washington, DC, as YYYY-MM-DD. */
export const todayDC = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());

export async function getEvents() {
  const all = await getCollection('events', visible);
  const today = todayDC();
  const isUpcoming = (e: CollectionEntry<'events'>) => ymd(e.data.end_date ?? e.data.date) >= today;
  const upcoming = all.filter(isUpcoming).sort((a, b) => a.data.date.valueOf() - b.data.date.valueOf());
  const past = all.filter((e) => !isUpcoming(e)).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  const featured = upcoming.find((e) => e.data.featured) ?? upcoming[0];
  return { upcoming, past, featured };
}

export async function getPage(id: string) {
  const page = await getEntry('pages', id);
  if (!page) throw new Error(`Missing copy file: copy/pages/${id}.md`);
  return page;
}

/** Dates are stored without a time zone, so always format in UTC to avoid off-by-one days. */
export const fmtDate = (d: Date, opts: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric', year: 'numeric' }) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...opts }).format(d);

export const readingMinutes = (body = '') => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 230));

export const joinNames = (names: string[], and: string) =>
  names.length <= 1 ? names.join('') : names.length === 2 ? `${names[0]} ${and} ${names[1]}` : `${names.slice(0, -1).join(', ')}, ${and} ${names.at(-1)}`;
