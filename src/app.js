// Интерфейс SplitBill: читает форму, вызывает функции расчета, показывает результат и историю.
(function () {
  const KEY = "splitbill.history";
  const $ = id => document.getElementById(id);
  let history = SplitBill.parseHistory(localStorage.getItem(KEY));

  function renderHistory() {
    const list = $("history");
    list.innerHTML = "";
    if (history.length === 0) {
      list.innerHTML = '<li class="empty">История пуста</li>';
      return;
    }
    history.forEach(h => {
      const li = document.createElement("li");
      li.textContent = SplitBill.formatMoney(h.total) + " на " + h.people + " чел. — по " + SplitBill.formatMoney(h.perPerson);
      list.appendChild(li);
    });
  }

  document.querySelectorAll(".tip-btn").forEach(btn =>
    btn.addEventListener("click", () => {
      $("tip").value = btn.dataset.tip;
      document.querySelectorAll(".tip-btn").forEach(b => b.classList.toggle("active", b === btn));
    })
  );

  $("bill-form").addEventListener("submit", e => {
    e.preventDefault();
    const res = SplitBill.calculate({
      amount: $("amount").value,
      tipPercent: $("tip").value,
      people: $("people").value,
      roundUp: $("round").checked
    });
    if (res.error) {
      $("error").textContent = res.error;
      $("result").hidden = true;
      return;
    }
    $("error").textContent = "";
    const r = res.result;
    $("r-tip").textContent = SplitBill.formatMoney(r.tip);
    $("r-total").textContent = SplitBill.formatMoney(r.total);
    $("r-person").textContent = SplitBill.formatMoney(r.perPerson);
    $("result").hidden = false;
    history = SplitBill.addToHistory(history, r);
    localStorage.setItem(KEY, JSON.stringify(history));
    renderHistory();
  });

  $("clear").addEventListener("click", () => {
    history = [];
    localStorage.removeItem(KEY);
    renderHistory();
  });

  renderHistory();
})();
