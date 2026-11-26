// Client-side RFC-4180 CSV exporter using local Blob URLs (zero network requests).

function csvCell(text) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (/[",\n\r]/.test(clean)) {
    return `"${clean.replace(/"/g, '""')}"`;
  }
  return clean;
}

export function downloadTableAsCsv(tableId, filename, triggerBtn) {
  const table = document.getElementById(tableId);
  if (!table) return;
  const rows = Array.from(table.querySelectorAll('tr')).map((tr) =>
    Array.from(tr.querySelectorAll('th, td'))
      .map((cell) => csvCell(cell.textContent))
      .join(',')
  );
  const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  if (triggerBtn) {
    const prev = triggerBtn.textContent;
    triggerBtn.textContent = 'Exported CSV ✓';
    setTimeout(() => {
      triggerBtn.textContent = prev;
    }, 1500);
  }
}
