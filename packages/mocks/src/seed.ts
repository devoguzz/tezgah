import {
  createMoney,
  createPrefixedUlid,
  toIsoUtcString,
  type Address,
  type AuditEvent,
  type CarrierCode,
  type Category,
  type CurrencyCode,
  type Customer,
  type InventoryLevel,
  type Membership,
  type Order,
  type OrderLine,
  type OrderStatus,
  type Payment,
  type PaymentProvider,
  type Product,
  type ProductStatus,
  type Refund,
  type RefundReason,
  type Shipment,
  type StockReservation,
  type Tenant,
  type User,
  type Variant,
} from '@tezgah/contracts';

/**
 * Mulberry32 deterministic PRNG so every invocation with the same integer seed
 * produces the exact same sequence of numbers across all OS/Node environments.
 */
export function createSeededRng(seed = 20261128): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface TenantSeedStatistics {
  tenantId: string;
  slug: string;
  name: string;
  currency: CurrencyCode;
  productsCount: number;
  variantsCount: number;
  customersCount: number;
  ordersCount: number;
  refundsCount: number;
  shipmentsCount: number;
  statusDistribution: Record<OrderStatus, number>;
}

export interface MockDatabaseSnapshot {
  tenants: Tenant[];
  users: User[];
  memberships: Membership[];
  categories: Category[];
  products: Product[];
  inventoryLevels: InventoryLevel[];
  reservations: StockReservation[];
  customers: Customer[];
  orders: Order[];
  payments: Payment[];
  refunds: Refund[];
  shipments: Shipment[];
  auditEvents: AuditEvent[];
  stats: TenantSeedStatistics[];
}

const TR_FIRST_NAMES = [
  'Zeynep',
  'Ahmet',
  'Defne',
  'Emre',
  'Seda',
  'Caner',
  'Gülşen',
  'Hakan',
  'Pınar',
  'Oğuzhan',
  'Elif',
  'Mert',
  'Ayşe',
  'Burak',
  'Ceren',
  'Kerem',
  'Derya',
  'Sinan',
  'Yasemin',
  'Tolga',
];

const TR_LAST_NAMES = [
  'Karahan',
  'Çeliktaş',
  'Sarıoğlu',
  'Yıldırım',
  'Aydın',
  'Bozok',
  'Erdem',
  'Vural',
  'Köksal',
  'Tekin',
  'Kurtuluş',
  'Demirci',
  'Aksoy',
  'Şahin',
  'Korkmaz',
  'Özkan',
  'Yücel',
  'Polat',
  'Arslan',
  'Güler',
];

const TR_LOCATIONS = [
  {
    city: 'İstanbul',
    district: 'Kadıköy',
    neighborhood: 'Caferağa Mahallesi',
    street: 'Moda Caddesi',
    postalCode: '34710',
  },
  {
    city: 'İstanbul',
    district: 'Beşiktaş',
    neighborhood: 'Vişnezade Mahallesi',
    street: 'Süleyman Seba Caddesi',
    postalCode: '34357',
  },
  {
    city: 'İstanbul',
    district: 'Üsküdar',
    neighborhood: 'Kuzguncuk Mahallesi',
    street: 'İcadiye Caddesi',
    postalCode: '34674',
  },
  {
    city: 'İzmir',
    district: 'Urla',
    neighborhood: 'İskele Mahallesi',
    street: 'Liman Caddesi',
    postalCode: '35430',
  },
  {
    city: 'İzmir',
    district: 'Karşıyaka',
    neighborhood: 'Bostanlı Mahallesi',
    street: 'Cemal Gürsel Caddesi',
    postalCode: '35590',
  },
  {
    city: 'Ankara',
    district: 'Çankaya',
    neighborhood: 'Kavaklıdere Mahallesi',
    street: 'Tunalı Hilmi Caddesi',
    postalCode: '06680',
  },
  {
    city: 'Bursa',
    district: 'Nilüfer',
    neighborhood: 'Fethiye Mahallesi',
    street: 'FSM Bulvarı',
    postalCode: '16140',
  },
  {
    city: 'Antalya',
    district: 'Muratpaşa',
    neighborhood: 'Şirinyalı Mahallesi',
    street: 'İsmet Gökşen Caddesi',
    postalCode: '07160',
  },
  {
    city: 'Eskişehir',
    district: 'Tepebaşı',
    neighborhood: 'Hoşnudiye Mahallesi',
    street: 'İsmet İnönü 1. Caddesi',
    postalCode: '26130',
  },
  {
    city: 'Muğla',
    district: 'Bodrum',
    neighborhood: 'Yalıkavak Mahallesi',
    street: 'Çökertme Caddesi',
    postalCode: '48990',
  },
];

const DE_FIRST_NAMES = [
  'Lukas',
  'Hannah',
  'Maximilian',
  'Sophie',
  'Leon',
  'Klara',
  'Felix',
  'Johanna',
  'Jonas',
  'Lena',
  'Deniz',
  'Leyla',
  'Tayfun',
  'Aylin',
  'Moritz',
  'Charlotte',
  'Niklas',
  'Amelie',
  'Tobias',
  'Miriam',
];

const DE_LAST_NAMES = [
  'Weber',
  'Schneider',
  'Fischer',
  'Meyer',
  'Wagner',
  'Becker',
  'Hoffmann',
  'Schäfer',
  'Yılmaz',
  'Kaya',
  'Richter',
  'Klein',
  'Wolf',
  'Schröder',
  'Neumann',
  'Braun',
  'Zimmermann',
  'Krüger',
  'Hartmann',
  'Şimşek',
];

const DE_LOCATIONS = [
  { city: 'Berlin', street: 'Oranienstraße', postalCode: '10999' },
  { city: 'Berlin', street: 'Kastanienallee', postalCode: '10435' },
  { city: 'Berlin', street: 'Bergmannstraße', postalCode: '10961' },
  { city: 'München', street: 'Hohenzollernstraße', postalCode: '80801' },
  { city: 'Hamburg', street: 'Schanzenstraße', postalCode: '20357' },
  { city: 'Köln', street: 'Venloer Straße', postalCode: '50823' },
  { city: 'Frankfurt am Main', street: 'Berger Straße', postalCode: '60316' },
  { city: 'Stuttgart', street: 'Tübinger Straße', postalCode: '70178' },
  { city: 'Düsseldorf', street: 'Lorettostraße', postalCode: '40219' },
  { city: 'Leipzig', street: 'Karl-Liebknecht-Straße', postalCode: '04275' },
];

