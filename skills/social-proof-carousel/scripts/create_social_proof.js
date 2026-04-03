/**
 * Social Proof Carousel Creator - Revel Business Style
 * Gera ficheiros PPTX de prova social editáveis no Canva
 *
 * Uso: NODE_PATH="$(npm root -g)" node create_social_proof.js
 */

const pptxgen = require("pptxgenjs");
const path = require("path");

// ============ CONFIGURAÇÃO DE CORES ============
const COLORS = {
  RED: "E93D3D",      // Vermelho Revel (prova social - mais vivo)
  BLACK: "000000",
  WHITE: "FFFFFF",
  DARK_BG: "1A1A1A"
};

// ============ CONFIGURAÇÃO DE LAYOUT ============
const LAYOUT = {
  width: 7.5,       // polegadas (ratio 4:5 = 1080x1350px)
  height: 9.375
};

// ============ FUNÇÕES HELPER ============

/**
 * Adiciona logo REVEL centrado no fundo do slide (preto)
 */
function addLogo(slide) {
  slide.addText([
    { text: "↻ ", options: { fontSize: 9, color: COLORS.BLACK } },
    { text: "REVEL", options: { fontSize: 10, fontFace: "Arial Black", color: COLORS.BLACK, bold: true, charSpacing: 3 } }
  ], {
    x: 0, y: 8.6, w: 7.5, h: 0.4,
    align: "center"
  });
}

/**
 * Adiciona logo REVEL centrado no fundo do slide (branco)
 */
function addLogoWhite(slide) {
  slide.addText([
    { text: "↻ ", options: { fontSize: 9, color: COLORS.WHITE } },
    { text: "REVEL", options: { fontSize: 10, fontFace: "Arial Black", color: COLORS.WHITE, bold: true, charSpacing: 3 } }
  ], {
    x: 0, y: 8.6, w: 7.5, h: 0.4,
    align: "center"
  });
}

// ============ SLIDES DE PROVA SOCIAL ============

/**
 * Slide 1 - Capa com resultado antes/depois (fundo escuro)
 *
 * config: {
 *   profileImage: string (caminho da imagem do perfil IG),
 *   hookLine: string ("Nos primeiros 16 dias de Mentoria a Catarina teve estes resultados"),
 *   hookHighlight: string (parte a destacar em vermelho, ex: "16 dias de Mentoria"),
 *   metrics: string[] (["4 Novos Clientes", "565€ Faturados"]),
 *   cta: string ("Vê os próximos slides...")
 * }
 */
function createCoverResult(pptx, config) {
  const slide = pptx.addSlide();
  slide.background = { color: COLORS.DARK_BG };

  let yPos = 0.6;

  // Screenshot do perfil Instagram (se fornecido)
  if (config.profileImage) {
    slide.addImage({
      path: config.profileImage,
      x: 1.5, y: yPos, w: 4.5, h: 1.8,
      sizing: { type: "contain", w: 4.5, h: 1.8 }
    });
    yPos += 2.2;
  } else {
    yPos += 0.8;
  }

  // Hook line com highlight em vermelho
  if (config.hookLine && config.hookHighlight) {
    const parts = config.hookLine.split(config.hookHighlight);
    slide.addText([
      { text: parts[0] || "", options: { fontSize: 22, fontFace: "Arial", color: COLORS.WHITE } },
      { text: config.hookHighlight, options: { fontSize: 22, fontFace: "Arial Black", color: COLORS.RED, bold: true } },
      { text: parts[1] || "", options: { fontSize: 22, fontFace: "Arial", color: COLORS.WHITE } }
    ], {
      x: 0.5, y: yPos, w: 6.5, h: 1.4,
      align: "center",
      valign: "middle",
      lineSpacing: 28
    });
    yPos += 1.6;
  } else if (config.hookLine) {
    slide.addText(config.hookLine, {
      x: 0.5, y: yPos, w: 6.5, h: 1.4,
      fontSize: 22,
      fontFace: "Arial",
      color: COLORS.WHITE,
      align: "center",
      valign: "middle"
    });
    yPos += 1.6;
  }

  // Emoji mão a apontar para baixo
  slide.addText("👇", {
    x: 0, y: yPos - 0.3, w: 7.5, h: 0.5,
    fontSize: 20,
    align: "center"
  });

  yPos += 0.5;

  // Métricas em destaque (branco bold, cada uma na sua linha)
  const metrics = config.metrics || [];
  metrics.forEach((metric) => {
    slide.addText(metric, {
      x: 0.5, y: yPos, w: 6.5, h: 0.6,
      fontSize: 26,
      fontFace: "Arial Black",
      color: COLORS.WHITE,
      align: "center",
      bold: true
    });
    yPos += 0.7;
  });

  // CTA no fundo
  if (config.cta) {
    slide.addText(config.cta, {
      x: 0.5, y: 7.6, w: 6.5, h: 0.5,
      fontSize: 16,
      fontFace: "Georgia",
      color: COLORS.WHITE,
      align: "center",
      italic: true
    });
  }

  addLogoWhite(slide);
  return slide;
}

