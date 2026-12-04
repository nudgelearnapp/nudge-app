import type { Metadata } from 'next'
import LegalPage from '@/components/LegalPage'

export const metadata: Metadata = { title: 'Privacy Policy — Naidge' }

const EMAIL = 'nudgelearn.app@gmail.com'

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="4 December 2026">
      <p>
        Naidge (&quot;we&quot;, &quot;us&quot;) is a study app for Class 9 and 10 students of the ASSEB (SEBA) board, run by
        Aliul Islam, Assam, India. This policy explains what information the Naidge website (learn.naidge.com) and the
        Naidge Android app use, and why. We keep it simple: we collect as little as possible.
      </p>

      <h2>In short</h2>
      <ul>
        <li>You do not need an account. We do not ask for your name, phone number, email or school.</li>
        <li>We do not show ads, and we never sell or share your information with advertisers.</li>
        <li>Questions you ask Naidge are sent to an AI service to get an answer, and are not saved by us.</li>
        <li>Book Questions and Past Papers work without sending anything to us.</li>
      </ul>

      <h2>1. What we use</h2>
      <ul>
        <li>
          <b>Questions you ask (Ask Naidge).</b> The text you type, a photo you choose to send, and the last few messages
          of the conversation are sent to our server and then to Google&apos;s Gemini AI service to create an answer. We
          do not store your questions or photos in a database.
        </li>
        <li>
          <b>Voice.</b> If you use the microphone, your short recording is sent to our server and then to Sarvam AI (an
          Indian speech service) to turn it into text. If you use the &quot;listen&quot; button, the answer text is sent to
          Sarvam AI to turn it into speech. We do not store the recordings.
        </li>
        <li>
          <b>Settings saved on your device.</b> Your chosen class, subject, language and how many free questions you have
          used today are saved in your own browser or app storage (&quot;local storage&quot;). They stay on your device; you
          can clear them by clearing the app or browser data.
        </li>
        <li>
          <b>Basic technical logs.</b> Like every website, our hosting provider (Vercel) briefly records technical
          information such as IP address, device type, time of the request and errors, to keep the service running and
          secure. Our own logs record only technical details (for example which AI model answered and how long it took),
          not your question.
        </li>
      </ul>

      <h2>2. Why we use it</h2>
      <p>
        Only to answer your questions, to keep the free limits fair, to fix problems and to keep the service safe. We do
        not use your information for advertising or profiling.
      </p>

      <h2>3. Who else receives it</h2>
      <ul>
        <li>
          <b>Google (Gemini API)</b> — processes your question and any photo to produce the answer. We use Google&apos;s
          paid API service; under Google&apos;s terms for that service, your content is not used to train Google&apos;s
          models. Google may keep it for a limited time for abuse monitoring.
        </li>
        <li>
          <b>Sarvam AI</b> — converts voice recordings to text and answers to speech, only when you use voice.
        </li>
        <li>
          <b>Vercel</b> — hosts the website and app.
        </li>
        <li>We do not sell, rent or give your information to anyone else, except if the law requires it.</li>
      </ul>

      <h2>4. Students and parents</h2>
      <p>
        Naidge is made for students aged about 13 to 17. We do not ask for personal details. Please do not type your
        full name, phone number, address or other private details into your questions, and do not send photos showing
        faces or personal documents. We encourage parents and guardians to know that their child uses Naidge. A parent
        or guardian can contact us at any time with questions or requests.
      </p>

      <h2>5. How long we keep information</h2>
      <p>
        We do not keep your questions. Settings on your device stay until you clear them. Hosting logs are kept only for
        a short period by our hosting provider.
      </p>

      <h2>6. Your rights</h2>
      <p>
        Under India&apos;s Digital Personal Data Protection Act, 2023 you may ask us what information we hold about you,
        ask us to correct or delete it, or raise a complaint. Because we do not keep accounts or questions, in most cases
        we hold nothing that identifies you. Write to us and we will reply within 30 days.
      </p>

      <h2>7. Future changes</h2>
      <p>
        If we later add features such as login with a phone number, payments or progress reports, we will update this
        policy before launching them and explain what new information is used and why.
      </p>

      <h2>8. Contact and grievance officer</h2>
      <p>
        Aliul Islam, Naidge, Assam, India
        <br />
        Email: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </p>

      <h2>অসমীয়াত চমুকৈ</h2>
      <p>
        Naidge ব্যৱহাৰ কৰিবলৈ একাউণ্টৰ প্ৰয়োজন নাই। আমি তোমাৰ নাম, ফোন নম্বৰ বা ইমেইল নিবিচাৰো। তুমি সোধা প্ৰশ্ন উত্তৰ দিবলৈহে
        Google-ৰ AI লৈ পঠিওৱা হয়, আমি সেয়া সাঁচি নাৰাখো। কোনো বিজ্ঞাপন নাই আৰু তোমাৰ তথ্য কাকো বিক্ৰী নকৰো। কিবা প্ৰশ্ন থাকিলে
        ইমেইল কৰা: {EMAIL}
      </p>
    </LegalPage>
  )
}
