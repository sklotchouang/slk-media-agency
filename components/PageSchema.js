/**
 * Structured data (JSON-LD) for pages that had none: testimonials, the case
 * studies index and the six case studies (added 2026-12-04 after a site audit).
 * It tells Google and AI search tools what each page is and who publishes it.
 * No Review markup on purpose: Google shows no stars for a business's own
 * testimonials, and marking them up risks a manual action.
 */
const SITE = 'https://slkmediaagency.com';
const ORG = { '@type': 'Organization', name: 'SLK Media Agency', url: `${SITE}/` };

const cleanTitle = (t) => String(t || '').replace(/\s*\|\s*SLK Media Agency\s*$/, '');

function crumbs(trail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: `${SITE}${path}`,
    })),
  };
}

export function caseStudySchema(meta) {
  const path = meta.alternates.canonical;
  const name = cleanTitle(meta.title);
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: name,
      description: meta.description,
      url: `${SITE}${path}`,
      mainEntityOfPage: `${SITE}${path}`,
      author: ORG,
      publisher: ORG,
    },
    crumbs([['Home', '/'], ['Case Studies', '/success/case-studies'], [name, path]]),
  ];
}

export function collectionSchema(meta, items) {
  const path = meta.alternates.canonical;
  const name = cleanTitle(meta.title);
  const page = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description: meta.description,
    url: `${SITE}${path}`,
    publisher: ORG,
    about: ORG,
  };
  if (items?.length) {
    page.mainEntity = {
      '@type': 'ItemList',
      itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: `${SITE}${it.href}` })),
    };
  }
  return [page, crumbs([['Home', '/'], [name, path]])];
}

export default function PageSchema({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
