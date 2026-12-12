import { activationReminder } from "./activation-reminder.ts";
import { adminActivationNotice } from "./admin-activation-notice.ts";
import { adminPaymentNotice } from "./admin-payment-notice.ts";
import { authEmail } from "./auth-email.ts";
import { authRotate } from "./auth-rotate.ts";
import { buildArchive } from "./build-archive.ts";
import { clientEventNotice } from "./client-event-notice.ts";
import { deleteArchive } from "./delete-archive.ts";
import { deleteOrganizerUser } from "./delete-organizer-user.ts";
import { expireEvent } from "./expire-event.ts";
import { paymentConfirmation } from "./payment-confirmation.ts";
import { printOrderNotice } from "./print-order-notice.ts";
import { processMedia } from "./process.ts";
import { purgeEvent } from "./purge-event.ts";
import { purgeMedia } from "./purge-media.ts";
import { retentionNotice } from "./retention-notice.ts";
import type { Registry } from "./types.ts";

/** Toate joburile din coada `media_jobs` (contracts/worker-jobs.md). */
export const registry: Registry = {
  process: processMedia,
  build_archive: buildArchive,
  delete_archive: deleteArchive,
  purge_media: purgeMedia,
  purge_event: purgeEvent,
  expire_event: expireEvent,
  delete_organizer_user: deleteOrganizerUser,
  retention_notice: retentionNotice,
  auth_email: authEmail,
  auth_rotate: authRotate,
  admin_activation_notice: adminActivationNotice,
  payment_confirmation: paymentConfirmation,
  client_event_notice: clientEventNotice,
  admin_payment_notice: adminPaymentNotice,
  print_order_notice: printOrderNotice,
  activation_reminder: activationReminder,
};
