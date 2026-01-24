# Bundle Workflow

The `bundle` command creates/refreshes bundles for the Teslasoft suite.

## Bundle Storage Location

All bundles are stored in a central location for reuse across sessions:

**Windows:** `D:\TeamProjects\Teslasoft\.repomix-bundles\`

### Bundle Naming Convention

**Vault:**
- `vault-bundle.xml` - Teslasoft Obsidian Vault content (goals, projects, resources)

**Web Workspace (Segmented):**
- `web-app.xml` - Core framework: base/, common/, layout/ (~23K tokens)
- `web-modules.xml` - Feature modules: api, dashboard, docs, iot-showcase, etc. (~32K tokens)
- `web-e2e.xml` - Cypress E2E tests and page objects (~7K tokens)
- `web-config.xml` - Build configs: nx.json, tsconfig, package.json (~5K tokens)

**Optional:**
- `awesome-bundle.xml` - AwesomeNodes workspace (if requested)

**Cleanup policy:** Before creating a new bundle, always delete the old one with the same name.

---

## Global Excludes (ALWAYS applied)

```
.junie/**           # JetBrains AI guidelines
.claude/**          # Claude instructions (already in context)
**/README.md        # Documentation overhead
**/assets/**        # Static assets (images, fonts, vendor JS)
**/vendor/**        # PHP dependencies
**/node_modules/**  # Node dependencies
**/font-awesome/**  # Icon fonts
**/compass/**       # Compass SCSS duplicates
```

---

## Workflow

### 1. Ensure bundle directory exists

```bash
mkdir -p "D:\TeamProjects\Teslasoft\.repomix-bundles"
```

### 2. Clean up old bundles (delete before recreating)

```bash
rm -f "D:/TeamProjects/Teslasoft/.repomix-bundles/vault-bundle.xml"
rm -f "D:/TeamProjects/Teslasoft/.repomix-bundles/web-app.xml"
rm -f "D:/TeamProjects/Teslasoft/.repomix-bundles/web-modules.xml"
rm -f "D:/TeamProjects/Teslasoft/.repomix-bundles/web-e2e.xml"
rm -f "D:/TeamProjects/Teslasoft/.repomix-bundles/web-config.xml"
```

### 3. Create Vault bundle (Obsidian content only)

```bash
cd "D:\TeamProjects\Teslasoft\Vault\Teslasoft"
bunx repomix --include "**/*.md,**/*.json" \
  --ignore ".obsidian/**,.git/**,.claude/**,.prompts/**,node_modules/**,.vscode/**,repomix-output.xml,vault-content.xml" \
  -o "D:\TeamProjects\Teslasoft\.repomix-bundles\vault-bundle.xml"
```

### 4. Create Web workspace bundles (Segmented by purpose)

**web-app.xml** - Core framework (base, common, layout):
```bash
cd "D:\TeamProjects\Teslasoft\Web\Workspace"
bunx repomix \
  --include "apps/home/src/app/base/**/*.ts,apps/home/src/app/common/**/*.ts,apps/home/src/app/layout/**/*.ts,apps/home/src/app/layout/**/*.pug" \
  --ignore ".junie/**,.claude/**,**/README.md,**/*.spec.ts,**/assets/**" \
  --compress \
  -o "D:\TeamProjects\Teslasoft\.repomix-bundles\web-app.xml"
```

**web-modules.xml** - Feature modules:
```bash
bunx repomix \
  --include "apps/home/src/app/modules/**/*.ts,apps/home/src/app/modules/**/*.pug" \
  --ignore ".junie/**,.claude/**,**/README.md,**/*.spec.ts,**/assets/**" \
  --compress \
  -o "D:\TeamProjects\Teslasoft\.repomix-bundles\web-modules.xml"
```

**web-e2e.xml** - Cypress E2E tests:
```bash
bunx repomix \
  --include "apps/home-e2e/**/*.ts,apps/home-e2e/**/*.json" \
  --ignore ".junie/**,.claude/**,**/README.md,**/node_modules/**" \
  --compress \
  -o "D:\TeamProjects\Teslasoft\.repomix-bundles\web-e2e.xml"
```

**web-config.xml** - Build configuration:
```bash
bunx repomix \
  --include "nx.json,tsconfig*.json,package.json,project.json,apps/home/project.json,apps/home/tsconfig*.json,apps/home-e2e/project.json,apps/home-e2e/tsconfig.json,apps/home-e2e/cypress.config.ts" \
  --ignore ".junie/**,.claude/**,**/README.md" \
  --compress \
  -o "D:\TeamProjects\Teslasoft\.repomix-bundles\web-config.xml"
```

---

## Command Options

- `/repomix bundle` - Create ALL bundles (vault + all web segments)
- `/repomix bundle --vault` - Create only vault bundle
- `/repomix bundle --web` - Create all web segment bundles
- `/repomix bundle --web-app` - Create web-app.xml only
- `/repomix bundle --web-modules` - Create web-modules.xml only
- `/repomix bundle --web-e2e` - Create web-e2e.xml only
- `/repomix bundle --web-config` - Create web-config.xml only
- `/repomix bundle --awesome` - Also include AwesomeNodes bundle

---

## Usage by Task Type

| Task | Recommended Bundles |
|------|---------------------|
| Backend/API work | vault + web-app + web-modules |
| Feature development | vault + web-app + web-modules |
| E2E testing | web-e2e + web-modules |
| Build/config issues | web-config |
| Full context | All bundles |