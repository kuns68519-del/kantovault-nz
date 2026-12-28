import type { CategoryGroup, GroupFilter } from './productUtils';

// Category landing pages: /home-appliances (all appliances) plus one page per category group.
// Shared by the app (intro header + filtered catalogue) and vite.config.ts (prerendered SEO HTML + sitemap).
export interface Collection {
  path: string;
  group: GroupFilter;
  title: string;
  kicker: string;
  intro: string;
  points: string[];
  seoTitle: string;
  seoDescription: string;
}

const PLUG_NOTE =
  'Some appliances are European-specification models, so please check the plug type, voltage and specifications on each listing.';

export const ALL_APPLIANCES_PATH = '/home-appliances';

export const COLLECTIONS: Collection[] = [
  {
    path: ALL_APPLIANCES_PATH,
    group: 'All',
    title: 'Home Appliances & Smart Home',
    kicker: 'Leading brands · 10% off',
    intro: `Fridges & freezers, kitchen machines, microwaves, air fryers, coffee machines, vacuums & robot vacuums, laundry & air care, and smart home security and audio from Bosch, Siemens, Samsung, LG, Liebherr, Miele, KitchenAid, Dyson and more — 10% off. ${PLUG_NOTE}`,
    points: ['Genuine, brand-new appliances', 'Specs & dimensions on every listing', 'Freight for large items NZ-wide'],
    seoTitle: 'Home Appliances NZ — Bosch, Samsung, Dyson & More, 10% Off | KantoVault NZ',
    seoDescription:
      'Shop fridges, kitchen machines, vacuums, air fryers, coffee machines and smart home tech from Bosch, Samsung, LG, Dyson, KitchenAid and more in New Zealand — 10% off.',
  },
  {
    path: '/fridges-freezers',
    group: 'Fridges & Freezers',
    title: 'Fridges & Freezers',
    kicker: 'Liebherr · Bosch · Samsung · LG · 10% off',
    intro: `Fridge freezers, side-by-side, built-in and compact fridges from Liebherr, Bosch, Samsung, LG, Siemens, Haier, Gorenje and more — 10% off with clear NZD pricing and nationwide delivery from Auckland. ${PLUG_NOTE}`,
    points: ['Genuine, brand-new appliances', 'Specs & dimensions on every listing', 'Freight for large items NZ-wide'],
    seoTitle: 'Fridges & Freezers NZ — Liebherr, Bosch, Samsung & LG, 10% Off | KantoVault NZ',
    seoDescription:
      'Shop fridge freezers, side-by-side, built-in and compact fridges from Liebherr, Bosch, Samsung, LG and Siemens in New Zealand — 10% off with NZD pricing and delivery from Auckland.',
  },
  {
    path: '/kitchen-appliances',
    group: 'Kitchen Appliances',
    title: 'Kitchen Appliances',
    kicker: 'KitchenAid · Magimix · Ninja · Kenwood · 10% off',
    intro: `Food processors, stand mixers and multifunction kitchen machines, microwaves, air fryers, espresso machines and coffee grinders, and built-in appliances from KitchenAid, Magimix, Ninja, Kenwood, Vorwerk, La Marzocco, Bosch and more — 10% off with clear NZD pricing and nationwide delivery from Auckland. ${PLUG_NOTE}`,
    points: ['Genuine, brand-new appliances', 'Specs & dimensions on every listing', 'Tracked NZ-wide delivery'],
    seoTitle: 'Kitchen Appliances NZ — KitchenAid, Magimix, Ninja & More, 10% Off | KantoVault NZ',
    seoDescription:
      'Shop food processors, stand mixers, kitchen machines, microwaves, air fryers and coffee machines from KitchenAid, Magimix, Ninja, Kenwood and more in New Zealand — 10% off.',
  },
  {
    path: '/vacuums',
    group: 'Vacuums & Floor Care',
    title: 'Vacuums & Floor Care',
    kicker: 'Dyson · Miele · AEG · Bosch · 10% off',
    intro: `Cordless, cylinder and robot vacuums plus a carpet & upholstery cleaner from Dyson, Miele, AEG, Bosch, Sebo, Kärcher, Roborock, Ecovacs, Vorwerk and more — 10% off with clear NZD pricing and nationwide delivery from Auckland. ${PLUG_NOTE}`,
    points: ['Genuine, brand-new appliances', 'Specs & dimensions on every listing', 'Tracked NZ-wide delivery'],
    seoTitle: 'Vacuums & Robot Vacuums NZ — Dyson, Miele, AEG & More, 10% Off | KantoVault NZ',
    seoDescription:
      'Shop cordless, cylinder and robot vacuums from Dyson, Miele, AEG, Bosch, Roborock, Ecovacs and more in New Zealand — 10% off with NZD pricing and delivery from Auckland.',
  },
  {
    path: '/smart-home',
    group: 'Smart Home & Security',
    title: 'Smart Home & Security',
    kicker: 'eufy · Reolink · TP-Link · Bose · 10% off',
    intro: `Security cameras, video doorbells and home bases, smart speakers and home audio, smart home hubs, lighting and computer accessories from Anker eufy, Reolink, TP-Link Tapo, Ring, Bosch, Bose, Denon, Philips and more — 10% off with clear NZD pricing and nationwide delivery from Auckland. ${PLUG_NOTE}`,
    points: ['Genuine, brand-new products', 'Full specifications on every listing', 'Tracked NZ-wide delivery'],
    seoTitle: 'Smart Home & Security NZ — eufy, Reolink, TP-Link & Bose, 10% Off | KantoVault NZ',
    seoDescription:
      'Shop security cameras, video doorbells, smart speakers and smart home tech from Anker eufy, Reolink, TP-Link Tapo, Ring, Bose and Denon in New Zealand — 10% off.',
  },
  {
    path: '/laundry-air-care',
    group: 'Laundry & Air Care',
    title: 'Laundry & Air Care',
    kicker: 'Laurastar · Philips · Samsung · De’Longhi · 10% off',
    intro: `A steam generator iron and an ironing system, a clothing care cabinet, an air purifier and portable air conditioners from Laurastar, Philips, Samsung, De’Longhi and Midea — 10% off with clear NZD pricing and nationwide delivery from Auckland. ${PLUG_NOTE}`,
    points: ['Genuine, brand-new appliances', 'Specs & dimensions on every listing', 'Freight for large items NZ-wide'],
    seoTitle: 'Laundry & Air Care NZ — Laurastar, Philips, Samsung & More, 10% Off | KantoVault NZ',
    seoDescription:
      'Shop steam generator irons, ironing systems, clothing care, air purifiers and portable air conditioners from Laurastar, Philips, Samsung, De’Longhi and Midea in New Zealand — 10% off.',
  },
];

export function collectionForPath(path: string): Collection | undefined {
  return COLLECTIONS.find((c) => c.path === path);
}

/** Landing page for a category group ('All' → /home-appliances). */
export function pathForGroup(group: GroupFilter): string {
  return COLLECTIONS.find((c) => c.group === group)?.path ?? ALL_APPLIANCES_PATH;
}

/** Category group landing pages only (excludes the all-appliances page), in navigation order. */
export const GROUP_COLLECTIONS = COLLECTIONS.filter(
  (c): c is Collection & { group: CategoryGroup } => c.group !== 'All'
);
