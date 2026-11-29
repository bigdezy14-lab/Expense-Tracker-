// ============================================
// EXPENSE TRACKER - COMPLETE JAVASCRIPT
// ============================================

// 1. APPLICATION DATA

let transactions = [];
let editingTransactionId = null;

const STORAGE_KEY = "expenseTrackerTransactions";
const BUDGET_STORAGE_KEY = "expenseTrackerBudgets";

let monthlyBudgets = {};

// SAVINGS GOAL STORAGE
const SAVINGS_STORAGE_KEY = "expenseTrackerSavings";

let savingsData = {
    goal: 0,
    saved: 0
};
const incomeCategories = [
    "Salary",
    "Business",
    "Freelance",
    "Other"
];

const expenseCategories = [
    "Food & Groceries",
    "Transport",
    "Housing & Rent",
    "Utilities & Bills",
    "Shopping",
    "Healthcare",
    "Education",
    "Entertainment",
    "Travel",
    "Personal Care",
    "Insurance",
    "Debt Payments",
    "Gym",
    "Weed/Mbanga",
    "Other"
];

// ============================================
// 2. HELPER FUNCTIONS
// ============================================

function generateId() {
    return Date.now().toString() +
        Math.random().toString(36).substring(2, 8);
}

function formatMoney(amount) {
    return "AED " + Number(amount).toFixed(2);
}

function getCategories(type) {
    return type === "Income"
        ? incomeCategories
        : expenseCategories;
}

function populateCategorySelect(select, type, preferred) {
    if (!select) return;

    const categories = getCategories(type);

    select.innerHTML = "";

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
    });

    select.value = categories.includes(preferred)
        ? preferred
        : "Other";
}

function formatDate(date) {
    return new Date(date).toLocaleString();
}

// ============================================
// 3. LOCAL STORAGE
// ============================================

function saveData() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(transactions)
        );
    } catch (error) {
        console.error("Could not save transactions:", error);
        alert("Unable to save your transactions.");
    }
}

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {
                transactions = parsed;
            } else {
                transactions = [];
            }
        } else {
            transactions = [];
        }

        transactions = transactions.map(t => ({
            id: t.id || generateId(),
            type: t.type,
            amount: Number(t.amount) || 0,
            category: t.category || "Other",
            date: t.date || new Date().toISOString()
        }));

    } catch (error) {
        console.error("Loading error:", error);
        transactions = [];
    }
}

// ============================================
// 4. CALCULATE TOTALS AND BALANCE
// ============================================

function calculateTotals() {
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(t => {
        if (t.type === "Income") {
            totalIncome += Number(t.amount);
        } else if (t.type === "Expense") {
            totalExpenses += Number(t.amount);
        }
    });

    return {
        totalIncome,
        totalExpenses,
        balance: totalIncome - totalExpenses
    };
}

function updateBalance() {
    const totals = calculateTotals();

    document.getElementById("totalBalance").textContent =
        formatMoney(totals.balance);

    document.getElementById("totalIncome").textContent =
        formatMoney(totals.totalIncome);

    document.getElementById("totalExpenses").textContent =
        formatMoney(totals.totalExpenses);
}

// ============================================
// 5. ADD INCOME AND EXPENSE
// ============================================

function addTransaction(type) {
    const amountInput = document.getElementById("amount");
    const categoryInput = document.getElementById("category");

    const amount = Number(amountInput.value);

    if (!amountInput.value || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount!");
        amountInput.focus();
        return;
    }

    const transaction = {
        id: generateId(),
        type: type,
        amount: amount,
        category: categoryInput.value || "Other",
        date: new Date().toISOString()
    };

    transactions.push(transaction);

    saveData();

    amountInput.value = "";

    updateDashboard();
    displayTransactions();

    alert(type + " added successfully!");
}

// ============================================
// 6. TRANSACTION HISTORY
// ============================================


