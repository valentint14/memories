"use client";

import "@/lib/card/card.css";
import { useActionState, useState } from "react";
import { shipPrintOrderForm, type ShipState } from "@/lib/actions/print-orders";
import type { PrintOrderRow } from "@/lib/admin/print-orders";
import { pdfFileName, sheet } from "@/lib/card/layout";
import { downloadBlob, sheetPdf } from "@/lib/card/pdf";
import { formatDateTime, formatMoney, t } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { SheetActions } from "../ui/SheetActions";

/** PDF-ul de tipar al comenzii: designul salvat, codul QR al evenimentului, cu 3 mm de tăiere. */
function PrintPdfButton({ order, domain }: { order: PrintOrderRow; domain: string }) {
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const { design, qrSvg } = order;
  if (design === null || qrSvg === null) return null;
  async function onClick() {
    if (design === null || qrSvg === null) return;
    setState("busy");
    try {
      const page = sheet({ design, format: order.format, mode: "tipografie", background: order.background, qrSvg, domain });
      const pdf = await sheetPdf(page.html, `cq-foaie${order.format === "7x9" ? " cq-mic" : ""}`, page.page);
      downloadBlob(pdf, pdfFileName(design.name, order.format, "tipografie"));
      setState("idle");
    } catch {
      setState("error");
    }
  }
  return (
    <>
      {state === "error" && <span className={ui.fieldError}>{t("card.downloadFailed")}</span>}
      <button
        type="button"
        disabled={state === "busy"}
        onClick={() => {
          void onClick();
        }}
        className={ui.buttonSecondary}
      >
        {state === "busy" ? t("card.downloading") : t("admin.print.pdf")}
      </button>
    </>
  );
}

function ShipForm({ orderId }: { orderId: string }) {
  const [state, action, pending] = useActionState<ShipState, FormData>(shipPrintOrderForm, { status: "idle" });
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="orderId" value={orderId} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`awb-${orderId}`} className={ui.label}>
          {t("admin.print.tracking")}
        </label>
        <input id={`awb-${orderId}`} name="tracking" maxLength={120} autoComplete="off" className={`${ui.input} ${ui.data}`} />
      </div>
      <SheetActions status={state.status === "error" && <p role="alert" className={ui.fieldError}>{t(`errors.${state.error}`)}</p>}>
        <button type="submit" disabled={pending} className={ui.buttonPrimary}>
          {t("admin.print.ship")}
        </button>
      </SheetActions>
    </form>
  );
}

const STAMP: Record<PrintOrderRow["status"], string> = {
  paid: "border-accent text-accent",
  shipped: "border-success text-success",
  refund_due: "border-danger text-danger",
};

/**
 * Comenzile Krafted (006): fiecare cu datele cartonașului și ale livrării; cele plătite au PDF-ul de
 * tipar (făcut în browser, din designul salvat) și marcarea ca expediată, cu AWB-ul.
 */
export function PrintOrdersSheet({ orders, domain }: { orders: PrintOrderRow[]; domain: string }) {
  if (orders.length === 0) return <p className={ui.notice}>{t("admin.print.empty")}</p>;
  return (
    <ul className="flex flex-col gap-4">
      {orders.map((o) => (
        <li key={o.id} className={ui.sheet} data-testid="print-order">
          <div className={ui.sheetBar}>
            <span className="truncate">{o.eventName ?? t("admin.detail.none")}</span>
            <span className={`inline-flex shrink-0 items-center border px-2 py-0.5 ${STAMP[o.status]}`}>{t(`admin.print.status.${o.status}`)}</span>
          </div>
          <div className={ui.sheetBody}>
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[max-content_1fr]">
              <dt className="text-ink-muted">{t("admin.print.card")}</dt>
              <dd>
                {t("admin.print.cardValue", {
                  quantity: o.quantity,
                  format: t(`card.format.${o.format}`),
                  background: t(`card.background.${o.background}`).toLowerCase(),
                  variant: o.design ? t(`card.variant.${o.design.variant}`) : "—",
                })}
              </dd>
              <dt className="text-ink-muted">{t("admin.print.amount")}</dt>
              <dd className={ui.data}>
                {formatMoney(o.amountMinor)} · {o.paidAt === null ? "—" : formatDateTime(o.paidAt)}
                {o.refundedMinor > 0 && ` · ${t("admin.print.refunded", { amount: formatMoney(o.refundedMinor) })}`}
                {o.disputed && ` · ${t("admin.print.disputed")}`}
              </dd>
              <dt className="text-ink-muted">{t("admin.print.organizer")}</dt>
              <dd className="break-all">{o.organizerEmail ?? "—"}</dd>
              <dt className="text-ink-muted">{t("admin.print.shipTo")}</dt>
              <dd>
                {o.shipping.join(", ") || "—"}
                {o.phone !== null && <span className={`${ui.data} block`}>{o.phone}</span>}
                {o.notes !== null && <span className="block text-ink-muted">{o.notes}</span>}
              </dd>
              {o.status === "shipped" && (
                <>
                  <dt className="text-ink-muted">{t("admin.print.shippedAt")}</dt>
                  <dd className={ui.data}>
                    {o.shippedAt === null ? "—" : formatDateTime(o.shippedAt)}
                    {o.tracking !== null && ` · AWB ${o.tracking}`}
                  </dd>
                </>
              )}
            </dl>
            {o.status === "paid" && (
              <>
                <SheetActions>
                  <PrintPdfButton order={o} domain={domain} />
                </SheetActions>
                <ShipForm orderId={o.id} />
              </>
            )}
            {o.status === "refund_due" && <p className={ui.caution}>{t("admin.print.refundDue")}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
