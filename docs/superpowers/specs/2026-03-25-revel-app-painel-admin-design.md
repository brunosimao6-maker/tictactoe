# Revel Business App — Design do Painel Admin

**Data:** 2026-03-25
**Estado:** Aprovado
**Contexto:** Painel de gestão para o Bruno (single-admin). Gere alunos de mentoria individual (~25-30) e turmas de grupo (~10 por turma).

---

## Decisões anteriores (referência)

- **Stack:** Next.js 16 + Supabase + Tailwind CSS 4 + Google Drive API + Framer Motion
- **Design visual:** Dark theme Linear-inspired (sidebar #0f0f11, main #161619, cards #1c1c20)
- **Cores:** Vermelho #C8323C, verde #34d399 (ativo), amarelo #fbbf24 (inativo), vermelho #ef4444 (ausente)
- **Autenticação:** Supabase Auth
- **Acesso admin:** Single-admin (Bruno), sem roles/permissões por agora

---

## Tipos de aluno

| Tipo | Descrição | Diferença no Drive |
|------|-----------|-------------------|
| Mentoria Individual | ~25-30 alunos, acompanhamento personalizado | Bruno cria e personaliza os docs na pasta do aluno |
| Mentoria em Grupo | ~10 por turma | Alunos recebem templates que preenchem sozinhos |

A app e módulos funcionam de forma igual para ambos — a diferença está no conteúdo do Drive, não na interface. O admin distingue os dois tipos para organização.

---

## Navegação admin

A sidebar do admin é separada da sidebar do aluno:

| Secção | Itens |
|--------|-------|
| Admin | Alunos · Novo Aluno |
| Ir para | Vista Aluno (muda para perspetiva de aluno) |

---

## 1. Vista principal — Lista de alunos

### Barra de stats compacta

Uma única linha no topo com métricas globais:

- **Total alunos** (número + breakdown individual/grupo)
- **Ativos (7 dias)** — alunos com pelo menos 1 login nos últimos 7 dias
- **Média logins/semana** — média de logins por aluno por semana
- **Campo de pesquisa** — filtrar por nome

### Lista agrupada

Alunos organizados por agrupamento visual com cabeçalhos de secção:

- **"Mentoria Individual (N)"** — cabeçalho de grupo
- **"Turma X — Grupo (N)"** — cabeçalho de grupo (ex: "Turma 1 — Grupo (10)")

Cada grupo é colapsável? Não — lista aberta, sem accordions. Scroll simples.

### Colunas por aluno

| Coluna | Conteúdo |
|--------|----------|
| Nome | Avatar (iniciais) + nome completo |
| Último Login | Relativo ("há 2h", "há 3d") |
| Logins/Mês | Número total no mês atual |
| Atividade | Mini-gráfico de 7 barras (últimos 7 dias) |
| Estado | Dot colorido (verde/amarelo/vermelho) |
| Drive | Ícone 📂 — link direto para a pasta do aluno no Google Drive |

### Estados automáticos

Baseados no último login — sem intervenção manual:

| Estado | Cor | Regra |
|--------|-----|-------|
| Ativo | Verde (#34d399) | Login nos últimos 3 dias |
| Inativo | Amarelo (#fbbf24) | 3-7 dias sem login |
| Ausente | Vermelho (#ef4444) | +7 dias sem login |

---

## 2. Vista de detalhe do aluno

Ao clicar num aluno na lista, a área principal mostra a ficha dele. Breadcrumb: `← Alunos / Nome do Aluno`.

### Header

- Nome do aluno
- Badge de tipo: "Individual" ou "Turma 1"
- Estado (dot colorido)
- Botão "Abrir Drive 📂" — abre a pasta do aluno no Google Drive (nova tab)

### Info básica

- Email
- Data de criação da conta
- Drive Folder ID associado

### Atividade

- **Último login** — data absoluta + relativo ("há X")
- **Total logins este mês**
- **Gráfico de atividade** — últimas 8 semanas, barras verticais (maior que o mini-gráfico da lista)
- **Módulos mais visitados** — lista ordenada por frequência (ex: "Vendas — 12x · Instagram — 8x · Processos — 3x")

### Ações

- **Editar** — modal ou inline para alterar: nome, email, tipo/turma, drive_folder_id
- **Desativar aluno** — desativa o utilizador no Supabase Auth (ban user) + flag `active: false` na tabela `profiles`. Aluno desativado aparece em cinzento na lista com badge "Desativado". Reativar faz o inverso.

---

## 3. Formulário "Novo Aluno"

Acessível via botão "+ Novo Aluno" na lista ou item da sidebar.

### Campos

| Campo | Tipo | Obrigatório | Notas |
|-------|------|-------------|-------|
| Nome | Texto | Sim | Nome completo do aluno |
| Email | Email | Sim | Usado para login (Supabase Auth) |
| Tipo | Dropdown | Sim | "Mentoria Individual" ou selecionar turma existente |
| Drive Folder ID | Texto | Sim | ID da pasta do aluno no Google Drive (colado manualmente) |

### Ao guardar

1. Cria utilizador no Supabase Auth com o email fornecido
2. Cria registo na tabela `profiles` com nome, tipo, drive_folder_id
3. Envia email de convite ao aluno para definir password
4. Redireciona para a lista de alunos

### Gestão de turmas

Para a v1, as turmas são criadas implicitamente. O dropdown de tipo mostra: "Mentoria Individual" + lista de turmas existentes (valores distintos de `profiles.group_name` onde `type = 'grupo'`) + opção "Nova turma..." que permite escrever o nome (ex: "Turma 1"). Sem CRUD de turmas separado.

---

## Tracking de atividade

### Dados recolhidos

- **Login events** — registados client-side após sign-in bem-sucedido (insert na tabela `login_events`), pois o Supabase Auth não guarda histórico de logins por defeito
- **Page views** — módulo visitado + timestamp (tabela `activity_log` no Supabase)

### Dados calculados

- Último login: último registo de login
- Logins/mês: count de logins no mês atual
- Mini-gráfico: count de page views por dia (últimos 7 dias)
- Gráfico semanal: count de page views por semana (últimas 8 semanas)
- Módulos visitados: count por módulo, ordenado desc

### Modelo de dados (tabela activity_log)

| Campo | Tipo |
|-------|------|
| id | uuid (PK) |
| user_id | uuid (FK → profiles) |
| module | text (nome do módulo visitado) |
| created_at | timestamp |

---

## Mobile

O painel admin é **desktop-only** para a v1. O Bruno acede via computador. Se no futuro precisar de acesso mobile, adapta-se — mas a gestão de alunos não é uma tarefa que faça no telemóvel.

---

## Mockups

- Abordagens admin (opção C aprovada): `.superpowers/brainstorm/78-1774461663/admin-abordagens.html`

---

## Funcionalidades futuras (fora de scope v1)

- Integração GoHighLevel — webhook para criação automática de aluno via tag "Novo Aluno" (possivelmente via n8n)
- Aulas gravadas — migrar conteúdo de aulas do GoHighLevel para a app
- Calendário — hotseats, sessões em grupo, gravações
- CRUD de turmas separado (criar/editar/arquivar turmas)
- Roles/permissões (co-mentor, assistente)
