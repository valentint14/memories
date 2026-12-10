import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/nav/SiteHeader";
import { AcceptTermsGate } from "@/components/self-service/AcceptTermsGate";
import { currentLegalVersions } from "@/lib/legal";
import { t } from "@/lib/i18n";
import { serverSupabase } from "@/lib/supabase/server";
import { ui } from "@/lib/ui";

/** Zona organizatorului: cere autentificare (FR-008, FR-009). */
export default async function EventsLayout({ children }: { children: ReactNode }) {
  const supabase = await serverSupabase();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login?next=/events");
  // Sesiunea de admin înlocuiește în browser pe cea de organizator: spunem de ce lipsesc evenimentele.
  const [{ data: isAdminUser }, { data: mustAccept }] = await Promise.all([
    supabase.rpc("is_platform_admin_user"),
    supabase.rpc("organizer_must_accept_terms"),
  ]);
  // Clientul invitat de administrator nu a trecut prin formularul public: acceptă termenii înainte să vadă evenimentul.
  const gate = mustAccept === true && isAdminUser !== true ? await currentLegalVersions() : null;

  return (
    <div className="flex-1">
      <SiteHeader context="organizer" email={data.user.email ?? null} isAdmin={isAdminUser === true} />
      <main id="continut" className={ui.pageColumn}>
        {isAdminUser === true && (
          <p role="status" className={ui.caution}>
            {t("organizer.adminSession", { email: data.user.email ?? "" })}
          </p>
        )}
        {gate === null ? <div>{children}</div> : <AcceptTermsGate termsVersion={gate.terms} privacyVersion={gate.privacy} />}
      </main>
    </div>
  );
}
