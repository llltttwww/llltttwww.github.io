const doc = document.documentElement;
const langButton = document.querySelector('#language');
const themeButton = document.querySelector('#theme');
const viewer = document.querySelector('#viewer');
const isChinese = () => doc.lang === 'zh-CN';

function preferences(language, mode) {
  doc.lang = language === 'zh-CN' ? language : 'en';
  doc.dataset.mode = mode === 'dark' ? 'dark' : 'light';
  const dark = doc.dataset.mode === 'dark';
  langButton.textContent = isChinese() ? 'EN' : '中文';
  langButton.setAttribute('aria-label',isChinese() ? 'Switch to English' : '切换至中文');
  themeButton.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
  const label = isChinese() ? (dark?'浅色模式':'深色模式') : (dark?'Light mode':'Dark mode');
  themeButton.setAttribute('aria-label',label);
  document.querySelector('#dismiss').setAttribute('aria-label',isChinese() ? '关闭' : 'Close');
  try { localStorage.setItem('tl-home', JSON.stringify([doc.lang,doc.dataset.mode])); } catch {}
}
let saved;
try { saved = JSON.parse(localStorage.getItem('tl-home')); } catch {}
preferences(saved?.[0],saved?.[1]);
langButton.onclick = () => preferences(isChinese()?'en':'zh-CN',doc.dataset.mode);
themeButton.onclick = () => preferences(doc.lang,doc.dataset.mode==='dark'?'light':'dark');

const topics = document.querySelectorAll('[data-topic]');
for (const button of topics) button.onclick = () => {
  const topic = button.dataset.topic;
  for (const tab of topics) tab.setAttribute('aria-pressed',tab===button);
  for (const item of document.querySelectorAll('.paper')) item.hidden = topic!=='all' && item.dataset.kind!==topic;
};
for (const toggle of document.querySelectorAll('.actions button')) toggle.onclick = () => {
  const panel = document.getElementById(toggle.getAttribute('aria-controls'));
  panel.hidden = !panel.hidden;
  toggle.setAttribute('aria-expanded',!panel.hidden);
};
for (const frame of document.querySelectorAll('.thumb')) frame.onclick = event => {
  if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  const large = document.querySelector('#enlarged');
  large.src = frame.href;
  large.alt = frame.querySelector('img').alt;
  const {fig,page,link} = frame.dataset;
  const title = frame.closest('article').querySelector('h3').innerText.split(':')[0];
  const where = isChinese() ? '图 '+fig+' · 第 '+page+' 页' : 'Figure '+fig+' · p. '+page;
  document.querySelector('#caption').textContent = title+' / '+where;
  document.querySelector('#source').href = link;
  viewer.showModal();
};
document.querySelector('#dismiss').onclick = () => viewer.close();
viewer.onclick = event => {
  const r = viewer.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) viewer.close();
};
