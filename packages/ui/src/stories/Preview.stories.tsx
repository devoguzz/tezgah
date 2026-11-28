import React, { useContext, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  CreditCard,
  BarChart3,
  Settings,
  Plus,
  Download,
  ShoppingCart,
  ShieldCheck,
  Truck,
  Menu,
} from 'lucide-react';
import {
  SideNav,
  TopBar,
  PageHeader,
  StatCard,
  DataTable,
  Badge,
  Button,
  IconButton,
  Drawer,
  Avatar,
  Card,
  Divider,
  formatCurrency,
  type OrderStatusType,
  type SideNavItem,
} from '../index';
import { StoryLocaleContext } from '../../.storybook/preview';

const meta: Meta = {
  title: 'Preview/Visual Approval Compositions',
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj;

/* ==========================================================================
   1. ADMIN PREVIEW COMPOSITION
   Left SideNav + TopBar + 4 StatCards + 12-row Recent Orders Table
   ========================================================================== */
interface AdminOrderRow {
  id: string;
  customer: string;
  location: string;
  itemsCount: number;
  status: OrderStatusType;
  statusLabelTr: string;
  statusLabelEn: string;
  amountTry: number;
  amountEur: number;
  date: string;
}

const ADMIN_RECENT_ORDERS: AdminOrderRow[] = [
  {
    id: 'TZG-3101',
    customer: 'Zeynep Karahan',
    location: 'Moda, İstanbul',
    itemsCount: 3,
    status: 'paid',
    statusLabelTr: 'Ödendi',
    statusLabelEn: 'Paid',
    amountTry: 1950,
    amountEur: 56.0,
    date: '27 Kas 2026 16:40',
  },
  {
    id: 'TZG-3100',
    customer: 'Ahmet Çeliktaş',
    location: 'Urla, İzmir',
    itemsCount: 2,
    status: 'fulfilled',
    statusLabelTr: 'Hazırlandı',
    statusLabelEn: 'Fulfilled',
    amountTry: 1420,
    amountEur: 41.5,
    date: '27 Kas 2026 15:18',
  },
  {
    id: 'TZG-3099',
    customer: 'Kuzguncuk Fırın & Kafe Ltd.',
    location: 'Üsküdar, İstanbul',
    itemsCount: 12,
    status: 'shipped',
    statusLabelTr: 'Kargoda',
    statusLabelEn: 'Shipped',
    amountTry: 11800,
    amountEur: 340.0,
    date: '27 Kas 2026 13:50',
  },
  {
    id: 'TZG-3098',
    customer: 'Defne Sarıoğlu',
    location: 'Çankaya, Ankara',
    itemsCount: 1,
    status: 'pending',
    statusLabelTr: 'Ödeme Bekliyor',
    statusLabelEn: 'Pending',
    amountTry: 680,
    amountEur: 19.5,
    date: '27 Kas 2026 12:05',
  },
  {
    id: 'TZG-3097',
    customer: 'Emre Yıldırım',
    location: 'Nilüfer, Bursa',
    itemsCount: 4,
    status: 'delivered',
    statusLabelTr: 'Teslim Edildi',
    statusLabelEn: 'Delivered',
    amountTry: 2890,
    amountEur: 83.0,
    date: '26 Kas 2026 18:22',
  },
  {
    id: 'TZG-3096',
    customer: 'Seda Nur Aydın',
    location: 'Muratpaşa, Antalya',
    itemsCount: 2,
    status: 'delivered',
    statusLabelTr: 'Teslim Edildi',
    statusLabelEn: 'Delivered',
    amountTry: 1540,
    amountEur: 44.0,
    date: '26 Kas 2026 16:10',
  },
  {
    id: 'TZG-3095',
    customer: 'Atölye Karaköy Tasarım A.Ş.',
    location: 'Beyoğlu, İstanbul',
    itemsCount: 8,
    status: 'paid',
    statusLabelTr: 'Ödendi',
    statusLabelEn: 'Paid',
    amountTry: 7450,
    amountEur: 215.0,
    date: '26 Kas 2026 14:45',
  },
  {
    id: 'TZG-3094',
    customer: 'Caner Bozok',
    location: 'Tepebaşı, Eskişehir',
    itemsCount: 1,
    status: 'cancelled',
    statusLabelTr: 'İptal Edildi',
    statusLabelEn: 'Cancelled',
    amountTry: 590,
    amountEur: 17.0,
    date: '26 Kas 2026 11:30',
  },
  {
    id: 'TZG-3093',
    customer: 'Gülşen Erdem',
    location: 'Bodrum, Muğla',
    itemsCount: 5,
    status: 'shipped',
    statusLabelTr: 'Kargoda',
    statusLabelEn: 'Shipped',
    amountTry: 4120,
    amountEur: 118.0,
    date: '25 Kas 2026 17:15',
  },
  {
    id: 'TZG-3092',
    customer: 'Hakan Vural',
    location: 'Bornova, İzmir',
    itemsCount: 2,
    status: 'refunded',
    statusLabelTr: 'İade Edildi',
    statusLabelEn: 'Refunded',
    amountTry: 1280,
    amountEur: 36.5,
    date: '25 Kas 2026 14:02',
  },
  {
    id: 'TZG-3091',
    customer: 'Pınar Köksal',
    location: 'Beşiktaş, İstanbul',
    itemsCount: 3,
    status: 'delivered',
    statusLabelTr: 'Teslim Edildi',
    statusLabelEn: 'Delivered',
    amountTry: 2160,
    amountEur: 62.0,
    date: '25 Kas 2026 10:48',
  },
  {
    id: 'TZG-3090',
    customer: 'Oğuzhan Tekin',
    location: 'Seyhan, Adana',
    itemsCount: 6,
    status: 'delivered',
    statusLabelTr: 'Teslim Edildi',
    statusLabelEn: 'Delivered',
    amountTry: 4850,
    amountEur: 139.0,
    date: '24 Kas 2026 19:12',
  },
];

function AdminPreviewComposition(): React.JSX.Element {
  const locale = useContext(StoryLocaleContext);
  const isTr = locale === 'tr';
  const currency = isTr ? 'TRY' : 'EUR';

  const navItems: SideNavItem[] = [
    {
      id: 'overview',
      label: isTr ? 'Genel Bakış' : 'Overview',
      active: true,
      icon: (
        <LayoutDashboard
          className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
          strokeWidth={1.5}
        />
      ),
    },
    {
      id: 'orders',
      label: isTr ? 'Siparişler' : 'Orders',
      badge: 12,
      icon: (
        <ShoppingBag className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />
      ),
    },
    {
      id: 'products',
      label: isTr ? 'Ürünler ve Stok' : 'Products & Stock',
      badge: 64,
      icon: <Package className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />,
    },
    {
      id: 'customers',
      label: isTr ? 'Müşteriler' : 'Customers',
      icon: <Users className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />,
    },
    {
      id: 'payments',
      label: isTr ? 'Tahsilatlar' : 'Payouts',
      icon: (
        <CreditCard className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />
      ),
    },
    {
      id: 'analytics',
      label: isTr ? 'Raporlar' : 'Reports',
      icon: <BarChart3 className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />,
    },
    {
      id: 'settings',
      label: isTr ? 'Mağaza Ayarları' : 'Store Settings',
      icon: <Settings className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />,
    },
  ];

  return (
    <div className="min-h-screen flex bg-[var(--tz-bg-canvas)] text-[var(--tz-text-primary)] -m-[var(--tz-space-6)]">
      <SideNav
        brandName="Tezgah"
        tenantSubtitle="Ayvalık Zeytin & Sabun Evi"
        className="hidden lg:flex"
        items={navItems}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          storeName="Ayvalık Zeytin & Sabun Evi"
          tenantSubtitle="Tezgah Yönetim Paneli"
          mobileNavItems={navItems}
          mobileMenuLabel={isTr ? 'Menüyü aç' : 'Open menu'}
          mobileDrawerTitle="Tezgah"
          searchPlaceholder={
            isTr
              ? 'Sipariş no, müşteri adı veya SKU ara...'
              : 'Search order ID, customer, or SKU...'
          }
          rightSlot={
            <div className="flex items-center gap-[var(--tz-space-3)]">
              <Badge tone="success">{isTr ? 'Mağaza Açık' : 'Storefront Live'}</Badge>
              <Avatar alt="Sinan Kurtuluş" fallback="SK" size="sm" />
            </div>
          }
        />

        <main className="p-[var(--tz-space-4)] sm:p-[var(--tz-space-6)] flex flex-col gap-[var(--tz-space-6)] max-w-7xl w-full mx-auto">
          <PageHeader
            title={isTr ? 'İşletme Özeti' : 'Operations Overview'}
            description={
              isTr
                ? 'Kasım 2026 hasat dönemi günlük sipariş, stok devir ve tahsilat göstergeleri.'
                : 'November 2026 harvest period daily order, inventory turnover, and payout metrics.'
            }
            secondaryActions={
              <Button
                variant="secondary"
                size="sm"
                leftIcon={
                  <Download
                    className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                    strokeWidth={1.5}
                  />
                }
              >
                {isTr ? 'Gün Sonu Raporu' : 'Daily Report'}
              </Button>
            }
            primaryAction={
              <Button
                variant="primary"
                size="sm"
                leftIcon={
                  <Plus className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />
                }
              >
                {isTr ? 'Yeni Sipariş' : 'New Order'}
              </Button>
            }
          />

          {/* 4 StatCards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[var(--tz-space-4)]">
            <StatCard
              label={isTr ? 'Aylık Net Ciro' : 'Monthly Net Revenue'}
              value={formatCurrency(isTr ? 284650 : 8240, currency, locale)}
              changePercent={14.8}
              changeLabel={isTr ? 'geçen aya göre' : 'vs last month'}
              locale={locale}
            />
            <StatCard
              label={isTr ? 'Tamamlanan Sipariş' : 'Completed Orders'}
              value="186"
              changePercent={9.2}
              changeLabel={isTr ? 'geçen aya göre' : 'vs last month'}
              locale={locale}
            />
            <StatCard
              label={isTr ? 'Ortalama Sepet Tutarı' : 'Average Order Value'}
              value={formatCurrency(isTr ? 1530.38 : 44.3, currency, locale)}
              changePercent={4.6}
              changeLabel={isTr ? 'geçen aya göre' : 'vs last month'}
              locale={locale}
            />
            <StatCard
              label={isTr ? 'Kritik Stoklu Ürün' : 'Low Stock SKUs'}
              value="4 SKU"
              changePercent={-2.1}
              changeLabel={isTr ? 'geçen haftaya göre' : 'vs last week'}
              trendSentiment="negative-is-good"
              locale={locale}
            />
          </div>

          {/* 12-Row Recent Orders Table */}
          <Card
            title={isTr ? 'Son Siparişler (12 Kayıt)' : 'Recent Orders (12 Records)'}
            subtitle={
              isTr
                ? 'Sevkiyat ve ödeme durumuna göre anlık güncellenen sipariş akışı'
                : 'Real-time order stream updated by fulfillment and payment status'
            }
          >
            <DataTable
              data={ADMIN_RECENT_ORDERS}
              enableRowSelection
              columns={[
                {
                  accessorKey: 'id',
                  header: isTr ? 'Sipariş No' : 'Order ID',
                  cellWrap: 'nowrap',
                },
                {
                  accessorKey: 'customer',
                  header: isTr ? 'Müşteri' : 'Customer',
                  cellWrap: 'clamp',
                },
                {
                  accessorKey: 'location',
                  header: isTr ? 'Bölge' : 'Location',
                  cellWrap: 'clamp',
                },
                {
                  accessorKey: 'itemsCount',
                  header: isTr ? 'Kalem' : 'Items',
                  align: 'end',
                  cellWrap: 'nowrap',
                  cell: ({ row }) =>
                    isTr ? `${row.original.itemsCount} ürün` : `${row.original.itemsCount} pcs`,
                },
                {
                  accessorKey: 'status',
                  header: isTr ? 'Durum' : 'Status',
                  cellWrap: 'nowrap',
                  cell: ({ row }) => (
                    <Badge tone={row.original.status}>
                      {isTr ? row.original.statusLabelTr : row.original.statusLabelEn}
                    </Badge>
                  ),
                },
                {
                  id: 'amount',
                  header: isTr ? 'Toplam Tutar' : 'Total Amount',
                  align: 'end',
                  cellWrap: 'nowrap',
                  accessorFn: (row) => (isTr ? row.amountTry : row.amountEur),
                  cell: ({ row }) =>
                    formatCurrency(
                      isTr ? row.original.amountTry : row.original.amountEur,
                      currency,
                      locale,
                    ),
                },
                {
                  accessorKey: 'date',
                  header: isTr ? 'Tarih' : 'Date',
                  cellWrap: 'nowrap',
                },
              ]}
            />
          </Card>
        </main>
      </div>
    </div>
  );
}

/* ==========================================================================
   2. STOREFRONT PREVIEW COMPOSITION
   Header + Product Detail Hero (Gallery, Price, Variant Selection, Add to Cart)
   + 8-Product Grid (with data-tenant-font="serif" for Fraunces headings)
   ========================================================================== */
interface StorefrontProduct {
  id: string;
  sku: string;
  titleTr: string;
  titleEn: string;
  categoryTr: string;
  categoryEn: string;
  volume: string;
  priceTry: number;
  priceEur: number;
  stockStatus: 'in_stock' | 'low_stock';
  accentSwatch: string;
}

const STOREFRONT_PRODUCTS: StorefrontProduct[] = [
  {
    id: 'p1',
    sku: 'AYV-EH-500',
    titleTr: 'Erken Hasat Soğuk Sıkım Zeytinyağı',
    titleEn: 'Early Harvest Cold Pressed Olive Oil',
    categoryTr: 'Özel Hasat Zeytinyağı',
    categoryEn: 'Single Estate Olive Oil',
    volume: '500 ml · Koyu Cam Şişe',
    priceTry: 680,
    priceEur: 22.5,
    stockStatus: 'in_stock',
    accentSwatch: 'var(--tz-accent-3)',
  },
  {
    id: 'p2',
    sku: 'AYV-EH-2000',
    titleTr: 'Taş Baskı Natürel Sızma Zeytinyağı',
    titleEn: 'Stone Mill Extra Virgin Olive Oil',
    categoryTr: 'Geleneksel Üretim',
    categoryEn: 'Traditional Harvest',
    volume: '2 L · Silindir Teneke',
    priceTry: 2150,
    priceEur: 68.0,
    stockStatus: 'in_stock',
    accentSwatch: 'var(--tz-neutral-4)',
  },
  {
    id: 'p3',
    sku: 'AYV-EH-5000',
    titleTr: 'Aile Boyu Olgun Hasat Sızma Zeytinyağı',
    titleEn: 'Family Tin Mature Harvest Olive Oil',
    categoryTr: 'Mutfak Serisi',
    categoryEn: 'Culinary Series',
    volume: '5 L · Teneke',
    priceTry: 4650,
    priceEur: 145.0,
    stockStatus: 'low_stock',
    accentSwatch: 'var(--tz-accent-2)',
  },
  {
    id: 'p4',
    sku: 'AYV-SBN-4X',
    titleTr: 'Geleneksel Kazan Zeytinyağı Sabunu (4 Adet)',
    titleEn: 'Artisan Cold-Process Olive Oil Soap (4 Pack)',
    categoryTr: 'Doğal Bakım',
    categoryEn: 'Natural Care',
    volume: '4 x 125 g · El Kesimi',
    priceTry: 440,
    priceEur: 14.0,
    stockStatus: 'in_stock',
    accentSwatch: 'var(--tz-neutral-3)',
  },
  {
    id: 'p5',
    sku: 'AYV-ZYT-650',
    titleTr: 'Ayvalık Kırma Yeşil Zeytin (Kekikli)',
    titleEn: 'Crushed Green Ayvalık Olives with Wild Thyme',
    categoryTr: 'Sofralık Zeytin',
    categoryEn: 'Table Olives',
    volume: '650 g · Cam Kavanoz',
    priceTry: 360,
    priceEur: 11.5,
    stockStatus: 'in_stock',
    accentSwatch: 'var(--tz-accent-3)',
  },
  {
    id: 'p6',
    sku: 'AYV-SLM-650',
    titleTr: 'Doğal Fermente Sele Siyah Zeytin',
    titleEn: 'Naturally Cured Black Basket Olives',
    categoryTr: 'Sofralık Zeytin',
    categoryEn: 'Table Olives',
    volume: '650 g · Cam Kavanoz',
    priceTry: 390,
    priceEur: 12.5,
    stockStatus: 'in_stock',
    accentSwatch: 'var(--tz-neutral-4)',
  },
  {
    id: 'p7',
    sku: 'AYV-DFN-2X',
    titleTr: 'Defne ve Biberiye Özlü Zeytinyağı Sabunu',
    titleEn: 'Laurel & Rosemary Infused Olive Soap',
    categoryTr: 'Doğal Bakım',
    categoryEn: 'Natural Care',
    volume: '2 x 130 g · Kraft Kutu',
    priceTry: 290,
    priceEur: 9.5,
    stockStatus: 'low_stock',
    accentSwatch: 'var(--tz-accent-2)',
  },
  {
    id: 'p8',
    sku: 'AYV-TDM-SET',
    titleTr: 'Ege Hasat Tadım Seçkisi (3x250 ml)',
    titleEn: 'Aegean Harvest Tasting Trio (3x250 ml)',
    categoryTr: 'Hediye & Tadım',
    categoryEn: 'Tasting & Gift',
    volume: '3 x 250 ml · Özel Kutu',
    priceTry: 1180,
    priceEur: 36.0,
    stockStatus: 'in_stock',
    accentSwatch: 'var(--tz-neutral-3)',
  },
];

function StorefrontPreviewComposition(): React.JSX.Element {
  const locale = useContext(StoryLocaleContext);
  const isTr = locale === 'tr';
  const currency = isTr ? 'TRY' : 'EUR';

  const [selectedVariant, setSelectedVariant] = useState<'500ml' | '2l' | '5l'>('500ml');
  const [selectedThumb, setSelectedThumb] = useState<number>(0);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);

  const variantPrices = {
    '500ml': isTr ? 680 : 22.5,
    '2l': isTr ? 2150 : 68.0,
    '5l': isTr ? 4650 : 145.0,
  };

  const categoryLinks = [
    { href: '#zeytinyagi', label: isTr ? 'Erken Hasat' : 'Early Harvest', active: true },
    { href: '#sofralik', label: isTr ? 'Sofralık Zeytin' : 'Table Olives', active: false },
    { href: '#sabun', label: isTr ? 'Doğal Sabun' : 'Artisan Soaps', active: false },
    { href: '#hikaye', label: isTr ? 'Üretim Kaydımız' : 'Harvest Traceability', active: false },
  ];

  return (
    <div
      data-tenant-font="serif"
      className="min-h-screen bg-[var(--tz-bg-canvas)] text-[var(--tz-text-primary)] -m-[var(--tz-space-6)]"
    >
      {/* Storefront Header */}
      <header className="border-b border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)]">
        <div className="max-w-7xl mx-auto px-[var(--tz-space-4)] sm:px-[var(--tz-space-6)] py-[var(--tz-space-4)] flex items-center justify-between gap-[var(--tz-space-4)]">
          <div className="flex items-center gap-[var(--tz-space-3)] md:gap-[var(--tz-space-6)]">
            <div className="md:hidden">
              <Drawer
                open={mobileCategoriesOpen}
                onOpenChange={setMobileCategoriesOpen}
                title="Ayvalık Zeytin Evi"
                description={isTr ? 'Mağaza Kategorileri' : 'Store Categories'}
                trigger={
                  <IconButton
                    variant="secondary"
                    size="sm"
                    aria-label={isTr ? 'Kategorileri aç' : 'Open categories'}
                    icon={
                      <Menu
                        className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                        strokeWidth={1.5}
                      />
                    }
                  />
                }
              >
                <nav
                  aria-label={isTr ? 'Mobil mağaza kategorileri' : 'Mobile store categories'}
                  className="flex flex-col gap-[var(--tz-space-1)]"
                >
                  {categoryLinks.map((cat) => (
                    <a
                      key={cat.href}
                      href={cat.href}
                      onClick={() => setMobileCategoriesOpen(false)}
                      className={`px-[var(--tz-space-3)] py-[var(--tz-space-2)] rounded-[var(--tz-radius-default)] tz-text-sm font-[var(--tz-weight-medium)] ${
                        cat.active
                          ? 'bg-[var(--tz-accent-2)] text-[var(--tz-accent-10)]'
                          : 'text-[var(--tz-text-secondary)] hover:bg-[var(--tz-bg-surface-hover)] hover:text-[var(--tz-text-primary)]'
                      }`}
                    >
                      {cat.label}
                    </a>
                  ))}
                </nav>
              </Drawer>
            </div>

            <span
              style={{ fontFamily: 'var(--tz-font-heading)' }}
              className="tz-text-lg font-[var(--tz-weight-semibold)] tracking-tight"
            >
              Ayvalık Zeytin Evi
            </span>
            <nav
              aria-label="Mağaza kategorileri"
              className="hidden md:flex items-center gap-[var(--tz-space-5)] tz-text-sm text-[var(--tz-text-secondary)]"
            >
              {categoryLinks.map((cat) => (
                <a
                  key={cat.href}
                  href={cat.href}
                  className={
                    cat.active
                      ? 'text-[var(--tz-text-primary)] font-[var(--tz-weight-medium)]'
                      : 'hover:text-[var(--tz-text-primary)]'
                  }
                >
                  {cat.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-[var(--tz-space-3)]">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={
                <ShoppingCart
                  className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                  strokeWidth={1.5}
                />
              }
            >
              {isTr ? 'Sepet (2)' : 'Cart (2)'}
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-[var(--tz-space-4)] sm:px-[var(--tz-space-6)] py-[var(--tz-space-8)] flex flex-col gap-[var(--tz-space-12)]">
        {/* Product Detail Top Section (Gallery, Price, Variant Selector, Add to Cart) */}
        <section
          aria-label={isTr ? 'Öne çıkan ürün detayı' : 'Featured product detail'}
          className="grid grid-cols-1 lg:grid-cols-12 gap-[var(--tz-space-8)] p-[var(--tz-space-4)] sm:p-[var(--tz-space-6)] rounded-[var(--tz-radius-lg)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)]"
        >
          {/* Gallery */}
          <div className="lg:col-span-7 flex flex-col gap-[var(--tz-space-3)]">
            <div className="aspect-[16/10] w-full rounded-[var(--tz-radius-default)] border border-[var(--tz-border-subtle)] bg-[var(--tz-bg-surface-subtle)] flex flex-col items-center justify-center p-[var(--tz-space-6)] relative">
              <Badge
                tone="success"
                className="absolute top-[var(--tz-space-4)] left-[var(--tz-space-4)]"
              >
                {isTr ? '2026 Ekim İlk Sıkım · Filtresiz' : 'Oct 2026 First Press · Unfiltered'}
              </Badge>
              <svg
                width="140"
                height="180"
                viewBox="0 0 140 180"
                fill="none"
                aria-hidden="true"
                className="text-[var(--tz-accent-9)] dark:text-[var(--tz-accent-11)]"
              >
                <rect
                  x="52"
                  y="12"
                  width="36"
                  height="18"
                  rx="3"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <path
                  d="M56 30V48L36 72V158C36 163.523 40.4772 168 46 168H94C99.5228 168 104 163.523 104 158V72L84 48V30"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <rect
                  x="44"
                  y="88"
                  width="52"
                  height="54"
                  rx="4"
                  fill="var(--tz-accent-2)"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
              <span className="tz-text-xs font-[var(--tz-font-mono)] text-[var(--tz-text-secondary)] mt-[var(--tz-space-3)]">
                {selectedThumb === 0
                  ? 'AYV-EH-500 · Koyu UV Korumalı Cam Şişe'
                  : selectedThumb === 1
                    ? 'Asitlik: %0.28 Oleik Asit · Polifenol: 392 mg/kg'
                    : 'Tek Bahçe: Cunda & Küçükköy Asırlık Ağaçlar'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-[var(--tz-space-2)]">
              {[
                isTr ? '1. Şişe Görünümü' : '1. Bottle Front',
                isTr ? '2. Analiz Sertifikası' : '2. Lab Analysis',
                isTr ? '3. Bahçe & Hasat' : '3. Olive Grove',
              ].map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSelectedThumb(idx)}
                  aria-pressed={selectedThumb === idx}
                  className={`p-[var(--tz-space-3)] rounded-[var(--tz-radius-default)] border tz-text-xs font-[var(--tz-weight-medium)] text-left cursor-pointer ${
                    selectedThumb === idx
                      ? 'border-[var(--tz-accent-9)] bg-[var(--tz-accent-1)] text-[var(--tz-text-primary)]'
                      : 'border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)] text-[var(--tz-text-secondary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Product Details & Purchase Controls */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-[var(--tz-space-6)]">
            <div className="flex flex-col gap-[var(--tz-space-3)]">
              <span className="tz-text-xs font-[var(--tz-font-mono)] text-[var(--tz-text-muted)]">
                SKU: AYV-EH-2026
              </span>
              <h1
                style={{ fontFamily: 'var(--tz-font-heading)' }}
                className="tz-text-2xl font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]"
              >
                {isTr
                  ? 'Ayvalık Erken Hasat Soğuk Sıkım Zeytinyağı'
                  : 'Ayvalık Early Harvest Cold Pressed Olive Oil'}
              </h1>

              <div className="flex items-baseline gap-[var(--tz-space-3)] pt-[var(--tz-space-1)]">
                <span className="tz-text-2xl font-[var(--tz-font-mono)] font-[var(--tz-weight-semibold)] tz-tabular-nums">
                  {formatCurrency(variantPrices[selectedVariant], currency, locale)}
                </span>
                <span className="tz-text-xs text-[var(--tz-text-muted)]">
                  {isTr ? '%1 KDV Dahil' : 'Incl. VAT'}
                </span>
              </div>

              <p className="tz-text-sm text-[var(--tz-text-secondary)] pt-[var(--tz-space-2)]">
                {isTr
                  ? 'Ekim ayının ilk haftasında yeşilken toplanan Ayvalık zeytinlerinden, hasattan sonraki 4 saat içinde 21°C soğuk sıkımla elde edilmiştir. Çimen, enginar yaprağı ve çağla aromalıdır.'
                  : 'Cold extracted at 21°C within 4 hours of harvest from green Ayvalık olives picked in early October. Notes of freshly cut grass, artichoke leaf, and green almond.'}
              </p>

              <Divider className="my-[var(--tz-space-2)]" />

              {/* Variant Selector */}
              <div className="flex flex-col gap-[var(--tz-space-2)]">
                <span className="tz-text-xs font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
                  {isTr ? 'Ambalaj ve Hacim Seçimi' : 'Select Packaging & Volume'}
                </span>
                <div
                  role="group"
                  aria-label={isTr ? 'Hacim seçenekleri' : 'Volume options'}
                  className="grid grid-cols-3 gap-[var(--tz-space-2)]"
                >
                  {(
                    [
                      { id: '500ml', label: '500 ml Şişe', sub: isTr ? 'Cam' : 'Glass' },
                      { id: '2l', label: '2 L Teneke', sub: isTr ? 'Silindir' : 'Tin' },
                      { id: '5l', label: '5 L Teneke', sub: isTr ? 'Aile Boyu' : 'Bulk' },
                    ] as const
                  ).map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      aria-pressed={selectedVariant === v.id}
                      onClick={() => setSelectedVariant(v.id)}
                      className={`p-[var(--tz-space-3)] rounded-[var(--tz-radius-default)] border text-left flex flex-col cursor-pointer ${
                        selectedVariant === v.id
                          ? 'border-[var(--tz-accent-9)] bg-[var(--tz-accent-2)] text-[var(--tz-accent-10)]'
                          : 'border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)] text-[var(--tz-text-primary)]'
                      }`}
                    >
                      <span className="tz-text-sm font-[var(--tz-weight-semibold)]">{v.label}</span>
                      <span className="tz-text-xs text-[var(--tz-text-secondary)]">{v.sub}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-[var(--tz-space-3)]">
              <Button variant="primary" size="lg" className="w-full">
                {isTr ? 'Sepete Ekle' : 'Add to Cart'}
              </Button>
              <div className="grid grid-cols-2 gap-[var(--tz-space-2)] pt-[var(--tz-space-1)] tz-text-xs text-[var(--tz-text-secondary)]">
                <span className="flex items-center gap-[var(--tz-space-1)]">
                  <Truck
                    className="w-[var(--tz-space-4)] h-[var(--tz-space-4)] shrink-0"
                    strokeWidth={1.5}
                  />
                  {isTr ? 'Aynı gün korumalı kargo' : 'Same-day insured shipping'}
                </span>
                <span className="flex items-center gap-[var(--tz-space-1)]">
                  <ShieldCheck
                    className="w-[var(--tz-space-4)] h-[var(--tz-space-4)] shrink-0"
                    strokeWidth={1.5}
                  />
                  {isTr ? 'Coğrafi işaret tescilli' : 'Protected geographical origin'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 8-Product Grid */}
        <section className="flex flex-col gap-[var(--tz-space-4)]">
          <div className="flex items-baseline justify-between border-b border-[var(--tz-border-default)] pb-[var(--tz-space-3)]">
            <h2
              style={{ fontFamily: 'var(--tz-font-heading)' }}
              className="tz-text-xl font-[var(--tz-weight-semibold)]"
            >
              {isTr ? '2026 Hasat Seçkisi (8 Ürün)' : '2026 Harvest Collection (8 Products)'}
            </h2>
            <span className="tz-text-xs text-[var(--tz-text-secondary)] font-[var(--tz-font-mono)]">
              {isTr ? '8 ürün listeleniyor' : 'Showing 8 items'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[var(--tz-space-4)]">
            {STOREFRONT_PRODUCTS.map((product) => (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)] overflow-hidden"
              >
                <div>
                  <div
                    style={{ backgroundColor: product.accentSwatch }}
                    className="h-36 w-full border-b border-[var(--tz-border-subtle)] p-[var(--tz-space-3)] flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-end">
                      {product.stockStatus === 'low_stock' && (
                        <Badge tone="warning">{isTr ? 'Son Adetler' : 'Low Stock'}</Badge>
                      )}
                    </div>
                    <span className="tz-text-xs text-[var(--tz-text-secondary)] font-[var(--tz-weight-medium)]">
                      {isTr ? product.categoryTr : product.categoryEn}
                    </span>
                  </div>

                  <div className="p-[var(--tz-space-4)] flex flex-col gap-[var(--tz-space-1)]">
                    <h3
                      style={{ fontFamily: 'var(--tz-font-heading)' }}
                      className="tz-text-base font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]"
                    >
                      {isTr ? product.titleTr : product.titleEn}
                    </h3>
                    <span className="tz-text-xs text-[var(--tz-text-muted)]">{product.volume}</span>
                  </div>
                </div>

                <div className="px-[var(--tz-space-4)] pb-[var(--tz-space-4)] pt-[var(--tz-space-2)] flex items-center justify-between border-t border-[var(--tz-border-subtle)]">
                  <span className="tz-text-base font-[var(--tz-font-mono)] font-[var(--tz-weight-semibold)] tz-tabular-nums">
                    {formatCurrency(isTr ? product.priceTry : product.priceEur, currency, locale)}
                  </span>
                  <Button variant="secondary" size="sm">
                    {isTr ? 'Sepete Ekle' : 'Add'}
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export const AdminDashboardPreview: Story = {
  render: () => <AdminPreviewComposition />,
};

export const StorefrontCatalogPreview: Story = {
  render: () => <StorefrontPreviewComposition />,
};
