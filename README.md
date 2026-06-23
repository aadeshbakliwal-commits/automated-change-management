# Zendesk Change Management Prototype

An interactive prototype of the Zendesk Admin Center change management experience — change policies, playbooks, approvals, and workflows — built with Zendesk Garden and Zendesk-UI components.

## Features

- **Timeline-based workflow** - Visual progression through Draft, Review, Scheduled, Implementation, and Complete stages
- **Approval management** - Clickable approval cards with status tracking
- **Task tracking** - Tasks organized by stage with completion tracking
- **Comment system** - Stage-specific conversation threads with sticky input
- **Tab interface** - Manage multiple change requests simultaneously
- **Full Garden & Zendesk-UI integration** - Authentic Zendesk product experience

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Run tests
npm run test

# Run tests with UI
npm run test:ui
```

## Project Structure

```
src/
├── App.tsx                          # Root app component
├── main.tsx                         # Entry point
├── components/
│   ├── GlobalNav.tsx               # Navigation shell (Product, Header, Nav, Main)
│   ├── MainContent.tsx             # Content router
│   ├── ChangeRequestsList.tsx      # List view
│   └── ticket/
│       ├── TicketView.tsx          # Detail view container
│       ├── ProgressionTimeline.tsx # Stage timeline with approvals, tasks, comments
│       ├── StickyCommentBox.tsx    # Comment input
│       ├── TabBar.tsx              # Tab management
│       └── ...                      # Supporting components
```

## Architecture

- **Global Navigation**: Zendesk-UI (`@zendesk-ui/navigation`) for Product, Header, Nav, Main
- **Content Components**: Garden (`@zendeskgarden/react-*`) for forms, buttons, tables, etc.
- **Styling**: styled-components with Garden theme tokens
- **State Management**: React useState/useEffect

## Key Components

### ProgressionTimeline
Central component showing change progression with:
- Stage nodes (Draft → Review → Scheduled → Implementation → Complete)
- Approval cards (grid layout, clickable, status tags)
- Task lists (organized by stage)
- Comment threads (grouped by stage in Wells)

### StickyCommentBox
Bottom-sticky comment input that:
- Collapses to "Add a comment..." placeholder
- Expands with textarea and actions
- Auto-tags comments with current stage

### TabBar
Header-embedded tab management:
- Shows open change requests
- Active/inactive visual states
- Close buttons
- Icon + title + preview text

## Live Demo

🚀 **https://literate-fiesta-qjpp5v2.pages.github.io/**

> Note: this repo is private, so the live demo is only viewable by people signed in to GitHub with access to the repository.

## Version System

This project uses a unique **version snapshot system** that lets you maintain multiple versions of the prototype simultaneously. Each version is completely isolated with its own components and styles.

### How It Works

- **V1** → Timeline tab default, basic change management (frozen)
- **V2** → Admin Center + Support complete (frozen)
- **V3** → AI-First policy configuration (frozen)
- **V4** → Templates & Versioning (current version)

Each version lives at its own URL:
- http://localhost:5173/v1
- http://localhost:5173/v2  
- http://localhost:5173/v3
- http://localhost:5173/v4 or /latest

### Why Use Versions?

**Show evolution:** Demonstrate how the product evolved over time  
**Compare approaches:** Show stakeholders different design directions side-by-side  
**Preserve history:** Old versions stay exactly as they were, even as you build new ones  
**Safe experimentation:** Build V5 without affecting V1-V4

### How to Add a New Version

**Tell Claude what you want:**
```
Add a version 5 called "Smart Automation" with today's date and description "AI-powered workflow automation"
```

**Claude will:**
1. Add V5 to `src/versions.ts` with your details
2. Update routing in `src/App.tsx` to handle `/v5`
3. When you're ready to freeze it, create a snapshot

**To create a snapshot (when V5 is done):**
```
Create a snapshot of V5 so I can start building V6
```

Claude will copy all V5 components to `src/components/v5-snapshot/` so they're preserved forever.

### How Snapshots Work

Each version snapshot contains **everything** from that version:
- **Support pages** - Complete ticket/, change/ directories with all components
- **Admin Center pages** - Complete admin/ directory with all admin components
- **Shared components** - MainContent, navigation, routing logic
- **Self-contained imports** - All imports point within the snapshot
- **Frozen in time** - Changes to current code don't affect snapshots

**Example structure:**
```
src/components/v3-snapshot/
  ├── MainContent.tsx          (Support entry point)
  ├── ticket/                  (49+ Support components)
  ├── change/                  (10+ change components)
  └── admin/                   (Admin Center components)

src/pages/v3-snapshot/
  └── AdminCenter.tsx          (Admin entry point)
```

This means when you visit:
- `/v3` → Shows V3 Support pages (frozen)
- `/v3/admin` → Shows V3 Admin Center pages (frozen)

**Both** are completely isolated from V4 changes.

**Technical details:** See [VERSIONING.md](VERSIONING.md) for the full strategy.

### Version Showcase

The homepage (`/`) shows all versions with:
- Version number and date
- Title and description
- List of features in that version
- Interactive elements you can test
- Links to both Support and Admin views (when applicable)

Users can click any version to explore it!

## Getting Started for Beginners

Never used GitHub or coding before? No problem! This project is designed to work with **Claude Code** and the **Zendesk Prototype Plugin** - you just describe what you want and Claude builds it for you.

### What You Need

You should already have **Claude Code** set up through Zendesk. If you need help with the prototype plugin:

- **Zendesk Prototype Plugin** - Ask Claude: "Install the Zendesk prototype plugin"
  - This gives Claude special skills for building Zendesk prototypes
  - More info: https://zendesk.slack.com/archives/G9H5AAG7M/p1776872532042499

- **Node.js** - If you don't have it: Download from https://nodejs.org/ (LTS version)
  - Claude needs this to run the development server

That's it! No coding knowledge required.

### Quick Start

**1. Clone this project:**
```
Clone https://github.com/zendesk/change-management-prototype.git
```

**2. Open the project:**
```
Open the change-management-prototype folder
```

**3. Install and run:**
```
Install dependencies and start the dev server
```

Claude will handle all the terminal commands. When done, you'll see a URL like `http://localhost:5173/` - open it in your browser!