function displayTransactions() {
    const list = document.getElementById("transactionList");

    if (!list) return;

    list.innerHTML = "";

    const search = document.getElementById("transactionSearch");
    const typeFilter = document.getElementById("transactionTypeFilter");
    const dateFilter = document.getElementById("transactionDateFilter");

    const searchText = search
        ? search.value.toLowerCase().trim()
        : "";

    const selectedType = typeFilter
        ? typeFilter.value
        : "all";

    const selectedDate = dateFilter
        ? dateFilter.value
        : "";

    const filtered = transactions.filter(t => {
        const searchable =
            `${t.type} ${t.category} ${t.amount} ${formatDate(t.date)}`
                .toLowerCase();

        const matchesSearch =
            searchable.includes(searchText);

        const matchesType =
            selectedType === "all" ||
            t.type === selectedType;

        const transactionDate = new Date(t.date);

        const localYear = transactionDate.getFullYear();

        const localMonth = String(
            transactionDate.getMonth() + 1
        ).padStart(2, "0");

        const localDay = String(
            transactionDate.getDate()
        ).padStart(2, "0");

        const transactionLocalDate =
            `${localYear}-${localMonth}-${localDay}`;

        const matchesDate =
            !selectedDate ||
            transactionLocalDate === selectedDate;

        return matchesSearch && matchesType && matchesDate;
    });

    const sorted = [...filtered].reverse();

    if (sorted.length === 0) {
        const empty = document.createElement("li");

        empty.textContent = transactions.length === 0
            ? "No transactions yet."
            : "No matching transactions found.";

        list.appendChild(empty);
        return;
    }

    sorted.forEach(t => {
        const item = document.createElement("li");
        item.className = "transaction-item";

        const details = document.createElement("div");

        const heading = document.createElement("strong");
        heading.textContent = t.type + " - " + t.category;

        const date = document.createElement("small");
        date.textContent = formatDate(t.date);

        details.appendChild(heading);
        details.appendChild(document.createElement("br"));
        details.appendChild(date);

        const amount = document.createElement("span");

        amount.textContent =
            (t.type === "Income" ? "+" : "-") +
            formatMoney(t.amount);

        amount.className =
            t.type === "Income"
                ? "income-text"
                : "expense-text";

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            openEditModal(t.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(t.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        item.appendChild(details);
        item.appendChild(amount);
        item.appendChild(actions);

        list.appendChild(item);
    });
}

// ============================================
// 7. DELETE TRANSACTION
// ============================================

function deleteTransaction(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    transactions = transactions.filter(t => t.id !== id);

    saveData();
    updateDashboard();
    displayTransactions();
}

// ============================================
// 8. EDIT TRANSACTION
// ============================================

function openEditModal(id) {
    const transaction = transactions.find(t => t.id === id);

    if (!transaction) return;

    editingTransactionId = id;

    document.getElementById("editType").value =
        transaction.type;

    populateCategorySelect(
        document.getElementById("editCategory"),
        transaction.type,
        transaction.category
    );

    document.getElementById("editAmount").value =
        transaction.amount;

    const date = new Date(transaction.date);

    const localDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16);

    document.getElementById("editDate").value = localDate;

    document.getElementById("editModal").hidden = false;
}

function closeEditModal() {
    document.getElementById("editModal").hidden = true;
    editingTransactionId = null;
}

function saveEdit() {
    if (!editingTransactionId) return;

    const amount = Number(
        document.getElementById("editAmount").value
    );

    const type = document.getElementById("editType").value;
    const category = document.getElementById("editCategory").value;
    const date = document.getElementById("editDate").value;

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount!");
        return;
    }

    if (!date) {
        alert("Please select a date and time!");
        return;
    }

    const transaction = transactions.find(
        t => t.id === editingTransactionId
    );

    if (!transaction) return;

    transaction.type = type;
    transaction.amount = amount;
    transaction.category = category;
    transaction.date = new Date(date).toISOString();

    saveData();
    closeEditModal();

    updateDashboard();
    displayTransactions();

    alert("Transaction updated successfully!");
}

// ============================================
// 9. MONTHLY DASHBOARD
// ============================================

function getMonthKey(date) {
    const d = new Date(date);

    return d.getFullYear() + "-" +
        String(d.getMonth() + 1).padStart(2, "0");
}

function setupMonthSelector() {
    const selector = document.getElementById("monthSelect");

    if (!selector) return;

    const current = new Date();

    selector.innerHTML = "";

    for (let i = 0; i < 12; i++) {
        const date = new Date(
            current.getFullYear(),
            current.getMonth() - i,
            1
        );

        const key = getMonthKey(date);

        const option = document.createElement("option");
        option.value = key;
        option.textContent = date.toLocaleString("default", {
            month: "long",
            year: "numeric"
        });

        selector.appendChild(option);
    }

    selector.value = getMonthKey(current);
}

function updateMonthlyDashboard() {
    const selector = document.getElementById("monthSelect");

    if (!selector) return;

    const selectedMonth = selector.value;

    let income = 0;
    let expenses = 0;

    transactions.forEach(t => {
        if (getMonthKey(t.date) === selectedMonth) {
            if (t.type === "Income") {
                income += t.amount;
            } else {
                expenses += t.amount;
            }
        }
    });

    document.getElementById("monthlyIncome").textContent =
        formatMoney(income);

    document.getElementById("monthlyExpenses").textContent =
        formatMoney(expenses);

    document.getElementById("monthlyBalance").textContent =
        formatMoney(income - expenses);

    displayMonthlyChart(income, expenses);
}

