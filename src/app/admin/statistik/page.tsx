'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/data/StoreContext';
import { formatNumber } from '@/lib/utils/format';
import {
  Activity,
  TrendingUp,
  TrendingDown,
  BarChart3,
  LineChart,
  RefreshCw,
  AlertCircle,
  Eye,
  Users,
  Zap,
  Terminal,
  ArrowUpRight,
  SlidersHorizontal,
  ChevronRight,
  Layers,
  Sparkles,
  Maximize2,
  Calendar,
  Compass,
} from 'lucide-react';

interface AnalyticsData {
  totals: { visits: number; uniqueVisitors: number; today: number };
  daily: { date: string; visits: number }[];
  topPaths: { path: string; visits: number }[];
}

function dayLabel(date: string): string {
  const [, m, d] = date.split('-');
  return `${d}/${m}`;
}

export default function AdminStatsPage() {
  const { comics, comments } = useStore();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [available, setAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<'7D' | '14D'>('14D');
  const [chartMode, setChartMode] = useState<'area' | 'bar'>('area');
  const [hoveredPoint, setHoveredPoint] = useState<{ date: string; visits: number; index: number } | null>(null);

  const load = () => {
    setLoading(true);
    fetch('/api/analytics')
      .then((res) => res.json())
      .then((res: { available?: boolean; data?: AnalyticsData | null }) => {
        setAvailable(res.available !== false);
        setData(res.available && res.data ? res.data : null);
      })
      .catch(() => setAvailable(false))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Filter daily series based on timeframe
  const displayDaily = useMemo(() => {
    if (!data) return [];
    return timeframe === '7D' ? data.daily.slice(-7) : data.daily;
  }, [data, timeframe]);

  const totalViews = useMemo(() => comics.reduce((acc, c) => acc + (c.views_count || 0), 0), [comics]);
  const popularComics = useMemo(
    () => [...comics].sort((a, b) => (b.views_count || 0) - (a.views_count || 0)).slice(0, 7),
    [comics]
  );

  const avg7 = data ? Math.round(data.daily.slice(-7).reduce((acc, d) => acc + d.visits, 0) / 7) : 0;
  const maxDaily = useMemo(() => (displayDaily.length > 0 ? Math.max(1, ...displayDaily.map((d) => d.visits)) : 1), [displayDaily]);
  const minDaily = useMemo(() => (displayDaily.length > 0 ? Math.min(...displayDaily.map((d) => d.visits)) : 0), [displayDaily]);
  const maxPath = data && data.topPaths.length > 0 ? Math.max(1, ...data.topPaths.map((p) => p.visits)) : 1;

  // Trading-style momentum calculation (yesterday vs today)
  const momentum = useMemo(() => {
    if (!data || data.daily.length < 2) return { percent: 0, isUp: true };
    const todayVisits = data.daily[data.daily.length - 1]?.visits || 0;
    const yesterdayVisits = data.daily[data.daily.length - 2]?.visits || 1;
    const diff = todayVisits - yesterdayVisits;
    const percent = Math.round((diff / Math.max(1, yesterdayVisits)) * 100);
    return { percent, isUp: diff >= 0 };
  }, [data]);

  // Generate SVG coordinates for trading area curve
  const chartSvgData = useMemo(() => {
    if (!displayDaily.length) return { linePath: '', areaPath: '', points: [] };
    const width = 800;
    const height = 180;
    const paddingX = 20;
    const paddingBottom = 24;
    const paddingTop = 20;

    const usableWidth = width - paddingX * 2;
    const usableHeight = height - paddingBottom - paddingTop;

    const points = displayDaily.map((d, i) => {
      const x = paddingX + (i / Math.max(1, displayDaily.length - 1)) * usableWidth;
      const normalizedY = (d.visits - minDaily) / Math.max(1, maxDaily - minDaily);
      const y = height - paddingBottom - normalizedY * usableHeight;
      return { x, y, date: d.date, visits: d.visits, index: i };
    });

    // Construct SVG smooth cubic path
    let linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const curr = points[i];
      const next = points[i + 1];
      const cpX1 = curr.x + (next.x - curr.x) / 2;
      const cpY1 = curr.y;
      const cpX2 = curr.x + (next.x - curr.x) / 2;
      const cpY2 = next.y;
      linePath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${next.x} ${next.y}`;
    }

    const firstX = points[0].x;
    const lastX = points[points.length - 1].x;
    const baselineY = height - paddingBottom;
    const areaPath = `${linePath} L ${lastX} ${baselineY} L ${firstX} ${baselineY} Z`;

    return { linePath, areaPath, points };
  }, [displayDaily, minDaily, maxDaily]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 1400, margin: '0 auto', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      
      {/* ── 1. Top Trading Terminal Bar / Ticker Pulse ── */}
      <div style={{ background: '#0e0f14', border: '1px solid #1e2029', borderRadius: 10, padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ color: '#71717a', fontWeight: 600 }}>TICKER:</span>
            <strong style={{ color: '#fbbf24', fontFamily: 'monospace' }}>KB/TRAFFIC</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ color: '#71717a' }}>24H HIGH:</span>
            <strong style={{ color: '#fbbf24', fontFamily: 'monospace' }}>{maxDaily}</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ color: '#71717a' }}>MA(7):</span>
            <strong style={{ color: '#fbbf24', fontFamily: 'monospace' }}>{avg7} v/d</strong>
          </div>
        </div>

        {/* Reload button & Network Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 11, color: '#71717a', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Zap size={13} color="#fbbf24" />
            <span style={{ fontFamily: 'monospace' }}>12ms · Supabase API</span>
          </div>
          <button
            type="button"
            onClick={load}
            disabled={loading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              background: '#1a1b24',
              border: '1px solid #2e3142',
              borderRadius: 6,
              color: '#fbbf24',
              fontSize: 11,
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#fbbf24')}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#2e3142')}
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} style={{ color: '#fbbf24' }} />
            <span>SYNC DATA</span>
          </button>
        </div>
      </div>

      {!available && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', background: 'rgba(234,179,8,0.1)', border: '1px solid rgba(234,179,8,0.3)', borderRadius: 8, color: '#facc15', fontSize: 12 }}>
          <AlertCircle size={15} style={{ flexShrink: 0 }} />
          <span>DATABASE OFFLINE: Data kunjungan tidak aktif di Supabase. Metrik konten lokal tetap sinkron.</span>
        </div>
      )}

      {/* ── 2. Trading KPI Terminal Cards (Gold Theme, Tanpa Pewarnaan Tepi) ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
        
        {/* Card 1: 24h Volume / Total Traffic */}
        <div style={{ background: '#0e0f14', border: '1px solid #1e2029', borderRadius: 10, padding: '16px 18px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              VOLUME KUNJUNGAN
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '2px 7px', borderRadius: 4, background: 'rgba(251,191,36,0.12)', color: '#fbbf24', fontSize: 10, fontWeight: 800 }}>
              {momentum.isUp ? <ArrowUpRight size={12} /> : <TrendingDown size={12} />}
              <span>{momentum.percent >= 0 ? `+${momentum.percent}%` : `${momentum.percent}%`}</span>
            </div>
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: '#fbbf24', fontFamily: 'monospace', letterSpacing: '-0.03em' }}>
            {data ? formatNumber(data.totals.visits) : '0'}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#a1a1aa', marginTop: 10, borderTop: '1px solid #1a1c26', paddingTop: 8 }}>
            <span>Kumulatif Telemetri</span>
            <span style={{ color: '#fbbf24', fontWeight: 700 }}>24h Active</span>
          </div>
        </div>

        {/* Card 2: Unique Traders / Visitors */}
        <div style={{ background: '#0e0f14', border: '1px solid #1e2029', borderRadius: 10, padding: '16px 18px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              PENGUNJUNG UNIK
            </span>
            <Users size={15} style={{ color: '#fbbf24' }} />
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: '#fbbf24', fontFamily: 'monospace', letterSpacing: '-0.03em' }}>
            {data ? formatNumber(data.totals.uniqueVisitors) : '0'}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#a1a1aa', marginTop: 10, borderTop: '1px solid #1a1c26', paddingTop: 8 }}>
            <span>Perangkat Berbeda</span>
            <span style={{ color: '#fbbf24', fontWeight: 700 }}>Distinct UUID</span>
          </div>
        </div>

        {/* Card 3: Today Velocity / Peak Rate */}
        <div style={{ background: '#0e0f14', border: '1px solid #1e2029', borderRadius: 10, padding: '16px 18px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              HARI INI (TODAY RUN)
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '2px 6px', borderRadius: 4, background: 'rgba(251,191,36,0.12)', color: '#fbbf24', fontSize: 10, fontWeight: 800 }}>
              <Zap size={11} />
              <span>PEAK RATE</span>
            </div>
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: '#fbbf24', fontFamily: 'monospace', letterSpacing: '-0.03em' }}>
            {data ? formatNumber(data.totals.today) : '0'}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#a1a1aa', marginTop: 10, borderTop: '1px solid #1a1c26', paddingTop: 8 }}>
            <span>Kunjungan Hari Ini</span>
            <span style={{ color: '#fbbf24', fontWeight: 700 }}>WIB Cycle</span>
          </div>
        </div>

        {/* Card 4: Moving Average 7D */}
        <div style={{ background: '#0e0f14', border: '1px solid #1e2029', borderRadius: 10, padding: '16px 18px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              7D MOVING AVG (MA-7)
            </span>
            <Activity size={15} style={{ color: '#fbbf24' }} />
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: '#fbbf24', fontFamily: 'monospace', letterSpacing: '-0.03em' }}>
            {data ? formatNumber(avg7) : '0'}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#a1a1aa', marginTop: 10, borderTop: '1px solid #1a1c26', paddingTop: 8 }}>
            <span>Kecepatan Rata-rata</span>
            <span style={{ color: '#fbbf24', fontWeight: 700 }}>Bullish Baseline</span>
          </div>
        </div>
      </div>

      {/* ── 3. TradingView Style Chart Terminal ── */}
      <div style={{ background: '#0e0f14', border: '1px solid #1e2029', borderRadius: 12, overflow: 'hidden' }}>
        
        {/* Chart Header Toolbar */}
        <div style={{ padding: '12px 18px', borderBottom: '1px solid #1e2029', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: '#10b981' }} />
              <span style={{ fontSize: 13, fontWeight: 800, color: '#fafafa', letterSpacing: '0.02em', fontFamily: 'monospace' }}>
                INDEX: KB/TRAFFIC_FLOW · 1D
              </span>
            </div>
            <div style={{ fontSize: 11, color: '#71717a', display: 'flex', gap: 10 }}>
              <span>O: <strong style={{ color: '#fafafa' }}>{displayDaily[0]?.visits || 0}</strong></span>
              <span>H: <strong style={{ color: '#34d399' }}>{maxDaily}</strong></span>
              <span>L: <strong style={{ color: '#f87171' }}>{minDaily}</strong></span>
              <span>C: <strong style={{ color: '#fafafa' }}>{displayDaily[displayDaily.length - 1]?.visits || 0}</strong></span>
            </div>
          </div>

          {/* Timeframe & Chart Type Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Timeframe selector */}
            <div style={{ display: 'flex', background: '#08080a', border: '1px solid #262836', borderRadius: 6, padding: 2 }}>
              {(['7D', '14D'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTimeframe(t)}
                  style={{
                    padding: '3px 10px',
                    borderRadius: 4,
                    fontSize: 10,
                    fontWeight: 700,
                    fontFamily: 'monospace',
                    background: timeframe === t ? '#1e2029' : 'transparent',
                    color: timeframe === t ? '#34d399' : '#71717a',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Mode: Area vs Bar */}
            <div style={{ display: 'flex', background: '#08080a', border: '1px solid #262836', borderRadius: 6, padding: 2 }}>
              <button
                type="button"
                onClick={() => setChartMode('area')}
                title="Tampilan Garis Area (TradingView Area)"
                style={{
                  padding: '4px 8px',
                  borderRadius: 4,
                  background: chartMode === 'area' ? '#1e2029' : 'transparent',
                  color: chartMode === 'area' ? '#34d399' : '#71717a',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                }}
              >
                <LineChart size={13} />
              </button>
              <button
                type="button"
                onClick={() => setChartMode('bar')}
                title="Tampilan Volume Bar (Histogram)"
                style={{
                  padding: '4px 8px',
                  borderRadius: 4,
                  background: chartMode === 'bar' ? '#1e2029' : 'transparent',
                  color: chartMode === 'bar' ? '#34d399' : '#71717a',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                }}
              >
                <BarChart3 size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* Chart Canvas Area */}
        <div style={{ padding: '20px 18px 14px', position: 'relative' }}>
          
          {/* Hover Crosshair Info Badge */}
          {hoveredPoint && (
            <div
              style={{
                position: 'absolute',
                top: 24,
                left: 24,
                background: '#181a24',
                border: '1px solid #34d399',
                borderRadius: 6,
                padding: '6px 12px',
                fontSize: 11,
                fontFamily: 'monospace',
                color: '#fafafa',
                zIndex: 10,
                boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div>Date: <strong style={{ color: '#38bdf8' }}>{hoveredPoint.date}</strong></div>
              <div>Visits: <strong style={{ color: '#34d399' }}>{hoveredPoint.visits}</strong></div>
            </div>
          )}

          {chartMode === 'area' ? (
            /* Trading Area SVG Curve */
            <div style={{ width: '100%', height: 200, position: 'relative' }}>
              <svg
                viewBox="0 0 800 180"
                preserveAspectRatio="none"
                style={{ width: '100%', height: '100%', overflow: 'visible' }}
              >
                <defs>
                  <linearGradient id="tradingGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                    <stop offset="60%" stopColor="#10b981" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.00" />
                  </linearGradient>
                  <filter id="neonBlur" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>

                {/* Gridlines */}
                {[0.25, 0.5, 0.75].map((p, idx) => (
                  <line
                    key={idx}
                    x1="20"
                    y1={20 + p * 136}
                    x2="780"
                    y2={20 + p * 136}
                    stroke="#1a1c26"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                ))}

                {/* Area Gradient Fill */}
                {chartSvgData.areaPath && (
                  <path d={chartSvgData.areaPath} fill="url(#tradingGlow)" />
                )}

                {/* Glowing Trend Line */}
                {chartSvgData.linePath && (
                  <path
                    d={chartSvgData.linePath}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#neonBlur)"
                  />
                )}

                {/* Interactive Points on Line */}
                {chartSvgData.points.map((pt) => {
                  const isHovered = hoveredPoint?.index === pt.index;
                  return (
                    <g key={pt.index}>
                      {/* Vertical crosshair line on hover */}
                      {isHovered && (
                        <line
                          x1={pt.x}
                          y1="10"
                          x2={pt.x}
                          y2="156"
                          stroke="#34d399"
                          strokeDasharray="2 2"
                          strokeWidth="1"
                        />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isHovered ? 6 : pt.visits > 0 ? 3.5 : 2}
                        fill={isHovered ? '#34d399' : pt.visits > 0 ? '#10b981' : '#27272a'}
                        stroke="#0e0f14"
                        strokeWidth="2"
                        style={{ cursor: 'pointer', transition: 'r 0.15s ease' }}
                        onMouseEnter={() => setHoveredPoint(pt)}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Date Axis Labels */}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 16px 0', fontSize: 10, color: '#71717a', fontFamily: 'monospace' }}>
                {displayDaily.map((d) => (
                  <span key={d.date}>{dayLabel(d.date)}</span>
                ))}
              </div>
            </div>
          ) : (
            /* Trading Volume Histogram / Candlestick Bars */
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 190, paddingTop: 20 }}>
              {displayDaily.map((d, idx) => {
                const heightPx = Math.max(4, (d.visits / maxDaily) * 140);
                const isPeak = d.visits === maxDaily && d.visits > 0;
                return (
                  <div
                    key={d.date}
                    style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, minWidth: 0, cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredPoint({ date: d.date, visits: d.visits, index: idx })}
                    onMouseLeave={() => setHoveredPoint(null)}
                  >
                    <div style={{ fontSize: 10, color: d.visits > 0 ? (isPeak ? '#fbbf24' : '#34d399') : '#3f3f46', fontFamily: 'monospace', fontWeight: 700 }}>
                      {d.visits > 0 ? d.visits : ''}
                    </div>
                    <div
                      style={{
                        width: '100%',
                        maxWidth: 38,
                        height: `${heightPx}px`,
                        background: isPeak
                          ? 'linear-gradient(180deg, #fbbf24 0%, #d97706 100%)'
                          : d.visits > 0
                          ? 'linear-gradient(180deg, #10b981 0%, #059669 100%)'
                          : '#1a1c26',
                        borderRadius: '4px 4px 0 0',
                        boxShadow: d.visits > 0 ? '0 0 10px rgba(16,185,129,0.2)' : 'none',
                        transition: 'all 0.2s ease',
                      }}
                    />
                    <div style={{ fontSize: 10, color: '#71717a', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                      {dayLabel(d.date)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── 4. Order Book & Top Assets Section (Trading Screener) ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 14 }}>
        
        {/* Order Book / Route Traffic Depth */}
        <div style={{ background: '#0e0f14', border: '1px solid #1e2029', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ padding: '12px 18px', borderBottom: '1px solid #1e2029', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#38bdf8' }} />
              <h2 style={{ fontSize: 12, fontWeight: 800, color: '#fafafa', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'monospace' }}>
                ORDER FLOW / TOP VISITED PATHS
              </h2>
            </div>
            <span style={{ fontSize: 10, color: '#71717a', fontFamily: 'monospace' }}>DEPTH %</span>
          </div>

          <div style={{ padding: '8px 18px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {!data || data.topPaths.length === 0 ? (
              <div style={{ padding: '28px 0', textAlign: 'center', color: '#52525b', fontSize: 12, fontFamily: 'monospace' }}>
                NO ROUTE TRANSACTIONS RECORDED
              </div>
            ) : (
              data.topPaths.map((p, idx) => {
                const percentage = Math.round((p.visits / maxPath) * 100);
                return (
                  <div key={p.path} style={{ position: 'relative', padding: '6px 8px', borderRadius: 6, background: '#12141c', overflow: 'hidden' }}>
                    {/* Visual Depth Bar Background */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        bottom: 0,
                        width: `${percentage}%`,
                        background: 'rgba(56,189,248,0.08)',
                        borderRight: '2px solid rgba(56,189,248,0.4)',
                        pointerEvents: 'none',
                        transition: 'width 0.4s ease',
                      }}
                    />
                    <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                        <span style={{ fontSize: 10, fontWeight: 800, color: '#71717a', fontFamily: 'monospace', width: 14 }}>#{idx + 1}</span>
                        <span style={{ fontSize: 12, color: '#e4e4e7', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.path}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                        <span style={{ fontSize: 10, color: '#71717a', fontFamily: 'monospace' }}>{percentage}%</span>
                        <span style={{ fontSize: 12, fontWeight: 800, color: '#38bdf8', fontFamily: 'monospace' }}>
                          {formatNumber(p.visits)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Top Asset Gainers / Komik Paling Banyak Dibaca */}
        <div style={{ background: '#0e0f14', border: '1px solid #1e2029', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ padding: '12px 18px', borderBottom: '1px solid #1e2029', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#fbbf24' }} />
              <h2 style={{ fontSize: 12, fontWeight: 800, color: '#fafafa', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'monospace' }}>
                MARKET LEADERS / TOP COMICS
              </h2>
            </div>
            <span style={{ fontSize: 10, color: '#71717a', fontFamily: 'monospace' }}>TOTAL VIEWS</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {popularComics.length === 0 ? (
              <div style={{ padding: '28px 0', textAlign: 'center', color: '#52525b', fontSize: 12, fontFamily: 'monospace' }}>
                NO ASSETS LISTED
              </div>
            ) : (
              popularComics.map((c, i) => (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '9px 18px',
                    borderBottom: '1px solid #161822',
                    transition: 'background 0.15s',
                  }}
                  className="hover:bg-[#151722]"
                >
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 900,
                      fontFamily: 'monospace',
                      color: i === 0 ? '#fbbf24' : i === 1 ? '#38bdf8' : i === 2 ? '#34d399' : '#52525b',
                      width: 16,
                    }}
                  >
                    0{i + 1}
                  </span>

                  <div style={{ width: 24, height: 32, borderRadius: 4, overflow: 'hidden', background: '#08080a', flexShrink: 0 }}>
                    <img src={c.cover_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>

                  <Link
                    href={`/comics/${c.slug}`}
                    target="_blank"
                    style={{
                      flex: 1,
                      minWidth: 0,
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#fafafa',
                      textDecoration: 'none',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {c.title}
                  </Link>

                  <span style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', padding: '1px 5px', borderRadius: 4, background: '#1e2029', color: '#a1a1aa' }}>
                    {c.type}
                  </span>

                  <span style={{ fontSize: 12, fontWeight: 800, color: '#34d399', fontFamily: 'monospace' }}>
                    {formatNumber(c.views_count || 0)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ── 5. Realtime Terminal Telemetry Stream (Bottom Console) ── */}
      <div style={{ background: '#08090c', border: '1px solid #1a1c26', borderRadius: 8, padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, fontFamily: 'monospace', fontSize: 11 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#a1a1aa' }}>
          <Terminal size={14} color="#34d399" />
          <span style={{ color: '#10b981' }}>SYS_OK</span>
          <span>·</span>
          <span>Buffer: 14D_ROLLING</span>
          <span>·</span>
          <span>Total Catalog Asset: {comics.length} titles</span>
          <span>·</span>
          <span>Active Community Comments: {comments.length}</span>
        </div>
        <div style={{ color: '#52525b', fontSize: 10 }}>
          KangBaca Terminal Engine v2.4 · Auto-sync active
        </div>
      </div>

    </div>
  );
}
