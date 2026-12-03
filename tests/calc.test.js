// Автотесты SplitBill. Запуск: npm test
const test = require("node:test");
const assert = require("node:assert");
const sb = require("../src/calc.js");

test("TC-01: расчет суммы на человека с чаевыми", () => {
  const { result, error } = sb.calculate({ amount: 3000, tipPercent: 10, people: 3 });
  assert.strictEqual(error, null);
  assert.strictEqual(result.tip, 300);
  assert.strictEqual(result.total, 3300);
  assert.strictEqual(result.perPerson, 1100);
});

test("TC-02: разные проценты чаевых, включая 0%", () => {
  assert.strictEqual(sb.calculate({ amount: 2000, tipPercent: 0, people: 1 }).result.total, 2000);
  assert.strictEqual(sb.calculate({ amount: 2000, tipPercent: 15, people: 1 }).result.tip, 300);
  assert.strictEqual(sb.calculate({ amount: 2000, tipPercent: 20, people: 1 }).result.total, 2400);
});

test("TC-03: округление вверх до целых рублей", () => {
  const exact = sb.calculate({ amount: 1000, tipPercent: 0, people: 3 }).result.perPerson;
  assert.strictEqual(exact, 333.34);
  const rounded = sb.calculate({ amount: 1000, tipPercent: 0, people: 3, roundUp: true }).result.perPerson;
  assert.strictEqual(rounded, 334);
});

test("TC-04: некорректные данные не рассчитываются", () => {
  assert.strictEqual(sb.calculate({ amount: "", tipPercent: 10, people: 2 }).error, "Введите сумму счета");
  assert.strictEqual(sb.calculate({ amount: -5, tipPercent: 10, people: 2 }).error, "Сумма должна быть больше 0");
  assert.strictEqual(sb.calculate({ amount: 100, tipPercent: 10, people: 0 }).error, "Количество человек от 1 до 50");
  assert.strictEqual(sb.calculate({ amount: 100, tipPercent: 150, people: 2 }).error, "Чаевые от 0 до 100%");
});

test("TC-05: история хранит последние 10 расчетов", () => {
  let h = [];
  for (let i = 1; i <= 12; i++) h = sb.addToHistory(h, { total: i });
  assert.strictEqual(h.length, 10);
  assert.strictEqual(h[0].total, 12);
  assert.deepStrictEqual(sb.parseHistory("{broken"), []);
});

test("TC-06: граничные значения количества человек 0, 1, 50, 51", () => {
  assert.strictEqual(sb.validate({ amount: 100, tipPercent: 0, people: 0 }).ok, false);
  assert.strictEqual(sb.validate({ amount: 100, tipPercent: 0, people: 1 }).ok, true);
  assert.strictEqual(sb.validate({ amount: 100, tipPercent: 0, people: 50 }).ok, true);
  assert.strictEqual(sb.validate({ amount: 100, tipPercent: 0, people: 51 }).ok, false);
});

test("TC-07: копейки считаются без ошибок округления", () => {
  const r = sb.calculate({ amount: 0.1, tipPercent: 0, people: 1 }).result;
  assert.strictEqual(r.total, 0.1);
  assert.strictEqual(sb.formatMoney(12345.5), "12 345,50 ₽");
});
