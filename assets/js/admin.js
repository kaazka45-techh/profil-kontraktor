(() => {
  const $ = (id) => document.getElementById(id);

  const els = {
    modeBadge: $('mode-badge'),
    modeText: $('mode-text'),
    connectionMessage: $('connection-message'),
    githubForm: $('github-form'),
    owner: $('gh-owner'),
    repo: $('gh-repo'),
    branch: $('gh-branch'),
    path: $('gh-path'),
    token: $('gh-token'),
    demoBtn: $('btn-demo'),
    resetDemoBtn: $('btn-reset-demo'),
    disconnectBtn: $('btn-disconnect'),
    count: $('article-count'),
    list: $('admin-article-list'),
    newBtn: $('btn-new-article'),
    editorPanel: $('editor-panel'),
    editorLabel: $('editor-mode-label'),
    articleForm: $('article-form'),
    title: $('f-title'),
    slug: $('f-slug'),
    category: $('f-category'),
    author: $('f-author'),
    date: $('f-date'),
    reading: $('f-reading'),
    cover: $('f-cover'),
    excerpt: $('f-excerpt'),
    content: $('f-content'),
    featured: $('f-featured'),
    saveBtn: $('btn-save-article'),
    cancelBtn: $('btn-cancel-edit'),
    deleteBtn: $('btn-delete-article'),
    editorMessage: $('editor-message'),
  };

  const state = {
    mode: 'idle',
    token: '',
    owner: '',
    repo: '',
    branch: '',
    path: '',
    remoteSha: null,
    articles: [],
    editingIndex: -1,
    slugTouched: false,
  };

  const clone = (value) => JSON.parse(JSON.stringify(value));

  const showMessage = (el, text, type = 'info') => {
    if (!el) return;
    el.textContent = text;
    el.className = `admin-message is-visible is-${type}`;
  };

  const clearMessage = (el) => {
    if (!el) return;
    el.textContent = '';
    el.className = 'admin-message';
  };

  const setBusy = (busy) => {
    [els.demoBtn, els.saveBtn, els.disconnectBtn].forEach((button) => {
      if (button) button.disabled = busy;
    });
    const submit = els.githubForm?.querySelector('button[type="submit"]');
    if (submit) submit.disabled = busy;
  };

  const setBadge = (mode) => {
    if (!els.modeBadge || !els.modeText) return;
    els.modeBadge.classList.remove('is-connected', 'is-demo');
    if (mode === 'github') {
      els.modeBadge.classList.add('is-connected');
      els.modeText.textContent = 'Terhubung ke GitHub';
    } else if (mode === 'demo') {
      els.modeBadge.classList.add('is-demo');
      els.modeText.textContent = 'Mode demo lokal';
    } else {
      els.modeText.textContent = 'Belum terhubung';
    }
  };

  const encodeBase64Utf8 = (text) => {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  };

  const decodeBase64Utf8 = (encoded) => {
    const clean = String(encoded || '').replace(/\s/g, '');
    const binary = atob(clean);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  };

  const contentsApiUrl = (target = state) => {
    const safePath = String(target.path || '')
      .split('/')
      .filter(Boolean)
      .map(encodeURIComponent)
      .join('/');
    return `https://api.github.com/repos/${encodeURIComponent(target.owner)}/${encodeURIComponent(target.repo)}/contents/${safePath}`;
  };

  const githubHeaders = (token) => ({
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
  });

  const githubErrorMessage = async (response) => {
    let detail = '';
    try {
      const data = await response.json();
      if (data && data.message) detail = ` Detail: ${data.message}`;
    } catch (error) {
      detail = '';
    }

    if (response.status === 401) return 'Token GitHub tidak valid atau kedaluwarsa. Periksa kembali token Anda.';
    if (response.status === 403) return `Akses ditolak. Pastikan token memiliki izin Contents: Read and write untuk repo ini.${detail}`;
    if (response.status === 404) return 'Repo, branch, atau data/blog.json tidak ditemukan. Periksa konfigurasi dan izin token.';
    if (response.status === 409) return 'Terjadi konflik: data/blog.json berubah di GitHub. Muat ulang koneksi lalu simpan kembali.';
    if (response.status === 422) return `Permintaan tidak dapat diproses GitHub.${detail}`;
    return `Permintaan GitHub gagal (${response.status}).${detail}`;
  };

  const defaults = () => ({
    title: '',
    slug: '',
    category: 'Tips',
    author: 'Tim Redaksi',
    date: new Date().toISOString().slice(0, 10),
    reading: '5',
    cover: 'assets/img/blog-anggaran.svg',
    excerpt: '',
    content: '',
    featured: false,
  });

  const fillForm = (data) => {
    if (!els.articleForm) return;
    els.title.value = data.title || '';
    els.slug.value = data.slug || '';
    els.category.value = data.category || 'Tips';
    els.author.value = data.author || 'Tim Redaksi';
    els.date.value = data.date || new Date().toISOString().slice(0, 10);
    els.reading.value = String(data.reading || 5);
    els.cover.value = data.cover || 'assets/img/blog-anggaran.svg';
    els.excerpt.value = data.excerpt || '';
    els.content.value = data.content || '';
    els.featured.checked = Boolean(data.featured);
  };

  const resetEditor = () => {
    state.editingIndex = -1;
    state.slugTouched = false;
    fillForm(defaults());
    if (els.editorLabel) els.editorLabel.textContent = 'Tambah artikel';
    if (els.deleteBtn) els.deleteBtn.hidden = true;
  };

  const openEditor = (index) => {
    if (index < 0) {
      resetEditor();
      clearMessage(els.editorMessage);
      if (els.editorPanel) els.editorPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (els.title) els.title.focus({ preventScroll: true });
      return;
    }

    const article = state.articles[index];
    if (!article) return;
    state.editingIndex = index;
    state.slugTouched = true;
    fillForm({
      title: article.title,
      slug: article.slug,
      category: article.category,
      author: article.author,
      date: article.date,
      reading: article.readingTime,
      cover: article.cover,
      excerpt: article.excerpt,
      content: Array.isArray(article.content) ? article.content.join('\n\n') : String(article.content || ''),
      featured: article.featured,
    });
    if (els.editorLabel) els.editorLabel.textContent = 'Edit artikel';
    if (els.deleteBtn) els.deleteBtn.hidden = false;
    clearMessage(els.editorMessage);
    if (els.editorPanel) els.editorPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderArticles = () => {
    if (!els.list) return;
    els.list.replaceChildren();

    if (els.count) {
      els.count.textContent = `${state.articles.length} artikel`;
    }

    if (state.articles.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'admin-item';
      const text = document.createElement('div');
      text.className = 'admin-item-main';
      const strong = document.createElement('strong');
      strong.textContent = 'Belum ada artikel.';
      text.appendChild(strong);
      empty.appendChild(text);
      els.list.appendChild(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    state.articles.forEach((article, index) => {
      const item = document.createElement('li');
      item.className = 'admin-item';

      const main = document.createElement('div');
      main.className = 'admin-item-main';
      const title = document.createElement('strong');
      title.textContent = article.title;
      const meta = document.createElement('span');
      meta.textContent = `${article.category || 'Artikel'} · ${article.date || '-'} · /${article.slug}`;
      main.appendChild(title);
      main.appendChild(meta);
      item.appendChild(main);

      const actions = document.createElement('div');
      actions.className = 'admin-item-actions';

      const edit = document.createElement('button');
      edit.type = 'button';
      edit.textContent = 'Edit';
      edit.addEventListener('click', () => openEditor(index));

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'danger';
      remove.textContent = 'Hapus';
      remove.addEventListener('click', () => deleteArticle(index));

      actions.appendChild(edit);
      actions.appendChild(remove);
      item.appendChild(actions);
      fragment.appendChild(item);
    });
    els.list.appendChild(fragment);
  };

  const startDemo = async (silent = false) => {
    const previousMessage = els.connectionMessage?.textContent;
    clearMessage(els.connectionMessage);
    try {
      const saved = window.KKN.getDemo();
      const articles = saved || await window.KKN.loadSeed();
      state.mode = 'demo';
      state.token = '';
      state.remoteSha = null;
      if (els.token) els.token.value = '';
      state.articles = clone(articles);
      state.editingIndex = -1;
      setBadge('demo');
      renderArticles();
      resetEditor();
      if (els.disconnectBtn) els.disconnectBtn.hidden = true;
      if (!silent) {
        showMessage(
          els.connectionMessage,
          saved
            ? 'Mode demo lokal aktif. Perubahan akan disimpan di localStorage browser ini dan belum masuk ke GitHub.'
            : 'Mode demo lokal aktif dari data/blog.json. Perubahan akan disimpan di localStorage browser ini dan belum masuk ke GitHub.',
          'info'
        );
      } else if (els.connectionMessage && previousMessage) {
        els.connectionMessage.textContent = previousMessage;
      }
    } catch (error) {
      setBadge('idle');
      showMessage(els.connectionMessage, `Gagal memuat data demo: ${error.message}`, 'error');
    }
  };

  const connectGitHub = async () => {
    clearMessage(els.connectionMessage);
    const config = {
      owner: els.owner.value.trim(),
      repo: els.repo.value.trim(),
      branch: els.branch.value.trim() || 'main',
      path: els.path.value.trim() || 'data/blog.json',
    };
    const token = els.token.value.trim();

    if (!config.owner || !config.repo || !config.branch || !config.path || !token) {
      showMessage(els.connectionMessage, 'Lengkapi owner, nama repo, branch, path file, dan token GitHub.', 'error');
      return;
    }

    setBusy(true);
    try {
      const url = `${contentsApiUrl(config)}?ref=${encodeURIComponent(config.branch)}`;
      const response = await fetch(url, { headers: githubHeaders(token) });
      if (!response.ok) throw new Error(await githubErrorMessage(response));

      const file = await response.json();
      if (Array.isArray(file) || typeof file.content !== 'string') {
        throw new Error('Path yang dituju bukan file JSON.');
      }

      let parsed;
      try {
        parsed = JSON.parse(decodeBase64Utf8(file.content));
      } catch (error) {
        throw new Error('File tidak dapat dibaca sebagai JSON yang valid.');
      }

      const articles = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.articles) ? parsed.articles : null);
      if (!articles) {
        throw new Error('Format JSON harus berupa array artikel.');
      }

      state.mode = 'github';
      state.token = token;
      state.owner = config.owner;
      state.repo = config.repo;
      state.branch = config.branch;
      state.path = config.path;
      state.remoteSha = file.sha || null;
      state.articles = articles;
      state.editingIndex = -1;

      setBadge('github');
      if (els.disconnectBtn) els.disconnectBtn.hidden = false;
      renderArticles();
      resetEditor();
      showMessage(
        els.connectionMessage,
        `Terhubung ke ${config.owner}/${config.repo} (${config.branch}/${config.path}). ${articles.length} artikel dimuat. Token hanya disimpan di memori tab ini.`,
        'success'
      );
    } catch (error) {
      showMessage(els.connectionMessage, error.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const persist = async (reason) => {
    clearMessage(els.editorMessage);

    if (state.mode === 'demo') {
      try {
        window.KKN.saveDemo(state.articles);
        showMessage(
          els.editorMessage,
          'Perubahan tersimpan di demo lokal browser ini. Buka halaman Blog untuk melihat hasilnya. Data belum masuk ke GitHub.',
          'success'
        );
        return true;
      } catch (error) {
        showMessage(els.editorMessage, 'Gagal menyimpan demo lokal: penyimpanan browser tidak tersedia.', 'error');
        return false;
      }
    }

    if (state.mode === 'github') {
      if (!state.token) {
        showMessage(els.editorMessage, 'Token GitHub tidak tersedia di memori. Hubungkan ulang akun GitHub.', 'error');
        return false;
      }

      setBusy(true);
      try {
        const content = encodeBase64Utf8(`${JSON.stringify(state.articles, null, 2)}\n`);
        const payload = {
          message: `CMS: ${reason}`,
          content,
          branch: state.branch,
        };
        if (state.remoteSha) payload.sha = state.remoteSha;

        const response = await fetch(contentsApiUrl(), {
          method: 'PUT',
          headers: {
            ...githubHeaders(state.token),
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) throw new Error(await githubErrorMessage(response));
        const result = await response.json();
        if (result.content && result.content.sha) state.remoteSha = result.content.sha;

        showMessage(
          els.editorMessage,
          'Perubahan berhasil di-commit ke GitHub. GitHub Pages biasanya diperbarui dalam 1-2 menit.',
          'success'
        );
        return true;
      } catch (error) {
        showMessage(els.editorMessage, error.message, 'error');
        return false;
      } finally {
        setBusy(false);
      }
    }

    showMessage(els.editorMessage, 'Pilih mode demo lokal atau hubungkan ke GitHub terlebih dahulu.', 'error');
    return false;
  };

  const collectArticle = () => {
    const title = els.title.value.trim();
    const slug = window.KKN.slugify(els.slug.value.trim() || title);
    const category = els.category.value.trim();
    const author = els.author.value.trim() || 'Tim Redaksi';
    const date = els.date.value.trim();
    const readingTime = Math.max(1, parseInt(els.reading.value, 10) || 5);
    const cover = els.cover.value.trim() || 'assets/img/blog-anggaran.svg';
    const excerpt = els.excerpt.value.trim();
    const blocks = els.content.value.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);

    if (!title || !category || !date || !excerpt || blocks.length === 0) {
      return { error: 'Lengkapi judul, kategori, tanggal, ringkasan, dan isi artikel.' };
    }
    if (!slug) {
      return { error: 'Slug tidak valid. Gunakan judul yang mengandung huruf atau angka.' };
    }
    if (!/^(https?:\/\/|assets\/|\/)/.test(cover)) {
      return { error: 'URL gambar sampul harus diawali https://, http://, assets/, atau /.' };
    }

    const duplicate = state.articles.some((article, index) => index !== state.editingIndex && article.slug === slug);
    if (duplicate) {
      return { error: `Slug "${slug}" sudah dipakai artikel lain. Gunakan slug yang berbeda.` };
    }

    return {
      article: {
        slug,
        title,
        category,
        author,
        date,
        readingTime,
        cover,
        excerpt,
        content: blocks,
        featured: Boolean(els.featured.checked),
      },
    };
  };

  const saveCurrentArticle = async () => {
    clearMessage(els.editorMessage);
    if (!els.articleForm.checkValidity()) {
      els.articleForm.reportValidity();
      showMessage(els.editorMessage, 'Lengkapi kolom wajib sebelum menyimpan.', 'error');
      return;
    }

    const result = collectArticle();
    if (result.error) {
      showMessage(els.editorMessage, result.error, 'error');
      return;
    }

    const isEdit = state.editingIndex >= 0;
    const snapshot = clone(state.articles);

    if (isEdit) {
      state.articles[state.editingIndex] = result.article;
    } else {
      state.articles.unshift(result.article);
    }

    const saved = await persist(`${isEdit ? 'perbarui' : 'tambah'} artikel "${result.article.title}"`);
    if (!saved) {
      state.articles = snapshot;
      renderArticles();
      return;
    }

    renderArticles();
    resetEditor();
  };

  const deleteArticle = async (index) => {
    const article = state.articles[index];
    if (!article) return;
    if (!window.confirm(`Hapus artikel "${article.title}"?`)) return;

    const snapshot = clone(state.articles);
    state.articles.splice(index, 1);

    const saved = await persist(`hapus artikel "${article.title}"`);
    if (!saved) {
      state.articles = snapshot;
      renderArticles();
      return;
    }

    if (state.editingIndex === index) {
      resetEditor();
    } else if (state.editingIndex > index) {
      state.editingIndex -= 1;
    }
    renderArticles();
  };

  const resetDemo = async () => {
    if (!window.confirm('Hapus data demo lokal di browser ini dan kembali ke data asli dari data/blog.json?')) return;
    window.KKN.clearDemo();
    if (state.mode === 'demo') {
      await startDemo(true);
      showMessage(els.connectionMessage, 'Data demo lokal dihapus. Data asli dari data/blog.json dimuat kembali.', 'success');
    } else {
      showMessage(els.connectionMessage, 'Data demo lokal di browser ini dihapus.', 'success');
    }
  };

  const disconnect = () => {
    state.mode = 'idle';
    state.token = '';
    state.remoteSha = null;
    state.articles = [];
    state.editingIndex = -1;
    if (els.token) els.token.value = '';
    if (els.disconnectBtn) els.disconnectBtn.hidden = true;
    setBadge('idle');
    renderArticles();
    resetEditor();
    showMessage(els.connectionMessage, 'Koneksi GitHub diputus dan token dihapus dari memori.', 'info');
  };

  if (els.githubForm) {
    els.githubForm.addEventListener('submit', (event) => {
      event.preventDefault();
      connectGitHub();
    });
  }

  if (els.demoBtn) {
    els.demoBtn.addEventListener('click', () => startDemo(false));
  }

  if (els.resetDemoBtn) {
    els.resetDemoBtn.addEventListener('click', resetDemo);
  }

  if (els.disconnectBtn) {
    els.disconnectBtn.addEventListener('click', disconnect);
    els.disconnectBtn.hidden = true;
  }

  if (els.newBtn) {
    els.newBtn.addEventListener('click', () => openEditor(-1));
  }

  if (els.cancelBtn) {
    els.cancelBtn.addEventListener('click', () => {
      resetEditor();
      clearMessage(els.editorMessage);
    });
  }

  if (els.deleteBtn) {
    els.deleteBtn.addEventListener('click', () => {
      if (state.editingIndex >= 0) deleteArticle(state.editingIndex);
    });
  }

  if (els.title) {
    els.title.addEventListener('input', () => {
      if (!state.slugTouched && els.slug) {
        els.slug.value = window.KKN.slugify(els.title.value);
      }
    });
  }

  if (els.slug) {
    els.slug.addEventListener('input', () => {
      state.slugTouched = true;
    });
  }

  if (els.articleForm) {
    els.articleForm.addEventListener('submit', (event) => {
      event.preventDefault();
      saveCurrentArticle();
    });
  }

  window.addEventListener('pagehide', () => {
    state.token = '';
  });

  if (window.KKN) {
    startDemo(true).then(() => {
      if (state.mode === 'demo' && !els.connectionMessage?.textContent) {
        showMessage(
          els.connectionMessage,
          'Mode demo lokal aktif. Anda bisa mengelola artikel sekarang, atau isi token GitHub untuk menyimpan langsung ke repo.',
          'info'
        );
      }
    });
  }
})();
