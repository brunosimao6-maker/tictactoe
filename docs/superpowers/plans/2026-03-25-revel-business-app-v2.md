# Revel Business App v2 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Revel Business app from a Supabase-data approach to a Drive-First PWA where student modules navigate Google Drive folders, and the admin panel tracks student activity with grouped lists and analytics.

**Architecture:** Next.js 16 app with Supabase Auth + profiles/activity tables. Google Drive API (service account with domain-wide delegation or per-folder sharing) serves files for each student module. Student modules are a single reusable component (tabs + file list + iframe viewer). Admin panel uses Supabase activity_log and login_events tables for analytics.

**Tech Stack:** Next.js 16, React 19, TypeScript 5, Supabase (Auth + Postgres), Tailwind CSS 4, Google Drive API v3, Framer Motion

**Specs:**
- `docs/superpowers/specs/2026-03-25-revel-app-modulos-internos-design.md`
- `docs/superpowers/specs/2026-03-25-revel-app-painel-admin-design.md`

---

## File Structure

### New files to create

| File | Responsibility |
|------|---------------|
| `lib/google-drive.ts` | Google Drive API client — list files, get file metadata, build preview URLs |
| `lib/activity.ts` | Activity tracking — log page views, log logins, query activity data |
| `lib/modules-config.ts` | Static config mapping module slugs → Drive subfolder names → tab labels |
| `components/modules/ModulePage.tsx` | Reusable module page: tabs + file list (server component) |
| `components/modules/FileList.tsx` | File list component: rows with icon, name, badge, arrow |
| `components/modules/FileRow.tsx` | Single file row component |
| `components/modules/TabBar.tsx` | Tab bar component for subfolder navigation |
| `components/modules/DocViewer.tsx` | Iframe document viewer with breadcrumb + "Open in Drive" button (client component) |
| `components/modules/EmptyState.tsx` | "No documents in this section" message |
| `components/layout/BottomTabs.tsx` | Mobile bottom tab navigation with "Mais" popover (client component) |
| `lib/supabase/admin.ts` | Supabase admin client using service role key (for user management) |
| `components/layout/AdminSidebar.tsx` | Admin-specific sidebar navigation |
| `components/admin/StatsBar.tsx` | Compact stats bar (total, active, avg logins) |
| `components/admin/StudentList.tsx` | Grouped student list with mini activity charts |
| `components/admin/StudentRow.tsx` | Single student row (avatar, name, last login, chart, status, drive link) |
| `components/admin/MiniChart.tsx` | 7-bar mini activity chart |
| `components/admin/ActivityChart.tsx` | Larger 8-week activity chart for student detail |
| `components/admin/NewStudentForm.tsx` | Form for creating new students (client component) |
| `app/(dashboard)/aluno/modulo/[slug]/page.tsx` | Dynamic route for all modules |
| `app/(dashboard)/aluno/modulo/[slug]/doc/page.tsx` | Document viewer page (iframe) |
| `app/actions/activity.ts` | Server actions for logging activity |
| `app/actions/students.ts` | Server actions for student CRUD (admin) |
| `supabase/migrations/001_add_activity_tables.sql` | Migration: login_events + activity_log tables |
| `supabase/migrations/002_update_profiles.sql` | Migration: add type, group_name, drive_folder_id, active to profiles |

### Files to modify

| File | Changes |
|------|---------|
| `components/layout/Sidebar.tsx` | Rewrite with new 8-module navigation grouped by Funil/Operacional |
| `app/(dashboard)/layout.tsx` | Add BottomTabs for mobile, integrate activity tracking |
| `app/(dashboard)/aluno/page.tsx` | Rewrite as Dashboard v3 (greeting, priorities, quick access docs) |
| `app/(dashboard)/admin/page.tsx` | Rewrite as admin student list with stats bar |
| `app/(dashboard)/admin/alunos/[id]/page.tsx` | Rewrite as student detail with activity charts |
| `app/globals.css` | Update theme variables to match Linear-inspired palette |
| `app/layout.tsx` | Add viewport meta for PWA |
| `.env.local` | Add Google Drive API credentials |
| `package.json` | Add googleapis dependency |

### Files to remove (replaced by Drive-First approach)

| File | Reason |
|------|--------|
| `app/(dashboard)/aluno/plano-acao/page.tsx` | Replaced by Dashboard quick access + Drive |
| `app/(dashboard)/aluno/icp/page.tsx` | Replaced by module/processos route |
| `app/(dashboard)/aluno/tarefas/page.tsx` | Replaced by Dashboard priorities |
| `app/(dashboard)/aluno/resumos/page.tsx` | Replaced by Dashboard transcript access |
| `app/(dashboard)/aluno/materiais/page.tsx` | Replaced by module file lists |
| `app/(dashboard)/aluno/drive/page.tsx` | Replaced by Drive integration in every module |
| `app/(dashboard)/admin/alunos/page.tsx` | Merged into admin/page.tsx |
| `components/layout/ModuleCard.tsx` | Replaced by new module components |

---

## Phase 1: Foundation

### Task 1: Update CSS theme to Linear-inspired palette

**Files:**
- Modify: `revel-business/app/globals.css`

- [ ] **Step 1: Read current globals.css**

Read the file to understand current theme variables.

- [ ] **Step 2: Update CSS variables to Linear-inspired dark theme**

Replace the color scheme with:

```css
@theme {
  --color-bg-deepest: #0a0a0a;
  --color-bg-sidebar: #0f0f11;
  --color-bg-main: #161619;
  --color-bg-card: #1c1c20;
  --color-bg-card-hover: #222227;
  --color-border: rgba(255, 255, 255, 0.06);
  --color-border-hover: rgba(255, 255, 255, 0.10);
  --color-red: #C8323C;
  --color-red-dim: rgba(200, 50, 60, 0.4);
  --color-red-glow: rgba(200, 50, 60, 0.15);
  --color-red-bg: rgba(200, 50, 60, 0.08);
  --color-text-primary: rgba(255, 255, 255, 0.92);
  --color-text-secondary: rgba(255, 255, 255, 0.55);
  --color-text-muted: rgba(255, 255, 255, 0.30);
  --color-green: #34d399;
  --color-green-bg: rgba(52, 211, 153, 0.1);
  --color-yellow: #fbbf24;
  --color-yellow-bg: rgba(251, 191, 36, 0.1);
  --color-danger: #ef4444;
}
```

- [ ] **Step 3: Verify the app still compiles**

Run: `cd revel-business && npm run build`
Expected: Build succeeds (pages may look different but no errors)

- [ ] **Step 4: Commit**

```bash
git add revel-business/app/globals.css
git commit -m "style: update theme to Linear-inspired dark palette"
```

---

### Task 2: Database migrations — activity tracking + profile updates

**Files:**
- Create: `revel-business/supabase/migrations/001_add_activity_tables.sql`
- Create: `revel-business/supabase/migrations/002_update_profiles.sql`

- [ ] **Step 1: Create activity tables migration**

```sql
-- 001_add_activity_tables.sql

-- Login events (client-side inserts after successful auth)
CREATE TABLE IF NOT EXISTS login_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_login_events_user_id ON login_events(user_id);
CREATE INDEX idx_login_events_created_at ON login_events(created_at);

-- Activity log (page views per module)
CREATE TABLE IF NOT EXISTS activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  module text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_activity_log_user_id ON activity_log(user_id);
CREATE INDEX idx_activity_log_created_at ON activity_log(created_at);
CREATE INDEX idx_activity_log_module ON activity_log(module);

-- RLS policies
ALTER TABLE login_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- Users can insert their own events
CREATE POLICY "Users can insert own login events"
  ON login_events FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own activity"
  ON activity_log FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Admin can read all events
CREATE POLICY "Admin can read all login events"
  ON login_events FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admin can read all activity"
  ON activity_log FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );
```

