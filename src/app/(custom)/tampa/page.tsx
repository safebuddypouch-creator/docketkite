// @polsia:user-owned — Meta Tampa campaign landing for City of Tampa Accela permits.
import type { Metadata } from 'next';
import { AuthNav } from '@/components/custom/auth-nav';
import { BrandMark } from '@/components/custom/brand-mark';
import { FloridaAccelaAgencyOptions } from '@/components/custom/florida-accela-agency-options';
import { Reveal } from '@/components/custom/motion-kit/reveal';
import { VisitCountLabel } from '@/components/custom/site-visit-counter';
import { siteName } from '@/lib/brand';
import { floridaAccelaPortalHomeUrl } from '@/lib/business/florida-accela-agencies';
import { publicSocialImage, publicUrl } from '@/lib/public-origin';
import styles from './tampa.module.css';

const TAMPA_SIGNUP_HREF = '/signup?utm_source=meta&utm_campaign=tampa_launch';
const TAMPA_PORTAL_HREF = floridaAccelaPortalHomeUrl('TAMPA');

const pageTitle = `${siteName} — City of Tampa remodel permit tracking`;
const description =
  'Track City of Tampa Accela Building remodel permits with DocketKite. Start a team workspace and run on-demand checks on linked public Tampa records.';
const canonical = publicUrl('/tampa');
const socialImage = publicSocialImage(siteName);

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description,
  alternates: { canonical },
  openGraph: {
    title: pageTitle,
    description,
    url: canonical,
    type: 'website',
    images: [socialImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: pageTitle,
    description,
    images: [socialImage.url],
  },
};

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return diagonal ? (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path
        d="M5 15 15 5M6 5h9v9"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path
        d="M3.5 10h12m-5-5 5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ConstructionScene() {
  return (
    <svg
      className={styles.heroScene}
      viewBox="0 0 960 620"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="0" y="470" width="960" height="150" fill="#1c1915" opacity="0.55" />
      <path d="M0 500h960" stroke="#f0c14b" strokeWidth="3" opacity="0.35" />
      {/* Crane mast */}
      <path d="M718 520V90" stroke="#c4b8a4" strokeWidth="10" />
      <path d="M700 90h120" stroke="#f0c14b" strokeWidth="8" />
      <path d="M812 90v70" stroke="#f0c14b" strokeWidth="3" strokeDasharray="6 5" />
      <rect x="798" y="160" width="28" height="18" fill="#b8430b" />
      <path d="M718 140 800 92" stroke="#c4b8a4" strokeWidth="4" />
      <path d="M718 220 780 92" stroke="#c4b8a4" strokeWidth="3" opacity="0.7" />
      {/* Scaffold / framing */}
      <path
        d="M420 520V250h190v270M420 320h190M420 390h190M470 250v270M560 250v270"
        stroke="#8a9bb0"
        strokeWidth="5"
      />
      <path d="M410 250h210" stroke="#f0c14b" strokeWidth="6" />
      {/* Partial house remodel silhouette */}
      <path d="M140 520V310l120-70 120 70v210Z" fill="#243447" stroke="#f0c14b" strokeWidth="3" />
      <path d="M200 420h80v100H200Z" fill="#152033" stroke="#c4b8a4" strokeWidth="2" />
      <path d="M230 310v-55" stroke="#f0c14b" strokeWidth="4" />
      <circle cx="230" cy="248" r="10" fill="#b8430b" />
      {/* Ground equipment */}
      <rect x="620" y="470" width="70" height="34" fill="#b8430b" />
      <circle cx="635" cy="508" r="12" fill="#1c1915" stroke="#f0c14b" strokeWidth="2" />
      <circle cx="675" cy="508" r="12" fill="#1c1915" stroke="#f0c14b" strokeWidth="2" />
      <path d="M80 510h280" stroke="#f0c14b" strokeWidth="2" strokeDasharray="8 10" opacity="0.5" />
      <text
        x="88"
        y="545"
        fill="#f0c14b"
        fontFamily="Barlow Condensed, Arial Narrow, sans-serif"
        fontSize="22"
        fontWeight="700"
        letterSpacing="3"
      >
        TAMPA · JOBSITE
      </text>
    </svg>
  );
}

