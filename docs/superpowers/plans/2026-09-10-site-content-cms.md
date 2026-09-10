# Site Content CMS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let administrators manage public page copy, team members and photos, schools, About milestones, and calendar-page copy while continuing to read events from Google Calendar.

**Architecture:** Add one JSONB content document for page copy, plus normalized `team_members` and `schools` tables. Protected server actions power focused admin routes; public server components read the same storage while preserving the existing public design.

**Tech Stack:** Next.js 16, React 19, TypeScript 5, PostgreSQL (`pg`), Cloudflare R2, Tailwind CSS 4, Lucide React, Node `node:test` with `tsx`.

**Spec:** `docs/superpowers/specs/2026-09-10-site-content-cms-design.md`

## Global Constraints

- Google Calendar remains the event source; only calendar-page copy is editable.
- Every write requires `requireAdmin()` and redirects with Slovak feedback.
- CMS image uploads allow JPEG, PNG, and WebP only and use the existing 10 MB R2 validation.
- Bootstrap must never overwrite existing documents, news, or gallery data.
- Update `AGENTS.md` with factual routes/data-model changes in the same session.

---

### Task 1: Add test support and type-safe defaults

**Files:**

- Modify: `package.json`, `package-lock.json`
- Create: `app/lib/siteContent.ts`
- Create: `tests/siteContent.test.ts`

**Interfaces:** Produces `SiteContent`, `ContentIcon`, `TeamMember`, `School`, `siteContentDefaults`, `normalizeSiteContent`, `isContentIcon`, and `parseOrderedIds`. Later tasks consume these exact exports.

- [ ] **Step 1: Write the failing test**

```ts
test('normalizes missing site content to public defaults', () => {
  assert.deepEqual(normalizeSiteContent(null), siteContentDefaults);
});

test('drops an unapproved icon name', () => {
  const value = normalizeSiteContent({ home: { priorities: [{ icon: 'script' }] } });
  assert.equal(isContentIcon('script'), false);
  assert.equal(value.home.priorities[0].icon, siteContentDefaults.home.priorities[0].icon);
});

test('keeps every known id once when an order payload is malformed', () => {
  assert.deepEqual(parseOrderedIds('b,b,unknown', ['a', 'b', 'c']), ['b', 'a', 'c']);
});
```
- [ ] **Step 2: Verify it fails**

Run `npm test -- tests/siteContent.test.ts`. It must fail because the test command and `siteContent` module do not exist.

- [ ] **Step 3: Implement only enough to pass**

Add `"test": "tsx --test tests/**/*.test.ts"` and `tsx` to development dependencies. Implement defaults by transcribing the current public-page data; normalize every JSONB field with type guards and `structuredClone(siteContentDefaults)`. Restrict `ContentIcon` to `trophy`, `palette`, `bus`, `megaphone`, `users`, `shield`, `award`, `calendar`, `star`, and `check`.

- [ ] **Step 4: Verify green**

Run `npm test -- tests/siteContent.test.ts`; all three tests pass.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json app/lib/siteContent.ts tests/siteContent.test.ts
git commit -m "test: add site content validation coverage"
```

### Task 2: Persist editable content, people, and schools

**Files:**

- Modify: `app/lib/contentStore.ts`, `app/lib/types.ts`
- Modify: `tests/siteContent.test.ts`

**Interfaces:** Produces `getSiteContent`, `updateSiteContent`, `listTeamMembers`, `createTeamMember`, `getTeamMemberById`, `updateTeamMember`, `deleteTeamMemberById`, `reorderTeamMembers`, and matching `School` CRUD/reorder functions.

- [ ] **Step 1: Write the failing focused test**

```ts
test('preserves a default field missing from stored content', () => {
  const content = normalizeSiteContent({ calendar: { title: 'Nový kalendár' } });
  assert.equal(content.calendar.title, 'Nový kalendár');
  assert.equal(content.calendar.emptyText, siteContentDefaults.calendar.emptyText);
});

