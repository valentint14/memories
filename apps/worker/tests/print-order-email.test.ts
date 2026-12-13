import { describe, expect, it } from "vitest";
import { printOrderAdminEmail, printOrderCustomerEmail } from "../src/email/templates/comanda-cartonase.ts";

// Emailurile comenzilor de cartonașe Krafted by AVIFY (006).
const ORDER = {
  eventName: "Nunta <b>Ana</b>",
  quantity: 80,
  format: "a6" as const,
  background: "crem" as const,
  amountMinor: 7500,
  shipping: ["Maria Pop", "Str. Florilor 1", "Cluj-Napoca", "Cluj", "400000"],
};

describe("printOrderCustomerEmail", () => {
  it("comanda plătită: cantitatea, suma, adresa și linkul paginii", () => {
    const mail = printOrderCustomerEmail("paid", { ...ORDER, tracking: null, pageUrl: "http://localhost:3000/events/e1/cartonas" });
    expect(mail.subject).toBe("Comanda de cartonașe pentru „Nunta <b>Ana</b>” a fost primită");
    expect(mail.text).toContain("80 cartonașe");
    expect(mail.text).toMatch(/75,00\sRON/);
    expect(mail.text).toContain("Str. Florilor 1, Cluj-Napoca");
    expect(mail.text).toContain("în 5 zile lucrătoare de la plată");
    expect(mail.html).not.toContain("<b>Ana</b>");
  });

  it("comanda expediată: AWB-ul", () => {
    const mail = printOrderCustomerEmail("shipped", { ...ORDER, tracking: "AWB123", pageUrl: "http://localhost:3000/events/e1/cartonas" });
    expect(mail.text).toContain("AWB123");
    expect(mail.subject).toContain("au plecat spre tine");
  });
});

describe("printOrderAdminEmail", () => {
  it("de tipărit și de rambursat, cu telefonul pentru curier", () => {
    const input = { ...ORDER, organizerEmail: "ana@example.test", phone: "0722123456", reference: "pi_1", adminUrl: "http://localhost:3000/admin/print-orders" };
    expect(printOrderAdminEmail("paid", input).subject).toBe("Comandă Krafted de tipărit: Nunta <b>Ana</b>");
    expect(printOrderAdminEmail("refund_due", input).text).toContain("Rambursează plata");
    expect(printOrderAdminEmail("paid", input).text).toContain("0722123456");
    expect(printOrderAdminEmail("paid", input).text).toContain("5 zile lucrătoare");
  });
});
