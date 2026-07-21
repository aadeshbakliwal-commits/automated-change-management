---
name: accessibility-check
description: >-
  Audits, reports, fixes, and re-tests accessibility in React code that uses
  Zendesk Garden, with WCAG 2.2 Level AA and Garden-version-specific guidance.
  Use when reviewing or implementing accessible forms, navigation, cards,
  loading, validation, status, live regions, keyboard behavior, focus, ARIA, or
  screen-reader support in code. For accessibility audits of Figma designs
  rather than application code, use the design-audit skill instead.
---

# Accessibility Check

Audit Garden-based UI code, present findings before editing, apply approved
fixes, and re-test. A code review can identify implementation issues; it cannot
by itself certify WCAG conformance.

## Workflow

```text
- [ ] Phase 0: SCOPE — identify files, Garden version, and available checks
- [ ] Phase 1: AUDIT — inspect and report findings (no edits)
- [ ] Phase 2: FIX — make approved, minimal changes
- [ ] Phase 3: RE-TEST — re-scan, run available checks, and report residuals
```

### Phase 0 — Scope

- Use user-named files or folders. Otherwise, in a git repo default to changed
  React/UI files; if there are no changes, ask for a component or scan `src/`.
- Include associated styles, tests, localization values, and wrappers that
  determine semantics or focus behavior. Exclude generated/vendor output.
- Read `package.json` and lockfiles to determine installed Garden versions and
  available scripts. Never assume an API exists without checking the installed
  version or package exports.
- For a standalone example with no project metadata, state that examples target
  stable Garden v9 and label version-dependent alternatives.
- Use this skill for Garden React code. For Figma frames, use `design-audit`; for
  another component library, follow that library's documented accessibility API.

### Phase 1 — Audit (read-only)

1. Identify relevant rows in the routing table and read only those example
   files. Follow any explicit related-pattern links needed for the same issue.
2. Inspect semantics, accessible names/descriptions, form associations, keyboard
   operation, focus order/visibility, dynamic announcements, localization,
   target size, and Garden component usage.
3. Test claims against the rendered behavior when a runnable app exists. Treat
   static regex or code review results as candidates until context confirms them.
4. Do not edit. Record `file:line`, severity, user impact, WCAG criterion and
   level, Garden version/API, and a concrete proposed fix.

Severity:
- **Critical** — blocks a task or makes an essential control/content unavailable.
- **Medium** — creates a material barrier or unreliable experience.
- **Minor** — maintainability/design-system risk with accessible behavior intact.

Report and then stop unless the user already requested both audit and fixes:

```markdown
# Accessibility Check — Report
**Scope:** <files> · **Garden:** <packages/versions> · **Checks:** <run/skipped>

| Location | Severity | Finding and impact | Standard | Proposed fix |
|---|---|---|---|---|
| `src/Foo.tsx:42` | Critical | Icon button has no name | 4.1.2 (AA) | Use translated Tooltip `isLabel` (v9.13+) or `aria-label` |

## Residual or unverified
- <runtime/manual check, unavailable dependency, or product decision>
```

### Phase 2 — Fix

- Fix only reported/approved findings and preserve behavior outside the issue.
- Prefer installed Garden components and APIs. Version-gate alternatives; do not
  add or upgrade dependencies without user approval.
- Preserve semantic HTML when changing visual components. Translate all
  user-facing and assistive text through the project's existing i18n system.
- Don't add ARIA when native semantics or a Garden prop already provides the
  required relationship. Never claim a manual assistive-technology test ran
  unless it actually ran.

### Phase 3 — Re-test

- Re-read each changed pattern and confirm its finding is resolved without
  introducing duplicate labels, invalid nesting, or focus regressions.
- Run available focused tests, lint/typecheck, and existing automated
  accessibility checks with the detected package manager. Report unavailable
  commands as **skipped**, not passed.
- Perform keyboard checks for interactive changes. For focus, live-region, and
  screen-reader behavior, provide exact manual steps and record whether they
  were run or remain required.
- Exit when accepted findings are resolved, changed code passes available
  checks, and every residual/manual/skipped check is explicit.

## WCAG 2.2 scope

- Target **Level AA** and cite the criterion level in reports.
- SC 2.4.8 Location is **AAA**. Breadcrumbs can be recommended as AAA guidance,
  but absence is not an AA failure by itself.
- SC 2.5.8 Target Size (Minimum) is **AA**: targets are at least 24 by 24 CSS
  pixels or satisfy a listed spacing/equivalent/inline/user-agent/essential
  exception.
