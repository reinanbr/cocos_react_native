# COCOS Backend — FastAPI

Backend de análise de solo para o app COCOS.

## Requisitos

- Python 3.11+
- pip

## Instalação e execução

```bash
# Instalar dependências
pip install -r requirements.txt

# Rodar servidor (desenvolvimento)
python main.py

# Ou com uvicorn diretamente
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Acesse a documentação interativa em: http://localhost:8000/docs

## Endpoints

| Método | Rota                   | Descrição                                  |
|--------|------------------------|--------------------------------------------|
| GET    | `/health`              | Status do servidor                         |
| GET    | `/params`              | Lista todos os 14 parâmetros               |
| GET    | `/params/{key}`        | Detalha um parâmetro com recomendações     |
| POST   | `/analisar/unico`      | Analisa um único valor                     |
| POST   | `/analisar/serie`      | Analisa uma série de valores               |
| POST   | `/analisar/relatorio`  | Gera relatório completo com score          |
| POST   | `/analisar/comparar`   | Compara dois parâmetros lado a lado        |

## Parâmetros disponíveis (14)

| Chave            | Nome                   | Categoria      |
|------------------|------------------------|----------------|
| `ph`             | pH do Solo             | Químico        |
| `condutividade`  | Condutividade Elétrica | Químico        |
| `salinidade`     | Salinidade             | Químico        |
| `materiaOrganica`| Matéria Orgânica       | Químico        |
| `nitrogenio`     | Nitrogênio (N)         | Nutricional    |
| `fosforo`        | Fósforo (P)            | Nutricional    |
| `potassio`       | Potássio (K)           | Nutricional    |
| `calcio`         | Cálcio (Ca)            | Nutricional    |
| `magnesio`       | Magnésio (Mg)          | Nutricional    |
| `zinco`          | Zinco (Zn)             | Micronutriente |
| `manganes`       | Manganês (Mn)          | Micronutriente |
| `umidade`        | Umidade                | Físico         |
| `temperatura`    | Temperatura            | Físico         |
| `textura`        | Argila                 | Físico         |

## Testes

```bash
pip install pytest httpx
pytest test_api.py -v
```

## Conectar ao app mobile

No arquivo `src/utils/config.ts` do app, ajuste `BASE_URL`:

```ts
// Emulador Android
const ANDROID_EMU = 'http://10.0.2.2:8000';

// Dispositivo físico (use seu IP local)
const ANDROID_DEVICE = 'http://192.168.1.100:8000';
```

Para descobrir seu IP local no Linux/Mac: `ifconfig | grep "inet "`  
No Windows: `ipconfig`
