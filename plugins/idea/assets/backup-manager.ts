import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

export class BackupManager {
    private vaultRoot: string;
    private backupDir: string;
    private logFile: string;
    private isWindows: boolean;

    constructor(vaultRoot: string) {
        this.vaultRoot = vaultRoot;
        this.backupDir = path.join(this.vaultRoot, '.backups', 'idea');
        this.logFile = path.join(this.backupDir, 'backups.xml');
        this.isWindows = os.platform() === 'win32';
    }

    private zipDirectory(sourceDir: string, destArchive: string): void {
        if (this.isWindows) {
            // Windows: Use PowerShell
            execSync(`powershell Compress-Archive -Path "${sourceDir}" -DestinationPath "${destArchive}" -Force`);
        } else {
            // Linux/WSL: Use tar (universally available)
            const parentDir = path.dirname(sourceDir);
            const dirName = path.basename(sourceDir);
            // Replace .zip with .tar.gz for Linux
            const tarPath = destArchive.replace(/\.zip$/, '.tar.gz');
            execSync(`tar -czf "${tarPath}" -C "${parentDir}" "${dirName}"`, { stdio: 'pipe' });
            // Rename to expected filename for consistency
            if (tarPath !== destArchive) {
                fs.renameSync(tarPath, destArchive);
            }
        }
    }

    private unzipDirectory(archivePath: string, destDir: string): void {
        if (this.isWindows) {
            // Windows: Use PowerShell
            execSync(`powershell Expand-Archive -Path "${archivePath}" -DestinationPath "${destDir}" -Force`);
        } else {
            // Linux/WSL: Use tar (handles both .zip renamed from .tar.gz and actual .tar.gz)
            // Try to detect format by reading magic bytes
            const fd = fs.openSync(archivePath, 'r');
            const buffer = Buffer.alloc(2);
            fs.readSync(fd, buffer, 0, 2, 0);
            fs.closeSync(fd);

            if (buffer[0] === 0x1f && buffer[1] === 0x8b) {
                // gzip format (tar.gz)
                execSync(`tar -xzf "${archivePath}" -C "${destDir}"`, { stdio: 'pipe' });
            } else if (buffer[0] === 0x50 && buffer[1] === 0x4b) {
                // ZIP format (PK header)
                execSync(`unzip -o "${archivePath}" -d "${destDir}"`, { stdio: 'pipe' });
            } else {
                // Try tar anyway
                execSync(`tar -xzf "${archivePath}" -C "${destDir}"`, { stdio: 'pipe' });
            }
        }
    }

    public createBackup(): string {
        console.log('--- Creating IDEA Config Backup ---');
        if (!fs.existsSync(this.backupDir)) {
            fs.mkdirSync(this.backupDir, { recursive: true });
        }

        const id = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0] + '-' + Math.random().toString(36).substring(7);
        const fileName = `idea_config_${id}.zip`;
        const dest = path.join(this.backupDir, fileName);
        const ideaPath = path.join(this.vaultRoot, '.idea');

        if (!fs.existsSync(ideaPath)) {
            throw new Error('.idea directory not found');
        }

        console.log(`Zipping .idea to ${fileName}...`);
        this.zipDirectory(ideaPath, dest);

        this.updateXmlLog(id, fileName);
        console.log(`Backup created with ID: ${id}`);
        return id;
    }

    public restore(id: string) {
        console.log(`--- Restoring IDEA Config Backup: ${id} ---`);
        const logs = this.getLogs();
        const backup = logs.find(l => l.id === id);

        if (!backup) {
            throw new Error(`Backup with ID ${id} not found in registry`);
        }

        const zipPath = path.join(this.backupDir, backup.file);
        if (!fs.existsSync(zipPath)) {
            throw new Error(`Backup file ${backup.file} not found on disk`);
        }

        const ideaPath = path.join(this.vaultRoot, '.idea');
        if (fs.existsSync(ideaPath)) {
            console.log('Removing current .idea directory...');
            fs.rmSync(ideaPath, { recursive: true, force: true });
        }

        console.log(`Extracting ${backup.file}...`);
        this.unzipDirectory(zipPath, this.vaultRoot);
        console.log('Restore complete.');
    }

    private updateXmlLog(id: string, file: string) {
        let backups = this.getLogs();
        backups.push({
            id,
            file,
            timestamp: new Date().toISOString()
        });

        // Keep last 10 (Rolling)
        if (backups.length > 10) {
            const removed = backups.shift();
            if (removed) {
                const removedPath = path.join(this.backupDir, removed.file);
                if (fs.existsSync(removedPath)) fs.unlinkSync(removedPath);
            }
        }

        const xmlEntries = backups.map(b => `  <backup id="${b.id}" file="${b.file}" timestamp="${b.timestamp}" />`).join('\n');
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<history>
${xmlEntries}
</history>`;
        fs.writeFileSync(this.logFile, xml);
    }

    private getLogs(): { id: string, file: string, timestamp: string }[] {
        if (!fs.existsSync(this.logFile)) return [];
        const content = fs.readFileSync(this.logFile, 'utf-8');
        const matches = content.match(/<backup id="([^"]+)" file="([^"]+)" timestamp="([^"]+)" \/>/g);
        if (!matches) return [];

        return matches.map(m => {
            const id = m.match(/id="([^"]+)"/)![1];
            const file = m.match(/file="([^"]+)"/)![1];
            const timestamp = m.match(/timestamp="([^"]+)"/)![1];
            return { id, file, timestamp };
        });
    }

    public listBackups() {
        const logs = this.getLogs();
        if (logs.length === 0) {
            console.log('No backups found.');
            return;
        }
        console.log('Available Backups:');
        logs.forEach(l => console.log(`- ${l.id} (${l.timestamp})`));
    }
}
