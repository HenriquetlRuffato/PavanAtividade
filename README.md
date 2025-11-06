# Google Charts · React Demo

Projeto mínimo com **React + Vite + Tailwind** e **Google Charts** (Barras, Linha e Pizza).
Você pode inserir dados manualmente pelo formulário ou carregar de uma API mock (Beeceptor).

## Rodando localmente

```bash
npm i
npm run dev
```

Abra http://localhost:5173

## Build
```bash
npm run build
npm run preview
```

## Dica Beeceptor
Crie um endpoint que retorne:
```json
{ "items": [
  { "label": "Produto A", "value": 120, "when": "2025-11-05T12:00:00Z" },
  { "label": "Produto B", "value": 80,  "when": "2025-11-05T14:30:00Z" }
]}
```
ou simplesmente:
```json
[ { "label": "A", "value": 10 }, { "label": "B", "value": 20 } ]
```
Cole a URL no campo **Carregar de API** dentro do app.
