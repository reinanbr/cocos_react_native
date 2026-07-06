"""
Configuração de todos os parâmetros de solo analisados pelo COCOS.
"""
from dataclasses import dataclass, field
from typing import Tuple, List


@dataclass
class ParamConfig:
    nome: str
    emoji: str
    unidade: str
    min: float
    max: float
    ideal: Tuple[float, float]
    step: float
    hint: str
    categoria: str  # quimico | nutricional | micronutriente | fisico
    recomendacoes: dict = field(default_factory=dict)


PARAMS: dict[str, ParamConfig] = {
    # ── Químicos ────────────────────────────────────────────────────────────
    "ph": ParamConfig(
        nome="pH do Solo", emoji="🧪", unidade="pH",
        min=0, max=14, ideal=(6.0, 6.5), step=0.1,
        categoria="quimico",
        hint="pH 7 = neutro. Abaixo de 7 = ácido. Acima = alcalino.",
        recomendacoes={
            "muito_baixo": "Aplicar calcário dolomítico para elevar o pH. Recomenda-se análise de necessidade de calagem.",
            "baixo":       "Solo levemente ácido. Considerar calagem com calcário calcítico ou dolomítico.",
            "ideal":       "pH na faixa ideal. Disponibilidade de nutrientes otimizada para a maioria das culturas.",
            "alto":        "Solo alcalino. Aplicar enxofre elementar ou gesso agrícola para redução gradual.",
            "muito_alto":  "pH muito alto. Pode causar deficiência de ferro, manganês e zinco. Correção urgente necessária.",
        },
    ),
    "condutividade": ParamConfig(
        nome="Condutividade Elétrica", emoji="⚡", unidade="dS/m",
        min=0, max=8, ideal=(0.1, 1.5), step=0.05,
        categoria="quimico",
        hint="Indica sais solúveis no solo. Alta CE causa estresse hídrico.",
        recomendacoes={
            "muito_baixo": "CE muito baixa indica solo com baixa fertilidade mineral. Aumentar adubação.",
            "baixo":       "CE baixa. Solo com pouca salinidade — pode indicar baixa fertilidade.",
            "ideal":       "Condutividade elétrica ideal. Equilíbrio adequado de sais solúveis.",
            "alto":        "CE elevada. Reduzir adubação salina e melhorar drenagem.",
            "muito_alto":  "Solo salino. Aplicar gesso e aumentar irrigação para lixiviar sais.",
        },
    ),
    "salinidade": ParamConfig(
        nome="Salinidade", emoji="🧂", unidade="g/L",
        min=0, max=10, ideal=(0.0, 0.5), step=0.05,
        categoria="quimico",
        hint="Concentração de sais. Valores altos prejudicam absorção de água.",
        recomendacoes={
            "muito_baixo": "Salinidade muito baixa — solo adequado.",
            "baixo":       "Salinidade baixa — solo adequado.",
            "ideal":       "Salinidade dentro da faixa segura para a maioria das culturas.",
            "alto":        "Salinidade elevada. Reduzir uso de fertilizantes salinos e melhorar drenagem.",
            "muito_alto":  "Solo hipersalino. Risco severo de danos às plantas. Lixiviação urgente necessária.",
        },
    ),
    "materiaOrganica": ParamConfig(
        nome="Matéria Orgânica", emoji="🌾", unidade="%",
        min=0, max=10, ideal=(2.5, 5.0), step=0.1,
        categoria="quimico",
        hint="Melhora estrutura, retenção de água e atividade microbiana.",
        recomendacoes={
            "muito_baixo": "MO muito baixa. Aplicar composto orgânico, esterco ou torta de filtro em quantidade.",
            "baixo":       "MO abaixo do ideal. Incorporar resíduos vegetais e adubação orgânica.",
            "ideal":       "Matéria orgânica na faixa ideal. Manter com adubação orgânica periódica.",
            "alto":        "MO alta — pode indicar excesso de adubação orgânica. Monitorar mineralização.",
            "muito_alto":  "MO muito alta. Risco de excesso de nitrogênio por mineralização. Avaliar adubação.",
        },
    ),
    # ── Nutricionais ────────────────────────────────────────────────────────
    "nitrogenio": ParamConfig(
        nome="Nitrogênio (N)", emoji="🌿", unidade="g/kg",
        min=0, max=0.8, ideal=(0.1, 0.3), step=0.01,
        categoria="nutricional",
        hint="Essencial para crescimento vegetativo. Deficiência causa amarelecimento.",
        recomendacoes={
            "muito_baixo": "Deficiência severa de N. Aplicar ureia ou sulfato de amônio imediatamente.",
            "baixo":       "N abaixo do ideal. Aumentar adubação nitrogenada em cobertura.",
            "ideal":       "Nitrogênio na faixa ideal para desenvolvimento vegetativo.",
            "alto":        "N elevado. Reduzir adubação nitrogenada para evitar excesso.",
            "muito_alto":  "Excesso de N. Risco de queima radicular e desequilíbrio com K e P.",
        },
    ),
    "fosforo": ParamConfig(
        nome="Fósforo (P)", emoji="🟠", unidade="mg/dm³",
        min=0, max=60, ideal=(18, 30), step=0.5,
        categoria="nutricional",
        hint="Fundamental para desenvolvimento radicular, floração e frutificação.",
        recomendacoes={
            "muito_baixo": "P muito baixo. Aplicar superfosfato simples ou triplo em dose corretiva.",
            "baixo":       "P abaixo do ideal. Aumentar adubação fosfatada na semeadura.",
            "ideal":       "Fósforo disponível na faixa ideal. Manter adubação de manutenção.",
            "alto":        "P elevado. Reduzir ou suspender adubação fosfatada por 1-2 safras.",
            "muito_alto":  "P muito alto. Pode induzir deficiência de zinco e ferro.",
        },
    ),
    "potassio": ParamConfig(
        nome="Potássio (K)", emoji="🍌", unidade="mmolc/dm³",
        min=0, max=10, ideal=(1.5, 6.0), step=0.1,
        categoria="nutricional",
        hint="Regula abertura estomática e resistência a doenças.",
        recomendacoes={
            "muito_baixo": "K muito baixo. Aplicar cloreto ou sulfato de potássio em quantidade.",
            "baixo":       "K abaixo do ideal. Aumentar adubação potássica.",
            "ideal":       "Potássio na faixa ideal. Manter com adubação de manutenção.",
            "alto":        "K elevado. Pode induzir deficiência de Ca e Mg. Suspender adubação.",
            "muito_alto":  "K muito alto. Risco de desequilíbrio catiônico. Reavaliar adubação.",
        },
    ),
    "calcio": ParamConfig(
        nome="Cálcio (Ca)", emoji="🦴", unidade="mmolc/dm³",
        min=0, max=80, ideal=(25, 60), step=0.5,
        categoria="nutricional",
        hint="Fortalece parede celular. Deficiência causa podridão apical.",
        recomendacoes={
            "muito_baixo": "Ca muito baixo. Aplicar calcário calcítico ou gesso agrícola.",
            "baixo":       "Ca abaixo do ideal. Considerar calagem ou gessagem.",
            "ideal":       "Cálcio na faixa ideal. Manter com calagem periódica.",
            "alto":        "Ca elevado — verificar relação Ca:Mg. Pode indicar pH alto.",
            "muito_alto":  "Ca muito alto. Avaliar pH e possível interferência na absorção de Mg e K.",
        },
    ),
    "magnesio": ParamConfig(
        nome="Magnésio (Mg)", emoji="💚", unidade="mmolc/dm³",
        min=0, max=30, ideal=(8, 20), step=0.5,
        categoria="nutricional",
        hint="Componente central da clorofila. Deficiência causa clorose entre nervuras.",
        recomendacoes={
            "muito_baixo": "Mg muito baixo. Aplicar calcário dolomítico ou sulfato de magnésio.",
            "baixo":       "Mg abaixo do ideal. Usar calcário dolomítico na próxima calagem.",
            "ideal":       "Magnésio na faixa ideal. Manutenção com calcário dolomítico.",
            "alto":        "Mg elevado. Verificar relação Mg:Ca. Pode indicar excesso de dolomito.",
            "muito_alto":  "Mg muito alto. Risco de desequilíbrio com Ca e K.",
        },
    ),
    # ── Micronutrientes ─────────────────────────────────────────────────────
    "zinco": ParamConfig(
        nome="Zinco (Zn)", emoji="🔵", unidade="mg/dm³",
        min=0, max=20, ideal=(1.0, 5.0), step=0.1,
        categoria="micronutriente",
        hint="Ativa enzimas e auxinas. Deficiência causa encurtamento de entrenós.",
        recomendacoes={
            "muito_baixo": "Zn muito baixo. Aplicar sulfato de zinco via solo ou foliar.",
            "baixo":       "Zn abaixo do ideal. Adubação foliar com quelato de zinco.",
            "ideal":       "Zinco na faixa ideal para a maioria das culturas.",
            "alto":        "Zn elevado. Suspender adubação com zinco.",
            "muito_alto":  "Zn tóxico. Pode prejudicar absorção de Fe e Mn. Correção do pH pode ajudar.",
        },
    ),
    "manganes": ParamConfig(
        nome="Manganês (Mn)", emoji="🟣", unidade="mg/dm³",
        min=0, max=50, ideal=(5.0, 15.0), step=0.5,
        categoria="micronutriente",
        hint="Participa da fotossíntese. Toxicidade ocorre em solos muito ácidos.",
        recomendacoes={
            "muito_baixo": "Mn muito baixo. Aplicar sulfato de manganês via foliar.",
            "baixo":       "Mn abaixo do ideal. Adubação foliar preventiva.",
            "ideal":       "Manganês na faixa ideal.",
            "alto":        "Mn elevado — verificar pH do solo. Calagem pode reduzir disponibilidade.",
            "muito_alto":  "Mn tóxico. Elevar pH com calcário para reduzir disponibilidade.",
        },
    ),
    # ── Físicos ─────────────────────────────────────────────────────────────
    "umidade": ParamConfig(
        nome="Umidade", emoji="💧", unidade="%",
        min=0, max=100, ideal=(40, 60), step=1,
        categoria="fisico",
        hint="Porcentagem de água no solo.",
        recomendacoes={
            "muito_baixo": "Solo muito seco. Irrigação urgente necessária.",
            "baixo":       "Umidade abaixo do ideal. Aumentar frequência ou volume de irrigação.",
            "ideal":       "Umidade ideal. Condições adequadas para absorção de nutrientes.",
            "alto":        "Umidade elevada. Verificar drenagem e reduzir irrigação.",
            "muito_alto":  "Solo encharcado. Risco de hipóxia radicular e doenças fúngicas.",
        },
    ),
    "temperatura": ParamConfig(
        nome="Temperatura", emoji="🌡️", unidade="°C",
        min=0, max=50, ideal=(18, 28), step=0.5,
        categoria="fisico",
        hint="Temperatura do solo a 5–10 cm de profundidade.",
        recomendacoes={
            "muito_baixo": "Solo muito frio. Atividade microbiana reduzida. Aguardar aquecimento.",
            "baixo":       "Solo frio. Germinação e crescimento radicular podem ser lentos.",
            "ideal":       "Temperatura ideal. Atividade microbiana e crescimento radicular otimizados.",
            "alto":        "Solo quente. Aumentar irrigação para resfriamento e cobertura morta.",
            "muito_alto":  "Solo muito quente. Risco de dano às raízes. Irrigação e cobertura urgentes.",
        },
    ),
    "textura": ParamConfig(
        nome="Argila", emoji="🪨", unidade="%",
        min=0, max=100, ideal=(20, 45), step=1,
        categoria="fisico",
        hint="Percentual de argila no solo. Afeta retenção de água e nutrientes.",
        recomendacoes={
            "muito_baixo": "Solo muito arenoso. Baixa retenção de água e nutrientes. Incorporar matéria orgânica.",
            "baixo":       "Solo arenoso. Aumentar MO para melhorar CTC e retenção hídrica.",
            "ideal":       "Textura equilibrada. Boa retenção de água e nutrientes.",
            "alto":        "Solo argiloso. Pode haver compactação. Monitorar aeração e drenagem.",
            "muito_alto":  "Solo muito argiloso. Risco de compactação e encharcamento. Gessagem pode ajudar.",
        },
    ),
}
