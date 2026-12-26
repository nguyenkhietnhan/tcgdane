import type { Metadata } from "next";
import Link from "next/link";
import { ContactLink, LegalPage } from "@/components/legal/LegalPage";
import { LEGAL_UPDATED, SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: `Terms of use | ${SITE_TITLE}` };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated={LEGAL_UPDATED}>
      <h2>1. Who we are</h2>
      <p>
        TCG Dane (&quot;we&quot;, &quot;the service&quot;) is run by TCGdane in Vietnam. Write to us
        at <ContactLink />.
      </p>
      <h2>2. What the service is</h2>
      <p>
        TCG Dane is a tool to track a Pokémon trading card collection and see its estimated value.
        It is free.
      </p>
      <h2>3. Your account</h2>
      <p>
        You need an account to save a collection. You sign in with Google, or with an email address
        and password after verifying the email. You are responsible for your password and for what
        happens under your account. Give us a real email address that you control. You may delete
        your account at any time on the Account page.
      </p>
      <h2>4. Your content</h2>
      <p>
        The cards, quantities, costs and notes you enter are yours. You give us permission to store
        and show them to you, and nothing more. Your collection is private to you; we do not show it
        to other users.
      </p>
      <h2>5. Prices are estimates</h2>
      <p>
        Prices come from third parties (TCGCSV, which republishes TCGplayer prices, and TCGdex) and
        are converted from US dollars to Vietnamese dong with a daily exchange rate. They are
        estimates, may be missing or out of date, and are <strong>not</strong> an offer to buy or
        sell, a valuation or financial advice. Do not rely on them for a purchase, a sale, insurance
        or tax. A price you type in yourself is your own figure.
      </p>
      <h2>6. Card data and images</h2>
      <p>
        Card information and images come from TCGdex. Card images, names, set logos and artwork
        belong to The Pokémon Company, Nintendo, Creatures Inc., Game Freak and their licensors.
        Pokémon and related names are their trademarks. TCG Dane is a fan-made tool and is{" "}
        <strong>not</strong> produced, endorsed, supported or affiliated with any of them, with
        TCGplayer or with TCGdex.
      </p>
      <h2>7. Acceptable use</h2>
      <p>
        Do not try to break, overload or scrape the service, access other people&apos;s data, or use
        it to break the law. We may suspend an account that does.
      </p>
      <h2>8. Availability and changes</h2>
      <p>
        We do our best but the service is provided &quot;as is&quot;, without promises that it is
        always available, error-free or that data will never be lost. We may change or stop
        features, and we may update these terms; the date above shows the latest version. If you
        keep using the service after a change, you accept it.
      </p>
      <h2>9. Liability</h2>
      <p>
        To the extent the law allows, we are not liable for losses that come from using the service,
        including decisions based on prices shown. Nothing in these terms limits rights you have by
        law that cannot be limited.
      </p>
      <h2>10. Takedown requests</h2>
      <p>
        If you own rights in material on the service (for example an image or a logo) and want it
        removed, see the <Link href="/takedown">Takedown page</Link>.
      </p>
      <h2>11. Law</h2>
      <p>These terms follow the laws of Vietnam.</p>
    </LegalPage>
  );
}
