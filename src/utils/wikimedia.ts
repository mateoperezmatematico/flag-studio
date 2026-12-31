export interface WikimediaItem {
  pageid: number;
  title: string;
  cleanTitle: string;
  thumbUrl: string;
  hiResThumbUrl?: string;
  svgUrl: string;
  pageUrl: string;
  width: number;
  height: number;
  size: number;
  author: string;
  license: string;
}

export type WikimediaGroupId = 'national' | 'subnational' | 'historical' | 'maps' | 'heraldry';

export interface WikimediaCategory {
  id: string;
  group: WikimediaGroupId;
  label: string;
  titles?: string[];
  searchQuery?: string;
}

export const WIKIMEDIA_GROUPS: { id: WikimediaGroupId; label: string }[] = [
  { id: 'national', label: 'National' },
  { id: 'subnational', label: 'Subnat.' },
  { id: 'historical', label: 'History' },
  { id: 'maps', label: 'Maps' },
  { id: 'heraldry', label: 'Heraldry' },
];

export const QUICK_MAP_CHIPS: { label: string; query: string }[] = [
  { label: 'France', query: 'France location map' },
  { label: 'USA', query: 'United States blank map' },
  { label: 'Italy', query: 'Italy blank map' },
  { label: 'Germany', query: 'Germany location map' },
  { label: 'Japan', query: 'Japan blank map' },
  { label: 'Brazil', query: 'Brazil blank map' },
  { label: 'Spain', query: 'Spain blank map' },
  { label: 'UK', query: 'United Kingdom blank map' },
  { label: 'Canada', query: 'Canada blank map' },
  { label: 'Mexico', query: 'Mexico blank map' },
];

