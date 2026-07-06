"""
COCOS — Backend de Análise de Solo
FastAPI + Pydantic V2 · Python 3.11+
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator, model_validator
from typing import List, Optional
import uvicorn

from params import PARAMS
from analysis import analisar_unico, analisar_serie, analisar_relatorio, analisar_comparar

app = FastAPI(
    title="COCOS — Análise de Solo",
    description="Backend de análise de parâmetros de solo para agricultura geral.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Schemas ───────────────────────────────────────────────────────────────────

class UnicoRequest(BaseModel):
    parametro: str
    valor: float

    @field_validator("parametro")
    @classmethod
    def param_must_exist(cls, v: str) -> str:
        if v not in PARAMS:
            raise ValueError(f"Parâmetro '{v}' não reconhecido. Válidos: {list(PARAMS.keys())}")
        return v


class SerieRequest(BaseModel):
    parametro: str
    valores: List[float] = Field(..., min_length=2)

    @field_validator("parametro")
    @classmethod
    def param_must_exist(cls, v: str) -> str:
        if v not in PARAMS:
            raise ValueError(f"Parâmetro '{v}' não reconhecido.")
        return v

    @field_validator("valores")
    @classmethod
    def must_have_two(cls, v: list) -> list:
        if len(v) < 2:
            raise ValueError("A série precisa ter pelo menos 2 valores.")
        return v


class ParamValor(BaseModel):
    key: str
    valor: float

    @field_validator("key")
    @classmethod
    def key_must_exist(cls, v: str) -> str:
        if v not in PARAMS:
            raise ValueError(f"Parâmetro '{v}' não reconhecido.")
        return v


class RelatorioRequest(BaseModel):
    titulo:     Optional[str] = "Relatório de Solo"
    cultura:    Optional[str] = ""
    local:      Optional[str] = ""
    parametros: List[ParamValor] = Field(..., min_length=1)


class ComparacaoSide(BaseModel):
    parametro: str
    valor: float

    @field_validator("parametro")
    @classmethod
    def param_must_exist(cls, v: str) -> str:
        if v not in PARAMS:
            raise ValueError(f"Parâmetro '{v}' não reconhecido.")
        return v


class CompararRequest(BaseModel):
    a: ComparacaoSide
    b: ComparacaoSide

# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/health", tags=["Sistema"])
def health():
    return {"status": "ok", "versao": "2.0.0", "parametros_disponiveis": len(PARAMS)}


@app.get("/params", tags=["Parâmetros"])
def listar_params():
    return {
        key: {
            "nome": cfg.nome, "emoji": cfg.emoji, "unidade": cfg.unidade,
            "min": cfg.min, "max": cfg.max,
            "ideal": {"min": cfg.ideal[0], "max": cfg.ideal[1]},
            "step": cfg.step, "hint": cfg.hint, "categoria": cfg.categoria,
        }
        for key, cfg in PARAMS.items()
    }


@app.get("/params/{key}", tags=["Parâmetros"])
def detalhar_param(key: str):
    if key not in PARAMS:
        raise HTTPException(status_code=404, detail=f"Parâmetro '{key}' não encontrado.")
    cfg = PARAMS[key]
    return {
        "key": key, "nome": cfg.nome, "emoji": cfg.emoji, "unidade": cfg.unidade,
        "min": cfg.min, "max": cfg.max,
        "ideal": {"min": cfg.ideal[0], "max": cfg.ideal[1]},
        "step": cfg.step, "hint": cfg.hint, "categoria": cfg.categoria,
        "recomendacoes": cfg.recomendacoes,
    }


@app.post("/analisar/unico", tags=["Análise"])
def endpoint_unico(req: UnicoRequest):
    try:
        return analisar_unico(req.parametro, req.valor)
    except Exception as e:
        raise HTTPException(status_code=422, detail=str(e))


@app.post("/analisar/serie", tags=["Análise"])
def endpoint_serie(req: SerieRequest):
    try:
        return analisar_serie(req.parametro, req.valores)
    except Exception as e:
        raise HTTPException(status_code=422, detail=str(e))


@app.post("/analisar/relatorio", tags=["Análise"])
def endpoint_relatorio(req: RelatorioRequest):
    try:
        parametros = [{"key": p.key, "valor": p.valor} for p in req.parametros]
        return analisar_relatorio(
            titulo=req.titulo or "Relatório",
            cultura=req.cultura or "",
            local=req.local or "",
            parametros=parametros,
        )
    except Exception as e:
        raise HTTPException(status_code=422, detail=str(e))


@app.post("/analisar/comparar", tags=["Análise"])
def endpoint_comparar(req: CompararRequest):
    try:
        return analisar_comparar(
            {"parametro": req.a.parametro, "valor": req.a.valor},
            {"parametro": req.b.parametro, "valor": req.b.valor},
        )
    except Exception as e:
        raise HTTPException(status_code=422, detail=str(e))


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
