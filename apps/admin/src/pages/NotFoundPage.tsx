import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { EmptyState } from '@tezgah/ui';
import { useT } from '../i18n/I18nProvider';

export function NotFoundPage(): React.JSX.Element {
  const t = useT();
  const navigate = useNavigate();

  return (
    <div className="py-[var(--tz-space-6)] flex flex-col gap-[var(--tz-space-4)]">
      <h1
        id="page-main-heading"
        tabIndex={-1}
        className="tz-text-xl font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] focus:outline-none"
      >
        {t('notFound.title')}
      </h1>
      <EmptyState
        title={t('notFound.title')}
        description={t('notFound.description')}
        actionLabel={t('notFound.backHome')}
        onAction={() => {
          void navigate({ to: '/' });
        }}
      />
    </div>
  );
}
