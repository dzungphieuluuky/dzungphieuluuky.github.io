const WritingArchive = {
  init() {
    const archive = document.querySelector('[data-archive]');
    if (!archive) return;

    const toolbar = archive.querySelector('[data-archive-toolbar]');
    const views = [...toolbar.querySelectorAll('[data-archive-view]')];
    const topicPills = [...toolbar.querySelectorAll('[data-topic-pill]')];
    const searchToggle = toolbar.querySelector('[data-archive-search-toggle]');
    const searchInput = toolbar.querySelector('[data-archive-search-input]');
    const countLabel = archive.querySelector('[data-archive-count]');
    const years = [...archive.querySelectorAll('[data-archive-year]')].map((element) => ({
      element,
      entries: [...element.querySelectorAll('[data-post-url]')].map((entry) => ({
        element: entry,
        url: entry.dataset.postUrl,
        title: (entry.dataset.postTitle || '').toLowerCase(),
        summary: (entry.dataset.postSummary || '').toLowerCase(),
        topics: JSON.parse(entry.dataset.topics || '[]') || [],
      })),
    }));
    const empty = archive.querySelector('[data-archive-empty]');
    const status = archive.querySelector('[data-archive-status]');

    const initial = new URL(location.href);
    let savedOnly = initial.searchParams.get('view') === 'saved';
    let activeTopic = initial.searchParams.get('topic') || '';
    if (!topicPills.some((pill) => pill.dataset.topicPill === activeTopic)) activeTopic = '';
    let searchQuery = '';
    let searchOpen = false;

    const render = () => {
      const saved = Bookmarks.get();
      const q = searchQuery.trim().toLowerCase();
      let count = 0;

      for (const year of years) {
        let hasMatches = false;
        for (const entry of year.entries) {
          const matchesSaved = !savedOnly || saved.has(entry.url);
          const matchesTopic = !activeTopic || entry.topics.includes(activeTopic);
          const matchesQuery = !q ||
            entry.title.includes(q) ||
            entry.summary.includes(q) ||
            entry.topics.some((t) => t.toLowerCase().includes(q));
          const visible = matchesSaved && matchesTopic && matchesQuery;
          entry.element.hidden = !visible;
          if (visible) {
            count += 1;
            hasMatches = true;
          }
        }
        year.element.hidden = !hasMatches;
      }

      views.forEach((button) => {
        const selected = (button.dataset.archiveView === 'saved') === savedOnly;
        button.setAttribute('aria-pressed', selected);
      });

      topicPills.forEach((pill) => {
        const selected = pill.dataset.topicPill === activeTopic;
        pill.setAttribute('aria-selected', selected);
        pill.classList.toggle('active', selected);
      });

      if (countLabel) {
        countLabel.textContent = `${count} ${count === 1 ? 'essay' : 'essays'}`;
      }

      empty.hidden = count !== 0;
      if (count === 0) {
        empty.querySelector('[data-archive-message]').textContent = savedOnly && !activeTopic && !q
          ? 'Save an essay to start your reading list.'
          : 'No matching ink found. Try clearing your search or switching back to all topics.';
      }
      status.textContent = `${count} ${count === 1 ? 'article' : 'articles'} shown.`;

      const url = new URL(location.href);
      if (activeTopic) url.searchParams.set('topic', activeTopic);
      else url.searchParams.delete('topic');
      if (savedOnly) url.searchParams.set('view', 'saved');
      else url.searchParams.delete('view');
      if (url.href !== location.href) history.replaceState(null, '', url);
    };

    views.forEach((button) => button.addEventListener('click', () => {
      savedOnly = button.dataset.archiveView === 'saved';
      render();
    }));

    topicPills.forEach((pill) => pill.addEventListener('click', () => {
      activeTopic = pill.dataset.topicPill;
      render();
    }));

    if (searchToggle && searchInput) {
      searchToggle.addEventListener('click', () => {
        searchOpen = !searchOpen;
        searchInput.classList.toggle('open', searchOpen);
        if (searchOpen) {
          searchInput.focus();
        } else {
          searchQuery = '';
          searchInput.value = '';
          render();
        }
      });

      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        render();
      });
    }

    archive.querySelector('[data-archive-reset]').addEventListener('click', () => {
      savedOnly = false;
      activeTopic = '';
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      render();
      views[0]?.focus();
    });

    window.addEventListener('storage', (event) => {
      if (event.key === Bookmarks.key || event.key === null) render();
    });
    window.addEventListener('pageshow', render);
    toolbar.hidden = false;
    render();
  },
};

WritingArchive.init();
