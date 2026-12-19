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
    // Google tag IDs configured in index.html (one per Google Ads account)
    ids: ['AW-18635253400', 'AW-18645096148'],
    // Purchase conversion actions: account "kantovault" + "KantoVault NZ Google Ads account 2" (683-823-5874)
    purchaseSendTo: ['AW-18635253400/SyC7CL2yvs8dEJjN_bVF', 'AW-18645096148/SbABCPuNmtAdENSt1rpF'],
  },
} as const;
