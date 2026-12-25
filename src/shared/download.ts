const byteOrderMark = "\uFEFF";

export function downloadCsv(name: string, csv: string): void {
  const file = new Blob([byteOrderMark, csv], { type: "text/csv;charset=utf-8" });
  const address = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = address;
  link.download = `${name}.csv`;
  link.click();
  URL.revokeObjectURL(address);
}
