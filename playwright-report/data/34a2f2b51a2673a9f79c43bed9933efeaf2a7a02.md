# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tag-removal-debug.spec.ts >> debug tag removal
- Location: tests/tag-removal-debug.spec.ts:3:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('[role="combobox"]').first()
    - locator resolved to <input value="" hidden="" role="combobox" id=":r15:--input" autocomplete="off" aria-invalid="false" aria-expanded="false" aria-activedescendant="" aria-autocomplete="list" data-garden-version="9.14.2" aria-controls=":r15:--listbox" aria-labelledby=":r15:--label" data-garden-container-version="3.0.22" class="StyledInput-sc-1lkqdg-0 cpLxuz" data-garden-id="dropdowns.combobox.input" data-garden-container-id="containers.field.input"/>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div data-garden-version="9.14.2" class="StyledInputGroup-sc-yx3q7u-0 jDaPln" data-garden-id="dropdowns.combobox.input_group">…</div> intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div data-garden-version="9.14.2" class="StyledInputGroup-sc-yx3q7u-0 jDaPln" data-garden-id="dropdowns.combobox.input_group">…</div> intercepts pointer events
    - retrying click action
      - waiting 100ms
    52 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <div data-garden-version="9.14.2" class="StyledInputGroup-sc-yx3q7u-0 jDaPln" data-garden-id="dropdowns.combobox.input_group">…</div> intercepts pointer events
     - retrying click action
       - waiting 500ms
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e3]:
    - link "Skip to main content" [ref=e4] [cursor=pointer]:
      - /url: "#:rb:"
      - img [ref=e5]
      - text: Skip to main content
    - banner "Header" [ref=e7]:
      - img "Zendesk" [ref=e8]
      - button "Support" [ref=e10] [cursor=pointer]:
        - text: Support
        - img [ref=e11]
      - separator [ref=e13]
      - button "v4.0" [ref=e14] [cursor=pointer]
      - button "Search" [ref=e15] [cursor=pointer]:
        - img [ref=e16]
      - button "Help" [ref=e18] [cursor=pointer]:
        - img [ref=e19]
      - button "User Name" [ref=e21] [cursor=pointer]:
        - figure [ref=e22]:
          - img [ref=e23]
    - navigation "Main" [ref=e26]:
      - list [ref=e27]:
        - listitem [ref=e28]:
          - button "Home" [ref=e29] [cursor=pointer]:
            - img [ref=e31]
        - listitem [ref=e33]:
          - button "Views" [ref=e34] [cursor=pointer]:
            - img [ref=e36]
        - listitem [ref=e38]:
          - button "Customers" [ref=e39] [cursor=pointer]:
            - img [ref=e41]
        - listitem [ref=e43]:
          - button "Organizations" [ref=e44] [cursor=pointer]:
            - img [ref=e46]
        - listitem [ref=e48]:
          - button "Custom objects" [ref=e49] [cursor=pointer]:
            - img [ref=e51]
        - listitem [ref=e53]:
          - button "Asset management" [ref=e54] [cursor=pointer]:
            - img [ref=e56]
        - listitem [ref=e58]:
          - button "Change requests" [ref=e59]:
            - img [ref=e61]
    - main [ref=e64]:
      - generic [ref=e65]:
        - complementary [ref=e66]:
          - generic [ref=e67]:
            - generic [ref=e68]:
              - generic [ref=e69]: Change requests
              - button "Hide Change requests" [ref=e71] [cursor=pointer]:
                - img [ref=e72]
            - navigation [ref=e74]:
              - list [ref=e75]:
                - listitem [ref=e76]:
                  - generic [ref=e77] [cursor=pointer]: Assigned to me
                - listitem [ref=e78]:
                  - generic [ref=e79] [cursor=pointer]: Pending approval
                - listitem [ref=e80]:
                  - generic [ref=e81] [cursor=pointer]: Open changes
                - listitem [ref=e82]:
                  - generic [ref=e83] [cursor=pointer]: Scheduled
                - listitem [ref=e84]:
                  - generic [ref=e85] [cursor=pointer]: In progress
                - listitem [ref=e86]:
                  - generic [ref=e87] [cursor=pointer]: Completed
                - listitem [ref=e88]:
                  - generic [ref=e89] [cursor=pointer]: All changes
        - generic [ref=e90]:
          - generic [ref=e91]:
            - generic [ref=e92]:
              - heading "Change requests" [level=1] [ref=e93]
              - generic [ref=e94]: Manage and create change requests to track infrastructure changes.
              - link "Learn about change management" [ref=e95] [cursor=pointer]:
                - /url: "#"
                - text: Learn about change management
                - img [ref=e96]
            - generic [ref=e98]:
              - button "Actions" [ref=e99] [cursor=pointer]:
                - text: Actions
                - img [ref=e100]
              - button "Create request" [ref=e102] [cursor=pointer]
          - generic [ref=e103]:
            - generic [ref=e104]: Search change requests
            - generic [ref=e105]:
              - generic [ref=e106]:
                - generic:
                  - img
                - textbox "Search" [ref=e107]
              - button "Filters" [ref=e108] [cursor=pointer]:
                - img [ref=e109]
                - text: Filters
              - generic [ref=e114]:
                - button "List view" [pressed] [ref=e115] [cursor=pointer]:
                  - img [ref=e116]
                - button "Kanban view" [ref=e122] [cursor=pointer]:
                  - img [ref=e123]
                - button "Calendar view" [ref=e125] [cursor=pointer]:
                  - img [ref=e126]
          - generic [ref=e128]: 6 records
          - table [ref=e129]:
            - rowgroup [ref=e130]:
              - row "ID Subject Type Risk Scheduled Owner" [ref=e131]:
                - columnheader "ID" [ref=e132]:
                  - columnheader "ID" [ref=e133]:
                    - button "ID" [ref=e134] [cursor=pointer]:
                      - text: ID
                      - img [ref=e136]
                      - img [ref=e139]
                - columnheader "Subject" [ref=e142]:
                  - columnheader "Subject" [ref=e143]:
                    - button "Subject" [ref=e144] [cursor=pointer]:
                      - text: Subject
                      - img [ref=e146]
                      - img [ref=e149]
                - columnheader "Type" [ref=e152]:
                  - columnheader "Type" [ref=e153]:
                    - button "Type" [ref=e154] [cursor=pointer]:
                      - text: Type
                      - img [ref=e156]
                      - img [ref=e159]
                - columnheader "Risk" [ref=e162]:
                  - columnheader "Risk" [ref=e163]:
                    - button "Risk" [ref=e164] [cursor=pointer]:
                      - text: Risk
                      - img [ref=e166]
                      - img [ref=e169]
                - columnheader "Scheduled" [ref=e172]:
                  - columnheader "Scheduled" [ref=e173]:
                    - button "Scheduled" [ref=e174] [cursor=pointer]:
                      - text: Scheduled
                      - img [ref=e176]
                      - img [ref=e179]
                - columnheader "Owner" [ref=e182]:
                  - columnheader "Owner" [ref=e183]:
                    - button "Owner" [ref=e184] [cursor=pointer]:
                      - text: Owner
                      - img [ref=e186]
                      - img [ref=e189]
            - rowgroup [ref=e192]:
              - row "Review" [ref=e193]:
                - cell "Review" [ref=e194]:
                  - generic [ref=e195]: Review
              - row "CHG-1234 Auth Service Upgrade - Q2 2026 Standard Low 2026-05-15 02:00 UTC Alex Smith" [ref=e196]:
                - cell "CHG-1234" [ref=e197]
                - cell "Auth Service Upgrade - Q2 2026" [ref=e198]
                - cell "Standard" [ref=e199]
                - cell "Low" [ref=e200]:
                  - generic [ref=e202]: Low
                - cell "2026-05-15 02:00 UTC" [ref=e203]
                - cell "Alex Smith" [ref=e204]
              - row "Scheduled" [ref=e205]:
                - cell "Scheduled" [ref=e206]:
                  - generic [ref=e207]: Scheduled
              - row "CHG-1252 Minor Config Update - App Settings Normal Low 2026-05-15 14:00 UTC Alex Smith" [ref=e208]:
                - cell "CHG-1252" [ref=e209]
                - cell "Minor Config Update - App Settings" [ref=e210]
                - cell "Normal" [ref=e211]
                - cell "Low" [ref=e212]:
                  - generic [ref=e214]: Low
                - cell "2026-05-15 14:00 UTC" [ref=e215]
                - cell "Alex Smith" [ref=e216]
              - row "CHG-1257 Database Index Optimization Normal Low 2026-06-12 02:00 UTC Alex Smith" [ref=e217]:
                - cell "CHG-1257" [ref=e218]
                - cell "Database Index Optimization" [ref=e219]
                - cell "Normal" [ref=e220]
                - cell "Low" [ref=e221]:
                  - generic [ref=e223]: Low
                - cell "2026-06-12 02:00 UTC" [ref=e224]
                - cell "Alex Smith" [ref=e225]
              - row "CHG-1264 Analytics Pipeline Enhancement Standard Low 2026-07-08 07:00 UTC Alex Smith" [ref=e226]:
                - cell "CHG-1264" [ref=e227]
                - cell "Analytics Pipeline Enhancement" [ref=e228]
                - cell "Standard" [ref=e229]
                - cell "Low" [ref=e230]:
                  - generic [ref=e232]: Low
                - cell "2026-07-08 07:00 UTC" [ref=e233]
                - cell "Alex Smith" [ref=e234]
              - row "Implementation" [ref=e235]:
                - cell "Implementation" [ref=e236]:
                  - generic [ref=e237]: Implementation
              - row "CHG-1241 Security Patch - Web Application Firewall Emergency High 2026-05-14 06:00 UTC Alex Smith" [ref=e238]:
                - cell "CHG-1241" [ref=e239]
                - cell "Security Patch - Web Application Firewall" [ref=e240]
                - cell "Emergency" [ref=e241]
                - cell "High" [ref=e242]:
                  - generic [ref=e244]: High
                - cell "2026-05-14 06:00 UTC" [ref=e245]
                - cell "Alex Smith" [ref=e246]
              - row "Complete" [ref=e247]:
                - cell "Complete" [ref=e248]:
                  - generic [ref=e249]: Complete
              - row "CHG-1248 DNS Records Update - New Subdomain Normal Low 2026-05-09 01:00 UTC Alex Smith" [ref=e250]:
                - cell "CHG-1248" [ref=e251]
                - cell "DNS Records Update - New Subdomain" [ref=e252]
                - cell "Normal" [ref=e253]
                - cell "Low" [ref=e254]:
                  - generic [ref=e256]: Low
                - cell "2026-05-09 01:00 UTC" [ref=e257]
                - cell "Alex Smith" [ref=e258]
  - dialog "Filter Close filter" [active] [ref=e260]:
    - generic [ref=e261]:
      - text: Filter
      - button "Close filter" [ref=e262] [cursor=pointer]:
        - img [ref=e263]
    - generic [ref=e265]:
      - generic [ref=e266]:
        - text: Type
        - generic [ref=e269] [cursor=pointer]:
          - combobox "Type" [ref=e272]
          - img [ref=e273]
      - generic [ref=e275]:
        - text: Risk level
        - generic [ref=e278] [cursor=pointer]:
          - combobox "Risk level" [ref=e281]
          - img [ref=e282]
      - generic [ref=e284]:
        - text: Scheduled date start
        - textbox [ref=e285]
      - generic [ref=e286]:
        - text: Scheduled date end
        - textbox [ref=e287]
    - generic [ref=e288]:
      - button "Cancel" [ref=e290] [cursor=pointer]
      - button "Apply filters" [ref=e292] [cursor=pointer]