function displayMonthlyChart(income, expenses) {
    const chart = document.getElementById("monthlyChart");

    if (!chart) return;

    chart.innerHTML = "";

    const maximum = Math.max(income, expenses, 1);

    const values = [
        { name: "Income", amount: income },
        { name: "Expenses", amount: expenses }
    ];

    values.forEach(value => {
        const wrapper = document.createElement("div");
        wrapper.className = "monthly-bar-group";

        const label = document.createElement("p");
        label.textContent =
            value.name + ": " + formatMoney(value.amount);

        const track = document.createElement("div");
        track.className = "monthly-bar-track";

        const bar = document.createElement("div");
        bar.className = value.name === "Income"
            ? "monthly-bar income-bar"
            : "monthly-bar expense-bar";

        bar.style.width =
            (value.amount / maximum * 100) + "%";

        track.appendChild(bar);
        wrapper.appendChild(label);
        wrapper.appendChild(track);

        chart.appendChild(wrapper);
    });
}

// ============================================
// 10. SIX-MONTH COMPARISON
// ============================================

function updateSixMonthChart() {
    const chart = document.getElementById("sixMonthChart");

    if (!chart) return;

    chart.innerHTML = "";

    const current = new Date();
    const months = [];

    for (let i = 5; i >= 0; i--) {
        const date = new Date(
            current.getFullYear(),
            current.getMonth() - i,
            1
        );

        const key = getMonthKey(date);

        let income = 0;
        let expenses = 0;

        transactions.forEach(t => {
            if (getMonthKey(t.date) === key) {
                if (t.type === "Income") {
                    income += Number(t.amount) || 0;
                } else {
                    expenses += Number(t.amount) || 0;
                }
            }
        });

        months.push({
            name: date.toLocaleString("default", {
                month: "short"
            }),
            income,
            expenses
        });
    }

    const maximum = Math.max(
        1,
        ...months.map(m =>
            Math.max(m.income, m.expenses)
        )
    );

    months.forEach(month => {
        const group = document.createElement("div");
        group.className = "six-month-item";

        const label = document.createElement("strong");
        label.className = "six-month-month";
        label.textContent = month.name;

        const bars = document.createElement("div");
        bars.className = "six-month-bars";

        const incomeBar = document.createElement("div");
        incomeBar.className = "six-month-bar six-month-income";
        incomeBar.style.height =
            (month.income / maximum * 100) + "%";
        incomeBar.title = "Income: " + formatMoney(month.income);

        const expenseBar = document.createElement("div");
        expenseBar.className = "six-month-bar six-month-expense";
        expenseBar.style.height =
            (month.expenses / maximum * 100) + "%";
        expenseBar.title = "Expenses: " + formatMoney(month.expenses);

        bars.appendChild(incomeBar);
        bars.appendChild(expenseBar);

        const incomeText = document.createElement("span");
        incomeText.className = "six-month-value";
        incomeText.textContent = "In: " + formatMoney(month.income);

        const expenseText = document.createElement("span");
        expenseText.className = "six-month-value";
        expenseText.textContent = "Out: " + formatMoney(month.expenses);

        group.appendChild(label);
        group.appendChild(bars);
        group.appendChild(incomeText);
        group.appendChild(expenseText);

        chart.appendChild(group);
    });
}

// ============================================
// 11. CATEGORY SPENDING DASHBOARD
// ============================================


function updateCategoryDashboard() {
    const breakdown = document.getElementById("categoryBreakdown");
    const chart = document.getElementById("categoryChart");

    if (!breakdown || !chart) return;

    breakdown.innerHTML = "";
    chart.innerHTML = "";

    const totals = {};

    transactions
        .filter(t => t.type === "Expense")
        .forEach(t => {
            const category = t.category || "Other";

            totals[category] =
                (totals[category] || 0) + Number(t.amount);
        });

    const total = Object.values(totals).reduce(
        (sum, amount) => sum + amount,
        0
    );

    if (total === 0) {
        breakdown.textContent = "No expense data yet.";
        chart.textContent = "No category data yet.";
        return;
    }

    const heading = document.createElement("h3");
    heading.textContent = "Total Spending: " + formatMoney(total);
    breakdown.appendChild(heading);

    Object.entries(totals)
        .sort((a, b) => b[1] - a[1])
        .forEach(([category, amount]) => {

            const percentage = amount / total * 100;

            const item = document.createElement("div");
            item.className = "category-item";

            const label = document.createElement("p");
            label.textContent =
                category + " — " +
                formatMoney(amount) + " (" +
                percentage.toFixed(1) + "%)";

            const track = document.createElement("div");
            track.className = "category-track";

            const fill = document.createElement("div");
            fill.className = "category-fill";

            fill.style.width = percentage + "%";

            track.appendChild(fill);
            item.appendChild(label);
            item.appendChild(track);

            breakdown.appendChild(item);

            const chartItem = document.createElement("div");
            chartItem.className = "category-chart-item";

            chartItem.textContent =
                category + ": " +
                percentage.toFixed(1) + "%";

            chart.appendChild(chartItem);
        });
}


// ============================================
// 12. UPDATE ALL DASHBOARDS
// ============================================