export const WIKIMEDIA_CATEGORIES: WikimediaCategory[] = [
  // National Flags
  {
    id: 'nat-europe',
    group: 'national',
    label: 'Europe',
    titles: [
      'File:Flag_of_the_United_Kingdom.svg',
      'File:Flag_of_France.svg',
      'File:Flag_of_Germany.svg',
      'File:Flag_of_Italy.svg',
      'File:Flag_of_Spain.svg',
      'File:Flag_of_Portugal.svg',
      'File:Flag_of_Switzerland.svg',
      'File:Flag_of_Sweden.svg',
      'File:Flag_of_Norway.svg',
      'File:Flag_of_Finland.svg',
      'File:Flag_of_Iceland.svg',
      'File:Flag_of_Greece.svg',
      'File:Flag_of_Poland.svg',
      'File:Flag_of_Ukraine.svg',
      'File:Flag_of_the_Netherlands.svg',
      'File:Flag_of_Ireland.svg',
    ],
  },
  {
    id: 'nat-americas',
    group: 'national',
    label: 'Americas',
    titles: [
      'File:Flag_of_the_United_States.svg',
      'File:Flag_of_Canada.svg',
      'File:Flag_of_Mexico.svg',
      'File:Flag_of_Brazil.svg',
      'File:Flag_of_Argentina.svg',
      'File:Flag_of_Chile.svg',
      'File:Flag_of_Colombia.svg',
      'File:Flag_of_Peru.svg',
      'File:Flag_of_Uruguay.svg',
      'File:Flag_of_Cuba.svg',
      'File:Flag_of_Jamaica.svg',
      'File:Flag_of_Costa_Rica.svg',
      'File:Flag_of_Panama.svg',
      'File:Flag_of_the_Dominican_Republic.svg',
    ],
  },
  {
    id: 'nat-asia-oceania',
    group: 'national',
    label: 'Asia & Oceania',
    titles: [
      'File:Flag_of_Japan.svg',
      'File:Flag_of_South_Korea.svg',
      'File:Flag_of_India.svg',
      'File:Flag_of_Australia.svg',
      'File:Flag_of_New_Zealand.svg',
      'File:Flag_of_Thailand.svg',
      'File:Flag_of_Vietnam.svg',
      'File:Flag_of_the_Philippines.svg',
      'File:Flag_of_Indonesia.svg',
      'File:Flag_of_Singapore.svg',
      'File:Flag_of_Malaysia.svg',
      'File:Flag_of_Nepal.svg',
      'File:Flag_of_Kazakhstan.svg',
      'File:Flag_of_Turkey.svg',
    ],
  },
  {
    id: 'nat-africa',
    group: 'national',
    label: 'Africa & MENA',
    titles: [
      'File:Flag_of_South_Africa.svg',
      'File:Flag_of_Egypt.svg',
      'File:Flag_of_Morocco.svg',
      'File:Flag_of_Nigeria.svg',
      'File:Flag_of_Kenya.svg',
      'File:Flag_of_Ethiopia.svg',
      'File:Flag_of_Ghana.svg',
      'File:Flag_of_Algeria.svg',
      'File:Flag_of_Tunisia.svg',
      'File:Flag_of_Qatar.svg',
      'File:Flag_of_Bahrain.svg',
      'File:Flag_of_Saudi_Arabia.svg',
      'File:Flag_of_Seychelles.svg',
      'File:Flag_of_Angola.svg',
    ],
  },

  // Subnational Flags
  {
    id: 'sub-us',
    group: 'subnational',
    label: 'US States',
    titles: [
      'File:Flag_of_California.svg',
      'File:Flag_of_Texas.svg',
      'File:Flag_of_New_Mexico.svg',
      'File:Flag_of_Arizona.svg',
      'File:Flag_of_Colorado.svg',
      'File:Flag_of_Alaska.svg',
      'File:Flag_of_Hawaii.svg',
      'File:Flag_of_Maryland.svg',
      'File:Flag_of_Ohio.svg',
      'File:Flag_of_Tennessee.svg',
      'File:Flag_of_South_Carolina.svg',
      'File:Flag_of_Puerto_Rico.svg',
    ],
  },
  {
    id: 'sub-europe',
    group: 'subnational',
    label: 'Europe Regions',
    titles: [
      'File:Flag_of_Scotland.svg',
      'File:Flag_of_Wales.svg',
      'File:Flag_of_England.svg',
      'File:Flag_of_Catalonia.svg',
      'File:Flag_of_the_Basque_Country.svg',
      'File:Flag_of_Andalusia.svg',
      'File:Flag_of_Bavaria_(lozengy).svg',
      'File:Flag_of_Brittany_(Gwenn_ha_du).svg',
      'File:Flag_of_Sicily.svg',
      'File:Flag_of_Corsica.svg',
      'File:Flag_of_Sardinia,_Italy.svg',
      'File:Flag_of_Flanders.svg',
    ],
  },
  {
    id: 'sub-world',
    group: 'subnational',
    label: 'World Provinces',
    titles: [
      'File:Flag_of_Quebec.svg',
      'File:Flag_of_Ontario.svg',
      'File:Flag_of_British_Columbia.svg',
      'File:Flag_of_Nova_Scotia.svg',
      'File:Flag_of_Tokyo_Metropolis.svg',
      'File:Flag_of_Osaka_Prefecture.svg',
      'File:Flag_of_Hokkaido_Prefecture.svg',
      'File:Flag_of_São_Paulo_(state).svg',
      'File:Flag_of_Rio_de_Janeiro_(state).svg',
      'File:Flag_of_Hong_Kong.svg',
      'File:Flag_of_Macau.svg',
      'File:Flag_of_Greenland.svg',
    ],
  },

  // Historical Flags
  {
    id: 'hist-empires',
    group: 'historical',
    label: 'Empires & Kingdoms',
    titles: [
      'File:Flag_of_the_Holy_Roman_Empire_(1400-1806).svg',
      'File:Royal_Standard_of_Scotland.svg',
      'File:Flag_of_Burgundy_Cross.svg',
      'File:Flag_of_Venice.svg',
      'File:Flag_of_the_Dutch_Republic.svg',
      'File:Flag_of_Prussia_(1892-1918).svg',
      'File:Flag_of_Austria-Hungary_(1869-1918).svg',
      'File:Flag_of_China_(1889–1912).svg',
      'File:Betsy_Ross_flag.svg',
      'File:Flag_of_the_Roman_Empire.svg',
      'File:Flag_of_the_Ottoman_Empire_(1844–1922).svg',
      'File:Grand_Union_Flag.svg',
    ],
  },
  {
    id: 'hist-search',
    group: 'historical',
    label: 'Historic Search',
    searchQuery: 'historical flag ensign kingdom',
  },

  // Maps
  {
    id: 'maps-countries',
    group: 'maps',
    label: 'Silhouettes',
    searchQuery: 'blank map silhouette',
  },
  {
    id: 'maps-europe',
    group: 'maps',
    label: 'Europe',
    searchQuery: 'blank map Europe country',
  },
  {
    id: 'maps-americas',
    group: 'maps',
    label: 'Americas',
    searchQuery: 'map silhouette state country america',
  },
  {
    id: 'maps-world',
    group: 'maps',
    label: 'World & Regions',
    searchQuery: 'blank map silhouette asia africa',
  },

  // Heraldry
  {
    id: 'coats-of-arms',
    group: 'heraldry',
    label: 'Coats of Arms',
    titles: [
      'File:Coat_of_Arms_of_Spain.svg',
      'File:Coat_of_arms_of_Portugal_(lesser).svg',
      'File:Coat_of_arms_of_Portugal.svg',
      'File:Bundesschild.svg',
      'File:Coat_of_arms_of_Germany.svg',
      'File:Lesser_coat_of_arms_of_Sweden.svg',
      'File:Coat_of_arms_of_Sweden.svg',
      'File:Herb_Polski.svg',
      'File:Coat_of_arms_of_the_Czech_Republic.svg',
      'File:Coat_of_arms_of_Austria.svg',
      'File:Coat_of_arms_of_Switzerland.svg',
      'File:Coat_of_arms_of_Canada.svg',
      'File:Coat_of_arms_of_Norway.svg',
      'File:Coat_of_arms_of_Iceland.svg',
      'File:Coat_of_arms_of_Finland.svg',
    ],
  },
  {
    id: 'heraldic-shields',
    group: 'heraldry',
    label: 'Shields',
    titles: [
      'File:Blason_paris_75.svg',
      'File:Blason_ville_fr_Lyon.svg',
      'File:Blason_ville_fr_Marseille.svg',
      'File:Arms_of_the_Kingdom_of_France.svg',
      'File:Escudo_de_Madrid.svg',
      'File:Blason_Normandie.svg',
      'File:Blason_Bretagne.svg',
      'File:Blason_duché_de_Bourgogne.svg',
      'File:Arms_of_the_City_of_London.svg',
      'File:Wappen_Berlin.svg',
      'File:Wappen_Bayern.svg',
      'File:Escudo_de_Aragón.svg',
    ],
  },
  {
    id: 'eagles-lions',
    group: 'heraldry',
    label: 'Eagles & Lions',
    titles: [
      'File:Arms_of_the_Holy_Roman_Empire_(after_1433).svg',
      'File:Double-headed_eagle_black.svg',
      'File:Meuble_héraldique_Lion_rampant.svg',
      'File:Meuble_héraldique_Aigle_éployée.svg',
      'File:Coa_Illustration_Elements_Lion_rampant.svg',
      'File:Heraldic_griffin.svg',
      'File:Meuble_héraldique_Fleur_de_lys.svg',
      'File:Scottish_Royal_Lion.svg',
    ],
  },
  {
    id: 'crowns-crosses',
    group: 'heraldry',
    label: 'Crowns & Crosses',
    titles: [
      'File:Royal_Crown_of_Spain_(Heraldic).svg',
      'File:Tudor_Crown_(Heraldic).svg',
      'File:Heraldic_Crown_of_Sweden.svg',
      'File:Cross_of_Malta.svg',
      'File:Cross_of_Jerusalem.svg',
      'File:Heraldic_Fleur-de-lis.svg',
      'File:Compass_rose_en.svg',
      'File:Laurel_wreath_heraldry.svg',
    ],
  },
];

