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
async function refreshBlogCards(root) {
  try {
    const response = await fetch(`${root}posts.json?t=${Math.floor(Date.now() / 900000)}`, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('Blog feed unavailable');
    const feed = await response.json();
    if (!Array.isArray(feed.posts) || feed.posts.length !== 3) throw new Error('Invalid blog feed');
    const cards = feed.posts.map(post => {
      if (!/^https:\/\/blog\.naver\.com\/gilbert61\/\d+$/.test(post.url) || typeof post.title !== 'string' || !/^\d{4}\.\d{2}\.\d{2}$/.test(post.date)) throw new Error('Invalid post');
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
      date.textContent = `블로그 소식 · ${post.date}`;
      const title = document.createElement('h3');
      title.textContent = post.title;
      const read = document.createElement('span');
      read.textContent = '블로그에서 읽기 ↗';
      card.append(date, title, read);
      return card;
    });
    const grid = document.querySelector('.news-grid');
    // Do not replace a card while someone is navigating it with the keyboard.
    if (grid && !grid.contains(document.activeElement)) grid.replaceChildren(...cards);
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
