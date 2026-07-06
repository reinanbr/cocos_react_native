"""
Motor de análise de solo do COCOS.
Contém toda a lógica de classificação, estatísticas e scoring.
"""
import math
import uuid
from datetime import datetime, timezone
from typing import List, Optional
from params import PARAMS, ParamConfig


# ── Classificação ─────────────────────────────────────────────────────────────

STATUS_SCORE = {
    "Ótimo": 100, "Bom": 80, "Regular": 60,
    "Atenção": 40, "Ruim": 20, "Muito ruim": 0,
}

COR_MAP = {
    "Ótimo":      "#2D6A2D",
    "Bom":        "#4A8C4A",
    "Regular":    "#D4891A",
    "Atenção":    "#DD6B20",
    "Ruim":       "#C53030",
    "Muito ruim": "#9B2C2C",
}


def classify(valor: float, cfg: ParamConfig) -> dict:
    lo, hi = cfg.ideal
    if valor >= lo and valor <= hi:
        status, label, rec_key = "Ótimo",      "Bom / Ideal",  "ideal"
    elif valor <= lo * 0.5:
        status, label, rec_key = "Muito ruim", "Muito baixo",  "muito_baixo"
    elif valor <= lo * 0.75:
        status, label, rec_key = "Ruim",       "Baixo",        "baixo"
    elif valor < lo:
        status, label, rec_key = "Atenção",    "Abaixo",       "baixo"
    elif valor > hi * 2.0:
        status, label, rec_key = "Muito ruim", "Muito alto",   "muito_alto"
    elif valor > hi * 1.5:
        status, label, rec_key = "Ruim",       "Alto",         "alto"
    else:
        status, label, rec_key = "Atenção",    "Acima",        "alto"

    return {
        "status": status,
        "label":  label,
        "cor":    COR_MAP[status],
        "recomendacao": cfg.recomendacoes.get(rec_key, "Consulte um agrônomo para orientações específicas."),
    }


# ── Análise única ─────────────────────────────────────────────────────────────

def analisar_unico(parametro: str, valor: float) -> dict:
    cfg = PARAMS[parametro]
    clf = classify(valor, cfg)

    return {
        "parametro":  parametro,
        "nome":       cfg.nome,
        "emoji":      cfg.emoji,
        "unidade":    cfg.unidade,
        "valor":      valor,
        "ideal":      {"min": cfg.ideal[0], "max": cfg.ideal[1]},
        "faixa_min":  cfg.min,
        "faixa_max":  cfg.max,
        "min":        cfg.min,
        "max":        cfg.max,
        "classificacao": clf["label"],
        "label":      clf["label"],
        "status":     clf["status"],
        "cor":        clf["cor"],
        "rec":        clf["recomendacao"],
        "recomendacao": clf["recomendacao"],
        "dica":       cfg.hint,
        "dentro_ideal": cfg.ideal[0] <= valor <= cfg.ideal[1],
        "proximidade_ideal_pct": _proximidade_pct(valor, cfg),
    }


def _proximidade_pct(valor: float, cfg: ParamConfig) -> float:
    lo, hi = cfg.ideal
    if lo <= valor <= hi:
        return 100.0
    dist = min(abs(valor - lo), abs(valor - hi))
    rng  = cfg.max - cfg.min or 1
    return round(max(0, 100 - (dist / rng) * 100), 1)


# ── Análise de série ──────────────────────────────────────────────────────────