function updateDashboard() {
    updateBalance();
    updateMonthlyDashboard();
    updateSixMonthChart();
    updateCategoryDashboard();
    updateBudgetPlanner();
    updateFinancialInsights();
    updateMonthlyReports();
    updateSpendingTrends();
}

// ============================================
// 13. FILTER EVENTS
// ============================================

function setupFilters() {
    const search = document.getElementById("transactionSearch");
    const type = document.getElementById("transactionTypeFilter");
    const date = document.getElementById("transactionDateFilter");
    const clear = document.getElementById("clearFilters");

    if (search) {
        search.addEventListener("input", displayTransactions);
    }

    if (type) {
        type.addEventListener("change", displayTransactions);
    }

    if (date) {
        date.addEventListener("change", displayTransactions);
    }

    if (clear) {
        clear.addEventListener("click", () => {
            search.value = "";
            type.value = "all";
            date.value = "";

            displayTransactions();
        });
    }
}

// ============================================
// 14. CSV EXPORT
// ============================================


async function exportTransactionsToCSV() {
    if (transactions.length === 0) {
        alert("No transactions to export!");
        return;
    }

    const rows = [
        [
            "Transaction ID",
            "Transaction Type",
            "Category",
            "Amount (AED)",
            "Date and Time"
        ]
    ];

    transactions.forEach(t => {
        rows.push([
            t.id,
            t.type,
            t.category,
            Number(t.amount).toFixed(2),
            formatDate(t.date)
        ]);
    });

    const csv = rows.map(row =>
        row.map(value =>
            '"' + String(value).replace(/"/g, '""') + '"'
        ).join(",")
    ).join("\n");

    const file = new File(
        ["\uFEFF" + csv],
        "expense-tracker.csv",
        { type: "text/csv;charset=utf-8" }
    );

    // Try Android's native sharing system
    if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
    ) {
        try {
            await navigator.share({
                title: "Expense Tracker Export",
                files: [file]
            });

            return;
        } catch (error) {
            if (error.name === "AbortError") return;
            console.error("Share error:", error);
        }
    }

    // Fallback: copy CSV data
    const textarea = document.createElement("textarea");
    textarea.value = csv;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";

    document.body.appendChild(textarea);
    textarea.select();

    const copied = document.execCommand("copy");

    document.body.removeChild(textarea);

    if (copied) {
        alert(
            "CSV data copied! Paste it into Excel or Google Sheets and save as CSV."
        );
    } else {
        alert("CSV export is not supported by this browser.");
    }
}

// ============================================
// EXPORT MONTHLY FINANCIAL REPORT
// ============================================

async function exportMonthlyReportToCSV() {

    const rows = [
        [
            "Month",
            "Total Income (AED)",
            "Total Expenses (AED)",
            "Net Savings (AED)"
        ]
    ];

    const current = new Date();

    for (let i = 11; i >= 0; i--) {

        const date = new Date(
            current.getFullYear(),
            current.getMonth() - i,
            1
        );

        const key = getMonthKey(date);

        let income = 0;
        let expenses = 0;

        transactions.forEach(t => {

            if (getMonthKey(t.date) === key) {

                if (t.type === "Income") {
                    income += Number(t.amount) || 0;
                }

                if (t.type === "Expense") {
                    expenses += Number(t.amount) || 0;
                }
            }
        });

        if (income === 0 && expenses === 0) continue;

        const monthName = date.toLocaleString("default", {
            month: "long",
            year: "numeric"
        });

        rows.push([
            monthName,
            income.toFixed(2),
            expenses.toFixed(2),
            (income - expenses).toFixed(2)
        ]);
    }

    if (rows.length === 1) {
        alert("No monthly report data to export!");
        return;
    }

    const csv = rows.map(row =>
        row.map(value =>
            '"' + String(value).replace(/"/g, '""') + '"'
        ).join(",")
    ).join("\n");

    const file = new File(
        ["\uFEFF" + csv],
        "monthly-financial-report.csv",
        { type: "text/csv;charset=utf-8" }
    );

    // Try Android native sharing
    if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
    ) {
        try {
            await navigator.share({
                title: "Monthly Financial Report",
                files: [file]
            });

            return;

        } catch (error) {
            if (error.name === "AbortError") return;
            console.error("Share error:", error);
        }
    }

    // Clipboard fallback
    const textarea = document.createElement("textarea");
    textarea.value = csv;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";

    document.body.appendChild(textarea);
    textarea.select();

    const copied = document.execCommand("copy");

    document.body.removeChild(textarea);

    if (copied) {
        alert(
            "Monthly report copied! Paste it into Excel or Google Sheets and save as CSV."
        );
    } else {
        alert("Monthly report export is not supported by this browser.");
    }
}


// ============================================
// ============================================
// 15. CONNECT BUTTONS
// ============================================

