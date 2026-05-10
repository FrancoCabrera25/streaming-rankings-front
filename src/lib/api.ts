/**
 * lib/api.ts
 *
 * Cliente de la API del backend (NestJS).
 * Todas las funciones corren en Server Components por defecto.
 *
 * Estrategia de caché:
 *  - Rankings       → revalidate: 3600 (1 hora) + tag "rankings"
 *                     Los datos se capturan una vez al día a las 23:00,
 *                     así que 1 hora es más que suficiente.
 *  - Channel history → revalidate: 3600 + tag "history-{channelId}"
 *  - Channels list   → revalidate: 300  + tag "channels" (puede cambiar más seguido)
 *
 * On-demand revalidation: usar revalidateTag('rankings') desde un Server Action
 * cuando se dispara POST /api/metrics/collect.
 */

import { Channel, HistoryEntry, Period, RankingsResponse } from './types';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
const REVALIDATE = Number(process.env.NEXT_PUBLIC_REVALIDATE_SECONDS ?? 3600);

// ─────────────────────────────────────────────
// Rankings — dato principal de la app
// ─────────────────────────────────────────────

export async function fetchRankings(period: Period = 'daily'): Promise<RankingsResponse> {
    const res = await fetch(`${BASE}/rankings?period=${period}`, {
        next: { revalidate: REVALIDATE, tags: ['rankings', `rankings-${period}`] },
    });

    if (!res.ok) {
        throw new Error(`Error al obtener rankings: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    console.log('API rankings response:', {
        url: `${BASE}/rankings?period=${period}`,
        status: res.status,
        ok: res.ok,
        data,
    });
    return data;
}

// ─────────────────────────────────────────────
// Historial de un canal
// ─────────────────────────────────────────────

export async function fetchChannelHistory(channelId: string, days = 30): Promise<HistoryEntry[]> {
    const res = await fetch(`${BASE}/rankings/history/${channelId}?days=${days}`, {
        next: { revalidate: REVALIDATE, tags: ['history', `history-${channelId}`] },
    });

    if (!res.ok) {
        throw new Error(`Error al obtener historial: ${res.status}`);
    }

    return res.json();
}

// ─────────────────────────────────────────────
// Canales activos
// ─────────────────────────────────────────────

export async function fetchChannels(): Promise<Channel[]> {
    const res = await fetch(`${BASE}/channels`, {
        next: { revalidate: 300, tags: ['channels'] },
    });

    if (!res.ok) {
        throw new Error(`Error al obtener canales: ${res.status}`);
    }

    return res.json();
}

// ─────────────────────────────────────────────
// Acción: disparar recolección manual
// (usada desde Server Action, no desde este módulo directamente)
// ─────────────────────────────────────────────

export async function triggerMetricsCollection(): Promise<{ saved: number; failed: number }> {
    const res = await fetch(`${BASE}/metrics/collect`, {
        method: 'POST',
        cache: 'no-store',
    });

    if (!res.ok) {
        throw new Error(`Error al recolectar métricas: ${res.status}`);
    }

    return res.json();
}
