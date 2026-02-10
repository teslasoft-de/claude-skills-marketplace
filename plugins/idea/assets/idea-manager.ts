import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

export interface SubmoduleInfo {
    relPath: string;
    url?: string;
    name: string;
    isPara?: boolean;
}

/**
 * PARA Category Mapping (synchronized with README.md and docs/VAULT_CATEGORIES.md)
 *
 * | Category       | Description                                                      | IDEA Group               |
 * |----------------|------------------------------------------------------------------|--------------------------|
 * | 00_Inbox       | Quick capture area for unstructured thoughts and incoming data. | 00_Inbox and Dashboard   |
 * | 00_Dashboard   | Central entry point with Dataview queries for active work.      | 00_Inbox and Dashboard   |
 * | 10_Goals       | Time-bound, quarterly OKR-style objectives (e.g., G-2026-Q1).   | 10_Goals                 |
 * | 20_Projects    | Tactical execution units, always linked to a parent goal.       | 20_Projects              |
 * | 30_Areas       | Strategic responsibility domains (long-term).                   | 30_Areas                 |
 * | 40_Resources   | Reference materials, tools, and learning content.               | 40_Resources             |
 * | 50_Collab      | Partnerships, collaborations, and sponsorships.                 | 50_Collab                |
 * | 60_Science     | Research, architectural exploration, and technical deep-dives.  | 60_Science               |
 * | 70_Skills      | Professional competency documentation and skill development.    | 70_Skills                |
 * | 90_Archive     | Preserve completed or inactive notes and projects.              | 90_Archive               |
 */
const PARA_GROUPS: Record<string, string> = {
    '00': '00_Inbox and Dashboard',
    '10': '10_Goals',
    '20': '20_Projects',
    '30': '30_Areas',
    '40': '40_Resources',
    '50': '50_Collab',
    '60': '60_Science',
    '70': '70_Skills',
    '90': '90_Archive'
};

export class IdeaModuleManager {
    private vaultRoot: string;
    private ideaDir: string;
    private blacklist: string[] = [
        'node_modules',
        '.git',
        '.smart-env',
        'dist',
        'tmpclaude-',
        '.backups'
    ];

    constructor(vaultRoot: string) {
        this.vaultRoot = vaultRoot;
        this.ideaDir = path.join(this.vaultRoot, '.idea');
    }

    public async sync(): Promise<void> {
        console.log('--- Syncing IDEA Modules ---');

        // Check if git is available
        try {
            execSync('git --version');
        } catch (e) {
            throw new Error('Git is not installed or not in PATH. Submodule discovery failed.');
        }

        const submodules = this.discoverSubmodules(this.vaultRoot);
        const paraModules = this.discoverParaModules();

        // Filter for GitLab/GitHub as requested, and handle local relative paths
        const filteredSubmodules = submodules.filter(s =>
            s.url && (
                s.url.includes('github.com') ||
                s.url.includes('gitlab.com') ||
                s.url.startsWith('./') ||
                s.url.startsWith('../')
            )
        );

        const allModules = [...filteredSubmodules, ...paraModules];

        console.log(`Found ${filteredSubmodules.length} relevant submodules and ${paraModules.length} PARA modules.`);

        this.ensureImlFiles(allModules);
        this.updateModulesXml(allModules);
        this.updateVcsXml(filteredSubmodules);
        this.updateRootIml(allModules);
        this.updateScopes(paraModules);

        console.log('--- Sync Complete ---');
    }

    private discoverSubmodules(cwd: string, relBase = ''): SubmoduleInfo[] {
        let found: SubmoduleInfo[] = [];
        const gitmodulesPath = path.join(cwd, '.gitmodules');

        if (!fs.existsSync(gitmodulesPath)) {
            return found;
        }

        try {
            const configOutput = execSync('git config --file .gitmodules --get-regexp path', { cwd }).toString();
            const paths = configOutput.split('\n').filter(l => l.length > 0).map(l => l.split(' ')[1]);

            for (const subPath of paths) {
                // Skip blacklisted paths
                if (this.blacklist.some(b => subPath.includes(b))) continue;

                const fullPath = path.join(cwd, subPath);
                const url = this.getRemoteUrl(cwd, subPath);
                const relPath = path.join(relBase, subPath).replace(/\\/g, '/');
                const name = path.basename(subPath);

                found.push({ relPath, url, name });

                if (fs.existsSync(path.join(fullPath, '.gitmodules'))) {
                    found = found.concat(this.discoverSubmodules(fullPath, relPath));
                }
            }
        } catch (e: any) {
            console.warn(`Warning: Failed to parse .gitmodules in ${cwd}: ${e.message}`);
        }
        return found;
    }

    private discoverParaModules(): SubmoduleInfo[] {
        try {
            const paraDirs = fs.readdirSync(this.vaultRoot).filter(d =>
                fs.statSync(path.join(this.vaultRoot, d)).isDirectory() &&
                /^\d{2}_/.test(d) &&
                !this.blacklist.includes(d)
            );

            return paraDirs.map(d => ({
                relPath: d,
                name: d,
                isPara: true
            }));
        } catch (e) {
            console.error('Error discovering PARA modules:', e);
            return [];
        }
    }

