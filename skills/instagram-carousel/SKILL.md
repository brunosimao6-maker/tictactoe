---
name: instagram-carousel
description: Criação de carrosséis para Instagram no estilo Revel Business. Usa esta skill quando o Bruno pedir para criar carrosséis, posts de Instagram, conteúdo visual para redes sociais, ou slides de conteúdo. Gera ficheiros PPTX editáveis no Canva com o visual da marca Revel (vermelho #C8323C, fundo branco, tipografia bold para títulos, itálico para destaques).
---

# Instagram Carousel Creator - Revel Business

Skill para criar carrosséis de Instagram no estilo visual da marca Revel Business do Bruno Simão.

## Output

Gera ficheiro `.pptx` no formato vertical Instagram (ratio 4:5 = 1080x1350px) editável no Canva.

## Estilo Visual Revel

### Cores
- **Vermelho Revel:** `C8323C`
- **Preto texto:** `1A1A1A`
- **Cinza subtítulos:** `666666`
- **Fundo:** `FFFFFF`

### Tipografia (substituir no Canva)
- **Títulos:** Arial Black → **Anton**
- **Texto regular:** Arial → **DM Sans**
- **Texto destaque:** Georgia Italic → **Caveat**

### Estrutura de Slides

| Slide | Elementos |
|-------|-----------|
| Capa | Fundo escuro, título branco bold, subtítulo itálico vermelho |
| Numerados | #1-#6 vermelho grande, título, conteúdo, destaque itálico |
| Fecho | Título (parte vermelho), conteúdo, assinatura |

### Elementos Fixos
- Logo "REVEL" centrado no fundo (12pt, bold, letter-spacing: 3)

## Workflow

1. Receber conteúdo raw do Bruno
2. Estruturar em 7-10 slides
3. Modificar o script `scripts/create_carousel.js` com o conteúdo
4. Executar: `NODE_PATH="$(npm root -g)" node scripts/create_carousel.js`
5. Copiar output para `/mnt/user-data/outputs/`

## Funções do Script

O script `scripts/create_carousel.js` contém funções helper:

```javascript
addLogo(slide, darkMode)     // Adiciona logo REVEL
createCover(pptx, config)    // Slide capa
createNumbered(pptx, config) // Slide numerado (#1, #2...)
createContent(pptx, config)  // Slide conteúdo simples
createClosing(pptx, config)  // Slide fecho com assinatura
```

## Configuração de Slides

```javascript
// Capa
createCover(pptx, {
  title: ["Linha 1", "Linha 2"],
  subtitle: "Subtítulo itálico vermelho"
});

// Numerado
createNumbered(pptx, {
  number: "#1",
  title: "Título",
  content: "Texto\nmúltiplas linhas",
  accent: "Frase destaque"
});

// Fecho
createClosing(pptx, {
  titleBlack: "Primeira parte",
  titleRed: "parte em vermelho",
  content: "Texto...",
  accent: "CTA ou frase final"
});
```

## Referências de Conteúdo

### Pilares (ICP Revel)
- Dores: falta tempo, preso operacional, desvalorização
- Medos: roda do rato, não alcançar potencial
- Dúvidas: por onde começar, como escalar
- Desejos: liberdade, estrutura, rendimento previsível
- Identificação: histórias, bastidores, valores

### 6 Fontes de Ideias
1. Referências - top criadores do nicho
2. Guardados - formatos que funcionam
3. Calendário - conversas com clientes
4. Tudo é Conteúdo - experiências dia a dia
5. Always Ready - Keep, caderno, voz
6. Pilares - 20 ideias/pilar = 100 ideias
