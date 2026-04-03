---
name: icp-complete
description: "Criação de ICPs Completos com os 7 frameworks para alunos da mentoria Solução Revel Business. Usa esta skill quando o Bruno disser que vai fazer um ICP completo ou pedir para expandir um ICP simples. Recebe o ICP simples do aluno e devolve no chat o ICP Completo em Markdown, pronto a colar no Google Docs."
---

# ICP Complete — Sistema de Conhecimento Profundo do Cliente Ideal

Transforma ICPs simples em documentos completos com os 7 frameworks para conhecimento profundo do cliente ideal.

## Trigger

- "Vamos fazer o ICP completo..."
- "Expande este ICP"
- "Cria o ICP completo do [nome]"
- Qualquer referência a criar/expandir ICP de aluno

## Workflow

### Passo 1: Receber Input

O Bruno partilha o **ICP simples** do aluno (documento básico com informações iniciais sobre o cliente ideal).

### Passo 2: Extrair Informação Base

Do ICP simples, identificar:
- Nome do aluno e área de atuação
- Cliente ideal (quem é)
- Dores e frustrações
- Desejos e objetivos
- Objeções típicas
- Comportamento e canais
- Linguagem do nicho

### Passo 3: Aplicar os 7 Frameworks

Consultar `references/estrutura-icp.md` e preencher:

1. **Buyer Persona Canvas** — 6 dimensões do cliente ideal
2. **Matriz de ICP** — Critérios obrigatórios, desejáveis e de exclusão
3. **Value Proposition Canvas** — Jobs, dores, ganhos, pain relievers
4. **Mapa de Empatia** — Vê, ouve, pensa/sente, diz/faz
5. **Customer Journey Map** — 5 níveis de consciência + conteúdo indicado
6. **Pain Gain Greed** — Dores, ganhos, ambições
7. **Posicionamento Polarizante** — 7 perguntas + matriz contra/a favor

### Passo 4: Entregar no Chat

Devolver o ICP completo em **Markdown formatado**, pronto a copiar e colar no Google Docs. Incluir:
- Títulos com `#` e `##`
- Tabelas onde aplicável
- Formatação bold e itálico
- Estrutura idêntica ao documento base

## Output

Texto em Markdown no chat com:
- Título "Sistema de Conhecimento Profundo do ICP — [Nome do Aluno]"
- Todos os 7 frameworks preenchidos
- Secção "Como Usar Este Sistema"
- Formatação pronta para Google Docs

## Princípios

- **Usar linguagem do nicho** — Adaptar exemplos ao contexto específico do aluno
- **Ser específico** — Evitar generalidades; cada ponto deve ser concreto
- **Manter coerência** — Os 7 frameworks devem contar a mesma história
- **Focar no cliente do aluno** — O ICP é sobre quem o aluno serve
