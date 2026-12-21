import { APPLIANCE_ERA, BEAUTY_ERA, type EraFilter } from './productUtils';

// Category landing pages (/heat-pumps, /beauty-tech, /home-appliances).
// Shared by the app (intro header + filtered catalogue) and vite.config.ts (prerendered SEO HTML + sitemap).
export interface Collection {
  path: string;
  era: EraFilter;
  title: string;
  kicker: string;
  intro: string;
  points: string[];
  seoTitle: string;
  seoDescription: string;
}

export const COLLECTIONS: Collection[] = [
  {
    path: '/heat-pumps',
    era: 'Heat Pumps',
    title: 'Heat Pumps & Air Conditioning',
    kicker: 'Daikin · Supply only · 10% off',
    intro:
      'Daikin split system heat pumps, multi-split indoor units and VRV outdoor units for New Zealand homes and light commercial spaces — 10% off with clear NZD pricing. Heat pumps are sold supply only; installation must be carried out by a licensed refrigeration/air-conditioning technician and a registered electrician.',
    points: ['Brand-new Daikin units', 'Supply only — install by a licensed tech', 'Freight & tracked delivery NZ-wide'],
    seoTitle: 'Daikin Heat Pumps NZ — 10% Off, Supply Only | KantoVault NZ',
    seoDescription:
      'Shop Daikin split system heat pumps, multi-split and VRV units in New Zealand — 10% off with clear NZD pricing. Supply only, brand new, delivered nationwide from Auckland.',
  },
  {
    path: '/beauty-tech',
    era: BEAUTY_ERA,
    title: 'Beauty Tech & Skincare',
    kicker: 'Genuine devices · 10% off',
    intro:
      'Genuine LED light therapy masks, microcurrent and facial toning devices, body & wellness tech, device attachments and skincare from NuFACE, FOREO, LYMA, Therabody, Dr. Dennis Gross Skincare, MZ Skin and more — 10% off and delivered across New Zealand.',
    points: ['Genuine, brand-new devices', 'Compatibility shown on attachments', 'Tracked NZ-wide delivery'],
    seoTitle: 'Beauty Tech NZ — NuFACE, FOREO, LYMA & LED Masks, 10% Off | KantoVault NZ',
    seoDescription:
      'Shop genuine beauty tech in New Zealand: NuFACE microcurrent, FOREO, LYMA, Therabody, LED light therapy masks and skincare — 10% off with NZD pricing and tracked delivery.',
  },
  {
    path: '/home-appliances',
    era: APPLIANCE_ERA,
    title: 'Home Appliances & Smart Home',
    kicker: 'Leading brands · 10% off',
    intro:
      'Fridges & freezers, kitchen machines, vacuums & robot vacuums, microwaves, air fryers, coffee machines, smart home security and audio from Bosch, Siemens, Samsung, LG, Liebherr, Miele, KitchenAid, Dyson and more — 10% off. Some appliances are European-specification models, so please check the plug type, voltage and specifications on each listing.',
    points: ['Genuine, brand-new appliances', 'Specs & dimensions on every listing', 'Freight for large items NZ-wide'],
    seoTitle: 'Home Appliances NZ — Bosch, Samsung, Dyson & More, 10% Off | KantoVault NZ',
    seoDescription:
      'Shop fridges, kitchen machines, vacuums, air fryers, coffee machines and smart home tech from Bosch, Samsung, LG, Dyson, KitchenAid and more in New Zealand — 10% off.',
  },
];

export function collectionForPath(path: string): Collection | undefined {
  return COLLECTIONS.find((c) => c.path === path);
}

export function pathForEra(era: EraFilter): string | undefined {
  return COLLECTIONS.find((c) => c.era === era)?.path;
}
