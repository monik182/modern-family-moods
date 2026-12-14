export interface Provider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

export interface CountryProviders {
  link: string;
  flatrate?: Provider[];
  free?: Provider[];
  ads?: Provider[];
  rent?: Provider[];
  buy?: Provider[];
}

export type SeasonProviders = Record<string, CountryProviders>;

// One response holds every country, so cache per season for the session.
const cache = new Map<number, Promise<SeasonProviders>>();

export function fetchProviders(season: number): Promise<SeasonProviders> {
  let p = cache.get(season);
  if (!p) {
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    p = fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/watch-providers?season=${season}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    }).then((res) => {
      if (!res.ok) throw new Error(`Watch providers responded ${res.status}`);
      return res.json();
    });
    p.catch(() => cache.delete(season));
    cache.set(season, p);
  }
  return p;
}

const STORAGE_KEY = "mfm-country";

export function defaultCountry(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return saved;
  } catch {}
  for (const tag of navigator.languages ?? [navigator.language]) {
    const region = new Intl.Locale(tag).maximize().region;
    if (region) return region;
  }
  return "US";
}

export function saveCountry(code: string) {
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {}
}

const names = new Intl.DisplayNames(undefined, { type: "region" });
export const countryName = (code: string) => names.of(code) ?? code;

// Merge lists into one, keeping the first occurrence of each provider.
export function uniqueProviders(...lists: (Provider[] | undefined)[]): Provider[] {
  const seen = new Set<number>();
  return lists.flat().filter((p): p is Provider => !!p && !seen.has(p.provider_id) && !!seen.add(p.provider_id));
}
