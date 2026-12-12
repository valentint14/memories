import type { Metadata } from "next";
import { PrintOrdersSheet } from "@/components/admin/PrintOrdersSheet";
import { StatBand } from "@/components/ui/StatBand";
import { requireAdminPage } from "@/lib/admin/guard";
import { listPrintOrders } from "@/lib/admin/print-orders";
import { formatMoney, t } from "@/lib/i18n";
import { serverEnv } from "@/lib/server-env";
import { ui } from "@/lib/ui";

export const metadata: Metadata = { title: "Comenzi Krafted" };

/** Comenzile de cartonașe tipărite de Krafted by AVIFY (006): de tipărit, expediate, de rambursat. */
export default async function AdminPrintOrdersPage() {
  await requireAdminPage();
  const orders = await listPrintOrders();
  const toPrint = orders.filter((o) => o.status === "paid");
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className={ui.pageTitle}>{t("admin.print.title")}</h1>
        <p className="max-w-2xl leading-relaxed text-ink-muted">{t("admin.print.intro")}</p>
      </header>
      <StatBand
        label={t("admin.print.stats")}
        stats={[
          { label: t("admin.print.stat.toPrint"), value: String(toPrint.length), accent: toPrint.length > 0 },
          { label: t("admin.print.stat.cards"), value: String(toPrint.reduce((sum, o) => sum + o.quantity, 0)) },
          { label: t("admin.print.stat.shipped"), value: String(orders.filter((o) => o.status === "shipped").length) },
          { label: t("admin.print.stat.revenue"), value: formatMoney(orders.filter((o) => o.status !== "refund_due").reduce((s, o) => s + o.amountMinor - o.refundedMinor, 0)) },
        ]}
      />
      <PrintOrdersSheet orders={orders} domain={new URL(serverEnv.appUrl).host} />
    </div>
  );
}
