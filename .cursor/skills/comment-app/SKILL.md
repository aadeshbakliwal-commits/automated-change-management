---
name: comment-app
description: Add the Design Comments review layer — a Figma-style, in-browser commenting widget (drop pins, start threads, reply, resolve) — to a Zendesk web prototype. Use when a designer wants reviewers to leave feedback on a prototype, or mentions design comments, a review/feedback layer, comment pins, or sharing a prototype for review.
---

# Design Comments (Zendesk prototypes)

A tiny, zero-dependency commenting layer for any static web prototype. Reviewers
drop pins anywhere, start threads, reply, and resolve. It runs inside a Shadow
DOM, so it never clashes with the app's styles or code.

- **Local dev (localhost):** Offline — comments stay in the reviewer's browser (localStorage).
- **Deployed demo:** Shared — only when a backend + creds are configured (see "Shared mode").

## Install (non-destructive: adds 1 file + 1 marked block, never edits app code)

1. Copy `assets/design-comments.js` into the prototype's static directory so it is
   served at the site root:
   - Vite / CRA: `public/design-comments.js`
   - Plain static site: next to `index.html`
2. Add this block to `index.html`, just before `</body>`. Keep the BEGIN/END
   markers — they make removal trivial:

```html
<!-- BEGIN Design Comments — delete this whole block to remove -->
<script>
  window.DesignComments = { config: { projectKey: 'YOUR-PROJECT-KEY' } };
  (function () {
    var s = document.createElement('script');
    s.src = '/design-comments.js?v=' + Date.now(); // cache-bust on each load
    document.body.appendChild(s);
  })();
</script>
<!-- END Design Comments -->
```

3. Set a unique `projectKey` per prototype (it namespaces the comments).
4. Run the app: an **Offline** chip appears in the bottom-center toolbar. Click the
   speech icon to drop a pin.

## Uninstall / revoke (fully reversible)

This skill modifies **no** app or source files, so removing it cannot break the
prototype. It is two deletes:

1. Delete `public/design-comments.js`.
2. Delete the `<!-- BEGIN Design Comments -->` … `<!-- END Design Comments -->`
   block from `index.html`.

Done. (Any comments saved in the browser's localStorage are inert; clear them via
devtools → Application → Local Storage if desired.)

## Shared mode (optional)

Offline is the default and needs no backend. To let everyone on a deployed demo
see the same comments, the widget needs a browser-safe backend.

- It speaks **Supabase** out of the box: run `assets/design-comments.schema.sql`
  in a Supabase project, then add `supabaseUrl` + the **anon public** key to the
  config block above.
- **Zendesk note:** storing free-text comments + author names on a third-party
  BaaS triggers a vendor/security review. For an internal Zendesk demo, prefer an
  approved internal backend (e.g. Internal Tools K8s API + DynamoDB behind Doorman
  SSO). The widget's storage layer is swappable, so it can point at an internal
  endpoint instead of Supabase.

## Notes

- Single self-contained file (vanilla JS, Shadow DOM). No build step, no dependencies.
- To update an existing install, replace the project's `design-comments.js` with the
  newer `assets/design-comments.js` from this skill.
