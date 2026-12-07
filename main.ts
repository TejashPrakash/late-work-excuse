import fs from 'node:fs';
import path from 'node:path';

const ENTRY_LINE = "My smart fridge locked me out and demanded I solve a cryptographic captcha before releasing my car keys.";

function readEntry(readmePath) {
  try {
    if (fs.existsSync(readmePath)) {
      const readmeContent = fs.readFileSync(readmePath, 'utf8');
      const lines = readmeContent.split(/\r?\n/);
      let entryLine = '';
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].startsWith('# One-Line Only:')) {
          for (let j = i + 1; j < lines.length; j++) {
            const trimmed = lines[j].trim();
            if (trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('Made on [make.fun]')) {
              entryLine = trimmed;
              break;
            }
          }
          break;
        }
      }
      if (entryLine) {
        return entryLine;
      }
    }
  } catch (err) {
    // ignore
  }
  return ENTRY_LINE;
}

const readmePath = path.resolve('README.md');
const entryLine = readEntry(readmePath);

console.log(entryLine);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
if (outputDir) {
  const resolvedOutputDir = path.resolve(outputDir);
  fs.mkdirSync(resolvedOutputDir, { recursive: true });

  if (fs.existsSync(readmePath)) {
    const destReadme = path.join(resolvedOutputDir, 'README.md');
    fs.copyFileSync(readmePath, destReadme);
  }

  const licensePath = path.resolve('LICENSE');
  if (fs.existsSync(licensePath)) {
    const destLicense = path.join(resolvedOutputDir, 'LICENSE');
    fs.copyFileSync(licensePath, destLicense);
  }

  const dossierPath = path.join(resolvedOutputDir, 'dossier.json');
  const dossierData = {
    entry: entryLine
  };
  fs.writeFileSync(dossierPath, JSON.stringify(dossierData, null, 2), 'utf8');
}