const AYVALIK_PRODUCT_BASES = [
  {
    catSlug: 'erken-hasat-zeytinyagi',
    catName: 'Erken Hasat Soğuk Sıkım Zeytinyağı',
    prefix: 'AYV-EH',
    vat: 1,
    titles: [
      'Cunda Tek Bahçe Erken Hasat Soğuk Sıkım Zeytinyağı',
      'Küçükköy Asırlık Ağaçlar Filtresiz Erken Hasat Zeytinyağı',
      'Altınova İlk Sıkım Polifenol Zengini Natürel Sızma Zeytinyağı',
      'Gömeç Dağ Bahçesi Soğuk Sıkım Erken Hasat Zeytinyağı',
      'Kozak Yaylası Yamaç Hasadı Natürel Sızma Zeytinyağı',
      'Ayvalık Taş Baskı Geleneksel Erken Hasat Zeytinyağı',
      'Edremit Körfezi Ekim Başı Yeşil Hasat Zeytinyağı',
      'Mutluköy Organik Sertifikalı Erken Hasat Zeytinyağı',
      'Çamlık Mevkii Tek Parsel Soğuk Sıkım Zeytinyağı',
      'Sarımsaklı Rüzgarlı Sırtlar Erken Hasat Zeytinyağı',
      'Kazdağları Eteği Yüksek Rakım Erken Hasat Zeytinyağı',
      'Madra Dağı Kuzey Yamaç Soğuk Sıkım Zeytinyağı',
    ],
    variants: [
      { title: '500 ml Koyu Cam Şişe', baseMinor: 68000, weight: 920 },
      { title: '2 L Silindir Teneke', baseMinor: 215000, weight: 2250 },
      { title: '5 L Aile Boyu Teneke', baseMinor: 465000, weight: 5400 },
    ],
  },
  {
    catSlug: 'olgun-hasat-zeytinyagi',
    catName: 'Olgun Hasat Mutfak Zeytinyağı',
    prefix: 'AYV-OH',
    vat: 1,
    titles: [
      'Ayvalık Olgun Hasat Yumuşak İçim Sızma Zeytinyağı',
      'Geleneksel Mutfak Serisi Natürel Sızma Zeytinyağı',
      'Kasım Sonu Hasadı Sıcak Yemeklik Sızma Zeytinyağı',
      'Ege Sofrası Dengeli Aroma Natürel Sızma Zeytinyağı',
      'Taş Değirmen Olgun Hasat Sızma Zeytinyağı',
      'Ayvalık Kooperatif Seçkisi Olgun Hasat Zeytinyağı',
      'Körfez Harman Serisi Günlük Sızma Zeytinyağı',
      'Zeytinliköy Klasik Hasat Natürel Sızma Zeytinyağı',
      'Ege Zeytin Bahçeleri Olgun Sıkım Zeytinyağı',
      'Anadolu Sofralık Olgun Hasat Zeytinyağı',
    ],
    variants: [
      { title: '1 L Cam Şişe', baseMinor: 95000, weight: 1450 },
      { title: '3 L Teneke', baseMinor: 255000, weight: 3300 },
    ],
  },
  {
    catSlug: 'sofralik-zeytin',
    catName: 'Sofralık Doğal Fermente Zeytin',
    prefix: 'AYV-ZYT',
    vat: 1,
    titles: [
      'Ayvalık Kırma Yeşil Zeytin Dağ Kekikli',
      'Doğal Fermente Sele Siyah Zeytin Az Tuzlu',
      'Çizik Pembe Ayvalık Zeytini Limon Dilimli',
      'Biberiye ve Sarımsaklı Marine Yeşil Zeytin',
      'Edremit Yuvarlama Siyah Zeytin Zeytinyağlı',
      'Kaya Tuzunda Dinlendirilmiş Izgara Yeşil Zeytin',
      'Cunda Usulü Kekik ve Pul Biberli Kırma Zeytin',
      'Dolgulu Bademli Yeşil Sofralık Zeytin',
      'Erken Hasat Halhalı Kırma Yeşil Zeytin',
      'Geleneksel Küp Fermente Siyah Sele Zeytini',
    ],
    variants: [
      { title: '650 g Cam Kavanoz', baseMinor: 36000, weight: 980 },
      { title: '1500 g Vakumlu Pet', baseMinor: 74000, weight: 1700 },
    ],
  },
  {
    catSlug: 'dogal-zeytinyagi-sabunu',
    catName: 'Geleneksel Kazan Zeytinyağı Sabunu',
    prefix: 'AYV-SBN',
    vat: 20,
    titles: [
      'Geleneksel Kazan Zeytinyağı Sabunu El Kesimi',
      'Defne ve Biberiye Özlü Doğal Zeytinyağı Sabunu',
      'Lavanta Yağlı Soğuk Proses Zeytinyağı Sabunu',
      'Keçi Sütlü ve Saf Zeytinyağlı Banyo Sabunu',
      'Çam Katranlı ve Zeytinyağlı Saç Bakım Sabunu',
      'Kantaron Özlü Onarıcı Doğal Zeytinyağı Sabunu',
      'Adaçayı ve Kil İçerikli Arındırıcı Zeytinyağı Sabunu',
      'Portakal Çiçeği ve Saf Zeytinyağı Kalıp Sabun',
      'Cunda Rüzgarı Deniz Tuzlu Peeling Sabunu',
      'Kokusu Doğal Saf Bebek Zeytinyağı Sabunu',
    ],
    variants: [
      { title: '4 x 125 g Kraft Kutu', baseMinor: 44000, weight: 540 },
      { title: '8 x 125 g Atölye Paketi', baseMinor: 82000, weight: 1080 },
    ],
  },
];