- [ ] **Step 2: Create profiles update migration**

```sql
-- 002_update_profiles.sql

-- Add new columns for Drive-First approach
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS type text NOT NULL DEFAULT 'individual';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS group_name text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS drive_folder_id text;

-- Migrate existing drive_url to drive_folder_id if possible
-- (manual step — Bruno will need to update folder IDs)

-- Add check constraint for type
ALTER TABLE profiles ADD CONSTRAINT profiles_type_check
  CHECK (type IN ('individual', 'grupo'));

-- Ensure active column exists (may already exist)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
```

- [ ] **Step 3: Commit**

```bash
git add revel-business/supabase/migrations/
git commit -m "db: add activity tracking tables and update profiles for Drive-First"
```

> **Note:** These migrations need to be run manually against the Supabase project via the SQL editor or `supabase db push`. Not automated in this plan.

---

### Task 3: Install googleapis and create Google Drive client

**Files:**
- Create: `revel-business/lib/google-drive.ts`
- Modify: `revel-business/package.json` (via npm install)

- [ ] **Step 1: Install googleapis package**

Run: `cd revel-business && npm install googleapis`

- [ ] **Step 2: Create the Google Drive client library**

```typescript
// lib/google-drive.ts
import { google } from "googleapis";

// File type detection from MIME type
const MIME_MAP: Record<string, { icon: string; badge: string }> = {
  "application/vnd.google-apps.document": { icon: "📄", badge: "Doc" },
  "application/vnd.google-apps.spreadsheet": { icon: "📊", badge: "Sheet" },
  "application/vnd.google-apps.presentation": { icon: "📊", badge: "Slide" },
  "application/pdf": { icon: "📎", badge: "PDF" },
};

export type DriveFile = {
  id: string;
  name: string;
  mimeType: string;
  icon: string;
  badge: string;
  previewUrl: string;
  editUrl: string;
};

export type DriveFolder = {
  id: string;
  name: string;
};

function getAuthClient() {
  const credentials = JSON.parse(
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY || "{}"
  );
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/drive.readonly"],
  });
  return auth;
}

function getDriveClient() {
  return google.drive({ version: "v3", auth: getAuthClient() });
}

/**
 * List subfolders of a given folder (used for module tabs)
 */
export async function listSubfolders(
  folderId: string
): Promise<DriveFolder[]> {
  const drive = getDriveClient();
  const res = await drive.files.list({
    q: `'${folderId}' in parents AND mimeType = 'application/vnd.google-apps.folder' AND trashed = false`,
    fields: "files(id, name)",
    orderBy: "name",
  });
  return (res.data.files || []).map((f) => ({
    id: f.id!,
    name: f.name!,
  }));
}

/**
 * List files in a folder (not subfolders)
 */
export async function listFiles(folderId: string): Promise<DriveFile[]> {
  const drive = getDriveClient();
  const res = await drive.files.list({
    q: `'${folderId}' in parents AND mimeType != 'application/vnd.google-apps.folder' AND trashed = false`,
    fields: "files(id, name, mimeType, webViewLink)",
    orderBy: "name",
  });
  return (res.data.files || []).map((f) => {
    const mime = f.mimeType || "";
    const mapping = MIME_MAP[mime] || { icon: "📄", badge: "File" };
    return {
      id: f.id!,
      name: f.name!,
      mimeType: mime,
      icon: mapping.icon,
      badge: mapping.badge,
      previewUrl: buildPreviewUrl(f.id!, mime),
      editUrl: f.webViewLink || "",
    };
  });
}

/**
 * Get a single file's metadata
 */
export async function getFile(
  fileId: string
): Promise<DriveFile | null> {
  const drive = getDriveClient();
  try {
    const res = await drive.files.get({
      fileId,
      fields: "id, name, mimeType, webViewLink",
    });
    const f = res.data;
    const mime = f.mimeType || "";
    const mapping = MIME_MAP[mime] || { icon: "📄", badge: "File" };
    return {
      id: f.id!,
      name: f.name!,
      mimeType: mime,
      icon: mapping.icon,
      badge: mapping.badge,
      previewUrl: buildPreviewUrl(f.id!, mime),
      editUrl: f.webViewLink || "",
    };
  } catch {
    return null;
  }
}

/**
 * Find a subfolder by name within a parent folder
 */
export async function findSubfolder(
  parentId: string,
  folderName: string
): Promise<string | null> {
  const drive = getDriveClient();
  const res = await drive.files.list({
    q: `'${parentId}' in parents AND name = '${folderName}' AND mimeType = 'application/vnd.google-apps.folder' AND trashed = false`,
    fields: "files(id)",
  });
  return res.data.files?.[0]?.id || null;
}

function buildPreviewUrl(fileId: string, mimeType: string): string {
  if (mimeType === "application/vnd.google-apps.document") {
    return `https://docs.google.com/document/d/${fileId}/preview`;
  }
  if (mimeType === "application/vnd.google-apps.spreadsheet") {
    return `https://docs.google.com/spreadsheets/d/${fileId}/preview`;
  }
  if (mimeType === "application/vnd.google-apps.presentation") {
    return `https://docs.google.com/presentation/d/${fileId}/preview`;
  }
  if (mimeType === "application/pdf") {
    return `https://drive.google.com/file/d/${fileId}/preview`;
  }
  return `https://drive.google.com/file/d/${fileId}/preview`;
}
```

- [ ] **Step 3: Add env variables to .env.local**

```
GOOGLE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"...","private_key":"...","client_email":"..."}
```

> **Note:** Bruno needs to create a Google Cloud service account, enable Drive API, and share each student's root folder with the service account email.

- [ ] **Step 4: Verify build succeeds**

Run: `cd revel-business && npm run build`
Expected: Build succeeds (google-drive.ts compiles)

- [ ] **Step 5: Commit**

```bash
git add revel-business/lib/google-drive.ts revel-business/package.json revel-business/package-lock.json
git commit -m "feat: add Google Drive API client library"
```

---

### Task 4: Create modules config

**Files:**
- Create: `revel-business/lib/modules-config.ts`

- [ ] **Step 1: Create the static module configuration**

```typescript
// lib/modules-config.ts

export type ModuleTab = {
  label: string;
  folderName: string; // name of subfolder in Drive
};

export type ModuleConfig = {
  slug: string;
  name: string;
  icon: string;
  group: "funil" | "operacional";
  tabs: ModuleTab[];
};

