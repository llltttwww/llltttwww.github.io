const root = document.documentElement;
const language = document.getElementById('language');
const topic = document.getElementById('topic');
const papers = document.querySelectorAll('.paper');
const viewer = document.getElementById('viewer');
const dismiss = document.getElementById('dismiss');
const isChinese = () => root.lang === 'zh-CN';

function setLanguage(lang) {
  root.lang = lang === 'zh-CN' ? 'zh-CN' : 'en';
  const zh = isChinese();
  language.textContent = zh ? 'EN' : '中文';
  language.setAttribute('aria-label', zh ? 'Switch to English' : '切换至中文');
  dismiss.setAttribute('aria-label', zh ? '关闭' : 'Close');
  topic.setAttribute('aria-label', zh ? '按方向筛选论文' : 'Filter publications by topic');
  for (const option of topic.options) {
    option.dataset.en ??= option.textContent;
    option.textContent = zh ? option.dataset.zh : option.dataset.en;
  }
}

let preferred;
try {
  preferred = localStorage.getItem('tl-language') || JSON.parse(localStorage.getItem('tl-home'))?.[0];
} catch {}
setLanguage(preferred);
language.hidden = false;
language.onclick = () => {
  setLanguage(isChinese() ? 'en' : 'zh-CN');
  try { localStorage.setItem('tl-language', root.lang); } catch {}
};

function filterPapers() {
  for (const paper of papers) {
    paper.hidden = topic.value !== 'all' && paper.dataset.kind !== topic.value;
  }
}

topic.closest('label').hidden = false;
topic.onchange = filterPapers;
filterPapers();

// Links in the introduction should always reach the cited work.
function revealPaper(hash) {
  const target = document.getElementById(hash.slice(1));
  if (target?.matches('.paper[hidden]')) {
    topic.value = 'all';
    filterPapers();
  }
}
for (const link of document.querySelectorAll('#about a[href^="#"]')) {
  link.addEventListener('click', () => revealPaper(link.hash));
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
    const ref = isChinese() ? '图 ' + fig + ' · 第 ' + page + ' 页' : 'Figure ' + fig + ' · p. ' + page;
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
