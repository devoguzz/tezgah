import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Controller, useFieldArray, useForm, useWatch, type FieldPath } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink, useBlocker, useNavigate } from '@tanstack/react-router';
import { Plus, Trash2 } from 'lucide-react';
import {
  Banner,
  Button,
  Card,
  ConfirmDialog,
  ErrorState,
  FileUpload,
  NumberField,
  Select,
  Skeleton,
  TextField,
  Textarea,
  Toast,
  type UploadedPreviewFile,
} from '@tezgah/ui';
import {
  can,
  type CurrencyCode,
  type Product,
  type ProductImage,
  type ProductOption,
} from '@tezgah/contracts';
import { useAuth } from '../auth/AuthContext';
import { useAppLocale, useT } from '../i18n/I18nProvider';
import { ApiProblemError, adminApi } from '../lib/api-client';
import {
  ProductFormValuesSchema,
  generateVariantCombinations,
  majorToMinorUnits,
  minorToMajorUnits,
  slugifyProductTitle,
  toUpsertProductBody,
  type ProductFormValues,
} from '../lib/product-utils';
import { NotFoundPage } from './NotFoundPage';

interface OptionDraft {
  id: string;
  name: string;
  rawValues: string;
}

function productToFormValues(product: Product): ProductFormValues {
  return {
    title: product.title,
    slug: product.slug,
    description: product.description,
    categoryId: product.categoryId,
    status: product.status,
    vatRatePercent: product.vatRatePercent,
    originRegion: product.originRegion,
    images: product.images,
    options: product.options,
    variants: product.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      title: v.title,
      optionValues: v.optionValues,
      priceMinor: v.price.amount,
      compareAtPriceMinor: v.compareAtPrice?.amount ?? null,
      barcode: v.barcode,
      weightGrams: v.weightGrams,
    })),
  };
}

function createInitialFormValues(
  defaultCategoryId: string,
  defaultOrigin: string,
): ProductFormValues {
  const initialVariants = generateVariantCombinations([], [], 'PRD');
  return {
    title: '',
    slug: '',
    description: '',
    categoryId: defaultCategoryId,
    status: 'active',
    vatRatePercent: 20,
    originRegion: defaultOrigin,
    images: [],
    options: [],
    variants: initialVariants,
  };
}

