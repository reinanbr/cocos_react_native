"""
Testes para o backend COCOS.
Execute com: pytest test_api.py -v
"""
import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_params_lista():
    r = client.get("/params")
    assert r.status_code == 200
    data = r.json()
    assert "ph" in data
    assert "umidade" in data
    assert len(data) == 14


def test_param_detalhe():
    r = client.get("/params/ph")
    assert r.status_code == 200
    d = r.json()
    assert d["key"] == "ph"
    assert "recomendacoes" in d


def test_param_nao_encontrado():
    r = client.get("/params/inexistente")
    assert r.status_code == 404


def test_unico_ph_ideal():
    r = client.post("/analisar/unico", json={"parametro": "ph", "valor": 6.2})
    assert r.status_code == 200
    d = r.json()
    assert d["status"] == "Ótimo"
    assert d["dentro_ideal"] is True


def test_unico_ph_acido():
    r = client.post("/analisar/unico", json={"parametro": "ph", "valor": 4.0})
    assert r.status_code == 200
    d = r.json()
    assert d["status"] in ("Atenção", "Ruim", "Muito ruim")
    assert d["dentro_ideal"] is False


def test_unico_ph_alcalino():
    r = client.post("/analisar/unico", json={"parametro": "ph", "valor": 9.0})
    assert r.status_code == 200
    d = r.json()
    assert d["status"] in ("Atenção", "Ruim", "Muito ruim")


def test_unico_parametro_invalido():
    r = client.post("/analisar/unico", json={"parametro": "inexistente", "valor": 5.0})
    assert r.status_code == 422


def test_serie_basica():
    r = client.post("/analisar/serie", json={"parametro": "ph", "valores": [5.5, 6.0, 6.2, 6.5, 7.0]})
    assert r.status_code == 200
    d = r.json()
    assert "media" in d or "mean" in d
    assert "tendencia" in d or "trend" in d
    assert "valores" in d
    assert len(d["valores"]) == 5


def test_serie_menos_de_dois_valores():
    r = client.post("/analisar/serie", json={"parametro": "ph", "valores": [6.0]})
    assert r.status_code == 422


def test_serie_tendencia_subindo():
    r = client.post("/analisar/serie", json={"parametro": "umidade", "valores": [30, 40, 50, 60]})
    assert r.status_code == 200
    d = r.json()
    assert (d.get("tendencia") or d.get("trend")) == "Subindo"


def test_relatorio_completo():
    r = client.post("/analisar/relatorio", json={
        "titulo": "Teste",
        "cultura": "Soja",
        "local": "Talhão 1",
        "parametros": [
            {"key": "ph",        "valor": 6.2},
            {"key": "umidade",   "valor": 50},
            {"key": "nitrogenio","valor": 0.2},
            {"key": "fosforo",   "valor": 22},
            {"key": "potassio",  "valor": 3.0},
        ]
    })
    assert r.status_code == 200
    d = r.json()
    assert "scorePct" in d or "score_pct" in d
    assert len(d["params"]) == 5
    score = d.get("scorePct") or d.get("score_pct")
    assert 0 <= score <= 100


def test_relatorio_score_alto():
    """Todos na faixa ideal deve resultar em score >= 80."""
    r = client.post("/analisar/relatorio", json={
        "titulo": "Score alto",
        "cultura": "Milho",
        "local": "Campo A",
        "parametros": [
            {"key": "ph",        "valor": 6.2},
            {"key": "umidade",   "valor": 50},
            {"key": "nitrogenio","valor": 0.2},
            {"key": "fosforo",   "valor": 22},
            {"key": "potassio",  "valor": 3.0},
            {"key": "temperatura","valor": 23},
        ]
    })
    assert r.status_code == 200
    d = r.json()
    score = d.get("scorePct") or d.get("score_pct")
    assert score >= 80


def test_comparar():
    r = client.post("/analisar/comparar", json={
        "a": {"parametro": "ph",      "valor": 6.2},
        "b": {"parametro": "umidade", "valor": 35},
    })
    assert r.status_code == 200
    d = r.json()
    assert "a" in d and "b" in d
    assert d["a"]["status"] == "Ótimo"
    assert d["b"]["status"] != "Ótimo"   # 35% abaixo do ideal (40–60)


def test_todos_parametros_unico():
    """Garante que todos os 14 parâmetros são analisáveis."""
    from params import PARAMS
    for key, cfg in PARAMS.items():
        mid = (cfg.ideal[0] + cfg.ideal[1]) / 2
        r = client.post("/analisar/unico", json={"parametro": key, "valor": mid})
        assert r.status_code == 200, f"Falhou para {key}"
        d = r.json()
        assert d["status"] == "Ótimo", f"{key} com valor ideal deve ser Ótimo, foi {d['status']}"
