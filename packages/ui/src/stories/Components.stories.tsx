import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from '@storybook/test';
import { Plus, Settings, ShoppingBag } from 'lucide-react';
import {
  Button,
  IconButton,
  Link,
  Badge,
  Avatar,
  Spinner,
  Skeleton,
  Divider,
  Kbd,
  TextField,
  Textarea,
  Select,
  Combobox,
  Checkbox,
  RadioGroup,
  Switch,
  NumberField,
  DatePicker,
  FileUpload,
  Toast,
  Banner,
  EmptyState,
  ErrorState,
  ProgressBar,
  Popover,
  Tooltip,
  DropdownMenu,
  Tabs,
  Breadcrumbs,
  Pagination,
  SideNav,
  TopBar,
  DataTable,
  StatCard,
  LineChartCard,
  BarChartCard,
  DescriptionList,
  Timeline,
  PageHeader,
  Section,
  Card,
} from '../index';

const meta: Meta = {
  title: 'Components/Component Library Showcase',
};

export default meta;
type Story = StoryObj;

export const CorePrimitives: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--tz-space-6)] max-w-4xl">
      <div className="flex flex-wrap items-center gap-[var(--tz-space-2)]">
        <Button variant="primary" leftIcon={<Plus className="w-4 h-4" strokeWidth={1.5} />}>
          Birincil Eylem
        </Button>
        <Button variant="secondary">İkincil Eylem</Button>
        <Button variant="tertiary">Üçüncül Eylem</Button>
        <Button variant="destructive">Sil</Button>
        <Button variant="plain">Yalın</Button>
        <Button variant="primary" loading>
          Kaydediliyor
        </Button>
        <IconButton
          aria-label="Ayarları aç"
          icon={<Settings className="w-4 h-4" strokeWidth={1.5} />}
        />
      </div>

      <div className="flex flex-wrap items-center gap-[var(--tz-space-2)]">
        <Badge tone="pending">Ödeme Bekliyor</Badge>
        <Badge tone="paid">Ödendi</Badge>
        <Badge tone="fulfilled">Hazırlandı</Badge>
        <Badge tone="shipped">Kargoda</Badge>
        <Badge tone="delivered">Teslim Edildi</Badge>
        <Badge tone="cancelled">İptal Edildi</Badge>
        <Badge tone="refunded">İade Edildi</Badge>
      </div>

      <div className="flex items-center gap-[var(--tz-space-4)]">
        <Avatar alt="Ayvalık Zeytin Evi" fallback="AZ" />
        <Link href="#orders">Sipariş Detayına Git</Link>
        <Spinner label="Yükleniyor" />
        <Skeleton className="w-28 h-6" />
        <Kbd>Ctrl+K</Kbd>
      </div>
      <Divider />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const primaryBtn = canvas.getByRole('button', { name: 'Birincil Eylem' });
    await userEvent.click(primaryBtn);
    await expect(primaryBtn).toBeEnabled();
  },
};

export const FormControls: Story = {
  render: () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--tz-space-6)] max-w-4xl">
      <TextField
        label="Ticari Ünvan"
        defaultValue="Ayvalık Zeytin ve Sabun Üretim Ltd. Şti."
        helpText="Fatura üzerinde yer alacak resmi ünvan"
      />
      <NumberField
        label="Birim Satış Fiyatı"
        currency="TRY"
        defaultValue={680}
        helpText="KDV dahil fiyat"
      />
      <Select
        label="Kargo Şirketi"
        defaultValue="yk"
        options={[
          { value: 'yk', label: 'Yurtiçi Kargo' },
          { value: 'aras', label: 'Aras Kargo' },
        ]}
      />
      <Combobox
        label="Depo Lokasyonu"
        options={[
          { value: 'ayv', label: 'Ayvalık Merkez Depo' },
          { value: 'ist', label: 'İstanbul Tuzla Lojistik' },
        ]}
      />
      <DatePicker label="Sevkiyat Tarihi" defaultValue="2026-11-27" />
      <Textarea label="Paketleme Notu" defaultValue="Cam şişe koruyucu karton ile sarılacak." />
      <Checkbox label="Hediye paketi seçeneği sunulsun" defaultChecked />
      <Switch label="Uluslararası gönderime açık" defaultChecked />
      <RadioGroup
        label="Tahsilat Tipi"
        defaultValue="card"
        options={[
          { value: 'card', label: 'Kredi / Banka Kartı' },
          { value: 'eft', label: 'Havale / EFT' },
        ]}
      />
      <FileUpload label="Ürün Sertifikası" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText('Ticari Ünvan');
    await expect(input).toHaveValue('Ayvalık Zeytin ve Sabun Üretim Ltd. Şti.');
  },
};

