// 改完题库后运行 npm test，检查格式有没有写错
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
// 与浏览器一样，让几个脚本共用同一个全局作用域
const src = ['data', 'calc', 'geometry'].map(f => fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8')).join('\n');
const { FAMILIES, LINKS, FIGS, LABS, calc } = vm.runInNewContext(src + '\n;({FAMILIES,LINKS,FIGS,LABS,calc})');
const all = FAMILIES.flatMap(f => f.list), ids = new Set(all.map(q => q[0]));

test('编号不重复，且以所在路线的字母开头', () => {
  assert.equal(ids.size, all.length);
  for (const f of FAMILIES) for (const q of f.list) assert.match(q[0], new RegExp(`^${f.id}\\d+$`));
});
test('海拔、关系和上级题合法', () => {
  for (const f of FAMILIES) f.list.forEach(([id, lv, par, rel], i) => {
    assert.ok([1, 2, 3, 4].includes(lv), `${id} 海拔`);
    assert.ok('起降变升融'.includes(rel) && rel.length === 1, `${id} 关系`);
    if (i === 0) assert.equal(par, '', `${id} 应为母题`);
    else assert.ok(f.list.some(q => q[0] === par) && par !== id, `${id} 的上级题 ${par} 不存在`);
  });
});
test('每题都有题目、提示、解答，答案能被计算器读懂', () => {
  for (const [id, , , , , q, ans, hint, sol] of all) {
    assert.ok(q && hint && sol, `${id} 内容不全`);
    assert.ok(Number.isFinite(calc(ans)), `${id} 答案读不懂：${ans}`);
  }
});
test('配图存在且没有坏坐标', () => {
  for (const q of all) if (q[9]) {
    assert.ok(FIGS[q[9]], `${q[0]} 的配图 ${q[9]} 不存在`);
    assert.doesNotMatch(FIGS[q[9]]().svg(), /NaN|Infinity/, q[0]);
  }
});
test('跨路线联系和实验室指向真实的题', () => {
  for (const [a, b] of LINKS) assert.ok(ids.has(a) && ids.has(b), `${a}-${b}`);
  for (const l of LABS) assert.ok(ids.has(l.q), l.id);
});
test('首页简介里的题数与题库一致', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  assert.equal(+/(\d+) 道题/.exec(html)[1], all.length);
});
test('答案的常见写法', () => {
  for (const [s, v] of [['3√2/2', 3 * Math.SQRT2 / 2], ['(1+√5)/2', (1 + Math.sqrt(5)) / 2], ['−1/2', -.5], ['2^10', 1024], ['150°', 150]]) assert.ok(Math.abs(calc(s) - v) < 1e-9, s);
  assert.ok(Number.isNaN(calc('abc')));
});
