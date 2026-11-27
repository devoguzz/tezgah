import React, { useContext, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from '@storybook/test';
import { Plus, Download, PackageOpen } from 'lucide-react';
import {
  PageHeader,
  Section,
  Card,
  Button,
  Badge,
  TextField,
  Textarea,
  Select,
  NumberField,
  Switch,
  FileUpload,
  DataTable,
  Tabs,
  Pagination,
  DescriptionList,
  Timeline,
  EmptyState,
  ErrorState,
  Banner,
  formatCurrency,
} from '../index';
import { StoryLocaleContext } from '../../.storybook/preview';

const meta: Meta = {
  title: 'Patterns/Enterprise Page Patterns',
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj;

/* ==========================================================================
   1. FORM PAGE PATTERN
   ========================================================================== */
function FormPagePatternComponent(): React.JSX.Element {
  const locale = useContext(StoryLocaleContext);
  const isTr = locale === 'tr';
  const [saved, setSaved] = useState(false);

  return (
    <div className="max-w-4xl mx-auto p-[var(--tz-space-6)] flex flex-col gap-[var(--tz-space-6)]">
      <PageHeader
        title={isTr ? 'Yeni Ürün Tanımla' : 'Create New Product'}
        description={
          isTr
            ? 'Katalog, stok kodu (SKU), vergi oranı ve kargo ölçülerini eksiksiz doldurun.'
            : 'Complete catalog details, SKU, tax rate, and shipping dimensions.'
        }
        backLabel={isTr ? 'Ürün Listesine Dön' : 'Back to Products'}
        secondaryActions={
          <Button variant="secondary">{isTr ? 'Taslak Olarak Kaydet' : 'Save as Draft'}</Button>
        }
        primaryAction={
          <Button variant="primary" onClick={() => setSaved(true)}>
            {isTr ? 'Ürünü Yayınla' : 'Publish Product'}
          </Button>
        }
      />

      {saved && (
        <Banner
          tone="success"
          title={isTr ? 'Ürün kataloğa eklendi' : 'Product added to catalog'}
          description={
            isTr
              ? 'Ayvalık Erken Hasat Zeytinyağı (500 ml) mağaza vitrininde yayına alındı.'
              : 'Ayvalık Early Harvest Olive Oil (500 ml) is now live on the storefront.'
          }
          onDismiss={() => setSaved(false)}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--tz-space-6)]">
        <div className="md:col-span-2 flex flex-col gap-[var(--tz-space-6)]">
          <Card
            title={isTr ? 'Temel Bilgiler' : 'General Information'}
            subtitle={
              isTr
                ? 'Mağaza vitrininde görünecek başlık ve açıklama'
                : 'Storefront title and description'
            }
          >
            <div className="flex flex-col gap-[var(--tz-space-4)]">
              <TextField
                label={isTr ? 'Ürün Adı' : 'Product Name'}
                defaultValue={
                  isTr
                    ? 'Ayvalık Erken Hasat Soğuk Sıkım Zeytinyağı 500 ml'
                    : 'Ayvalık Early Harvest Cold Pressed Olive Oil 500 ml'
                }
                required
              />
              <Textarea
                label={isTr ? 'Ürün Açıklaması' : 'Product Description'}
                defaultValue={
                  isTr
                    ? 'Ekim ayında elle toplanan Ayvalık zeytinlerinden 22°C altında soğuk sıkım yöntemiyle üretilmiştir. Polifenol değeri 380+ mg/kg.'
                    : 'Produced via cold extraction below 22°C from hand-picked Ayvalık olives in October. Polyphenol count 380+ mg/kg.'
                }
              />
            </div>
          </Card>

          <Card title={isTr ? 'Görseller' : 'Product Media'}>
            <FileUpload
              label={isTr ? 'Vitrin Fotoğrafları' : 'Storefront Photos'}
              defaultFiles={[
                { name: 'erken-hasat-500ml-on.jpg', sizeBytes: 420800 },
                { name: 'erken-hasat-etiket-detay.jpg', sizeBytes: 315400 },
              ]}
            />
          </Card>
        </div>

        <div className="flex flex-col gap-[var(--tz-space-6)]">
          <Card title={isTr ? 'Fiyatlandırma ve Stok' : 'Pricing & Inventory'}>
            <div className="flex flex-col gap-[var(--tz-space-4)]">
              <NumberField
                label={isTr ? 'Satış Fiyatı' : 'Unit Price'}
                currency={isTr ? 'TRY' : 'EUR'}
                locale={locale}
                defaultValue={isTr ? 680 : 24.5}
              />
              <TextField
                label={isTr ? 'Stok Kodu (SKU)' : 'SKU Code'}
                defaultValue="AYV-EH-500ML"
              />
              <Select
                label={isTr ? 'KDV Oranı' : 'VAT Rate'}
                defaultValue="1"
                options={[
                  { value: '1', label: isTr ? '%1 Temel Gıda' : '1% Essential Food' },
                  { value: '10', label: isTr ? '%10 İndirimli Oran' : '10% Reduced Rate' },
                  { value: '20', label: isTr ? '%20 Genel Oran' : '20% Standard Rate' },
                ]}
              />
              <Switch label={isTr ? 'Stok takibi aktif' : 'Track inventory'} defaultChecked />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   2. LIST PAGE PATTERN
   ========================================================================== */
function ListPagePatternComponent(): React.JSX.Element {
  const locale = useContext(StoryLocaleContext);
  const isTr = locale === 'tr';
  const [page, setPage] = useState(1);

  const rows = [
    {
      id: 'TZG-2491',
      customer: 'Elif Yalçınkaya',
      city: 'Kadıköy, İstanbul',
      status: 'paid' as const,
      amount: isTr ? 1840 : 54.0,
      date: '27.11.2026',
    },
    {
      id: 'TZG-2490',
      customer: 'Mertcan Özdemir',
      city: 'Karşıyaka, İzmir',
      status: 'shipped' as const,
      amount: isTr ? 3290 : 96.5,
      date: '27.11.2026',
    },
    {
      id: 'TZG-2489',
      customer: 'Bistro Pera Gıda A.Ş.',
      city: 'Beyoğlu, İstanbul',
      status: 'delivered' as const,
      amount: isTr ? 14600 : 420.0,
      date: '26.11.2026',
    },
    {
      id: 'TZG-2488',
      customer: 'Selin Aksoy',
      city: 'Çankaya, Ankara',
      status: 'pending' as const,
      amount: isTr ? 920 : 28.0,
      date: '26.11.2026',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto p-[var(--tz-space-6)] flex flex-col gap-[var(--tz-space-6)]">
      <PageHeader
        title={isTr ? 'Siparişler' : 'Orders'}
        description={
          isTr
            ? 'Tüm mağaza kanallarından gelen siparişler ve kargo durumları.'
            : 'Orders and fulfillment status across all storefront channels.'
        }
        secondaryActions={
          <Button
            variant="secondary"
            leftIcon={
              <Download className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />
            }
          >
            {isTr ? 'CSV Dışa Aktar' : 'Export CSV'}
          </Button>
        }
        primaryAction={
          <Button
            variant="primary"
            leftIcon={
              <Plus className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />
            }
          >
            {isTr ? 'Sipariş Oluştur' : 'Create Order'}
          </Button>
        }
      />

      <Tabs
        items={[
          {
            value: 'all',
            label: isTr ? 'Tüm Siparişler' : 'All Orders',
            badgeCount: 48,
            content: (
              <div className="flex flex-col gap-[var(--tz-space-4)]">
                <DataTable
                  data={rows}
                  enableRowSelection
                  columns={[
                    { accessorKey: 'id', header: isTr ? 'Sipariş No' : 'Order ID' },
                    { accessorKey: 'customer', header: isTr ? 'Müşteri' : 'Customer' },
                    { accessorKey: 'city', header: isTr ? 'Teslimat Bölgesi' : 'Location' },
                    {
                      accessorKey: 'status',
                      header: isTr ? 'Durum' : 'Status',
                      cell: ({ row }) => (
                        <Badge tone={row.original.status}>{row.original.status}</Badge>
                      ),
                    },
                    {
                      accessorKey: 'amount',
                      header: isTr ? 'Tutar' : 'Total',
                      cell: ({ row }) =>
                        formatCurrency(row.original.amount, isTr ? 'TRY' : 'EUR', locale),
                    },
                    { accessorKey: 'date', header: isTr ? 'Tarih' : 'Date' },
                  ]}
                />
                <Pagination page={page} totalPages={4} totalItems={48} onPageChange={setPage} />
              </div>
            ),
          },
          {
            value: 'pending',
            label: isTr ? 'Sevkiyat Bekleyen' : 'Unfulfilled',
            badgeCount: 7,
            content: (
              <p className="tz-text-sm">
                {isTr ? '7 sipariş hazırlanıyor.' : '7 orders awaiting fulfillment.'}
              </p>
            ),
          },
        ]}
      />
    </div>
  );
}

/* ==========================================================================
   3. DETAIL PAGE PATTERN
   ========================================================================== */
function DetailPagePatternComponent(): React.JSX.Element {
  const locale = useContext(StoryLocaleContext);
  const isTr = locale === 'tr';

  return (
    <div className="max-w-5xl mx-auto p-[var(--tz-space-6)] flex flex-col gap-[var(--tz-space-6)]">
      <PageHeader
        title={isTr ? 'Sipariş #TZG-2491' : 'Order #TZG-2491'}
        badge={<Badge tone="paid">{isTr ? 'Ödendi' : 'Paid'}</Badge>}
        description={
          isTr
            ? '27 Kasım 2026, 14:32 tarihinde Elif Yalçınkaya tarafından oluşturuldu.'
            : 'Created on Nov 27, 2026 at 14:32 by Elif Yalçınkaya.'
        }
        backLabel={isTr ? 'Siparişlere Dön' : 'Back to Orders'}
        secondaryActions={
          <Button variant="secondary">{isTr ? 'E-Arşiv Fatura İndir' : 'Download Invoice'}</Button>
        }
        primaryAction={
          <Button variant="primary">{isTr ? 'Kargo Gönderimi Başlat' : 'Fulfill Order'}</Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--tz-space-6)]">
        <div className="md:col-span-2 flex flex-col gap-[var(--tz-space-6)]">
          <Section title={isTr ? 'Müşteri ve Teslimat Özeti' : 'Customer & Delivery Summary'}>
            <DescriptionList
              items={[
                { term: isTr ? 'Alıcı Adı' : 'Recipient', details: 'Elif Yalçınkaya' },
                { term: isTr ? 'Telefon' : 'Phone', details: '+90 532 418 92 10' },
                {
                  term: isTr ? 'Teslimat Adresi' : 'Shipping Address',
                  details: 'Caferağa Mah. Moda Cad. No: 84 D: 5 Kadıköy / İstanbul',
                },
                {
                  term: isTr ? 'Ödeme Yöntemi' : 'Payment Method',
                  details: 'Iyzico Kredi Kartı (**** 4821) · Tek Çekim',
                },
              ]}
            />
          </Section>
        </div>

        <div>
          <Card title={isTr ? 'Sipariş Zaman Çizelgesi' : 'Order Timeline'}>
            <Timeline
              events={[
                {
                  id: 'e3',
                  title: isTr ? 'E-Arşiv fatura oluşturuldu' : 'E-Invoice generated',
                  timestamp: '14:35',
                  description: 'GİB No: TZG2026000001842',
                  tone: 'success',
                },
                {
                  id: 'e2',
                  title: isTr ? 'Ödeme onaylandı (₺1.840,00)' : 'Payment captured (€54.00)',
                  timestamp: '14:33',
                  actor: 'Iyzico Ödeme Geçidi',
                  tone: 'accent',
                },
                {
                  id: 'e1',
                  title: isTr ? 'Sipariş alındı' : 'Order placed',
                  timestamp: '14:32',
                  actor: 'Mağaza Vitrini',
                },
              ]}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   4. EMPTY & ERROR STATES PATTERN
   ========================================================================== */
function EmptyAndErrorPatternComponent(): React.JSX.Element {
  const locale = useContext(StoryLocaleContext);
  const isTr = locale === 'tr';

  return (
    <div className="max-w-4xl mx-auto p-[var(--tz-space-6)] grid grid-cols-1 md:grid-cols-2 gap-[var(--tz-space-6)]">
      <EmptyState
        icon={
          <PackageOpen className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />
        }
        title={isTr ? 'Bu koleksiyonda henüz ürün yok' : 'No products in this collection yet'}
        description={
          isTr
            ? 'Yeni hasat zeytinyağı veya doğal sabun ürünlerinizi ekleyerek satışa başlayabilirsiniz.'
            : 'Add your new harvest olive oil or artisan soap products to start selling.'
        }
        actionLabel={isTr ? 'İlk Ürünü Ekle' : 'Add First Product'}
        onAction={() => undefined}
      />

      <ErrorState
        title={isTr ? 'Kargo barkodu oluşturulamadı' : 'Failed to generate shipping label'}
        description={
          isTr
            ? 'Yurtiçi Kargo web servisi şu anda yanıt vermiyor. Lütfen birkaç dakika sonra yeniden deneyin.'
            : 'Carrier web service is currently not responding. Please try again in a few minutes.'
        }
        errorCode="CARRIER_TIMEOUT_504"
        retryLabel={isTr ? 'Bağlantıyı Yenile' : 'Retry Connection'}
        onRetry={() => undefined}
      />
    </div>
  );
}

export const FormPagePattern: Story = {
  render: () => <FormPagePatternComponent />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const publishBtn = canvas.getByRole('button', { name: /Ürünü Yayınla|Publish Product/i });
    await userEvent.click(publishBtn);
    await expect(canvas.getByRole('status')).toBeInTheDocument();
  },
};

export const ListPagePattern: Story = {
  render: () => <ListPagePatternComponent />,
};

export const DetailPagePattern: Story = {
  render: () => <DetailPagePatternComponent />,
};

export const EmptyAndErrorPattern: Story = {
  render: () => <EmptyAndErrorPatternComponent />,
};
