import { IdeaModuleManager } from './idea-manager';
import { BackupManager } from './backup-manager';
import * as path from 'path';

// Path calculation: assets/ -> idea-tools/ -> plugins/ -> claude-skills-marketplace/ -> marketplaces/ -> plugins/ -> .claude/ -> vault root
const vaultRoot = path.resolve(__dirname, '../../../../../../..');

async function main() {
    const args = process.argv.slice(2);
    const command = args[0];

    const ideaManager = new IdeaModuleManager(vaultRoot);
    const backupManager = new BackupManager(vaultRoot);

    try {
        switch (command) {
            case '--sync':
                await ideaManager.sync();
                break;
            case '--backup':
                backupManager.createBackup();
                break;
            case '--restore':
                if (!args[1]) {
                    console.error('Please provide a backup ID');
                    backupManager.listBackups();
                    process.exit(1);
                }
                backupManager.restore(args[1]);
                break;
            case '--list-backups':
                backupManager.listBackups();
                break;
            default:
                console.log('Usage: ts-node main.ts [--sync | --backup | --restore <id> | --list-backups]');
                process.exit(1);
        }
    } catch (error: any) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
}

main();
