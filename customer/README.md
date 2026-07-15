# Customer demo release

This directory defines a separate customer build for the latest V7 Support and
Change Management Admin Center flows. It does not change or publish the internal
prototype.

## Build and audit

```bash
npm run check:customer
```

The command:

1. Builds `customer/index.html` and `src/customer-main.tsx`.
2. Writes the static artifact to `dist-customer-build/`.
3. Fails if the artifact contains blocked routes, employee identifiers, internal
   URLs, the design-comment layer, external avatar requests, sensitive fixture
   strings, internal screenshots, or source maps.
4. Confirms the customer Content Security Policy is present.

To preview the audited artifact locally:

```bash
npm run preview:customer
```

To copy an audited build into the separate internal-review repository:

```bash
npm run sync:customer-review
```

## Customer-build boundaries

- Latest V7 Support flow
- Latest Change Management Admin Center overview, policy, and playbook flows
- No People, roles, or unrelated Admin Center routes
- No version showcase, snapshots, labs, or explorations
- No design-comment layer or Supabase integration
- No source maps
- No runtime connections or third-party image requests
- Fictional sample-data notice shown in the interface
- Names, external fixture links, and internal-looking operations details
  sanitized during the customer build

## Approval gate

Do not publish `dist-customer/` until Product, Legal/Privacy, and Product
Security approve the exact content, audience, research session, and hosting
method.

## Publish after approval

1. Run `npm run sync:customer-review`.
2. Create a separate approved hosting destination. Do not make this repository
   public and do not grant customers repository access.
3. Publish only the contents of the internal review repository.
4. If the host supports response headers, set `frame-ancestors 'none'` in the
   Content Security Policy header. GitHub Pages cannot set custom response
   headers.
5. Test the public URL in a signed-out browser.
6. Verify there are no external network requests or console errors.
7. Record the approved source commit and final customer URL.