export const MODULES: ModuleConfig[] = [
  {
    slug: "atracao",
    name: "Atração e Nutrição",
    icon: "🧲",
    group: "funil",
    tabs: [
      { label: "Lead Magnets", folderName: "Lead Magnets" },
      { label: "Prospeção", folderName: "Prospeção" },
      { label: "Qualificação", folderName: "Qualificação" },
    ],
  },
  {
    slug: "vendas",
    name: "Vendas",
    icon: "💰",
    group: "funil",
    tabs: [
      { label: "Framework", folderName: "Framework" },
      { label: "Objeções", folderName: "Objeções" },
      { label: "Sessão Comercial", folderName: "Sessão Comercial" },
    ],
  },
  {
    slug: "retencao",
    name: "Retenção",
    icon: "🔄",
    group: "funil",
    tabs: [
      { label: "Casos de Estudo", folderName: "Casos de Estudo" },
      { label: "Testemunhos", folderName: "Testemunhos" },
      { label: "NPS", folderName: "NPS" },
    ],
  },
  {
    slug: "instagram",
    name: "Instagram",
    icon: "📸",
    group: "operacional",
    tabs: [
      { label: "BIO", folderName: "BIO" },
      { label: "Conteúdo", folderName: "Conteúdo" },
      { label: "Hooks", folderName: "Hooks" },
      { label: "Posts Afixados", folderName: "Posts Afixados" },
      { label: "Estudos de Caso", folderName: "Estudos de Caso" },
    ],
  },
  {
    slug: "processos",
    name: "Processos",
    icon: "⚙️",
    group: "operacional",
    tabs: [
      { label: "ICP", folderName: "ICP" },
      { label: "Contrato", folderName: "Contrato" },
      { label: "Onboarding", folderName: "Onboarding" },
      { label: "Fichas Produto", folderName: "Fichas Produto" },
      { label: "SOPs", folderName: "SOPs" },
      { label: "UTMs", folderName: "UTMs" },
    ],
  },
  {
    slug: "exercicios",
    name: "Exercícios",
    icon: "✏️",
    group: "operacional",
    tabs: [
      { label: "Identidade", folderName: "Identidade" },
      { label: "Negócio", folderName: "Negócio" },
    ],
  },
  {
    slug: "ai",
    name: "AI",
    icon: "🤖",
    group: "operacional",
    tabs: [
      { label: "GPTs", folderName: "GPTs" },
      { label: "Prompts", folderName: "Prompts" },
    ],
  },
];

export function getModuleBySlug(slug: string): ModuleConfig | undefined {
  return MODULES.find((m) => m.slug === slug);
}

// Mapping for Drive folder structure
// Each student's Drive root contains folders named after the module's Drive mapping
export const MODULE_DRIVE_FOLDERS: Record<string, string> = {
  atracao: "1. Atração e Nutrição",
  vendas: "2. Vendas",
  retencao: "3. Retenção",
  instagram: "Instagram",
  processos: "Processos",
  exercicios: "Exercícios",
  ai: "AI",
};
```

- [ ] **Step 2: Commit**

```bash
git add revel-business/lib/modules-config.ts
git commit -m "feat: add static module configuration with Drive folder mapping"
```

---

### Task 5: Create activity tracking library + server actions

**Files:**
- Create: `revel-business/lib/activity.ts`
- Create: `revel-business/app/actions/activity.ts`

- [ ] **Step 1: Create activity library**

```typescript
// lib/activity.ts
import { createClient } from "@/lib/supabase/server";

export async function logLogin(userId: string) {
  const supabase = await createClient();
  await supabase.from("login_events").insert({ user_id: userId });
}

export async function logPageView(userId: string, module: string) {
  const supabase = await createClient();
  await supabase.from("activity_log").insert({ user_id: userId, module });
}

// Admin queries

export async function getStudentStats() {
  const supabase = await createClient();

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, type, active")
    .eq("role", "aluno");

  const total = profiles?.length || 0;
  const individual = profiles?.filter((p) => p.type === "individual").length || 0;
  const grupo = profiles?.filter((p) => p.type === "grupo").length || 0;

  // Active in last 7 days
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { data: recentLogins } = await supabase
    .from("login_events")
    .select("user_id")
    .gte("created_at", sevenDaysAgo);

  const activeUserIds = new Set(recentLogins?.map((l) => l.user_id) || []);
  const activeCount = activeUserIds.size;

  // Average logins per week (last 4 weeks)
  const fourWeeksAgo = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString();
  const { count: totalLogins } = await supabase
    .from("login_events")
    .select("*", { count: "exact", head: true })
    .gte("created_at", fourWeeksAgo);

  const avgLoginsPerWeek = total > 0 ? ((totalLogins || 0) / 4 / total).toFixed(1) : "0";

  return { total, individual, grupo, activeCount, avgLoginsPerWeek };
}

export async function getStudentActivity(userId: string) {
  const supabase = await createClient();

  // Last login
  const { data: lastLogin } = await supabase
    .from("login_events")
    .select("created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  // Logins this month
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  const { count: loginsThisMonth } = await supabase
    .from("login_events")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", startOfMonth.toISOString());

  // Daily activity last 7 days (for mini chart)
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const { data: dailyActivity } = await supabase
    .from("activity_log")
    .select("created_at")
    .eq("user_id", userId)
    .gte("created_at", sevenDaysAgo.toISOString());

  const dailyCounts = Array(7).fill(0);
  dailyActivity?.forEach((a) => {
    const daysAgo = Math.floor(
      (Date.now() - new Date(a.created_at).getTime()) / (24 * 60 * 60 * 1000)
    );
    if (daysAgo >= 0 && daysAgo < 7) {
      dailyCounts[6 - daysAgo]++;
    }
  });

  // Weekly activity last 8 weeks (for detail chart)
  const eightWeeksAgo = new Date(Date.now() - 56 * 24 * 60 * 60 * 1000);
  const { data: weeklyActivity } = await supabase
    .from("activity_log")
    .select("created_at")
    .eq("user_id", userId)
    .gte("created_at", eightWeeksAgo.toISOString());

  const weeklyCounts = Array(8).fill(0);
  weeklyActivity?.forEach((a) => {
    const weeksAgo = Math.floor(
      (Date.now() - new Date(a.created_at).getTime()) / (7 * 24 * 60 * 60 * 1000)
    );
    if (weeksAgo >= 0 && weeksAgo < 8) {
      weeklyCounts[7 - weeksAgo]++;
    }
  });

  // Top modules
  const { data: moduleActivity } = await supabase
    .from("activity_log")
    .select("module")
    .eq("user_id", userId);

  const moduleCounts: Record<string, number> = {};
  moduleActivity?.forEach((a) => {
    moduleCounts[a.module] = (moduleCounts[a.module] || 0) + 1;
  });
  const topModules = Object.entries(moduleCounts)
    .sort(([, a], [, b]) => b - a)
    .map(([module, count]) => ({ module, count }));

  return {
    lastLogin: lastLogin?.created_at || null,
    loginsThisMonth: loginsThisMonth || 0,
    dailyCounts,
    weeklyCounts,
    topModules,
  };
}

export async function getStudentLastLoginAndCounts(userIds: string[]) {
  const supabase = await createClient();

  // Batch query: last login per user
  const { data: logins } = await supabase
    .from("login_events")
    .select("user_id, created_at")
    .in("user_id", userIds)
    .order("created_at", { ascending: false });

  // Get unique last login per user
  const lastLogins: Record<string, string> = {};
  logins?.forEach((l) => {
    if (!lastLogins[l.user_id]) {
      lastLogins[l.user_id] = l.created_at;
    }
  });

  // Logins this month per user
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  const { data: monthLogins } = await supabase
    .from("login_events")
    .select("user_id")
    .in("user_id", userIds)
    .gte("created_at", startOfMonth.toISOString());

  const monthlyCounts: Record<string, number> = {};
  monthLogins?.forEach((l) => {
    monthlyCounts[l.user_id] = (monthlyCounts[l.user_id] || 0) + 1;
  });

  // Daily activity last 7 days per user (for mini charts)
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const { data: dailyActivity } = await supabase
    .from("activity_log")
    .select("user_id, created_at")
    .in("user_id", userIds)
    .gte("created_at", sevenDaysAgo.toISOString());

  const dailyCharts: Record<string, number[]> = {};
  userIds.forEach((id) => (dailyCharts[id] = Array(7).fill(0)));
  dailyActivity?.forEach((a) => {
    const daysAgo = Math.floor(
      (Date.now() - new Date(a.created_at).getTime()) / (24 * 60 * 60 * 1000)
    );
    if (daysAgo >= 0 && daysAgo < 7 && dailyCharts[a.user_id]) {
      dailyCharts[a.user_id][6 - daysAgo]++;
    }
  });

  return { lastLogins, monthlyCounts, dailyCharts };
}
```

- [ ] **Step 2: Create activity server actions**

```typescript
// app/actions/activity.ts
"use server";

import { createClient } from "@/lib/supabase/server";

export async function trackLogin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from("login_events").insert({ user_id: user.id });
}

