import { ParamKey, ResultadoUnico, ResultadoSerie, Relatorio } from '../types';
import { buildResultadoUnico, calcSerie, calcScore, genId } from './index';
import { ENDPOINTS, TIMEOUT_MS } from './config';

// ── HTTP helper ───────────────────────────────────────────────────────────────

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new ApiError(res.status, body || `HTTP ${res.status}`);
    }
    return res.json() as Promise<T>;
  } catch (err: any) {
    clearTimeout(timer);
    if (err instanceof ApiError) throw err;
    if (err?.name === 'AbortError') throw new ApiError(0, 'Timeout.');
    throw new ApiError(0, 'Sem conexão com o servidor.');
  }
}

export class ApiError extends Error {
  constructor(public code: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

// ── /health ───────────────────────────────────────────────────────────────────

export async function apiHealth(): Promise<{ online: boolean; message: string }> {
  try {
    const d = await request<any>(ENDPOINTS.health);
    return { online: d.status === 'ok', message: `v${d.versao} · ${d.parametros_disponiveis} parâmetros` };
  } catch {
    return { online: false, message: 'Servidor offline — modo local ativo.' };
  }
}

// ── /analisar/unico ───────────────────────────────────────────────────────────

export async function apiAnalisarUnico(
  parametro: ParamKey, valor: number,
): Promise<{ data: ResultadoUnico; fromServer: boolean }> {
  try {
    const raw = await request<any>(ENDPOINTS.unico, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parametro, valor }),
    });
    return { data: normalizeUnico(raw), fromServer: true };
  } catch {
    return { data: buildResultadoUnico(parametro, valor), fromServer: false };
  }
}

// ── /analisar/serie ───────────────────────────────────────────────────────────

export async function apiAnalisarSerie(
  parametro: ParamKey, valores: number[],
): Promise<{ data: ResultadoSerie; fromServer: boolean }> {
  try {
    const raw = await request<any>(ENDPOINTS.serie, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parametro, valores }),
    });
    return { data: normalizeSerie(raw), fromServer: true };
  } catch {
    return { data: calcSerie(parametro, valores), fromServer: false };
  }
}

// ── /analisar/relatorio ───────────────────────────────────────────────────────

export interface RelatorioRequest {
  titulo: string; cultura: string; local: string;
  parametros: { key: ParamKey; valor: number }[];
}

export async function apiAnalisarRelatorio(
  req: RelatorioRequest,
): Promise<{ data: Relatorio; fromServer: boolean }> {
  try {
    const data = await request<Relatorio>(ENDPOINTS.relatorio, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    return { data, fromServer: true };
  } catch {
    const params = req.parametros.map(p => ({
      key: p.key, valor: p.valor, resultado: buildResultadoUnico(p.key, p.valor),
    }));
    return {
      fromServer: false,
      data: { id: genId(), titulo: req.titulo, data: new Date().toISOString(),
               cultura: req.cultura, local: req.local, params, scorePct: calcScore(params) },
    };
  }
}

// ── /analisar/comparar ────────────────────────────────────────────────────────

export async function apiComparar(
  a: { parametro: ParamKey; valor: number },
  b: { parametro: ParamKey; valor: number },
): Promise<{ data: { a: ResultadoUnico; b: ResultadoUnico }; fromServer: boolean }> {
  try {
    const raw = await request<any>(ENDPOINTS.comparar, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ a, b }),
    });
    return { data: { a: normalizeUnico(raw.a), b: normalizeUnico(raw.b) }, fromServer: true };
  } catch {
    return {
      fromServer: false,
      data: { a: buildResultadoUnico(a.parametro, a.valor), b: buildResultadoUnico(b.parametro, b.valor) },
    };
  }
}

// ── Normalizers — backend snake_case → frontend camelCase ─────────────────────

function normalizeUnico(d: any): ResultadoUnico {
  const idealMin = d.ideal?.min ?? d.ideal?.[0] ?? d.faixa_min ?? 0;
  const idealMax = d.ideal?.max ?? d.ideal?.[1] ?? d.faixa_max ?? 1;
  return {
    valor:   d.valor,
    nome:    d.nome,
    emoji:   d.emoji,
    unidade: d.unidade,
    ideal:   [idealMin, idealMax],
    min:     d.min ?? d.faixa_min,
    max:     d.max ?? d.faixa_max,
    cor:     d.cor,
    label:   d.label ?? d.classificacao,
    status:  d.status,
    rec:     d.rec ?? d.recomendacao,
    dica:    d.dica ?? d.hint,
  };
}

function normalizeSerie(d: any): ResultadoSerie {
  const ideal: [number, number] = Array.isArray(d.ideal)
    ? [d.ideal[0], d.ideal[1]]
    : [d.ideal?.min ?? 0, d.ideal?.max ?? 1];
  return {
    nome:    d.nome,    emoji:   d.emoji,  unidade: d.unidade,
    min:     d.min,     max:     d.max,    ideal,
    n:       d.n       ?? d.n_amostras,
    mean:    d.mean    ?? d.media,
    std:     d.std     ?? d.desvio_padrao,
    median:  d.median  ?? d.mediana,
    minV:    d.minV    ?? d.minimo,
    maxV:    d.maxV    ?? d.maximo,
    cv:      d.cv      ?? d.coef_variacao_pct,
    trend:   d.trend   ?? d.tendencia,
    cor:     d.cor,
    label:   d.label   ?? d.classificacao,
    status:  d.status,
    valores: d.valores,
    altaVar: d.altaVar ?? d.alta_variabilidade,
    rec:     d.rec     ?? d.recomendacao,
  };
}
