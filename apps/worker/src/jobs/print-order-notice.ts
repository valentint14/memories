import { config } from "../config.ts";
import { query } from "../db.ts";
import { printOrderAdminEmail, printOrderCustomerEmail } from "../email/templates/comanda-cartonase.ts";
import { sendMail } from "../email/transport.ts";
import { log } from "../log.ts";
import type { JobHandler, JobMessage } from "./types.ts";

type Message = Extract<JobMessage, { type: "print_order_notice" }>;

/**
 * Emailurile unei comenzi de cartonașe Krafted (006): plătită → organizatorului și echipei de tipar;
 * expediată → organizatorului; de rambursat sau contestată → administratorilor.
 */
export const printOrderNotice: JobHandler<Message> = {
  async run({ order_id: orderId, kind }) {
    const [order] = await query<{
      event_id: string | null;
      event_name: string | null;
      organizer_email: string | null;
      quantity: number;
      card_format: "a6" | "7x9";
      background: "alb" | "crem";
      amount_minor: string;
      tracking: string | null;
      ship_name: string | null;
      ship_phone: string | null;
      ship_address: string | null;
      ship_city: string | null;
      ship_county: string | null;
      ship_postal_code: string | null;
      reference: string | null;
    }>(
      `select event_id, event_name, organizer_email::text, quantity, card_format, background, amount_minor, tracking,
              ship_name, ship_phone, ship_address, ship_city, ship_county, ship_postal_code,
              coalesce(stripe_payment_intent_id, stripe_session_id) as reference
         from public.print_orders where id = $1`,
      [orderId],
    );
    // Comenzile anonimizate nu mai au destinatar sau adresă.
    if (!order || order.organizer_email === null) return;

    const mail = {
      eventName: order.event_name ?? "—",
      quantity: order.quantity,
      format: order.card_format,
      background: order.background,
      amountMinor: Number(order.amount_minor),
      shipping: [order.ship_name, order.ship_address, order.ship_city, order.ship_county, order.ship_postal_code].filter(
        (v): v is string => v !== null && v !== "",
      ),
    };

    if (kind === "paid" || kind === "shipped") {
      const pageUrl = new URL(`/events/${order.event_id ?? ""}/cartonas`, config.appUrl).toString();
      await sendMail({ to: order.organizer_email, ...printOrderCustomerEmail(kind, { ...mail, tracking: order.tracking, pageUrl }) });
    }
    if (kind !== "shipped") {
      let recipients = config.adminNotifyEmails;
      if (recipients.length === 0) {
        const admins = await query<{ email: string }>(
          "select u.email from public.platform_admins p join auth.users u on u.id = p.user_id where u.email is not null",
        );
        recipients = admins.map((a) => a.email);
      }
      if (recipients.length === 0) {
        log.warn({ job: "print_order_notice", order_id: orderId }, "niciun administrator de anunțat");
      } else {
        const adminMail = printOrderAdminEmail(kind, {
          ...mail,
          organizerEmail: order.organizer_email,
          phone: order.ship_phone ?? "—",
          reference: order.reference ?? "—",
          adminUrl: new URL("/admin/print-orders", config.appUrl).toString(),
        });
        await sendMail({ to: recipients.join(", "), ...adminMail });
      }
    }
    log.info({ job: "print_order_notice", order_id: orderId, kind, result: "sent" }, "comanda de cartonașe anunțată");
  },
};
