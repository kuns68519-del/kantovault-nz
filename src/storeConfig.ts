export const STORE_CONFIG = {
  storeName: 'KantoVault NZ',
  legalName: 'KantoVault NZ Studio',
  domain: 'https://www.kantovault.store',
  supportEmail: 'supportagent@kantovault.store',
  address: {
    street: '42 Ponsonby Road, Grey Lynn',
    city: 'Auckland',
    region: 'Auckland',
    postcode: '1021',
    country: 'New Zealand',
    countryCode: 'NZ',
  },
  hours: 'Monday – Friday, 9:00 AM – 5:00 PM NZT',
  shipping: {
    freeThresholdNzd: 100,
    flatRateNzd: 10,
    currency: 'NZD',
    handlingDaysMin: 0,
    handlingDaysMax: 1,
    transitDaysMin: 1,
    transitDaysMax: 3,
    carrier: 'Tracked NZ Courier',
    cutoffTime: '2:00 PM NZT',
  },
  returns: {
    windowDays: 30,
    condition: 'Unused, uninstalled and in original manufacturer packaging',
    returnShippingResponsibility: 'Customer responsibility for change-of-mind returns; free for faulty or damaged items',
    restockingFeeNzd: 0,
    refundDays: '3–5 business days',
  },
  paymentMethods: [
    'Credit & debit card (Visa, Mastercard, American Express) via Stripe secure checkout',
  ],
  adminApiUrl: 'https://kantovault-admin.vercel.app',
  googleAds: {
    // Google tag ID configured in index.html ("KantoVault NZ Google Ads account", 527-218-7991)
    ids: ['AW-18652345502', 'AW-18633414299', 'AW-18656803754'],
    // Purchase conversion action "Achat" in account 527-218-7991
    purchaseSendTo: ['AW-18652345502/fCirCKKK_dIdEJ7pkL5F', 'AW-18633414299/40kCCO_ti9QdEJutjbVF', 'AW-18656803754/zgBbCLbn2NQdEKr3oMBF'],
  },
  // Christmas Bundle Offer: an extra 30% off the order (merchandise subtotal) when the bag holds 2 or more items.
  // Also published in checkout-catalog.json so the checkout server applies exactly the same rule.
  christmasOffer: {
    name: 'Christmas Bundle Offer',
    /** Extra percentage off the merchandise subtotal (shipping excluded) once the bag holds minItems or more items */
    percentOff: 30,
    minItemPriceNzd: 0,
    minItems: 2,
    start: '2026-12-19T00:00:00+13:00',
    end: '2026-12-26T23:59:59+13:00',
    endLabel: '26 December 2026',
  },
} as const;