const AVANOS_PRODUCT_BASES = [
  {
    catSlug: 'el-yapimi-sofra-seramigi',
    catName: 'El Yapımı Sofra Seramiği',
    prefix: 'AVN-SFR',
    vat: 20,
    titles: [
      'Kızılırmak Toprağı El Torna Çukur Yemek Tabağı',
      'Hitit Güneşi Kabartmalı Seramik Servis Tabağı',
      'Avanos Kırmızı Çamur Sırlı Kahvaltı Seti',
      'Kapadokya Bazalt Sırlı Makarna ve Salata Kasesi',
      'El Boyaması Kobalt Mavi Çintemani Meze Tabağı',
      'Mat Kül Sırlı Şef Sunum Tabağı',
      'Doğal Toprak Dokulu Çorba ve Ramen Kasesi',
      'Geleneksel Avanos Mercan Sırlı Kayık Tabak',
      'Zümrüt Yeşili Çatlak Sırlı Tatlı Tabağı',
      'Anadolu Motifli El İşi Zeytinlik ve Sosluk',
      'Torna İzi Bırakılmış Rustik Servis Plakası',
      'Fırınlanmış Taş Çamur Peynir Sunum Tepsisi',
    ],
    variants: [
      { title: 'Tekli 26 cm', baseMinor: 78000, eurMinor: 2400, weight: 740 },
      { title: '4 Kişilik Takım', baseMinor: 285000, eurMinor: 8600, weight: 2960 },
    ],
  },
  {
    catSlug: 'kahve-ve-cay-seramigi',
    catName: 'Kahve ve Çay Seramiği',
    prefix: 'AVN-KHV',
    vat: 20,
    titles: [
      'El Yapımı Taş Çamur Türk Kahvesi Fincan İkilisi',
      'Peri Bacası Formlu Kulpsuz Espresso Bardağı',
      'Avanos Kili Sırsız Dış Yüzeyli Filtre Kahve Kupası',
      'Bakır Oksit Sırlı El Torna Demlik',
      'Ürgüp Bağları Serisi Seramik Şarap ve Su Karafı',
      'Benekli Krem Sırlı Cappuccino Fincanı',
      'Anadolu Toprakları El Yapımı Matcha Kasesi',
      'Odun Fırını Kül Sırlı Çay Bardağı Seti',
      'İnce Cidarlı Porselen Çamur Tadım Fincanı',
      'Usta İmzalı Koleksiyonluk Seramik Cezve Tabağı',
      'Kapadokya Sabahı Çift Renk Sırlı Mug',
      'Geleneksel İznik Yeşili Kahve Sunum Seti',
    ],
    variants: [
      { title: '2 Kişilik Kutu', baseMinor: 64000, eurMinor: 1950, weight: 480 },
      { title: '6 Kişilik Özel Ahşap Kutu', baseMinor: 175000, eurMinor: 5400, weight: 1450 },
    ],
  },
  {
    catSlug: 'dekoratif-vazo-ve-kup',
    catName: 'Dekoratif Vazo ve Güveç',
    prefix: 'AVN-VZO',
    vat: 20,
    titles: [
      'Geleneksel Avanos Çift Kulplu Hitit Şarap Testisi',
      'Kızılırmak Kili Sırrı İçi Fırın Güveç Tenceresi',
      'Minimalist Ham Toprak Kuru Çiçek Vazosu',
      'Selçuklu Yıldızı İşlemeli Duvar Tabağı (32 cm)',
      'El Torna Yüksek Boyunlu Zeytin Dalı Vazosu',
      'Kapadokya Tüf Dokulu Masaüstü Buhurdanlık',
      'Toprak Fırın Sırlı Kapaklı Tandır Güveci',
      'Antik Amfora Formlu Bahçe ve Salon Küpü',
      'El Oyması Kafesli Seramik Mumluk',
      'Avanos Usta İşi Seramik Sürahi',
    ],
    variants: [
      { title: 'Orta Boy (24 cm)', baseMinor: 125000, eurMinor: 3800, weight: 1650 },
      { title: 'Büyük Boy (36 cm)', baseMinor: 210000, eurMinor: 6400, weight: 2800 },
    ],
  },
  {
    catSlug: 'atolye-ve-sofra-aksesuarlari',
    catName: 'Sofra Aksesuarları',
    prefix: 'AVN-AKS',
    vat: 20,
    titles: [
      'Seramik Zeytinyağı ve Sirke Şişesi Mantar Tıpalı',
      'El Yapımı Seramik Tuzluk ve Değirmen Altlığı',
      'Toprak Sıvı Sabunluk ve Banyo Seti',
      'Kapadokya Kili Kaşıklık ve Tezgah Düzenleyici',
      'El Boyaması Nar Formlu Bereket Obje Seti',
      'Seramik Tütsülük ve Kül Yakalayıcı Kayık',
      'Torna Çekimi Seramik Peçete Halkası (6 Adet)',
      'Doğal Taş Sırlı Tereyağlık ve Peynir Kubbesi',
    ],
    variants: [{ title: 'Standart Atölye Boyu', baseMinor: 52000, eurMinor: 1600, weight: 620 }],
  },
];

