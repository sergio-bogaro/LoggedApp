# App shell

The interface has four page families. They share the tokens in `src/index.css`; they differ only in width, title scale and rhythm.

| Family | Screens | Width | Title | Rhythm |
| --- | --- | --- | --- | --- |
| Data | home, list, logs, favorites, backlog, views, collection, import, search | available width, 16 px gutter | `PageHeader`, `step-5` | header to content 24 px; blocks 24 px; sections 32 px |
| Document | settings | available width, 16 px gutter | `step-5` | the colophon below |
| Detail | media details | 1100 px, centred | hero `step-6` | internal |
| Entry | login, register, onboarding, 404 | 448 px centred; onboarding 672 px top-aligned | `step-5` | `EntryCard` |

## App chrome

- One sticky top bar: 56 px tall, 16 px gutter and the same available width as the page shell, closed by a hairline.
- Bar controls keep the 36 px control size (44 px on coarse pointers); never shrink the bar to the height of a single control. The sidebar trigger, separator and breadcrumbs share one row.
- Breadcrumbs are UI text (`step-1`); the current crumb is `font-medium`. The user menu is an icon button aligned to the content's right edge.

## Data pages

- One `PageShell`: `PageHeader`, then a 24 px gap and a 24 px stack. Pages do not add their own `p-*`, `mt-*` or `space-y-*` at the root.
- The layout owns the 96 rem cap and the 16 px gutter. Settings repeats the cap for self-containment.
- Tabs own their rhythm: `gap-6` between the list, the toolbar and the panel. Panels do not add `mt-*`.
- A toolbar is a plain `flex flex-wrap items-end gap-3`; no special background, blur or border.
- The details page is the only data screen without a `PageHeader`; its hero title is `step-6` and its reading column is 1100 px, centred.

## Surfaces

- Posters are the one artwork surface: `rounded-control`, `shadow-xs` at rest, `shadow-md` on hover, `font-medium` titles. `GridItem`, `LogCard` and the backlog/favorites grids share `posterStyles.ts`; the skeleton uses the same radius and elevation.
- List rows use a hairline and a hover accent, never a shadow.
- Structural sections use hairlines and rhythm, not cards. Settings is the reference for this.
- Controls use `rounded-control`; floating planes use `rounded-lg`.

## Type and controls

- Page title: `step-5` (28 px) for data, document and entry screens; `step-6` (34 px) for a detail hero. Section heading: `SectionHeading` (`step-4` plus hairline).
- Every page header may carry a one-line description at `step-1`, capped at 70 ch. Settings keeps its own document description.
- UI text: `step-1` (14 px). Small print: `step-0` (12 px). Inputs stay at `step-2` (16 px) to avoid iOS zoom.
- Focus is one ring: 3 px at `ring-ring/50`. Buttons, fields, tabs and menu items share it.
- `font-medium` is the default emphasis. `font-semibold` is reserved for a real hierarchy (sheet title, star value), and the logo keeps its bold mark.

---

# Settings: the colophon

## Idea

The settings screen is the back matter of the logbook: the page where the paper, the voice, the
sources and the schedule are declared. It is a document with a running index, not a dashboard of
cards.

## Signature

A live type specimen in **Appearance and language**. It uses the real rating component, type marks,
status marks, Newsreader and Archivo, so changing theme, language or rating changes the specimen.
It is not a hand-drawn mockup.

Supporting system: the tracking register uses the categorical media colours as a spine, and the
summary bar shows which types are on at a glance.

## System

- **Ground / ink / signal:** the existing `index.css` tokens. No new palette. Paper `#fbfbf9`,
  ink `#14171a`, signal `#2f5d50` in the default light theme; all six themes keep their current
  values.
- **Type:** Newsreader for display, numerals and section headings; Archivo for UI and body. The
  page title uses `text-step-5` (28 px); section titles `text-step-4` (23 px); body `step-1`. The
  specimen is compact: `Aa` at 2.5 rem and its headline at `step-3`.
- **Grid:** a single column. The page shell fills the width left by the sidebar and stays aligned
  to the app's left gutter. Collapsing the sidebar gives the extra space to the content. Local
  reading and control measures still cap long text, the tracking list at 56 rem and the appearance
  pair at 64 rem, so controls stay attached to their labels on wide screens. The chapter index is
  a horizontal strip above the sections at every breakpoint.
- **Rhythm:** four numbered sections separated by hairlines and `py-6`. Each section is a different
  layout family: asymmetric pair (appearance), index list (tracking), definition rows (keys),
  schedule band plus provider index (libraries). Content hangs from the same 32 px indent as the
  section title at every breakpoint. The document closes on the libraries section and a short
  footer; import lives in the sidebar as its own route.
