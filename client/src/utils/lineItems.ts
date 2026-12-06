export interface LineItemInput {
  key: number;
  name: string;
  quantity: number;
  unitPrice: string; // euros, as typed by the user
  vatRate: string; // percent, as typed by the user
}

export interface Totals {
  subtotal: number; // cents
  vat: number; // cents
  total: number; // cents
}

let nextKey = 1;

export const emptyRow = (): LineItemInput => ({
  key: nextKey++,
  name: "",
  quantity: 1,
  unitPrice: "",
  vatRate: "20",
});

/** Parses "1 234,50" or "1234.5" (euros) into cents; NaN when invalid. */
export const parseEuros = (value: string): number => {
  const normalized = value.replace(/\s/g, "").replace(",", ".");
  if (normalized === "" || !/^\d+(\.\d{0,2})?$/.test(normalized)) {
    return NaN;
  }
  return Math.round(parseFloat(normalized) * 100);
};

export const parseRate = (value: string): number => {
  const rate = parseFloat(value.replace(",", "."));
  return Number.isFinite(rate) && rate >= 0 && rate <= 100 ? rate : NaN;
};

/** Same rounding as the API: VAT is rounded per line. */
export const computeTotals = (
  items: { quantity: number; unitPriceCents: number; vatRate: number }[]
): Totals => {
  let subtotal = 0;
  let vat = 0;
  for (const item of items) {
    const line = item.quantity * item.unitPriceCents;
    subtotal += line;
    vat += Math.round((line * item.vatRate) / 100);
  }
  return { subtotal, vat, total: subtotal + vat };
};

export const rowsToItems = (rows: LineItemInput[]) =>
  rows.map((row) => ({
    name: row.name.trim(),
    quantity: row.quantity,
    unitPriceCents: parseEuros(row.unitPrice),
    vatRate: parseRate(row.vatRate),
  }));

export const validRows = (rows: LineItemInput[]): boolean =>
  rows.length > 0 &&
  rowsToItems(rows).every(
    (item) =>
      item.name !== "" &&
      item.quantity >= 1 &&
      Number.isFinite(item.unitPriceCents) &&
      Number.isFinite(item.vatRate)
  );

export type RowAction =
  | { type: "add" }
  | { type: "remove"; key: number }
  | { type: "update"; key: number; patch: Partial<LineItemInput> }
  | { type: "reset" };

export const rowsReducer = (
  rows: LineItemInput[],
  action: RowAction
): LineItemInput[] => {
  switch (action.type) {
    case "add":
      return [...rows, emptyRow()];
    case "remove":
      // A quote always keeps at least one row.
      return rows.length > 1 ? rows.filter((r) => r.key !== action.key) : rows;
    case "update":
      return rows.map((r) =>
        r.key === action.key ? { ...r, ...action.patch } : r
      );
    case "reset":
      return [emptyRow()];
  }
};
