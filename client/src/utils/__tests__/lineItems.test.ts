import { describe, expect, it } from "vitest";
import {
  computeTotals,
  emptyRow,
  parseEuros,
  rowsReducer,
  validRows,
} from "../lineItems";

describe("parseEuros", () => {
  it("accepts dots, commas and spaces", () => {
    expect(parseEuros("1234.5")).toBe(123450);
    expect(parseEuros("1 234,50")).toBe(123450);
    expect(parseEuros("99")).toBe(9900);
  });

  it("rejects invalid amounts", () => {
    expect(parseEuros("")).toBeNaN();
    expect(parseEuros("abc")).toBeNaN();
    expect(parseEuros("-5")).toBeNaN();
    expect(parseEuros("1.234")).toBeNaN();
  });
});

describe("computeTotals", () => {
  it("rounds VAT per line like the API", () => {
    const totals = computeTotals([
      { quantity: 3, unitPriceCents: 3333, vatRate: 20 },
      { quantity: 1, unitPriceCents: 1000, vatRate: 5.5 },
    ]);
    expect(totals).toEqual({ subtotal: 10999, vat: 2055, total: 13054 });
  });
});

describe("rowsReducer", () => {
  it("adds, updates and removes rows", () => {
    let rows = [emptyRow()];
    rows = rowsReducer(rows, { type: "add" });
    expect(rows).toHaveLength(2);

    const [first, second] = rows;
    rows = rowsReducer(rows, {
      type: "update",
      key: second.key,
      patch: { name: "Hosting", unitPrice: "12" },
    });
    expect(rows[1].name).toBe("Hosting");

    rows = rowsReducer(rows, { type: "remove", key: first.key });
    expect(rows).toHaveLength(1);
    expect(rows[0].name).toBe("Hosting");
  });

  it("never removes the last row", () => {
    const rows = [emptyRow()];
    expect(rowsReducer(rows, { type: "remove", key: rows[0].key })).toBe(rows);
  });
});

describe("validRows", () => {
  it("requires a name and valid amounts on every row", () => {
    const row = { ...emptyRow(), name: "Website", unitPrice: "1500" };
    expect(validRows([row])).toBe(true);
    expect(validRows([row, emptyRow()])).toBe(false);
    expect(validRows([{ ...row, vatRate: "120" }])).toBe(false);
  });
});