const API_BASE = 'https://commons.wikimedia.org/w/api.php';
const queryCache = new Map<string, WikimediaItem[]>();
const titleCache = new Map<string, WikimediaItem>();
const svgCache = new Map<string, string>();
const inFlightTitles = new Map<string, Promise<WikimediaItem | null>>();

function normalizeTitleKey(title: string): string {
  return title.trim().replace(/_/g, ' ').toLowerCase();
}

async function fetchWithRetry(url: string, retries = 1): Promise<Response> {
  let res = await fetch(url);
  if ((res.status === 429 || res.status === 503) && retries > 0) {
    const retryAfter = Number(res.headers.get('retry-after'));
    const waitMs =
      Number.isFinite(retryAfter) && retryAfter > 0
        ? Math.min(5000, retryAfter * 1000)
        : 900;
    await new Promise((resolve) => setTimeout(resolve, waitMs));
    res = await fetch(url);
  }
  return res;
}

export function getCachedWikimediaItem(fileTitle: string): WikimediaItem | undefined {
  return titleCache.get(normalizeTitleKey(fileTitle));
}

export function getWikimediaFallbackThumbUrl(fileTitle: string, width = 250): string {
  const fileName = fileTitle.replace(/^File:/i, '').replace(/ /g, '_');
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=${width}`;
}

export function buildWikimediaFilePathFallbackSvg(fileTitle: string): string {
  const url = getWikimediaFallbackThumbUrl(fileTitle, 500);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><image href="${url}" width="200" height="200" preserveAspectRatio="xMidYMid meet" /></svg>`;
}

