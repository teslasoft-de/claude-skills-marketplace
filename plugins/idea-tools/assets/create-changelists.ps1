# Create Changelists Script for Vault Full Archive
# Run this in IntelliJ IDEA's terminal or use the manual organization guide

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Vault Changelist Organization Guide" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Define changelists with their files
$changelists = @{
    "1-vault-foundation" = @(
        ".gitignore"
        ".claude/CLAUDE.md"
        ".claude/QUICKSTART.md"
        ".claude/INITIAL_COMMIT.md"
    )

    "2-vault-staged" = @(
        ".claude/plugins/marketplaces/compass-skills"
        ".claude/skills/release-cycle-v2"
        "00_Dashboard/Vault-Agenda-Progress.md"
        "coordination/policies/ARCHITECTURE-VISION.md"
        "coordination/policies/AUTONOMY-POLICY.md"
        "coordination/state.jsonl"
    )

    "3-P19-skills" = @(
        ".claude/skills/skill-design/"
        ".claude/skills/context-budget/"
        ".claude/skills/auth-pattern/"
        ".claude/skills/prompt-template/"
        ".claude/skills/.prompts/"
        ".claude/skills/FEATURES.json"
        ".claude/skills/PROJECT_STATE.md"
        ".claude/skills/SDL-ANALYSIS-REPORT.md"
        "00_Inbox/P19-prompt-review-pipeline.prompt.md"
        "00_Inbox/P19-prompt-review-pipeline.prompt.xml"
        "00_Inbox/P19-skill-inventory-scan.prompt.md"
        "00_Inbox/P19-vault-prompt-template-skill.plan.md"
        "20_Projects/P19-Agent Skills Extraction.md"
    )

    "4-P20-context" = @(
        ".claude/skills/repomix/"
        ".claude/plugins/ux/"
        "20_Projects/P20-AI Context Engineering.md"
    )

    "5-P21-harness" = @(
        ".claude/skills/agent-composer/"
        ".claude/skills/harness-composer/"
        "AGENTS.md"
        "FEATURES.json"
        "PROJECT_STATE.md"
        "scripts/"
        "progress/"
        "20_Projects/P21-Thread-Orchestration-Harness.md"
    )

    "6-P22-release" = @(
        ".claude/skills/release-cycle/"
        ".claude/skills/e2e/"
        ".claude/skills/progress/"
        "00_Dashboard/Harness-Control-Dashboard.md"
        "00_Dashboard/Harness-Metrics-Dashboard.md"
        "00_Dashboard/Telemetry-Summary-Dashboard.md"
        "20_Projects/P22-Harness-Control-Infrastructure.md"
    )

    "7-P23-automation" = @(
        ".claude/skills/vault-automation/"
        ".claude/skills/collab/"
        "20_Projects/P23-Vault-Progress-Automation.md"
    )

    "8-P24-policies" = @(
        "coordination/TELEMETRY-VALIDATION-ANALYSIS.md"
        "00_Dashboard/Release-Cycle-Dashboard.md"
        "00_Dashboard/Decision-Selection-Dashboard.md"
        "20_Projects/P24-Harness-Validation-Policy-Management.md"
    )

    "9-P12-P17-framework" = @(
        ".claude/skills/webstatic/"
        ".claude/skills/idea/"
        ".claude/skills/idea-automation/"
        ".claude/skills/sync-cv/"
        ".claude/skills/teslasoft/"
        "20_Projects/P12-WebStatic PHP CMS Framework.md"
        "20_Projects/P13-Admin SPA mit Dock-Spawn Widgets.md"
        "20_Projects/P14-Multi-Domain Site Management.md"
        "20_Projects/P15-Grunt TypeScript Build System.md"
        "20_Projects/P16-Source Code Licensing Management.md"
        "20_Projects/P17-TeamProjects Repository Inventory.md"
    )

    "10-P1-P11-portfolio" = @(
        "20_Projects/00-Project Dashboard.md"
        "20_Projects/P1-Teslasoft.de Website abschließen.md"
        "20_Projects/P2-IoT Showcase vorbereiten.md"
        "20_Projects/P2-Tests/"
        "20_Projects/P3-@awesome-nodes Showcase vorbereiten.md"
        "20_Projects/P4-CV Notion-Page vorbereiten.md"
        "20_Projects/P5-Server-Bootstrap vorbereiten.md"
        "20_Projects/P6-FixItAachen.de vorbereiten.md"
        "20_Projects/P7-GT-SWEATLORDS CICD Pipeline.md"
        "20_Projects/P8-ChatChief LUA App publishen.md"
        "20_Projects/P9-MCP Server vorbereiten.md"
        "20_Projects/P10-CV als strukturierte Daten.md"
        "20_Projects/P11-My CV Open Source Projekt.md"
        "20_Projects/P18-IoT Admin Showcase vorbereiten.md"
        "20_Projects/.prompts/"
        "00_Dashboard/P2-Status-Dashboard.md"
    )

    "11-vault-dashboards" = @(
        "00_Dashboard/00-Vault-Status-Dashboard.md"
        "00_Dashboard/Agent-Activity-Dashboard.md"
        "00_Dashboard/Project-Progress-Dashboard.md"
        "00_Dashboard/Vault-Status-2026-01-30.md"
        "00_Inbox/Complete Vault E2E tests.md"
        "00_Inbox/Four-Level Prompt Generator v2.md"
        "00_Inbox/Last Conversation.md"
        "00_Inbox/.prompts/"
        "Dashboard.md"
    )

    "12-vault-para" = @(
        "10_Goals/"
        "30_Areas/"
        "40_Resources/"
        "50_Collab/"
        "60_Science/"
        "70_Skills/"
        "90_Archive/"
        "docs/"
        "obsidian/"
        ".claude/plugins/marketplaces/claude-skills-marketplace/"
        "README.md"
        "Agenda.base"
        "pnpm-workspace.yaml"
        "generate-vault-index.ps1"
        "vault-automation.repomix.xml"
    )
}

