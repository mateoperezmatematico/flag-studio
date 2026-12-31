export interface WikimediaItem {
  pageid: number;
  title: string;
  cleanTitle: string;
  thumbUrl: string;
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
  { label: 'France', query: 'France blank map silhouette' },
  { label: 'USA', query: 'USA blank map silhouette' },
  { label: 'Italy', query: 'Italy blank map silhouette' },
  { label: 'Germany', query: 'Germany blank map silhouette' },
  { label: 'Japan', query: 'Japan blank map silhouette' },
  { label: 'Brazil', query: 'Brazil blank map silhouette' },
  { label: 'Spain', query: 'Spain blank map silhouette' },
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
      'File:Coat_of_arms_of_Spain.svg',
      'File:Coat_of_arms_of_Portugal.svg',
      'File:Coat_of_arms_of_Germany.svg',
      'File:Coat_of_arms_of_Sweden.svg',
      'File:Coat_of_arms_of_Poland.svg',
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
      'File:Blason_ville_fr_Paris.svg',
      'File:Blason_ville_fr_Lyon.svg',
      'File:Blason_ville_fr_Marseille.svg',
      'File:Blason_Royaume_de_France.svg',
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
      'File:Heraldic_Imperial_Eagle.svg',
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
const svgCache = new Map<string, string>();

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
    items.push({
      pageid: page.pageid,
      title: page.title,
      cleanTitle,
      thumbUrl: info.thumburl || info.url,
      svgUrl: info.url,
      pageUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
      width: info.width || 100,
      height: info.height || 100,
      size: info.size || 0,
      author: stripHtml(info.extmetadata?.Artist?.value) || 'Wikimedia Commons Contributor',
      license: stripHtml(info.extmetadata?.LicenseShortName?.value) || 'CC / Public Domain',
    });
  }
  return items;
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
    iiurlwidth: '220',
  });

  const res = await fetch(`${API_BASE}?${params.toString()}`);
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
    iiurlwidth: '220',
  });

  const res = await fetch(`${API_BASE}?${params.toString()}`);
  if (!res.ok) throw new Error(`Wikimedia API returned ${res.status}`);
  const data = await res.json();
  const items = parseApiPages(data);
  queryCache.set(cacheKey, items);
  return items;
}

function upgradeThumbWidth(thumbUrl: string, width = 1024): string {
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
    const res = await fetch(item.svgUrl);
    if (!res.ok) throw new Error(`Failed to fetch SVG (${res.status})`);
    const text = await res.text();
    if (text.length > 4_500_000) {
      const w = item.width || 200;
      const h = item.height || 200;
      const hiResThumb = upgradeThumbWidth(item.thumbUrl, 1024);
      const fallback = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><image href="${hiResThumb}" width="${w}" height="${h}" /></svg>`;
      return { rawSvg: fallback, isEmbeddedFallback: true };
    }
    svgCache.set(item.svgUrl, text);
    return { rawSvg: text, isEmbeddedFallback: false };
  } catch {
    const w = item.width || 200;
    const h = item.height || 200;
    const hiResThumb = upgradeThumbWidth(item.thumbUrl, 1024);
    const fallback = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><image href="${hiResThumb}" width="${w}" height="${h}" /></svg>`;
    return { rawSvg: fallback, isEmbeddedFallback: true };
  }
}