- **Shape:** square structural rows and rules; `rounded-lg` only for the floating specimen;
  `rounded-control` for controls.
- **Copy:** plain labels in sentence case. New strings live in `en` and `pt-BR`; no em dashes in
  the new copy. The default palette is named Papel / Paper; the other two are Roxo / Purple and
  Verde / Green. The sync button says Salvar agenda and the provider save says Salvar conexão, so
  each save has an explicit scope.

## Motion

State-driven and quiet. The page stays still at rest by decision: this is a utility screen, and
the specimen is the signature, so it responds to input instead of looping decoratively. Theme,
language and rating changes repaint the specimen immediately.

The index is the one navigational motion: the active item in the top strip draws a short underline
and the section numeral turns signal green. Clicking a chapter locks the index to its destination,
so the underline moves once instead of stopping at every section the page passes. The scroll spy
is ignored until `scrollend` (with a timeout fallback), then it resumes for manual scrolling.
Under `prefers-reduced-motion`, the scroll is instant and the underline jumps.
Switches and type rules use 150 to 250 ms opacity/transform transitions. Provider rows nudge the
chevron and tint the row on hover. There is no entrance animation on sections, no smooth-scroll
jacking and no runtime motion library. Reduced motion inherits the app-wide 0.01 ms rule.

## Scope

- Page shell, appearance, tracking, search keys, library sync presentation and footer. Import is
  no longer a settings chapter; it remains a sidebar route.
- The schedule hides the time and frequency fields until automatic sync is on. Sync all only
  appears when at least one provider is included; with none, the page shows the reason instead of
  a disabled primary.
- The provider dialog keeps its logic but gets a scoped scrim, a 32 px close target, a
  Conectar/Gerenciar title, Conexão and Biblioteca sections, a valid-save state (Salvar conexão
  disables without credentials, with the hint attached to the field) and the status mapping behind
  a native disclosure. The Suwayomi dialog keeps its internals; its category selects now have
  accessible names.
- Onboarding keeps the existing selects and tracking list. It adds a wider top-aligned card,
  labelled progress and a final library-sync step that reuses the provider dialog from
  Settings; Suwayomi uses a connection-only variant there. Provider fields carry a help
  popover with where-to-find instructions. The root route redirects to the logbook or login
  based on the session.
- No backend, route or database changes. No new runtime dependencies.
- The sidebar foreground token was darkened and the group-label opacity removed to pass AA on the
  sidebar plane; the breadcrumb line height was raised to 24 px for the mobile tap target.

## QA

Checked at 2560, 1920, 1440 and 390 px, in all six themes. The top-strip pass has 55 checks: the
title at 28 px, the four section titles at 23 px, the strip above the first section at every
width, no vertical marker, one active underline, the strip without scroll at 1440 and scrollable
at 390, content filling the available width, the specimen at 288 px, the tracking list at 896 px,
the switch 816 px from its label, the 32 px gap between controls and specimen, the index click and
destination lock, the scroll spy, no horizontal overflow, console errors, and axe. The theme pass
adds 12 checks for the class names, planes and overflow of light, dark, purple-light, purple-dark,
green-light and green-dark. The earlier behavior pass still covers reduced motion, theme and
palette, rating, switches, key editing, sync states and the provider dialog. Axe reports no
serious or critical violations on desktop and mobile. At 1440, 1920 and 2560 the page fills the
width left by the sidebar and keeps the app's left gutter. No console errors, no targets below
24 px, and all content remains visible under reduced motion.

## Files

- `src/pages/settings/index.tsx`
- `src/components/tw/settings/SettingsIndex.tsx`
- `src/components/tw/settings/SettingsSection.tsx`
- `src/components/tw/settings/AppearanceSection.tsx`
- `src/components/tw/settings/AppearancePreview.tsx`
- `src/components/tw/settings/ChoiceGroup.tsx`
- `src/components/tw/settings/TrackingSection.tsx`
- `src/components/tw/settings/trackableMedia.ts`
- `src/components/tw/settings/IntegrationKeysForm.tsx` (register variant)
- `src/components/tw/settings/LibrarySyncIntegrations.tsx` (page presentation and provider dialog)
- `src/components/ui/dialog.tsx` (scrim, close target)
- `src/components/tw/header/breadcrumbs.tsx` (24 px line box)
- `src/components/ui/sidebar.tsx` and `src/index.css` (AA sidebar foreground)
