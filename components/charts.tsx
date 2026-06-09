"use client";

import { useId, useState } from "react";
import { cn, faNum, toFa } from "@/lib/utils";

/* ------------------------------- ChartCard ------------------------------ */
export function ChartCard({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-card sm:p-6", className)}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h3 className="text-[16px] font-bold text-foreground">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

/* ------------------------------- LineChart ------------------------------ */
/** Minimal black line chart with light grid and Persian month labels. */
export function LineChart({
  data,
  yLabels,
  height = 240,
}: {
  data: { month: string; value: number }[];
  yLabels?: string[];
  height?: number;
}) {
  const gid = useId();
  const [hover, setHover] = useState<number | null>(null);

  const W = 720;
  const H = height;
  const padX = 16;
  const padTop = 16;
  const padBottom = 28;
  const innerW = W - padX * 2;
  const innerH = H - padTop - padBottom;

  const values = data.map((d) => d.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const x = (i: number) => padX + (i / (data.length - 1)) * innerW;
  const y = (v: number) => padTop + innerH - ((v - min) / range) * innerH;

  const linePath = data.map((d, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(d.value)}`).join(" ");
  const areaPath = `${linePath} L ${x(data.length - 1)} ${padTop + innerH} L ${x(0)} ${padTop + innerH} Z`;

  const gridLines = 4;

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        style={{ height }}
        role="img"
        aria-label="نمودار روند رشد ارزش دارایی‌ها"
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={`fill-${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#080808" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#080808" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* grid */}
        {Array.from({ length: gridLines + 1 }).map((_, i) => {
          const gy = padTop + (i / gridLines) * innerH;
          return (
            <line key={i} x1={padX} y1={gy} x2={W - padX} y2={gy} stroke="#eee" strokeWidth={1} />
          );
        })}

        <path d={areaPath} fill={`url(#fill-${gid})`} />
        <path
          d={linePath}
          fill="none"
          stroke="#080808"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* dots */}
        {data.map((d, i) => (
          <g key={i}>
            <rect
              x={x(i) - innerW / (data.length - 1) / 2}
              y={padTop}
              width={innerW / (data.length - 1)}
              height={innerH}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
            />
            <circle
              cx={x(i)}
              cy={y(d.value)}
              r={hover === i ? 5 : 3}
              fill="#fff"
              stroke="#080808"
              strokeWidth={2}
            />
          </g>
        ))}

        {/* hover tooltip */}
        {hover !== null && (
          <g pointerEvents="none">
            <line x1={x(hover)} y1={padTop} x2={x(hover)} y2={padTop + innerH} stroke="#d8d8d1" strokeDasharray="3 3" />
            <g transform={`translate(${Math.min(Math.max(x(hover), 60), W - 60)}, ${y(data[hover].value) - 14})`}>
              <rect x={-52} y={-26} width={104} height={24} rx={8} fill="#080808" />
              <text x={0} y={-9} textAnchor="middle" fontSize={11} fill="#fff" fontWeight={600}>
                {faNum(data[hover].value)} م.ت
              </text>
            </g>
          </g>
        )}

        {/* x labels */}
        {data.map((d, i) => (
          <text
            key={i}
            x={x(i)}
            y={H - 8}
            textAnchor="middle"
            fontSize={11}
            fill="#8a8a8a"
          >
            {d.month}
          </text>
        ))}
      </svg>

      {yLabels && (
        <div className="mt-1 flex flex-row-reverse justify-between px-1 text-[11px] text-muted-foreground">
          {yLabels.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------- DonutChart ----------------------------- */
export function DonutChart({
  data,
  centerLabel,
  centerValue,
  size = 200,
}: {
  data: { label: string; value: number; color: string }[];
  centerLabel: string;
  centerValue: string;
  size?: number;
}) {
  const stroke = 26;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = data.reduce((s, d) => s + d.value, 0);

  let offset = 0;
  const segments = data.map((d) => {
    const len = (d.value / total) * c;
    const seg = { ...d, dash: len, gap: c - len, offset };
    offset += len;
    return seg;
  });

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90" width={size} height={size}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f1f1ec" strokeWidth={stroke} />
          {segments.map((s, i) => (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={stroke}
              strokeDasharray={`${s.dash} ${s.gap}`}
              strokeDashoffset={-s.offset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[12px] text-muted">{centerLabel}</span>
          <span className="mt-0.5 text-[15px] font-extrabold text-foreground">{centerValue}</span>
        </div>
      </div>

      <ul className="flex w-full flex-col gap-3 sm:max-w-[220px]">
        {data.map((d, i) => (
          <li key={i} className="flex items-center justify-between gap-3 text-[13px]">
            <span className="flex items-center gap-2 text-foreground">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
              {d.label}
            </span>
            <span className="font-semibold text-muted tnum">{toFa(d.value)}٪</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