test('orders ids without losing entries', () => {
  assert.deepEqual(parseOrderedIds('c,a', ['a', 'b', 'c']), ['c', 'a', 'b']);
});
```

- [ ] **Step 2: Verify red**

Run `npm test -- tests/siteContent.test.ts`; the test must expose a missing normalization edge before adding the store code.

- [ ] **Step 3: Implement schema and repository functions**

Create `site_content(key TEXT PRIMARY KEY, value JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`, `team_members(id TEXT PRIMARY KEY, role TEXT NOT NULL, name TEXT NOT NULL, photo_url TEXT, photo_key TEXT, sort_order INTEGER NOT NULL)`, and `schools(id TEXT PRIMARY KEY, name TEXT NOT NULL, address TEXT, sort_order INTEGER NOT NULL)` in `ensureSchema`. In the existing advisory-lock bootstrap, seed the `site-content-v1` row with `ON CONFLICT DO NOTHING`, and seed leadership/schools only when their own tables are empty. Use parameterized SQL and transactions to rewrite sort orders.

- [ ] **Step 4: Verify green**

Run `npm test && npm run lint`; both commands exit 0.

- [ ] **Step 5: Commit**

```bash
git add app/lib/contentStore.ts app/lib/types.ts tests/siteContent.test.ts
git commit -m "feat: persist editable site content"
```

### Task 3: Add secure content, team, and school actions

**Files:**

- Modify: `app/admin/actions.ts`
- Modify: `app/lib/siteContent.ts`, `tests/siteContent.test.ts`

**Interfaces:** Produces `updateSiteContentAction`, `createTeamMemberAction`, `updateTeamMemberAction`, `deleteTeamMemberAction`, `reorderTeamMembersAction`, plus corresponding school actions. Actions consume Task 2 APIs and the existing R2 helper.

- [ ] **Step 1: Write failing field-parser tests**

```ts
test('rejects a person without role and name', () => {
  assert.throws(() => parseTeamMemberFields(new FormData()), /pozíciu a meno/i);
});

test('rejects a school without a name', () => {
  assert.throws(() => parseSchoolFields(new FormData()), /názov školy/i);
});
```

- [ ] **Step 2: Verify red**

Run `npm test -- tests/siteContent.test.ts`; it fails because the parsers do not exist.

- [ ] **Step 3: Implement parsers and actions**

Export pure `parseTeamMemberFields` and `parseSchoolFields`. Every action calls `requireAdmin` before it validates. Team update preserves a photo unless an explicit remove flag or replacement file is supplied; it uploads a replacement under `team/`, commits the row, and only then calls `deleteFileFromR2` for the prior key. Site images upload under `site-content/`. Revalidate affected public routes and `/admin` plus the relevant editor route.

- [ ] **Step 4: Verify green**

Run `npm test && npm run lint`; both commands exit 0.

- [ ] **Step 5: Commit**

```bash
git add app/admin/actions.ts app/lib/siteContent.ts tests/siteContent.test.ts
git commit -m "feat: add website content admin actions"
```

### Task 4: Build the admin management UI

**Files:**

- Modify: `app/admin/page.tsx`
- Create: `app/admin/content/page.tsx`, `app/admin/team/page.tsx`, `app/admin/schools/page.tsx`
- Modify: `tests/siteContent.test.ts`

**Interfaces:** Uses the Task 2 read APIs and Task 3 actions to provide `/admin/content`, `/admin/team`, and `/admin/schools`.

- [ ] **Step 1: Write a failing route smoke test**

```ts
test('admin content routes exist', async () => {
  for (const path of ['app/admin/content/page.tsx', 'app/admin/team/page.tsx', 'app/admin/schools/page.tsx']) {
    assert.equal(await exists(path), true);
  }
});
```

- [ ] **Step 2: Verify red**

Run `npm test -- tests/siteContent.test.ts`; it fails because the route files are absent.

- [ ] **Step 3: Implement editor forms**

Create four prefilled content form sections: Homepage, About us, Members and schools, Calendar page. Give every input an ID/label and focus-visible ring. Provide editable ordered rows for home priorities, About values/timeline/structure cards with a safe icon select. Team and school routes have create forms, inline edit forms, deletion, and up/down order controls. Add three real-count dashboard cards.

- [ ] **Step 4: Verify green**

Run `npm test && npm run lint && npm run build`; all commands exit 0.

- [ ] **Step 5: Commit**

```bash
git add app/admin/page.tsx app/admin/content/page.tsx app/admin/team/page.tsx app/admin/schools/page.tsx tests/siteContent.test.ts
git commit -m "feat: add website content management UI"
```

### Task 5: Render the requested public pages from CMS data

**Files:**

- Modify: `app/page.tsx`, `app/o-nas/page.tsx`, `app/clenovia/page.tsx`, `app/kalendar/page.tsx`
- Modify: `tests/siteContent.test.ts`

**Interfaces:** Consumes `getSiteContent`, `listTeamMembers`, and `listSchools`. Retains `getAllEvents` as `/kalendar` event data source.

- [ ] **Step 1: Write a failing public-wiring test**

```ts
test('all requested public pages fetch site content', async () => {
  for (const path of ['app/page.tsx', 'app/o-nas/page.tsx', 'app/clenovia/page.tsx', 'app/kalendar/page.tsx']) {
    assert.match(await readFile(path, 'utf8'), /getSiteContent/);
  }
});
```

- [ ] **Step 2: Verify red**

Run `npm test -- tests/siteContent.test.ts`; it fails because the pages use hard-coded copy.

- [ ] **Step 3: Implement rendering**

Convert the pages to async server components. Preserve layout and map stored icons exhaustively to Lucide. Use static local images whenever CMS has no replacement URL. Render long text by splitting paragraphs on blank lines. In `/kalendar`, replace only heading/intro/empty copy and leave `getAllEvents()` otherwise untouched.

- [ ] **Step 4: Verify green**

Run `npm test && npm run lint && npm run build`; all commands exit 0. Start `npm run dev`, then inspect `/`, `/o-nas`, `/clenovia`, and `/kalendar` in a browser.

- [ ] **Step 5: Commit**

```bash
git add app/page.tsx app/o-nas/page.tsx app/clenovia/page.tsx app/kalendar/page.tsx tests/siteContent.test.ts
git commit -m "feat: render public pages from CMS content"
```

### Task 6: Update documentation and verify end to end

**Files:**

- Modify: `AGENTS.md`

**Interfaces:** Documents the completed routes, tables, R2 prefixes, and unchanged Google Calendar behavior.

- [ ] **Step 1: Update AGENTS.md**

Add `/admin/content`, `/admin/team`, and `/admin/schools`; list `site_content`, `team_members`, and `schools`; document `site-content/` and `team/` R2 prefixes; explicitly state Google Calendar remains the event source.

- [ ] **Step 2: Run final automated verification**

Run `npm test && npm run lint && npm run build`. All commands exit 0.

- [ ] **Step 3: Verify real workflows in a browser**

Sign in; change homepage copy and observe `/`; add/edit/reorder/delete a team member and a school and observe `/clenovia`; edit About text/timeline and observe `/o-nas`; edit calendar copy and observe `/kalendar`; ensure Google events still render where the configured feed returns them.

- [ ] **Step 4: Check and commit**

```bash
git diff --check
git status --short
git add AGENTS.md
git commit -m "docs: document website content CMS"
```