export async function trackPageView(module: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from("activity_log").insert({
    user_id: user.id,
    module,
  });
}
```

- [ ] **Step 3: Commit**

```bash
git add revel-business/lib/activity.ts revel-business/app/actions/activity.ts
git commit -m "feat: add activity tracking library and server actions"
```

---

## Phase 2: Student Interface

### Task 6: Rewrite Sidebar with new module structure

**Files:**
- Modify: `revel-business/components/layout/Sidebar.tsx`

- [ ] **Step 1: Read current Sidebar.tsx**

Read the file to understand current structure.

- [ ] **Step 2: Rewrite Sidebar with 8-module navigation**

The sidebar should have:
- Header: Revel logo (white circle) + "REVEL" brand text in red Anton font
- Nav groups: Dashboard (no group label) | Funil (Atração, Vendas, Retenção) | Operacional (Instagram, Processos, Exercícios, AI)
- Active state: red background (#C8323C at 8% opacity) + red text + red left bar (3px)
- Footer: user avatar (initials) + name
- For admin users: show admin-specific nav instead (Alunos, Novo Aluno, link to Vista Aluno)

Use the MODULES config from `lib/modules-config.ts` to generate nav items dynamically. Dashboard is hardcoded at the top.

Active route detection via `usePathname()` — this makes Sidebar a client component.

- [ ] **Step 3: Verify sidebar renders correctly**

Run: `cd revel-business && npm run dev`
Check in browser: sidebar shows correct modules grouped by Funil/Operacional.

- [ ] **Step 4: Commit**

```bash
git add revel-business/components/layout/Sidebar.tsx
git commit -m "feat: rewrite sidebar with 8-module navigation grouped by Funil/Operacional"
```

---

### Task 7: Create reusable module components (TabBar, FileList, FileRow, EmptyState)

**Files:**
- Create: `revel-business/components/modules/TabBar.tsx`
- Create: `revel-business/components/modules/FileRow.tsx`
- Create: `revel-business/components/modules/FileList.tsx`
- Create: `revel-business/components/modules/EmptyState.tsx`

- [ ] **Step 1: Create TabBar component**

```typescript
// components/modules/TabBar.tsx
"use client";

import Link from "next/link";

type Tab = {
  label: string;
  href: string;
  active: boolean;
};

