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
