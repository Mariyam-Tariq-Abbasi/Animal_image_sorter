import type { GalleryItem } from '../types';

function escapeCsvCell(value: string): string {
  // Guard against spreadsheet formula injection when exported to Excel/Sheets
  const needsFormulaGuard = /^[=+\-@\t\r]/.test(value);
  const safe = needsFormulaGuard ? `'${value}` : value;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildGalleryCsv(items: GalleryItem[]): string {
  const header = [
    'Timestamp',
    'File Name',
    'Question',
    'Answer',
    'Response Time (ms)',
  ]
    .map(escapeCsvCell)
    .join(',');

  const rows = items.map((item) =>
    [
      new Date(item.timestamp).toISOString(),
      item.fileName,
      item.question ?? '',
      item.answer,
      String(item.durationMs),
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  // Prefix UTF-8 BOM so Excel displays Roman Urdu/Unicode cleanly
  return `\uFEFF${[header, ...rows].join('\r\n')}`;
}

export function downloadGalleryCsv(items: GalleryItem[]): void {
  if (items.length === 0) return;

  const csv = buildGalleryCsv(items);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const datePart = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `animal-sorter-history-${datePart}.csv`;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Delay revoke slightly so all browsers finish initiating the download
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
