const STORAGE_KEY = "kakeiboEntries";

const entryForm = document.querySelector("#entry-form");
const entryDate = document.querySelector("#entry-date");
const entryItem = document.querySelector("#entry-item");
const entryType = document.querySelector("#entry-type");
const entryAmount = document.querySelector("#entry-amount");
const entryList = document.querySelector("#entry-list");
const totalAmount = document.querySelector("#total-amount");

let entries = loadEntries();

function loadEntries() {
  let savedEntries;

  try {
    savedEntries = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.error("家計簿データを読み込めませんでした。", error);
    return [];
  }

  if (!savedEntries) {
    return [];
  }

  try {
    const parsedEntries = JSON.parse(savedEntries);
    if (!Array.isArray(parsedEntries)) {
      return [];
    }

    return parsedEntries
      .filter((entry) =>
        entry &&
        typeof entry.date === "string" &&
        typeof entry.item === "string" &&
        (entry.type === "income" || entry.type === "expense") &&
        Number.isFinite(Number(entry.amount)) &&
        Number(entry.amount) > 0
      )
      .map((entry) => ({
        date: entry.date,
        item: entry.item,
        type: entry.type,
        amount: Number(entry.amount),
      }));
  } catch (error) {
    console.error("保存された家計簿データを読み込めませんでした。", error);
    return [];
  }
}

function saveEntries() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (error) {
    console.error("家計簿データを保存できませんでした。", error);
  }
}

function renderEntries() {
  entryList.replaceChildren();

  if (entries.length === 0) {
    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");

    emptyCell.colSpan = 4;
    emptyCell.textContent = "まだデータがありません。";
    emptyRow.append(emptyCell);
    entryList.append(emptyRow);
  } else {
    entries.forEach((entry) => {
      const row = document.createElement("tr");

      const dateCell = document.createElement("td");
      dateCell.textContent = entry.date;

      const itemCell = document.createElement("td");
      itemCell.textContent = entry.item;

      const typeCell = document.createElement("td");
      typeCell.textContent = entry.type === "income" ? "収入" : "支出";

      const amountCell = document.createElement("td");
      amountCell.textContent = `${entry.amount.toLocaleString("ja-JP")}円`;

      row.append(dateCell, itemCell, typeCell, amountCell);
      entryList.append(row);
    });
  }
}

function renderTotal() {
  const total = entries.reduce((sum, entry) => {
    return entry.type === "income" ? sum + entry.amount : sum - entry.amount;
  }, 0);

  totalAmount.textContent = total.toLocaleString("ja-JP");
}

function render() {
  renderEntries();
  renderTotal();
}

entryForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const amount = Number(entryAmount.value);
  const item = entryItem.value.trim();

  if (!entryDate.value || !item || !Number.isFinite(amount) || amount <= 0) {
    return;
  }

  entries.push({
    date: entryDate.value,
    item,
    type: entryType.value,
    amount,
  });

  saveEntries();
  render();
  entryForm.reset();
});

render();
