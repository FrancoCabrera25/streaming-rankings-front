"use client";

/**
 * ChannelHistoryChart — Gráfico de línea del historial de suscriptores.
 *
 * Client Component porque recharts usa APIs del browser.
 * Recibe los datos ya procesados desde el Server Component padre.
 *
 * Usa CSS variables para colores (compatible con ambos temas).
 */

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { formatBigNumber, formatShortDate } from "@/lib/utils";
import type { HistoryEntry } from "@/lib/types";

interface ChannelHistoryChartProps {
  data: HistoryEntry[]; // Orden cronológico ascendente
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; name: string }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[var(--surface-raised)] border border-[var(--surface-border)] rounded-xl p-3 shadow-xl">
      <p className="text-xs text-[var(--text-muted)] mb-2">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="stat-number text-sm font-semibold text-[var(--text-primary)]">
          {formatBigNumber(p.value)}
          <span className="text-xs text-[var(--text-secondary)] ml-1 font-normal">
            {p.name === "subscribers" ? "subs" : "vistas"}
          </span>
        </p>
      ))}
    </div>
  );
}

export function ChannelHistoryChart({ data }: ChannelHistoryChartProps) {
  const chartData = data.map((d) => ({
    date: formatShortDate(d.date),
    subscribers: Number(d.subscribers),
    totalViews: Number(d.totalViews),
  }));

  // Calcular el máximo crecimiento del período para una línea de referencia
  const maxSubs = Math.max(...chartData.map((d) => d.subscribers));
  const maxSubsPoint = chartData.find((d) => d.subscribers === maxSubs);

  return (
    <div className="w-full h-64 sm:h-72" role="img" aria-label="Gráfico de historial de suscriptores">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id="subGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#00E5C3" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#00A8FF" stopOpacity={0.8} />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--surface-border)"
            vertical={false}
          />

          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "var(--text-muted)" }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />

          <YAxis
            tickFormatter={(v) => formatBigNumber(v)}
            tick={{ fontSize: 11, fill: "var(--text-muted)" }}
            tickLine={false}
            axisLine={false}
            width={55}
          />

          <Tooltip content={<CustomTooltip />} cursor={{ stroke: "var(--accent)", strokeWidth: 1, strokeDasharray: "4 4" }} />

          {/* Línea de referencia en el máximo */}
          {maxSubsPoint && (
            <ReferenceLine
              x={maxSubsPoint.date}
              stroke="var(--accent)"
              strokeDasharray="3 3"
              strokeOpacity={0.4}
              label={{
                value: "Máx",
                position: "top",
                fill: "var(--accent)",
                fontSize: 10,
              }}
            />
          )}

          <Line
            type="monotone"
            dataKey="subscribers"
            name="subscribers"
            stroke="url(#subGradient)"
            strokeWidth={2.5}
            dot={false}
            activeDot={{
              r: 5,
              fill: "#00E5C3",
              stroke: "var(--surface)",
              strokeWidth: 2,
            }}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Leyenda */}
      <div className="flex items-center gap-2 justify-center mt-2">
        <div className="w-4 h-0.5 bg-gradient-to-r from-[#00E5C3] to-[#00A8FF] rounded" />
        <span className="text-xs text-[var(--text-muted)]">Suscriptores</span>
      </div>
    </div>
  );
}