/**
 * Slide 2 - Dores e identificação
 * Contexto no topo, bullets com bolinhas vermelhas
 *
 * config: {
 *   context: string ("Se és PT com experiência no presencial e estás a tentar crescer no online,"),
 *   contextSuffix: string ("provavelmente também sentes isto:"),
 *   pains: string[] (lista de dores)
 * }
 */
function createPainPoints(pptx, config) {
  const slide = pptx.addSlide();
  slide.background = { color: COLORS.WHITE };

  let yPos = 1.0;

  // Contexto introdutório no TOPO
  if (config.context) {
    slide.addText(config.context, {
      x: 0.5, y: yPos, w: 6.5, h: 1.0,
      fontSize: 20,
      fontFace: "Arial Black",
      color: COLORS.BLACK,
      align: "center",
      bold: true,
      lineSpacing: 26
    });
    yPos += 1.0;
  }
  if (config.contextSuffix) {
    slide.addText(config.contextSuffix, {
      x: 0.5, y: yPos, w: 6.5, h: 0.5,
      fontSize: 20,
      fontFace: "Arial Black",
      color: COLORS.RED,
      align: "center",
      bold: true
    });
    yPos += 0.8;
  }

  // Dores com bolinhas vermelhas
  const pains = config.pains || [];
  const availableHeight = 7.8 - yPos;
  const spacing = Math.min(1.3, availableHeight / Math.max(pains.length, 1));

  pains.forEach((pain) => {
    slide.addText([
      { text: "● ", options: { fontSize: 14, color: COLORS.RED } },
      { text: pain, options: { fontSize: 19, fontFace: "Arial", color: COLORS.BLACK } }
    ], {
      x: 0.6, y: yPos, w: 6.3, h: spacing,
      align: "left",
      valign: "middle",
      lineSpacing: 24
    });
    yPos += spacing;
  });

  addLogo(slide);
  return slide;
}

/**
 * Slide 3 - Objeções destruídas
 * Header em itálico no topo, objeções com aspas em vermelho + respostas
 *
 * config: {
 *   bridge: string ("Eu sei que pode parecer difícil imaginares não depender do ginásio..."),
 *   bridgeSuffix: string ("mas continuas estagnado porque:"),
 *   objections: [{ objection: string, answer: string }],
 *   accent: string ("É aqui que eu entro e simplifico as coisas")
 * }
 */
