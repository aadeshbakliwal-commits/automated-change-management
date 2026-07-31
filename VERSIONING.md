# Version Management Strategy

## Approach: Snapshot Previous Versions

This project uses **Option 3** - current version lives in main folders, previous versions are snapshotted when complete.

## Directory Structure

```
src/
  components/
    admin/                    ← Current version (V3) lives here
      AdminNav.tsx
      ChangeManagementWorkspace.tsx
      ChangeManagementDraft.tsx
      ...

    v2-snapshot/              ← V2 frozen when V3 started
      admin/
        AdminNav.tsx
        ChangeManagementLanding.tsx
        ChangeRules.tsx
        ChangeTypesTemplates.tsx

  pages/
    AdminCenter.tsx           ← Current version (V3)

    v2-snapshot/              ← V2 frozen
      AdminCenter.tsx
```

## How It Works

### Active Development (Current Version)

- Always work in the main folders: `src/components/admin/`, `src/pages/`, etc.
- No need to think about versioning while actively developing
- Update components freely - they're automatically the "latest" version

### When Starting a New Version

1. **Snapshot the previous version** (e.g., when starting V4):

   ```bash
   mkdir -p src/components/v3-snapshot/admin
   cp -r src/components/admin/* src/components/v3-snapshot/admin/
   mkdir -p src/pages/v3-snapshot
   cp src/pages/AdminCenter.tsx src/pages/v3-snapshot/
   ```

2. **Update routing in `App.tsx`** — register the snapshot in the lookup maps and
   add the new version's routes:

   ```tsx
   import AdminCenterV3 from "./pages/v3-snapshot/AdminCenter";

   const SNAPSHOT_ADMINS: Record<string, typeof AdminCenter> = {
     v2: AdminCenterV2,
     v3: AdminCenterV3,
   };

   // In AppVersion component:
   const AdminComponent = SNAPSHOT_ADMINS[versionId] ?? AdminCenter;
   ```

   `SNAPSHOT_NAVS` and `SNAPSHOT_CONTENTS` work the same way for the nav shell and
   the Support experience.

3. **Continue developing V4** in the main folders

### Restoring from Git

If you need to recover an old version that wasn't snapshotted:

```bash
# Find the commit where V2 was complete
git log --oneline | grep "V2"

# Extract files from that commit
git show COMMIT_HASH:src/pages/AdminCenter.tsx > src/pages/v2-snapshot/AdminCenter.tsx
git show COMMIT_HASH:src/components/admin/AdminNav.tsx > src/components/v2-snapshot/admin/AdminNav.tsx
```

## Benefits

- **Less friction** while actively developing
- **Clear separation** between frozen and active versions
- **Easy to maintain** - only one "current" codebase to update
- **Git-friendly** - natural workflow with version snapshots

## Current Versions

| Version | Status      | Location                       | Notes                                           |
| ------- | ----------- | ------------------------------ | ----------------------------------------------- |
| V1      | Frozen      | `src/components/v1-snapshot/`  | Timeline tab shown by default                   |
| V2      | Frozen      | `src/components/v2-snapshot/`  | Admin + Support complete                        |
| V3      | Frozen      | `src/components/v3-snapshot/`  | AI-First policy configuration                   |
| V4      | Frozen      | `src/components/v4-snapshot/`  | Templates & versioning (handoff baseline)       |
| V5      | Frozen      | `src/components/v5-snapshot/`  | Admin experience: Overview, Policies, Playbooks |
| V6      | Frozen      | `src/components/v6-snapshot/`  | Flora migration & Change policy refresh         |
| V7      | Frozen      | `src/components/v7-snapshot/`  | Task planning and approval workflows            |
| V8      | Frozen      | `src/components/v8-snapshot/`  | Admin copilot editing and task orchestration    |
| V9      | **Current** | `src/components/admin/` (main) | Current working iteration                       |
