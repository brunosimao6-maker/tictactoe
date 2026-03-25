# Revel Business App — Design dos Módulos Internos

**Data:** 2026-03-25
**Estado:** Aprovado (design visual pendente de testes e ajustes)
**Contexto:** Continuação do brainstorming da app Revel Business. O Dashboard (v3) já estava aprovado. Esta spec cobre o design dos ecrãs internos dos módulos.

---

## Decisões anteriores (referência)

- **Abordagem:** Drive-First — Google Drive API como source of truth
- **Plataforma:** PWA (Progressive Web App)
- **Design visual:** Dark theme Linear-inspired (sidebar #0f0f11, main #161619, cards #1c1c20)
- **Cores Revel:** Vermelho #C8323C, pretos/cinzentos, branco
- **Stack:** Next.js 16 + Supabase + Tailwind CSS 4 + Google Drive API + Framer Motion
- **Dashboard v3:** Aprovado — saudação, ações prioritárias, acesso rápido a docs

---

## Estrutura de módulos (atualizada)

O Plano de Ação e Negócio foram removidos como módulos independentes e movidos para o Dashboard como acesso rápido. A app tem agora **8 módulos** (incluindo Dashboard):

### Sidebar

| Grupo | Módulos |
|-------|---------|
| — | Dashboard |
| Funil | Atração e Nutrição · Vendas · Retenção |
| Operacional | Instagram · Processos · Exercícios · AI |

### Dashboard — Acesso rápido (4 docs)

1. Processo (Google Doc — ações prioritárias extraídas)
2. Último Transcript (Meet Recordings)
3. Plano de Ação (Google Doc)
4. Negócio 2026 (Google Sheet)

### Mapeamento módulo → tabs (subpastas do Drive)

| Módulo | Tabs |
|--------|------|
| Atração e Nutrição | Lead Magnets · Prospeção · Qualificação |
| Vendas | Framework · Objeções · Sessão Comercial |
| Retenção | Casos de Estudo · Testemunhos · NPS |
| Instagram | BIO · Conteúdo · Hooks · Posts Afixados · Estudos de Caso |
| Processos | ICP · Contrato · Onboarding · Fichas Produto · SOPs · UTMs |
| Exercícios | Identidade · Negócio |
| AI | GPTs · Prompts |

---

## Design dos módulos internos

### Princípio

Todos os módulos (excepto Dashboard) seguem o mesmo layout. A app é uma camada de navegação sobre o Google Drive — não renderiza conteúdo dos docs, apenas organiza o acesso.

### Layout: Lista Compacta

Cada módulo mostra uma lista de ficheiros com uma linha por ficheiro:

- **Ícone** — tipo do ficheiro (Doc 📄, Sheet 📊, Slide 📊, PDF 📎)
- **Nome** — nome do ficheiro no Drive
- **Badge** — tipo (Doc, Sheet, Slide, PDF)
- **Seta** — indicador de que é clicável (→)

Hover: background ligeiramente mais claro + border subtil.

### Navegação por tabs

- Cada subpasta do Drive corresponde a um tab
- Tab ativo: texto vermelho (#C8323C) + underline vermelho
- Tabs inativos: texto muted
- Módulos sem subpastas (ex: se só tiver ficheiros na raiz) não mostram tab bar

### Vista de documento (ao clicar num ficheiro)

- A lista é substituída por um iframe com o Google Doc em modo preview (`/preview`)
- **Breadcrumb** atualiza: `← Vendas / Framework / Framework de Vendas`
- **Botão "Abrir no Google Docs ↗"** no canto superior direito — abre numa nova tab para edição
- O iframe é read-only (limitação do Google Docs embed)

### Estado vazio

Se uma subpasta/tab não tem ficheiros: mensagem subtil "Sem documentos nesta secção".

---

## Mobile

### Bottom tabs

5 tabs fixos: **Home · Vendas · Instagram · Processos · Mais**

- "Mais" abre menu com os restantes módulos (Atração, Retenção, Exercícios, AI)

### Comportamento híbrido

- **Na lista de ficheiros:** bottom tabs visíveis — o aluno pode saltar entre módulos
- **Na vista de documento (iframe):** bottom tabs escondem-se — maximizar área de leitura

### Tabs de subpasta em mobile

- Scrollável horizontalmente se houver muitos tabs (ex: Instagram tem 5, Processos tem 6)
- Mesmo estilo visual que desktop, adaptado ao tamanho

---

## Fluxo do utilizador

1. Aluno abre app → Dashboard (ações prioritárias + 4 docs rápidos)
2. Clica num módulo na sidebar (desktop) ou bottom tab (mobile)
3. Vê tabs com subpastas → seleciona tab
4. Vê lista de ficheiros → clica num ficheiro
5. Documento abre em iframe dentro da app
6. Se precisa editar → clica "Abrir no Google Docs ↗" (nova tab)
7. Botão voltar (breadcrumb) regressa à lista

---

## Limitações técnicas conhecidas

- **Google Docs embed via iframe:** apenas modo preview (read-only). Para edição, o aluno usa o botão de fallback
- **Mobile scroll em iframe:** pode ter comportamento estranho em alguns dispositivos — a testar
- **Google Sheets embed:** funciona mas pode ser lento em sheets grandes
- **Autenticação Drive:** requer OAuth scopes para ler ficheiros das pastas do aluno

---

## Mockups

- Dashboard v3 (aprovado): `.superpowers/brainstorm/319-1774207001/dashboard-v3.html`
- Módulos internos (aprovado): `.superpowers/brainstorm/78-1774461663/modulo-interno-design.html`

---

## Próximos passos

1. ~~Design dos módulos internos~~ (esta spec)
2. Design do painel admin
3. Plano de implementação (writing-plans skill)