function stripHtml(html?: string): string {
  if (!html) return '';
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function parseApiPages(data: {
  query?: {
    pages?: Record<
      string,
      {
        pageid?: number;
        title?: string;
        imageinfo?: Array<{
          url?: string;
          thumburl?: string;
          responsiveUrls?: Record<string, string>;
          descriptionurl?: string;
          mime?: string;
          width?: number;
          height?: number;
          size?: number;
          extmetadata?: {
            Artist?: { value?: string };
            LicenseShortName?: { value?: string };
          };
        }>;
      }
    >;
  };
}): WikimediaItem[] {
  const pages = data.query?.pages;
  if (!pages) return [];

  const items: WikimediaItem[] = [];
  for (const page of Object.values(pages)) {
    if (!page.pageid || !page.title || !page.imageinfo?.length) continue;
    const info = page.imageinfo[0];
    if (!info.url) continue;
    if (info.mime && !info.mime.includes('svg') && !info.url.toLowerCase().endsWith('.svg')) {
      continue;
    }
    const cleanTitle = page.title.replace(/^File:/i, '').replace(/\.svg$/i, '').replace(/_/g, ' ');
    const thumbUrl = info.thumburl || info.url;
    const hiResThumbUrl =
      info.responsiveUrls?.['2'] ||
      (info.thumburl ? upgradeThumbWidth(info.thumburl, 500) : info.url);
    const item: WikimediaItem = {
      pageid: page.pageid,
      title: page.title,
      cleanTitle,
      thumbUrl,
      hiResThumbUrl,
      svgUrl: info.url,
      pageUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
      width: info.width || 100,
      height: info.height || 100,
      size: info.size || 0,
      author: stripHtml(info.extmetadata?.Artist?.value) || 'Wikimedia Commons Contributor',
      license: stripHtml(info.extmetadata?.LicenseShortName?.value) || 'CC / Public Domain',
    };
    titleCache.set(normalizeTitleKey(item.title), item);
    items.push(item);
  }
  return items;
}

export async function fetchWikimediaTitlesBatch(
  titles: string[]
): Promise<Record<string, WikimediaItem>> {
  const result: Record<string, WikimediaItem> = {};
  const missing: string[] = [];
  const seenMissing = new Set<string>();

  for (const rawTitle of titles) {
    const key = normalizeTitleKey(rawTitle);
    if (!key) continue;
    const cached = titleCache.get(key);
    if (cached) {
      result[rawTitle] = cached;
      result[cached.title] = cached;
    } else if (!seenMissing.has(key)) {
      seenMissing.add(key);
      missing.push(rawTitle);
    }
  }

  for (let i = 0; i < missing.length; i += 50) {
    if (i > 0) {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    const chunk = missing.slice(i, i + 50);
    const params = new URLSearchParams({
      action: 'query',
      format: 'json',
      origin: '*',
      redirects: '1',
      titles: chunk.join('|'),
      prop: 'imageinfo',
      iiprop: 'url|mime|size|extmetadata',
      iiurlwidth: '250',
    });

    const res = await fetchWithRetry(`${API_BASE}?${params.toString()}`);
    if (!res.ok) throw new Error(`Wikimedia API returned ${res.status}`);
    const data = await res.json();
    const items = parseApiPages(data);

    const byNorm = new Map<string, WikimediaItem>();
    for (const item of items) {
      byNorm.set(normalizeTitleKey(item.title), item);
      result[item.title] = item;
    }

    const aliasMap = new Map<string, string>();
    const normalized: Array<{ from: string; to: string }> = data.query?.normalized ?? [];
    for (const n of normalized) {
      aliasMap.set(normalizeTitleKey(n.from), normalizeTitleKey(n.to));
    }
    const redirects: Array<{ from: string; to: string }> = data.query?.redirects ?? [];
    for (const r of redirects) {
      aliasMap.set(normalizeTitleKey(r.from), normalizeTitleKey(r.to));
    }

    for (const reqTitle of chunk) {
      let cur = normalizeTitleKey(reqTitle);
      let hops = 0;
      while (aliasMap.has(cur) && hops < 5) {
        cur = aliasMap.get(cur)!;
        hops++;
      }
      const resolved = byNorm.get(cur) ?? titleCache.get(cur);
      if (resolved) {
        result[reqTitle] = resolved;
        titleCache.set(normalizeTitleKey(reqTitle), resolved);
      }
    }
  }

  return result;
}

export async function fetchWikimediaByTitle(fileTitle: string): Promise<WikimediaItem | null> {
  const key = normalizeTitleKey(fileTitle);
  const cached = titleCache.get(key);
  if (cached) return cached;
  const existing = inFlightTitles.get(key);
  if (existing) return existing;

  const promise = fetchWikimediaTitlesBatch([fileTitle])
    .then((batch) => batch[fileTitle] ?? titleCache.get(key) ?? null)
    .finally(() => {
      inFlightTitles.delete(key);
    });
  inFlightTitles.set(key, promise);
  return promise;
}

export async function searchWikimediaSvgs(query: string): Promise<WikimediaItem[]> {
  const clean = query.trim();
  if (!clean) return [];
  const cacheKey = `search:${clean.toLowerCase()}`;
  if (queryCache.has(cacheKey)) return queryCache.get(cacheKey)!;

  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'search',
    gsrnamespace: '6',
    gsrsearch: `${clean} filetype:svg`,
    gsrlimit: '24',
    prop: 'imageinfo',
    iiprop: 'url|mime|size|extmetadata',
    iiurlwidth: '250',
  });

  const res = await fetchWithRetry(`${API_BASE}?${params.toString()}`);
  if (!res.ok) throw new Error(`Wikimedia API returned ${res.status}`);
  const data = await res.json();
  const items = parseApiPages(data);
  queryCache.set(cacheKey, items);
  return items;
}

