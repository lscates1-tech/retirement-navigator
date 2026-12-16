import Link from 'next/link';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { getGuideSubPageBySlug } from '@/lib/notion';
import styles from './guide-page.module.css';

export const dynamic = 'force-dynamic';

// Maps the URL category segment to its Notion hub page ID and a display name.
const CATEGORIES = {
  'slow-travel': { hubId: '388995f1-23d7-8100-a8b0-fea7aaf788a0', label: 'Slow Travel' },
  'tax-residency-rotation': { hubId: '388995f1-23d7-81f2-8429-c9103ee847b2', label: 'Tax-Residency Rotation' },
  'national-tax-strategies': { hubId: '393995f1-23d7-81ec-828a-f6abdf4ab78b', label: 'National Tax Strategies' },
  'international-tax-strategies': { hubId: '393995f1-23d7-81e3-a7dc-e500ce25ce11', label: 'International Tax Strategies' },
  'work-from-anywhere': { hubId: '39b995f1-23d7-81c2-9a62-c9b1d75e1c88', label: 'Work From Anywhere' },
};

function plainTextSnippet(html, maxLength = 155) {
  if (!html) return '';
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > maxLength ? `${text.slice(0, maxLength - 1).trim()}…` : text;
}

export async function generateMetadata({ params }) {
  const { category, slug } = params;
  const categoryInfo = CATEGORIES[category];
  if (!categoryInfo) return { title: 'Guides — Next Horizon' };

  const subPage = await getGuideSubPageBySlug(categoryInfo.hubId, slug);
  if (!subPage) return { title: `${categoryInfo.label} — Next Horizon` };

  const description =
    subPage.seoDescription || plainTextSnippet(subPage.html) || `${categoryInfo.label} guide from Next Horizon.`;
  return {
    title: subPage.seoTitle || `${subPage.title} — ${categoryInfo.label} | Next Horizon`,
    description,
    alternates: { canonical: `/guides/${category}/${slug}` },
  };
}

export default async function GuideSubPage({ params }) {
  const { category, slug } = params;
  const categoryInfo = CATEGORIES[category];

  if (!categoryInfo) {
    return (
      <main id="main-content">
        <Nav />
        <div className={styles.wrap}>
          <h1 className="display" style={{ fontSize: 28 }}>Guide not found</h1>
          <p className={styles.notFoundText}>&quot;{category}&quot; isn&apos;t a recognized guide category.</p>
          <Link href="/guides" className={styles.backLink}>← Back to Guides</Link>
        </div>
        <Footer />
      </main>
    );
  }

  const subPage = await getGuideSubPageBySlug(categoryInfo.hubId, slug);

  if (!subPage) {
    return (
      <main id="main-content">
        <Nav />
        <div className={styles.wrap}>
          <h1 className="display" style={{ fontSize: 28 }}>Page not found</h1>
          <p className={styles.notFoundText}>
            We couldn&apos;t find &quot;{slug.replace(/-/g, ' ')}&quot; in the {categoryInfo.label} guide. It may not
            be published yet, or the Notion connection isn&apos;t configured for this environment.
          </p>
          <Link href="/guides" className={styles.backLink}>← Back to Guides</Link>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main id="main-content">
      <Nav />
      <div className={styles.wrap}>
        <div className={styles.breadcrumb}>
          <Link href="/guides">Guides</Link> / {categoryInfo.label}
        </div>
        <h1 className={styles.title}>{subPage.title}</h1>
        <article
          className={styles.article}
          dangerouslySetInnerHTML={{
            __html: subPage.html || '<p>This page is still being written.</p>',
          }}
        />
        {category === 'international-tax-strategies' && (
          <aside className={styles.related}>
            <div className={styles.relatedLabel}>Related reading</div>
            <ul>
              <li>
                <Link href="/insights/countries-that-dont-tax-your-us-retirement-income">
                  Which Countries Don&apos;t Tax Your US Retirement Income
                </Link>
              </li>
              <li>
                <Link href="/guides/international-tax-strategies/treatment-by-country">
                  Retirement Account Tax Treatment by Country
                </Link>
              </li>
            </ul>
          </aside>
        )}
        <Link href="/guides" className={styles.backLink}>← Back to Guides</Link>
      </div>
      <Footer />
    </main>
  );
}