function setupButtons() {
    const addIncome = document.getElementById("addIncome");
    const addExpense = document.getElementById("addExpense");
    const exportButton = document.getElementById("exportCSV");
  const monthlyExportButton = document.getElementById("exportMonthlyReport");
    const editType = document.getElementById("editType");

    if (addIncome) {
        addIncome.addEventListener("click", event => {
            event.preventDefault();

            const category = document.getElementById("category");

            populateCategorySelect(
                category,
                "Income",
                category.value
            );

            addTransaction("Income");
        });
    }

    if (addExpense) {
        addExpense.addEventListener("click", event => {
            event.preventDefault();

            const category = document.getElementById("category");

            populateCategorySelect(
                category,
                "Expense",
                category.value
            );

            addTransaction("Expense");
        });
    }

    if (exportButton) {
        exportButton.addEventListener(
            "click",
            exportTransactionsToCSV
        );
    }
if (monthlyExportButton) {
    monthlyExportButton.addEventListener(
        "click",
        exportMonthlyReportToCSV
    );
}
    document.getElementById("saveEdit").addEventListener(
        "click",
        saveEdit
    );

    document.getElementById("cancelEdit").addEventListener(
        "click",
        closeEditModal
    );

    if (editType) {
        editType.addEventListener("change", () => {
            populateCategorySelect(
                document.getElementById("editCategory"),
                editType.value,
                "Other"
            );
        });
    }
}

// ============================================
// 16. START APPLICATION
// ============================================


function startApp() {
    setupCategorySelectors();
    loadData();
    loadBudgets();
    loadSavings();
    setupButtons();
    setupFilters();
    setupMonthSelector();
    setupBudgetPlanner();
    setupSavingsTracker();
    updateDashboard();
    displayTransactions();
    console.log("Expense Tracker loaded successfully!");
}


function setupCategorySelectors() {
    populateCategorySelect(
        document.getElementById("category"),
        "Expense",
        "Other"
    );

    populateCategorySelect(
        document.getElementById("editCategory"),
        "Expense",
        "Other"
    );
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startApp);
} else {
    startApp();
}

console.log("Transactions:", transactions);
console.log("Add Income button:", document.getElementById("addIncome"));
console.log("Add Expense button:", document.getElementById("addExpense"));

// ============================================
// MONTHLY BUDGET PLANNER
// ============================================

function loadBudgets() {
    try {
        const savedBudgets = localStorage.getItem(BUDGET_STORAGE_KEY);
        monthlyBudgets = savedBudgets ? JSON.parse(savedBudgets) : {};

        if (
            !monthlyBudgets ||
            typeof monthlyBudgets !== "object" ||
            Array.isArray(monthlyBudgets)
        ) {
            monthlyBudgets = {};
        }
    } catch (error) {
        console.error("Could not load budgets:", error);
        monthlyBudgets = {};
    }
}

function saveBudgets() {
    try {
        localStorage.setItem(
            BUDGET_STORAGE_KEY,
            JSON.stringify(monthlyBudgets)
        );
    } catch (error) {
        console.error("Could not save budgets:", error);
        alert("Unable to save your monthly budget.");
    }
}

function updateBudgetPlanner() {
    const selector = document.getElementById("monthSelect");
    if (!selector) return;

    const selectedMonth = selector.value;
    const budget = Number(monthlyBudgets[selectedMonth]) || 0;

    let spent = 0;

    transactions.forEach(t => {
        if (
            getMonthKey(t.date) === selectedMonth &&
            t.type === "Expense"
        ) {
            spent += Number(t.amount) || 0;
        }
    });

    const remaining = budget - spent;

    document.getElementById("budgetLimit").textContent =
        formatMoney(budget);

    document.getElementById("budgetSpent").textContent =
        formatMoney(spent);

    document.getElementById("budgetRemaining").textContent =
        formatMoney(remaining);

    const progress = document.getElementById("budgetProgress");
    const message = document.getElementById("budgetMessage");
    const input = document.getElementById("monthlyBudgetInput");

    if (input) {
        input.value = budget > 0 ? budget : "";
    }

    if (budget <= 0) {
        progress.style.width = "0%";
        message.textContent = "Set a budget to get started.";
        progress.style.backgroundColor = "#2563eb";
        return;
    }

    const percentage = (spent / budget) * 100;

    progress.style.width = Math.min(percentage, 100) + "%";

    if (percentage >= 100) {
        progress.style.backgroundColor = "#dc2626";
        message.textContent = "⚠️ Budget exceeded! You have spent more than your limit.";
    } else if (percentage >= 80) {
        progress.style.backgroundColor = "#f59e0b";
        message.textContent = "⚠️ You're getting close to your monthly budget!";
    } else {
        progress.style.backgroundColor = "#16a34a";
        message.textContent = "✅ You're within your monthly budget. Keep it up!";
    }
}

// ============================================
// FINANCIAL INSIGHTS & REPORTS
// ============================================

