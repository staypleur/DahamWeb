// 보건복지부 2026.10.30 발표자료 붙임 2. 평일 주간 1일 1회 기준.
const careRates = {
  2027: {
    bath: {home:51870, vehicle:92140, assisted:83070},
    limits: [0, 2891400, 2682300, 1586300, 1462000, 1254900],
    fees: {30:18110, 60:26280, 90:35420, 120:45080, 150:52560, 180:59190, 210:65940, 240:72740}
  },
  2026: {
    bath: {home:50100, vehicle:88990, assisted:80230},
    limits: [0, 2512900, 2331200, 1528200, 1409700, 1208900],
    fees: {30:17450, 60:25320, 90:34120, 120:43430, 150:50640, 180:57020, 210:63530, 240:70080}
  }
};
const won = value => value.toLocaleString('ko-KR') + '원';
const cost = document.querySelector('#cost');
const field = id => cost.querySelector('#cost-' + id);
const duration = field('minutes');

const weekdays = [...cost.querySelectorAll('.weekdays input')];
let manualCare = field('count').value;
let manualBath = field('baths').value;

function applySchedule(year, month) {
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const frequencies = Array(7).fill(0);
  for (let day = 1; day <= days; day++) {
    frequencies[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]++;
  }
  const chosen = weekdays.filter(day => day.checked);
  const count = field('count');
  count.max = days;
  if (chosen.length) {
    if (!count.readOnly) manualCare = count.value;
    count.readOnly = true;
    count.value = chosen.reduce((n, day) => n + frequencies[day.value], 0);
  } else if (count.readOnly) {
    count.readOnly = false;
    count.value = manualCare;
  }
  const bathDay = field('bath-day').value;
  const baths = field('baths');
  const maxBaths = Math.max(...frequencies);
  if (bathDay !== '') {
    if (!baths.disabled) manualBath = baths.value;
    baths.disabled = true;
    baths.value = frequencies[bathDay];
  } else if (baths.disabled) {
    baths.disabled = false;
    baths.value = manualBath;
  }
  for (const option of baths.options) option.disabled = Number(option.value) > maxBaths;
  const adjusted = Number(baths.value) > maxBaths;
  if (adjusted) baths.value = maxBaths;
  if (adjusted) field('status').textContent = '선택한 달의 목욕 횟수를 ' + maxBaths + '회로 조정했습니다.';
  return {days, maxBaths};
}

function estimateCare() {
  field('status').textContent = '';
  field('manual').hidden = true;
  const year = field('year').value;
  const {limits, fees, bath} = careRates[year];
  const month = Number(field('month').value);
  const {days, maxBaths} = applySchedule(Number(year), month);
  field('year-label').textContent = year + '년 ' + month + '월';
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
  const baths = Number(field('baths').value);
  const bathFee = bath[field('bath').value];
  const valid = Number.isInteger(count) && count >= 0 && count <= days;
  field('count').setAttribute('aria-invalid', String(!valid));
  field('note').hidden = grade !== 5 || !count;
  const subtotal = (price, n) => n ? won(price) + ' × ' + n + '회 = ' + won(price * n) : '미이용';
  field('fee').textContent = valid ? subtotal(fee, count) : '횟수 확인';
  field('bath-fee').textContent = subtotal(bathFee, baths);
  const total = fee * count + bathFee * baths;
  const excess = Math.max(0, total - limit);
  field('copy').disabled = field('print').disabled = !valid;
  field('budget').hidden = !valid;
  if (valid) {
    const left = Math.max(0, limit - total);
    const percent = total / limit * 100;
    field('meter').value = Math.min(100, percent);
    field('percent').textContent = percent.toFixed(1) + '% 사용';
    field('balance').textContent = excess ? '한도 초과 ' + won(excess) : '남은 한도 ' + won(left);
    field('budget').classList.toggle('over', excess > 0);
    const careMore = Math.min(days - count, Math.floor(left / fee));
    const bathMore = Math.min(maxBaths - baths, Math.floor(left / bathFee));
    const options = [];
    if (careMore) options.push('방문요양 ' + duration.value + '분 ' + careMore + '회');
    if (bathMore) options.push('방문목욕 ' + bathMore + '회');
    field('extra').textContent = options.length
      ? '한도 내 추가 예상 · ' + options.join(' 또는 ')
      : '현재 조건에서 한도 내 추가 이용은 어렵습니다.';
    field('budget').querySelector('small').hidden = !options.length;
  }
  const share = Math.round(Math.min(total, limit) * rate / 100);
  field('result').textContent = valid ? won(share + excess) : '방문요양 횟수는 0~' + days + ' 사이의 정수로 입력하세요.';
  field('detail').textContent = valid
    ? '월 급여비용 ' + won(total) + ' · 한도 내 부담 ' + won(share) + ' · 한도 초과 전액 부담 ' + won(excess)
    : '';
}
cost.addEventListener('input', estimateCare);
window.addEventListener('pageshow', estimateCare);
estimateCare();

field('reset').addEventListener('click', () => {
  weekdays.forEach(day => { day.checked = false; });
  field('count').readOnly = false;
  field('baths').disabled = false;
  for (const id of ['month', 'bath-day', 'year', 'grade', 'bath', 'baths', 'rate']) {
    const select = field(id);
    select.value = Array.from(select.options).find(option => option.defaultSelected)?.value ?? select.options[0].value;
  }
  field('count').value = field('count').defaultValue;
  duration.value = '180';
  estimateCare();
  field('status').textContent = '처음 설정으로 돌아갔습니다.';
});

function estimateLines() {
  const careDays = weekdays.filter(day => day.checked).map(day => day.parentElement.textContent).join('·');
  return [
    '다함재가복지센터 · ' + field('year-label').textContent + ' 예상 본인부담금 ' + field('result').textContent,
    field('grade').value + '등급 · 본인부담률 ' + field('rate').value + '%',
    '요양 일정 · ' + (careDays || '횟수 직접 입력') + ' / 목욕 일정 · ' + field('bath-day').selectedOptions[0].textContent,
    '방문요양 ' + duration.value + '분 · ' + field('fee').textContent,
    '방문목욕 ' + field('bath').selectedOptions[0].textContent + ' · ' + field('bath-fee').textContent,
    field('detail').textContent,
    '월 한도 ' + field('limit').textContent + ' · ' + field('balance').textContent,
    field('extra').textContent + ' (일정 확인 필요)',
    'https://dahamcare.kr/#cost'
  ];
}

field('print').addEventListener('click', () => {
  const lines = estimateLines().map(text => {
    const line = document.createElement('p');
    line.textContent = text;
    return line;
  });
  document.getElementById('estimate-lines').replaceChildren(...lines);
  document.body.classList.add('printing-estimate');
  window.print();
  });
window.addEventListener('afterprint', () => {
  document.body.classList.remove('printing-estimate');
});

field('copy').addEventListener('click', async () => {
  const text = estimateLines().join('\n');
  try {
    await navigator.clipboard.writeText(text);
    field('status').textContent = '계산 결과를 복사했습니다.';
  } catch {
    field('manual').value = text;
    field('manual').hidden = false;
    field('manual').select();
    field('status').textContent = '아래 내용을 직접 복사해 주세요.';
  }
});
