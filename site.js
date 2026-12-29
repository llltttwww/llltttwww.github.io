const topic = document.getElementById('topic');
const papers = document.querySelectorAll('.paper');
const viewer = document.getElementById('viewer');
const dismiss = document.getElementById('dismiss');

const paperToggle = document.getElementById('toggle-papers');
const previewSize = 4;
let expanded = false;

function filterPapers() {
  const filtered = topic.value !== 'all';
  papers.forEach((paper, index) => {
    paper.hidden = filtered ? paper.dataset.kind !== topic.value : !expanded && index >= previewSize;
  });
  paperToggle.hidden = filtered || papers.length <= previewSize;
  paperToggle.setAttribute('aria-expanded', String(expanded));
  paperToggle.querySelector('span').textContent = expanded
    ? 'Show fewer publications'
    : `Show all ${papers.length} publications`;
}

paperToggle.onclick = () => {
  expanded = !expanded;
  filterPapers();
  if (expanded) {
    // Keep keyboard navigation at the first newly visible paper.
    papers[previewSize].querySelector('h3 a').focus({preventScroll: true});
    papers[previewSize].scrollIntoView({block: 'nearest'});
  } else {
    paperToggle.scrollIntoView({block: 'nearest'});
  }
};

topic.closest('label').hidden = false;
topic.onchange = filterPapers;
filterPapers();

// A direct link must also work for a paper outside the initial selection.
function revealPaper(hash) {
  const target = document.getElementById(hash.slice(1));
  if (!target?.matches('.paper[hidden]')) return;
  topic.value = 'all';
  expanded = Array.from(papers).indexOf(target) >= previewSize;
  filterPapers();
  target.scrollIntoView({block: 'start'});
}
window.addEventListener('hashchange', () => revealPaper(location.hash));
revealPaper(location.hash);

for (const toggle of document.querySelectorAll('.actions button')) {
  toggle.hidden = false;
  toggle.onclick = () => {
    const note = document.getElementById(toggle.getAttribute('aria-controls'));
    note.hidden = !note.hidden;
    toggle.setAttribute('aria-expanded', String(!note.hidden));
  };
}

for (const figure of document.querySelectorAll('.thumb')) {
  figure.onclick = event => {
    if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const enlarged = document.getElementById('enlarged');
    enlarged.src = figure.href;
    enlarged.alt = figure.querySelector('img').alt;
    const {fig, page, link} = figure.dataset;
    const title = figure.closest('article').querySelector('h3').textContent.split(':')[0];
    const ref = 'Figure ' + fig + ' · p. ' + page;
    document.getElementById('caption').textContent = title + ' / ' + ref;
    document.getElementById('source').href = link;
    viewer.showModal();
  };
}
dismiss.onclick = () => viewer.close();
viewer.onclick = event => {
  const r = viewer.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) {
    viewer.close();
  }
};

// The private report links here because only this origin can set its own preference.
const exclusionKey = 'tw.home.exclude';
function excludeThisBrowser() {
  const banner = document.createElement('aside');
  banner.className = 'wrap';
  banner.style.cssText = 'padding:12px 0;border-bottom:1px solid var(--line);text-align:center';
  const note = document.createElement('span');
  note.setAttribute('role', 'status');
  banner.append(note);
  const action = (label, run) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.style.cssText = 'margin-left:14px;color:var(--link);text-decoration:underline';
    button.textContent = label;
    button.onclick = run;
    banner.append(button);
    return button;
  };
  try {
    localStorage.setItem(exclusionKey, '1');
    if (localStorage.getItem(exclusionKey) !== '1') throw new Error();
    note.textContent = 'Visits from this browser are now excluded.';
    const undo = action('Count future visits', () => {
      try {
        localStorage.removeItem(exclusionKey);
        note.textContent = 'Exclusion removed. Your browser privacy settings still apply.';
        undo.remove();
      } catch {
        note.textContent = 'Could not change this preference. Check your browser storage settings.';
      }
    });
  } catch {
    note.textContent = 'Storage is blocked. This visit was skipped, but the preference could not be saved.';
  }
  action('Dismiss', () => banner.remove());
  document.body.prepend(banner);
  history.replaceState(null, '', location.pathname);
}

// Only count visible loads of the production homepage, never hash changes or previews.
function recordVisit() {
  if (location.origin !== 'https://llltttwww.github.io' ||
      !['/', '/index.html'].includes(location.pathname) ||
      window.top !== window) return;
  if (location.hash === '#exclude-me') {
    excludeThisBrowser();
    return;
  }
  if (navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  if (document.visibilityState !== 'visible') {
    document.addEventListener('visibilitychange', recordVisit, {once: true});
    return;
  }

  // No cookies or fingerprinting. If storage is blocked, count a page view only.
  let visitor = 'na';
  try {
    if (localStorage.getItem(exclusionKey) === '1') return;
    const key = 'tw.home.visitor';
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    const now = Date.now();
    if (saved?.expires > now && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(saved.id)) {
      visitor = saved.id;
    } else {
      const id = crypto.randomUUID();
      localStorage.setItem(key, JSON.stringify({id, expires: now + 90 * 86400000}));
      visitor = id;
    }
  } catch {}

  // Drop the full URL here, before anything leaves the browser.
  let source = '';
  try {
    const ref = new URL(document.referrer);
    const host = ref.hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
    if (['https:', 'http:'].includes(ref.protocol) && host.length <= 253 &&
        /^(?:[a-z0-9-]+\.)+[a-z]{2,63}$/.test(host) &&
        !/\.(?:local|internal|lan|localhost|home|test|invalid)$/.test(host)) source = host;
  } catch {}
  fetch('https://tianwei-home-traffic-64.marvelousanvil32.chatgpt.site/api/visit', {
    method: 'POST', body: visitor + '\n' + source, keepalive: true, credentials: 'omit',
    referrerPolicy: 'no-referrer', redirect: 'error'
  }).catch(() => {});
}
recordVisit();
