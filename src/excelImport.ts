import { AppData, BirdTransaction, FeedTransaction } from "./types";
import { localDateString } from "./utils";

type Cell = string | number | boolean | Date | null | undefined;

const norm = (s: Cell) => String(s ?? "").toLowerCase().replace(/[^a-z]/g, "");
const text = (v: Cell) => (v == null ? "" : String(v).trim());
const num = (v: Cell) => {
  const n = typeof v === "number" ? v : Number(String(v ?? "").replace(/[,₹\s]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

/** Accepts real Excel dates, Excel serial numbers, YYYY-MM-DD and DD-MM-YYYY / DD/MM/YYYY. */
function toDate(v: Cell): string | null {
  if (v instanceof Date && !isNaN(v.getTime())) return localDateString(v);
  if (typeof v === "number" && v > 20000 && v < 80000) {
    return localDateString(new Date(Math.round((v - 25569) * 86400000) + new Date().getTimezoneOffset() * 60000));
  }
  const s = text(v);
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  return null;
}

/** Finds the header row (the one containing "Sl.No" and "Date") and maps header name -> column. */
function readSheet(rows: Cell[][]) {
  const h = rows.findIndex((r) => r.some((c) => norm(c) === "slno") && r.some((c) => norm(c) === "date"));
  if (h < 0) return null;
  const cols: Record<string, number> = {};
  rows[h].forEach((c, i) => {
    const k = norm(c);
    if (k && !(k in cols)) cols[k] = i;
  });
  const get = (r: Cell[], key: string) => (key in cols ? r[cols[key]] : undefined);
  const body = rows.slice(h + 1);
  // Only rows with a real date are entries; this skips titles, sub-headers and total rows.
  const data = body.filter((r) => toDate(get(r, "date")) !== null);
  // Rows that look like real entries (Sl.No + an amount or quantity) but have no usable date.
  const skipped = body
    .filter(
      (r) =>
        toDate(get(r, "date")) === null &&
        /^\d+$/.test(text(get(r, "slno"))) &&
        (num(get(r, "amount")) || num(get(r, "quantity"))),
    )
    .map((r) => text(get(r, "slno")));
  return { data, get, skipped };
}

export interface ImportResult {
  data: AppData;
  birdsSheet: string | null;
  feedsSheet: string | null;
  /** Sl.No values of rows skipped because the date is missing or unreadable. */
  skippedBirds: string[];
  skippedFeeds: string[];
}

export async function parseWorkbook(file: Pick<File, "arrayBuffer">): Promise<ImportResult> {
  const XLSX = await import("xlsx");
  const wb = XLSX.read(await file.arrayBuffer(), { cellDates: true });
  const birdsSheet = wb.SheetNames.find((n) => norm(n).includes("bird")) ?? null;
  const feedsSheet = wb.SheetNames.find((n) => /feed|consum/.test(norm(n))) ?? null;
  const rowsOf = (name: string | null): Cell[][] =>
    name ? XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[name], { header: 1, blankrows: false, defval: null }) : [];

  const birds: BirdTransaction[] = [];
  const b = readSheet(rowsOf(birdsSheet));
  b?.data.forEach((r, i) =>
    birds.push({
      slNo: i + 1,
      date: toDate(b.get(r, "date"))!,
      birds: text(b.get(r, "birds")),
      customerName: text(b.get(r, "customername")),
      location: text(b.get(r, "location")),
      status: text(b.get(r, "status")),
      paymentMethod: text(b.get(r, "paymentmethod")),
      quantity: num(b.get(r, "quantity")),
      unitPrice: num(b.get(r, "unitprice")),
      amount: num(b.get(r, "amount")),
      remarks: text(b.get(r, "remarks")),
    }),
  );

  const feeds: FeedTransaction[] = [];
  const f = readSheet(rowsOf(feedsSheet));
  f?.data.forEach((r, i) =>
    feeds.push({
      slNo: i + 1,
      date: toDate(f.get(r, "date"))!,
      item: text(f.get(r, "item")),
      supplierName: text(f.get(r, "suppliername")),
      location: text(f.get(r, "location")),
      status: text(f.get(r, "status")),
      paymentMethod: text(f.get(r, "paymentmethod")),
      quantity: num(f.get(r, "quantity")),
      uom: text(f.get(r, "uom")),
      unitPrice: num(f.get(r, "unitprice")),
      amount: num(f.get(r, "amount")),
      remarks: text(f.get(r, "remarks")),
    }),
  );

  return {
    data: { birds, feeds },
    birdsSheet,
    feedsSheet,
    skippedBirds: b?.skipped ?? [],
    skippedFeeds: f?.skipped ?? [],
  };
}
