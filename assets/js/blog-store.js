(() => {
  const DEMO_KEY = 'kkn_blog_demo_v1';
  const DATA_URL = 'data/blog.json';

  const clone = (value) => JSON.parse(JSON.stringify(value));

  const getDemo = () => {
    try {
      const raw = window.localStorage.getItem(DEMO_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (error) {
      return null;
    }
  };

  const saveDemo = (articles) => {
    window.localStorage.setItem(DEMO_KEY, JSON.stringify(articles));
  };

  const clearDemo = () => {
    window.localStorage.removeItem(DEMO_KEY);
  };

  const loadSeed = async () => {
    const response = await fetch(DATA_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error('Gagal memuat data artikel.');
    const data = await response.json();
    if (Array.isArray(data)) return data;
    return Array.isArray(data.articles) ? data.articles : [];
  };

  const loadArticles = async () => {
    const demo = getDemo();
    if (demo) {
      return { articles: clone(demo), source: 'demo' };
    }
    return { articles: await loadSeed(), source: 'json' };
  };

  const slugify = (text) => String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);

  const formatDate = (value) => {
    if (!value) return '';
    const date = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  };

  const safeImage = (value) => {
    const candidate = String(value || '').trim();
    if (/^(https?:\/\/|assets\/|\/)/.test(candidate)) return candidate;
    return 'assets/img/blog-anggaran.svg';
  };

  window.KKN = {
    DEMO_KEY,
    DATA_URL,
    getDemo,
    saveDemo,
    clearDemo,
    loadSeed,
    loadArticles,
    slugify,
    formatDate,
    safeImage,
  };
})();
