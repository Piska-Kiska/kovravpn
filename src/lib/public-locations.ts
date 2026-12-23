// src/lib/public-locations.ts
//
// The countries the public pages show, derived from the server registry
// (inbounds:registry, read in public-locations-server.ts). No I/O here, so
// the client pages and the tests share it.
//
// Only a country leaves this module: its ISO code, read from the entry's
// flag emoji, that flag and the country's name in each site language. Never a
// key, label, address, port, SNI or key material: this repository is public
// and the pages are crawled. Labels are ignored on purpose ("USA New York"
// names a city, not what we sell), with one exception: a note in it that the
// server stands in another country. What the pages then say is our own text
// from SERVER_NOTES, never the label's.
//
// The list is never hardcoded and never counted in copy: a location that is
// added to or disabled in the registry appears or disappears at the next
// revalidation of the page.

import { CABINET_LANGS_ORDER, type Lang } from "@/i18n/resolve";

/**
 * What a label may add after " · " about where the server stands, and how the
 * pages say it. Addresses can be registered in one country while the machine
 * is in another: most sites then see the first, some see the second, and a
 * visitor should read that before paying, as the app's list says it. The key
 * is the registry's text word for word; a note without a row here is not
 * shown, so a new one needs its row.
 */
export const SERVER_NOTES = {
  "server in Finland": {
    en: "server in Finland",
    ru: "сервер в Финляндии",
    es: "servidor en Finlandia",
    de: "Server in Finnland",
    fr: "serveur en Finlande",
  },
} as const satisfies Readonly<Record<string, Readonly<Record<Lang, string>>>>;

export type ServerNote = keyof typeof SERVER_NOTES;

/** The fields of a registry entry this module reads (InboundEntry has more). */
export interface RegistryEntryLike {
  label?: string;
  flag?: string;
  enabled: boolean;
  priority: number;
}

export interface PublicCountry {
  /** ISO 3166-1 alpha-2, upper case ("DE"). */
  code: string;
  /** The flag emoji the registry carries for it. */
  flag: string;
  /** Where its server stands, when that is another country. */
  serverNote?: ServerNote;
}

/**
 * A country with its name in every site language, written on the server: the
 * names come from the runtime's ICU data, and a browser with older data would
 * spell some of them differently than the HTML it hydrates.
 */
export interface PublicCountryView extends Omit<PublicCountry, "serverNote"> {
  names: Readonly<Record<Lang, string>>;
  /** `serverNote` in every site language; absent when there is none. */
  serverNotes?: Readonly<Record<Lang, string>>;
}

/**
 * Countries kept off a first screen (the hero visual). Owner, 02.10.2026:
 * Russia stays in the app and in the full list further down the page, but
 * a foreign visitor's first impression should not read "a Russian service".
 */
export const FIRST_SCREEN_EXCLUDED: readonly string[] = ["RU"];

const REGIONAL_A = 0x1f1e6;
const REGIONAL_Z = 0x1f1ff;

/** "🇩🇪" -> "DE"; anything that is not exactly two regional indicators -> null. O(1). */
export function isoFromFlag(flag: string | undefined | null): string | null {
  if (typeof flag !== "string") return null;
  const cps = Array.from(flag.trim(), (c) => c.codePointAt(0) ?? 0);
  if (cps.length !== 2) return null;
  if (!cps.every((cp) => cp >= REGIONAL_A && cp <= REGIONAL_Z)) return null;
  return cps.map((cp) => String.fromCharCode(cp - REGIONAL_A + 65)).join("");
}

/** "DE" -> "🇩🇪". */
export function flagFromIso(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) throw new RangeError(`not an ISO country code: ${code}`);
  return Array.from(code, (c) => String.fromCodePoint(REGIONAL_A + c.charCodeAt(0) - 65)).join("");
}

/** "Sweden · server in Finland" -> "server in Finland"; no note, or one the pages have no words for -> null. */
export function serverNoteFromLabel(label: string | undefined | null): ServerNote | null {
  if (typeof label !== "string") return null;
  const at = label.indexOf(" · ");
  if (at === -1) return null;
  const note = label.slice(at + 3).trim();
  return Object.hasOwn(SERVER_NOTES, note) ? (note as ServerNote) : null;
}

/**
 * Enabled entries -> distinct countries in registry priority order (lowest
 * first; the first entry of a country decides its place). Entries without a
 * valid flag are skipped rather than guessed. `exclude` drops ISO codes.
 * A country carries a note about its server only while every entry of it has
 * that note: one server that does stand there makes the plain name true.
 * O(n log n) for the sort.
 */
export function publicCountries(
  entries: readonly RegistryEntryLike[],
  opts: { exclude?: readonly string[] } = {},
): PublicCountry[] {
  const exclude = new Set((opts.exclude ?? []).map((c) => c.toUpperCase()));
  const sorted = entries.filter((e) => e && e.enabled === true).slice().sort((a, b) => a.priority - b.priority);
  const notes = new Map<string, ServerNote | null>();
  for (const e of sorted) {
    const code = isoFromFlag(e.flag);
    if (!code || exclude.has(code)) continue;
    const note = serverNoteFromLabel(e.label);
    const known = notes.get(code);
    notes.set(code, known === undefined || known === note ? note : null);
  }
  // A Map keeps the order of the first insertion: the first entry's place.
  return Array.from(notes, ([code, note]) => ({
    code,
    flag: flagFromIso(code),
    ...(note === null ? {} : { serverNote: note }),
  }));
}

/** The same list without the first-screen exclusions. */
export function firstScreenCountries<T extends PublicCountry>(all: readonly T[]): T[] {
  const exclude = new Set(FIRST_SCREEN_EXCLUDED);
  return all.filter((c) => !exclude.has(c.code));
}

const displayNames = new Map<string, Intl.DisplayNames | null>();

function displayNamesFor(lang: string): Intl.DisplayNames | null {
  if (displayNames.has(lang)) return displayNames.get(lang) ?? null;
  let dn: Intl.DisplayNames | null = null;
  try {
    dn = new Intl.DisplayNames([lang, "en"], { type: "region" });
  } catch {
    dn = null;
  }
  displayNames.set(lang, dn);
  return dn;
}

/**
 * The country's name in `lang` ("GB", "en" -> "United Kingdom"), from the
 * runtime's Intl data; falls back to the code where Intl.DisplayNames is
 * missing or does not know it.
 */
export function countryName(code: string, lang: string): string {
  try {
    return displayNamesFor(lang)?.of(code) ?? code;
  } catch {
    return code;
  }
}

/** Adds each country's name, and its note if it has one, in every site language. O(n * languages). */
export function nameCountries(countries: readonly PublicCountry[]): PublicCountryView[] {
  return countries.map((c) => ({
    code: c.code,
    flag: c.flag,
    names: Object.fromEntries(CABINET_LANGS_ORDER.map((lang) => [lang, countryName(c.code, lang)])) as Record<Lang, string>,
    ...(c.serverNote === undefined ? {} : { serverNotes: SERVER_NOTES[c.serverNote] }),
  }));
}