export function ProductFormPage({
  mode,
  productId,
  justCreated = false,
}: {
  mode: 'create' | 'edit';
  productId?: string;
  justCreated?: boolean;
}): React.JSX.Element {
  const t = useT();
  const { locale } = useAppLocale();
  const { session } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(mode === 'edit');
  const [optionDrafts, setOptionDrafts] = useState<OptionDraft[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [serverBannerError, setServerBannerError] = useState<string | null>(null);
  const [toastState, setToastState] = useState<{
    open: boolean;
    tone: 'success' | 'critical';
    title: string;
  }>(() =>
    justCreated
      ? { open: true, tone: 'success', title: t('productForm.toast.created') }
      : { open: false, tone: 'success', title: '' },
  );

  const bypassBlockerRef = useRef(false);
  const hydratedProductIdRef = useRef<string | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ['admin', 'categories', session?.activeTenant.id],
    queryFn: () => adminApi.listCategories(),
    enabled: Boolean(session),
  });

  const productQuery = useQuery({
    queryKey: ['admin', 'product', session?.activeTenant.id, productId],
    queryFn: () => adminApi.getProduct(productId ?? ''),
    enabled: Boolean(session && mode === 'edit' && productId),
    retry: false,
  });

  const defaultCurrency: CurrencyCode = session?.activeTenant.defaultCurrency ?? 'TRY';
  const canUpdatePrice = session ? can(session.role, 'product:price:update') : false;
  const canDeleteProduct = session ? can(session.role, 'product:delete') : false;

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    reset,
    setError,
    clearErrors,
    formState: { errors, isDirty },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(ProductFormValuesSchema),
    defaultValues: createInitialFormValues('', t('productForm.defaultOrigin')),
  });

  const { fields: variantFields, replace: replaceVariants } = useFieldArray({
    control,
    name: 'variants',
  });

  // Initialize default category on create mode when categories arrive
  useEffect(() => {
    if (mode === 'create' && categoriesQuery.data?.items.length && !getValues('categoryId')) {
      const firstCat = categoriesQuery.data.items[0];
      if (firstCat) {
        setValue('categoryId', firstCat.id, { shouldDirty: false });
      }
    }
  }, [categoriesQuery.data?.items, getValues, mode, setValue]);

  // Hydrate edit form when product loads
  useEffect(() => {
    if (
      mode === 'edit' &&
      productQuery.data &&
      hydratedProductIdRef.current !== productQuery.data.id
    ) {
      hydratedProductIdRef.current = productQuery.data.id;
      const formVals = productToFormValues(productQuery.data);
      reset(formVals);
      setOptionDrafts(
        productQuery.data.options.map((opt, idx) => ({
          id: `opt-${idx}-${opt.name}`,
          name: opt.name,
          rawValues: opt.values.join(', '),
        })),
      );
      setSlugManuallyEdited(true);
    }
  }, [mode, productQuery.data, reset]);

  const watchedSlug = useWatch({ control, name: 'slug' });
  const watchedImages = useWatch({ control, name: 'images' });
  const validSlugSyntax = /^[a-z0-9-]+$/.test(watchedSlug) && watchedSlug.length >= 2;

  const slugCheckQuery = useQuery({
    queryKey: ['admin', 'slug-check', session?.activeTenant.id, watchedSlug, productId ?? 'new'],
    queryFn: () => adminApi.checkProductSlug(watchedSlug, mode === 'edit' ? productId : undefined),
    enabled: Boolean(session && validSlugSyntax),
  });

  // Block SPA route transitions & browser tab unload when form has unsaved edits
  const blocker = useBlocker({
    shouldBlockFn: () => isDirty && !bypassBlockerRef.current,
    enableBeforeUnload: () => isDirty && !bypassBlockerRef.current,
    withResolver: true,
  });

  const applyOptionsAndRegenerateVariants = useCallback(
    (nextDrafts: OptionDraft[]) => {
      setOptionDrafts(nextDrafts);
      const parsedOptions: ProductOption[] = nextDrafts
        .map((d) => ({
          name: d.name.trim(),
          values: d.rawValues
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean),
        }))
        .filter((o) => o.name.length > 0 && o.values.length > 0);

      setValue('options', parsedOptions, { shouldDirty: true });
      const currentTitle = getValues('title') || 'PRD';
      const currentVariants = getValues('variants');
      const generated = generateVariantCombinations(parsedOptions, currentVariants, currentTitle);
      replaceVariants(generated);
    },
    [getValues, replaceVariants, setValue],
  );

  const mapProblemErrorsToForm = useCallback(
    (problemErr: ApiProblemError) => {
      const violations = problemErr.problem.errors ?? [];
      if (violations.length === 0) {
        setServerBannerError(problemErr.problem.detail);
        return;
      }
      let mappedAny = false;
      for (const violation of violations) {
        const field = violation.field;
        if (
          field === 'title' ||
          field === 'slug' ||
          field === 'description' ||
          field === 'categoryId' ||
          field.startsWith('variants.')
        ) {
          setError(field as FieldPath<ProductFormValues>, {
            type: 'server',
            message: violation.message,
          });
          mappedAny = true;
        }
      }
      if (!mappedAny) {
        setServerBannerError(problemErr.problem.detail);
      }
    },
    [setError],
  );

  const saveMutation = useMutation({
    mutationFn: async (values: ProductFormValues) => {
      const body = toUpsertProductBody(values, defaultCurrency);
      if (mode === 'create') {
        return adminApi.createProduct(body);
      }
      return adminApi.updateProduct(productId ?? '', body);
    },
    onSuccess: async (savedProduct) => {
      setServerBannerError(null);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'inventory'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      void queryClient.invalidateQueries({
        queryKey: ['admin', 'product', session?.activeTenant.id, savedProduct.id],
      });

      const cleanValues = productToFormValues(savedProduct);
      reset(cleanValues);

      if (mode === 'create') {
        bypassBlockerRef.current = true;
        await navigate({
          to: '/products/$productId',
          params: { productId: savedProduct.id },
          search: { created: '1' },
          replace: true,
        });
      } else {
        setToastState({
          open: true,
          tone: 'success',
          title: t('productForm.toast.updated'),
        });
      }
    },
    onError: (err) => {
      if (err instanceof ApiProblemError) {
        mapProblemErrorsToForm(err);
      } else {
        setServerBannerError(err instanceof Error ? err.message : String(err));
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => adminApi.deleteProduct(productId ?? ''),
    onSuccess: async () => {
      bypassBlockerRef.current = true;
      void queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'inventory'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      await navigate({ to: '/products' });
    },
    onError: (err) => {
      setServerBannerError(err instanceof Error ? err.message : String(err));
    },
  });

  const submitForm = useCallback(() => {
    setServerBannerError(null);
    return handleSubmit((vals) => {
      saveMutation.mutate(vals);
    })();
  }, [handleSubmit, saveMutation]);

  // Ctrl+S / Cmd+S keyboard shortcut to save
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!saveMutation.isPending) {
          void submitForm();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [saveMutation.isPending, submitForm]);

  if (mode === 'edit' && productQuery.isLoading) {
    return (
      <div
        role="status"
        aria-label={t('productForm.loading')}
        className="flex flex-col gap-[var(--tz-space-4)]"
      >
        <Skeleton className="h-[var(--tz-space-12)] w-full" />
        <Skeleton className="h-[var(--tz-space-16)] w-full" />
      </div>
    );
  }

  if (mode === 'edit' && productQuery.isError) {
    if (productQuery.error instanceof ApiProblemError && productQuery.error.status === 404) {
      return <NotFoundPage />;
    }
    return (
      <ErrorState
        title={t('products.error.title')}
        description={
          productQuery.error instanceof Error
            ? productQuery.error.message
            : t('products.error.title')
        }
        retryLabel={t('dashboard.error.retry')}
        onRetry={() => {
          void productQuery.refetch();
        }}
      />
    );
  }

  const uploadedFiles: UploadedPreviewFile[] = watchedImages.map((img) => ({
    id: img.id,
    name: img.alt,
    sizeBytes: 128 * 1024,
    previewUrl: img.url,
    isPrimary: img.isPrimary,
  }));

  const handleFilesChange = (files: UploadedPreviewFile[]): void => {
    const mapped: ProductImage[] = files.map((f, idx) => ({
      id: f.id ?? `img-${idx}-${f.name}`,
      url: f.previewUrl ?? `blob:mock-${encodeURIComponent(f.name)}`,
      alt: f.name,
      isPrimary: Boolean(f.isPrimary),
      position: idx,
    }));
    setValue('images', mapped, { shouldDirty: true });
  };

  const resolveVariantFieldError = (
    idx: number,
    field: 'sku' | 'priceMinor' | 'compareAtPriceMinor' | 'barcode' | 'weightGrams',
  ): string | undefined => {
    const fieldErr = errors.variants?.[idx]?.[field];
    if (!fieldErr) return undefined;
    if (fieldErr.type === 'server' && fieldErr.message) {
      return fieldErr.message;
    }
    if (fieldErr.message === 'duplicate_sku') {
      return t('productForm.error.duplicateSku');
    }
    if (fieldErr.message === 'compare_below_price') {
      return t('productForm.error.compareAtPrice');
    }
    if (field === 'sku') return t('productForm.error.sku');
    if (field === 'priceMinor') return t('productForm.error.price');
    if (field === 'compareAtPriceMinor') return t('productForm.error.compareAtPrice');
    if (field === 'barcode') return t('productForm.error.barcode');
    return t('productForm.error.weight');
  };

  const slugServerTaken = slugCheckQuery.data?.available === false;
  const slugErrorText =
    errors.slug?.type === 'server'
      ? errors.slug.message
      : errors.slug
        ? t('productForm.error.slug')
        : slugServerTaken
          ? t('productForm.field.slug.taken')
          : undefined;

  const titleReg = register('title');
  const slugReg = register('slug');

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void submitForm();
      }}
      className="flex flex-col gap-[var(--tz-space-6)]"
    >
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-[var(--tz-space-4)] pb-[var(--tz-space-4)] border-b border-[var(--tz-border-default)]">
        <div className="flex flex-col gap-[var(--tz-space-1)]">
          <h1
            id="page-main-heading"
            tabIndex={-1}
            className="tz-text-2xl font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] focus:outline-none"
          >
            {mode === 'create' ? t('productForm.newTitle') : t('productForm.editTitle')}
          </h1>
          <p className="tz-text-sm text-[var(--tz-text-secondary)]">{t('productForm.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-[var(--tz-space-2)]">
          <RouterLink
            to="/products"
            className="inline-flex items-center px-[var(--tz-space-3)] py-[var(--tz-space-2)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-strong)] bg-[var(--tz-bg-surface)] hover:bg-[var(--tz-bg-surface-hover)] tz-text-sm font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)]"
          >
            {t('productForm.backToList')}
          </RouterLink>

          {mode === 'edit' && canDeleteProduct && (
            <Button
              type="button"
              variant="destructive"
              size="md"
              leftIcon={
                <Trash2
                  aria-hidden="true"
                  className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                  strokeWidth={1.5}
                />
              }
              onClick={() => setDeleteDialogOpen(true)}
            >
              {t('productForm.delete')}
            </Button>
          )}

          <Button type="submit" variant="primary" size="md" loading={saveMutation.isPending}>
            {saveMutation.isPending ? t('productForm.saving') : t('productForm.save')}
          </Button>
        </div>
      </div>

      {serverBannerError && (
        <Banner
          tone="critical"
          title={serverBannerError}
          onDismiss={() => setServerBannerError(null)}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-[var(--tz-space-6)] items-start">
        {/* Left Column: Core Info, Options & Variants */}
        <div className="lg:col-span-8 min-w-0 flex flex-col gap-[var(--tz-space-6)]">
          <Card title={t('productForm.basicCard.title')}>
            <div className="flex flex-col gap-[var(--tz-space-4)]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--tz-space-4)]">
                <TextField
                  id="product-title"
                  label={t('productForm.field.title')}
                  required
                  placeholder={t('productForm.field.title.placeholder')}
                  error={
                    errors.title?.type === 'server'
                      ? errors.title.message
                      : errors.title
                        ? t('productForm.error.title')
                        : undefined
                  }
                  {...titleReg}
                  onChange={(e) => {
                    void titleReg.onChange(e);
                    if (!slugManuallyEdited) {
                      const autoSlug = slugifyProductTitle(e.target.value);
                      setValue('slug', autoSlug, { shouldValidate: Boolean(autoSlug) });
                      clearErrors('slug');
                    }
                  }}
                />

                <TextField
                  id="product-slug"
                  label={t('productForm.field.slug')}
                  required
                  helpText={
                    slugCheckQuery.data?.available && validSlugSyntax
                      ? t('productForm.field.slug.available', { slug: watchedSlug })
                      : t('productForm.field.slug.help')
                  }
                  error={slugErrorText}
                  {...slugReg}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    clearErrors('slug');
                    void slugReg.onChange(e);
                  }}
                />
              </div>

              <Textarea
                id="product-description"
                label={t('productForm.field.description')}
                required
                rows={4}
                placeholder={t('productForm.field.description.placeholder')}
                error={
                  errors.description?.type === 'server'
                    ? errors.description.message
                    : errors.description
                      ? t('productForm.error.description')
                      : undefined
                }
                {...register('description')}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--tz-space-4)]">
                <TextField
                  id="product-origin"
                  label={t('productForm.field.originRegion')}
                  required
                  {...register('originRegion')}
                />

                <Controller
                  control={control}
                  name="vatRatePercent"
                  render={({ field }) => (
                    <NumberField
                      id="product-vat"
                      label={t('productForm.field.vatRate')}
                      value={field.value}
                      min={0}
                      max={100}
                      step={1}
                      onChange={(val) => field.onChange(Math.round(val))}
                    />
                  )}
                />
              </div>
            </div>
          </Card>

          {/* Variant Options Editor */}
          <Card
            title={t('productForm.optionsCard.title')}
            subtitle={t('productForm.optionsCard.subtitle')}
            headerAction={
              canUpdatePrice ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  leftIcon={
                    <Plus
                      aria-hidden="true"
                      className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                      strokeWidth={1.5}
                    />
                  }
                  onClick={() => {
                    const next: OptionDraft[] = [
                      ...optionDrafts,
                      { id: `opt-${Date.now()}`, name: '', rawValues: '' },
                    ];
                    setOptionDrafts(next);
                  }}
                >
                  {t('productForm.options.addOption')}
                </Button>
              ) : undefined
            }
          >
            {optionDrafts.length === 0 ? (
              <p className="tz-text-xs text-[var(--tz-text-secondary)]">
                {t('productForm.optionsCard.subtitle')}
              </p>
            ) : (
              <div className="flex flex-col gap-[var(--tz-space-4)]">
                {optionDrafts.map((draft, idx) => (
                  <div
                    key={draft.id}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-[var(--tz-space-3)] items-end p-[var(--tz-space-3)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-subtle)] bg-[var(--tz-bg-surface-subtle)]"
                  >
                    <div className="sm:col-span-4">
                      <TextField
                        id={`option-name-${idx}`}
                        label={`${t('productForm.options.nameLabel')} ${idx + 1}`}
                        disabled={!canUpdatePrice}
                        value={draft.name}
                        placeholder={t('productForm.options.namePlaceholder')}
                        onChange={(e) => {
                          const updated = optionDrafts.map((item, i) =>
                            i === idx ? { ...item, name: e.target.value } : item,
                          );
                          applyOptionsAndRegenerateVariants(updated);
                        }}
                      />
                    </div>
                    <div className="sm:col-span-6">
                      <TextField
                        id={`option-values-${idx}`}
                        label={`${t('productForm.options.valuesLabel')} ${idx + 1}`}
                        disabled={!canUpdatePrice}
                        value={draft.rawValues}
                        placeholder={t('productForm.options.valuesPlaceholder')}
                        onChange={(e) => {
                          const updated = optionDrafts.map((item, i) =>
                            i === idx ? { ...item, rawValues: e.target.value } : item,
                          );
                          applyOptionsAndRegenerateVariants(updated);
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2 flex justify-end">
                      {canUpdatePrice && (
                        <Button
                          type="button"
                          variant="plain"
                          size="sm"
                          onClick={() => {
                            const updated = optionDrafts.filter((_, i) => i !== idx);
                            applyOptionsAndRegenerateVariants(updated);
                          }}
                        >
                          {t('productForm.options.removeOption')}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Variants & Minor-Unit Pricing Editor */}
          <Card
            title={t('productForm.variantsCard.title')}
            subtitle={t('productForm.variantsCard.subtitle')}
          >
            <div className="flex flex-col gap-[var(--tz-space-4)]">
              {!canUpdatePrice && <Banner tone="info" title={t('productForm.staffPriceNotice')} />}

              <div className="flex flex-col gap-[var(--tz-space-4)]">
                {variantFields.map((vField, idx) => (
                  <div
                    key={vField.id}
                    className="p-[var(--tz-space-4)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)] flex flex-col gap-[var(--tz-space-3)]"
                  >
                    <div className="flex items-center justify-between gap-[var(--tz-space-2)] pb-[var(--tz-space-2)] border-b border-[var(--tz-border-subtle)]">
                      <span className="tz-text-sm font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
                        {t('productForm.variant.combination')}: {vField.title}
                      </span>
                      <span className="tz-text-xs font-mono text-[var(--tz-text-muted)]">
                        #{idx + 1}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[var(--tz-space-3)]">
                      <TextField
                        id={`variant-sku-${idx}`}
                        label={t('productForm.variant.sku')}
                        required
                        error={resolveVariantFieldError(idx, 'sku')}
                        {...register(`variants.${idx}.sku`)}
                      />

                      <Controller
                        control={control}
                        name={`variants.${idx}.priceMinor`}
                        render={({ field }) => (
                          <NumberField
                            id={`variant-price-${idx}`}
                            label={t('productForm.variant.price')}
                            currency={defaultCurrency}
                            locale={locale}
                            value={minorToMajorUnits(field.value)}
                            min={0.01}
                            step={1}
                            readOnly={!canUpdatePrice}
                            helpText={
                              !canUpdatePrice ? t('productForm.staffPriceReadOnlyHelp') : undefined
                            }
                            error={resolveVariantFieldError(idx, 'priceMinor')}
                            onChange={(majorVal) => field.onChange(majorToMinorUnits(majorVal))}
                          />
                        )}
                      />

                      <Controller
                        control={control}
                        name={`variants.${idx}.compareAtPriceMinor`}
                        render={({ field }) => (
                          <NumberField
                            id={`variant-compare-price-${idx}`}
                            label={t('productForm.variant.compareAtPrice')}
                            currency={defaultCurrency}
                            locale={locale}
                            value={field.value !== null ? minorToMajorUnits(field.value) : 0}
                            min={0}
                            step={1}
                            readOnly={!canUpdatePrice}
                            helpText={
                              !canUpdatePrice ? t('productForm.staffPriceReadOnlyHelp') : undefined
                            }
                            error={resolveVariantFieldError(idx, 'compareAtPriceMinor')}
                            onChange={(majorVal) => {
                              const minor = majorToMinorUnits(majorVal);
                              field.onChange(minor > 0 ? minor : null);
                            }}
                          />
                        )}
                      />

                      <TextField
                        id={`variant-barcode-${idx}`}
                        label={t('productForm.variant.barcode')}
                        required
                        error={resolveVariantFieldError(idx, 'barcode')}
                        {...register(`variants.${idx}.barcode`)}
                      />

                      <Controller
                        control={control}
                        name={`variants.${idx}.weightGrams`}
                        render={({ field }) => (
                          <NumberField
                            id={`variant-weight-${idx}`}
                            label={t('productForm.variant.weight')}
                            value={field.value}
                            min={1}
                            max={250000}
                            step={50}
                            error={resolveVariantFieldError(idx, 'weightGrams')}
                            onChange={(val) => field.onChange(Math.max(1, Math.round(val)))}
                          />
                        )}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Status, Category & Media Gallery */}
        <div className="lg:col-span-4 min-w-0 flex flex-col gap-[var(--tz-space-6)]">
          <Card title={t('productForm.field.status')}>
            <div className="flex flex-col gap-[var(--tz-space-4)]">
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select
                    id="product-status"
                    label={t('productForm.field.status')}
                    value={field.value}
                    onValueChange={(val) => field.onChange(val)}
                    options={[
                      { value: 'active', label: t('productStatus.active') },
                      { value: 'draft', label: t('productStatus.draft') },
                      { value: 'archived', label: t('productStatus.archived') },
                    ]}
                  />
                )}
              />

              <Controller
                control={control}
                name="categoryId"
                render={({ field }) => (
                  <Select
                    id="product-category"
                    label={t('productForm.field.category')}
                    value={field.value}
                    error={errors.categoryId ? t('productForm.error.category') : undefined}
                    onValueChange={(val) => field.onChange(val)}
                    options={(categoriesQuery.data?.items ?? []).map((cat) => ({
                      value: cat.id,
                      label: cat.name,
                    }))}
                  />
                )}
              />
            </div>
          </Card>

          <Card
            title={t('productForm.imagesCard.title')}
            subtitle={t('productForm.imagesCard.subtitle')}
          >
            <FileUpload
              id="product-images"
              label={t('productForm.imagesCard.title')}
              files={uploadedFiles}
              onFilesChange={handleFilesChange}
              dropzoneLabel={t('productForm.images.dropzone')}
              primaryBadgeLabel={t('productForm.images.primaryBadge')}
            />
          </Card>
        </div>
      </div>

      {/* Unsaved Changes Navigation Blocker ConfirmDialog */}
      <ConfirmDialog
        open={blocker.status === 'blocked'}
        onOpenChange={(open) => {
          if (!open && blocker.status === 'blocked') {
            blocker.reset();
          }
        }}
        title={t('productForm.unsaved.title')}
        description={t('productForm.unsaved.description')}
        confirmLabel={t('productForm.unsaved.leave')}
        cancelLabel={t('productForm.unsaved.stay')}
        onConfirm={() => {
          if (blocker.status === 'blocked') {
            blocker.proceed();
          }
        }}
      />

      {/* Owner-Only Product Deletion ConfirmDialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={t('productForm.deleteDialog.title')}
        description={t('productForm.deleteDialog.description', {
          title: productQuery.data?.title ?? getValues('title'),
        })}
        confirmLabel={t('productForm.deleteDialog.confirm')}
        cancelLabel={t('orderDetail.cancelDialog.cancel')}
        onConfirm={() => {
          deleteMutation.mutate();
        }}
      />

      <Toast
        open={toastState.open}
        onOpenChange={(open) => setToastState((prev) => ({ ...prev, open }))}
        tone={toastState.tone}
        title={toastState.title}
      />
    </form>
  );
}
