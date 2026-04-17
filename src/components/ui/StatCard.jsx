import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export function StatCard({ value, label, trend, trendLabel, color }) {
  const trendVal = typeof trend === 'number' ? trend : null;
  const isPositive = trendVal !== null && trendVal > 0;
  const isNegative = trendVal !== null && trendVal < 0;
  const isNeutral = trendVal === null || trendVal === 0;

  return (
    <div style={{
      background: '#1a1a1a',
      border: '1px solid #2e2e2e',
      borderRadius: 12,
      padding: '20px 24px',
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      flex: 1,
      minWidth: 0,
    }}>
      <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </span>
      <span style={{ fontSize: 28, fontWeight: 700, color: color || '#f1f5f9', lineHeight: 1.1 }}>
        {value}
      </span>
      {trendVal !== null && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
          {isPositive && <TrendingUp size={13} color="#22c55e" />}
          {isNegative && <TrendingDown size={13} color="#ef4444" />}
          {isNeutral && <Minus size={13} color="#64748b" />}
          <span style={{ color: isPositive ? '#22c55e' : isNegative ? '#ef4444' : '#64748b', fontWeight: 500 }}>
            {isNeutral ? 'No change' : `${isPositive ? '+' : ''}${Math.round(trendVal)}%`}
          </span>
          {trendLabel && (
            <span style={{ color: '#64748b' }}>{trendLabel}</span>
          )}
        </div>
      )}
    </div>
  );
}
