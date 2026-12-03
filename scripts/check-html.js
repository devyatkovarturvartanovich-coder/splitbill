// Валидация: index.html подключает нужные файлы и содержит ключевые элементы интерфейса.
const fs = require("fs");
const html = fs.readFileSync("index.html", "utf8");
const required = ['<html lang="ru">', "src/style.css", "src/calc.js", "src/app.js", 'id="bill-form"', 'id="result"', 'id="history"'];
const missing = required.filter(s => !html.includes(s));
if (missing.length) {
  console.error("Ошибка валидации index.html, не найдено:", missing.join(", "));
  process.exit(1);
}
console.log("index.html прошел проверку");