function createObjections(pptx, config) {
  const slide = pptx.addSlide();
  slide.background = { color: COLORS.WHITE };

  let yPos = 1.0;

  // Header em itálico
  if (config.bridge) {
    slide.addText(config.bridge, {
      x: 0.5, y: yPos, w: 6.5, h: 1.0,
      fontSize: 20,
      fontFace: "Arial Black",
      color: COLORS.RED,
      align: "center",
      bold: true,
      lineSpacing: 26
    });
    yPos += 1.0;
  }

  if (config.bridgeSuffix) {
    slide.addText(config.bridgeSuffix, {
      x: 0.5, y: yPos, w: 6.5, h: 0.5,
      fontSize: 20,
      fontFace: "Arial Black",
      color: COLORS.RED,
      align: "center",
      bold: true
    });
    yPos += 0.7;
  }

  // Objeções listadas com bullet vermelho
  const objections = config.objections || [];
  const availableHeight = 7.4 - yPos;
  const blockHeight = Math.min(1.2, availableHeight / Math.max(objections.length, 1));

  objections.forEach((obj) => {
    slide.addText([
      { text: "● ", options: { fontSize: 14, color: COLORS.RED } },
      { text: obj.objection, options: { fontSize: 18, fontFace: "Arial", color: COLORS.BLACK } }
    ], {
      x: 0.5, y: yPos, w: 6.5, h: blockHeight * 0.45,
      align: "left",
      valign: "middle"
    });
    yPos += blockHeight * 0.45;

    if (obj.answer) {
      slide.addText(`  - ${obj.answer}`, {
        x: 0.5, y: yPos, w: 6.5, h: blockHeight * 0.45,
        fontSize: 17,
        fontFace: "Arial",
        color: COLORS.BLACK,
        align: "left",
        valign: "middle"
      });
      yPos += blockHeight * 0.55;
    }
  });

  // Accent no fundo em itálico
  if (config.accent) {
    slide.addText(config.accent, {
      x: 0.5, y: 7.8, w: 6.5, h: 0.5,
      fontSize: 18,
      fontFace: "Georgia",
      color: COLORS.RED,
      align: "center",
      italic: true,
      bold: true
    });
  }

  addLogo(slide);
  return slide;
}

/**
 * Slide 4 - O que a mentoria inclui
 * Título com accent, items numerados
 *
 * config: {
 *   title: string[] (["Na Mentoria Revel para PTs", "eu trabalho contigo 1 para 1:"]),
 *   items: string[] (lista numerada de deliverables),
 *   accent: string ("E para garantir que consegues executar...")
 * }
 */
function createMentorship(pptx, config) {
  const slide = pptx.addSlide();
  slide.background = { color: COLORS.WHITE };

  let yPos = 1.2;

  // Título
  const titleLines = config.title || ["Na Mentoria Revel para PTs", "eu trabalho contigo 1 para 1:"];
  titleLines.forEach((line, i) => {
    const isAccent = i === titleLines.length - 1;
    slide.addText(line, {
      x: 0.5, y: yPos, w: 6.5, h: 0.5,
      fontSize: isAccent ? 23 : 20,
      fontFace: "Arial Black",
      color: isAccent ? COLORS.RED : COLORS.BLACK,
      align: "center",
      bold: true
    });
    yPos += 0.5;
  });

  yPos += 0.4;

  // Items numerados
  const items = config.items || [];
  items.forEach((item, i) => {
    slide.addText(`${i + 1}.${item}`, {
      x: 0.4, y: yPos, w: 6.7, h: 0.7,
      fontSize: 18,
      fontFace: "Arial",
      color: COLORS.BLACK,
      align: "left",
      valign: "middle",
      lineSpacing: 22
    });
    yPos += 0.75;
  });

  // Accent no fundo em itálico
  if (config.accent) {
    slide.addText(config.accent, {
      x: 0.5, y: 7.8, w: 6.5, h: 0.5,
      fontSize: 20,
      fontFace: "Georgia",
      color: COLORS.RED,
      align: "center",
      italic: true
    });
  }

  addLogo(slide);
  return slide;
}

/**
 * Slide 5 - Suporte e acompanhamento
 * Título preto bold, items com traço, accent vermelho itálico
 *
 * config: {
 *   title: string ("Acompanhamento e suporte individual e próximo"),
 *   items: string[] (lista de benefícios de suporte),
 *   accent: string ("Foco na implementação.")
 * }
 */
