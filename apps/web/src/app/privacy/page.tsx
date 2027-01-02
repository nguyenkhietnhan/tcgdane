import type { Metadata } from "next";
import { ContactLink, LegalPage } from "@/components/legal/LegalPage";
import { PRIVACY_UPDATED, SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: `Privacy policy | ${SITE_TITLE}` };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated={PRIVACY_UPDATED}>
      <p>
        <strong>Who is responsible.</strong> TCGdane, Vietnam, <ContactLink />.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Account:</strong> your email address, a display name if one is given, and your
          password stored only as a hash (not readable). If you sign in with Google, we receive and
          store your Google account identifier, name, email and picture URL, and the access and
          identity tokens that Google issues for the sign-in.
        </li>
        <li>
          <strong>Your collection:</strong> the portfolios, cards, quantities, conditions, purchase
          dates, costs, manual prices and watched cards you enter.
        </li>
        <li>
          <strong>Sign-in session:</strong> a cookie that keeps you signed in, and a short-lived
          cookie during password reset. If you use Google sign-in, another short-lived cookie is
          used while you sign in. We do not store your IP address or browser details in the
          session.
        </li>
        <li>
          <strong>Currency choice:</strong> the currency you pick (USD or VND) is kept in a cookie
          in your browser for up to one year. If you are signed in, it is also saved with your
          account.
        </li>
        <li>
          <strong>Return page:</strong> if a page asks you to sign in and you create an account with
          email, a cookie remembers that page for up to one hour, so we can take you back after you
          verify your email in the same browser.
        </li>
        <li>
          <strong>Recent searches:</strong> your latest 10 searches are saved in your browser so we
          can show them again. They are not saved with your account, and they stay there until you
          choose Clear in the search box or clear your browser data.
        </li>
        <li>
          <strong>Emails:</strong> we send only the mails the service needs: verify your email,
          reset your password, and a notice if you ask to verify an already verified address.
        </li>
        <li>
          <strong>Errors and usage:</strong> we use an error monitor (Sentry) that receives
          technical error reports without personal data, and basic analytics of page views and
          actions without search text, ids or other personal data. The analytics provider is Umami: it
          sets no cookie, and like any web service it receives your IP address and browser name with
          each request.
        </li>
      </ul>
      <p>
        We do <strong>not</strong> sell your data, show ads, or share your collection with other
        users.
      </p>
      <p>
        <strong>Why we use it:</strong> to run your account, show and value your collection, keep
        the service secure and fix errors.
      </p>
      <p>
        <strong>Who handles it for us:</strong> our web host (MatBao, Vietnam), Cloudflare (network
        and image storage), Sentry (error reports), Umami (analytics), Google (only if you choose
        Google sign-in), and Resend (email sending). Your data may be processed in the countries
        where these providers operate.
      </p>
      <p>
        <strong>How long we keep it:</strong> while your account exists.
      </p>
      <p>
        <strong>Deleting your account:</strong> on the Account page you can delete your account.
        This removes your account, portfolios, holdings and watched cards from the live service
        straight away.{" "}
        <strong>
          We also keep backup copies of the database for up to 8 weeks. Those copies still contain
          the data of deleted accounts until they expire, and we do not restore deleted accounts
          from them.
        </strong>{" "}
        After that, the data is gone.
      </p>
      <p>
        <strong>Your rights:</strong> you can ask us at <ContactLink /> to see, correct or delete
        your data, to withdraw your consent, or to restrict or object to how we use it. We reply
        within 2 working days. We then complete a request to see or correct your data within 10
        days, to withdraw consent, restrict or object within 15 days, and to delete your data
        within 20 days. If a request is complex, we may extend that time once, by no more than the
        same number of days, and we tell you why. You can also delete your account yourself.
      </p>
      <p>
        <strong>Children:</strong> the service is not meant for children under 16.
      </p>
      <p>
        <strong>Changes:</strong> if we change this policy we update the date above.
      </p>
    </LegalPage>
  );
}