```

# Test source

```ts
  1  | import { test } from '@playwright/test';
  2  | 
  3  | test('debug tag removal', async ({ page }) => {
  4  |   page.on('console', msg => console.log('CONSOLE:', msg.text()));
  5  |   page.on('pageerror', error => console.log('ERROR:', error.message));
  6  | 
  7  |   await page.goto('/v4');
  8  |   await page.waitForTimeout(2000);
  9  | 
  10 |   // Open filter drawer
  11 |   await page.getByRole('button', { name: 'Filters', exact: true }).click();
  12 |   await page.waitForTimeout(500);
  13 | 
  14 |   // Focus on Type input to open dropdown
  15 |   const typeCombobox = page.locator('[role="combobox"]').first();
> 16 |   await typeCombobox.click();
     |                      ^ Error: locator.click: Test timeout of 30000ms exceeded.
  17 |   await page.waitForTimeout(500);
  18 | 
  19 |   // Select Standard
  20 |   const standardOption = page.getByRole('option', { name: 'Standard' });
  21 |   if (await standardOption.isVisible()) {
  22 |     await standardOption.click();
  23 |     await page.waitForTimeout(1000);
  24 |     console.log('Selected Standard');
  25 | 
  26 |     // Take screenshot
  27 |     await page.screenshot({ path: 'test-results/tag-selected.png' });
  28 | 
  29 |     // Try to find and click the tag remove button
  30 |     const tagClose = page.locator('button[aria-label*="Remove"], svg[data-garden-id="tags.close"]').first();
  31 |     const isVisible = await tagClose.isVisible().catch(() => false);
  32 |     console.log('Tag close button visible:', isVisible);
  33 | 
  34 |     if (isVisible) {
  35 |       await tagClose.click();
  36 |       await page.waitForTimeout(1000);
  37 |       console.log('Clicked tag close');
  38 |       await page.screenshot({ path: 'test-results/after-tag-remove.png' });
  39 |     }
  40 |   }
  41 | });
  42 | 
```