# Change Management - Project Rules

## Critical Rule: No Fabrication

**NEVER make up, invent, or alter any content that currently exists in real Zendesk products unless explicitly instructed by the user.**

This includes:
- Navigation items and their labels
- Icons and their associations
- Badge counts or indicators
- Subnavigation items
- Menu items
- Feature names
- Workflow steps
- Status values
- User roles
- Any other product-specific content

## Before Adding Content

1. **Check real Zendesk first** - If the user provides a screenshot or reference, use only what's shown
2. **Verify icons exist** - Run `ls node_modules/@zendesk-ui/assets/icons/20px/` before importing
3. **Ask if uncertain** - If you don't know what the real content should be, ask the user
4. **Use references** - Check `~/.claude/plugins/.../references/` and `examples/` directories for verified patterns

## What You CAN Do Without Asking

- Use verified navigation patterns from reference docs
- Implement blank placeholder components (e.g., "Main content area - ready for features")
- Add TypeScript types
- Configure build tools (Vite, TypeScript, etc.)
- Install documented dependencies

## What Requires User Input

- Any specific content, labels, or values for the Change Management feature
- Navigation structure beyond the verified Support nav items
- Form fields, table columns, or data models
- Workflow states or business logic
- Any feature-specific UI elements

## Design Standards

Follow the parent workspace CLAUDE.md rules:
- Always use Zendesk Garden components (`@zendeskgarden/react-*`)
- Never use raw HTML or generic Tailwind for primary UI elements
- Always wrap in `<ThemeProvider>`
- Use Garden spacers (4px, 8px, 12px units)
- Use Garden Type system for typography
- Only use Garden palette variables for colors

## Icon Standards

**ALWAYS use Garden icons - NEVER create placeholder SVGs.**

1. **For main content area**: Use `@zendeskgarden/svg-icons` (16px or 12px)
   - Import pattern: `import IconName from '@zendeskgarden/svg-icons/src/16/icon-name-stroke.svg?react'`
   - Example: `import FilterIcon from '@zendeskgarden/svg-icons/src/16/filter-stroke.svg?react'`
   
2. **For navigation**: Use `@zendesk-ui/assets` (20px icons only)
   - Import pattern: `import IconName from '@zendesk-ui/assets/icons/20px/icon-name-fill.svg?react'`
   - Example: `import HomeIcon from '@zendesk-ui/assets/icons/20px/home-fill.svg?react'`

3. **Finding icons**:
   - List available icons: `ls node_modules/@zendeskgarden/svg-icons/src/16/`
   - Search for specific icon: `ls node_modules/@zendeskgarden/svg-icons/src/16/ | grep "search-term"`
   - Icons have two variants: `-stroke` (outline) and `-fill` (solid)

4. **NEVER**:
   - Create inline `<svg>` elements with placeholder paths
   - Use generic geometric shapes as icon placeholders
   - Guess icon names - always verify they exist first