    private getRemoteUrl(cwd: string, subPath: string): string {
        try {
            return execSync(`git config --file .gitmodules --get submodule."${subPath}".url`, { cwd }).toString().trim();
        } catch {
            return '';
        }
    }

    private ensureImlFiles(modules: SubmoduleInfo[]) {
        const targetImlContent = `<?xml version="1.0" encoding="UTF-8"?>
<module type="EMPTY_MODULE" version="4">
  <component name="NewModuleRootManager" inherit-compiler-output="true">
    <content url="file://$MODULE_DIR$">
      <sourceFolder url="file://$MODULE_DIR$" isTestSource="false" />
    </content>
    <orderEntry type="sourceFolder" forTests="false" />
  </component>
</module>`;

        modules.forEach(m => {
            const imlDir = path.join(this.vaultRoot, m.relPath);
            if (!fs.existsSync(imlDir)) {
                fs.mkdirSync(imlDir, { recursive: true });
            }

            const imlPath = path.join(imlDir, `${m.name}.iml`);
            let shouldWrite = false;

            if (!fs.existsSync(imlPath)) {
                console.log(`Creating IML for ${m.relPath}`);
                shouldWrite = true;
            } else {
                const currentContent = fs.readFileSync(imlPath, 'utf-8');
                if (currentContent.includes('type="JAVA_MODULE"') ||
                    currentContent.includes('type="WEB_MODULE"') ||
                    !currentContent.includes('<sourceFolder')) {
                    console.log(`Updating IML for ${m.relPath} to EMPTY_MODULE with content`);
                    shouldWrite = true;
                }
            }

            if (shouldWrite) {
                fs.writeFileSync(imlPath, targetImlContent);
            }
        });
    }

    private updateRootIml(allModules: SubmoduleInfo[]) {
        const rootImlPath = path.join(this.vaultRoot, 'Teslasoft Workspace.iml');
        if (!fs.existsSync(rootImlPath)) {
            console.warn('Teslasoft Workspace.iml not found, skipping root IML update.');
            return;
        }

        const excludes = allModules.map(m => `      <excludeFolder url="file://$MODULE_DIR$/${m.relPath}" />`).join('\n');
        const blacklistExcludes = this.blacklist.map(b => `      <excludeFolder url="file://$MODULE_DIR$/${b}" />`).join('\n');

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<module type="WEB_MODULE" version="4">
  <component name="NewModuleRootManager" inherit-compiler-output="true">
    <exclude-output />
    <content url="file://$MODULE_DIR$">
${excludes}
${blacklistExcludes}
    </content>
    <orderEntry type="inheritedJdk" />
    <orderEntry type="sourceFolder" forTests="false" />
  </component>
</module>`;
        fs.writeFileSync(rootImlPath, xml);
        console.log('Updated Teslasoft Workspace.iml with excludes to avoid module overlaps.');
    }

    private updateModulesXml(modules: SubmoduleInfo[]) {
        const modulesXmlPath = path.join(this.ideaDir, 'modules.xml');
        let entries: string[] = [];

        // Always include the main vault module
        entries.push(`      <module fileurl="file://$PROJECT_DIR$/Teslasoft Workspace.iml" filepath="$PROJECT_DIR$/Teslasoft Workspace.iml" />`);

        const sortedModules = [...modules].sort((a, b) => a.relPath.localeCompare(b.relPath));

        sortedModules.forEach(m => {
            let groupAttr = '';
            if (m.isPara) {
                // Determine group by number prefix using PARA_GROUPS constant
                const prefix = m.name.substring(0, 2);
                const group = PARA_GROUPS[prefix] || 'Vault Structure';
                groupAttr = ` group="${group}"`;
            } else {
                const parts = m.relPath.split('/');
                const groupParts = parts.slice(0, -1).map(p => {
                    return p.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
                });
                if (groupParts.length > 0) {
                    groupAttr = ` group="${groupParts.join('/')}"`;
                }
            }

            const imlRelative = `${m.relPath}/${m.name}.iml`;
            entries.push(`      <module fileurl="file://$PROJECT_DIR$/${imlRelative}" filepath="$PROJECT_DIR$/${imlRelative}"${groupAttr} />`);
        });

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<project version="4">
  <component name="ProjectModuleManager">
    <modules>
${entries.join('\n')}
    </modules>
  </component>
</project>`;
        fs.writeFileSync(modulesXmlPath, xml);
        console.log(`Updated ${modulesXmlPath} with ${entries.length} modules.`);
    }

