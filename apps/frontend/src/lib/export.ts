export function exportToCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
) {
  const escapeCell = (cell: string | number | boolean | null | undefined) => {
    const text = String(cell ?? "");
    if (text.includes(",") || text.includes('"') || text.includes("\n")) {
      return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
  };

  const csvLines = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ];

  // UTF-8 BOM for proper Arabic rendering in Microsoft Excel
  const blob = new Blob(["\uFEFF" + csvLines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename.endsWith(".csv") ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function copyTableText(
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
) {
  const text = [
    headers.join("\t"),
    ...rows.map((row) => row.map((c) => String(c ?? "")).join("\t")),
  ].join("\n");
  await navigator.clipboard.writeText(text);
}
