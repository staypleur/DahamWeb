const copyAddress = document.querySelector('[data-copy-address]');
copyAddress?.addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText(copyAddress.dataset.copyAddress);
    status.textContent = '센터 주소를 복사했습니다.';
  } catch {
    status.textContent = '주소 복사가 되지 않았습니다. 위 주소를 선택해 복사해 주세요.';
  }
});

const guideChoices = document.querySelectorAll('[data-guide]');
const prepList = document.querySelector('#prep-list');
const prepMeter = document.querySelector('#prep-meter');

function updatePrep() {
  const active = prepList.querySelectorAll('li:not([hidden]) input');
  const done = [...active].filter(item => item.checked).length;
  prepMeter.max = active.length;
  prepMeter.value = done;
  document.querySelector('#prep-status').textContent = done === active.length
    ? '상담 준비 완료 (' + done + '/' + active.length + ')'
    : active.length + '개 중 ' + done + '개 확인';
}

guideChoices.forEach(choice => choice.addEventListener('click', () => {
  guideChoices.forEach(button => {
    const selected = button === choice;
    button.setAttribute('aria-pressed', String(selected));
    document.querySelector('#guide-' + button.dataset.guide).hidden = !selected;
  });
  const ready = choice.dataset.guide === 'ready';
  document.querySelector('#prep-title').textContent = ready
    ? '방문 일정과 비용을 함께 살펴봅니다' : '등급 신청부터 도와드립니다';
  document.querySelector('#prep-help').textContent = ready
    ? '필요한 돌봄과 원하는 방문 시간을 말씀해 주세요. 이용 계획에 맞춰 일정과 예상 비용을 안내합니다.'
    : '인정서가 없어도 괜찮습니다. 지금 필요한 도움을 말씀해 주시면 신청 절차를 안내해 드립니다.';
  updatePrep();
}));
prepList.addEventListener('change', updatePrep);
document.querySelector('#prep-reset').addEventListener('click', () => {
  prepList.querySelectorAll('input').forEach(item => { item.checked = false; });
  updatePrep();
});
updatePrep();

// A public feed maintained by GitHub Actions; no visitor credentials are used.
const blogDataRoot = 'https://raw.githubusercontent.com/staypleur/DahamWeb/main/dist/blog/';
const filters = document.querySelector('#news-filters');
const grid = document.querySelector('.news-grid');
const topicButtons = [...filters.querySelectorAll('button')];
const topics = topicButtons.slice(1).map(button => button.textContent);
let blogData;
function showTopic(selected) {
  const {entries, root} = blogData;
  const visible = selected === topicButtons[0] ? entries.slice(0, 3)
    : entries.filter(post => post.topic === selected.textContent).slice(0, 3);
  topicButtons.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
  const cards = visible.map(post => {
    const card = document.createElement('a');
    card.href = post.url;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    if (typeof post.image === 'string' && /^latest-\d+\.(png|jpg|webp)$/.test(post.image)) {
      const image = document.createElement('img');
      image.className = 'news-background';
      image.src = root + post.image;
      image.alt = '';
      image.loading = 'lazy';
      card.append(image);
    }
    const date = document.createElement('small');
    date.textContent = `${post.topic} · ${post.date}`;
    const title = document.createElement('h3');
    title.textContent = post.title;
    const read = document.createElement('span');
    read.textContent = '블로그에서 읽기 ↗';
    card.append(date, title, read);
    return card;
  });
  grid.replaceChildren(...cards);
}
topicButtons.forEach(button => button.addEventListener('click', () => showTopic(button)));

