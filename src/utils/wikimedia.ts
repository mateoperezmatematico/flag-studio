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

export interface WikimediaCategory {
  id: string;
  label: string;
  titles?: string[];
  searchQuery?: string;
}

export const WIKIMEDIA_CATEGORIES: WikimediaCategory[] = [
  {
    id: 'national-flags',
    label: 'National Flags',
    titles: [
      'File:Flag_of_the_United_Kingdom.svg',
      'File:Flag_of_the_United_States.svg',
      'File:Flag_of_France.svg',
      'File:Flag_of_Germany.svg',
      'File:Flag_of_Japan.svg',
      'File:Flag_of_Canada.svg',
      'File:Flag_of_Brazil.svg',
      'File:Flag_of_Switzerland.svg',
      'File:Flag_of_Sweden.svg',
      'File:Flag_of_Norway.svg',
      'File:Flag_of_Spain.svg',
      'File:Flag_of_Portugal.svg',
      'File:Flag_of_Mexico.svg',
      'File:Flag_of_South_Korea.svg',
      'File:Flag_of_India.svg',
      'File:Flag_of_Greece.svg',
    ],
  },
  {
    id: 'coats-of-arms',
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
    label: 'Heraldic Shields',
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
  {
    id: 'country-maps',
    label: 'Country Maps',
    searchQuery: 'blank map silhouette',
  },
  {
    id: 'historical-flags',
    label: 'Historical Flags',
    titles: [
      'File:Flag_of_the_Holy_Roman_Empire_(1400-1806).svg',
      'File:Royal_Standard_of_Scotland.svg',
      'File:Flag_of_Burgundy_Cross.svg',
      'File:Flag_of_Venice.svg',
      'File:Flag_of_the_Dutch_Republic.svg',
      'File:Flag_of_Prussia_(1892-1918).svg',
      'File:Betsy_Ross_flag.svg',
      'File:Flag_of_the_Roman_Empire.svg',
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
    // Guard against ultra-huge >4.5MB detailed vector coats of arms exhausting storage/memory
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