function createSupport(pptx, config) {
  const slide = pptx.addSlide();
  slide.background = { color: COLORS.WHITE };

  let yPos = 1.5;

  // Título em PRETO bold
  if (config.title) {
    slide.addText(config.title, {
      x: 0.5, y: yPos, w: 6.5, h: 1.0,
      fontSize: 28,
      fontFace: "Arial Black",
      color: COLORS.BLACK,
      align: "center",
      bold: true,
      lineSpacing: 34
    });
    yPos += 1.4;
  }

  // Items com traço
  const items = config.items || [];
  items.forEach((item) => {
    slide.addText(`–${item}`, {
      x: 0.5, y: yPos, w: 6.5, h: 0.5,
      fontSize: 20,
      fontFace: "Arial",
      color: COLORS.BLACK,
      align: "left",
      valign: "middle"
    });
    yPos += 0.55;
  });

  // Accent em vermelho itálico (Georgia -> Caveat no Canva)
  if (config.accent) {
    slide.addText(config.accent, {
      x: 0.5, y: 6.8, w: 6.5, h: 0.6,
      fontSize: 24,
      fontFace: "Georgia",
      color: COLORS.RED,
      align: "center",
      italic: true
    });
  }

  // Ícone de mão apontando (canto inferior direito)
  slide.addText("☝", {
    x: 5.8, y: 7.5, w: 1.2, h: 1.0,
    fontSize: 40,
    align: "center"
  });

  addLogo(slide);
  return slide;
}

/**
 * Slide 6 - Resultado + Transformação
 * Header "Não adies mais a tua vida!" em vermelho, narrativa, CTA
 *
 * config: {
 *   header: string ("Não adies mais a tua vida!"),
 *   opening: string ("A Catarina estava como tu."),
 *   context: string ("Via PTs a crescer no online e pensava: porquê não eu?"),
 *   result: string ("Em 16 dias converteu 4 novos clientes e faturou mais de 500€."),
 *   keyPhrase: string ("A diferença?"),
 *   keyLine: string ("Deixou de tentar fazer tudo sozinha."),
 *   cta: string ("Manda-me mensagem \"ONLINE\""),
 *   ctaSub: string ("para saberes mais sobre como começar")
 * }
 */
function createTransformation(pptx, config) {
  const slide = pptx.addSlide();
  slide.background = { color: COLORS.WHITE };

  let yPos = 1.0;

  // Header em vermelho
  if (config.header) {
    slide.addText(config.header, {
      x: 0.5, y: yPos, w: 6.5, h: 0.6,
      fontSize: 26,
      fontFace: "Arial Black",
      color: COLORS.RED,
      align: "center",
      bold: true
    });
    yPos += 0.9;
  }

  // Opening
  if (config.opening) {
    slide.addText(config.opening, {
      x: 0.5, y: yPos, w: 6.5, h: 0.5,
      fontSize: 20,
      fontFace: "Arial",
      color: COLORS.BLACK,
      align: "center"
    });
    yPos += 0.6;
  }

  // Contexto
  if (config.context) {
    slide.addText(config.context, {
      x: 0.5, y: yPos, w: 6.5, h: 0.8,
      fontSize: 20,
      fontFace: "Arial",
      color: COLORS.BLACK,
      align: "center",
      lineSpacing: 24
    });
    yPos += 0.9;
  }

  // Resultado em destaque
  if (config.result) {
    slide.addText(config.result, {
      x: 0.5, y: yPos, w: 6.5, h: 0.8,
      fontSize: 20,
      fontFace: "Arial Black",
      color: COLORS.BLACK,
      align: "center",
      bold: true,
      lineSpacing: 24
    });
    yPos += 1.0;
  }

  // Key phrase + key line
  if (config.keyPhrase) {
    slide.addText(config.keyPhrase, {
      x: 0.5, y: yPos, w: 6.5, h: 0.4,
      fontSize: 20,
      fontFace: "Arial",
      color: COLORS.BLACK,
      align: "center"
    });
    yPos += 0.4;
  }
  if (config.keyLine) {
    slide.addText(config.keyLine, {
      x: 0.5, y: yPos, w: 6.5, h: 0.4,
      fontSize: 20,
      fontFace: "Arial",
      color: COLORS.BLACK,
      align: "center"
    });
    yPos += 0.7;
  }

  // CTA em vermelho itálico
  if (config.cta) {
    slide.addText(config.cta, {
      x: 0.5, y: 7.0, w: 6.5, h: 0.5,
      fontSize: 20,
      fontFace: "Georgia",
      color: COLORS.RED,
      align: "center",
      italic: true
    });
  }
  if (config.ctaSub) {
    slide.addText(config.ctaSub, {
      x: 0.5, y: 7.5, w: 6.5, h: 0.4,
      fontSize: 18,
      fontFace: "Georgia",
      color: COLORS.RED,
      align: "center",
      italic: true
    });
  }

  addLogo(slide);
  return slide;
}