async function refreshBlogCards(root) {
  try {
    const response = await fetch(`${root}posts.json?t=${Math.floor(Date.now() / 900000)}`, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('Blog feed unavailable');
    const feed = await response.json();
    if (!Array.isArray(feed.posts) || feed.posts.length !== 3) throw new Error('Invalid blog feed');
    if (!Array.isArray(feed.more) || feed.more.length > 9) return;
    const entries = feed.posts.concat(feed.more);
    if (entries.some(post => !topics.includes(post.topic) ||
        !/^https:\/\/blog\.naver\.com\/gilbert61\/\d+$/.test(post.url) ||
        typeof post.title !== 'string' || !/^\d{4}\.\d{2}\.\d{2}$/.test(post.date))) return;
    if (grid.contains(document.activeElement) || (blogData && feed.updatedAt <= blogData.updatedAt)) return;
    blogData = {entries, root, updatedAt: feed.updatedAt};
    filters.hidden = false;
    for (const button of topicButtons.slice(1)) {
      button.hidden = !entries.some(post => post.topic === button.textContent);
    }
    const current = topicButtons.find(button => button.getAttribute('aria-pressed') === 'true');
    showTopic(current.hidden ? topicButtons[0] : current);
  } catch {
    // Keep the last available cards when the feed or network is unavailable.
  }
}
(async () => {
  await refreshBlogCards('blog/');
  await refreshBlogCards(blogDataRoot);
})();
setInterval(() => refreshBlogCards(blogDataRoot), 900000);

// Open the fee FAQ for both the service link and direct visits.
function showBathFees() {
  if (location.hash !== '#bath-fees') return;
  const fees = document.getElementById('bath-fees');
  if (fees) fees.open = true;
}
window.addEventListener('hashchange', showBathFees);
document.querySelector('a[href="#bath-fees"]')?.addEventListener('click', () => {
  document.getElementById('bath-fees').open = true;
});
showBathFees();

// Keep the header in sync with the section below it, including direct links.
(() => {
  const header = document.querySelector('header');
  const links = [...document.querySelectorAll('#nav a')];
  const sections = [...document.querySelectorAll('main > section, #contact')];
  const parent = {'service-area': 'services', process: 'start-guide'};
  let pending = false;
  function update() {
    pending = false;
    const line = Math.max(0, header.getBoundingClientRect().bottom) + Math.min(90, innerHeight * .15);
    const section = sections.find(item => {
      const rect = item.getBoundingClientRect();
      return rect.top <= line && rect.bottom > line;
    });
    const id = section?.id;
    for (const link of links) {
      if (id && link.hash === '#' + (parent[id] || id)) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function schedule() {
    if (!pending) requestAnimationFrame(update);
    pending = true;
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
  update();
})();

// Static same-origin counters. Never include form values or destination URLs.
(() => {
  if (!['dahamcare.kr', 'www.dahamcare.kr'].includes(location.hostname) ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  function count(action) {
    fetch('/metrics/' + action + '.txt', {
      cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer',
      mode:'same-origin', keepalive:true
    }).catch(() => {});
  }
  document.addEventListener('click', event => {
    if (!event.isTrusted || event.defaultPrevented) return;
    const link = event.target.closest('a');
    if (!link) return;
    if (link.protocol === 'tel:') count('phone');
    else if (link.hostname === 'talk.naver.com') count('talk');
    else if (link.hostname === 'map.naver.com') count('directions');
  });
  const fields = document.querySelector('.cost-fields');
  function firstChange(event) {
    if (!event.isTrusted || !event.target.matches('input,select')) return;
    fields.removeEventListener('input', firstChange);
    count('calculator');
  }
  fields.addEventListener('input', firstChange);
})();

// Keep only the display preference, never the visitor's care schedule.
(() => {
  const controls = [...document.querySelectorAll('#text-size button')];
  function applySize(size) {
    document.documentElement.dataset.size = size;
    controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.size === size)));
  }
  try {
    const saved = localStorage.getItem('daham-text-size');
    if (controls.some(button => button.dataset.size === saved)) applySize(saved);
  } catch { /* The controls also work with storage disabled. */ }
  controls.forEach(button => button.addEventListener('click', () => {
    applySize(button.dataset.size);
    try { localStorage.setItem('daham-text-size', button.dataset.size); } catch {}
  }));
})();
