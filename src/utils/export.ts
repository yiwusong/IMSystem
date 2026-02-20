import type { Command, Category } from '../types';

export interface ExportData {
  version: '1.0';
  schemaVersion: 1;
  exportedAt: string;
  commands: Command[];
  categories: Category[];
}

export function exportData(commands: Command[], categories: Category[]): void {
  const data: ExportData = {
    version: '1.0',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    commands,
    categories,
  };

  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const today = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `imsystem-backup-${today}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function validateImportData(raw: unknown): ExportData | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!obj.version || !obj.commands || !obj.categories) return null;
  if (!Array.isArray(obj.commands) || !Array.isArray(obj.categories)) return null;
  return raw as ExportData;
}

export function readJsonFile(file: File): Promise<unknown> {
  return new Promise((resolve, reject) => {
    if (file.size > 2 * 1024 * 1024) {
      reject(new Error('文件大小超过 2MB 上限'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(reader.result as string));
      } catch {
        reject(new Error('JSON 解析失败'));
      }
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsText(file);
  });
}