const BERLIN_PRODUCT_BASES = [
  {
    catSlug: 'anatolian-cheeses-antipasti',
    catName: 'Anatolian Cheeses & Antipasti',
    prefix: 'BER-CHS',
    vat: 7,
    titles: [
      'Ezine Aged Sheep & Goat White Cheese in Brine (PDO)',
      'Kars Aged Gruyère (Gravyer) Artisanal Wheel Cut',
      'Erzincan Tulum Cheese Matured in Mountain Herbs',
      'Trakya Old Kashkaval (Eski Kaşar) 12-Month Reserve',
      'Antakya Sürk Spiced Thyme & Chili Cheese Balls',
      'Sun-Dried Urla Artichoke Hearts in Cold-Pressed Olive Oil',
      'Chargrilled Florina Red Peppers with Garlic & Herbs',
      'Aegean Stuffed Vine Leaves with Pine Nuts & Currants',
      'Smoked Aubergine Purée (Köz Patlıcan) Glass Jar',
      'Marinated Bergama Tulum with Crushed Walnuts',
      'Mihaliç Aged Salted Sheep Cheese Block',
      'Van Herbed Otlu Peynir Traditional Brine Cut',
    ],
    variants: [
      { title: '400 g Vacuum Pack', baseMinor: 1190, weight: 440 },
      { title: '900 g Deli Tin', baseMinor: 2350, weight: 980 },
    ],
  },
  {
    catSlug: 'charcuterie-spices',
    catName: 'Pastırma, Sucuk & Heritage Spices',
    prefix: 'BER-CHR',
    vat: 7,
    titles: [
      'Kayseri Air-Dried Beef Pastırma with Çemen Crust',
      'Artisanal Fermented Beef Sucuk with Cumin & Garlic',
      'Şanlıurfa Isot Smoked Dark Chili Flakes (Sun-Cured)',
      'Gaziantep Wild Sumac Berries Coarse Ground',
      'Maraş Mild Silk Red Pepper Flakes (Pul Biber)',
      'Kazdağı Wild Mountain Oregano Bundles',
      'Isparta Culinary Dried Rose Petals',
      'Kastamonu Black Garlic Fermented Cloves',
      'Mardin Zahter Roasted Thyme & Sesame Breakfast Blend',
      'Kayseri Çemensiz Filet Pastırma Thin Sliced',
    ],
    variants: [
      { title: '250 g Deli Pack', baseMinor: 1450, weight: 280 },
      { title: '500 g Gastro Pack', baseMinor: 2690, weight: 550 },
    ],
  },
  {
    catSlug: 'honey-tahini-sweets',
    catName: 'Raw Honey, Tahini & Confectionery',
    prefix: 'BER-HNY',
    vat: 7,
    titles: [
      'Hakkari High-Altitude Raw Karakovan Honeycomb',
      'Muğla Pine Forest Raw Honey (Çam Balı)',
      'Bozkır Double-Roasted Stone-Milled Sesame Tahini',
      'Zile Artisanal Whipped Grape Molasses (Pekmez)',
      'Gaziantep Early Harvest Baklava Pistachio Paste',
      'Safranbolu Saffron & Double-Roasted Pistachio Lokum',
      'Aydın Dried Fig & Walnut Roll (İncir Uyutması)',
      'Rize Anzer Plateau Blossom Raw Honey Reserve',
      'Antalya Artisanal Bitter Orange Peel Preserve',
      'Bursa Candied Chestnut (Kestane Şekeri) Glass Jar',
    ],
    variants: [
      { title: '450 g Glass Jar', baseMinor: 1650, weight: 720 },
      { title: '850 g Family Jar', baseMinor: 2890, weight: 1250 },
    ],
  },
  {
    catSlug: 'roastery-tea-grains',
    catName: 'Specialty Turkish Coffee, Tea & Grains',
    prefix: 'BER-CFE',
    vat: 7,
    titles: [
      'Berlin Kreuzberg Copper-Roast Fine Turkish Coffee',
      'Mardin Cardamom-Infused Dibek Stone-Ground Coffee',
      'Rize First-Flush May Harvest Loose Leaf Black Tea',
      'Kars Heirloom Kavılca Emmer Wheat Whole Grain',
      'Gaziantep Sun-Dried Coarse Firik Smoked Bulgur',
      'Trakya Osmancık Baldo Pilaf Rice Canvas Sack',
      'Aegean Wild Sage & Linden Blossom Winter Herbal Tea',
      'Anatolian Red Lentil & Mint Soup Blend',
      'bodrum Mandarin Peel & Earl Grey Loose Tea',
      'Hand-Hammered Solid Copper Cezve (3 Cups)',
    ],
    variants: [
      { title: '250 g Tin', baseMinor: 980, weight: 320 },
      { title: '1 kg Roastery Bag', baseMinor: 3150, weight: 1050 },
    ],
  },
];

// Reference anchor date: 2026-11-28T09:00:00.000Z
export const SEED_ANCHOR_MS = Date.UTC(2026, 10, 28, 9, 0, 0);
const DAY_MS = 24 * 60 * 60 * 1000;

let cachedSnapshot: MockDatabaseSnapshot | null = null;

