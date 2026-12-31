/* 어느 해의 달력을 다른 해에 다시 쓸 수 있는지 본다. 1921~2149년. 음력은 data.js(직접 계산해 천문연과 1920~2050년을 맞춰 본 표)를 쓴다. */
(function (root, make) { if (typeof module === 'object') module.exports = make(require('./data.js')); else root.Cal = make(LUNAR); })(this, D => {
  const FIRST = 1921, LAST = 2149, bis = new Set(D.bis), risky = new Set(D.close), Y = {};
  const leap = y => new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1, year = d => new Date(d * 864e5).getUTCFullYear();
  for (let y = FIRST; y <= LAST; y++) Y[y] = { y, week: new Date(Date.UTC(y, 0, 1)).getUTCDay() + (leap(y) ? 7 : 0), close: false };
  let day = D.first, num = D.num;
  [...D.big].forEach((b, i) => {
    if (i && !bis.has(i)) num = num % 12 + 1;
    const add = { 1: ['seol', 0], 4: ['budd', 7], 8: ['chu', 14] }[num];
    if (add && !bis.has(i)) { const d = day + add[1], o = Y[year(d)]; if (o) { o[add[0]] = new Date(d * 864e5).toISOString().slice(5, 10); if (risky.has(i)) o.close = true; } }
    day += 29 + +b;
  });
  const KEYS = { week: ['week'], feast: ['week', 'seol', 'chu'], all: ['week', 'seol', 'chu', 'budd'] };
  const same = (y, kind) => Object.values(Y).filter(o => o.y !== y && KEYS[kind].every(k => o[k] === Y[y][k])).map(o => o.y);
  const gap = (a, b) => Math.abs(Date.parse('2001-' + a) - Date.parse('2001-' + b)) / 864e5;
  // 요일이 같은 해를 설과 추석이 어긋난 날수의 합이 작은 순서로
  const near = y => same(y, 'week').map(v => ({ y: v, off: gap(Y[v].seol, Y[y].seol) + gap(Y[v].chu, Y[y].chu) })).sort((a, b) => a.off - b.off || Math.abs(a.y - y) - Math.abs(b.y - y));
  const pairs = () => Object.keys(Y).flatMap(y => same(+y, 'feast').filter(v => v > +y).map(v => [+y, v]));
  return { FIRST, LAST, Y, same, leap, near, pairs };
});
