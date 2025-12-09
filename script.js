// ====== Get elements ======
const numberButtons = document.querySelectorAll("[data-number]");
const operatorButtons = document.querySelectorAll("[data-operator]");
const currentOperandText = document.getElementById("current-operand");
const previousOperandText = document.getElementById("previous-operand");
const historyPreviewText = document.getElementById("history-preview");

const clearAllBtn = document.querySelector("[data-action='clear-all']");
const clearEntryBtn = document.querySelector("[data-action='clear-entry']");
const backspaceBtn = document.querySelector("[data-action='backspace']");
const decimalBtn = document.querySelector("[data-action='decimal']");
const equalsBtn = document.querySelector("[data-action='equals']");
const percentBtn = document.querySelector("[data-action='percent']");
const plusMinusBtn = document.querySelector("[data-action='plus-minus']");

const themeToggleBtn = document.getElementById("theme-toggle");
const historyToggleBtn = document.getElementById("history-toggle");
const historyPanel = document.getElementById("history-panel");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history");

// ====== Calculator state ======
let currentOperand = "0";
let previousOperand = "";
let currentOperator = null;
let shouldResetScreen = false;
let history = [];

// ====== Helper functions ======
function updateDisplay() {
  currentOperandText.textContent = currentOperand;
  previousOperandText.textContent = previousOperand;
}

function appendNumber(number) {
  if (shouldResetScreen || currentOperand === "0") {
    currentOperand = number;
    shouldResetScreen = false;
  } else {
    currentOperand += number;
  }
  updateDisplay();
}

function setOperator(operatorSymbol) {
  if (currentOperand === "Error") return;

  // Map display symbols to JS operators
  let op;
  if (operatorSymbol === "÷") op = "/";
  else if (operatorSymbol === "×") op = "*";
  else op = operatorSymbol; // + or -

  if (currentOperator && !shouldResetScreen) {
    // chain operation
    calculate();
  }

  previousOperand = `${currentOperand} ${operatorSymbol}`;
  currentOperator = op;
  shouldResetScreen = true;
  updateDisplay();
}

function clearAll() {
  currentOperand = "0";
  previousOperand = "";
  currentOperator = null;
  shouldResetScreen = false;
  updateDisplay();
}

function clearEntry() {
  currentOperand = "0";
  updateDisplay();
}

function backspace() {
  if (shouldResetScreen || currentOperand === "Error") {
    currentOperand = "0";
  } else if (currentOperand.length > 1) {
    currentOperand = currentOperand.slice(0, -1);
  } else {
    currentOperand = "0";
  }
  updateDisplay();
}

function addDecimal() {
  if (shouldResetScreen) {
    currentOperand = "0";
    shouldResetScreen = false;
  }
  if (!currentOperand.includes(".")) {
    currentOperand += ".";
  }
  updateDisplay();
}

function togglePlusMinus() {
  if (currentOperand === "0" || currentOperand === "Error") return;
  currentOperand = (parseFloat(currentOperand) * -1).toString();
  updateDisplay();
}

function applyPercent() {
  if (currentOperand === "Error") return;
  currentOperand = (parseFloat(currentOperand) / 100).toString();
  updateDisplay();
}

function calculate() {
  if (!currentOperator || previousOperand === "" || shouldResetScreen) return;

  const prev = parseFloat(previousOperand);
  const current = parseFloat(currentOperand);

  if (isNaN(prev) || isNaN(current)) return;

  let result;
  try {
    switch (currentOperator) {
      case "+":
        result = prev + current;
        break;
      case "-":
        result = prev - current;
        break;
      case "*":
        result = prev * current;
        break;
      case "/":
        if (current === 0) {
          result = "Error";
        } else {
          result = prev / current;
        }
        break;
      default:
        return;
    }
  } catch (e) {
    result = "Error";
  }

  const displayOperator = previousOperand.trim().slice(-1);
  const historyEntry = `${prev} ${displayOperator} ${current} = ${result}`;
  addToHistory(historyEntry);

  historyPreviewText.textContent = historyEntry;
  currentOperand = result.toString();
  previousOperand = "";
  currentOperator = null;
  shouldResetScreen = true;
  updateDisplay();
}

function addToHistory(entry) {
  history.unshift(entry); // add to beginning
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = "";
  history.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    li.addEventListener("click", () => {
      // click history item to reuse result
      const parts = item.split("=");
      if (parts.length === 2) {
        currentOperand = parts[1].trim();
        previousOperand = "";
        currentOperator = null;
        shouldResetScreen = true;
        updateDisplay();
      }
    });
    historyList.appendChild(li);
  });
}

// ====== Event listeners for buttons ======
numberButtons.forEach((button) => {
  button.addEventListener("click", () => {
    appendNumber(button.dataset.number);
  });
});

operatorButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setOperator(button.dataset.operator);
  });
});

clearAllBtn.addEventListener("click", clearAll);
clearEntryBtn.addEventListener("click", clearEntry);
backspaceBtn.addEventListener("click", backspace);
decimalBtn.addEventListener("click", addDecimal);
plusMinusBtn.addEventListener("click", togglePlusMinus);
percentBtn.addEventListener("click", applyPercent);
equalsBtn.addEventListener("click", calculate);

// ====== Theme toggle ======
themeToggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeToggleBtn.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
});

// ====== History panel toggle ======
historyToggleBtn.addEventListener("click", () => {
  historyPanel.classList.toggle("open");
});

clearHistoryBtn.addEventListener("click", () => {
  history = [];
  renderHistory();
  historyPreviewText.textContent = "";
});

// ====== Keyboard support ======
window.addEventListener("keydown", (e) => {
  const key = e.key;

  if (key >= "0" && key <= "9") {
    appendNumber(key);
  } else if (key === ".") {
    addDecimal();
  } else if (key === "+" || key === "-" || key === "*" || key === "/") {
    // map keyboard operator to our symbols
    let symbol = key;
    if (key === "*") symbol = "×";
    if (key === "/") symbol = "÷";
    setOperator(symbol);
  } else if (key === "Enter" || key === "=") {
    e.preventDefault();
    calculate();
  } else if (key === "Backspace") {
    backspace();
  } else if (key === "Escape") {
    clearAll();
  }
});

// Initial display
updateDisplay();
