import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CardDesigner, type PrintOrderView } from "@/components/card/CardDesigner";
import { qrSvg } from "@/lib/admin/qr";
import type { GuestCardDesign } from "@/lib/card/guest-card";
import { cardDesignSchema } from "@/lib/validation/card";
import { t } from "@/lib/i18n";
import { getOrganizerEvent } from "@/lib/organizer/media";
import { uploadUrlForOrganizer } from "@/lib/organizer/qr";
import { serverEnv } from "@/lib/server-env";
import { confirmReturnedPrintSession } from "@/lib/stripe/return";
import { serverSupabase } from "@/lib/supabase/server";
import { ui } from "@/lib/ui";

export const metadata: Metadata = { title: "Cartonașul cu cod QR" };

/** „2027-06-12” → „12.06.2027”, data scrisă pe cartonaș. */
function cardDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-");
  return y && m && d ? `${d}.${m}.${y}` : "";
}

/**
 * Cartonașul cu codul QR (006): doar pentru evenimentele plătite și active, cu codul evenimentului
 * deja pus. Organizatorul descarcă PDF-ul sau comandă cartonașele tipărite prin Krafted by AVIFY.
 */
export default async function CardPage({
  params,
  searchParams,
}: {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ comanda?: string }>;
}) {
  const { eventId } = await params;
  const { comanda } = await searchParams;
  // Întoarcerea din Stripe Checkout: sesiunea se verifică direct la Stripe, ca la plata evenimentului.
  const returned = comanda !== undefined && comanda !== "anulata" ? comanda : null;
  if (returned !== null) await confirmReturnedPrintSession(eventId, returned);
  const event = await getOrganizerEvent(eventId);
  if (!event) notFound();

  const back = (
    <Link href={`/events/${eventId}`} className={`${ui.link} text-sm`}>
      {t("card.back")}
    </Link>
  );
  const active = event.status === "active" && event.purgeAt !== null && Date.parse(event.purgeAt) > Date.now();
  if (!active) {
    return (
      <div className="flex flex-col gap-6">
        {back}
        <h1 className={ui.pageTitle}>{t("card.pageTitle")}</h1>
        <p role="status" className={ui.notice}>
          {t("card.notActive")}
        </p>
      </div>
    );
  }

  const supabase = await serverSupabase();
  const [svg, { data: orders }, { data: designs }] = await Promise.all([
    uploadUrlForOrganizer(eventId).then(qrSvg),
    supabase.rpc("organizer_print_order", { p_event_id: eventId }),
    supabase.rpc("organizer_card_design", { p_event_id: eventId }),
  ]);
  const savedRow = designs?.[0];
  const savedDesign = savedRow ? cardDesignSchema.safeParse(savedRow.design) : null;
  const saved: GuestCardDesign | null =
    savedRow && savedDesign?.success ? { design: savedDesign.data, background: savedRow.background === "crem" ? "crem" : "alb" } : null;
  const last = orders?.[0];
  const order: PrintOrderView | null = last
    ? {
        status: last.status,
        format: last.card_format === "7x9" ? "7x9" : "a6",
        background: last.background === "crem" ? "crem" : "alb",
        quantity: last.quantity,
        shippedAt: last.shipped_at,
        tracking: last.tracking,
      }
    : null;
  const notice =
    comanda === "anulata"
      ? t("card.order.cancelled")
      : returned !== null
        ? order?.status === "paid" || order?.status === "shipped"
          ? t("card.order.received")
          : t("card.order.returnConfirming")
        : null;

  return (
    <div className="flex flex-col gap-6">
      {back}
      <header className="flex flex-col gap-3">
        <h1 className={ui.pageTitle}>{t("card.pageTitle")}</h1>
        <p className="leading-relaxed text-ink-muted">{t("card.intro")}</p>
      </header>
      {notice !== null && (
        <p role="status" className={ui.notice}>
          {notice}
        </p>
      )}
      <CardDesigner
        eventId={eventId}
        qrSvg={svg}
        domain={new URL(serverEnv.appUrl).host}
        defaultName={event.name ?? ""}
        defaultDate={cardDate(event.eventDate)}
        retentionMonths={event.retentionMonths}
        order={order}
        saved={saved}
      />
    </div>
  );
}