export function TabBar({ tabs }: { tabs: Tab[] }) {
  if (tabs.length === 0) return null;

  return (
    <div className="flex gap-0 border-b border-[var(--color-border)] px-7 overflow-x-auto">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={`px-4 py-2.5 text-xs whitespace-nowrap border-b-2 transition-colors ${
            tab.active
              ? "text-[var(--color-red)] border-[var(--color-red)] font-medium"
              : "text-[var(--color-text-muted)] border-transparent hover:text-[var(--color-text-secondary)]"
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Create FileRow component**

```typescript
// components/modules/FileRow.tsx
import Link from "next/link";
import type { DriveFile } from "@/lib/google-drive";

export function FileRow({
  file,
  href,
}: {
  file: DriveFile;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-3.5 py-2.5 bg-[var(--color-bg-card)] rounded-lg border border-transparent hover:bg-[var(--color-bg-card-hover)] hover:border-[var(--color-border-hover)] transition-all"
    >
      <span className="text-sm w-5 text-center">{file.icon}</span>
      <span className="text-[13px] text-[var(--color-text-primary)] flex-1">
        {file.name}
      </span>
      <span className="text-[10px] text-[var(--color-text-muted)] bg-white/[0.04] px-2 py-0.5 rounded">
        {file.badge}
      </span>
      <span className="text-[11px] text-[var(--color-text-muted)]">→</span>
    </Link>
  );
}
```

- [ ] **Step 3: Create FileList component**

```typescript
// components/modules/FileList.tsx
import type { DriveFile } from "@/lib/google-drive";
import { FileRow } from "./FileRow";
import { EmptyState } from "./EmptyState";

export function FileList({
  files,
  moduleSlug,
  tabIndex,
}: {
  files: DriveFile[];
  moduleSlug: string;
  tabIndex: number;
}) {
  if (files.length === 0) return <EmptyState />;

  return (
    <div className="flex flex-col gap-0.5 px-7 py-4">
      {files.map((file) => (
        <FileRow
          key={file.id}
          file={file}
          href={`/aluno/modulo/${moduleSlug}/doc?fileId=${file.id}&tab=${tabIndex}`}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Create EmptyState component**

```typescript
// components/modules/EmptyState.tsx
export function EmptyState() {
  return (
    <div className="flex items-center justify-center py-16">
      <p className="text-sm text-[var(--color-text-muted)]">
        Sem documentos nesta secção
      </p>
    </div>
  );
}
```

- [ ] **Step 5: Verify build**

Run: `cd revel-business && npm run build`
Expected: Build succeeds.

- [ ] **Step 6: Commit**

```bash
git add revel-business/components/modules/
git commit -m "feat: add reusable module components — TabBar, FileList, FileRow, EmptyState"
```

---

### Task 8: Create dynamic module page

**Files:**
- Create: `revel-business/app/(dashboard)/aluno/modulo/[slug]/page.tsx`

- [ ] **Step 1: Create the dynamic module route**

```typescript
// app/(dashboard)/aluno/modulo/[slug]/page.tsx
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getModuleBySlug, MODULE_DRIVE_FOLDERS } from "@/lib/modules-config";
import { listSubfolders, listFiles, findSubfolder } from "@/lib/google-drive";
import { trackPageView } from "@/app/actions/activity";
import { TabBar } from "@/components/modules/TabBar";
import { FileList } from "@/components/modules/FileList";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
};

export default async function ModulePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { tab } = await searchParams;
  const moduleConfig = getModuleBySlug(slug);
  if (!moduleConfig) redirect("/aluno");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("drive_folder_id")
    .eq("id", user.id)
    .single();

  if (!profile?.drive_folder_id) {
    return (
      <div className="p-7">
        <p className="text-[var(--color-text-muted)] text-sm">
          Pasta do Drive não configurada. Contacta o Bruno.
        </p>
      </div>
    );
  }

  // Track page view
  await trackPageView(moduleConfig.name);

  // Find module folder in student's Drive
  const driveFolderName = MODULE_DRIVE_FOLDERS[slug];
  const moduleFolderId = await findSubfolder(profile.drive_folder_id, driveFolderName);

  if (!moduleFolderId) {
    return (
      <div className="p-7">
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">
          {moduleConfig.name}
        </h1>
        <p className="text-[var(--color-text-muted)] text-sm">
          Pasta "{driveFolderName}" não encontrada no teu Drive.
        </p>
      </div>
    );
  }

  // Determine active tab
  const activeTabIndex = tab ? parseInt(tab, 10) : 0;
  const activeTab = moduleConfig.tabs[activeTabIndex] || moduleConfig.tabs[0];

  // Find the subfolder for the active tab
  let filesFolderId = moduleFolderId;
  if (moduleConfig.tabs.length > 0 && activeTab) {
    const subId = await findSubfolder(moduleFolderId, activeTab.folderName);
    if (subId) filesFolderId = subId;
  }

  // List files
  const files = await listFiles(filesFolderId);

  // Build tabs
  const tabs = moduleConfig.tabs.map((t, i) => ({
    label: t.label,
    href: `/aluno/modulo/${slug}?tab=${i}`,
    active: i === activeTabIndex,
  }));

  return (
    <div>
      <div className="px-7 pt-5">
        <a
          href="/aluno"
          className="text-[11px] text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors"
        >
          ← Dashboard
        </a>
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)] mt-2.5 mb-4">
          {moduleConfig.name}
        </h1>
      </div>
      <TabBar tabs={tabs} />
      <FileList files={files} moduleSlug={slug} tabIndex={activeTabIndex} />
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add revel-business/app/(dashboard)/aluno/modulo/
git commit -m "feat: add dynamic module page with Drive-powered tabs and file list"
```

---

### Task 9: Create document viewer page

**Files:**
- Create: `revel-business/components/modules/DocViewer.tsx`
- Create: `revel-business/app/(dashboard)/aluno/modulo/[slug]/doc/page.tsx`

- [ ] **Step 1: Create DocViewer client component**

```typescript
// components/modules/DocViewer.tsx
"use client";

import { useState } from "react";

type Props = {
  previewUrl: string;
  editUrl: string;
  fileName: string;
  breadcrumb: { label: string; href: string }[];
};

export function DocViewer({ previewUrl, editUrl, fileName, breadcrumb }: Props) {
  const [loading, setLoading] = useState(true);

  return (
    <div className="flex flex-col h-full min-h-[calc(100vh-64px)]">
      {/* Header */}
      <div className="flex items-center justify-between px-7 py-4 border-b border-[var(--color-border)]">
        <div className="text-xs text-[var(--color-text-secondary)] flex items-center gap-1">
          {breadcrumb.map((item, i) => (
            <span key={i}>
              {i === 0 ? "← " : " / "}
              {i < breadcrumb.length - 1 ? (
                <a
                  href={item.href}
                  className="text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors"
                >
                  {item.label}
                </a>
              ) : (
                <span>{item.label}</span>
              )}
            </span>
          ))}
        </div>
        <a
          href={editUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] text-[var(--color-red)] bg-[var(--color-red-bg)] px-3.5 py-1.5 rounded-md border border-[var(--color-red-glow)] hover:bg-[var(--color-red-glow)] transition-colors"
        >
          Abrir no Google Docs ↗
        </a>
      </div>

      {/* Iframe */}
      <div className="flex-1 relative m-5">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--color-bg-card)] rounded-lg">
            <p className="text-sm text-[var(--color-text-muted)]">A carregar documento...</p>
          </div>
        )}
        <iframe
          src={previewUrl}
          className="w-full h-full rounded-lg border border-[var(--color-border)]"
          style={{ minHeight: "calc(100vh - 180px)" }}
          onLoad={() => setLoading(false)}
          title={fileName}
        />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create doc viewer page**

```typescript
// app/(dashboard)/aluno/modulo/[slug]/doc/page.tsx
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getModuleBySlug } from "@/lib/modules-config";
import { getFile } from "@/lib/google-drive";
import { DocViewer } from "@/components/modules/DocViewer";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ fileId?: string; tab?: string }>;
};

export default async function DocPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { fileId, tab } = await searchParams;
  const moduleConfig = getModuleBySlug(slug);
  if (!moduleConfig || !fileId) redirect("/aluno");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const file = await getFile(fileId);
  if (!file) redirect(`/aluno/modulo/${slug}`);

  const tabIndex = tab ? parseInt(tab, 10) : 0;
  const activeTab = moduleConfig.tabs[tabIndex];

  const breadcrumb = [
    { label: moduleConfig.name, href: `/aluno/modulo/${slug}?tab=${tabIndex}` },
    ...(activeTab ? [{ label: activeTab.label, href: `/aluno/modulo/${slug}?tab=${tabIndex}` }] : []),
    { label: file.name, href: "#" },
  ];

  return (
    <DocViewer
      previewUrl={file.previewUrl}
      editUrl={file.editUrl}
      fileName={file.name}
      breadcrumb={breadcrumb}
    />
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add revel-business/components/modules/DocViewer.tsx revel-business/app/(dashboard)/aluno/modulo/
git commit -m "feat: add document viewer with iframe preview and Drive fallback"
```

---

### Task 10: Rewrite Dashboard v3

**Files:**
- Modify: `revel-business/app/(dashboard)/aluno/page.tsx`

- [ ] **Step 1: Read current aluno/page.tsx**

Read the file to understand current structure.

- [ ] **Step 2: Rewrite as Dashboard v3**

The dashboard should show:
1. Greeting: "Olá, {firstName}" + "Mentoria ativa" badge with green dot
2. Quick access to 4 docs: Processo, Último Transcript, Plano de Ação, Negócio 2026
   - These are fetched from specific known files in the student's Drive
   - Each is a card that opens the doc viewer
3. Section: "Ações Prioritárias Esta Semana" (placeholder for now — extracting from Processo.gdoc is a future enhancement)

The page fetches the student's `drive_folder_id` from profiles and uses Google Drive API to find the key docs.

Quick access cards: icon + doc name + "Abrir" link. Styled as cards with the dark theme.

- [ ] **Step 3: Verify in browser**

Run: `cd revel-business && npm run dev`
Check: Dashboard shows greeting + quick access cards.

- [ ] **Step 4: Commit**

```bash
git add revel-business/app/(dashboard)/aluno/page.tsx
git commit -m "feat: rewrite student dashboard v3 with greeting and quick access docs"
```

---

### Task 11: Create mobile BottomTabs + update dashboard layout

**Files:**
- Create: `revel-business/components/layout/BottomTabs.tsx`
- Modify: `revel-business/app/(dashboard)/layout.tsx`

- [ ] **Step 1: Create BottomTabs client component**

```typescript
// components/layout/BottomTabs.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const MAIN_TABS = [
  { label: "Home", icon: "⊞", href: "/aluno" },
  { label: "Vendas", icon: "💰", href: "/aluno/modulo/vendas" },
  { label: "Instagram", icon: "📸", href: "/aluno/modulo/instagram" },
  { label: "Processos", icon: "⚙️", href: "/aluno/modulo/processos" },
];

const MORE_ITEMS = [
  { label: "Atração", icon: "🧲", href: "/aluno/modulo/atracao" },
  { label: "Retenção", icon: "🔄", href: "/aluno/modulo/retencao" },
  { label: "Exercícios", icon: "✏️", href: "/aluno/modulo/exercicios" },
  { label: "AI", icon: "🤖", href: "/aluno/modulo/ai" },
];

export function BottomTabs() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  // Hide on doc viewer pages (maximize reading area)
  if (pathname.includes("/doc")) return null;

  // Don't show for admin routes
  if (pathname.startsWith("/admin")) return null;

  const isMoreActive = MORE_ITEMS.some((item) => pathname.startsWith(item.href));

  return (
    <>
      {/* "Mais" popover — bottom sheet style */}
      {moreOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40 md:hidden"
            onClick={() => setMoreOpen(false)}
          />
          <div className="fixed bottom-16 left-0 right-0 bg-[var(--color-bg-sidebar)] border-t border-[var(--color-border)] rounded-t-xl px-4 py-3 z-50 md:hidden">
            <div className="grid grid-cols-4 gap-2">
              {MORE_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMoreOpen(false)}
                  className={`flex flex-col items-center gap-1 py-2 rounded-lg text-[10px] ${
                    pathname.startsWith(item.href)
                      ? "text-[var(--color-red)] bg-[var(--color-red-bg)]"
                      : "text-[var(--color-text-secondary)]"
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </>
      )}

      <nav className="fixed bottom-0 left-0 right-0 flex border-t border-[var(--color-border)] bg-[var(--color-bg-sidebar)] py-2 pb-3 md:hidden z-50">
        {MAIN_TABS.map((tab) => {
          const isActive =
            tab.href === "/aluno"
              ? pathname === "/aluno"
              : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex-1 flex flex-col items-center gap-0.5 text-[9px] ${
                isActive
                  ? "text-[var(--color-red)]"
                  : "text-[var(--color-text-muted)]"
              }`}
            >
              <span className="text-base">{tab.icon}</span>
              {tab.label}
            </Link>
          );
        })}
        <button
          onClick={() => setMoreOpen(!moreOpen)}
          className={`flex-1 flex flex-col items-center gap-0.5 text-[9px] ${
            isMoreActive || moreOpen
              ? "text-[var(--color-red)]"
              : "text-[var(--color-text-muted)]"
          }`}
        >
          <span className="text-base">⋯</span>
          Mais
        </button>
      </nav>
    </>
  );
}
```

- [ ] **Step 2: Update dashboard layout to include BottomTabs**

Read and modify `app/(dashboard)/layout.tsx`:
- Import and render `<BottomTabs />` after the main content
- Hide sidebar on mobile (already responsive, but verify)
- Add `pb-16 md:pb-0` to main content area to account for bottom tabs

- [ ] **Step 3: Verify in browser at mobile viewport**

Run: `cd revel-business && npm run dev`
Check at 375px width: bottom tabs visible on file list, hidden on doc viewer.

- [ ] **Step 4: Commit**

```bash
git add revel-business/components/layout/BottomTabs.tsx revel-business/app/(dashboard)/layout.tsx
git commit -m "feat: add mobile bottom tabs with hybrid visibility"
```

---

### Task 12: Remove old student module pages

**Files:**
- Delete: `revel-business/app/(dashboard)/aluno/plano-acao/page.tsx`
- Delete: `revel-business/app/(dashboard)/aluno/icp/page.tsx`
- Delete: `revel-business/app/(dashboard)/aluno/tarefas/page.tsx`
- Delete: `revel-business/app/(dashboard)/aluno/resumos/page.tsx`
- Delete: `revel-business/app/(dashboard)/aluno/materiais/page.tsx`
- Delete: `revel-business/app/(dashboard)/aluno/drive/page.tsx`
- Delete: `revel-business/components/layout/ModuleCard.tsx`

- [ ] **Step 1: Delete old files**

```bash
cd revel-business
rm -f app/\(dashboard\)/aluno/plano-acao/page.tsx
rm -f app/\(dashboard\)/aluno/icp/page.tsx
rm -f app/\(dashboard\)/aluno/tarefas/page.tsx
rm -f app/\(dashboard\)/aluno/resumos/page.tsx
rm -f app/\(dashboard\)/aluno/materiais/page.tsx
rm -f app/\(dashboard\)/aluno/drive/page.tsx
rm -f components/layout/ModuleCard.tsx
```

- [ ] **Step 2: Remove any imports of deleted files**

Search for imports of deleted components/pages and remove them.

- [ ] **Step 3: Verify build**

Run: `cd revel-business && npm run build`
Expected: Build succeeds with no broken imports.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "refactor: remove old Supabase-based student module pages (replaced by Drive-First)"
```

---

## Phase 3: Admin Interface

### Task 13: Create admin components (StatsBar, MiniChart, StudentRow, StudentList)

**Files:**
- Create: `revel-business/components/admin/StatsBar.tsx`
- Create: `revel-business/components/admin/MiniChart.tsx`
- Create: `revel-business/components/admin/StudentRow.tsx`
- Create: `revel-business/components/admin/StudentList.tsx`

- [ ] **Step 1: Create StatsBar component**

```typescript
// components/admin/StatsBar.tsx
type Stats = {
  total: number;
  individual: number;
  grupo: number;
  activeCount: number;
  avgLoginsPerWeek: string;
};

export function StatsBar({ stats, searchQuery, onSearchChange }: {
  stats: Stats;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}) {
  return (
    <div className="flex items-center gap-4 px-3.5 py-2.5 bg-[var(--color-bg-card)] rounded-lg border border-[var(--color-border)] text-[11px]">
      <div className="text-[var(--color-text-secondary)]">
        <span className="font-bold text-[var(--color-text-primary)] text-sm">{stats.total}</span> alunos
      </div>
      <div className="w-px h-4 bg-[var(--color-border)]" />
      <div className="text-[var(--color-text-secondary)]">
        <span className="font-bold text-[var(--color-green)] text-sm">{stats.activeCount}</span> ativos (7d)
      </div>
      <div className="w-px h-4 bg-[var(--color-border)]" />
      <div className="text-[var(--color-text-secondary)]">
        <span className="font-bold text-[var(--color-text-primary)] text-sm">{stats.avgLoginsPerWeek}</span> logins/sem média
      </div>
      <div className="flex-1" />
      <input
        type="text"
        placeholder="🔍 Pesquisar"
        defaultValue={searchQuery}
        className="text-[var(--color-text-muted)] bg-white/[0.03] px-2.5 py-1 rounded text-[11px] border-none outline-none placeholder:text-[var(--color-text-muted)]"
      />
    </div>
  );
}
```

- [ ] **Step 2: Create MiniChart component**

```typescript
// components/admin/MiniChart.tsx
export function MiniChart({ data }: { data: number[] }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-0.5 h-6">
      {data.map((value, i) => (
        <div
          key={i}
          className="w-1 rounded-sm bg-[var(--color-red)] opacity-60"
          style={{ height: `${(value / max) * 24}px` }}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Create StudentRow component**

```typescript
// components/admin/StudentRow.tsx
import Link from "next/link";
import { MiniChart } from "./MiniChart";

type StudentRowProps = {
  id: string;
  name: string;
  lastLogin: string | null;
  loginsThisMonth: number;
  dailyCounts: number[];
  driveFolderId: string | null;
};

function getStatus(lastLogin: string | null) {
  if (!lastLogin) return { dot: "bg-[var(--color-text-muted)]", label: "Nunca" };
  const diffDays = (Date.now() - new Date(lastLogin).getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays <= 3) return { dot: "bg-[var(--color-green)]", label: "" };
  if (diffDays <= 7) return { dot: "bg-[var(--color-yellow)]", label: "" };
  return { dot: "bg-[var(--color-danger)]", label: "" };
}

function timeAgo(dateStr: string | null): string {
  if (!dateStr) return "nunca";
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 1) return "agora";
  if (hours < 24) return `há ${hours}h`;
  const days = Math.floor(hours / 24);
  return `há ${days}d`;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function StudentRow({ id, name, lastLogin, loginsThisMonth, dailyCounts, driveFolderId }: StudentRowProps) {
  const status = getStatus(lastLogin);
  const driveUrl = driveFolderId
    ? `https://drive.google.com/drive/folders/${driveFolderId}`
    : null;

  return (
    <Link
      href={`/admin/alunos/${id}`}
      className="grid grid-cols-[1fr_90px_70px_70px_60px_36px] gap-1.5 items-center px-3 py-2 bg-[var(--color-bg-card)] rounded-md hover:bg-[var(--color-bg-card-hover)] transition-colors"
    >
      <div className="flex items-center gap-2">
        <div className="w-6.5 h-6.5 rounded-full bg-[#2a2a30] flex items-center justify-center text-[10px] text-[var(--color-text-secondary)] flex-shrink-0">
          {getInitials(name)}
        </div>
        <span className="text-xs text-[var(--color-text-primary)] truncate">{name}</span>
      </div>
      <div className="text-[11px] text-[var(--color-text-secondary)]">{timeAgo(lastLogin)}</div>
      <div className="text-[11px] text-[var(--color-text-primary)]">{loginsThisMonth}/mês</div>
      <MiniChart data={dailyCounts} />
      <div><span className={`inline-block w-1.5 h-1.5 rounded-full ${status.dot}`} /></div>
      {driveUrl ? (
        <span
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            window.open(driveUrl, "_blank");
          }}
          className="text-xs cursor-pointer hover:opacity-80"
        >
          📂
        </span>
      ) : (
        <span className="text-xs opacity-30">📂</span>
      )}
    </Link>
  );
}
```

- [ ] **Step 4: Create StudentList component**

```typescript
// components/admin/StudentList.tsx
import { StudentRow } from "./StudentRow";