function updateFinancialInsights() {

    let totalIncome = 0;
    let totalExpenses = 0;
    const categoryTotals = {};

    transactions.forEach(t => {

        const amount = Number(t.amount) || 0;

        if (t.type === "Income") {
            totalIncome += amount;
        }

        if (t.type === "Expense") {
            totalExpenses += amount;

            const category = t.category || "Other";

            categoryTotals[category] =
                (categoryTotals[category] || 0) + amount;
        }
    });

    const netBalance = totalIncome - totalExpenses;

    const savingsRate = totalIncome > 0
        ? (netBalance / totalIncome) * 100
        : 0;

    let topCategory = "No data yet";
    let highestExpense = 0;

    for (const category in categoryTotals) {
        if (categoryTotals[category] > highestExpense) {
            highestExpense = categoryTotals[category];
            topCategory = category;
        }
    }

    document.getElementById("insightIncome").textContent =
        formatMoney(totalIncome);

    document.getElementById("insightExpenses").textContent =
        formatMoney(totalExpenses);

    document.getElementById("insightBalance").textContent =
        formatMoney(netBalance);

    document.getElementById("insightSavingsRate").textContent =
        savingsRate.toFixed(1) + "%";

    document.getElementById("insightTopCategory").textContent =
        topCategory;

    const healthMessage =
        document.getElementById("financialHealthMessage");

    if (transactions.length === 0) {
        healthMessage.textContent =
            "Add transactions to see your financial insights.";

    } else if (totalIncome === 0 && totalExpenses > 0) {
        healthMessage.textContent =
            "You have recorded expenses but no income yet. Keep tracking your finances.";

    } else if (netBalance < 0) {
        healthMessage.textContent =
            "⚠️ Your expenses are higher than your income. Consider reviewing your spending.";

    } else if (savingsRate >= 20) {
        healthMessage.textContent =
            "🌟 Excellent! You're saving at least 20% of your income. Keep it up!";

    } else if (netBalance >= 0) {
        healthMessage.textContent =
            "👍 Your finances are looking positive. Keep monitoring your spending and building your savings.";
    }
}

// ============================================
// MONTHLY FINANCIAL REPORTS
// ============================================

