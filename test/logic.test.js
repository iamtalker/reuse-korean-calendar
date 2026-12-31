const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), C = require('../logic.js');
const page = fs.readFileSync(__dirname + '/../index.html', 'utf8');
test('알려진 설, 부처님오신날, 추석', () => {
  for (const [y, s, b, c] of [[1988, '02-18', '05-23', '09-25'], [2023, '01-22', '05-27', '09-29'], [2025, '01-29', '05-05', '10-06'], [2026, '02-17', '05-24', '09-25'], [2027, '02-07', '05-13', '09-15']])
    assert.deepStrictEqual([C.Y[y].seol, C.Y[y].budd, C.Y[y].chu], [s, b, c]);
  assert.ok(Object.values(C.Y).every(o => o.seol && o.budd && o.chu && !o.close));
});
test('요일이 같다는 것은 모든 날의 요일이 같다는 뜻이다', () => {
  const days = y => { const r = []; for (let d = Date.UTC(y, 0, 1); d < Date.UTC(y + 1, 0, 1); d += 864e5) { const t = new Date(d); r.push(t.toISOString().slice(5, 10) + t.getUTCDay()); } return r.join(); };
  const by = {}; for (let y = C.FIRST; y <= C.LAST; y++) (by[days(y)] ??= []).push(y);
  for (const ys of Object.values(by)) for (const y of ys) assert.deepStrictEqual(C.same(y, 'week'), ys.filter(v => v !== y));
});
test('글에 적은 수', () => {
  const p = C.pairs(), n = C.LAST - C.FIRST + 1, has = new Set(p.flat());
  assert.deepStrictEqual([p.length, n, n - has.size, C.same(2027, 'feast').length], [10, 229, 209, 0]);
  assert.strictEqual(p.filter(([a, b]) => a < 2100 && b > 2100).length, 8);
  assert.deepStrictEqual(p.filter(([, b]) => b <= 2050), [[1939, 2034], [1951, 2046]]);
  for (const [a, b] of p) { let k = b - a; for (let y = a; y < b; y++) k += C.leap(y); assert.strictEqual(k % 7, 0); if (b - a === 152) assert.strictEqual(k, 189); if (b - a === 95) assert.strictEqual(k, 119); }
  for (let y = 1921; y <= 2130; y++) assert.notStrictEqual(C.Y[y].week, C.Y[y + 19].week); // 19년 뒤에는 요일이 맞지 않는다
  for (const s of ['열 쌍', '229해 가운데 209해', '여덟 쌍', '1939년과 2034년, 1951년과 2046년']) assert.ok(page.includes(s), s);
  assert.strictEqual(C.same(2027, 'week').find(y => y > 2027), 2038);
});
