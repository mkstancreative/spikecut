import { Link } from 'react-router'
import { brand } from '@/lib/brand'
import { legal } from '@/lib/legal'
import LegalPage, { Mail, type LegalSection } from './LegalPage'

const sections: LegalSection[] = [
  {
    id: 'agreement',
    title: 'The agreement',
    body: (
      <>
        <p>
          These terms are a contract between you and {legal.entity}, which operates {brand.name}. By creating an
          account or using {brand.name} you agree to them, to our <Link to="/privacy">Privacy policy</Link> and to
          our <Link to="/copyright">Copyright &amp; DMCA policy</Link>.
        </p>
        <p>
          If you use {brand.name} for a company or agency, you confirm you’re allowed to accept these terms for it,
          and “you” includes that organisation.
        </p>
      </>
    ),
  },
  {
    id: 'service',
    title: 'What SpikeCut does',
    body: (
      <>
        <p>
          {brand.name} watches the channels you add, finds moments in their videos and streams, renders them as
          captioned vertical clips or cartoon edits, and posts them to the social accounts you connect, on the
          schedule you set.
        </p>
        <p>
          We keep improving the service, so features may change. Some features depend on third-party platforms and
          may be limited, labelled beta or “coming soon”, or stop working if a platform changes its rules.
        </p>
      </>
    ),
  },
  {
    id: 'accounts',
    title: 'Your account',
    body: (
      <ul>
        <li>You must be at least 18 and able to enter a binding contract.</li>
        <li>Give accurate details and keep your password safe. You’re responsible for everything done through your account and workspace.</li>
        <li>Workspace owners decide who joins their workspace and what members can do, and are responsible for their members’ use.</li>
        <li>Tell us straight away at <Mail to={legal.email.support} /> if you think your account has been used without permission.</li>
      </ul>
    ),
  },
  {
    id: 'billing',
    title: 'Plans, credits and payment',
    body: (
      <>
        <ul>
          <li><strong>Plans.</strong> Using {brand.name} needs a paid plan: a Day Pass or a monthly plan. Prices and limits are on the <Link to="/pricing">Pricing</Link> page and are charged in the currency shown at checkout.</li>
          <li><strong>Payment.</strong> Payments are processed by Paystack, and their terms also apply to your payment.</li>
          <li><strong>Day Pass.</strong> A one-off payment that gives 24 hours of access from when it’s paid. It doesn’t renew.</li>
          <li><strong>Monthly plans</strong> renew automatically each month and charge your saved payment method until you cancel. Cancel any time on the Billing page; you keep access until the end of the period you’ve paid for.</li>
          <li><strong>Credits.</strong> Each plan includes clip credits; rendering one clip uses one credit. Unused credits expire at the end of the plan period and have no cash value. If a render fails, its credit is returned automatically.</li>
          <li><strong>Price changes.</strong> We’ll tell you at least 14 days before a price change affects your plan. It applies from your next renewal.</li>
          <li><strong>Refunds.</strong> Payments are non-refundable except where the law requires otherwise, or where a fault on our side stopped you using the service — contact us and we’ll look at it fairly.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'your-content',
    title: 'Your content',
    body: (
      <>
        <p>
          “Your content” means the videos you upload, the links and channels you add, and the clips, captions and
          edits {brand.name} produces for you. As between you and us, you own your content — or it belongs to whoever
          holds the rights to the original footage.
        </p>
        <p>
          You give us a worldwide, non-exclusive, royalty-free licence to host, copy, process, transform and transmit
          your content only as needed to run {brand.name} for you — for example to transcribe a video, render a clip
          or post it to an account you connected. This licence ends when you delete the content, except for copies
          already posted to other platforms or kept in backups for a short time.
        </p>
      </>
    ),
  },
  {
    id: 'rights',
    title: 'Your responsibility for what you clip',
    body: (
      <>
        <p>
          {brand.name} is a tool. <strong>You are responsible for having the rights to clip, edit and post the
          content you use it on.</strong> Before clipping someone else’s videos or streams, you must have the
          creator’s permission — for example through a clipping programme they run or a written agreement — or another
          legal right to use the footage.
        </p>
        <p>
          You must also follow the rules of the platforms you take content from and post to, including any
          requirement to credit the original creator or to label edited or AI-generated content.
        </p>
        <p>
          We don’t review your clips before they’re posted. We act on copyright reports and respect creators’ opt-out
          requests as described in our <Link to="/copyright">Copyright &amp; DMCA policy</Link>. Accounts that
          repeatedly infringe will be closed.
        </p>
      </>
    ),
  },
  {
    id: 'acceptable-use',
    title: 'What you must not do',
    body: (
      <>
        <p>You must not use {brand.name} to:</p>
        <ul>
          <li>infringe copyright, trademarks or other people’s rights, or clip creators on our opt-out list;</li>
          <li>post content that is illegal, sexual content involving minors, harassment, hate speech, or that incites violence;</li>
          <li>impersonate a creator or mislead viewers into thinking you are them or that they endorse you;</li>
          <li>create deceptive edits — for example cutting or animating footage to make someone appear to say or do something they didn’t;</li>
          <li>spam, or post in ways that break the rules of the platforms you post to;</li>
          <li>reverse-engineer, overload or get around the limits or security of {brand.name}, or resell access without our written agreement.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'platforms',
    title: 'Third-party platforms',
    body: (
      <>
        <p>
          {brand.name} works with YouTube, Twitch, TikTok, Instagram, Facebook and other services we don’t control.
          When you connect an account, you also agree to that platform’s terms — for YouTube, the{' '}
          <a href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">YouTube Terms of Service</a>.
        </p>
        <p>
          Platforms can change or withdraw access, reject or remove posts, limit reach, or delay posts. We’re not
          responsible for what they do, and we can’t guarantee a post will go out or perform in any particular way.
        </p>
      </>
    ),
  },
  {
    id: 'ai',
    title: 'Automated and AI features',
    body: (
      <p>
        Moment picking, transcripts, captions and cartoon styles are produced automatically, partly with AI models
        from providers such as Anthropic and fal.ai. Results can be inaccurate or unexpected: captions may mishear
        words and a moment may miss context. Check clips before you schedule them — you’re responsible for what you
        post.
      </p>
    ),
  },
  {
    id: 'ending',
    title: 'Suspension and closing accounts',
    body: (
      <>
        <p>
          You can stop using {brand.name} at any time: cancel your plan on the Billing page and ask us to delete your
          account as described in the <Link to="/privacy#deletion">Privacy policy</Link>.
        </p>
        <p>
          We may suspend or close your account if you break these terms, if we receive repeated valid copyright
          complaints about it, if a payment fails and isn’t fixed, or if the law requires it. Where reasonable we’ll
          warn you first and give you a chance to download your clips. If we stop offering {brand.name} altogether,
          we’ll give at least 30 days’ notice and refund any unused part of a prepaid period.
        </p>
      </>
    ),
  },
  {
    id: 'disclaimers',
    title: 'Disclaimers',
    body: (
      <p>
        {brand.name} is provided “as is” and “as available”. To the extent the law allows, we make no promises that
        it will be uninterrupted, error-free, or that it will detect every moment, produce clips of any particular
        quality, or grow your audience or earnings. Nothing in these terms limits rights you have under consumer law
        that can’t be excluded.
      </p>
    ),
  },
  {
    id: 'liability',
    title: 'Limits on our liability',
    body: (
      <>
        <p>
          To the extent the law allows, we aren’t liable for indirect or consequential losses, lost profits, revenue,
          followers or data, or for what third-party platforms do. Our total liability for any claim relating to{' '}
          {brand.name} is limited to the amount you paid us in the 3 months before the claim arose.
        </p>
        <p>
          These limits don’t apply to liability that can’t be limited by law, such as for fraud or for death or
          personal injury caused by negligence.
        </p>
      </>
    ),
  },
  {
    id: 'indemnity',
    title: 'Claims about your content',
    body: (
      <p>
        If someone makes a claim against us because of content you clipped or posted, or because you broke these
        terms, you agree to cover our reasonable losses and costs from that claim, including legal fees.
      </p>
    ),
  },
  {
    id: 'law',
    title: 'Governing law and disputes',
    body: (
      <p>
        These terms are governed by the laws of {legal.governingLaw}, and its courts have jurisdiction over disputes,
        unless the law where you live gives you the right to bring a claim there. Before going to court, please
        contact us — most problems can be sorted out quickly.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes and contact',
    body: (
      <>
        <p>
          We may update these terms. We’ll change the date at the top and, for significant changes, email you at least
          14 days before they take effect. If you keep using {brand.name} after that, the new terms apply; if you
          don’t agree, cancel your plan before they start.
        </p>
        <p>
          If any part of these terms can’t be enforced, the rest still applies. Questions:{' '}
          <Mail to={legal.email.support} />
          {legal.address && <>, or write to {legal.entity}, {legal.address}</>}.
        </p>
      </>
    ),
  },
]

export default function Terms() {
  return (
    <LegalPage
      path="/terms"
      title="Terms of service"
      intro={
        <p>
          The rules for using {brand.name}. The most important one: you’re responsible for having the rights to the
          content you clip and post.
        </p>
      }
      sections={sections}
    />
  )
}
