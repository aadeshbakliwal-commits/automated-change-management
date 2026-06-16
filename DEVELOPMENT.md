# Development Guide

## Preventing Common Errors

### 1. Check Examples First
Before writing any `@zendesk-ui` code, reference the working examples:

```bash
# View example files
ls ~/.claude/plugins/cache/zendesk-claude-code-plugins/prototype/1.0.1/examples/

# Key examples:
# - GlobalNav.tsx (navigation patterns)
# - MainContent.tsx (Garden components in main area)
# - SettingsForm.tsx (forms with Garden)
```

### 2. Check Available Icons
Before importing icons, verify they exist:

```bash
# List navigation icons (20px)
ls node_modules/@zendesk-ui/assets/icons/20px/ | grep [search-term]

# List content icons (16px from Garden)
ls node_modules/@zendeskgarden/svg-icons/src/16/ | grep [search-term]
```

**Rule:** Navigation = `@zendesk-ui/assets/icons/20px/`, Content = `@zendeskgarden/svg-icons/src/16/`

### 3. Read Reference Docs
API documentation lives here:

```bash
# Zendesk-UI component APIs
cat ~/.claude/plugins/cache/zendesk-claude-code-plugins/prototype/1.0.1/references/frontend/zendesk-ui.md

# Garden components reference
cat ~/.claude/plugins/cache/zendesk-claude-code-plugins/prototype/1.0.1/references/frontend/garden.md
```

### 4. Incremental Development
- Start dev server early: `npm run dev`
- Make small changes (5-10 lines)
- Save and verify in browser immediately
- Check console for errors
- Repeat

Don't write entire components then test — catch errors early.

### 5. TypeScript Checking
Strict TypeScript is now enabled to catch:
- Wrong prop names
- Missing required props
- Type mismatches
- Non-existent properties

Your editor should show red squiggles for these errors before you even run the code.

## Common API Patterns

### Header Icons
```tsx
<Header.IconButton tooltip="Search">
  <SearchIcon />
</Header.IconButton>
```
✅ `tooltip` is required  
❌ Don't use `aria-label`

### Profile Menu
```tsx
<ProfileMenu name="User Name" status="available">
  <ProfileMenu.Item value="profile">Profile</ProfileMenu.Item>
  <ProfileMenu.Item value="settings">Settings</ProfileMenu.Item>
</ProfileMenu>
```
✅ Direct children  
❌ No `ProfileMenu.ItemGroup` or `ProfileMenu.Separator`

### Nav Items
```tsx
<Nav.Item
  icon={<HomeIcon />}
  isCurrent={selected === 'home'}
  onAction={() => setSelected('home')}
>
  Home
</Nav.Item>
```
✅ `icon` as prop, `onAction` for clicks  
❌ Not `onClick` or nested `<Nav.Item.Icon>`

### Importing Icons
```tsx
// Navigation icons (20px)
import HomeIcon from '@zendesk-ui/assets/icons/20px/home-fill.svg?react';

// Content icons (16px)
import StarIcon from '@zendeskgarden/svg-icons/src/16/star-stroke.svg?react';
```
✅ Must include `?react` suffix  
❌ Product icons are in 20px folder, not separate products/ folder

## Quick Checks Before Pushing

1. ✅ Dev server runs without console errors
2. ✅ TypeScript compiles: `npm run build`
3. ✅ All icons render (no broken images)
4. ✅ Navigation interactions work (click nav items, profile menu)
5. ✅ Content area displays correctly
