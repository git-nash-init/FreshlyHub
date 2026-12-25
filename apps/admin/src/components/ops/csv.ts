/** Builds a CSV in the browser and hands it to the download manager. */

type Cell = string | number;

function escapeCell(cell: Cell): string {
  if (typeof cell === 'number') return String(cell);
  // A leading =, +, - or @ would be run as a formula by spreadsheet apps, so it is neutralised.
  const safe = /^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(columns: string[], rows: Cell[][]): string {
  return [columns, ...rows].map((row) => row.map(escapeCell).join(',')).join('\r\n');
}

export function downloadCsv(filename: string, columns: string[], rows: Cell[][]): void {
  // The byte-order mark makes Excel read the rupee sign and Assamese names as UTF-8.
  const blob = new Blob(['\ufeff', toCsv(columns, rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
