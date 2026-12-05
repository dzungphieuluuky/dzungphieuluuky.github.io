const ArticleBookmarks = {
  init() {
    const buttons = document.querySelectorAll('[data-bookmark]');
    const update = () => {
      const saved = Bookmarks.get();
      buttons.forEach((button) => {
        const isSaved = saved.has(button.dataset.bookmark);
        button.setAttribute('aria-pressed', isSaved);
        button.querySelector('[data-bookmark-label]').textContent = isSaved ? 'Saved' : 'Save';
      });
    };

    buttons.forEach((button) => {
      button.hidden = false;
      button.addEventListener('click', () => {
        const saved = Bookmarks.get();
        const url = button.dataset.bookmark;
        const wasSaved = saved.delete(url);
        if (!wasSaved) saved.add(url);
        const success = Settings.write(Bookmarks.key, JSON.stringify([...saved]));
        const status = document.querySelector('[data-article-status]');
        if (status) {
          status.textContent = success
            ? (wasSaved ? 'Removed from saved writing.' : 'Added to saved writing.')
            : 'Saved writing is unavailable in this browser.';
        }
        update();
      });
    });

    window.addEventListener('storage', (event) => {
      if (event.key === Bookmarks.key || event.key === null) update();
    });
    update();
  },
};

const ArticleNavigation = {
  init() {
    const article = document.querySelector('[data-article-body]');
    if (!article) return;

    const toc = document.querySelector('[data-article-toc]');
    const list = toc?.querySelector('ul');
    const headings = [...article.querySelectorAll('h1[id], h2[id], h3[id]')];
    const links = [];

    if (list && headings.length) {
      const details = toc.querySelector('details');
      details.open = matchMedia('(min-width: 64rem)').matches;
      for (const heading of headings) {
        const item = document.createElement('li');
        if (heading.tagName === 'H3') item.className = 'toc-subheading';
        const link = document.createElement('a');
        link.href = '#' + encodeURIComponent(heading.id);
        link.textContent = heading.textContent.trim();
        item.append(link);
        list.append(item);
        links.push(link);

        link.addEventListener('click', () => {
          if (!matchMedia('(min-width: 64rem)').matches) details.open = false;
        });
      }
      toc.hidden = false;
    }

    const progressBar = document.getElementById('reading-progress');
    const header = document.querySelector('.site-header');
    let articleTop = 0;
    let articleHeight = 0;
    let readingInset = 0;
    let headingTops = [];
    let activeHeading = -1;
    let frame = 0;

    const update = () => {
      frame = 0;
      const readingLine = scrollY + readingInset;
      const distance = Math.max(articleHeight - (innerHeight - readingInset), 1);
      const progress = Math.max(0, Math.min(1, (readingLine - articleTop) / distance));
      if (progressBar) progressBar.style.transform = `scaleX(${progress})`;

      let nextActive = -1;
      for (let index = 0; index < headingTops.length; index += 1) {
        if (headingTops[index] > readingLine) break;
        nextActive = index;
      }
      if (nextActive === activeHeading) return;
      links[activeHeading]?.removeAttribute('aria-current');
      links[nextActive]?.setAttribute('aria-current', 'location');
      activeHeading = nextActive;
    };

    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      const pageOffset = scrollY;
      const bounds = article.getBoundingClientRect();
      articleTop = bounds.top + pageOffset;
      articleHeight = bounds.height;
      readingInset = (header?.offsetHeight || 0) + 44;
      headingTops = links.length ? headings.map((heading) => heading.getBoundingClientRect().top + pageOffset) : [];
      scheduleUpdate();
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('pageshow', measure);
    const layoutObserver = new ResizeObserver(measure);
    layoutObserver.observe(article);
    layoutObserver.observe(article.closest('.article-layout'));
    if (header) layoutObserver.observe(header);
    measure();
  },
};

const Clipboard = {
  init() {
    if (!navigator.clipboard?.writeText) return;

    const copyLink = document.querySelector('[data-copy-link]');
    if (copyLink) {
      copyLink.hidden = false;
      const status = document.querySelector('[data-article-status]');
      copyLink.addEventListener('click', async () => {
        try {
          const url = new URL(location.href);
          url.hash = '';
          await navigator.clipboard.writeText(url.href);
          copyLink.classList.add('is-copied');
          if (status) status.textContent = 'Article link copied.';
          setTimeout(() => copyLink.classList.remove('is-copied'), 1500);
        } catch {
          if (status) status.textContent = 'Could not copy the article link.';
        }
      });
    }

    document.querySelectorAll('.article-prose pre > code').forEach((code) => {
      if (code.classList.contains('language-mermaid')) return;
      const pre = code.parentElement;
      const wrapper = document.createElement('div');
      wrapper.className = 'code-block';
      pre.before(wrapper);
      wrapper.append(pre);

      const button = document.createElement('button');
      button.className = 'copy-button';
      button.type = 'button';
      button.setAttribute('aria-label', 'Copy code');
      button.textContent = 'Copy';
      wrapper.append(button);

      let timer;
      button.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(code.textContent);
          button.textContent = 'Copied';
        } catch {
          button.textContent = 'Try again';
        }
        clearTimeout(timer);
        timer = setTimeout(() => { button.textContent = 'Copy'; }, 1500);
      });
    });
  },
};

const ImageLightbox = {
  init() {
    const images = [...document.querySelectorAll('.article-prose img')].filter((image) => !image.closest('a, button'));
    if (!images.length || !window.HTMLDialogElement) return;

    const dialog = document.createElement('dialog');
    dialog.className = 'site-dialog image-dialog';
    dialog.setAttribute('aria-label', 'Image preview');
    dialog.innerHTML = `
      <form method="dialog"><button class="icon-button" aria-label="Close image">&times;</button></form>
      <figure><img alt=""><figcaption></figcaption></figure>
    `;
    document.body.append(dialog);
    const preview = dialog.querySelector('img');
    const caption = dialog.querySelector('figcaption');

    for (const image of images) {
      if (!image.hasAttribute('loading')) image.loading = 'lazy';
      const button = document.createElement('button');
      button.className = 'image-zoom';
      button.type = 'button';
      button.setAttribute('aria-label', image.alt ? `Enlarge image: ${image.alt}` : 'Enlarge image');
      image.before(button);
      button.append(image);
      button.addEventListener('click', () => {
        preview.src = image.currentSrc || image.src;
        preview.alt = image.alt;
        caption.textContent = image.alt;
        caption.hidden = !image.alt;
        dialog.showModal();
      });
    }

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  },
};

const ArticleClaps = {
  key: 'portfolio-post-claps',

  read() {
    try {
      return JSON.parse(Settings.read(this.key)) || {};
    } catch {
      return {};
    }
  },

  init() {
    const btn = document.querySelector('[data-clap-button]');
    if (!btn) return;
    const countEl = btn.querySelector('[data-clap-count]');
    const url = btn.dataset.clapButton;

    const sync = () => {
      const counts = this.read();
      if (countEl) countEl.textContent = counts[url] || 0;
    };

    btn.hidden = false;
    btn.addEventListener('click', () => {
      const counts = this.read();
      counts[url] = (counts[url] || 0) + 1;
      Settings.write(this.key, JSON.stringify(counts));
      sync();
      btn.classList.remove('animate-jelly');
      void btn.offsetWidth;
      btn.classList.add('animate-jelly');
    });

    sync();
  },
};

ArticleBookmarks.init();
ArticleClaps.init();
ArticleNavigation.init();
Clipboard.init();
ImageLightbox.init();
