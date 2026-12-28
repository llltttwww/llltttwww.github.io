const topic = document.getElementById('topic');
const papers = document.querySelectorAll('.paper');
const viewer = document.getElementById('viewer');
const dismiss = document.getElementById('dismiss');

function filterPapers() {
  for (const paper of papers) {
    paper.hidden = topic.value !== 'all' && paper.dataset.kind !== topic.value;
  }
}

topic.closest('label').hidden = false;
topic.onchange = filterPapers;
filterPapers();

// Keep direct links to papers accessible when a topic filter is active.
function revealPaper(hash) {
  const target = document.getElementById(hash.slice(1));
  if (target?.matches('.paper[hidden]')) {
    topic.value = 'all';
    filterPapers();
  }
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

// Only count visible loads of the production homepage, never hash changes or previews.
function recordVisit() {
  if (location.origin !== 'https://llltttwww.github.io' ||
      !['/', '/index.html'].includes(location.pathname) ||
      window.top !== window || navigator.webdriver ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  if (document.visibilityState !== 'visible') {
    document.addEventListener('visibilitychange', recordVisit, {once: true});
    return;
  }

  // No cookies or fingerprinting. If storage is blocked, count a page view only.
  let visitor = 'na';
  try {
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

  fetch('https://tianwei-home-traffic-64.marvelousanvil32.chatgpt.site/api/visit', {
    method: 'POST', body: visitor, keepalive: true, credentials: 'omit',
    referrerPolicy: 'no-referrer', redirect: 'error'
  }).catch(() => {});
}
recordVisit();