    private updateVcsXml(modules: SubmoduleInfo[]) {
        const vcsXmlPath = path.join(this.ideaDir, 'vcs.xml');
        const mappings = modules.map(m => `    <mapping directory="$PROJECT_DIR$/${m.relPath}" vcs="Git" />`);

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<project version="4">
  <component name="GitSharedSettings">
    <option name="FORCE_PUSH_PROHIBITED_PATTERNS">
      <list />
    </option>
  </component>
  <component name="VcsDirectoryMappings">
    <mapping directory="$PROJECT_DIR$" vcs="Git" />
${mappings.join('\n')}
  </component>
  <component name="VcsProjectSettings">
    <option name="detectVcsMappingsAutomatically" value="false" />
  </component>
</project>`;
        fs.writeFileSync(vcsXmlPath, xml);
        console.log(`Updated ${vcsXmlPath} with ${mappings.length} mappings.`);
    }

    /**
     * Update IDEA scopes for PARA categories.
     * Creates individual scopes for each PARA folder and composite scopes.
     */
    private updateScopes(paraModules: SubmoduleInfo[]) {
        const scopesDir = path.join(this.ideaDir, 'scopes');
        if (!fs.existsSync(scopesDir)) {
            fs.mkdirSync(scopesDir, { recursive: true });
        }

        const workspaceName = 'Teslasoft Workspace';

        // Generate individual PARA category scopes
        paraModules.forEach(m => {
            // Convert folder name to display name (e.g., "10_Goals" -> "10 Goals")
            const displayName = m.name.replace(/_/g, ' ').replace(/^(\d{2})\s/, '$1 ');
            const scopeFile = path.join(scopesDir, `${m.name}.xml`);
            const pattern = `file[${workspaceName}]:${m.name}//*`;

            const xml = `<component name="DependencyValidationManager">
  <scope name="${displayName}" pattern="${pattern}" />
</component>
`;
            fs.writeFileSync(scopeFile, xml);
        });

        // Generate composite scopes
        const allParaPatterns = paraModules.map(m =>
            `file[${workspaceName}]:${m.name}//*`
        ).join('||');

        // PARA_Content scope - all PARA folders
        const paraContentXml = `<component name="DependencyValidationManager">
  <scope name="PARA Content" pattern="${allParaPatterns}" />
</component>
`;
        fs.writeFileSync(path.join(scopesDir, 'PARA_Content.xml'), paraContentXml);

        // Active_Work scope - Inbox, Dashboard, Goals, Projects
        const activeWorkFolders = paraModules.filter(m =>
            ['00_Inbox', '00_Dashboard', '10_Goals', '20_Projects'].includes(m.name)
        );
        const activeWorkPatterns = activeWorkFolders.map(m =>
            `file[${workspaceName}]:${m.name}//*`
        ).join('||');

        const activeWorkXml = `<component name="DependencyValidationManager">
  <scope name="Active Work" pattern="${activeWorkPatterns}" />
</component>
`;
        fs.writeFileSync(path.join(scopesDir, 'Active_Work.xml'), activeWorkXml);

        // Knowledge_Base scope - Areas, Resources, Science, Skills
        const knowledgeFolders = paraModules.filter(m =>
            ['30_Areas', '40_Resources', '60_Science', '70_Skills'].includes(m.name)
        );
        const knowledgePatterns = knowledgeFolders.map(m =>
            `file[${workspaceName}]:${m.name}//*`
        ).join('||');

        const knowledgeBaseXml = `<component name="DependencyValidationManager">
  <scope name="Knowledge Base" pattern="${knowledgePatterns}" />
</component>
`;
        fs.writeFileSync(path.join(scopesDir, 'Knowledge_Base.xml'), knowledgeBaseXml);

        // Archive scope - just the archive folder
        const archiveXml = `<component name="DependencyValidationManager">
  <scope name="Archive" pattern="file[${workspaceName}]:90_Archive//*" />
</component>
`;
        fs.writeFileSync(path.join(scopesDir, 'Archive.xml'), archiveXml);

        // Claude_Config scope - .claude folder
        const claudeConfigXml = `<component name="DependencyValidationManager">
  <scope name="Claude Config" pattern="file[${workspaceName}]:.claude//*" />
</component>
`;
        fs.writeFileSync(path.join(scopesDir, 'Claude_Config.xml'), claudeConfigXml);

        // Obsidian_Config scope - .obsidian folder
        const obsidianConfigXml = `<component name="DependencyValidationManager">
  <scope name="Obsidian Config" pattern="file[${workspaceName}]:.obsidian//*" />
</component>
`;
        fs.writeFileSync(path.join(scopesDir, 'Obsidian_Config.xml'), obsidianConfigXml);

        // Skills_and_Plugins scope - .claude/skills and .claude/plugins
        const skillsPluginsXml = `<component name="DependencyValidationManager">
  <scope name="Skills and Plugins" pattern="file[${workspaceName}]:.claude/skills//*||file[${workspaceName}]:.claude/plugins//*" />
</component>
`;
        fs.writeFileSync(path.join(scopesDir, 'Skills_and_Plugins.xml'), skillsPluginsXml);

        // Infrastructure scope - scripts, docs, coordination
        const infrastructureXml = `<component name="DependencyValidationManager">
  <scope name="Infrastructure" pattern="file[${workspaceName}]:scripts//*||file[${workspaceName}]:docs//*||file[${workspaceName}]:coordination//*" />
</component>
`;
        fs.writeFileSync(path.join(scopesDir, 'Infrastructure.xml'), infrastructureXml);

        console.log(`Updated ${scopesDir} with ${paraModules.length + 8} scopes (${paraModules.length} PARA + 8 composite).`);
    }
}
