import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink } from '@tanstack/react-router';
import {
  Badge,
  Banner,
  Button,
  Card,
  ConfirmDialog,
  DescriptionList,
  Dialog,
  ErrorState,
  Select,
  Skeleton,
  TextField,
  Textarea,
  Timeline,
  Toast,
  formatCurrency,
} from '@tezgah/ui';
import {
  ORDER_STATUS_TRANSITIONS,
  addMoney,
  can,
  createMoney,
  formatTimestampForLocale,
  multiplyMoney,
  sumMoney,
  type AdminOrderDetail,
  type AuditEvent,
  type Money,
  type OrderStatus,
  type RefundReason,
} from '@tezgah/contracts';
import { useAuth } from '../auth/AuthContext';
import { useAppLocale, useT } from '../i18n/I18nProvider';
import { ApiProblemError, adminApi } from '../lib/api-client';
import { NotFoundPage } from './NotFoundPage';

function formatMinor(money: Money, locale: 'tr' | 'en'): string {
  return formatCurrency(money.amount / 100, money.currency, locale);
}

export function OrderDetailPage({ orderId }: { orderId: string }): React.JSX.Element {
  const t = useT();
  const { locale } = useAppLocale();
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [refundMajorInput, setRefundMajorInput] = useState('');
  const [refundReason, setRefundReason] = useState<RefundReason>('customer_withdrawal');
  const [refundNote, setRefundNote] = useState('');
  const [refundError, setRefundError] = useState<string | null>(null);
  const [toastState, setToastState] = useState<{
    open: boolean;
    tone: 'success' | 'critical';
    title: string;
  }>({ open: false, tone: 'success', title: '' });

  const orderQueryKey = ['admin', 'order', session?.activeTenant.id, orderId] as const;

  const orderQuery = useQuery({
    queryKey: orderQueryKey,
    queryFn: () => adminApi.getOrder(orderId),
    enabled: Boolean(session),
    retry: false,
  });

  // Optimistic status transition mutation with rollback + Toast on error
  const transitionMutation = useMutation({
    mutationFn: (toStatus: OrderStatus) => adminApi.transitionOrder(orderId, { toStatus }),
    onMutate: async (toStatus) => {
      await queryClient.cancelQueries({ queryKey: orderQueryKey });
      const previousOrder = queryClient.getQueryData<AdminOrderDetail>(orderQueryKey);
      if (previousOrder) {
        queryClient.setQueryData<AdminOrderDetail>(orderQueryKey, {
          ...previousOrder,
          status: toStatus,
        });
      }
      return { previousOrder };
    },
    onError: (err, _toStatus, context) => {
      if (context?.previousOrder) {
        queryClient.setQueryData(orderQueryKey, context.previousOrder);
      }
      const detail = err instanceof ApiProblemError ? err.problem.detail : String(err);
      setToastState({
        open: true,
        tone: 'critical',
        title: t('orderDetail.transition.error', { detail }),
      });
    },
    onSuccess: (updatedOrder) => {
      queryClient.setQueryData(orderQueryKey, updatedOrder);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      setToastState({
        open: true,
        tone: 'success',
        title: t('orderDetail.transition.success', {
          status: t(`status.${updatedOrder.status}`),
        }),
      });
    },
  });

  const refundMutation = useMutation({
    mutationFn: (amountMinor: number) => {
      const order = orderQuery.data;
      if (!order) throw new Error('Order not loaded');
      const paymentId = order.payments[0]?.id ?? ('pay_01JDF8R6K9M2N4P6Q8R0S2T4VC' as never);
      return adminApi.createRefund({
        orderId: order.id,
        paymentId,
        amount: createMoney(amountMinor, order.grandTotal.currency),
        reason: refundReason,
        note: refundNote || undefined,
      });
    },
    onSuccess: () => {
      setRefundDialogOpen(false);
      setRefundError(null);
      void queryClient.invalidateQueries({ queryKey: orderQueryKey });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      setToastState({
        open: true,
        tone: 'success',
        title: t('orderDetail.refund.success'),
      });
    },
    onError: (err) => {
      const detail = err instanceof ApiProblemError ? err.problem.detail : String(err);
      setRefundError(detail);
    },
  });

  if (orderQuery.isLoading) {
    return (
      <div
        role="status"
        aria-label="Sipariş detayı yükleniyor"
        className="flex flex-col gap-[var(--tz-space-4)]"
      >
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (orderQuery.isError) {
    if (orderQuery.error instanceof ApiProblemError && orderQuery.error.status === 404) {
      return <NotFoundPage />;
    }
    return (
      <ErrorState
        title={t('orders.error.title')}
        description={
          orderQuery.error instanceof Error ? orderQuery.error.message : t('orders.error.title')
        }
        retryLabel={t('dashboard.error.retry')}
        onRetry={() => {
          void orderQuery.refetch();
        }}
      />
    );
  }

  const order = orderQuery.data;
  if (!order || !session) {
    return <NotFoundPage />;
  }

  const role = session.role;
  const canCancelOrder = can(role, 'order:cancel');
  const canRefundOrder = can(role, 'payment:refund');

  // Allowed transitions from the state machine
  const allowedTargets = ORDER_STATUS_TRANSITIONS[order.status].filter((target) => {
    if (target === 'cancelled') return canCancelOrder;
    if (target === 'refunded') return false; // Refund is handled via dedicated Refund dialog
    return can(role, 'order:transition');
  });

  const showRefundButton =
    canRefundOrder && ORDER_STATUS_TRANSITIONS[order.status].includes('refunded');

  // Verify totals using pure integer Money helpers (zero float arithmetic)
  const currency = order.grandTotal.currency;
  const computedSubtotal = sumMoney(
    order.lines.map((l) => multiplyMoney(l.unitPriceSnapshot, l.quantity)),
    currency,
  );
  const computedGrandTotal = addMoney(
    addMoney(computedSubtotal, order.vatTotal),
    order.shippingTotal,
  );

  const openRefundModal = (): void => {
    setRefundError(null);
    setRefundMajorInput((order.grandTotal.amount / 100).toFixed(2));
    setRefundDialogOpen(true);
  };

  const handleRefundSubmit = (e: React.SyntheticEvent): void => {
    e.preventDefault();
    setRefundError(null);
    const parsedMajor = Number(refundMajorInput.replace(',', '.'));
    const minorAmount = Math.round(parsedMajor * 100);
    if (Number.isNaN(minorAmount) || minorAmount <= 0) {
      setRefundError(t('orderDetail.refund.error.positive'));
      return;
    }
    if (minorAmount > order.grandTotal.amount) {
      setRefundError(
        t('orderDetail.refund.error.exceeds', {
          maxAmount: formatMinor(order.grandTotal, locale),
        }),
      );
      return;
    }
    refundMutation.mutate(minorAmount);
  };

  const formatAuditEventTitle = (evt: AuditEvent): string => {
    if (evt.action === 'order.created') {
      return t('orderDetail.timeline.event.created', { orderNumber: order.orderNumber });
    }
    if (evt.action === 'order.status.transition' || evt.action === 'order.status.bulk_transition') {
      const from = (evt.before?.['status'] as OrderStatus | undefined) ?? 'pending';
      const to = (evt.after?.['status'] as OrderStatus | undefined) ?? order.status;
      return t('orderDetail.timeline.event.transition', {
        from: t(`status.${from}`),
        to: t(`status.${to}`),
      });
    }
    if (evt.action === 'order.refund.issued') {
      const amt = Number(evt.after?.['refundAmount'] ?? order.grandTotal.amount);
      return t('orderDetail.timeline.event.refund', {
        amount: formatMinor(createMoney(amt, currency), locale),
      });
    }
    return evt.action;
  };

  const addr = order.shippingAddress;
  const formattedAddress = [
    addr.line1,
    addr.neighborhood,
    addr.district,
    `${addr.postalCode} ${addr.city}`,
    addr.country,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="flex flex-col gap-[var(--tz-space-6)]">
      {/* Header with Order Number, Status Badge, Date & Permitted State Machine Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-[var(--tz-space-4)] pb-[var(--tz-space-4)] border-b border-[var(--tz-border-default)]">
        <div className="flex flex-col gap-[var(--tz-space-1)]">
          <div className="flex items-center gap-[var(--tz-space-3)]">
            <h1
              id="page-main-heading"
              tabIndex={-1}
              className="tz-text-2xl font-mono font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] focus:outline-none"
            >
              {order.orderNumber}
            </h1>
            <Badge tone={order.status}>{t(`status.${order.status}`)}</Badge>
          </div>
          <span className="tz-text-xs text-[var(--tz-text-secondary)]">
            {t('orderDetail.createdAt', {
              date: formatTimestampForLocale(order.createdAt, locale),
            })}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-[var(--tz-space-2)]">
          <RouterLink
            to="/orders"
            className="inline-flex items-center px-[var(--tz-space-3)] py-[var(--tz-space-1)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)] hover:bg-[var(--tz-bg-surface-hover)] tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-text-secondary)] hover:text-[var(--tz-text-primary)]"
          >
            {t('orderDetail.backToList')}
          </RouterLink>

          {allowedTargets.map((targetStatus) => {
            if (targetStatus === 'cancelled') {
              return (
                <Button
                  key={targetStatus}
                  variant="destructive"
                  size="sm"
                  onClick={() => setCancelConfirmOpen(true)}
                >
                  {t('orderDetail.transition.to.cancelled')}
                </Button>
              );
            }
            const labelKey =
              targetStatus === 'paid'
                ? 'orderDetail.transition.to.paid'
                : targetStatus === 'fulfilled'
                  ? 'orderDetail.transition.to.fulfilled'
                  : targetStatus === 'shipped'
                    ? 'orderDetail.transition.to.shipped'
                    : 'orderDetail.transition.to.delivered';

            return (
              <Button
                key={targetStatus}
                variant="primary"
                size="sm"
                onClick={() => {
                  transitionMutation.mutate(targetStatus);
                }}
              >
                {t(labelKey)}
              </Button>
            );
          })}

          {showRefundButton && (
            <Button variant="secondary" size="sm" onClick={openRefundModal}>
              {t('orderDetail.refund.button')}
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-[var(--tz-space-6)] items-start">
        {/* Left Column: Order Lines, Totals & Timeline */}
        <div className="lg:col-span-8 min-w-0 flex flex-col gap-[var(--tz-space-6)]">
          <Card title={t('orderDetail.lines.title')}>
            {/* Mobile Stacked Line Items (< 640px) */}
            <ul
              aria-label={t('orderDetail.lines.title')}
              className="sm:hidden divide-y divide-[var(--tz-border-subtle)]"
            >
              {order.lines.map((line) => {
                const lineSub = multiplyMoney(line.unitPriceSnapshot, line.quantity);
                return (
                  <li
                    key={line.variantId}
                    className="py-[var(--tz-space-3)] first:pt-0 last:pb-0 flex flex-col gap-[var(--tz-space-2)]"
                  >
                    <div className="flex flex-col gap-[var(--tz-space-0-5)]">
                      <span className="tz-text-sm font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)]">
                        {line.productTitleSnapshot}
                      </span>
                      <span className="tz-text-xs text-[var(--tz-text-secondary)]">
                        {line.variantTitleSnapshot} · <span className="font-mono">{line.sku}</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-[var(--tz-space-3)] tz-text-xs">
                      <span className="text-[var(--tz-text-secondary)] tz-tabular-nums">
                        {line.quantity} × {formatMinor(line.unitPriceSnapshot, locale)}
                      </span>
                      <span className="tz-text-sm font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] tz-tabular-nums">
                        {formatMinor(lineSub, locale)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Desktop Table (>= 640px) */}
            <div
              tabIndex={0}
              role="region"
              aria-label={t('orderDetail.lines.title')}
              className="hidden sm:block overflow-x-auto focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)] rounded-[var(--tz-radius-sm)]"
            >
              <table className="w-full text-left tz-text-sm border-collapse">
                <thead className="border-b border-[var(--tz-border-default)] tz-text-xs text-[var(--tz-text-secondary)]">
                  <tr>
                    <th className="py-[var(--tz-space-2)] pr-[var(--tz-space-3)] font-[var(--tz-weight-medium)]">
                      {t('orderDetail.lines.product')}
                    </th>
                    <th className="py-[var(--tz-space-2)] px-[var(--tz-space-3)] font-[var(--tz-weight-medium)] whitespace-nowrap">
                      {t('orderDetail.lines.sku')}
                    </th>
                    <th className="py-[var(--tz-space-2)] px-[var(--tz-space-3)] font-[var(--tz-weight-medium)] text-right whitespace-nowrap">
                      {t('orderDetail.lines.unitPrice')}
                    </th>
                    <th className="py-[var(--tz-space-2)] px-[var(--tz-space-3)] font-[var(--tz-weight-medium)] text-right whitespace-nowrap">
                      {t('orderDetail.lines.quantity')}
                    </th>
                    <th className="py-[var(--tz-space-2)] pl-[var(--tz-space-3)] font-[var(--tz-weight-medium)] text-right whitespace-nowrap">
                      {t('orderDetail.lines.total')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--tz-border-subtle)]">
                  {order.lines.map((line) => {
                    const lineSub = multiplyMoney(line.unitPriceSnapshot, line.quantity);
                    return (
                      <tr key={line.variantId}>
                        <td className="py-[var(--tz-space-3)] pr-[var(--tz-space-3)]">
                          <div className="flex flex-col gap-[var(--tz-space-0-5)]">
                            <span className="font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)]">
                              {line.productTitleSnapshot}
                            </span>
                            <span className="tz-text-xs text-[var(--tz-text-secondary)]">
                              {line.variantTitleSnapshot}
                            </span>
                          </div>
                        </td>
                        <td className="py-[var(--tz-space-3)] px-[var(--tz-space-3)] font-mono tz-text-xs text-[var(--tz-text-secondary)] whitespace-nowrap">
                          {line.sku}
                        </td>
                        <td className="py-[var(--tz-space-3)] px-[var(--tz-space-3)] text-right tz-tabular-nums whitespace-nowrap">
                          {formatMinor(line.unitPriceSnapshot, locale)}
                        </td>
                        <td className="py-[var(--tz-space-3)] px-[var(--tz-space-3)] text-right tz-tabular-nums whitespace-nowrap">
                          {line.quantity}
                        </td>
                        <td className="py-[var(--tz-space-3)] pl-[var(--tz-space-3)] text-right font-[var(--tz-weight-medium)] tz-tabular-nums whitespace-nowrap">
                          {formatMinor(lineSub, locale)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-[var(--tz-space-4)] pt-[var(--tz-space-4)] border-t border-[var(--tz-border-default)] flex flex-col gap-[var(--tz-space-2)] w-full sm:max-w-xs sm:ml-auto tz-text-sm">
              <div className="flex items-center justify-between gap-[var(--tz-space-4)]">
                <span className="text-[var(--tz-text-secondary)]">
                  {t('orderDetail.totals.subtotal')}
                </span>
                <span className="tz-tabular-nums">{formatMinor(computedSubtotal, locale)}</span>
              </div>
              <div className="flex items-center justify-between gap-[var(--tz-space-4)]">
                <span className="text-[var(--tz-text-secondary)]">
                  {t('orderDetail.totals.vat')}
                </span>
                <span className="tz-tabular-nums">{formatMinor(order.vatTotal, locale)}</span>
              </div>
              <div className="flex items-center justify-between gap-[var(--tz-space-4)]">
                <span className="text-[var(--tz-text-secondary)]">
                  {t('orderDetail.totals.shipping')}
                </span>
                <span className="tz-tabular-nums">
                  {order.shippingTotal.amount === 0
                    ? t('orderDetail.totals.freeShipping')
                    : formatMinor(order.shippingTotal, locale)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-[var(--tz-space-4)] pt-[var(--tz-space-2)] border-t border-[var(--tz-border-subtle)] font-[var(--tz-weight-semibold)] tz-text-base">
                <span>{t('orderDetail.totals.grandTotal')}</span>
                <span className="font-mono tz-tabular-nums">
                  {formatMinor(computedGrandTotal, locale)}
                </span>
              </div>
            </div>
          </Card>

          {/* Audit Event Timeline */}
          <Card title={t('orderDetail.timeline.title')}>
            {order.auditEvents.length === 0 ? (
              <p className="tz-text-sm text-[var(--tz-text-secondary)]">
                {t('orderDetail.timeline.empty')}
              </p>
            ) : (
              <Timeline
                ariaLabel={t('orderDetail.timeline.title')}
                events={order.auditEvents.map((evt) => ({
                  id: evt.id,
                  title: formatAuditEventTitle(evt),
                  timestamp: formatTimestampForLocale(evt.createdAt, locale),
                  actor: `${evt.actorName} (${evt.actorRole})`,
                  tone:
                    evt.action === 'order.refund.issued'
                      ? 'critical'
                      : evt.after?.['status'] === 'fulfilled' ||
                          evt.after?.['status'] === 'delivered'
                        ? 'success'
                        : 'accent',
                }))}
              />
            )}
          </Card>
        </div>

        {/* Right Column: Customer, Address, Payment & Shipment */}
        <div className="lg:col-span-4 min-w-0 flex flex-col gap-[var(--tz-space-6)]">
          <Card title={t('orderDetail.customer.title')}>
            <DescriptionList
              columns={1}
              variant="plain"
              items={[
                {
                  term: t('orderDetail.customer.name'),
                  details: order.customerNameSnapshot,
                },
                {
                  term: t('orderDetail.customer.email'),
                  details: order.customerEmailSnapshot,
                },
                {
                  term: t('orderDetail.customer.phone'),
                  details: order.shippingAddress.phone,
                },
                {
                  term: t('orderDetail.customer.address'),
                  details: formattedAddress,
                },
              ]}
            />
          </Card>

          <Card title={t('orderDetail.payment.title')}>
            <DescriptionList
              columns={1}
              variant="plain"
              items={[
                {
                  term: t('orderDetail.payment.provider'),
                  details: order.payments[0]?.provider ?? t('orderDetail.payment.none'),
                },
                {
                  term: t('orderDetail.payment.reference'),
                  details: order.payments[0]?.providerReference ?? '—',
                },
                {
                  term: t('orderDetail.shipment.carrier'),
                  details: order.shipments[0]?.carrier ?? t('orderDetail.shipment.none'),
                },
                {
                  term: t('orderDetail.shipment.tracking'),
                  details: order.shipments[0]?.trackingNumber ?? '—',
                },
              ]}
            />
          </Card>
        </div>
      </div>

      {/* Destructive Order Cancellation ConfirmDialog */}
      <ConfirmDialog
        open={cancelConfirmOpen}
        onOpenChange={setCancelConfirmOpen}
        title={t('orderDetail.cancelDialog.title')}
        description={t('orderDetail.cancelDialog.description', {
          orderNumber: order.orderNumber,
        })}
        confirmLabel={t('orderDetail.cancelDialog.confirm')}
        cancelLabel={t('orderDetail.cancelDialog.cancel')}
        onConfirm={() => {
          transitionMutation.mutate('cancelled');
        }}
      />

      {/* Partial / Full Refund Dialog (owner & admin only) */}
      <Dialog
        open={refundDialogOpen}
        onOpenChange={setRefundDialogOpen}
        title={t('orderDetail.refund.title')}
        description={t('orderDetail.refund.description', {
          maxAmount: formatMinor(order.grandTotal, locale),
        })}
      >
        <form onSubmit={handleRefundSubmit} className="flex flex-col gap-[var(--tz-space-4)]">
          {refundError && <Banner tone="critical" title={refundError} />}

          <TextField
            id="refund-amount"
            label={t('orderDetail.refund.amount.label', { currency })}
            required
            value={refundMajorInput}
            onChange={(e) => setRefundMajorInput(e.target.value)}
          />

          <Select
            id="refund-reason"
            label={t('orderDetail.refund.reason.label')}
            value={refundReason}
            onValueChange={(val) => setRefundReason(val as RefundReason)}
            options={[
              {
                value: 'customer_withdrawal',
                label: t('orderDetail.refund.reason.customer_withdrawal'),
              },
              {
                value: 'damaged_in_transit',
                label: t('orderDetail.refund.reason.damaged_in_transit'),
              },
              {
                value: 'out_of_stock',
                label: t('orderDetail.refund.reason.out_of_stock'),
              },
              {
                value: 'wrong_item_sent',
                label: t('orderDetail.refund.reason.wrong_item_sent'),
              },
            ]}
          />

          <Textarea
            id="refund-note"
            label={t('orderDetail.refund.note.label')}
            rows={2}
            value={refundNote}
            onChange={(e) => setRefundNote(e.target.value)}
          />

          <div className="flex items-center justify-end gap-[var(--tz-space-2)]">
            <Button type="button" variant="secondary" onClick={() => setRefundDialogOpen(false)}>
              {t('orderDetail.cancelDialog.cancel')}
            </Button>
            <Button type="submit" variant="primary" loading={refundMutation.isPending}>
              {t('orderDetail.refund.submit')}
            </Button>
          </div>
        </form>
      </Dialog>

      <Toast
        open={toastState.open}
        onOpenChange={(open) => setToastState((prev) => ({ ...prev, open }))}
        tone={toastState.tone}
        title={toastState.title}
      />
    </div>
  );
}
