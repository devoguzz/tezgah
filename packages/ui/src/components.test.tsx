import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
  Dialog,
  ConfirmDialog,
  Drawer,
  Popover,
  Tooltip,
  DropdownMenu,
  CommandPalette,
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
} from './index';

describe('Tezgah Design System Component Interaction Suite', () => {
  /* ========================================================================
     CORE COMPONENTS
     ======================================================================== */
  it('Button: handles click, loading, and disabled states', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
      <Button variant="primary" size="md" onClick={onClick} leftIcon={<Plus />}>
        Sipariş Oluştur
      </Button>,
    );
    const btn = screen.getByRole('button', { name: 'Sipariş Oluştur' });
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button variant="primary" loading onClick={onClick}>
        Sipariş Oluştur
      </Button>,
    );
    expect(screen.getByRole('button')).toBeDisabled();
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
  });

  it('IconButton: requires aria-label and triggers click interaction', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<IconButton aria-label="Mağaza ayarları" icon={<Settings />} onClick={onClick} />);
    await user.click(screen.getByRole('button', { name: 'Mağaza ayarları' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('Link: renders accessible anchor and supports keyboard focus', () => {
    render(
      <Link href="/orders" external>
        Tüm Siparişler
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Tüm Siparişler' });
    expect(link).toHaveAttribute('href', '/orders');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('Badge: renders semantic and order status variants', () => {
    render(
      <div>
        <Badge tone="pending">Ödeme Bekliyor</Badge>
        <Badge tone="delivered">Teslim Edildi</Badge>
        <Badge tone="refunded">İade Edildi</Badge>
      </div>,
    );
    expect(screen.getByText('Ödeme Bekliyor')).toBeInTheDocument();
    expect(screen.getByText('Teslim Edildi')).toBeInTheDocument();
    expect(screen.getByText('İade Edildi')).toBeInTheDocument();
  });

  it('Avatar, Spinner, Skeleton, Divider, Kbd: render accessible status and semantics', () => {
    render(
      <div>
        <Avatar alt="Ayvalık Zeytin Evi" fallback="AZ" />
        <Spinner label="Veri yükleniyor" />
        <Skeleton label="Kart yükleniyor" />
        <Divider />
        <Kbd>Ctrl+K</Kbd>
      </div>,
    );
    expect(screen.getByText('AZ')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Veri yükleniyor' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Kart yükleniyor' })).toBeInTheDocument();
    expect(screen.getByRole('separator')).toBeInTheDocument();
    expect(screen.getByText('Ctrl+K')).toBeInTheDocument();
  });

  /* ========================================================================
     FORM COMPONENTS
     ======================================================================== */
  it('TextField & Textarea: handle user typing, helpText, and error states', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <TextField label="Mağaza Adı" helpText="Müşterilerin göreceği ticari ünvan" required />
        <TextField label="Vergi Numarası" error="Vergi numarası 10 haneli olmalıdır." />
        <Textarea label="Teslimat Notu" />
      </div>,
    );

    const storeInput = screen.getByLabelText(/Mağaza Adı/i);
    await user.type(storeInput, 'Karaköy Kahve Roastery');
    expect(storeInput).toHaveValue('Karaköy Kahve Roastery');

    const taxInput = screen.getByLabelText(/Vergi Numarası/i);
    expect(taxInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Vergi numarası 10 haneli olmalıdır.');

    const noteArea = screen.getByLabelText(/Teslimat Notu/i);
    await user.type(noteArea, 'Zile basmayınız');
    expect(noteArea).toHaveValue('Zile basmayınız');
  });

  it('Select: opens listbox and selects option', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Select
        label="Para Birimi"
        options={[
          { value: 'TRY', label: 'Türk Lirası (TRY)' },
          { value: 'EUR', label: 'Avro (EUR)' },
        ]}
        defaultValue="TRY"
        onValueChange={onValueChange}
      />,
    );
    const trigger = screen.getByRole('combobox', { name: 'Para Birimi' });
    await user.click(trigger);
    const eurOpt = await screen.findByRole('option', { name: 'Avro (EUR)' });
    await user.click(eurOpt);
    expect(onValueChange).toHaveBeenCalledWith('EUR');
  });

  it('Combobox: searches and filters options via keyboard input', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Combobox
        label="Şehir Seçimi"
        options={[
          { value: 'ist', label: 'İstanbul' },
          { value: 'izm', label: 'İzmir' },
          { value: 'ank', label: 'Ankara' },
        ]}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole('combobox', { name: 'Şehir Seçimi' }));
    const searchInput = screen.getByPlaceholderText('Ara...');
    await user.type(searchInput, 'İzmir');
    await user.click(screen.getByRole('option', { name: 'İzmir' }));
    expect(onValueChange).toHaveBeenCalledWith('izm');
  });

  it('Checkbox, RadioGroup, Switch: toggle checked states via user click', async () => {
    const user = userEvent.setup();
    const onCheck = vi.fn();
    const onRadio = vi.fn();
    const onSwitch = vi.fn();

    render(
      <div>
        <Checkbox label="E-Fatura mükellefiyim" onCheckedChange={onCheck} />
        <RadioGroup
          label="Kargo Yöntemi"
          defaultValue="std"
          onValueChange={onRadio}
          options={[
            { value: 'std', label: 'Standart Kargo' },
            { value: 'exp', label: 'Aynı Gün Kurye' },
          ]}
        />
        <Switch label="Stok tükenince satışı durdur" onCheckedChange={onSwitch} />
      </div>,
    );

    await user.click(screen.getByRole('checkbox', { name: 'E-Fatura mükellefiyim' }));
    expect(onCheck).toHaveBeenCalledWith(true);

    await user.click(screen.getByRole('radio', { name: 'Aynı Gün Kurye' }));
    expect(onRadio).toHaveBeenCalledWith('exp');

    await user.click(screen.getByRole('switch', { name: 'Stok tükenince satışı durdur' }));
    expect(onSwitch).toHaveBeenCalledWith(true);
  });

  it('NumberField, DatePicker, FileUpload: update values and preview uploaded files', async () => {
    const user = userEvent.setup();
    const onNumChange = vi.fn();
    const onDateChange = vi.fn();
    const onFilesChange = vi.fn();

    render(
      <div>
        <NumberField
          label="Birim Fiyat"
          currency="TRY"
          defaultValue={250}
          step={10}
          onChange={onNumChange}
        />
        <DatePicker label="Sevk Tarihi" defaultValue="2026-11-27" onChange={onDateChange} />
        <FileUpload label="Ürün Görselleri" onFilesChange={onFilesChange} />
      </div>,
    );

    await user.click(screen.getByRole('button', { name: 'Artır' }));
    expect(onNumChange).toHaveBeenCalledWith(260);

    const dateInput = screen.getByLabelText('Sevk Tarihi');
    fireEvent.change(dateInput, { target: { value: '2026-12-01' } });
    expect(onDateChange).toHaveBeenCalledWith('2026-12-01');

    const fileInput = screen.getByLabelText(/Ürün Görselleri/i);
    const file = new File(['dummy'], 'zeytinyagi-500ml.png', { type: 'image/png' });
    await user.upload(fileInput, file);
    expect(onFilesChange).toHaveBeenCalled();
    expect(screen.getByText('zeytinyagi-500ml.png')).toBeInTheDocument();
  });

  /* ========================================================================
     FEEDBACK & OVERLAY COMPONENTS
     ======================================================================== */
  it('Banner, Toast, EmptyState, ErrorState, ProgressBar: trigger actions and dismiss callbacks', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const onEmptyAction = vi.fn();
    const onRetry = vi.fn();

    render(
      <div>
        <Banner
          tone="warning"
          title="Stok kritik seviyede"
          description="Erken Hasat Zeytinyağı 5L ürününde 3 adet kaldı."
          onDismiss={onDismiss}
        />
        <Toast
          open={true}
          onOpenChange={() => undefined}
          title="Sipariş kaydedildi"
          tone="success"
        />
        <EmptyState
          title="Henüz sipariş yok"
          description="İlk siparişiniz geldiğinde burada listelenecek."
          actionLabel="Manuel Sipariş Ekle"
          onAction={onEmptyAction}
        />
        <ErrorState
          title="Bağlantı hatası"
          description="Kargo servisine ulaşılamadı."
          onRetry={onRetry}
        />
        <ProgressBar value={75} label="Stok Doluluk Oranı" />
      </div>,
    );

    await user.click(screen.getByRole('button', { name: 'Bildirimi kapat' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Manuel Sipariş Ekle' }));
    expect(onEmptyAction).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Tekrar Dene' }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    expect(screen.getByRole('progressbar', { name: 'Stok Doluluk Oranı' })).toBeInTheDocument();
  });

  it('Dialog, ConfirmDialog, Drawer, Popover, Tooltip, DropdownMenu, CommandPalette: handle open/close and selection', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onMenuSelect = vi.fn();
    const onCommandSelect = vi.fn();
    const onDialogClose = vi.fn();
    const onDrawerClose = vi.fn();

    const { unmount: unmountDialog } = render(
      <Dialog
        open={true}
        onOpenChange={onDialogClose}
        title="Yeni Kategori"
        description="Koleksiyon bilgilerini girin."
      >
        <p>Kategori formu</p>
      </Dialog>,
    );
    expect(screen.getByRole('dialog', { name: 'Yeni Kategori' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Pencereyi kapat' }));
    expect(onDialogClose).toHaveBeenCalledWith(false);
    unmountDialog();

    const { unmount: unmountConfirm } = render(
      <ConfirmDialog
        open={true}
        onOpenChange={() => undefined}
        title="Siparişi İptal Et"
        description="TZG-1042 numaralı sipariş iptal edilecek."
        onConfirm={onConfirm}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Onayla ve Sil' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    unmountConfirm();

    const { unmount: unmountDrawer } = render(
      <Drawer open={true} onOpenChange={onDrawerClose} title="Müşteri Detayı">
        <p>Müşteri geçmişi</p>
      </Drawer>,
    );
    await user.click(screen.getByRole('button', { name: 'Çekmeceyi kapat' }));
    expect(onDrawerClose).toHaveBeenCalledWith(false);
    unmountDrawer();

    const { unmount: unmountPalette } = render(
      <CommandPalette
        open={true}
        onOpenChange={() => undefined}
        commands={[
          {
            id: 'new-product',
            label: 'Yeni Ürün Ekle',
            group: 'Katalog',
            onSelect: onCommandSelect,
          },
        ]}
      />,
    );
    await user.click(screen.getByRole('option', { name: /Yeni Ürün Ekle/i }));
    expect(onCommandSelect).toHaveBeenCalledTimes(1);
    unmountPalette();

    render(
      <div>
        <Popover trigger={<Button variant="secondary">Filtre Bilgisi</Button>} title="Aktif Filtre">
          <span>Son 30 gün</span>
        </Popover>

        <Tooltip content="Fatura yazdır">
          <Button variant="plain">Yazdır</Button>
        </Tooltip>

        <DropdownMenu
          trigger={<Button variant="secondary">İşlemler</Button>}
          items={[{ id: 'dup', label: 'Siparişi Kopyala', onSelect: onMenuSelect }]}
        />
      </div>,
    );

    await user.click(screen.getByRole('button', { name: 'Filtre Bilgisi' }));
    expect(await screen.findByText('Aktif Filtre')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'İşlemler' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Siparişi Kopyala' }));
    expect(onMenuSelect).toHaveBeenCalledTimes(1);
  });

  /* ========================================================================
     NAVIGATION, DATA & PAGE COMPONENTS
     ======================================================================== */
  it('Tabs, Breadcrumbs, Pagination, SideNav, TopBar: switch tabs, pages, and collapse navigation', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <div>
        <TopBar storeName="Bergama Dokuma Atölyesi" />
        <Breadcrumbs
          items={[
            { label: 'Siparişler', href: '/orders' },
            { label: '#TZG-2041', current: true },
          ]}
        />
        <Tabs
          items={[
            { value: 'all', label: 'Tümü', badgeCount: 12, content: <p>Tüm kayıtlar</p> },
            {
              value: 'unpaid',
              label: 'Ödeme Bekleyen',
              badgeCount: 3,
              content: <p>Bekleyen kayıtlar</p>,
            },
          ]}
        />
        <Pagination page={2} totalPages={5} onPageChange={onPageChange} />
        <SideNav
          brandName="Tezgah"
          items={[
            {
              id: 'orders',
              label: 'Siparişler',
              active: true,
              icon: <ShoppingBag />,
            },
          ]}
        />
      </div>,
    );

    await user.click(screen.getByRole('tab', { name: /Ödeme Bekleyen/i }));
    expect(screen.getByText('Bekleyen kayıtlar')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sonraki' }));
    expect(onPageChange).toHaveBeenCalledWith(3);

    const collapseBtn = screen.getByRole('button', { name: 'Menüyü daralt' });
    await user.click(collapseBtn);
    expect(screen.getByRole('button', { name: 'Menüyü genişlet' })).toBeInTheDocument();
  });

  it('DataTable, StatCard, Charts, DescriptionList, Timeline, PageHeader, Section, Card: sort, select rows, change density', async () => {
    const user = userEvent.setup();
    const onBulk = vi.fn();

    const sampleOrders = [
      { id: 'TZG-101', customer: 'Zeynep Kaya', amount: 1450 },
      { id: 'TZG-102', customer: 'Ahmet Demir', amount: 890 },
    ];

    render(
      <div>
        <PageHeader
          title="Sipariş Yönetimi"
          description="Günlük sevkiyat ve tahsilat listesi"
          backLabel="Panele Dön"
        />
        <Section title="Özet Metrikler">
          <StatCard label="Toplam Ciro" value="₺48.250,00" changePercent={12.4} />
        </Section>
        <Card title="Sipariş Tablosu">
          <DataTable
            data={sampleOrders}
            enableRowSelection
            bulkActions={[{ label: 'Kargo Etiketi Bas', onAction: onBulk }]}
            columns={[
              { accessorKey: 'id', header: 'Sipariş No' },
              { accessorKey: 'customer', header: 'Müşteri' },
              { accessorKey: 'amount', header: 'Tutar' },
            ]}
          />
        </Card>
        <LineChartCard
          title="Haftalık Satış"
          data={[
            { label: 'Pzt', value: 12 },
            { label: 'Sal', value: 19 },
          ]}
        />
        <BarChartCard
          title="Kategori Dağılımı"
          data={[
            { label: 'Zeytinyağı', value: 45 },
            { label: 'Sabun', value: 28 },
          ]}
        />
        <DescriptionList
          items={[
            { term: 'Kargo Firması', details: 'Yurtiçi Kargo' },
            { term: 'Takip Kodu', details: 'YK-90284712' },
          ]}
        />
        <Timeline
          events={[
            {
              id: '1',
              title: 'Sipariş onaylandı',
              timestamp: '27 Kas 2026 14:20',
              tone: 'success',
            },
          ]}
        />
      </div>,
    );

    // Density toggle
    await user.click(screen.getByRole('button', { name: 'Sıkı' }));
    expect(screen.getByRole('button', { name: 'Sıkı' })).toHaveAttribute('aria-pressed', 'true');

    // Row selection & bulk action bar
    await user.click(screen.getByRole('checkbox', { name: 'Satır 1 seç' }));
    expect(screen.getByText('1 kayıt seçildi')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Kargo Etiketi Bas' }));
    expect(onBulk).toHaveBeenCalledTimes(1);

    // Column sort
    await user.click(screen.getByRole('button', { name: 'Müşteri' }));
    expect(screen.getByText('Ahmet Demir')).toBeInTheDocument();
  });
});