### Making Changes

Just tell Claude what you want in plain English:

**Examples:**
- "Show me all the versions"
- "Add a new version 5 called 'Advanced Reporting'"
- "Change the V4 title to something more exciting"
- "Update the description for version 3"

Claude will:
1. Find the right files
2. Make the changes
3. Show you what changed
4. Your browser updates automatically!

### Building New Features

Want to add something new? Use the prototype plugin:

**Examples:**
- "Use /prototype to add a new Reports page"
- "Create a calendar view for change requests"
- "Add a dark mode toggle"

The `/prototype` skill knows how to use Garden components and Zendesk-UI patterns, so everything looks like a real Zendesk product.

### Saving Your Work

**Commit changes:**
```
Commit my changes with message "Added version 5"
```

**Push to GitHub:**
```
Push to GitHub
```

Claude handles all the git commands for you!

### Understanding the Project

**View the structure:**
```
Show me the project structure
```

**Explore a file:**
```
Show me what's in src/versions.ts
```

**Understand how it works:**
```
Explain how the version system works
```

Claude can answer any questions about the code!

### Using the Prototype Plugin

This project was built with the Zendesk prototype plugin. Use it when you want to add production-quality features:

**Build from Figma:**
```
/prototype https://figma.com/file/your-design-url
```
Claude will analyze the design and build matching components.

**Build from description:**
```
/prototype I want to add a settings page with form fields for name, email, and preferences
```
Claude will create the page using Garden components.

**The plugin automatically:**
- Uses the right Zendesk components
- Matches the Zendesk design system
- Follows navigation patterns
- Adds proper styling
- Creates working interactive elements

### Example: Adding a New Version

Here's a complete workflow:

**You:** "Show me the latest version"  
**Claude:** [Shows V4 details]

**You:** "Add a version 5 with title 'Smart Automation' and today's date"  
**Claude:** ✓ Added V5 to versions.ts

**You:** "Show me what you added"  
**Claude:** [Shows the new version entry]

**You:** "Looks good! Commit it with message 'Add version 5'"  
**Claude:** ✓ Committed

**You:** "Push to GitHub"  
**Claude:** ✓ Pushed to main

Done! No terminal, no code editor, just conversation.

### Tips for Success

**Be specific:**
- ✅ "Change version 4's title to 'Enhanced Workflows'"
- ❌ "Update something"

**Ask questions:**
- "What does this component do?"
- "Why did you use this pattern?"
- "Show me where the navigation is defined"

**Iterate freely:**
- "Actually, make the title shorter"
- "Can you add an emoji to that?"
- "Move that section to the top"

**Use the plugin for complex work:**
- `/prototype` for new features
- Direct chat for quick edits

### Common Tasks

**View versions:**
```
Show me all versions in the showcase
```

**Edit a version:**
```
Update V4's description to mention the new template system
```

**Add version routes:**
```
Add routing for version 5 in App.tsx
```

**Test it:**
```
Start the dev server so I can see version 5
```

**Save it:**
```
Commit these changes with message "Updated V4 and added V5 route"
```

### Troubleshooting

**Something looks wrong?**
```
I see an error in the browser console, can you help?
```

**Want to undo?**
```
Undo my last commit
```
or
```
Restore the versions.ts file to how it was before
```

**Need to start over?**
```
Reset to the last commit and discard all changes
```

Claude handles all the git recovery commands safely.

### Advanced: Building Custom Features

Once you're comfortable, use the prototype plugin to build complex features:

**Dashboard:**
```
/prototype Create a dashboard with metrics cards showing change requests by status
```

**Form wizard:**
```
/prototype Build a multi-step wizard for creating change requests
```

**Data table:**
```
/prototype Add a table showing all change requests with filtering and sorting
```

The plugin uses Garden and Zendesk-UI components, so everything matches the Zendesk design system automatically.

### Learning Resources

**Ask Claude to explain:**
- "How do version snapshots work?"
- "Show me the difference between V3 and V4"
- "Explain the routing system"

**Ask Claude to show you:**
- "What Garden components are being used?"
- "Show me how the admin navigation works"
- "Where are the icons defined?"

### Next Steps

**Ready to dive deeper?**
1. Ask Claude to add a new version with your own features
2. Use `/prototype` to build a new page from scratch
3. Customize colors, fonts, or spacing
4. Add interactive elements like modals or drawers
5. Experiment - Claude can always undo if something breaks!

**Remember:** You're not writing code - you're designing and describing what you want. Claude Code + the prototype plugin handle all the technical implementation. Just focus on what you want to build! 🚀

## Development Notes

- Uses Vite for fast hot-reload
- TypeScript with Garden and Zendesk-UI type definitions
- Requires jFrog authentication for `@zendesk-ui/*` packages
- Playwright tests included for visual regression

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Tested at 1440px+ viewport widths

## License

Internal Zendesk prototype - not for production use
# Trigger multi-version deployment
