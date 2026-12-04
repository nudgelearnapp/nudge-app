import type { Metadata } from 'next'
import LegalPage from '@/components/LegalPage'

export const metadata: Metadata = { title: 'Terms of Service — Naidge' }

const EMAIL = 'nudgelearn.app@gmail.com'

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="4 December 2026">
      <p>
        These terms apply to the Naidge website (learn.naidge.com) and the Naidge Android app, run by Aliul Islam,
        Assam, India (&quot;Naidge&quot;, &quot;we&quot;). By using Naidge you agree to them. If you are under 18, please
        use Naidge with the knowledge of a parent or guardian.
      </p>

      <h2>1. What Naidge is</h2>
      <p>
        Naidge helps Class 9 and 10 ASSEB (SEBA) students study: answers to textbook questions, past exam papers with
        answers, and an AI tutor (Ask Naidge) that explains doubts in Assamese, English or Hindi. Naidge is an
        independent study aid. It is not made by, approved by or connected with ASSEB, SEBA or any government body.
      </p>

      <h2>2. Answers may contain mistakes</h2>
      <p>
        Stored answers and AI answers are prepared carefully but can still be wrong or incomplete. AI answers in
        particular can contain errors. Always check important answers with your textbook and your teachers. Naidge does
        not guarantee any marks or exam result.
      </p>

      <h2>3. Free use and limits</h2>
      <p>
        Book Questions and Past Papers are free. Ask Naidge has a free limit on the number of questions. We may change
        these limits, add paid plans or change features in the future. If paid plans are introduced, their price and
        terms will be shown clearly before you pay.
      </p>

      <h2>4. Fair use</h2>
      <ul>
        <li>Use Naidge for studying. Do not use it to cheat in exams or tests.</li>
        <li>Do not send harmful, abusive or illegal content, or photos of other people.</li>
        <li>Do not try to break, overload, copy or misuse the service, or get around the free limits.</li>
      </ul>
      <p>We may block access for anyone who misuses the service.</p>

      <h2>5. Content</h2>
      <p>
        Textbook questions and exam questions belong to their respective publishers and boards and are used for
        educational reference. Naidge&apos;s own explanations, design, name and logo belong to Naidge. You may use them
        for your own study, but not copy or resell them.
      </p>

      <h2>6. Availability</h2>
      <p>
        We try to keep Naidge running at all times, but it may sometimes be slow or unavailable, for example when the AI
        service is busy. We may change or stop parts of the service.
      </p>

      <h2>7. Liability</h2>
      <p>
        Naidge is provided &quot;as is&quot;. To the extent allowed by law, we are not responsible for any loss arising from
        using Naidge or relying on its answers.
      </p>

      <h2>8. Privacy</h2>
      <p>
        How we handle information is explained in our <a href="/privacy">Privacy Policy</a>.
      </p>

      <h2>9. Changes and law</h2>
      <p>
        We may update these terms; the date above shows the latest version. These terms are governed by the laws of
        India, and the courts of Kamrup (Metro), Assam have jurisdiction.
      </p>

      <h2>10. Contact</h2>
      <p>
        Aliul Islam, Naidge, Assam, India
        <br />
        Email: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </p>
    </LegalPage>
  )
}