export default function TampaCampaignPage() {
  return (
    <main className={styles.site}>
      <header className={styles.header}>
        <a className={styles.brand} href="/" aria-label="DocketKite home">
          <span className={styles.brandMark}>
            <BrandMark />
          </span>
          <span>
            Docket<span className={styles.brandLight}>Kite</span>
          </span>
        </a>
        <nav className={styles.headerLinks} aria-label="Tampa page links">
          <a href="#tampa-accela">Tampa Accela</a>
          <a href="/pricing">Pricing</a>
          <a href="/compare">Coverage</a>
        </nav>
        <a className={styles.headerCta} href={TAMPA_SIGNUP_HREF}>
          Start free setup <ArrowIcon diagonal />
        </a>
        <div className={styles.accountActions}>
          <AuthNav />
        </div>
      </header>

      <section className={styles.hero} aria-labelledby="tampa-hero-brand">
        <div className={styles.heroAtmosphere} aria-hidden="true">
          <div className={styles.heroSky} />
          <div className={styles.heroGrid} />
          <ConstructionScene />
          <div className={styles.heroDust} />
          <div className={styles.heroCaution} />
        </div>

        <Reveal as="div" trigger="load" distance={14} className={styles.heroInner}>
          <p className={styles.heroBrand} id="tampa-hero-brand">
            <span className={styles.heroBrandMark}>
              <BrandMark />
            </span>
            <span>
              Docket<span className={styles.heroBrandLight}>Kite</span>
            </span>
          </p>
          <h1>City of Tampa remodel permits, checked from the jobsite.</h1>
          <p className={styles.heroLead}>
            On-demand Accela Building checks for Tampa residential remodel teams — so status updates
            reach the crew before the schedule slips.
          </p>
          <div className={styles.heroActions}>
            <a className={styles.buttonPrimary} href={TAMPA_SIGNUP_HREF}>
              Create your Tampa workspace <ArrowIcon />
            </a>
            <a className={styles.textLink} href="#tampa-accela">
              See Tampa Accela{' '}
              <span>
                <ArrowIcon />
              </span>
            </a>
          </div>
        </Reveal>
      </section>

      <section className={styles.panel} id="tampa-accela" aria-labelledby="tampa-accela-title">
        <Reveal>
          <p className={styles.panelEyebrow}>City of Tampa · Accela Building</p>
          <h2 id="tampa-accela-title">Built around Tampa Accela from the first click.</h2>
          <p className={styles.panelLead}>
            DocketKite already supports the official City of Tampa Accela Building portal. Link a
            public CapDetail record, run an on-demand check, and keep the portal&apos;s raw Record
            Status separate from your team notes.
          </p>
          <div className={styles.tampaCallout}>
            <strong>Tampa Accela pre-selected</strong>
            <p>
              Open the official City of Tampa Building CapHome, or keep browsing every supported
              Florida Accela county and city below.
            </p>
            <a href={TAMPA_PORTAL_HREF} target="_blank" rel="noreferrer">
              Open City of Tampa Accela <ArrowIcon diagonal />
            </a>
          </div>
          <div className={styles.agencyBlock}>
            <FloridaAccelaAgencyOptions
              id="tampa-florida-accela-jurisdiction"
              label="Supported Florida Accela portals (Tampa selected)"
              defaultAgencyCode="TAMPA"
              highlightAgencyCode="TAMPA"
            />
          </div>
        </Reveal>
      </section>

      <footer className={styles.footer}>
        <a className={styles.footerBrand} href="/" aria-label="DocketKite home">
          <BrandMark />
          Docket<span className={styles.brandLight}>Kite</span>
        </a>
        <p>
          Meta Tampa campaign · <a href={TAMPA_SIGNUP_HREF}>Sign up with campaign tracking</a>
          {' · '}
          <a href="/">Main site</a>
        </p>
        <span className={styles.footerMeta}>
          © {new Date().getFullYear()} DocketKite
          <VisitCountLabel className={styles.visitCount} prefix=" · " />
        </span>
      </footer>
    </main>
  );
}