- SC 2.5.5 Target Size (Enhanced) is **AAA**: 44 by 44 CSS pixels. Present it as
  an enhanced recommendation, not an AA requirement.
- The former Parsing criterion was removed in WCAG 2.2. Cite the criterion that
  reflects the actual impact, commonly 1.3.1 or 4.1.2.

## Pattern routing table

Use this table to match the user's NLP request to the correct pattern. Check Synonyms first for terminology matches, then validate against "When to use" and "When NOT to use" before loading the example file.

| Pattern                       | Synonyms                                                                                                                                                                                                                     | When to use                                                                                                                                                                                                                                                                                            | When NOT to use                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Example file                         |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Breadcrumbs                   | breadcrumb navigation, breadcrumb trail, hierarchical navigation, ancestor navigation, Breadcrumb component, breadcrumb                                                                                                      | Implementing or reviewing the Garden `<Breadcrumb>` component; showing user location in nested navigation; breadcrumb trails                                                                                                                                                                           | When reviewing pagination controls (see pagination-navigation.md); when conceptual guidance is needed (decide the right pattern first)                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `examples/breadcrumbs-navigation.md` |
| Cards and Tiles               | card/tile, card/tile UI, card/tile layout, card/tile collection, dashboard cards/tiles, list of cards/tiles, selectable cards/tiles, clickable cards/tiles, card/tile options, card/tile grid, Garden Tiles, Tiles component | Determining semantic structure for card/tile UI based on purpose: collections of similar items (list structure), navigable page sections (region landmarks), or interactive selections (Garden Tiles component); implementing accessible card collections, dashboard sections, tile layouts            | When the Garden Pane component (intended for resizable areas, panes, or windows) is called for                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `examples/cards-and-tiles.md`        |
| Deleted Text                  | removed text, removed data, deleted data, strikethrough                                                                                                                                                                      | Version control UI, change tracking, document revisions                                                                                                                                                                                                                                                | N/A                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `examples/deleted-text.md`           |
| Forms                         | form, input, field, label, hint, required field, validation, error summary, checkbox group, radio group, Field, Fieldset                                                                                                      | Implementing or reviewing labels, instructions, validation associations, required fields, autocomplete, and grouped controls with Garden form components                                                                                                                                               | Search/filter result announcements (see live-regions.md); choosing validation status presentation (see validation-statuses.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `examples/forms.md`                  |
| Headings                      | heading structure, heading hierarchy, h1, h2, h3, h4, h5, h6, heading levels, heading order, page structure, document outline, section headings                                                                              | Implementing or reviewing page heading structure, semantic HTML structure, document outline                                                                                                                                                                                                            | When conceptual guidance on heading hierarchy is needed (decide the right pattern first)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `examples/headings.md`               |
| Icon Button                   | icon-only button                                                                                                                                                                                                             | Actions (delete, edit, close), toggles, compact UI                                                                                                                                                                                                                                                     | Navigation (use `<Anchor>` instead); When accessible naming guidance is needed (decide the right pattern)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `examples/icon-buttons.md`           |
| Inserted Text                 | added text, added data, inserted data, underlined text                                                                                                                                                                       | Version control UI, change tracking, document revisions                                                                                                                                                                                                                                                | N/A                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `examples/inserted-text.md`          |
| Live Regions                  | aria-live, dynamic content, announcements, real-time updates, live region                                                                                                                                                    | Implementing screen reader announcements for dynamic content                                                                                                                                                                                                                                           | Interactive content (use `alertdialog` or modal with focus management instead); Rich content with buttons/headings/lists (live regions announce raw text only); State changes with ARIA attributes (use `aria-expanded`, `aria-pressed` instead); Search/filter updates (use `aria-describedby`; reserve live regions for "no results"); SPA route changes (move focus to `<h1>` instead); Critical errors requiring user action (use focus management instead); Information that cannot be missed; Content users need to review multiple times; When conceptual ARIA guidance is needed (decide the right pattern) | `examples/live-regions.md`           |
| Loading Statuses and Symbols  | loading indicators, spinner, skeleton, dots loader, inline loader, loading state, aria-busy, loading announcement                                                                                                            | Spinner, Skeleton, Dots, or Inline loaders; any loading state that needs screen reader announcement                                                                                                                                                                                                    | When conceptual guidance on loading patterns is needed (decide the right pattern first)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | `examples/loading-statuses.md`       |
| Masked Data                   | redacted text, redacted data, blacked out, hidden sensitive information                                                                                                                                                      | Sensitive data display, privacy protection                                                                                                                                                                                                                                                             | N/A                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `examples/masked-data.md`            |
| Menu Button Navigation        | menu button navigation, dropdown navigation, kebab menu with links, Menu Button with links, user menu, account menu, overflow menu navigation                                                                                | Menu Button pattern with navigation links; kebab menus containing links to pages; user/account menus with profile and settings links; compact navigation accessed via button                                                                                                                           | Form actions or commands (use standard Menu pattern instead); primary navigation (use nav with direct links); when conceptual guidance needed (decide the right pattern first)                                                                                                                                                                                                                                                                                                                                                                                                                                      | `examples/menu-navigation.md`        |
| Pagination                    | pagination controls, page navigation, cursor pagination, offset pagination, table pagination, data pages, next and previous buttons, load more, load more button                                                             | Implementing or reviewing the Garden `<OffsetPagination>` component; implementing or reviewing the Garden `<CursorPagination>` component; dividing large data sets into pages; pagination controls; "Load more" patterns; alternatives to infinite scroll                                              | When reviewing breadcrumb navigation (see breadcrumbs-navigation.md); when conceptual guidance is needed (decide the right pattern first)                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `examples/pagination-navigation.md`  |
| Tabs Navigation               | visual tabs that navigate, tabs that navigate to pages, navigation styled as tabs, tabs pattern navigation, tab-like navigation                                                                                              | Visual tabs that navigate to different pages or routes; styling navigation links to look like tabs                                                                                                                                                                                                     | Switching between content panels within a page (use Garden Tabs component instead); partitioning a large dataset within a page (see pagination-navigation.md); when conceptual guidance needed (decide the right pattern first)                                                                                                                                                                                                                                                                                                                                                                                       | `examples/tabs-navigation.md`        |
| User Statuses and Icons       | presence status, availability status, online status, offline status, away status, avatar status, status indicator, user availability, agent status, online/offline/away                                                      | Avatar component with status prop; StatusIndicator component; any UI showing user availability or presence state                                                                                                                                                                                       | When conceptual guidance on which status type to use is needed (decide the right pattern first)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `examples/user-statuses.md`          |
| Validation Statuses and Icons | validation icons, status icons, success icon, error icon, warning icon, info icon, validation states, validation messages, Field.Message, validationLabel, types, type, alert types, notification types                      | Field.Message with any validation state (success/warning/error) missing validationLabel; Notification/Alert/GlobalAlert whose status is conveyed only by color or a hidden decorative icon; Custom validation icons needing labels; Any component displaying validation or status feedback          | When conceptual guidance on WHICH validation state to use is needed (decide the right pattern first)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `examples/validation-statuses.md`    |
| Visually Hidden Text          | screen reader-only, invisible                                                                                                                                                                                                | Key/value pairs without visible labels, chat speaker identity, visual-only relationships                                                                                                                                                                                                               | N/A                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `examples/visually-hidden-text.md`   |

## Standard implementation principles that apply to all patterns

### Translations

- Use the codebase's translation system for visible labels and assistive text.
- A `lang` attribute identifies a language change; it is not a replacement for
  localization. Add it only when the content language differs from its parent
  and the rendered element supports the native attribute.

### Garden API and version gates

- Prefer the API exported by the installed major version:
  - Garden v9 forms use `Field.Label`, `Field.Hint`, and `Field.Message`, with
    controls such as `Input` imported separately.
  - Garden v9 modal and notification children use compound APIs such as
    `Modal.Header`, `Alert.Title`, and `Notification.Title`.
  - Import `useId` from `@zendeskgarden/container-utilities`.
- `Message.validationLabel` is available in Garden v8.54+. Use
  `Field.Message` where that compound mapping exists; otherwise use the
  standalone v8 `Message` export.
- `Avatar.statusLabel` is available in Garden v8.55+.
- Accessible visually-hidden `<Span hidden>` styling is available in Garden
  v8.74+.
- Menu-item navigation via `Item href` is available in Garden v9.7+.
- Tooltip `isLabel` is available in Garden v9.13+.
- For older versions, recommend an upgrade and describe a verified fallback.
  Never show a newer prop against an older package or silently add dependencies.

## Resources

When providing guidance, reference these authoritative sources:

- **Garden v9 website**: https://garden.zendesk.com
- **Garden v8 website**: https://zendeskgarden-v8.netlify.app/
- **Garden react-components repository**: https://github.com/zendeskgarden/react-components
- **Zendesk Garden React Components Storybook**: https://zendeskgarden.github.io/react-components/
- **Garden react-containers repository**: https://github.com/zendeskgarden/react-containers
- **Zendesk Garden React Containers Storybook**: https://zendeskgarden.github.io/react-containers/
