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
  page title uses `text-step-6` / `sm:text-step-7`; section titles `text-step-5`; body `step-1` /
  `step-2`.
- **Grid:** the page fills the `SidebarInset` with no max width, like the other screens. At `xl`,
  a 15 rem index column plus a fluid document column. Below `xl`, the index wraps into a compact
  list above the sections.
- **Rhythm:** four numbered sections separated by hairlines and `py-8`. Each section is a different
  layout family: asymmetric pair (appearance), index list (tracking), definition rows (keys),
  schedule band plus provider index (libraries). Content hangs from the same 40 px indent as the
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

The index is the one navigational motion: a 2 px ink line slides down the desktop rail to the
active section, the mobile active item draws a short underline, and the section numeral turns
signal green. Clicking a chapter locks the index to its destination, so the line makes one move
instead of stopping at every section the page passes. The scroll spy is ignored until `scrollend`
(with a timeout fallback), then it resumes for manual scrolling. Under `prefers-reduced-motion`,
the scroll is instant and the marker jumps.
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
- Onboarding and welcome keep the existing selects and tracking list.
- No backend, route or database changes. No new runtime dependencies.
- The sidebar foreground token was darkened and the group-label opacity removed to pass AA on the
  sidebar plane; the breadcrumb line height was raised to 24 px for the mobile tap target.

## QA

Checked at 1440, 1024 and 390 px, in light, dark, purple and green. The latest Playwright pass has
20 checks: four sections and four index links; the marker aligned to the active item; clicking
from 01 to 04 records only `appearance -> sync`, with no intermediate chapters; the destination
marker and numeral; manual scrolling after the release updates the index again; the mobile
underline; instant scroll under reduced motion; overflow; console errors; and axe. Earlier passes
covered theme, palette, rating, switches, key editing, the sync states and the provider dialog.
Axe reports no serious or critical violations. A separate width pass at 2560, 1920, 1440, 1024
and 390 px confirmed that the page fills the SidebarInset (2272 px at 2560), with no horizontal
overflow and the index marker still aligned. No console errors, no targets below 24 px, and all
content remains visible under reduced motion.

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
