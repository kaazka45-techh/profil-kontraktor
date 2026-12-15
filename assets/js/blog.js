(() => {
  const grid = document.getElementById('blog-grid');
  const status = document.getElementById('blog-status');
  const count = document.getElementById('blog-count');
  const search = document.getElementById('blog-search');
  const filters = document.getElementById('blog-filters');
  if (!grid || !window.KKN) return;

  let articles = [];
  let activeCategory = 'Semua';
  let query = '';

  const showState = (message) => {
    grid.replaceChildren();
    const box = document.createElement('div');
    box.className = 'state-box';
    box.textContent = message;
    grid.appendChild(box);
  };

  const articleCard = (article) => {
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

    const category = document.createElement('span');
    category.className = 'post-category';
    category.textContent = article.category || 'Artikel';
    meta.appendChild(category);

    const date = document.createElement('span');
    date.textContent = window.KKN.formatDate(article.date);
    meta.appendChild(date);

    const reading = document.createElement('span');
    reading.textContent = `${article.readingTime || 5} menit baca`;
    meta.appendChild(reading);
    body.appendChild(meta);

    const title = document.createElement('h2');
    const link = document.createElement('a');
    link.href = `artikel.html?slug=${encodeURIComponent(article.slug)}`;
    link.textContent = article.title;
    title.appendChild(link);
    body.appendChild(title);

    const excerpt = document.createElement('p');
    excerpt.textContent = article.excerpt || '';
    body.appendChild(excerpt);

    const more = document.createElement('a');
    more.className = 'card-link';
    more.href = `artikel.html?slug=${encodeURIComponent(article.slug)}`;
    more.textContent = 'Baca artikel';
    more.setAttribute('aria-label', `Baca artikel: ${article.title}`);
    body.appendChild(more);

    card.appendChild(body);
    return card;
  };

  const render = () => {
    const normalized = query.toLowerCase();
    const filtered = articles.filter((article) => {
      const matchesCategory = activeCategory === 'Semua' || article.category === activeCategory;
      const haystack = `${article.title} ${article.excerpt} ${article.category} ${article.author || ''}`.toLowerCase();
      return matchesCategory && haystack.includes(normalized);
    });

    grid.replaceChildren();
    if (filtered.length === 0) {
      showState('Belum ada artikel yang cocok dengan pencarian atau kategori tersebut.');
    } else {
      const fragment = document.createDocumentFragment();
      filtered.forEach((article) => fragment.appendChild(articleCard(article)));
      grid.appendChild(fragment);
    }

    if (count) {
      count.textContent = `Menampilkan ${filtered.length} dari ${articles.length} artikel.`;
    }
  };

  const buildFilters = () => {
    if (!filters) return;
    filters.replaceChildren();
    const categories = ['Semua', ...new Set(articles.map((article) => article.category).filter(Boolean))];

    categories.forEach((category) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `chip${category === activeCategory ? ' is-active' : ''}`;
      button.textContent = category;
      button.setAttribute('aria-pressed', String(category === activeCategory));
      button.addEventListener('click', () => {
        activeCategory = category;
        filters.querySelectorAll('.chip').forEach((chip) => {
          const active = chip.textContent === category;
          chip.classList.toggle('is-active', active);
          chip.setAttribute('aria-pressed', String(active));
        });
        render();
      });
      filters.appendChild(button);
    });
  };

  if (search) {
    search.addEventListener('input', () => {
      query = search.value.trim();
      render();
    });
  }

  if (status) {
    window.KKN.loadArticles()
      .then(({ articles: loaded, source }) => {
        articles = loaded;
        buildFilters();
        render();
        status.textContent = source === 'demo'
          ? 'Menampilkan data demo lokal dari browser ini.'
          : '';
      })
      .catch(() => {
        if (status) status.textContent = '';
        showState('Data artikel gagal dimuat. Silakan muat ulang halaman.');
      });
  }
})();
