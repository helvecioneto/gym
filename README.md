# Treino Explorer

Aplicativo interativo em PT-BR para explorar uma base com mais de 1.300 exercícios em formato GIF, com filtros por grupo muscular, dificuldade e local de treino (em casa ou na academia).

## Funcionalidades

- Interface 100 % em português (incluindo nomes e instruções traduzidos automaticamente)
- Busca por exercício, músculo, equipamento ou parte do corpo
- Filtro por grupo muscular (peito, costas, ombros, braços, pernas, core etc.)
- Filtro por dificuldade (Iniciante, Intermediário, Avançado)
- Filtro por local: **em casa** (peso corporal, halteres, faixas, kettlebell, bolas) ou **academia** (máquinas, cabos, barras olímpicas, smith)
- Favoritos (salvos no navegador via `localStorage`)
- Layout responsivo (mobile-first)
- Modal com GIF animado e passo-a-passo numerado

## Rodando localmente

```bash
npm install
npm run build:dataset   # gera o JSON traduzido (executado automaticamente no build)
npm run dev             # http://localhost:5173
```

## Publicando no GitHub Pages

### Opção 1 — Workflow automático (recomendado)

1. Faça commit/push deste projeto em um repositório do GitHub.
2. Em **Settings → Pages**, configure **Source: GitHub Actions**.
3. O arquivo [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) cuidará do build e publicação automática a cada push em `main`.
4. O `base` do Vite é definido dinamicamente como `/<nome-do-repo>/` durante o build.

### Opção 2 — Build local + deploy manual

```bash
VITE_BASE=/<nome-do-repo>/ npm run build
# faz upload da pasta dist/ no branch gh-pages do seu repositório
```

## Estrutura

```
gym-explorer/
├── public/dataset/
│   ├── exercises.json         # base original
│   ├── exercises_pt.json      # base com metadados parcialmente traduzidos
│   ├── exercises_ptbr.json    # gerado pelo script — usado pelo app
│   └── *.gif                  # 1.300+ GIFs
├── scripts/build-dataset.mjs  # gera exercises_ptbr.json com tradução + difficulty + is_gym
├── src/
│   ├── App.jsx                # componente principal
│   ├── index.css              # tema dark glassmórfico
│   └── main.jsx
├── .github/workflows/deploy.yml
└── vite.config.js
```

## Como a dificuldade e o local são inferidos

Como a base original não tem esses campos, eles são derivados via heurísticas em `scripts/build-dataset.mjs`:

- **Iniciante**: alongamentos, exercícios com peso do próprio corpo básicos, máquinas, exercícios assistidos.
- **Intermediário**: halteres, kettlebells, barras (sem ser olímpica), exercícios com bola.
- **Avançado**: barra olímpica, movimentos olímpicos (snatch, clean & jerk), exercícios unilaterais avançados, planche, muscle-up.

- **Em casa**: peso corporal, faixas elásticas, halteres, kettlebell, bola medicinal/suíça/bosu, rolo, corda, pneu.
- **Academia**: máquinas (Smith, leverage, cabos), barras olímpicas, leg press, simulador de escada, ergômetros etc.

Você pode ajustar as regras editando as listas `ADV_KEYWORDS`, `BEG_KEYWORDS` e `HOME_FRIENDLY` em [`scripts/build-dataset.mjs`](scripts/build-dataset.mjs).