export async function fetchWikimediaCurated(categoryId: string): Promise<WikimediaItem[]> {
  const cat = WIKIMEDIA_CATEGORIES.find((c) => c.id === categoryId) ?? WIKIMEDIA_CATEGORIES[0];
  if (cat.searchQuery) {
    return searchWikimediaSvgs(cat.searchQuery);
  }
  const cacheKey = `cat:${cat.id}`;
  if (queryCache.has(cacheKey)) return queryCache.get(cacheKey)!;

  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    titles: (cat.titles || []).join('|'),
    prop: 'imageinfo',
    iiprop: 'url|mime|size|extmetadata',
    iiurlwidth: '250',
  });

  const res = await fetchWithRetry(`${API_BASE}?${params.toString()}`);
  if (!res.ok) throw new Error(`Wikimedia API returned ${res.status}`);
  const data = await res.json();
  const items = parseApiPages(data);
  queryCache.set(cacheKey, items);
  return items;
}

function upgradeThumbWidth(thumbUrl: string, width = 500): string {
  return thumbUrl.replace(/\/\d+px-([^/]+)$/, `/${width}px-$1`);
}

export async function fetchWikimediaSvgSource(item: WikimediaItem): Promise<{
  rawSvg: string;
  isEmbeddedFallback: boolean;
}> {
  if (svgCache.has(item.svgUrl)) {
    return { rawSvg: svgCache.get(item.svgUrl)!, isEmbeddedFallback: false };
  }

  try {
    const res = await fetchWithRetry(item.svgUrl);
    if (!res.ok) throw new Error(`Failed to fetch SVG (${res.status})`);
    const text = await res.text();
    if (text.length > 4_500_000) {
      const w = item.width || 200;
      const h = item.height || 200;
      const hiResThumb = item.hiResThumbUrl || upgradeThumbWidth(item.thumbUrl, 500);
      const fallback = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><image href="${hiResThumb}" width="${w}" height="${h}" /></svg>`;
      return { rawSvg: fallback, isEmbeddedFallback: true };
    }
    svgCache.set(item.svgUrl, text);
    return { rawSvg: text, isEmbeddedFallback: false };
  } catch {
    const w = item.width || 200;
    const h = item.height || 200;
    const hiResThumb = item.hiResThumbUrl || upgradeThumbWidth(item.thumbUrl, 500);
    const fallback = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><image href="${hiResThumb}" width="${w}" height="${h}" /></svg>`;
    return { rawSvg: fallback, isEmbeddedFallback: true };
  }
}
