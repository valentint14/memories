import { describe, expect, it } from "vitest";
import { matchesDiscountSearch } from "../../lib/admin/discount-search";

const code = { code: "ABCD-2345", note: "Târgul de nunți, martie" };

describe("căutarea codurilor de reducere", () => {
  it("găsește după notă, fără diacritice și majuscule", () => {
    expect(matchesDiscountSearch(code, "târgul")).toBe(true);
    expect(matchesDiscountSearch(code, "TARGUL DE NUNTI")).toBe(true);
    expect(matchesDiscountSearch(code, "  martie ")).toBe(true);
    expect(matchesDiscountSearch(code, "aprilie")).toBe(false);
  });

  it("găsește după cod, cu sau fără cratimă", () => {
    expect(matchesDiscountSearch(code, "abcd-2345")).toBe(true);
    expect(matchesDiscountSearch(code, "abcd2345")).toBe(true);
    expect(matchesDiscountSearch(code, "D-23")).toBe(true);
  });

  it("căutarea goală arată tot; un cod fără notă se găsește doar după cod", () => {
    expect(matchesDiscountSearch(code, "")).toBe(true);
    expect(matchesDiscountSearch({ code: "WXYZ-6789", note: null }, "nunti")).toBe(false);
    expect(matchesDiscountSearch({ code: "WXYZ-6789", note: null }, "wxyz")).toBe(true);
  });
});