# Files to gitignore (do not commit)
$gitignoreFiles = @(
    ".idea/"
    "*.iml"
    ".obsidian/"
    "nul"
    "pnpm-lock.yaml"
    "ProjectStructureConfig.xml"
    ".claude/skills/release-cycle/assets/package-lock.json"
    ".claude/skills/release-cycle/assets/e2e/reports/"
    ".claude/skills/release-cycle/assets/e2e/test-results/"
    ".claude/skills/release-cycle/assets/e2e/snapshots/"
    ".claude/skills/release-cycle/assets/test-results/"
)

Write-Host "CHANGELISTS TO CREATE:" -ForegroundColor Yellow
Write-Host ""

foreach ($changelist in $changelists.Keys | Sort-Object) {
    $files = $changelists[$changelist]
    Write-Host "[$changelist]" -ForegroundColor Green
    Write-Host "  Files: $($files.Count)"
    foreach ($file in $files) {
        Write-Host "    - $file" -ForegroundColor Gray
    }
    Write-Host ""
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "FILES TO GITIGNORE (Do NOT commit):" -ForegroundColor Red
Write-Host "========================================" -ForegroundColor Cyan
foreach ($file in $gitignoreFiles) {
    Write-Host "  - $file" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MANUAL STEPS IN INTELLIJ IDEA:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Open Commit window (Alt+0 or View > Tool Windows > Commit)"
Write-Host "2. Right-click 'Default Changelist' > New Changelist"
Write-Host "3. Create changelists 1-12 as listed above"
Write-Host "4. Drag files from 'Unversioned Files' to changelists"
Write-Host "5. Use Alt+Shift+M to move selected files quickly"
Write-Host ""
Write-Host "TIP: Filter unversioned files by folder to organize faster"
Write-Host ""
