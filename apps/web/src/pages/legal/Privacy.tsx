import { Link } from 'react-router'
import { brand } from '@/lib/brand'
import { legal } from '@/lib/legal'
import LegalPage, { Ext, Mail, type LegalSection } from './LegalPage'

const sections: LegalSection[] = [
  {
    id: 'who-we-are',
    title: 'Who we are',
    body: (
      <>
        <p>
          {brand.name} ({brand.domain}) is operated by {legal.entity} (“we”, “us”). We are responsible for the personal
          data described in this policy. Questions about privacy go to <Mail to={legal.email.privacy} />.
        </p>
        <p>
          This policy covers our website, the {brand.name} app and the background services that find moments, render
          clips and post them for you.
        </p>
      </>
    ),
  },
  {
    id: 'what-we-collect',
    title: 'What we collect',
    body: (
      <>
        <h3>Your account</h3>
        <ul>
          <li>Your email address, name and password. Passwords are stored as a one-way hash by our authentication provider; we never see them.</li>
          <li>If you sign in with Google: your Google account’s email, name and profile picture.</li>
          <li>Your workspace name, the members you invite and their roles.</li>
        </ul>
        <h3>What you put into {brand.name}</h3>
        <ul>
          <li>The creators and channels you add, and the video links you paste.</li>
          <li>Videos you upload.</li>
          <li>What we make from them: transcripts, scored moments, rendered clips, cartoon renders, captions and post schedules.</li>
        </ul>
        <h3>Connected social accounts</h3>
        <ul>
          <li>
            When you connect YouTube, Instagram, Facebook or TikTok, we receive access tokens plus the account’s name
            and ID (for example your channel ID or Facebook Page ID). Tokens are encrypted before we store them and are
            never sent to your browser.
          </li>
          <li>For each post: where it went, when, its status and the post ID the platform returns.</li>
        </ul>
        <h3>Billing</h3>
        <ul>
          <li>
            Payments are handled by Paystack. We receive the payment reference, plan, amount, currency, status and
            subscription details. We never receive or store full card numbers or bank details.
          </li>
          <li>Your clip credit balance and how credits were granted and spent.</li>
        </ul>
        <h3>Technical data</h3>
        <ul>
          <li>
            Our hosting and database providers keep standard server logs, which include IP addresses, browser type
            and request times.
          </li>
          <li>
            Your browser stores a sign-in session so you stay logged in, and a few display preferences. We don’t use
            advertising cookies or third-party trackers.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'public-content',
    title: 'Public videos we process',
    body: (
      <>
        <p>
          When you add a creator, we check their public channel for live streams and new uploads using each
          platform’s official API, and download public videos to process them. Those videos can show the creator and
          other people who appear in them.
        </p>
        <p>
          We process this footage only to provide {brand.name} to the user who added it: to find moments and render
          the clips they ask for. We don’t build profiles of the people in it, and we don’t sell or share it. Downloaded
          copies are deleted within hours (see <a href="#retention">How long we keep data</a>).
        </p>
        <p>
          Creators who don’t want to be clipped through {brand.name} can ask to be added to our opt-out list — see{' '}
          <Link to="/copyright#opt-out">Copyright &amp; DMCA</Link>.
        </p>
      </>
    ),
  },
  {
    id: 'how-we-use',
    title: 'How we use data',
    body: (
      <>
        <ul>
          <li><strong>To run the service</strong> — watch the creators you add, find moments, render and store clips, and post them where and when you schedule them.</li>
          <li><strong>To take payment</strong> — process plans and Day Passes, keep your credit balance and send receipts.</li>
          <li><strong>To keep {brand.name} safe</strong> — prevent abuse and fraud, handle copyright reports and enforce our <Link to="/terms">Terms</Link>.</li>
          <li><strong>To support you</strong> — answer your messages and tell you about changes to your account or the service.</li>
          <li><strong>To meet legal duties</strong> — keep financial records and respond to lawful requests.</li>
        </ul>
        <p>
          We rely on these legal grounds: performing our contract with you; our legitimate interest in keeping the
          service secure and working; complying with the law; and your consent where we ask for it (such as
          connecting a social account, which you can undo at any time).
        </p>
        <p>We don’t sell personal data, and we don’t use your videos or clips to train AI models.</p>
      </>
    ),
  },
  {
    id: 'providers',
    title: 'Who we share data with',
    body: (
      <>
        <p>We share data only with the providers that run parts of {brand.name} for us, and only what each needs:</p>
        <ul>
          <li><strong>Supabase</strong> — database, sign-in and file storage.</li>
          <li><strong>Vercel</strong> — hosts the website and app.</li>
          <li><strong>Our processing servers</strong> — download, transcribe and render videos.</li>
          <li><strong>Paystack</strong> — takes payments.</li>
          <li>
            <strong>Anthropic</strong> — receives the transcript of a video (not the video itself) to pick the best
            moments. Anthropic does not use this data to train its models.
          </li>
          <li><strong>fal.ai</strong> — receives your video only when you choose an AI cartoon style in Animate.</li>
          <li>
            <strong>YouTube, Instagram, Facebook and TikTok</strong> — receive the clips, captions and settings you
            schedule, through the accounts you connect.
          </li>
        </ul>
        <p>
          We may also disclose data if the law requires it, to protect people’s rights and safety, or as part of a
          merger or sale of the business, in which case this policy continues to apply.
        </p>
      </>
    ),
  },
  {
    id: 'platform-data',
    title: 'Google, YouTube, Meta and TikTok data',
    body: (
      <>
        <h3>YouTube</h3>
        <p>
          {brand.name} uses YouTube API Services. When you connect a YouTube channel we ask for permission to upload
          videos (<code>youtube.upload</code>) and to read basic channel details (<code>youtube.readonly</code>). We
          use them only to show which channel is connected and to upload the clips you schedule. By connecting
          YouTube you agree to the <Ext href="https://www.youtube.com/t/terms">YouTube Terms of Service</Ext>, and
          Google’s handling of your data is covered by the{' '}
          <Ext href="https://policies.google.com/privacy">Google Privacy Policy</Ext>.
        </p>
        <p>
          {brand.name}’s use and transfer of information received from Google APIs adheres to the{' '}
          <Ext href="https://developers.google.com/terms/api-services-user-data-policy">
            Google API Services User Data Policy
          </Ext>
          , including the Limited Use requirements. We don’t use Google user data for advertising, we don’t sell it,
          and no person reads it except where you ask us to for support, for security, or where the law requires.
        </p>
        <h3>Instagram and Facebook</h3>
        <p>
          When you connect Instagram or a Facebook Page we ask to see your Pages and linked Instagram business
          accounts and to publish to them. We use this only to post the clips you schedule.
        </p>
        <h3>TikTok</h3>
        <p>
          When you connect TikTok we ask for your basic profile (<code>user.info.basic</code>) and permission to post
          videos (<code>video.publish</code>), used only to show the connected account and post the clips you schedule.
        </p>
        <h3>Disconnecting</h3>
        <p>
          You can disconnect any account on the Accounts page in the app; we then delete its stored tokens. You can
          also revoke access from the platform itself:{' '}
          <Ext href="https://myaccount.google.com/permissions">Google</Ext>,{' '}
          <Ext href="https://www.facebook.com/settings?tab=business_tools">Facebook</Ext> or TikTok’s{' '}
          <em>Settings → Security → Manage app permissions</em>.
        </p>
      </>
    ),
  },
  {
    id: 'retention',
    title: 'How long we keep data',
    body: (
      <ul>
        <li><strong>Downloaded source videos</strong> — deleted from our processing servers within 6 hours.</li>
        <li><strong>Live stream recordings</strong> — kept as a rolling buffer of at most 2 hours while the stream runs, then deleted.</li>
        <li><strong>Videos you upload, transcripts, moments and clips</strong> — until you delete them or your account.</li>
        <li><strong>Social account tokens</strong> — until you disconnect the account or delete your account.</li>
        <li><strong>Payment records</strong> — as long as tax and accounting law requires, usually 6 years.</li>
        <li><strong>Server logs</strong> — kept by our providers for a limited period, typically up to 30 days.</li>
      </ul>
    ),
  },
  {
    id: 'deletion',
    title: 'Deleting your data',
    body: (
      <>
        <p>
          You can delete individual videos and clips in the app at any time; their files are removed from storage
          straight away.
        </p>
        <p>
          To delete your whole account, email <Mail to={legal.email.privacy} /> from the address you signed up with.
          We’ll confirm, then delete your account, workspace content and connected-account tokens within 30 days,
          keeping only the payment records the law requires. This also covers data we received through Facebook or
          Instagram login.
        </p>
      </>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your rights',
    body: (
      <>
        <p>Depending on where you live, you have the right to:</p>
        <ul>
          <li>ask for a copy of the personal data we hold about you;</li>
          <li>have it corrected or deleted;</li>
          <li>object to or restrict how we use it;</li>
          <li>receive it in a portable format;</li>
          <li>withdraw consent you’ve given, such as a connected account.</li>
        </ul>
        <p>
          Email <Mail to={legal.email.privacy} /> and we’ll reply within 30 days. If you’re unhappy with our answer
          you can complain to the <Ext href={legal.regulator.url}>{legal.regulator.name}</Ext> or the data-protection
          authority where you live.
        </p>
      </>
    ),
  },
  {
    id: 'transfers-security',
    title: 'Where data is stored and how it’s protected',
    body: (
      <>
        <p>
          Our providers run servers in several countries, so your data may be processed outside the country you live
          in. We use providers that commit to appropriate safeguards for these transfers.
        </p>
        <p>
          Data is encrypted in transit. Social account tokens are additionally encrypted at rest, and database access
          rules keep each workspace’s data visible only to its members. No system is perfectly secure; if a breach
          affects your data we’ll tell you and the relevant authorities as the law requires.
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    body: (
      <p>
        {brand.name} is for people aged 18 and over. We don’t knowingly collect data from children; if you think a
        child has signed up, contact us and we’ll delete the account.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes and contact',
    body: (
      <p>
        We’ll update the date at the top when this policy changes, and email you about significant changes before
        they take effect. Questions: <Mail to={legal.email.privacy} />
        {legal.address && <>, or write to {legal.entity}, {legal.address}</>}.
      </p>
    ),
  },
]

export default function Privacy() {
  return (
    <LegalPage
      path="/privacy"
      title="Privacy policy"
      intro={
        <p>
          What {brand.name} collects, why, who it’s shared with and how long we keep it. The short version: we use
          your data to run the service, we don’t sell it, and source footage is deleted within hours.
        </p>
      }
      sections={sections}
    />
  )
}