function updateMonthlyReports() {

    const table = document.getElementById("monthlyReportTable");
    const bestMonthElement = document.getElementById("bestSavingsMonth");
    const highestMonthElement = document.getElementById("highestSpendingMonth");

    if (!table || !bestMonthElement || !highestMonthElement) return;

    const current = new Date();
    const reports = [];

    // Collect the last 12 months
    for (let i = 11; i >= 0; i--) {

        const date = new Date(
            current.getFullYear(),
            current.getMonth() - i,
            1
        );

        const key = getMonthKey(date);

        let income = 0;
        let expenses = 0;

        transactions.forEach(t => {

            if (getMonthKey(t.date) === key) {

                if (t.type === "Income") {
                    income += Number(t.amount) || 0;
                }

                if (t.type === "Expense") {
                    expenses += Number(t.amount) || 0;
                }
            }
        });

        reports.push({
            key,
            name: date.toLocaleString("default", {
                month: "short",
                year: "numeric"
            }),
            income,
            expenses,
            savings: income - expenses
        });
    }

    // Update report table
    table.innerHTML = "";

    const hasData = reports.some(
        r => r.income > 0 || r.expenses > 0
    );

    if (!hasData) {
        table.innerHTML =
            '<tr><td colspan="4">No report data yet.</td></tr>';
    } else {

        reports.slice().reverse().forEach(report => {

            if (report.income === 0 && report.expenses === 0) return;

            const row = document.createElement("tr");

            [
                report.name,
                formatMoney(report.income),
                formatMoney(report.expenses),
                formatMoney(report.savings)
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            table.appendChild(row);
        });
    }

    // Find best savings month
    const monthsWithData = reports.filter(
        r => r.income > 0 || r.expenses > 0
    );

    if (monthsWithData.length === 0) {
        bestMonthElement.textContent = "No data yet";
        highestMonthElement.textContent = "No data yet";
        return;
    }

    const bestSavings = [...monthsWithData].sort(
        (a, b) => b.savings - a.savings
    )[0];

    const highestSpending = [...monthsWithData].sort(
        (a, b) => b.expenses - a.expenses
    )[0];

    bestMonthElement.textContent =
        bestSavings.name + " (" + formatMoney(bestSavings.savings) + ")";

    highestMonthElement.textContent =
        highestSpending.name + " (" + formatMoney(highestSpending.expenses) + ")";
  updateMonthlySavingsChart();
}

// ============================================
// MONTHLY SAVINGS COMPARISON CHART
// ============================================

function updateMonthlySavingsChart() {

    const chart = document.getElementById("monthlySavingsChart");

    if (!chart) return;

    chart.innerHTML = "";

    const current = new Date();
    const reports = [];

    // Collect savings for the last 12 months
    for (let i = 11; i >= 0; i--) {

        const date = new Date(
            current.getFullYear(),
            current.getMonth() - i,
            1
        );

        const key = getMonthKey(date);

        let income = 0;
        let expenses = 0;

        transactions.forEach(t => {

            if (getMonthKey(t.date) === key) {

                if (t.type === "Income") {
                    income += Number(t.amount) || 0;
                }

                if (t.type === "Expense") {
                    expenses += Number(t.amount) || 0;
                }
            }
        });

        reports.push({
            name: date.toLocaleString("default", {
                month: "short",
                year: "2-digit"
            }),
            savings: income - expenses
        });
    }

    const maximum = Math.max(
        1,
        ...reports.map(r => Math.abs(r.savings))
    );

    reports.forEach(report => {

        const group = document.createElement("div");
        group.className = "savings-chart-item";

        const label = document.createElement("strong");
        label.className = "savings-chart-month";
        label.textContent = report.name;

        const track = document.createElement("div");
        track.className = "savings-chart-track";

        const bar = document.createElement("div");

        bar.className = report.savings >= 0
            ? "savings-chart-bar positive"
            : "savings-chart-bar negative";

        bar.style.width =
            (Math.abs(report.savings) / maximum * 100) + "%";

        const value = document.createElement("span");
        value.className = "savings-chart-value";
        value.textContent = formatMoney(report.savings);

        track.appendChild(bar);

        group.appendChild(label);
        group.appendChild(track);
        group.appendChild(value);

        chart.appendChild(group);
    });
}

// ============================================
// SPENDING TRENDS ANALYSIS
// ============================================

function updateSpendingTrends() {

    const averageElement =
        document.getElementById("averageMonthlySpending");

    const trendElement =
        document.getElementById("spendingTrend");

    const changeElement =
        document.getElementById("monthlySpendingChange");

    const categoryElement =
        document.getElementById("topCategoryThisMonth");

    const messageElement =
        document.getElementById("spendingTrendMessage");

    if (
        !averageElement ||
        !trendElement ||
        !changeElement ||
        !categoryElement ||
        !messageElement
    ) return;

    const current = new Date();

    let totalLast12Months = 0;
    let currentMonthExpenses = 0;
    let previousMonthExpenses = 0;

    const categoryTotals = {};

    const currentMonthKey = getMonthKey(current);

    const previousMonthDate = new Date(
        current.getFullYear(),
        current.getMonth() - 1,
        1
    );

    const previousMonthKey = getMonthKey(previousMonthDate);

    // Calculate the last 12 months of expenses
    for (let i = 11; i >= 0; i--) {

        const date = new Date(
            current.getFullYear(),
            current.getMonth() - i,
            1
        );

        const key = getMonthKey(date);

        transactions.forEach(t => {

            if (
                getMonthKey(t.date) === key &&
                t.type === "Expense"
            ) {
                totalLast12Months +=
                    Number(t.amount) || 0;
            }
        });
    }

    // Calculate current and previous month expenses
    transactions.forEach(t => {

        if (t.type !== "Expense") return;

        const amount = Number(t.amount) || 0;
        const monthKey = getMonthKey(t.date);

        if (monthKey === currentMonthKey) {

            currentMonthExpenses += amount;

            const category = t.category || "Other";

            categoryTotals[category] =
                (categoryTotals[category] || 0) + amount;
        }

        if (monthKey === previousMonthKey) {
            previousMonthExpenses += amount;
        }
    });

    // Average monthly spending over 12 months
    const average = totalLast12Months / 12;

    averageElement.textContent = formatMoney(average);

    // Month-to-month spending change
    const change =
        currentMonthExpenses - previousMonthExpenses;

    const percentageChange = previousMonthExpenses > 0
        ? (change / previousMonthExpenses) * 100
        : null;

    changeElement.textContent =
        (change > 0 ? "+" : "") + formatMoney(change);

    // Determine spending trend
    if (
        currentMonthExpenses === 0 &&
        previousMonthExpenses === 0
    ) {
        trendElement.textContent = "No spending data";

    } else if (previousMonthExpenses === 0) {
        trendElement.textContent =
            currentMonthExpenses > 0
                ? "New spending"
                : "No change";

    } else if (change > 0) {
        trendElement.textContent = "Increasing";

    } else if (change < 0) {
        trendElement.textContent = "Decreasing";

    } else {
        trendElement.textContent = "No change";
    }

    // Find top spending category this month
    let topCategory = "No data yet";
    let highestAmount = 0;

    for (const category in categoryTotals) {

        if (categoryTotals[category] > highestAmount) {
            highestAmount = categoryTotals[category];
            topCategory = category;
        }
    }

    categoryElement.textContent = topCategory;

    // Financial spending message
    if (currentMonthExpenses === 0 &&
        previousMonthExpenses === 0) {

        messageElement.textContent =
            "Add expenses to start analysing your spending habits.";

    } else if (previousMonthExpenses === 0) {

        messageElement.textContent =
            "You've started recording expenses this month. More history will help identify your spending trend.";

    } else if (change > 0) {

        messageElement.textContent =
            "⚠️ Spending has increased by " +
            percentageChange.toFixed(1) +
            "% compared with last month. Review your expenses.";

    } else if (change < 0) {

        messageElement.textContent =
            "✅ Great work! Spending has decreased by " +
            Math.abs(percentageChange).toFixed(1) +
            "% compared with last month.";

    } else {

        messageElement.textContent =
            "👍 Your spending is unchanged compared with last month.";
    }
}

function setupBudgetPlanner() {
    const saveButton = document.getElementById("saveBudget");
    const selector = document.getElementById("monthSelect");

    if (saveButton) {
        saveButton.addEventListener("click", function() {
            const input = document.getElementById("monthlyBudgetInput");
            const amount = Number(input.value);

            if (input.value.trim() === "" || !Number.isFinite(amount) || amount <= 0) {
                alert("Please enter a budget greater than zero.");
                return;
            }

            const selectedMonth = selector.value;

            monthlyBudgets[selectedMonth] = amount;

            saveBudgets();
            updateBudgetPlanner();

            alert("Monthly budget saved successfully!");
        });
    }

    if (selector) {
        selector.addEventListener("change", function() {
            updateMonthlyDashboard();
            updateBudgetPlanner();
        });
    }

    updateBudgetPlanner();
}

// ============================================
// SAVINGS GOAL TRACKER
// ============================================

function loadSavings() {
    try {
        const savedData = localStorage.getItem(SAVINGS_STORAGE_KEY);

        if (savedData) {
            const parsed = JSON.parse(savedData);

            if (
                parsed &&
                typeof parsed === "object" &&
                !Array.isArray(parsed)
            ) {
                savingsData = {
                    goal: Math.max(0, Number(parsed.goal) || 0),
                    saved: Math.max(0, Number(parsed.saved) || 0)
                };
            }
        }
    } catch (error) {
        console.error("Could not load savings:", error);
        savingsData = { goal: 0, saved: 0 };
    }
}

function saveSavings() {
    try {
        localStorage.setItem(
            SAVINGS_STORAGE_KEY,
            JSON.stringify(savingsData)
        );
        return true;
    } catch (error) {
        console.error("Could not save savings:", error);
        alert("Unable to save your savings data.");
        return false;
    }
}

function updateSavingsDisplay() {
    const goal = savingsData.goal;
    const saved = savingsData.saved;
    const remaining = Math.max(0, goal - saved);

    document.getElementById("savingsTarget").textContent =
        formatMoney(goal);

    document.getElementById("totalSaved").textContent =
        formatMoney(saved);

    document.getElementById("savingsRemaining").textContent =
        formatMoney(remaining);

    const progress = document.getElementById("savingsProgress");
    const message = document.getElementById("savingsMessage");

    const percentage = goal > 0 ? (saved / goal) * 100 : 0;

    progress.style.width = Math.min(percentage, 100) + "%";

    if (goal <= 0) {
        progress.style.backgroundColor = "#2563eb";
        message.textContent = "Set a savings goal to get started.";
    } else if (saved >= goal) {
        progress.style.backgroundColor = "#16a34a";
        message.textContent = "🎉 Congratulations! You've reached your savings goal!";
    } else {
        progress.style.backgroundColor = "#2563eb";
        message.textContent =
            "You're " + percentage.toFixed(1) +
            "% of the way to your savings goal. Keep going!";
    }

    document.getElementById("savingsGoalInput").value =
        goal > 0 ? goal : "";
}

function setupSavingsTracker() {
    const saveGoalButton =
        document.getElementById("saveSavingsGoal");

    const addSavingsButton =
        document.getElementById("addSavings");

    if (saveGoalButton) {
        saveGoalButton.addEventListener("click", function() {
            const input =
                document.getElementById("savingsGoalInput");

            const amount = Number(input.value);

            if (
                input.value.trim() === "" ||
                !Number.isFinite(amount) ||
                amount <= 0
            ) {
                alert("Please enter a savings goal greater than zero.");
                return;
            }

            savingsData.goal = amount;

            if (saveSavings()) {
                updateSavingsDisplay();
                alert("Savings goal saved successfully!");
            }
        });
    }

    if (addSavingsButton) {
        addSavingsButton.addEventListener("click", function() {
            const input =
                document.getElementById("savingsContribution");

            const amount = Number(input.value);

            if (
                input.value.trim() === "" ||
                !Number.isFinite(amount) ||
                amount <= 0
            ) {
                alert("Please enter a contribution greater than zero.");
                return;
            }

            savingsData.saved += amount;

            if (saveSavings()) {
                input.value = "";
                updateSavingsDisplay();
                alert("Savings contribution added successfully!");
            } else {
                savingsData.saved -= amount;
            }
        });
    }

    updateSavingsDisplay();
}
