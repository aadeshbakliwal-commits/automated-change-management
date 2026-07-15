---
name: comment-app
description: Add the Design Comments review layer — a Figma-style, in-browser commenting widget (drop pins, start threads, reply, resolve) — to a Zendesk web prototype. Use when a designer wants reviewers to leave feedback on a prototype, or mentions design comments, a review/feedback layer, comment pins, or sharing a prototype for review.
---

# Design Comments (Zendesk prototypes)

A tiny, zero-dependency commenting layer for any static web prototype. Reviewers
drop pins anywhere, start threads, reply, and resolve. It runs inside a Shadow
DOM, so it never clashes with the app's styles or code.

- **Offline:** the default; comments stay in that browser's `localStorage`.
- **Shared:** available on a deployed, non-local host when both Supabase values
  are configured and the initial read succeeds. A failed connectivity check
  keeps the widget in offline local storage. The included SQL policies are for
  disposable demos only.

## Install

The install adds one self-contained file and one marked HTML block. It adds no
package, build plugin, or app-code dependency.

1. Copy `assets/comment-app.js` into the prototype's static directory:
   - Vite / CRA: `public/comment-app.js`
   - Plain static site: next to `index.html`
2. Add this block just before `</body>`. Keep the markers for removal:

```html
<!-- BEGIN Design Comments — delete this whole block to remove -->
<script>
  window.CommentApp = {
    config: {
      projectKey: 'YOUR-PROJECT-KEY',
      supabaseUrl: '',
      supabaseAnonKey: '',
      gitSha: '',
      branch: ''
    }
  };
</script>
<script src="./comment-app.js"></script>
<!-- END Design Comments -->
```

3. Set a unique `projectKey` of at most 120 characters. It namespaces data; it
   is not a password or access-control boundary.
4. Choose the script URL for the build:
   - Plain static hosting: `./comment-app.js`
   - Plain SPA with deep-link fallback: include the deployment prefix, such as
     `/prototype/comment-app.js`
   - Vite: `%BASE_URL%comment-app.js`
   - Create React App: `%PUBLIC_URL%/comment-app.js`

   Do not use `/comment-app.js` unless the demo is always hosted at the origin
   root. A leading slash breaks deployments under paths such as `/prototype/`.
5. Leave both Supabase values empty for offline mode. `gitSha` and `branch` are
   optional build-injected metadata; setting `gitSha` makes **This version**
   filtering precise.
6. Reload. The bottom toolbar has a gray square status dot; hover it to see
   **Offline**. Click the speech-bubble button, then click the prototype to place
   a pin. Comment mode intentionally intercepts the next prototype click.

`file://`, `localhost`, loopback addresses, `0.0.0.0`, and `*.local` always use
offline mode, even when credentials are present. Test shared mode from a
deployed non-local hostname.

## Uninstall / revoke (fully reversible)

The widget does not couple to app code. Remove the two install additions:

1. Delete the copied `comment-app.js`.
2. Delete the `<!-- BEGIN Design Comments -->` … `<!-- END Design Comments -->`
   block from `index.html`.

Reload and confirm the toolbar is gone. Offline data remains inert under
`dc:data:<projectKey>` in local storage; delete that key if the comments should
also be removed. Shared rows remain in the backend until deleted there. To
revoke shared access, remove/replace the demo policies and rotate the exposed
anon key as appropriate.

## Shared mode (optional)

To share comments:

1. Confirm that third-party storage is approved for the feedback being
   collected. Never put a Supabase service-role or secret key in browser code.
2. Run `assets/design-comments.schema.sql` in a disposable Supabase project.
3. Fill in both values in the existing config:

```js
supabaseUrl: 'https://YOUR-PROJECT.supabase.co',
supabaseAnonKey: 'YOUR-ANON-PUBLIC-KEY',
```

4. Deploy to a non-local hostname. After a successful Supabase read, the status
   dot becomes green and its hover tooltip says **Online**. If the check fails,
   it stays gray and the widget continues in offline local storage. Shared mode
   polls for updates every 15 seconds and falls back offline if a later read
   fails.

The included RLS policies intentionally let any anonymous client with the
project URL and anon key read, create, edit, resolve, and delete every comment
row. `projectKey` only filters rows; it does not authorize access. Use this
configuration only for disposable, non-sensitive, access-controlled demos.
Public or durable use requires authenticated users and restrictive policies.

Storing free-text comments and author names in Supabase may require vendor and
security approval. The shipped code supports only `localStorage` and Supabase;
there is no generic backend URL setting. Using an approved internal service
requires editing `comment-app.js` to add a store that implements the existing
async methods (`getThreads`, `createThread`, `addComment`, `setResolved`,
`remove`, `renameAuthor`, `dump`, and `load`), then selecting it in `init`.

## Smoke checklist

Run browser/end-to-end checks only when that phase is in scope:

- [ ] Load with empty Supabase values; confirm a gray dot with an **Offline**
  tooltip and no console error.
- [ ] Place a pin, enter a name and comment, reply, resolve, reopen, and reload;
  confirm the thread and its exact pin position persist.
- [ ] Remove or rename the pinned DOM element; confirm the pin remains at its
  saved drop point on the captured view, then returns to element tracking if the
  target becomes resolvable again.
- [ ] Open the comments panel, export JSON, delete the thread, import the JSON,
  and confirm the thread returns with fresh IDs and intact thread/reply
  relationships.
- [ ] Navigate between prototype routes/views; confirm pins appear only on their
  captured view and remain anchored after scrolling or layout changes.
- [ ] For shared mode, deploy with both browser-safe values; confirm a green dot
  with an **Online** tooltip and verify a second browser sees a new thread after
  refresh or the 15-second poll.
- [ ] Remove the marked block and copied file; reload and confirm the widget is
  gone and the prototype still works.

## Notes

- Single self-contained file (vanilla JS, Shadow DOM). No build step, no dependencies.
- Pin placement is coordinate-durable: the live DOM anchor follows layout
  changes when it can be resolved, while the saved page/viewport coordinates
  provide a Figma-style fallback on the captured route and view.
- Storage validation preserves legacy and v2 anchor metadata, including stable
  selectors, context, Shadow DOM flags, and page/viewport coordinates.
- Limits are 120 characters for `projectKey`, 80 for author names, 5,000 for a
  comment, and 2 MB per import file. The SQL mirrors the text limits.
- Imports validate stored records and assign fresh thread/comment UUIDs for the
  destination project while preserving reply relationships; they never merge
  on caller-supplied IDs.
- To update an existing install, replace the project's `comment-app.js` with the
  newer `assets/comment-app.js` from this skill.