export function generateDeterministicSeed(seed = 20261128): MockDatabaseSnapshot {
  if (cachedSnapshot && seed === 20261128) {
    return structuredClone(cachedSnapshot);
  }

  const rng = createSeededRng(seed);
  let idTick = 1000;
  const nextId = <TPrefix extends Parameters<typeof createPrefixedUlid>[0]>(prefix: TPrefix) => {
    idTick += 1;
    return createPrefixedUlid(prefix, {
      timestampMs: SEED_ANCHOR_MS - 365 * DAY_MS + idTick * 1000,
      random: rng,
    });
  };

  const tenantAyvalik: Tenant = {
    id: nextId('ten'),
    slug: 'ayvalik-zeytin-evi',
    name: 'Ayvalık Zeytin & Sabun Evi',
    defaultCurrency: 'TRY',
    supportedCurrencies: ['TRY'],
    defaultLocale: 'tr',
    supportedLocales: ['tr', 'en'],
    theme: { accent: 'forest', headingFont: 'serif' },
    vatSettings: {
      pricesIncludeVat: true,
      defaultRatePercent: 20,
      foodRatePercent: 1,
      taxOffice: 'Ayvalık Vergi Dairesi',
      taxNumber: '1240589312',
    },
    createdAt: '2025-11-01T08:00:00.000Z',
  };

  const tenantAvanos: Tenant = {
    id: nextId('ten'),
    slug: 'avanos-seramik-atolyesi',
    name: 'Avanos Seramik Atölyesi',
    defaultCurrency: 'TRY',
    supportedCurrencies: ['TRY', 'EUR'],
    defaultLocale: 'tr',
    supportedLocales: ['tr', 'en'],
    theme: { accent: 'terracotta', headingFont: 'serif' },
    vatSettings: {
      pricesIncludeVat: true,
      defaultRatePercent: 20,
      foodRatePercent: 10,
      taxOffice: 'Avanos Vergi Dairesi',
      taxNumber: '3910482715',
    },
    createdAt: '2025-11-05T09:30:00.000Z',
  };

  const tenantBerlin: Tenant = {
    id: nextId('ten'),
    slug: 'anatolia-feinkost-berlin',
    name: 'Anatolia Feinkost Berlin',
    defaultCurrency: 'EUR',
    supportedCurrencies: ['EUR'],
    defaultLocale: 'en',
    supportedLocales: ['en', 'tr'],
    theme: { accent: 'navy', headingFont: 'sans' },
    vatSettings: {
      pricesIncludeVat: true,
      defaultRatePercent: 19,
      foodRatePercent: 7,
      taxOffice: 'Finanzamt Friedrichshain-Kreuzberg',
      taxNumber: 'DE319482751',
    },
    createdAt: '2025-11-10T10:00:00.000Z',
  };

  const tenants: Tenant[] = [tenantAyvalik, tenantAvanos, tenantBerlin];

  const users: User[] = [];
  const memberships: Membership[] = [];
  const categories: Category[] = [];
  const products: Product[] = [];
  const inventoryLevels: InventoryLevel[] = [];
  const reservations: StockReservation[] = [];
  const customers: Customer[] = [];
  const orders: Order[] = [];
  const payments: Payment[] = [];
  const refunds: Refund[] = [];
  const shipments: Shipment[] = [];
  const auditEvents: AuditEvent[] = [];
  const stats: TenantSeedStatistics[] = [];

  const tenantConfigs = [
    {
      tenant: tenantAyvalik,
      orderPrefix: 'AYV',
      bases: AYVALIK_PRODUCT_BASES,
      customersTarget: 280,
      ordersTarget: 1560,
      isHarvestSeasonal: true,
      isGerman: false,
      team: [
        {
          name: 'Sinan Kurtuluş',
          email: 'sinan@ayvalikzeytinevi.com.tr',
          role: 'owner' as const,
          title: 'Kurucu & Tadım Uzmanı',
        },
        {
          name: 'Meltem Kurtuluş',
          email: 'meltem@ayvalikzeytinevi.com.tr',
          role: 'admin' as const,
          title: 'Operasyon & Finans Müdürü',
        },
        {
          name: 'Barış Özdemir',
          email: 'baris@ayvalikzeytinevi.com.tr',
          role: 'staff' as const,
          title: 'Depo ve Sevkiyat Sorumlusu',
        },
      ],
    },
    {
      tenant: tenantAvanos,
      orderPrefix: 'AVN',
      bases: AVANOS_PRODUCT_BASES,
      customersTarget: 265,
      ordersTarget: 1520,
      isHarvestSeasonal: false,
      isGerman: false,
      team: [
        {
          name: 'Nevzat Çanakçı',
          email: 'nevzat@avanosseramik.com.tr',
          role: 'owner' as const,
          title: 'Baş Seramik Ustası',
        },
        {
          name: 'Dilara Çanakçı',
          email: 'dilara@avanosseramik.com.tr',
          role: 'admin' as const,
          title: 'İhracat & Koleksiyon Yöneticisi',
        },
        {
          name: 'Kaan Göreme',
          email: 'kaan@avanosseramik.com.tr',
          role: 'staff' as const,
          title: 'Fırın & Paketleme Sorumlusu',
        },
      ],
    },
    {
      tenant: tenantBerlin,
      orderPrefix: 'BER',
      bases: BERLIN_PRODUCT_BASES,
      customersTarget: 310,
      ordersTarget: 1540,
      isHarvestSeasonal: false,
      isGerman: true,
      team: [
        {
          name: 'Tayfun Şimşek',
          email: 'tayfun@anatolia-feinkost.de',
          role: 'owner' as const,
          title: 'Managing Director',
        },
        {
          name: 'Hannah Weber',
          email: 'hannah@anatolia-feinkost.de',
          role: 'admin' as const,
          title: 'Head of Merchandising',
        },
        {
          name: 'Moritz Klein',
          email: 'moritz@anatolia-feinkost.de',
          role: 'staff' as const,
          title: 'Fulfillment & Cold Chain Specialist',
        },
      ],
    },
  ];

  for (const cfg of tenantConfigs) {
    const { tenant } = cfg;
    const tenantUsers: User[] = [];

    // 1. Team Users & Memberships
    for (const member of cfg.team) {
      const user: User = {
        id: nextId('usr'),
        email: member.email,
        fullName: member.name,
        locale: tenant.defaultLocale,
        createdAt: tenant.createdAt,
      };
      users.push(user);
      tenantUsers.push(user);
      memberships.push({
        userId: user.id,
        tenantId: tenant.id,
        role: member.role,
        title: member.title,
        joinedAt: tenant.createdAt,
      });
    }

    // 2. Categories, Products (40-44 per tenant) & Variants
    const tenantProducts: Product[] = [];
    const tenantVariants: Array<{ product: Product; variant: Variant; inventory: InventoryLevel }> =
      [];
    let skuSeq = 100;

    for (const base of cfg.bases) {
      const catId = `cat-${tenant.slug}-${base.catSlug}`;
      categories.push({
        id: catId,
        tenantId: tenant.id,
        slug: base.catSlug,
        name: base.catName,
      });

      for (let idx = 0; idx < base.titles.length; idx += 1) {
        const title = base.titles[idx] ?? base.catName;
        const prdId = nextId('prd');
        const slug = `${base.catSlug}-${idx + 1}`;
        const createdAt = toIsoUtcString(SEED_ANCHOR_MS - (340 - idx * 2) * DAY_MS);

        const prdVariants: Variant[] = base.variants.map((vDef, vIdx) => {
          skuSeq += 1;
          const varId = nextId('var');
          const jitter = Math.round((rng() - 0.5) * 6) * 500;
          const minorAmount = Math.max(
            500,
            vDef.baseMinor + (tenant.defaultCurrency === 'EUR' ? Math.round(jitter / 20) : jitter),
          );
          const variant: Variant = {
            id: varId,
            tenantId: tenant.id,
            productId: prdId,
            sku: `${base.prefix}-${skuSeq}-${vIdx + 1}`,
            title: vDef.title,
            price: createMoney(minorAmount, tenant.defaultCurrency),
            ...('eurMinor' in vDef && typeof vDef.eurMinor === 'number'
              ? { secondaryPrice: createMoney(vDef.eurMinor, 'EUR') }
              : {}),
            weightGrams: vDef.weight,
            barcode: `8690${String(skuSeq).padStart(5, '0')}${String(vIdx + 1).padStart(4, '0')}`,
          };
          return variant;
        });

        const productStatus: ProductStatus =
          idx === base.titles.length - 1 && base.catSlug.length % 2 === 0
            ? 'draft'
            : idx === base.titles.length - 2 && base.catSlug.length % 2 === 1
              ? 'archived'
              : 'active';

        const primarySku = prdVariants[0]?.sku ?? base.prefix;
        const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="12" fill="#eef1f5"/><rect x="16" y="16" width="64" height="44" rx="6" fill="#d8e0ea"/><text x="48" y="78" text-anchor="middle" font-family="monospace" font-size="10" fill="#495057">${primarySku}</text></svg>`;
        const thumbnailDataUri = `data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup)}`;

        const product: Product = {
          id: prdId,
          tenantId: tenant.id,
          categoryId: catId,
          slug,
          title,
          description: `${title} — ${tenant.name} kalite standartlarıyla doğrudan üreticiden tedarik edilmiş, parti numarası izlenebilir orijinal ürün.`,
          status: productStatus,
          vatRatePercent: base.vat,
          originRegion: cfg.isGerman ? 'Anatolia / Berlin Cold Chain' : 'Anadolu / Türkiye',
          images: [
            {
              id: `img-${prdId}-1`,
              url: thumbnailDataUri,
              alt: title,
              isPrimary: true,
              position: 0,
            },
          ],
          options: [
            {
              name: cfg.isGerman ? 'Packung' : 'Ambalaj',
              values: prdVariants.map((v) => v.title),
            },
          ],
          variants: prdVariants.map((v) => ({
            ...v,
            optionValues: {
              [cfg.isGerman ? 'Packung' : 'Ambalaj']: v.title,
            },
          })),
          createdAt,
          updatedAt: createdAt,
        };

        products.push(product);
        tenantProducts.push(product);

        for (const v of prdVariants) {
          const isLowStock = rng() < 0.1;
          const isOutOfStock = tenantProducts.length === 7 && v === prdVariants[0];
          const onHand = isOutOfStock
            ? 0
            : isLowStock
              ? Math.floor(rng() * 8) + 2
              : Math.floor(rng() * 140) + 25;
          const reserved = isOutOfStock || isLowStock ? 0 : Math.floor(rng() * 5);
          const inv: InventoryLevel = {
            tenantId: tenant.id,
            variantId: v.id,
            sku: v.sku,
            onHand,
            reserved,
            available: onHand - reserved,
            lowStockThreshold: 12,
            updatedAt: toIsoUtcString(SEED_ANCHOR_MS - DAY_MS),
          };
          inventoryLevels.push(inv);
          tenantVariants.push({ product, variant: v, inventory: inv });

          if (
            reserved > 0 &&
            tenantProducts.length >= 3 &&
            tenantProducts.length <= 8 &&
            reservations.filter((r) => r.tenantId === tenant.id).length < 6
          ) {
            const minutesLeft = 28 + (tenantProducts.length % 17);
            reservations.push({
              id: `res_${v.id.slice(4, 18)}`,
              tenantId: tenant.id,
              cartId: `crt_${tenant.slug.slice(0, 3)}_${tenantProducts.length}`,
              variantId: v.id,
              quantity: reserved,
              createdAt: toIsoUtcString(SEED_ANCHOR_MS - 4 * 60 * 1000),
              expiresAt: toIsoUtcString(SEED_ANCHOR_MS + minutesLeft * 60 * 1000),
            });
          }
        }
      }
    }

    // 3. Customers (265 - 310 per tenant)
    const tenantCustomers: Customer[] = [];
    for (let cIdx = 0; cIdx < cfg.customersTarget; cIdx += 1) {
      const cusId = nextId('cus');
      let fullName: string;
      let address: Address;
      let phone: string;

      if (cfg.isGerman) {
        const fn = DE_FIRST_NAMES[Math.floor(rng() * DE_FIRST_NAMES.length)] ?? 'Lukas';
        const ln = DE_LAST_NAMES[Math.floor(rng() * DE_LAST_NAMES.length)] ?? 'Weber';
        const loc = DE_LOCATIONS[cIdx % DE_LOCATIONS.length] ?? {
          city: 'Berlin',
          street: 'Oranienstraße',
          postalCode: '10999',
        };
        const houseNo = 10 + (cIdx % 110);
        fullName = `${fn} ${ln}`;
        phone = `+49 30 ${String(2000000 + cIdx * 37)}`;
        address = {
          country: 'DE',
          recipientName: fullName,
          phone,
          line1: `${loc.street} ${houseNo}`,
          postalCode: loc.postalCode,
          city: loc.city,
        };
      } else {
        const fn = TR_FIRST_NAMES[Math.floor(rng() * TR_FIRST_NAMES.length)] ?? 'Zeynep';
        const ln = TR_LAST_NAMES[Math.floor(rng() * TR_LAST_NAMES.length)] ?? 'Karahan';
        const loc = TR_LOCATIONS[cIdx % TR_LOCATIONS.length] ?? {
          city: 'İstanbul',
          district: 'Kadıköy',
          neighborhood: 'Caferağa Mahallesi',
          street: 'Moda Caddesi',
          postalCode: '34710',
        };
        const buildingNo = 4 + (cIdx % 92);
        const doorNo = 1 + (cIdx % 16);
        fullName = `${fn} ${ln}`;
        phone = `+90 532 ${String(300 + (cIdx % 600))} ${String(10 + (cIdx % 89))} ${String(10 + ((cIdx * 3) % 89))}`;
        address = {
          country: 'TR',
          recipientName: fullName,
          phone,
          line1: `${loc.neighborhood} ${loc.street} No: ${buildingNo} Daire: ${doorNo}`,
          neighborhood: loc.neighborhood,
          district: loc.district,
          city: loc.city,
          postalCode: loc.postalCode,
        };
      }

      const customer: Customer = {
        id: cusId,
        tenantId: tenant.id,
        fullName,
        email: `musteri.${cIdx + 1}.${tenant.slug.slice(0, 6)}@ornek-isletme.com`,
        phone,
        defaultAddress: address,
        totalOrdersCount: 0,
        totalSpent: createMoney(0, tenant.defaultCurrency),
        createdAt: toIsoUtcString(SEED_ANCHOR_MS - (350 - (cIdx % 300)) * DAY_MS),
      };
      customers.push(customer);
      tenantCustomers.push(customer);
    }

    // 4. Orders (1,520 - 1,560 per tenant across the past 12 months with harvest seasonality)
    const statusDistribution: Record<OrderStatus, number> = {
      pending: 0,
      paid: 0,
      fulfilled: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
      refunded: 0,
    };

    let tenantRefundsCount = 0;
    let tenantShipmentsCount = 0;

    for (let oIdx = 0; oIdx < cfg.ordersTarget; oIdx += 1) {
      const ordId = nextId('ord');
      const customer = tenantCustomers[Math.floor(rng() * tenantCustomers.length)];
      if (!customer) continue;

      // Seasonality: for Ayvalık olive oil, >50% of annual orders occur during Nov-Jan harvest season
      let daysAgo: number;
      if (cfg.isHarvestSeasonal && rng() < 0.52) {
        // Nov 2026 (0..27 days ago) or Dec 2025 - Jan 2026 (300..361 days ago)
        daysAgo = rng() < 0.45 ? Math.floor(rng() * 27) : 300 + Math.floor(rng() * 61);
      } else {
        daysAgo = Math.floor(rng() * 364);
      }
      const hoursOffset = Math.floor(rng() * 23);
      const createdAtMs = SEED_ANCHOR_MS - daysAgo * DAY_MS - hoursOffset * 3600 * 1000;
      const createdAt = toIsoUtcString(createdAtMs);

      // Realistic status distribution based on order age
      const rStatus = rng();
      let status: OrderStatus;
      if (daysAgo <= 3) {
        if (rStatus < 0.25) status = 'pending';
        else if (rStatus < 0.55) status = 'paid';
        else if (rStatus < 0.78) status = 'fulfilled';
        else if (rStatus < 0.94) status = 'shipped';
        else status = 'cancelled';
      } else if (daysAgo <= 10) {
        if (rStatus < 0.12) status = 'paid';
        else if (rStatus < 0.28) status = 'fulfilled';
        else if (rStatus < 0.55) status = 'shipped';
        else if (rStatus < 0.91) status = 'delivered';
        else if (rStatus < 0.96) status = 'cancelled';
        else status = 'refunded';
      } else {
        if (rStatus < 0.84) status = 'delivered';
        else if (rStatus < 0.91) status = 'cancelled';
        else if (rStatus < 0.96) status = 'refunded';
        else if (rStatus < 0.98) status = 'shipped';
        else status = 'paid';
      }

      statusDistribution[status] += 1;

      const lineCount = rng() < 0.65 ? 1 : rng() < 0.9 ? 2 : 3;
      const lines: OrderLine[] = [];
      let subtotalMinor = 0;
      let vatMinor = 0;

      for (let l = 0; l < lineCount; l += 1) {
        const picked = tenantVariants[Math.floor(rng() * tenantVariants.length)];
        if (!picked) continue;
        const qty = rng() < 0.75 ? 1 : 2;
        const unitMinor = picked.variant.price.amount;
        const lineSub = unitMinor * qty;
        const lineVat = Math.round((lineSub * picked.product.vatRatePercent) / 100);
        subtotalMinor += lineSub;
        vatMinor += lineVat;

        lines.push({
          variantId: picked.variant.id,
          productId: picked.product.id,
          sku: picked.variant.sku,
          productTitleSnapshot: picked.product.title,
          variantTitleSnapshot: picked.variant.title,
          quantity: qty,
          unitPriceSnapshot: createMoney(unitMinor, tenant.defaultCurrency),
          vatRatePercent: picked.product.vatRatePercent,
          lineSubtotal: createMoney(lineSub, tenant.defaultCurrency),
          lineVat: createMoney(lineVat, tenant.defaultCurrency),
          lineTotal: createMoney(lineSub + lineVat, tenant.defaultCurrency),
        });
      }

      const shippingMinor =
        tenant.defaultCurrency === 'EUR'
          ? subtotalMinor >= 6500
            ? 0
            : 590
          : subtotalMinor >= 150000
            ? 0
            : 8500;
      const grandTotalMinor = subtotalMinor + vatMinor + shippingMinor;

      const order: Order = {
        id: ordId,
        tenantId: tenant.id,
        orderNumber: `${cfg.orderPrefix}-${10000 + oIdx + 1}`,
        customerId: customer.id,
        customerNameSnapshot: customer.fullName,
        customerEmailSnapshot: customer.email,
        shippingAddress: customer.defaultAddress,
        status,
        lines,
        subtotal: createMoney(subtotalMinor, tenant.defaultCurrency),
        vatTotal: createMoney(vatMinor, tenant.defaultCurrency),
        shippingTotal: createMoney(shippingMinor, tenant.defaultCurrency),
        grandTotal: createMoney(grandTotalMinor, tenant.defaultCurrency),
        createdAt,
        updatedAt: createdAt,
      };
      orders.push(order);

      if (status !== 'cancelled') {
        customer.totalOrdersCount += 1;
        customer.totalSpent = createMoney(
          customer.totalSpent.amount + grandTotalMinor,
          tenant.defaultCurrency,
        );
      }

      // Payment for non-pending orders
      if (status !== 'pending') {
        const payId = nextId('pay');
        const provider: PaymentProvider = cfg.isGerman ? 'stripe_eu' : 'iyzico';
        const payStatus =
          status === 'refunded' ? 'refunded' : status === 'cancelled' ? 'failed' : 'captured';

        payments.push({
          id: payId,
          tenantId: tenant.id,
          orderId: ordId,
          provider,
          status: payStatus,
          amount: order.grandTotal,
          idempotencyKey: `idem-pay-${order.orderNumber.toLowerCase()}`,
          providerReference: `${provider}-${100000 + oIdx}`,
          createdAt,
        });

        if (status === 'refunded') {
          const reasons: RefundReason[] = [
            'damaged_in_transit',
            'customer_withdrawal',
            'wrong_item_sent',
          ];
          const reason: RefundReason = reasons[oIdx % reasons.length] ?? 'customer_withdrawal';
          refunds.push({
            id: nextId('ref'),
            tenantId: tenant.id,
            orderId: ordId,
            paymentId: payId,
            amount: order.grandTotal,
            reason,
            note: cfg.isGerman
              ? 'Customer requested refund under 14-day EU withdrawal policy.'
              : 'Kargo taşıması sırasında oluşan hasar nedeniyle iade tamamlandı.',
            idempotencyKey: `idem-ref-${order.orderNumber.toLowerCase()}`,
            createdAt,
          });
          tenantRefundsCount += 1;
        }
      }

      if (status === 'shipped' || status === 'delivered') {
        const carrier: CarrierCode = cfg.isGerman
          ? oIdx % 2 === 0
            ? 'dhl_paket_de'
            : 'dpd_de'
          : oIdx % 2 === 0
            ? 'yurtici_kargo'
            : 'aras_kargo';
        shipments.push({
          id: nextId('shp'),
          tenantId: tenant.id,
          orderId: ordId,
          carrier,
          trackingNumber: `${cfg.orderPrefix}TRK${900000 + oIdx}`,
          shippedAt: createdAt,
          ...(status === 'delivered'
            ? { deliveredAt: toIsoUtcString(Math.min(SEED_ANCHOR_MS, createdAtMs + 2 * DAY_MS)) }
            : {}),
        });
        tenantShipmentsCount += 1;
      }
    }

    // Sort tenant orders newest first so cursor pagination is naturally chronological
    const leadUser = tenantUsers[0];
    if (leadUser) {
      auditEvents.push({
        id: nextId('evt'),
        tenantId: tenant.id,
        actorUserId: leadUser.id,
        actorName: leadUser.fullName,
        actorRole: 'owner',
        entityType: 'tenant',
        entityId: tenant.id,
        action: 'tenant.catalog.initialized',
        before: null,
        after: { productsCount: tenantProducts.length, ordersCount: cfg.ordersTarget },
        createdAt: tenant.createdAt,
      });

      // Add initial inventory audit events for recent variants so Stock History Timeline is rich
      for (const tv of tenantVariants.slice(0, 12)) {
        auditEvents.push({
          id: nextId('evt'),
          tenantId: tenant.id,
          actorUserId: leadUser.id,
          actorName: leadUser.fullName,
          actorRole: 'owner',
          entityType: 'inventory',
          entityId: tv.variant.id,
          action: 'inventory.initialized',
          before: null,
          after: {
            onHand: tv.inventory.onHand,
            reserved: tv.inventory.reserved,
            available: tv.inventory.available,
            reasonCode: 'restock',
            reason: 'Dönem başı depo sayımı',
          },
          createdAt: tv.inventory.updatedAt,
        });
      }

      // Add initial order audit events for recent orders so Order Detail Timeline is rich
      const tenantOrders = orders.filter((o) => o.tenantId === tenant.id).slice(0, 40);
      for (const ord of tenantOrders) {
        auditEvents.push({
          id: nextId('evt'),
          tenantId: tenant.id,
          actorUserId: leadUser.id,
          actorName: leadUser.fullName,
          actorRole: 'owner',
          entityType: 'order',
          entityId: ord.id,
          action: 'order.created',
          before: null,
          after: { status: 'pending', orderNumber: ord.orderNumber },
          createdAt: ord.createdAt,
        });
        if (ord.status !== 'pending') {
          auditEvents.push({
            id: nextId('evt'),
            tenantId: tenant.id,
            actorUserId: leadUser.id,
            actorName: leadUser.fullName,
            actorRole: 'owner',
            entityType: 'order',
            entityId: ord.id,
            action: 'order.status.transition',
            before: { status: 'pending' },
            after: { status: ord.status },
            createdAt: ord.updatedAt,
          });
        }
      }
    }

    stats.push({
      tenantId: tenant.id,
      slug: tenant.slug,
      name: tenant.name,
      currency: tenant.defaultCurrency,
      productsCount: tenantProducts.length,
      variantsCount: tenantVariants.length,
      customersCount: tenantCustomers.length,
      ordersCount: cfg.ordersTarget,
      refundsCount: tenantRefundsCount,
      shipmentsCount: tenantShipmentsCount,
      statusDistribution,
    });
  }

  orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  // Grant multi-tenant memberships to lead owners so tenant switching in TopBar works seamlessly
  const sinanUser = users.find((u) => u.email === 'sinan@ayvalikzeytinevi.com.tr');
  if (sinanUser) {
    memberships.push(
      {
        userId: sinanUser.id,
        tenantId: tenantAvanos.id,
        role: 'owner',
        title: 'Kurucu Ortak & Danışman',
        joinedAt: tenantAvanos.createdAt,
      },
      {
        userId: sinanUser.id,
        tenantId: tenantBerlin.id,
        role: 'admin',
        title: 'Ege Tedarik Direktörü',
        joinedAt: tenantBerlin.createdAt,
      },
    );
  }

  const snapshot: MockDatabaseSnapshot = {
    tenants,
    users,
    memberships,
    categories,
    products,
    inventoryLevels,
    reservations,
    customers,
    orders,
    payments,
    refunds,
    shipments,
    auditEvents,
    stats,
  };

  if (seed === 20261128) {
    cachedSnapshot = structuredClone(snapshot);
  }
  return snapshot;
}