type Student = {
  id: string;
  full_name: string;
  type: string;
  group_name: string | null;
  drive_folder_id: string | null;
  lastLogin: string | null;
  loginsThisMonth: number;
  dailyCounts: number[];
};

export function StudentList({ students }: { students: Student[] }) {
  // Group by type
  const individual = students.filter((s) => s.type === "individual");
  const groups: Record<string, Student[]> = {};
  students
    .filter((s) => s.type === "grupo")
    .forEach((s) => {
      const key = s.group_name || "Sem turma";
      if (!groups[key]) groups[key] = [];
      groups[key].push(s);
    });

  return (
    <div>
      {/* Table header */}
      <div className="grid grid-cols-[1fr_90px_70px_70px_60px_36px] gap-1.5 px-3 py-1.5 text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider">
        <div>Nome</div>
        <div>Último Login</div>
        <div>Logins</div>
        <div>Atividade</div>
        <div>Estado</div>
        <div>Drive</div>
      </div>

      {/* Individual group */}
      {individual.length > 0 && (
        <>
          <div className="text-[10px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wide px-3 pt-3 pb-1.5">
            Mentoria Individual ({individual.length})
          </div>
          <div className="flex flex-col gap-0.5 mb-4">
            {individual.map((s) => (
              <StudentRow
                key={s.id}
                id={s.id}
                name={s.full_name}
                lastLogin={s.lastLogin}
                loginsThisMonth={s.loginsThisMonth}
                dailyCounts={s.dailyCounts}
                driveFolderId={s.drive_folder_id}
              />
            ))}
          </div>
        </>
      )}

      {/* Group turmas */}
      {Object.entries(groups).map(([groupName, members]) => (
        <div key={groupName}>
          <div className="text-[10px] font-semibold text-[var(--color-text-muted)] uppercase tracking-wide px-3 pt-1 pb-1.5">
            {groupName} — Grupo ({members.length})
          </div>
          <div className="flex flex-col gap-0.5 mb-4">
            {members.map((s) => (
              <StudentRow
                key={s.id}
                id={s.id}
                name={s.full_name}
                lastLogin={s.lastLogin}
                loginsThisMonth={s.loginsThisMonth}
                dailyCounts={s.dailyCounts}
                driveFolderId={s.drive_folder_id}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add revel-business/components/admin/
git commit -m "feat: add admin components — StatsBar, MiniChart, StudentRow, StudentList"
```

---

### Task 14: Rewrite admin main page (student list with stats)

**Files:**
- Modify: `revel-business/app/(dashboard)/admin/page.tsx`
- Delete: `revel-business/app/(dashboard)/admin/alunos/page.tsx` (merged into admin/page.tsx)

- [ ] **Step 1: Read current admin/page.tsx**

Read the file to understand current structure.

- [ ] **Step 2: Rewrite admin page with stats bar + grouped student list**

The page fetches:
1. Student stats via `getStudentStats()`
2. All students from profiles table (role = 'aluno', active = true)
3. Activity data for all students via `getStudentLastLoginAndCounts()`

Renders: StatsBar on top + "+ Novo Aluno" button + StudentList below.

- [ ] **Step 3: Delete old alunos/page.tsx**

```bash
rm -f revel-business/app/\(dashboard\)/admin/alunos/page.tsx
```

- [ ] **Step 4: Verify in browser**

Run: `cd revel-business && npm run dev`
Login as admin, check `/admin` shows stats bar + student list.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: rewrite admin page with compact stats bar and grouped student list"
```

---

### Task 15: Create ActivityChart + rewrite student detail page

**Files:**
- Create: `revel-business/components/admin/ActivityChart.tsx`
- Modify: `revel-business/app/(dashboard)/admin/alunos/[id]/page.tsx`

- [ ] **Step 1: Create ActivityChart component**

```typescript
// components/admin/ActivityChart.tsx
export function ActivityChart({ data, label }: { data: number[]; label: string }) {
  const max = Math.max(...data, 1);
  return (
    <div>
      <div className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wide mb-2">{label}</div>
      <div className="flex items-end gap-1 h-16">
        {data.map((value, i) => (
          <div
            key={i}
            className="flex-1 rounded-sm bg-[var(--color-red)] opacity-60 transition-all"
            style={{ height: `${(value / max) * 64}px`, minHeight: value > 0 ? "2px" : "0" }}
          />
        ))}
      </div>
      <div className="flex justify-between mt-1 text-[9px] text-[var(--color-text-muted)]">
        <span>{data.length === 8 ? "8 sem atrás" : "7 dias atrás"}</span>
        <span>Hoje</span>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Read current admin/alunos/[id]/page.tsx**

Read to understand current structure.

- [ ] **Step 3: Rewrite student detail page**

The page shows:
- Header: name + type badge + status dot + "Abrir Drive 📂" button
- Info section: email, created_at, drive_folder_id
- Activity section: last login, logins this month, 8-week chart, top modules
- Actions: "Editar" button (opens modal/inline form) + "Desativar" button

Fetches activity data via `getStudentActivity(userId)`.

- [ ] **Step 4: Commit**

```bash
git add revel-business/components/admin/ActivityChart.tsx revel-business/app/(dashboard)/admin/alunos/
git commit -m "feat: add activity chart and rewrite student detail page"
```

---

### Task 16: Create NewStudentForm + server action

**Files:**
- Create: `revel-business/components/admin/NewStudentForm.tsx`
- Create: `revel-business/app/actions/students.ts`

- [ ] **Step 0: Create Supabase admin client helper**

The admin API (createUser, inviteUserByEmail, updateUserById) requires the service role key, not the user session. Create a separate admin client:

```typescript
// lib/supabase/admin.ts
import { createClient } from "@supabase/supabase-js";

export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
```

Add `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` (get from Supabase dashboard → Settings → API).

- [ ] **Step 1: Create server actions for student CRUD**

```typescript
// app/actions/students.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/aluno");
  return supabase;
}

export async function createStudent(formData: FormData) {
  await requireAdmin(); // verify caller is admin
  const adminClient = createAdminClient(); // use service role for user management

  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const type = formData.get("type") as string;
  const groupName = formData.get("groupName") as string | null;
  const driveFolderId = formData.get("driveFolderId") as string;

  // Create auth user via admin API (requires service role key)
  const { data: authUser, error: authError } = await adminClient.auth.admin.createUser({
    email,
    email_confirm: false,
    user_metadata: { full_name: name },
  });

  if (authError) {
    return { error: authError.message };
  }

  // Create profile
  const { error: profileError } = await adminClient.from("profiles").upsert({
    id: authUser.user.id,
    full_name: name,
    role: "aluno",
    type: type === "individual" ? "individual" : "grupo",
    group_name: type === "individual" ? null : groupName,
    drive_folder_id: driveFolderId,
    active: true,
  });

  if (profileError) {
    return { error: profileError.message };
  }

  // Send invite email
  await adminClient.auth.admin.inviteUserByEmail(email);

  redirect("/admin");
}

export async function updateStudent(userId: string, formData: FormData) {
  const supabase = await requireAdmin();

  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const type = formData.get("type") as string;
  const groupName = formData.get("groupName") as string | null;
  const driveFolderId = formData.get("driveFolderId") as string;

  await supabase.from("profiles").update({
    full_name: name,
    type: type === "individual" ? "individual" : "grupo",
    group_name: type === "individual" ? null : groupName,
    drive_folder_id: driveFolderId,
  }).eq("id", userId);

  redirect(`/admin/alunos/${userId}`);
}

export async function deactivateStudent(userId: string) {
  await requireAdmin();
  const adminClient = createAdminClient();

  // Ban user in Supabase Auth (requires service role)
  await adminClient.auth.admin.updateUserById(userId, { ban_duration: "876600h" }); // ~100 years

  // Set active = false
  await adminClient.from("profiles").update({ active: false }).eq("id", userId);

  redirect("/admin");
}

export async function reactivateStudent(userId: string) {
  await requireAdmin();
  const adminClient = createAdminClient();

  // Unban user (requires service role)
  await adminClient.auth.admin.updateUserById(userId, { ban_duration: "none" });

  // Set active = true
  await adminClient.from("profiles").update({ active: true }).eq("id", userId);

  redirect(`/admin/alunos/${userId}`);
}

export async function getExistingGroups() {
  const supabase = await requireAdmin();
  const { data } = await supabase
    .from("profiles")
    .select("group_name")
    .eq("type", "grupo")
    .not("group_name", "is", null);

  const uniqueGroups = [...new Set(data?.map((p) => p.group_name).filter(Boolean))];
  return uniqueGroups as string[];
}
```

- [ ] **Step 2: Create NewStudentForm client component**

```typescript
// components/admin/NewStudentForm.tsx
"use client";

import { useState } from "react";
import { createStudent } from "@/app/actions/students";

export function NewStudentForm({ existingGroups }: { existingGroups: string[] }) {
  const [type, setType] = useState("individual");
  const [isNewGroup, setIsNewGroup] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    const result = await createStudent(formData);
    if (result?.error) setError(result.error);
  }

  return (
    <form action={handleSubmit} className="max-w-lg space-y-4">
      {error && (
        <p className="text-sm text-[var(--color-danger)] bg-red-500/10 px-3 py-2 rounded">
          {error}
        </p>
      )}

      <div>
        <label className="block text-[11px] text-[var(--color-text-muted)] uppercase tracking-wide mb-1">Nome</label>
        <input
          name="name"
          required
          className="w-full bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-md px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-red)]"
        />
      </div>

      <div>
        <label className="block text-[11px] text-[var(--color-text-muted)] uppercase tracking-wide mb-1">Email</label>
        <input
          name="email"
          type="email"
          required
          className="w-full bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-md px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-red)]"
        />
      </div>

      <div>
        <label className="block text-[11px] text-[var(--color-text-muted)] uppercase tracking-wide mb-1">Tipo</label>
        <select
          name="type"
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setIsNewGroup(false);
          }}
          className="w-full bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-md px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-red)]"
        >
          <option value="individual">Mentoria Individual</option>
          {existingGroups.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
          <option value="__new__">Nova turma...</option>
        </select>

        {(type === "__new__" || isNewGroup) && (
          <input
            name="groupName"
            placeholder="Nome da turma (ex: Turma 1)"
            required
            className="w-full mt-2 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-md px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-red)]"
          />
        )}

        {type !== "individual" && type !== "__new__" && (
          <input type="hidden" name="groupName" value={type} />
        )}
      </div>

      <div>
        <label className="block text-[11px] text-[var(--color-text-muted)] uppercase tracking-wide mb-1">Drive Folder ID</label>
        <input
          name="driveFolderId"
          required
          placeholder="ID da pasta no Google Drive"
          className="w-full bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-md px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-red)]"
        />
      </div>

      <button
        type="submit"
        className="bg-[var(--color-red)] text-white px-4 py-2 rounded-md text-sm font-medium hover:opacity-90 transition-opacity"
      >
        Criar Aluno
      </button>
    </form>
  );
}
```

- [ ] **Step 3: Create new student page that renders the form**

Create a simple page at `app/(dashboard)/admin/novo-aluno/page.tsx` that imports `NewStudentForm` and passes `existingGroups`.

- [ ] **Step 4: Commit**

```bash
git add revel-business/components/admin/NewStudentForm.tsx revel-business/app/actions/students.ts revel-business/app/(dashboard)/admin/novo-aluno/
git commit -m "feat: add new student form with turma selection and student CRUD actions"
```

---

## Phase 4: Integration & Polish

### Task 17: Integrate login tracking

**Files:**
- Modify: `revel-business/app/actions/auth.ts`

- [ ] **Step 1: Read current auth.ts**

Read the file.

- [ ] **Step 2: Add login event tracking after successful login**

After the `signInWithPassword` call succeeds, call `trackLogin()` from `app/actions/activity.ts`.

- [ ] **Step 3: Commit**

```bash
git add revel-business/app/actions/auth.ts
git commit -m "feat: track login events after successful authentication"
```

---

### Task 18: Add PWA viewport meta + manifest

**Files:**
- Modify: `revel-business/app/layout.tsx`
- Create: `revel-business/public/manifest.json`

- [ ] **Step 1: Add viewport meta for PWA**

Update the root layout's metadata to include PWA-friendly viewport settings:
```typescript
export const metadata = {
  title: "Revel Business",
  description: "Plataforma de mentoria Revel Business",
  manifest: "/manifest.json",
  themeColor: "#0a0a0a",
};
```

- [ ] **Step 2: Create basic PWA manifest**

```json
{
  "name": "Revel Business",
  "short_name": "Revel",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0a0a0a",
  "theme_color": "#0a0a0a",
  "icons": []
}
```

- [ ] **Step 3: Commit**

```bash
git add revel-business/app/layout.tsx revel-business/public/manifest.json
git commit -m "feat: add PWA manifest and viewport configuration"
```

---

### Task 19: Final build verification + cleanup

**Files:**
- Various cleanup

- [ ] **Step 1: Run full build**

Run: `cd revel-business && npm run build`
Expected: Build succeeds with no errors.

- [ ] **Step 2: Fix any build errors**

Address any TypeScript errors, missing imports, or broken references.

- [ ] **Step 3: Run the app and test key flows**

Run: `cd revel-business && npm run dev`

Test flows:
1. Login → Dashboard v3 shows
2. Click sidebar module → tabs + file list appear (needs Drive configured)
3. Admin login → stats bar + student list
4. Click student → detail page with activity
5. Mobile viewport → bottom tabs visible, hidden on doc view

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "chore: final build verification and cleanup"
```

---

## Setup Notes for Bruno

Before the app works end-to-end, these manual steps are needed:

1. **Google Cloud Console:** Create a service account, enable Google Drive API, download JSON key
2. **Google Drive:** Share each student's root folder with the service account email (viewer access)
3. **Supabase:** Run migrations 001 and 002 via SQL editor
4. **Supabase:** Update existing profiles with `type`, `group_name`, and `drive_folder_id`
5. **Environment:** Add `GOOGLE_SERVICE_ACCOUNT_KEY` to `.env.local` (and Vercel/hosting env vars)
6. **Drive folder structure:** Ensure each student's folder follows the expected naming convention (e.g., "1. Atração e Nutrição", "2. Vendas", etc.)
