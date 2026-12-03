// Логика SplitBill: расчет чаевых и деление счета. Чистые функции без работы с DOM.
// Работает в браузере (window.SplitBill) и в Node.js (для автотестов).
(function (global) {
  const MAX_AMOUNT = 1000000;
  const MAX_PEOPLE = 50;
  const HISTORY_LIMIT = 10;

  function validate(input) {
    const amount = Number(input.amount);
    const tip = Number(input.tipPercent);
    const people = Number(input.people);
    if (input.amount === "" || input.amount === undefined || isNaN(amount)) return { ok: false, error: "Введите сумму счета" };
    if (amount <= 0) return { ok: false, error: "Сумма должна быть больше 0" };
    if (amount > MAX_AMOUNT) return { ok: false, error: "Сумма не больше 1 000 000 ₽" };
    if (isNaN(tip) || tip < 0 || tip > 100) return { ok: false, error: "Чаевые от 0 до 100%" };
    if (!Number.isInteger(people) || people < 1 || people > MAX_PEOPLE) return { ok: false, error: "Количество человек от 1 до 50" };
    return { ok: true, error: null };
  }

  // Все расчеты в копейках, чтобы не было ошибок округления дробных чисел.
  function calculate(input) {
    const v = validate(input);
    if (!v.ok) return { result: null, error: v.error };
    const amountKop = Math.round(Number(input.amount) * 100);
    const tipKop = Math.round(amountKop * Number(input.tipPercent) / 100);
    const totalKop = amountKop + tipKop;
    const people = Number(input.people);
    let perPersonKop = Math.ceil(totalKop / people);
    if (input.roundUp) perPersonKop = Math.ceil(perPersonKop / 100) * 100;
    return {
      result: {
        amount: amountKop / 100,
        tip: tipKop / 100,
        total: totalKop / 100,
        people,
        perPerson: perPersonKop / 100
      },
      error: null
    };
  }

  function formatMoney(value) {
    return value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, " ").replace(".", ",") + " ₽";
  }

  function addToHistory(history, item) {
    return [item, ...history].slice(0, HISTORY_LIMIT);
  }

  function parseHistory(raw) {
    try {
      const data = JSON.parse(raw || "[]");
      return Array.isArray(data) ? data.slice(0, HISTORY_LIMIT) : [];
    } catch (e) {
      return [];
    }
  }

  const api = { MAX_AMOUNT, MAX_PEOPLE, HISTORY_LIMIT, validate, calculate, formatMoney, addToHistory, parseHistory };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else global.SplitBill = api;
})(typeof window !== "undefined" ? window : globalThis);