/**
 * Slide 7 - Urgência emocional + CTA final
 *
 * config: {
 *   title: string ("É tempo de dizeres BASTA!" ou "Quantos mais meses..."),
 *   body: string (texto principal),
 *   emotionalHit: string (frase de impacto emocional),
 *   feelings: string (descrição do estado emocional),
 *   closing: string (fecho antes do CTA),
 *   cta: string ("Manda-me mensagem \"ONLINE\" agora.")
 * }
 */
function createUrgency(pptx, config) {
  const slide = pptx.addSlide();
  slide.background = { color: COLORS.WHITE };

  let yPos = 1.2;

  // Título forte em vermelho
  if (config.title) {
    slide.addText(config.title, {
      x: 0.5, y: yPos, w: 6.5, h: 0.8,
      fontSize: 28,
      fontFace: "Arial Black",
      color: COLORS.RED,
      align: "center",
      bold: true,
      lineSpacing: 34
    });
    yPos += 1.2;
  }

  // Body
  if (config.body) {
    slide.addText(config.body, {
      x: 0.5, y: yPos, w: 6.5, h: 0.8,
      fontSize: 20,
      fontFace: "Arial",
      color: COLORS.BLACK,
      align: "center",
      lineSpacing: 24
    });
    yPos += 1.0;
  }

  // Emotional hit
  if (config.emotionalHit) {
    slide.addText(config.emotionalHit, {
      x: 0.5, y: yPos, w: 6.5, h: 0.5,
      fontSize: 20,
      fontFace: "Arial",
      color: COLORS.BLACK,
      align: "center"
    });
    yPos += 0.7;
  }

  // Feelings
  if (config.feelings) {
    slide.addText(config.feelings, {
      x: 0.5, y: yPos, w: 6.5, h: 0.6,
      fontSize: 20,
      fontFace: "Arial",
      color: COLORS.BLACK,
      align: "center",
      lineSpacing: 24
    });
    yPos += 0.8;
  }

  // Closing
  if (config.closing) {
    slide.addText(config.closing, {
      x: 0.5, y: yPos, w: 6.5, h: 0.4,
      fontSize: 20,
      fontFace: "Arial",
      color: COLORS.BLACK,
      align: "center"
    });
    yPos += 0.6;
  }

  // CTA final em vermelho itálico
  if (config.cta) {
    slide.addText(config.cta, {
      x: 0.5, y: 7.6, w: 6.5, h: 0.5,
      fontSize: 22,
      fontFace: "Georgia",
      color: COLORS.RED,
      align: "center",
      italic: true
    });
  }

  addLogo(slide);
  return slide;
}

// ============ CRIAR APRESENTAÇÃO ============