export const FeedbackAndOverlays: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--tz-space-6)] max-w-4xl">
      <Banner
        tone="info"
        title="Kasım Hasat Kampanyası Aktif"
        description="Tüm 5L teneke zeytinyağı siparişlerinde ücretsiz kargo uygulanıyor."
      />
      <ProgressBar value={68} label="Aylık Satış Hedefi Tamamlanma Oranı" />
      <div className="flex items-center gap-[var(--tz-space-3)]">
        <Popover
          trigger={<Button variant="secondary">Stok Özeti Popover</Button>}
          title="Depo Dağılımı"
        >
          <p>Ayvalık Depo: 140 adet · İstanbul Depo: 85 adet</p>
        </Popover>
        <Tooltip content="Faturayı PDF olarak indir">
          <Button variant="secondary">Tooltip Örneği</Button>
        </Tooltip>
        <DropdownMenu
          trigger={<Button variant="secondary">Hızlı İşlemler</Button>}
          items={[
            { id: '1', label: 'Kargo Barkodu Yazdır', shortcut: 'Ctrl+P' },
            { id: '2', label: 'Siparişi İptal Et', destructive: true },
          ]}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--tz-space-4)]">
        <EmptyState
          title="İade talebi bulunmuyor"
          description="Son 30 gün içerisinde oluşturulmuş bir iade kaydı yok."
        />
        <ErrorState
          title="Muhasebe entegrasyonu yanıt vermiyor"
          description="E-Fatura servisi geçici olarak bakımda."
          errorCode="GIB_503"
        />
      </div>
      <Toast open={false} onOpenChange={() => undefined} title="Kaydedildi" />
    </div>
  ),
};

export const NavigationDataAndPage: Story = {
  render: () => (
    <div className="flex flex-col gap-[var(--tz-space-6)] max-w-5xl">
      <TopBar storeName="Ayvalık Zeytin Evi" />
      <Breadcrumbs
        items={[
          { label: 'Mağaza', href: '#store' },
          { label: 'Katalog', href: '#catalog' },
          { label: 'Zeytinyağı', current: true },
        ]}
      />
      <PageHeader
        title="Stok ve Satış Analizi"
        description="Bölgesel satış grafikleri ve sipariş hareketleri"
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--tz-space-4)]">
        <StatCard label="Günlük Satış" value="₺14.850,00" changePercent={8.4} />
        <LineChartCard
          title="Haftalık Sipariş Trendi"
          data={[
            { label: 'Pzt', value: 14 },
            { label: 'Sal', value: 19 },
            { label: 'Çar', value: 23 },
          ]}
          height={160}
        />
        <BarChartCard
          title="Kanal Dağılımı"
          data={[
            { label: 'Web', value: 78 },
            { label: 'Mağaza', value: 34 },
          ]}
          height={160}
        />
      </div>
      <Section title="Sipariş Detay ve Geçmiş">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-[var(--tz-space-4)]">
          <DescriptionList
            items={[
              { term: 'Müşteri', details: 'Zeynep Karahan' },
              { term: 'Teslimat İlçesi', details: 'Kadıköy / İstanbul' },
            ]}
          />
          <Card title="Hareket Geçmişi">
            <Timeline
              events={[
                {
                  id: '1',
                  title: 'Kargoya teslim edildi',
                  timestamp: '27 Kas 2026 16:00',
                  tone: 'success',
                },
              ]}
            />
          </Card>
        </div>
      </Section>
      <Tabs
        items={[
          {
            value: 'active',
            label: 'Aktif Ürünler',
            content: (
              <DataTable
                data={[
                  { sku: 'AYV-EH-500', name: 'Erken Hasat 500 ml', stock: 142 },
                  { sku: 'AYV-TB-2000', name: 'Taş Baskı 2 L', stock: 64 },
                ]}
                columns={[
                  { accessorKey: 'sku', header: 'SKU' },
                  { accessorKey: 'name', header: 'Ürün Adı' },
                  { accessorKey: 'stock', header: 'Stok Adedi' },
                ]}
              />
            ),
          },
        ]}
      />
      <Pagination page={1} totalPages={3} onPageChange={() => undefined} />
      <SideNav
        brandName="Tezgah"
        items={[
          {
            id: '1',
            label: 'Siparişler',
            active: true,
            icon: <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />,
          },
        ]}
      />
    </div>
  ),
};
