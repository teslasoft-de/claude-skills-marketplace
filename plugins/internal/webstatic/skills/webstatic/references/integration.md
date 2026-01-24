# Integration

WebStatic integration with the Teslasoft Website and project ecosystem.

## Website Integration (teslasoft.de)

WebStatic integrates with the Teslasoft Website via directory junction:

```bash
# Create junction (run as Administrator)
mklink /J "D:\TeamProjects\Teslasoft\Web\Workspace\apps\home\src\assets\WebStatic\js\dist" "D:\TeamProjects\Teslasoft\webstatic\js\dist"
```

**SECURITY NOTE:** Junction creation requires Administrator privileges. The command will prompt for confirmation.

**Integration Paths:**
- WebStatic: `D:\TeamProjects\Teslasoft\webstatic`
- Website: `D:\TeamProjects\Teslasoft\Web\Workspace\apps\home\src\assets\WebStatic`

---

## Command Handler: `/webstatic status`

1. Run `git status` in `D:\TeamProjects\Teslasoft\webstatic`
2. List files in `js/dist/` with sizes
3. Check junction status to Website integration

---

## Command Handler: `/webstatic update`

Execute the global sync workflow:

1. Read the source skill from the Teslasoft Vault:
   - Source: `D:\TeamProjects\Teslasoft\Vault\Teslasoft\.claude\skills\webstatic\SKILL.md`

2. Update the global skill files at:
   - **Windows:** `C:\Users\Chris\.claude\skills\webstatic\SKILL.md`
   - Copy references folder as well

3. **MANDATORY: Sync to WSL** (run this command):
   ```bash
   wsl -e bash -c "mkdir -p ~/.claude/skills/webstatic/references && cp -r '/mnt/c/Users/Chris/.claude/skills/webstatic/'* ~/.claude/skills/webstatic/"
   ```

4. Report what was updated and confirm sync for both locations.

---

## Q1 2026 Goal Context

This project supports **G-2026-Q1: Teslasoft Portfolio fertigstellen** through:
- **P1**: teslasoft.de Website (WebStatic powers the CMS backend)
- Integration with the Web Workspace Express application

---

## Project Structure

```
webstatic/
├── Admin/                  # Admin API endpoints
│   ├── Include.inc.php     # Admin bootstrap
│   ├── Menu.php            # Menu management API
│   └── Page.php            # Page management API
├── Common/                 # Shared PHP classes
│   ├── DatabaseObject.php  # Database entity base class
│   ├── Expirable.php       # Expiration tracking
│   ├── Modifiable.php      # Modification tracking
│   └── Language.php        # Language support
├── Core/                   # Core domain classes
│   ├── Site.php            # Site entity and HTML generation
│   ├── Domain.php          # Domain entity and site lookup
│   ├── Menu.php            # Menu structure management
│   ├── MenuItem.php        # Individual menu items
│   ├── Page.php            # Page content entity
│   ├── Template.php        # Template handling
│   ├── TemplateItem.php    # Template elements
│   ├── Content.php         # Content management
│   └── Sitemap.php         # Sitemap generation
├── config/                 # Configuration files
│   ├── config.inc.php      # Main configuration
│   ├── config.tpl.inc.php  # Template configuration
│   └── .mysqli.*.inc.php   # Database connections (parameterized)
├── js/                     # TypeScript frontend
│   ├── app/                # Durandal SPA application
│   │   ├── main.ts         # RequireJS configuration
│   │   ├── app.ts          # Durandal app init
│   │   ├── shell.ts        # Shell/navigation ViewModel
│   │   ├── Ajax/           # AJAX request handlers
│   │   ├── Common/         # Shared components
│   │   ├── Core/           # Core utilities
│   │   ├── ViewModel/      # Knockout ViewModels
│   │   └── View/           # HTML views
│   ├── lib/                # jQuery plugins
│   ├── dist/               # Build output
│   ├── vendor/             # AMD vendor libraries
│   ├── bower_components/   # Bower dependencies
│   ├── Gruntfile.ts        # Main library build
│   ├── Gruntfile.app.ts    # App/vendor build
│   └── Gruntfile.polyfill.ts # Polyfill build
└── index.php               # Frontend entry point
```

---

## Configuration

### Environment Detection

Controlled via `config/config.inc.php`:
- `ENVIRONMENT_DEVELOPMENT` - Full error reporting
- `ENVIRONMENT_STAGING` - Limited error display
- `ENVIRONMENT_PRODUCTION` - Errors hidden

### Database Connections

Three connection configurations in `config/` (parameterized, not hardcoded):
- `.mysqli.www.inc.php` - Frontend read access
- `.mysqli.www-admin.inc.php` - Admin write access
- `.mysqli.www-site-admin.inc.php` - Site admin access

---

## Related Skills

- `/teslasoft` - Teslasoft business context and portfolio goals
- `/idea` - IntelliJ IDEA MCP integration for IDE operations
- `/repomix` - Bundle webstatic for AI context