async function createSocialProof() {
  const pptx = new pptxgen();

  // Configurar layout Instagram vertical (4:5)
  pptx.defineLayout({ name: "INSTAGRAM_VERTICAL", width: LAYOUT.width, height: LAYOUT.height });
  pptx.layout = "INSTAGRAM_VERTICAL";

  // ========================================
  // EDITAR CONTEÚDO AQUI
  // O skill preenche esta secção dinamicamente
  // ========================================

  // Slide 1 - Capa com resultado (fundo escuro + screenshot IG)
  createCoverResult(pptx, {
    // profileImage: "/caminho/para/screenshot_ig.png",
    hookLine: "Nos primeiros 16 dias de Mentoria a Catarina teve estes resultados",
    hookHighlight: "16 dias de Mentoria",
    metrics: [
      "4 Novos Clientes",
      "565€ Faturados"
    ],
    cta: "Vê os próximos slides..."
  });

  // Slide 2 - Dores / Identificação
  createPainPoints(pptx, {
    context: "Se és PT com experiência no presencial e estás a tentar crescer no online,",
    contextSuffix: "provavelmente também sentes isto:",
    pains: [
      "Sabes que és bom no que fazes, mas as pessoas nem percebem o que fazes, não entendem o teu serviço no online",
      "Vês PTs com menos experiência a crescer no online e perguntas: porquê não eu?",
      "Tens medo de aparecer e de criar uma \"personagem\" que não és tu?",
      "Tecnologia, Instagram, métricas... parece outro mundo e ninguém te ensina?"
    ]
  });

  // Slide 3 - Objeções destruídas
  createObjections(pptx, {
    bridge: "Eu sei que é frustrante ver outros PTs a crescer e saber que tu tens esse potencial...",
    bridgeSuffix: "mas continuas estagnado porque:",
    objections: [
      { objection: "Ainda não sabes comunicar no online" },
      { objection: "Ainda não sabes vender no online" },
      { objection: "Ainda não tens estrutura nem método e trabalhas no improviso" },
      { objection: "Tens medo de aparecer e de parecer que estás a forçar a venda" }
    ],
    accent: "É aqui que eu entro e simplifico as coisas"
  });

  // Slide 4 - O que a mentoria inclui
  createMentorship(pptx, {
    title: ["Na Mentoria Revel para PTs", "eu trabalho contigo 1 para 1:"],
    items: [
      "Plano de ação para saberes exatamente que tarefas fazer, como fazê-las e por que ordem",
      "Estruturo a tua oferta",
      "Estruturo o teu perfil de Instagram",
      "Explico-te e dou sugestões do conteúdo que precisas de criar",
      "Organizamos o teu calendário, finanças e métricas de negócio"
    ],
    accent: "E para garantir que consegues executar..."
  });

  // Slide 5 - Suporte
  createSupport(pptx, {
    title: "Acompanhamento e suporte individual e próximo",
    items: [
      "Uma videochamada 1:1 todas as semanas",
      "Mando-te mensagem 2x p/ semana",
      "Respondo a todas as dúvidas em 24h máx",
      "Acesso à comunidade Revel",
      "Acesso ao método Revel"
    ],
    accent: "Foco na implementação."
  });

  // Slide 6 - Transformação
  createTransformation(pptx, {
    header: "Não adies mais a tua vida!",
    opening: "A Catarina estava como tu.",
    context: "Via PTs a crescer no online e pensava: porquê não eu? Tinha experiência, sabia vender no presencial, mas não tinha estrutura.",
    result: "Em 16 dias converteu 4 novos clientes e faturou mais de 500€.",
    keyPhrase: "A diferença?",
    keyLine: "Deixou de tentar fazer tudo sozinha.",
    cta: "Manda-me mensagem \"ONLINE\"",
    ctaSub: "para saberes mais sobre como começar"
  });

  // Slide 7 - Urgência
  createUrgency(pptx, {
    title: "Quantos mais meses vais ficar a ver outros PTs a crescerem enquanto tu ficas parado?",
    body: "Tu sabes que és capaz.",
    emotionalHit: "O problema não é a falta de profissionalismo ou de ética de trabalho.",
    feelings: "O teu problema é a falta de estrutura, de direção e de alguém que te mostre o caminho.",
    closing: "A Catarina decidiu não esperar mais.\nE tu?",
    cta: "Manda-me mensagem \"ONLINE\" agora."
  });

  // ========================================
  // GUARDAR FICHEIRO
  // ========================================

  const outputPath = process.env.OUTPUT_PATH || "./social_proof_output.pptx";
  await pptx.writeFile({ fileName: outputPath });
  console.log(`Carrossel de prova social criado: ${outputPath}`);
}

// Executar
createSocialProof().catch(console.error);
