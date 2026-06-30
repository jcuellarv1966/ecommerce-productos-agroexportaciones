/**
 * Utilidad de exportación: CSV y Excel (XLSX)
 * Uso:
 *   exportToCSV(rows, columns, filename)
 *   exportToExcel(rows, columns, filename, sheetName)
 *
 * rows    → array de objetos planos
 * columns → [{ key: 'campo', label: 'Encabezado' }, ...]
 */
import * as XLSX from 'xlsx';

// ── CSV ─────────────────────────────────────────────────────────────────────
export function exportToCSV(rows, columns, filename = 'exportacion') {
  const header = columns.map(c => `"${c.label}"`).join(',');
  const body = rows.map(row =>
    columns.map(c => {
      const val = row[c.key] ?? '';
      // Escapar comillas dentro del valor
      return `"${String(val).replace(/"/g, '""')}"`;
    }).join(',')
  );
  const csv = [header, ...body].join('\r\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, `${filename}.csv`);
}

// ── Excel (XLSX) ─────────────────────────────────────────────────────────────
export function exportToExcel(rows, columns, filename = 'exportacion', sheetName = 'Datos') {
  // Construir array de arrays con encabezado
  const header = columns.map(c => c.label);
  const body = rows.map(row => columns.map(c => row[c.key] ?? ''));
  const wsData = [header, ...body];

  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Ajustar ancho de columnas automáticamente
  ws['!cols'] = columns.map(c => ({
    wch: Math.max(c.label.length, ...rows.map(r => String(r[c.key] ?? '').length), 10),
  }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

// ── Helper interno ────────────────────────────────────────────────────────────
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
