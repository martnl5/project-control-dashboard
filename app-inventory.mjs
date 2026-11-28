import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const read = path => existsSync(path) ? readFileSync(path, 'utf8') : '';
export function appInventory(project) {
  const apps = [];
  for (const workspace of project.workspaces) {
    const pubspec = read(join(workspace, 'pubspec.yaml'));
    const gradle = read(join(workspace, 'app/build.gradle.kts'));
    const version = pubspec.match(/^version:\s*([\w.+-]+)/m)?.[1] || gradle.match(/\bversionName\s*=\s*"([^"]+)"/)?.[1];
    if (!version) continue;
    const languages = new Set();
    if (pubspec) {
      const l10n = join(workspace, 'lib/l10n');
      for (const name of existsSync(l10n) ? readdirSync(l10n) : []) {
        const locale = /^app_([a-z]{2}(?:_[A-Z]{2})?)\.arb$/.exec(name);
        if (locale) languages.add(locale[1].replace('_', '-'));
      }
      const declared = read(join(workspace, 'lib/app.dart')).match(/supportedLocales:\s*(?:const\s*)?\[([^\]]+)\]/)?.[1] || '';
      for (const match of declared.matchAll(/Locale\(['"]([a-z]{2})['"]/g)) languages.add(match[1]);
    } else {
      const res = join(workspace, 'app/src/main/res');
      for (const dir of existsSync(res) ? readdirSync(res) : []) {
        if (!existsSync(join(res, dir, 'strings.xml'))) continue;
        if (dir === 'values' && project.defaultAppLanguage) languages.add(project.defaultAppLanguage);
        const locale = /^values-([a-z]{2})(?:-r([A-Z]{2}))?$/.exec(dir);
        if (locale) languages.add(locale.slice(1).filter(Boolean).join('-'));
      }
    }
    if (!languages.size && project.defaultAppLanguage) languages.add(project.defaultAppLanguage);
    apps.push({ folder: workspace.split(/[\\/]/).at(-1), version, languages: [...languages].sort() });
  }
  return apps;
}
