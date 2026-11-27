import React from 'react';

export interface ChartPoint {
  label: string;
  value: number;
  secondary?: number;
}

export const LineChart: React.FC<{
  data: ChartPoint[];
  height?: number;
  maxVal?: number;
  unit?: string;
  color?: string;
}> = ({ data, height = 190, maxVal, unit = '', color = '#1E40AF' }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-slate-400 border border-dashed border-slate-200 rounded-lg">
        Chưa có dữ liệu biểu đồ trong khoảng thời gian này.
      </div>
    );
  }
  const w = 520;
  const padL = 36;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = height - padT - padB;
  const top = maxVal ?? Math.max(10, ...data.map((d) => d.value));

  const coords = data.map((d, i) => {
    const x = data.length === 1 ? padL + plotW / 2 : padL + (i / (data.length - 1)) * plotW;
    const y = padT + plotH - (Math.min(top, Math.max(0, d.value)) / top) * plotH;
    return { x, y, ...d };
  });

  const polyPoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const areaPoints = `${coords[0].x},${padT + plotH} ${polyPoints} ${coords[coords.length - 1].x},${padT + plotH}`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(top * t * 10) / 10);

  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full h-auto overflow-visible">
      <defs>
        <linearGradient id="lineAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
      </defs>
      {ticks.map((t, idx) => {
        const y = padT + plotH - (t / top) * plotH;
        return (
          <g key={idx}>
            <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#E2E8F0" strokeWidth="1" />
            <text x={padL - 6} y={y + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              {t}
            </text>
          </g>
        );
      })}
      {coords.length > 1 && <polygon points={areaPoints} fill="url(#lineAreaGrad)" />}
      {coords.length > 1 && (
        <polyline fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={polyPoints} />
      )}
      {coords.map((c, idx) => (
        <g key={idx}>
          <circle cx={c.x} cy={c.y} r="4.5" fill="#FFFFFF" stroke={color} strokeWidth="2.5" />
          <title>{`${c.label}: ${c.value}${unit}`}</title>
          <text x={c.x} y={c.y - 9} textAnchor="middle" className="fill-slate-700 text-[10px] font-mono font-medium">
            {c.value}
            {unit}
          </text>
          <text x={c.x} y={height - 8} textAnchor="middle" className="fill-slate-500 text-[10px]">
            {c.label.length > 10 ? c.label.slice(-5) : c.label}
          </text>
        </g>
      ))}
    </svg>
  );
};

export const BarChart: React.FC<{
  data: ChartPoint[];
  height?: number;
  maxVal?: number;
  unit?: string;
  color?: string;
}> = ({ data, height = 190, maxVal, unit = '', color = '#0284C7' }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-slate-400 border border-dashed border-slate-200 rounded-lg">
        Chưa có dữ liệu cột trong khoảng thời gian này.
      </div>
    );
  }
  const w = 520;
  const padL = 36;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = height - padT - padB;
  const top = maxVal ?? Math.max(1, ...data.map((d) => d.value));
  const slot = plotW / data.length;
  const barW = Math.min(36, Math.max(12, slot * 0.56));

  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full h-auto overflow-visible">
      {[0, 0.5, 1].map((t, idx) => {
        const val = Math.round(top * t * 10) / 10;
        const y = padT + plotH - t * plotH;
        return (
          <g key={idx}>
            <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#E2E8F0" strokeWidth="1" />
            <text x={padL - 6} y={y + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
              {val}
            </text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const x = padL + i * slot + (slot - barW) / 2;
        const bh = Math.max(2, (Math.min(top, Math.max(0, d.value)) / top) * plotH);
        const y = padT + plotH - bh;
        return (
          <g key={i}>
            <rect x={x} y={y} width={barW} height={bh} rx="4" fill={color} opacity="0.9">
              <title>{`${d.label}: ${d.value}${unit}`}</title>
            </rect>
            <text x={x + barW / 2} y={y - 5} textAnchor="middle" className="fill-slate-700 text-[10px] font-mono">
              {d.value}
              {unit}
            </text>
            <text x={x + barW / 2} y={height - 8} textAnchor="middle" className="fill-slate-500 text-[10px]">
              {d.label.length > 10 ? d.label.slice(-5) : d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export const DonutChart: React.FC<{
  slices: DonutSlice[];
  centerLabel: string;
  centerSub?: string;
}> = ({ slices, centerLabel, centerSub = '' }) => {
  const total = slices.reduce((s, x) => s + Math.max(0, x.value), 0);
  const r = 52;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <svg viewBox="0 0 140 140" className="w-36 h-36 shrink-0">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#E2E8F0" strokeWidth="16" />
        {total > 0 &&
          slices.map((sl, idx) => {
            const frac = Math.max(0, sl.value) / total;
            const dash = frac * c;
            const dashOffset = -offset;
            offset += dash;
            return (
              <circle
                key={idx}
                cx="70"
                cy="70"
                r={r}
                fill="none"
                stroke={sl.color}
                strokeWidth="16"
                strokeDasharray={`${dash} ${c - dash}`}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 70 70)"
              />
            );
          })}
        <text x="70" y="68" textAnchor="middle" className="fill-slate-900 text-base font-bold font-mono">
          {centerLabel}
        </text>
        {centerSub && (
          <text x="70" y="84" textAnchor="middle" className="fill-slate-500 text-[10px]">
            {centerSub}
          </text>
        )}
      </svg>
      <div className="space-y-2 flex-1 w-full">
        {slices.map((sl, idx) => (
          <div key={idx} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <span className="w-2.5 h-2.5 rounded-sm inline-block shrink-0" style={{ backgroundColor: sl.color }} />
              <span>{sl.label}</span>
            </div>
            <span className="font-mono font-medium text-slate-900 tabular-nums">
              {sl.value}
              {total > 0 ? ` (${Math.round((sl.value / total) * 100)}%)` : ''}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
