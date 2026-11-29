import React from 'react';
import {
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
} from 'recharts';

export interface ChartPoint {
  label: string;
  value: number;
}

export interface TokenChartProps {
  title: string;
  subtitle?: string;
  data: ChartPoint[];
  height?: number;
  width?: number | `${number}%`;
}

export function LineChartCard({
  title,
  subtitle,
  data,
  height = 240,
  width = '100%',
}: TokenChartProps): React.JSX.Element {
  return (
    <div className="min-w-0 overflow-hidden p-[var(--tz-space-4)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)]">
      <div className="mb-[var(--tz-space-4)]">
        <h2 className="tz-text-sm font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
          {title}
        </h2>
        {subtitle && <p className="tz-text-xs text-[var(--tz-text-secondary)]">{subtitle}</p>}
      </div>
      <div style={{ width: '100%', height }} aria-label={title} role="img">
        <ResponsiveContainer
          width={width}
          height={height}
          minWidth={0}
          minHeight={160}
          initialDimension={{ width: typeof width === 'number' ? width : 560, height }}
        >
          <RechartsLineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
            <CartesianGrid stroke="var(--tz-border-subtle)" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              stroke="var(--tz-text-muted)"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: 'var(--tz-border-subtle)' }}
            />
            <YAxis
              stroke="var(--tz-text-muted)"
              fontSize={11}
              width={52}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) =>
                Math.abs(v) >= 10000
                  ? new Intl.NumberFormat('tr-TR', { notation: 'compact' }).format(v)
                  : String(v)
              }
            />
            <RechartsTooltip
              contentStyle={{
                backgroundColor: 'var(--tz-bg-surface-elevated)',
                borderColor: 'var(--tz-border-default)',
                color: 'var(--tz-text-primary)',
                borderRadius: 'var(--tz-radius-default)',
              }}
              itemStyle={{ color: 'var(--tz-text-primary)' }}
              labelStyle={{ color: 'var(--tz-text-secondary)' }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="var(--tz-accent-8)"
              strokeWidth={2}
              dot={{ fill: 'var(--tz-accent-8)', r: 3 }}
            />
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
