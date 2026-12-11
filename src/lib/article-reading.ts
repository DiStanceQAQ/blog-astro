const content = document.querySelector<HTMLElement>('.article-content');
const outline = document.querySelector<HTMLDetailsElement>('.article-outline');
const sectionLinks = [...document.querySelectorAll<HTMLAnchorElement>('.article-toc-list a')];
const headings = [...(content?.querySelectorAll<HTMLElement>('h2[id], h3[id]') ?? [])];

for (const heading of headings) {
  const link = document.createElement('a');
  link.className = 'heading-link';
  link.href = `#${encodeURIComponent(heading.id)}`;
  link.setAttribute('aria-label', `跳转到章节：${heading.textContent}`);
  link.textContent = '#';
  heading.append(link);
}

outline?.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('a')) {
    const link = event.target.closest('a');
    const heading = link && document.getElementById(decodeURIComponent(link.hash.slice(1)));
    heading?.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });
    outline.open = false;
  }
});

if (headings.length && sectionLinks.length) {
  let pendingFrame = false;
  function updateCurrentSection() {
    pendingFrame = false;
    let current = '';
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top > 100) break;
      current = heading.id;
    }
    for (const link of sectionLinks) {
      if (decodeURIComponent(link.hash.slice(1)) === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', () => {
    if (pendingFrame) return;
    pendingFrame = true;
    requestAnimationFrame(updateCurrentSection);
  }, { passive: true });
  window.addEventListener('load', updateCurrentSection, { once: true });
  updateCurrentSection();
}

for (const pre of content?.querySelectorAll('pre') ?? []) {
  const code = pre.querySelector('code');
  if (!code || code.classList.contains('language-mermaid') || !navigator.clipboard) continue;
  const frame = document.createElement('div');
  frame.className = 'article-code';
  const toolbar = document.createElement('div');
  toolbar.className = 'article-code-bar';
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.textContent = '复制代码';
  copy.setAttribute('aria-live', 'polite');
  let reset: number | undefined;
  copy.addEventListener('click', async () => {
    window.clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(code.textContent ?? '');
      copy.textContent = '已复制';
    } catch {
      copy.textContent = '复制失败';
    }
    reset = window.setTimeout(() => { copy.textContent = '复制代码'; }, 1800);
  });
  toolbar.append(copy);
  pre.before(frame);
  frame.append(toolbar, pre);
}

for (const table of content?.querySelectorAll('table') ?? []) {
  const frame = document.createElement('div');
  frame.className = 'article-table';
  frame.tabIndex = 0;
  frame.setAttribute('role', 'region');
  frame.setAttribute('aria-label', '文章表格');
  table.before(frame);
  frame.append(table);
}
