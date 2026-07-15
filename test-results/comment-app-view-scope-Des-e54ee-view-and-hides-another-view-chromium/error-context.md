# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: comment-app-view-scope.spec.ts >> Design Comments — persistent pins remain scoped to their view >> shows saved coordinates on the captured view and hides another view
- Location: tests/comment-app-view-scope.spec.ts:91:3

# Error details

```
Error: browserType.launch: Executable doesn't exist at /var/folders/3h/6l138ng52f70_gdjncznt1x80000gp/T/cursor-sandbox-cache/837e30258b1068190995d5af40e78084/playwright/chromium_headless_shell-1223/chrome-headless-shell-mac-x64/chrome-headless-shell
╔════════════════════════════════════════════════════════════╗
║ Looks like Playwright was just installed or updated.       ║
║ Please run the following command to download new browsers: ║
║                                                            ║
║     npx playwright install                                 ║
║                                                            ║
║ <3 Playwright Team                                         ║
╚════════════════════════════════════════════════════════════╝
```