def analisar_serie(parametro: str, valores: List[float]) -> dict:
    cfg = PARAMS[parametro]
    n   = len(valores)

    media    = sum(valores) / n
    variancia = sum((v - media) ** 2 for v in valores) / max(n - 1, 1)
    desvio   = math.sqrt(variancia)
    sorted_v = sorted(valores)
    mediana  = sorted_v[n // 2]
    cv       = (desvio / media * 100) if media else 0.0
    minimo   = min(valores)
    maximo   = max(valores)

    trend_val = valores[-1] - valores[0]
    tendencia = "Subindo" if trend_val > 0 else ("Caindo" if trend_val < 0 else "Estável")

    clf = classify(media, cfg)

    return {
        "parametro":    parametro,
        "nome":         cfg.nome,
        "emoji":        cfg.emoji,
        "unidade":      cfg.unidade,
        "n_amostras":   n,
        "n":            n,
        "media":        round(media, 3),
        "mean":         round(media, 3),
        "desvio_padrao": round(desvio, 3),
        "std":          round(desvio, 3),
        "mediana":      round(mediana, 2),
        "median":       round(mediana, 2),
        "minimo":       minimo,
        "maximo":       maximo,
        "minV":         minimo,
        "maxV":         maximo,
        "coef_variacao_pct": round(cv, 1),
        "cv":           round(cv, 1),
        "tendencia":    tendencia,
        "trend":        tendencia,
        "classificacao": clf["label"],
        "label":        clf["label"],
        "status":       clf["status"],
        "cor":          clf["cor"],
        "faixa_ideal":  {"min": cfg.ideal[0], "max": cfg.ideal[1]},
        "ideal":        [cfg.ideal[0], cfg.ideal[1]],
        "min":          cfg.min,
        "max":          cfg.max,
        "valores":      valores,
        "alta_variabilidade": cv > 30,
        "altaVar":      cv > 30,
        "rec":          clf["recomendacao"],
        "recomendacao": clf["recomendacao"],
    }


# ── Relatório completo ────────────────────────────────────────────────────────

def analisar_relatorio(
    titulo: str,
    cultura: str,
    local: str,
    parametros: List[dict],  # [{"key": ..., "valor": ...}]
) -> dict:
    params_result = []
    for p in parametros:
        key   = p["key"]
        valor = float(p["valor"])
        res   = analisar_unico(key, valor)
        params_result.append({
            "key":      key,
            "valor":    valor,
            "resultado": res,
        })

    score_total = sum(STATUS_SCORE.get(p["resultado"]["status"], 0) for p in params_result)
    score_pct   = round(score_total / len(params_result)) if params_result else 0

    # Identificar parâmetros críticos e OK
    criticos = [p for p in params_result if p["resultado"]["status"] in ("Muito ruim", "Ruim")]
    atencao  = [p for p in params_result if p["resultado"]["status"] == "Atenção"]
    otimos   = [p for p in params_result if p["resultado"]["status"] in ("Ótimo", "Bom")]

    resumo = _gerar_resumo(score_pct, criticos, otimos)

    return {
        "id":        str(uuid.uuid4()),
        "titulo":    titulo or "Relatório de Solo",
        "data":      datetime.now(timezone.utc).isoformat(),
        "cultura":   cultura,
        "local":     local,
        "params":    params_result,
        "scorePct":  score_pct,
        "score_pct": score_pct,
        "resumo":    resumo,
        "n_criticos": len(criticos),
        "n_atencao":  len(atencao),
        "n_otimos":   len(otimos),
        "n_params":   len(params_result),
    }


def _gerar_resumo(score: int, criticos: list, otimos: list) -> str:
    if score >= 80:
        return f"✅ Solo em excelente condição. {len(otimos)} parâmetro(s) na faixa ideal."
    if score >= 60:
        return f"🟡 Solo em condição razoável. {len(criticos)} parâmetro(s) precisam de atenção."
    if score >= 40:
        return f"⚠️ Solo necessita correção. Priorize: {', '.join(PARAMS[p['key']].nome for p in criticos[:3])}."
    return f"🚨 Solo degradado. Correção urgente nos {len(criticos)} parâmetros críticos detectados."


# ── Comparação ────────────────────────────────────────────────────────────────

def analisar_comparar(a: dict, b: dict) -> dict:
    return {
        "a": analisar_unico(a["parametro"], float(a["valor"])),
        "b": analisar_unico(b["parametro"], float(b["valor"])),
    }
