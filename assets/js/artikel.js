(() => {
  const root = document.getElementById('article-root');
  if (!root || !window.KKN) return;

  const SITE_URL = 'https://kaazka45-techh.github.io/profil-kontraktor/';
  const titleEl = document.getElementById('article-title');
  const categoryEl = document.getElementById('article-category');
  const metaEl = document.getElementById('article-meta');
  const coverEl = document.getElementById('article-cover');
  const bodyEl = document.getElementById('article-body');
  const backLink = document.getElementById('article-back-link');
  const relatedSection = document.getElementById('related-section');
  const relatedGrid = document.getElementById('related-grid');
  const errorBox = document.getElementById('article-error');
  const contentShell = document.getElementById('article-content');
  const jsonLd = document.getElementById('article-jsonld');
  const crumb = document.getElementById('breadcrumb-current');

  const setMeta = (selector, value) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', value);
  };

  const showError = (message) => {
    if (contentShell) contentShell.hidden = true;
    if (relatedSection) relatedSection.hidden = true;
    if (errorBox) {
      errorBox.hidden = false;
      errorBox.textContent = message;
    }
  };

  const renderRelated = (current, all) => {
    if (!relatedSection || !relatedGrid) return;
    const related = all.filter((article) => article.slug !== current.slug).slice(0, 2);
    if (related.length === 0) {
      relatedSection.hidden = true;
      return;
    }

    relatedGrid.replaceChildren();
    related.forEach((article) => {
      const card = document.createElement('article');
      card.className = 'post-card';

      const img = document.createElement('img');
      img.src = window.KKN.safeImage(article.cover);
      img.alt = `Ilustrasi artikel: ${article.title}`;
      img.loading = 'lazy';
      img.width = 800;
      img.height = 450;
      card.appendChild(img);

      const body = document.createElement('div');
      body.className = 'post-body';

      const meta = document.createElement('div');
      meta.className = 'post-meta';
      const cat = document.createElement('span');
      cat.className = 'post-category';
      cat.textContent = article.category || 'Artikel';
      meta.appendChild(cat);
      const date = document.createElement('span');
      date.textContent = window.KKN.formatDate(article.date);
      meta.appendChild(date);
      body.appendChild(meta);

      const heading = document.createElement('h3');
      heading.style.margin = '0 0 .5rem';
      heading.style.fontSize = '1.08rem';
      heading.style.lineHeight = '1.35';
      const link = document.createElement('a');
      link.href = `artikel.html?slug=${encodeURIComponent(article.slug)}`;
      link.textContent = article.title;
      link.style.textDecoration = 'none';
      heading.appendChild(link);
      body.appendChild(heading);

      const excerpt = document.createElement('p');
      excerpt.textContent = article.excerpt || '';
      body.appendChild(excerpt);

      const more = document.createElement('a');
      more.className = 'card-link';
      more.href = `artikel.html?slug=${encodeURIComponent(article.slug)}`;
      more.textContent = 'Baca artikel';
      body.appendChild(more);

      card.appendChild(body);
      relatedGrid.appendChild(card);
    });
  };

  const renderArticle = (article, all, slug) => {
    const pageUrl = `${SITE_URL}artikel.html?slug=${encodeURIComponent(slug)}`;
    const imageUrl = new URL(window.KKN.safeImage(article.cover), SITE_URL).href;
    const pageTitle = `${article.title} — Kokoh Nusantara`;

    document.title = pageTitle;
    if (titleEl) titleEl.textContent = article.title;
    if (categoryEl) categoryEl.textContent = article.category || 'Artikel';
    if (crumb) crumb.textContent = article.title;

    if (metaEl) {
      metaEl.replaceChildren();
      const parts = [
        window.KKN.formatDate(article.date),
        `Oleh ${article.author || 'Tim Redaksi'}`,
        `${article.readingTime || 5} menit baca`,
      ];
      parts.forEach((part) => {
        const span = document.createElement('span');
        span.textContent = part;
        metaEl.appendChild(span);
      });
    }

    if (coverEl) {
      coverEl.src = window.KKN.safeImage(article.cover);
      coverEl.alt = `Ilustrasi artikel: ${article.title}`;
    }

    if (bodyEl) {
      bodyEl.replaceChildren();
      const content = Array.isArray(article.content) ? article.content : [String(article.content || '')];
      content.forEach((raw) => {
        const block = String(raw || '').trim();
        if (!block) return;
        if (block.startsWith('## ')) {
          const heading = document.createElement('h2');
          heading.textContent = block.slice(3).trim();
          bodyEl.appendChild(heading);
        } else {
          const paragraph = document.createElement('p');
          paragraph.textContent = block;
          bodyEl.appendChild(paragraph);
        }
      });
    }

    if (backLink) backLink.href = 'blog.html';

    setMeta('meta[name="description"]', article.excerpt || '');
    setMeta('meta[property="og:title"]', pageTitle);
    setMeta('meta[property="og:description"]', article.excerpt || '');
    setMeta('meta[property="og:url"]', pageUrl);
    setMeta('meta[property="og:type"]', 'article');
    setMeta('meta[name="twitter:title"]', pageTitle);
    setMeta('meta[name="twitter:description"]', article.excerpt || '');
    setMeta('meta[name="twitter:card"]', 'summary_large_image');
    setMeta('meta[property="og:image"]', imageUrl);

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', pageUrl);

    if (jsonLd) {
      const data = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.excerpt || '',
        image: [imageUrl],
        datePublished: article.date,
        dateModified: article.date,
        inLanguage: 'id-ID',
        articleSection: article.category || 'Artikel',
        author: {
          '@type': 'Person',
          name: article.author || 'Tim Redaksi',
        },
        publisher: {
          '@type': 'Organization',
          name: 'PT Karya Kokoh Nusantara',
          logo: {
            '@type': 'ImageObject',
            url: `${SITE_URL}assets/img/logo-mark.png`,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': pageUrl,
        },
        url: pageUrl,
      };
      jsonLd.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    }

    renderRelated(article, all);
  };

  window.KKN.loadArticles()
    .then(({ articles }) => {
      if (!Array.isArray(articles) || articles.length === 0) {
        showError('Belum ada artikel untuk ditampilkan.');
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const requested = params.get('slug');

      if (!requested) {
        const latest = articles[0];
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.set('slug', latest.slug);
        window.history.replaceState(null, '', newUrl);
        renderArticle(latest, articles, latest.slug);
        return;
      }

      const article = articles.find((item) => item.slug === requested);
      if (!article) {
        document.title = 'Artikel tidak ditemukan — Kokoh Nusantara';
        showError('Artikel tidak ditemukan. Silakan kembali ke halaman blog untuk melihat artikel lainnya.');
        return;
      }

      renderArticle(article, articles, article.slug);
    })
    .catch(() => {
      showError('Artikel gagal dimuat. Silakan muat ulang halaman.');
    });
})();
