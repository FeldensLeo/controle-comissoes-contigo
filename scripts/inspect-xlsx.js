const XLSX = require("xlsx");
const path = require("path");

const file = path.join(process.cwd(), ".data", "planilha-original.xlsx");
const wb = XLSX.readFile(file);

console.log("SHEETS:", wb.SheetNames);
console.log("");

for (const name of wb.SheetNames) {
  const sheet = wb.Sheets[name];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
  console.log("\n" + "=".repeat(80));
  console.log("ABA:", name, "| linhas:", rows.length, "| ref:", sheet["!ref"]);
  console.log("=".repeat(80));
  const limit = Math.min(rows.length, 60);
  for (let i = 0; i < limit; i++) {
    const r = rows[i];
    // skip completely empty
    if (Array.isArray(r) && r.every((c) => c === "" || c === null || c === undefined)) continue;
    console.log(String(i + 1).padStart(3, " "), JSON.stringify(r));
  }
  if (rows.length > 60) {
    console.log(`... (+${rows.length - 60} linhas)`);
    // also print last 15 non-empty for totals
    console.log("--- FINAL ---");
    for (let i = Math.max(60, rows.length - 20); i < rows.length; i++) {
      const r = rows[i];
      if (Array.isArray(r) && r.every((c) => c === "" || c === null || c === undefined)) continue;
      console.log(String(i + 1).padStart(3, " "), JSON.stringify(r));
    }
  }
}
