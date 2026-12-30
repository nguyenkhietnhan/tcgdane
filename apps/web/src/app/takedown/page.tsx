import type { Metadata } from "next";
import { ContactLink, LegalPage } from "@/components/legal/LegalPage";
import { SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: `Takedown and contact | ${SITE_TITLE}` };

export default function TakedownPage() {
  return (
    <LegalPage title="Takedown and contact">
      <p>
        If you own rights in a card image, set logo or other material shown on TCG Dane and want it
        removed, or if you have any other question or problem, write to{" "}
        <strong>
          <ContactLink />
        </strong>
        .
      </p>
      <p>
        Please tell us: who you are, what material (the page address helps), why you say it is
        yours, and how to reach you. We will answer, and we can remove an image or a logo quickly
        (it is replaced by a placeholder or a text label) while we look at your request.
      </p>
    </LegalPage>
  );
}
