import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { Badge, Banner, Button, Card, TextField } from '@tezgah/ui';
import type { DemoAccountItem, Role } from '@tezgah/contracts';
import { useAuth } from '../auth/AuthContext';
import { useT } from '../i18n/I18nProvider';
import { ApiProblemError, adminApi } from '../lib/api-client';

const LoginFormSchema = z.object({
  email: z.email(),
  password: z.string().min(4),
});

type LoginFormValues = z.infer<typeof LoginFormSchema>;

const ROLE_BADGE_TONE: Record<Role, 'accent' | 'info' | 'neutral'> = {
  owner: 'accent',
  admin: 'info',
  staff: 'neutral',
};

export function LoginPage({ redirectPath }: { redirectPath?: string }): React.JSX.Element {
  const t = useT();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const demoAccountsQuery = useQuery({
    queryKey: ['auth', 'demo-accounts'],
    queryFn: () => adminApi.listDemoAccounts(),
    staleTime: Infinity,
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(LoginFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const handleAutofill = (account: DemoAccountItem): void => {
    setServerError(null);
    setValue('email', account.email, { shouldValidate: true });
    setValue('password', account.passwordHint, { shouldValidate: true });
  };

  const onSubmit = async (values: LoginFormValues): Promise<void> => {
    setServerError(null);
    try {
      await login(values);
      const target = redirectPath && redirectPath.startsWith('/') ? redirectPath : '/';
      await navigate({ to: target });
    } catch (err) {
      if (err instanceof ApiProblemError) {
        setServerError(err.problem.detail);
      } else {
        setServerError(err instanceof Error ? err.message : 'Error');
      }
    }
  };

  // Group demo accounts by tenantName (one owner, one admin, one staff per tenant)
  const groupedTenants = React.useMemo(() => {
    const items = demoAccountsQuery.data?.items ?? [];
    const seen = new Set<string>();
    const map = new Map<string, DemoAccountItem[]>();
    for (const acc of items) {
      const uniqueUserKey = `${acc.tenantId}:${acc.email}`;
      if (seen.has(uniqueUserKey)) continue;
      // Only show each user's primary store card so each store displays owner, admin, staff cleanly
      if (
        acc.email === 'sinan@ayvalikzeytinevi.com.tr' &&
        acc.tenantSlug !== 'ayvalik-zeytin-evi'
      ) {
        continue;
      }
      seen.add(uniqueUserKey);
      const list = map.get(acc.tenantName) ?? [];
      list.push(acc);
      map.set(acc.tenantName, list);
    }
    return Array.from(map.entries());
  }, [demoAccountsQuery.data?.items]);

  return (
    <main className="min-h-screen bg-[var(--tz-bg-canvas)] text-[var(--tz-text-primary)] py-[var(--tz-space-8)] px-[var(--tz-space-4)] flex flex-col items-center justify-center">
      <div className="w-full max-w-4xl flex flex-col gap-[var(--tz-space-6)]">
        <header className="flex flex-col gap-[var(--tz-space-1)]">
          <span className="tz-text-xs font-[var(--tz-font-mono)] text-[var(--tz-text-secondary)]">
            {t('app.brand')} · {t('app.subtitle')}
          </span>
          <h1
            id="page-main-heading"
            tabIndex={-1}
            className="tz-text-2xl font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] focus:outline-none"
          >
            {t('auth.title')}
          </h1>
          <p className="tz-text-sm text-[var(--tz-text-secondary)]">{t('auth.subtitle')}</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-[var(--tz-space-6)] items-start">
          <div className="lg:col-span-5">
            <Card>
              <form
                noValidate
                onSubmit={(e) => {
                  void handleSubmit(onSubmit)(e);
                }}
                className="flex flex-col gap-[var(--tz-space-4)]"
              >
                {serverError && <Banner tone="critical" title={serverError} />}

                <TextField
                  id="login-email"
                  label={t('auth.email.label')}
                  required
                  error={errors.email ? t('auth.email.invalid') : undefined}
                  type="email"
                  autoComplete="email"
                  placeholder={t('auth.email.placeholder')}
                  {...register('email')}
                />

                <TextField
                  id="login-password"
                  label={t('auth.password.label')}
                  required
                  error={errors.password ? t('auth.password.invalid') : undefined}
                  type="password"
                  autoComplete="current-password"
                  placeholder={t('auth.password.placeholder')}
                  {...register('password')}
                />

                <Button type="submit" variant="primary" loading={isSubmitting} className="w-full">
                  {isSubmitting ? t('auth.submitting') : t('auth.submit')}
                </Button>
              </form>
            </Card>
          </div>

          <section
            aria-label={t('auth.demo.title')}
            className="lg:col-span-7 flex flex-col gap-[var(--tz-space-3)]"
          >
            <Card title={t('auth.demo.title')} subtitle={t('auth.demo.subtitle')}>
              <div className="flex flex-col gap-[var(--tz-space-4)]">
                {groupedTenants.map(([tenantName, accounts]) => (
                  <div
                    key={tenantName}
                    className="flex flex-col gap-[var(--tz-space-2)] pb-[var(--tz-space-3)] border-b border-[var(--tz-border-subtle)] last:border-b-0 last:pb-0"
                  >
                    <h2 className="tz-text-xs font-[var(--tz-weight-semibold)] text-[var(--tz-text-secondary)]">
                      {tenantName}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-[var(--tz-space-2)]">
                      {accounts.map((acc) => (
                        <button
                          key={`${acc.tenantId}-${acc.email}`}
                          type="button"
                          onClick={() => handleAutofill(acc)}
                          className="p-[var(--tz-space-3)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)] hover:bg-[var(--tz-bg-surface-hover)] text-left flex flex-col gap-[var(--tz-space-1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]"
                        >
                          <div className="flex items-center justify-between gap-[var(--tz-space-1)]">
                            <span className="tz-text-xs font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] truncate">
                              {acc.fullName}
                            </span>
                            <Badge tone={ROLE_BADGE_TONE[acc.role]} dot={false}>
                              {acc.role}
                            </Badge>
                          </div>
                          <span className="tz-text-xs text-[var(--tz-text-muted)] truncate">
                            {acc.title}
                          </span>
                          <span className="tz-text-xs font-[var(--tz-font-mono)] text-[var(--tz-text-secondary)] truncate">
                            {acc.email}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </section>
        </div>
      </div>
    </main>
  );
}
