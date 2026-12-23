// 2026 보건복지부 고시 제13조, 제17~19조. 일반 주간 1일 1회 기준.
const limits = [0, 2512900, 2331200, 1528200, 1409700, 1208900];
const fees = {30:17450, 60:25320, 90:34120, 120:43430, 150:50640, 180:57020, 210:63530, 240:70080};
const won = value => value.toLocaleString('ko-KR') + '원';
const cost = document.querySelector('#cost');
const field = id => cost.querySelector('#cost-' + id);
const duration = field('minutes');

function estimateCare() {
  const grade = Number(field('grade').value);
  const limit = limits[grade];
  const minutes = Number(duration.value || 180);
  const allowed = Object.keys(fees).map(Number).filter(t =>
    (grade <= 2 || t <= 180) && (grade !== 5 || t >= 120));
  if (duration.dataset.grade !== String(grade)) {
    duration.replaceChildren(...allowed.map(t => new Option(t + '분', t)));
    duration.value = allowed.includes(minutes) ? minutes : 180;
    duration.dataset.grade = grade;
  }
  const count = field('count').valueAsNumber;
  const rate = Number(field('rate').value);
  const fee = fees[duration.value];
  field('limit').textContent = won(limit);
  field('fee').textContent = won(fee);
  field('note').hidden = grade !== 5;
  const valid = Number.isInteger(count) && count >= 1 && count <= 31;
  field('count').setAttribute('aria-invalid', String(!valid));
  const total = fee * count;
  const excess = Math.max(0, total - limit);
  const share = Math.round(Math.min(total, limit) * rate / 100);
  field('result').textContent = valid ? won(share + excess) : '1~31회 사이의 정수를 입력하세요.';
  field('detail').textContent = valid
    ? '월 급여비용 ' + won(total) + ' · 한도 내 부담 ' + won(share) + ' · 한도 초과 전액 부담 ' + won(excess)
    : '';
}
cost.addEventListener('input', estimateCare);
window.addEventListener('pageshow', estimateCare);
estimateCare();
