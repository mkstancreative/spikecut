import { Link } from 'react-router'
import { brand } from '@/lib/brand'
import { legal } from '@/lib/legal'
import LegalPage, { Mail, type LegalSection } from './LegalPage'

const sections: LegalSection[] = [
  {
    id: 'our-approach',
    title: 'Our approach',
    body: (
      <>
        <p>
          {brand.name} helps clippers turn long videos and streams into short clips. Much of that footage belongs to
          creators, and we take their rights seriously. Our <Link to="/terms#rights">Terms</Link> require users to
          have the creator’s permission or another legal right before clipping their content.
        </p>
        <p>We give creators and rights holders three ways to act:</p>
        <ul>
          <li><strong>Report a clip</strong> that infringes your copyright, and we’ll remove it from {brand.name}.</li>
          <li><strong>Opt out</strong> so your channels can’t be added to {brand.name} at all.</li>
          <li><strong>Report a repeat infringer</strong>, whose account we’ll close.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'where-clips-live',
    title: 'Where clips live',
    body: (
      <>
        <p>
          Clips are rendered and stored in {brand.name}, then posted by our users to their own accounts on YouTube,
          TikTok, Instagram and Facebook. Once posted, a clip is hosted by that platform under the user’s account.
        </p>
        <ul>
          <li>We can remove the clip from {brand.name}, cancel any posts still scheduled, and act against the user’s {brand.name} account.</li>
          <li>We can’t delete a post from someone else’s YouTube, TikTok, Instagram or Facebook account. For a clip that’s already published, also report it to that platform with its own copyright form — it’s usually the fastest way to get it taken down.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'report',
    title: 'Report copyright infringement',
    body: (
      <>
        <p>
          Send your notice to <Mail to={legal.email.copyright} /> with the subject “Copyright notice”. To let us act
          quickly, include:
        </p>
        <ol>
          <li>Your name, and your physical or electronic signature (typing your full name is fine).</li>
          <li>The work you own — for example a link to your channel, stream or original video.</li>
          <li>The clip you’re reporting — a link to the published post, or the account that posted it and enough detail for us to find it.</li>
          <li>Your address, phone number and email address.</li>
          <li>A statement that you believe in good faith that the use is not authorised by you, your agent or the law.</li>
          <li>
            A statement that the information in your notice is accurate and, under penalty of perjury, that you own
            the rights or are authorised to act for the owner.
          </li>
        </ol>
        <p>
          This follows the notice requirements of the US Digital Millennium Copyright Act (DMCA); we handle notices
          from any country the same way.
        </p>
      </>
    ),
  },
  {
    id: 'what-happens',
    title: 'What happens next',
    body: (
      <>
        <p>When we receive a complete notice, we aim to act within 2 business days:</p>
        <ul>
          <li>we remove the clip from {brand.name} and cancel any of its scheduled posts;</li>
          <li>we tell the user who made it and give them a copy of the notice, which may include your name and contact details;</li>
          <li>we record a strike against their account.</li>
        </ul>
        <p>
          If a notice is missing details, we’ll ask you for them. Sending a notice that knowingly misrepresents that
          something infringes can make you liable for damages, so please check fair use and similar exceptions first.
        </p>
      </>
    ),
  },
  {
    id: 'counter-notice',
    title: 'Counter-notices',
    body: (
      <>
        <p>
          If your clip was removed and you believe that was a mistake — for example you have the creator’s permission
          — you can send a counter-notice to <Mail to={legal.email.copyright} /> with the subject “Counter-notice”,
          including:
        </p>
        <ol>
          <li>Your name, address, phone number and signature.</li>
          <li>The clip that was removed.</li>
          <li>A statement, under penalty of perjury, that you believe in good faith it was removed by mistake or misidentification.</li>
          <li>A statement that you consent to the jurisdiction of the courts where you live (or, if outside the US, any place we may be found), and that you’ll accept service of legal process from the person who sent the original notice.</li>
        </ol>
        <p>
          We’ll forward it to the person who reported the clip. Unless they tell us within 10 to 14 business days that
          they’ve started court action, we may restore the clip in {brand.name}.
        </p>
      </>
    ),
  },
  {
    id: 'repeat-infringers',
    title: 'Repeat infringers',
    body: (
      <p>
        We close the accounts of users who repeatedly infringe. An account that gets three valid strikes in 12 months
        is closed, and we may close an account sooner for serious or deliberate infringement. A successful
        counter-notice removes the strike.
      </p>
    ),
  },
  {
    id: 'opt-out',
    title: 'Creator opt-out',
    body: (
      <>
        <p>
          If you’re a creator and don’t want your content clipped through {brand.name}, email{' '}
          <Mail to={legal.email.copyright} /> with the subject “Creator opt-out” and the links to every channel you want
          covered (YouTube, Twitch, TikTok, Instagram, Kick or others).
        </p>
        <p>
          To confirm the channels are yours, send it from the contact email listed on one of them, or we’ll ask you
          to add a short code to a channel description for a moment. Once confirmed:
        </p>
        <ul>
          <li>your channels are added to our opt-out list, and nobody can add them to {brand.name};</li>
          <li>anyone already watching them stops receiving new videos and streams from them;</li>
          <li>we notify users who already have clips of yours that you’ve opted out. You can also report any clip as above.</li>
        </ul>
        <p>You can withdraw an opt-out at any time — for example if you start a clipping programme.</p>
      </>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    body: (
      <p>
        Copyright notices, counter-notices and opt-outs: <Mail to={legal.email.copyright} />.
        {legal.address && (
          <>
            {' '}By post: {legal.entity}, Attn: Copyright, {legal.address}.
          </>
        )}{' '}
        Anything else: <Mail to={legal.email.support} />.
      </p>
    ),
  },
]

export default function Copyright() {
  return (
    <LegalPage
      path="/copyright"
      title="Copyright & DMCA"
      intro={
        <p>
          How creators and rights holders can report clips, opt out of {brand.name}, and how we handle repeat
          infringers.
        </p>
      }
      sections={sections}
    />
  )
}
