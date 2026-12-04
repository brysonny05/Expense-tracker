// --------------------------------------------------
// THEME SETTINGS
// --------------------------------------------------

let darkmode = localStorage.getItem('darkmode');

const themeSwitch = document.getElementById('theme-switch');

let currentTheme = localStorage.getItem('theme') || 'classic';

// Apply the saved theme name
document.body.dataset.theme = currentTheme;

// --------------------------------------------------
// REGIONAL PREFERENCES
// --------------------------------------------------

let currentCurrency = localStorage.getItem("currency") || "USD";

const currencySelect = document.getElementById("currency-select");

if (currencySelect) {
    currencySelect.value = currentCurrency;

    currencySelect.addEventListener("change", () => {
        currentCurrency = currencySelect.value;

        localStorage.setItem("currency", currentCurrency);
    });
}

let currentDateFormat = localStorage.getItem("dateFormat") || "MM/DD/YYYY";

const dateFormatSelect = document.getElementById("date-format");

if (dateFormatSelect) {
    dateFormatSelect.value = currentDateFormat;

    dateFormatSelect.addEventListener("change", () => {
        currentDateFormat = dateFormatSelect.value;

        localStorage.setItem("dateFormat", currentDateFormat);
    });
}

function formatDate(dateString) {
    let [year, month, day] = dateString.split("-");

    if (currentDateFormat === "DD/MM/YYYY") {
        return `${day}/${month}/${year}`;
    }

    if (currentDateFormat === "YYYY-MM-DD") {
        return `${year}-${month}-${day}`;
    }

    return `${month}/${day}/${year}`;
}

let currentWeekStart = localStorage.getItem("weekStart") || "Sunday";

const weekStartSelect = document.getElementById("week-start");

if (weekStartSelect) {
    weekStartSelect.value = currentWeekStart;

    weekStartSelect.addEventListener("change", () => {
        currentWeekStart = weekStartSelect.value;

        localStorage.setItem("weekStart", currentWeekStart);
    });
}

// --------------------------------------------------
// LIGHT / DARK MODE
// --------------------------------------------------

const enableDarkmode = () => {
    document.body.classList.add('darkmode');
    localStorage.setItem('darkmode', 'active');
    darkmode = 'active';
};

const disableDarkmode = () => {
    document.body.classList.remove('darkmode');
    localStorage.removeItem('darkmode');
    darkmode = null;
};

// Apply saved dark mode
if (darkmode === 'active') {
    enableDarkmode();
}


// Existing header theme switch
if (themeSwitch) {
    themeSwitch.addEventListener('click', () => {
        if (darkmode !== 'active') {
            enableDarkmode();
        } else {
            disableDarkmode();
        }

        updateAppearanceButtons();
    });
}


// --------------------------------------------------
// APPEARANCE SETTINGS PAGE
// --------------------------------------------------

const modeButtons = document.querySelectorAll('.appearance-mode');
const themeButtons = document.querySelectorAll('.theme-option');


// Update the active appearance mode button
function updateAppearanceButtons() {
    modeButtons.forEach(button => {
        const isActive =
            button.dataset.themeMode ===
            (darkmode === 'active' ? 'dark' : 'light');

        button.classList.toggle('active', isActive);
        button.setAttribute('aria-pressed', isActive);
    });

    themeButtons.forEach(button => {
        const isActive =
            button.dataset.themeName === currentTheme;

        button.classList.toggle('active', isActive);
        button.setAttribute('aria-pressed', isActive);
    });
}


// Light / Dark mode buttons
modeButtons.forEach(button => {
    button.addEventListener('click', () => {
        const selectedMode = button.dataset.themeMode;

        if (selectedMode === 'dark') {
            enableDarkmode();
        } else {
            disableDarkmode();
        }

        updateAppearanceButtons();
    });
});


// Theme selection buttons
themeButtons.forEach(button => {
    button.addEventListener('click', () => {
        currentTheme = button.dataset.themeName;

        document.body.dataset.theme = currentTheme;

        localStorage.setItem('theme', currentTheme);

        updateAppearanceButtons();
    });
});


// Set correct button states when Settings opens
updateAppearanceButtons();

const greeting = document.getElementById("greeting");
const hour = new Date().getHours();

if (hour < 12) {
    greeting.textContent = "Good Morning, USER 👋";
}
else if (hour < 18) {
    greeting.textContent = "Good Afternoon, USER 👋";
}
else {
    greeting.textContent ="Good Evening, USER 👋";
}

const dateDis = document.getElementById("date");
const today = new Date();

const options = {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
};

dateDis.textContent =  today.toLocaleDateString("en-US", options);

let savedTransactions = localStorage.getItem("transactions");

let transactions = [];

if (savedTransactions !== null) {
    transactions = JSON.parse(savedTransactions);
}

let savedCategories = localStorage.getItem("categories");

let categories = [];

if (savedCategories !== null) {
    categories = JSON.parse(savedCategories);
} else {
    categories = [
        { name: "Bills", color: "#ef4444" },
        { name: "Paychecks", color: "#22c55e" },
        { name: "Groceries", color: "#3b82f6" }
    ];
}

if (categories.length === 0) {
    categories = [
        { name: "Bills", color: "#ef4444" },
        { name: "Paychecks", color: "#22c55e" },
        { name: "Groceries", color: "#3b82f6" }
    ];
}

localStorage.setItem("categories", JSON.stringify(categories));

let currentPage = 1;
const transactionsPerPage = 10;

const formOverlay = document.getElementById("form-overlay");

let editingIndex = null;

function displayTransactions() {

    let searchTerm = document.getElementById("transaction-search").value.toLowerCase();

    let selectedType = document.getElementById("transaction-type-filter").value;

    let categoryFilter = document.getElementById("transaction-category-filter");

    let filterCategories = categories.map(category => category.name);

    let selectedCategory = categoryFilter.value;

    categoryFilter.innerHTML = '<option value="all">All Categories</option>';

    filterCategories.forEach(category => {
        let option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });

    categoryFilter.value = selectedCategory;

    let filteredTransactions = transactions.filter(transaction => {
        let matchesSearch = transaction.name.toLowerCase().includes(searchTerm);

        let matchesType = selectedType === "all" || transaction.type === selectedType;

        let matchesCategory = selectedCategory === "all" || transaction.category === selectedCategory;

        return matchesSearch && matchesType && matchesCategory;
    });

    let totalPages = Math.ceil(filteredTransactions.length / transactionsPerPage);

    let pageNumber = document.getElementById("page-number");

    pageNumber.textContent = `Page ${currentPage} of ${totalPages}`;

    document.getElementById("previous-page").disabled = currentPage === 1;

    document.getElementById("next-page").disabled = currentPage === totalPages;

    let startIndex = (currentPage - 1) * transactionsPerPage;

    let endIndex = startIndex + transactionsPerPage;

    let pageTransactions = [...filteredTransactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(startIndex, endIndex);

    let tableBody = document.querySelector("#transactions-body");

    tableBody.innerHTML = "";

    if (filteredTransactions.length === 0) {
        let row = document.createElement("tr");
        let messageCell = document.createElement("td");

        messageCell.colSpan = 6;

        if (searchTerm !== "") {
            messageCell.textContent = "No transactions found matching your search.";
        } else {
            messageCell.textContent = "No transactions yet. Click Add Transaction to get started.";
        }

        row.appendChild(messageCell);
        tableBody.appendChild(row);
    }

    pageTransactions.forEach(transaction => {
        let transactionIndex = transactions.indexOf(transaction);

        let row = document.createElement("tr");

        let nameCell = document.createElement("td");
        let amountCell = document.createElement("td");
        let typeCell = document.createElement("td");
        let dateCell = document.createElement("td");
        let categoryCell = document.createElement("td");
        let actionsCell = document.createElement("td");

        actionsCell.classList.add("actions-cell");

        let editButton = document.createElement("button");
        let deleteButton = document.createElement("button");

        editButton.textContent = "Edit";
        deleteButton.textContent = "Delete";

        editButton.classList.add("edit-btn");
        deleteButton.classList.add("delete-btn");

        deleteButton.addEventListener("click", () => {
            if (confirm("Are you sure you want to delete this transaction?")) {
                transactions.splice(transactionIndex, 1);

                localStorage.setItem("transactions", JSON.stringify(transactions));

                displayTransactions();
            }
        });

        editButton.addEventListener("click", () => {
            editingIndex = transactionIndex;

            document.getElementById("transaction-name").value = transaction.name;
            document.getElementById("transaction-amount").value = transaction.amount;
            document.getElementById("transaction-category").value = transaction.category;
            document.getElementById("transaction-type").value = transaction.type;
            document.getElementById("transaction-date").value = transaction.date;

            formOverlay.hidden = false;
        });

        nameCell.textContent = transaction.name;
        dateCell.textContent = formatDate(transaction.date);

        let categoryInfo = categories.find(category =>
            category.name === transaction.category
        );

        if (categoryInfo) {
            categoryCell.textContent = transaction.category;
            categoryCell.style.color = categoryInfo.color;
        } else {
            categoryCell.textContent = transaction.category + " ";

            let updateButton = document.createElement("button");
            updateButton.textContent = "Update";
            updateButton.classList.add("edit-btn");

            updateButton.addEventListener("click", () => {
                let categorySelect = document.createElement("select");
                categorySelect.classList.add("category-update-select");

                categories.forEach(category => {
                    let option = document.createElement("option");
                    option.value = category.name;
                    option.textContent = category.name;

                    categorySelect.appendChild(option);
                });

                let saveButton = document.createElement("button");
                    saveButton.textContent = "Save";
                    saveButton.classList.add("edit-btn");

                saveButton.addEventListener("click", () => {
                    if (categorySelect.value === "") return;

                    transactions[transactionIndex].category = categorySelect.value;

                    localStorage.setItem("transactions", JSON.stringify(transactions));

                    displayTransactions();
                });

                categoryCell.innerHTML = "";
                categoryCell.appendChild(categorySelect);
                categoryCell.appendChild(saveButton);
            });

            categoryCell.appendChild(updateButton);
        }

        amountCell.textContent = transaction.amount.toLocaleString("en-US", {
            style: "currency",
            currency: currentCurrency
        });   
        
        actionsCell.appendChild(editButton);
        actionsCell.appendChild(deleteButton);

        typeCell.textContent = transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1);

        row.appendChild(nameCell);
        row.appendChild(categoryCell); 
        row.appendChild(dateCell);
        row.appendChild(typeCell);
        row.appendChild(amountCell);
        row.appendChild(actionsCell);

    
        tableBody.appendChild(row);
    });
}

if (document.getElementById("transactions-body")) {
    
    displayTransactions();

    document.getElementById("next-page").addEventListener("click", () => {
        let totalPages = Math.ceil(transactions.length / transactionsPerPage);

        if (currentPage < totalPages) {
            currentPage++;
            displayTransactions();
        }
    });

    document.getElementById("previous-page").addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            displayTransactions();
        }
    });

    const addTransactionButton = document.getElementById("add-transaction");
    const transactionForm = document.getElementById("transaction-form");
    const transactionSearch = document.getElementById("transaction-search");
    const transactionTypeFilter = document.getElementById("transaction-type-filter");

    const transactionCategoryFilter = document.getElementById("transaction-category-filter");

    transactionCategoryFilter.addEventListener("change", () => {
        currentPage = 1;
        displayTransactions();
    });

    transactionSearch.addEventListener("input", () => {
        currentPage = 1;
        displayTransactions();
    });

    transactionTypeFilter.addEventListener("change", () => {
        currentPage = 1;
        displayTransactions();
    });

    const amountInput = document.getElementById("transaction-amount");
    const amountUp = document.getElementById("amount-up");
    const amountDown = document.getElementById("amount-down");

    amountUp.addEventListener("click", () => {
        amountInput.stepUp();
    });

    amountDown.addEventListener("click", () => {
        amountInput.stepDown();
    });

    const closeFormButton = document.getElementById("close-form");

    closeFormButton.addEventListener("click", () => {
        formOverlay.hidden = true;
    });

    addTransactionButton.addEventListener("click", () => {
        editingIndex = null;
        transactionForm.reset();
        formOverlay.hidden = false;
    });

    transactionForm.addEventListener("submit", (event) => {

        event.preventDefault();

        let name = document.getElementById("transaction-name").value;
        let amount = Number(document.getElementById("transaction-amount").value);
        let category = document.getElementById("transaction-category").value;
        let type = document.getElementById("transaction-type").value;
        let date = document.getElementById("transaction-date").value;

        let newTransaction = {
            name: name,
            amount: amount,
            category: category,
            type: type,
            date: date
        }

        if (editingIndex !== null) {
            transactions.splice(editingIndex, 1, newTransaction);
        } else {
            transactions.push(newTransaction);
        }

        localStorage.setItem("transactions", JSON.stringify(transactions));
        editingIndex = null;
        
        currentPage = 1;

        displayTransactions()

        transactionForm.reset();

        formOverlay.hidden = true;

    });
}


function calculateIncome() {

    let income = transactions.filter(transaction => {
        return transaction.type === "income";
    });

    let totalIncome = income.reduce((total, transaction) => {
        return total + transaction.amount;
    }, 0);

    return totalIncome
}

function calculateExpenses() {

    let expenses = transactions.filter(transaction => {
        return transaction.type === "expense";
    });

    let totalExpenses = expenses.reduce((total, transaction) => {
        return total + transaction.amount
    }, 0);

    return totalExpenses
}

function updateDashboard() {
    let totalIncome = calculateIncome();
    let totalExpenses = calculateExpenses();

    let today = new Date();

    //Get the current month and year.
    let currentMonth = today.getMonth();
    let currentYear = today.getFullYear();
    
    let currentMonthString = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`;

    let previousMonth;
    let previousYear;

    //Determine the previous month and year.
    //IF current month is January:
    if (currentMonth === 0) {
        //Set previous month to December (11).
        previousMonth = 11;
    
        //Set previous year to current year minus 1.
        previousYear = currentYear - 1;
    }

    //ELSE:
    else {
        //Set previous month to current month minus 1.
        previousMonth = currentMonth - 1

        //Set previous year to current year.
        previousYear = currentYear
    }

    //Format the previous month into a YYYY-MM string.
    //Convert the month into a two-digit number.
    //Combine previous year, a dash, and the formatted month.
    let previousMonthString = `${previousYear}-${String(previousMonth + 1).padStart(2, "0")}`;

    let monthlyTransactions = transactions.filter(transaction => {
        return transaction.date.slice(0, 7) === currentMonthString;
    });

    let monthlyIncome = monthlyTransactions.filter(transaction => {
        return transaction.type === "income";
    });

    let monthlyExpenses = monthlyTransactions.filter(transaction => {
        return transaction.type === "expense";
    });

    //Filter transactions.
    //Create an array containing transactions from the previous month.
    let previousMonthTransactions = transactions.filter(transaction => {
        return transaction.date.slice(0, 7) === previousMonthString
    });

    //Separate previous-month transactions.
    //Create an array containing only income transactions.
    let previousMonthIncome = previousMonthTransactions.filter(transaction => {
        return transaction.type === "income"
    });    

    //Create an array containing only expense transactions.
    let previousMonthExpenses = previousMonthTransactions.filter(transaction => {
        return transaction.type === "expense"
    })

    let totalMonthlyIncome = monthlyIncome.reduce((total, transaction) => {
        return total + transaction.amount;
    }, 0);

    let totalMonthlyExpenses = monthlyExpenses.reduce((total, transaction) => {
        return total + transaction.amount;
    }, 0);

    //Calculate previous-month totals.
    //Add together all previous-month income amounts.
    let previousMonthTotalIncome = previousMonthIncome.reduce((total, transaction) => {
        return total + transaction.amount
    }, 0);

    //Add together all previous-month expense amounts.
    let previousMonthTotalExpenses = previousMonthExpenses.reduce((total, transaction) => {
        return total + transaction.amount
    }, 0);

    let previousMonthBalance = previousMonthTotalIncome - previousMonthTotalExpenses;

    let currentMonthBalance = totalMonthlyIncome - totalMonthlyExpenses;

    let balanceChange;
    
    if (previousMonthBalance === 0) {
        balanceChange = "unavailable"
    }

    else {
        balanceChange = (currentMonthBalance - previousMonthBalance) / previousMonthBalance * 100
    }

    let incomeChange;

    //Calculate percentage changes.
    //IF previous-month income equals 0:
    if (previousMonthTotalIncome === 0) {
        //Set income percentage change to unavailable.
        incomeChange = "unavailable"
    }

    //ELSE
    else {
        //Calculate income percentage change:
        //(Current month income - Previous month income) / Previous month income * 100.
        incomeChange = (totalMonthlyIncome - previousMonthTotalIncome) / previousMonthTotalIncome * 100
    }

    let expenseChange;

    //IF previous-month expenses equals 0:
    if ( previousMonthTotalExpenses === 0) {
        //Set expense percentage change to unavailable.
        expenseChange = "unavailable"
    }

    //ELSE
    else {
        //Calculate expense percentage change:
        //(Current month expenses - Previous month expenses) / Previous month expenses * 100.
        expenseChange = (totalMonthlyExpenses - previousMonthTotalExpenses) / previousMonthTotalExpenses * 100
    }

    let balanceChangeElement = document.getElementById("balance-change");
    let incomeChangeElement = document.getElementById("income-change");
    let expenseChangeElement = document.getElementById("expense-change");
    let savingsChangeElement = document.getElementById("savings-change");

    let totalBalance = totalIncome - totalExpenses;

    let balanceElement = document.getElementById("balance-num");
    balanceElement.textContent = totalBalance.toLocaleString("en-US", {
        style: "currency",
        currency: currentCurrency
    });

    let incomeElement = document.getElementById("income-num");
    incomeElement.textContent = totalMonthlyIncome.toLocaleString("en-US", {
        style: "currency",
        currency: currentCurrency
    });

    let expensesElement = document.getElementById("expense-num");
    expensesElement.textContent = totalMonthlyExpenses.toLocaleString("en-US", {
        style: "currency",
        currency: currentCurrency
    });

    let totalSavings = transactions
    .filter(transaction => transaction.type === "saving")
    .reduce((total, transaction) => total + transaction.amount, 0);

    let monthlySavings = monthlyTransactions
    .filter(transaction => transaction.type === "saving")
    .reduce((total, transaction) => total + transaction.amount, 0);

    let savingsElement = document.getElementById("savings-num");

    savingsElement.textContent = totalSavings.toLocaleString("en-US", {
        style: "currency",
        currency: currentCurrency
    });

    displayChange(incomeChangeElement, incomeChange);

    displayChange(expenseChangeElement, expenseChange, true);

    displayChange(balanceChangeElement, balanceChange);

    savingsChangeElement.textContent = `${monthlySavings.toLocaleString("en-US", {
        style: "currency",
        currency: currentCurrency
    })} added this month`;
    
}

function displayChange(element, change, reverse = false) {

    if (change === "unavailable") {
        element.textContent = "N/A";
        return;
    }

    element.classList.remove("positive-change", "negative-change");

    if (change >= 0 && reverse === true) {
        element.classList.add("negative-change");
        element.textContent = "↑ " + Math.abs(change).toFixed(2) + "% from last month";
    }

    else if (change < 0 && reverse === true) {
        element.classList.add("positive-change");
        element.textContent = "↓ " + Math.abs(change).toFixed(2) + "% from last month";
    }

    else if (change >= 0 && reverse === false) {
        element.classList.add("positive-change");
        element.textContent = "↑ " + Math.abs(change).toFixed(2) + "% from last month";
    }

    else if (change < 0 && reverse === false) {
        element.classList.add("negative-change");
        element.textContent = "↓ " + Math.abs(change).toFixed(2) + "% from last month";
    }
}

if (document.getElementById("balance-num")) {

updateDashboard()

//Expenses Pie chart

let recentTransactions = transactions
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

let tableBody = document.querySelector("tbody");

tableBody.innerHTML = "";

recentTransactions.forEach(transaction => {
    let row = document.createElement("tr");

    let nameCell = document.createElement("td");
    let amountCell = document.createElement("td");
    let typeCell = document.createElement("td");
    let dateCell = document.createElement("td");
    let categoryCell = document.createElement("td");

    nameCell.textContent = transaction.name;
    dateCell.textContent = transaction.date;
    categoryCell.textContent = transaction.category;

    let categoryInfo = categories.find(category =>
        category.name === transaction.category
    );

    if (categoryInfo) {
        categoryCell.style.color = categoryInfo.color;
    }

    amountCell.textContent = transaction.amount.toLocaleString("en-US", {
        style: "currency",
        currency: currentCurrency
    });

    if (transaction.type === "Income") {
        typeCell.classList.add("income-type");
    } else if (transaction.type === "Expense") {
        typeCell.classList.add("expense-type");
    } else if (transaction.type === "Saving") {
        typeCell.classList.add("saving-type");
    }
        typeCell.textContent = transaction.type;

    row.appendChild(nameCell);
    row.appendChild(categoryCell); 
    row.appendChild(dateCell);
    row.appendChild(typeCell);
    row.appendChild(amountCell);
    
    tableBody.appendChild(row);
});

let expenses = transactions.filter(transaction => {
    return transaction.type === "expense";
});

let totalExpenses = calculateExpenses();

let categoryTotals = categories
    .filter(category => {
        return expenses.some(transaction =>
            transaction.category === category.name
        );
    })
    .map(category => {
        let total = expenses
            .filter(transaction => transaction.category === category.name)
            .reduce((sum, transaction) => sum + transaction.amount, 0);

        return {
            name: category.name,
            color: category.color,
            total: total
        };
    });

let chart = document.querySelector("#chart-content svg");
let legend = document.querySelector("#legend");

let circumference = 439.82;
let gap = 6;
let offset = 0;

// Create pie chart slices
categoryTotals.forEach(category => {
    if (category.total === 0) return;

    let percentage = category.total / totalExpenses;
    let length = percentage * circumference;

    let circle = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "circle"
    );

    circle.setAttribute("cx", "130");
    circle.setAttribute("cy", "130");
    circle.setAttribute("r", "70");
    circle.setAttribute("fill", "none");
    circle.setAttribute("stroke", category.color);
    circle.setAttribute("stroke-width", "30");
    circle.setAttribute(
        "stroke-dasharray",
        `${Math.max(0, length - gap)} ${circumference}`
    );
    circle.setAttribute("stroke-dashoffset", -offset);
    circle.setAttribute(
        "transform",
        "rotate(-90 130 130)"
    );

    chart.insertBefore(circle, document.querySelector("#total-spending"));

    offset += length;
});

// Create category legend
let spendingDisplay = document.querySelector("#total-spending");

if (totalExpenses >= 1000) {
    spendingDisplay.textContent = `$${(totalExpenses / 1000).toFixed(1)}K`;
} else {
    spendingDisplay.textContent = totalExpenses.toLocaleString("en-US", {
        style: "currency",
        currency: currentCurrency,
        maximumFractionDigits: 0
    });
}

legend.innerHTML = "";

categoryTotals.forEach(category => {
    let item = document.createElement("div");
    item.className = "legend-item";

    let color = document.createElement("span");
    color.className = "legend-color";
    color.style.backgroundColor = category.color;

    let name = document.createElement("p");
    name.textContent = category.name;

    item.appendChild(color);
    item.appendChild(name);

    legend.appendChild(item);
});

// Monthly Income vs. Expenses Chart

let months = [
    "Jan", "Feb", "Mar", "Apr",
    "May", "Jun", "Jul", "Aug",
    "Sep", "Oct", "Nov", "Dec"
];

let monthlyData = [];

let currentYear = new Date().getFullYear();

months.forEach((month, index) => {

    let monthNumber = String(index + 1).padStart(2, "0");

    let monthString = `${currentYear}-${monthNumber}`;

    let monthlyTransactions = transactions.filter(transaction => {
        return transaction.date.slice(0, 7) === monthString;
    });

    let monthlyIncome = monthlyTransactions.filter(transaction => transaction.type === "income");

    let monthlyExpenses = monthlyTransactions.filter(transaction => transaction.type === "expense");

    let totalMonthlyIncome = monthlyIncome.reduce((total, transaction) => total + transaction.amount, 0);

    let totalMonthlyExpenses = monthlyExpenses.reduce((total, transaction) => total + transaction.amount, 0);

    monthlyData.push({
        month: month,
        income: totalMonthlyIncome,
        expenses: totalMonthlyExpenses
    });

});

let monthlyChart = document.querySelector("#monthly-chart svg");

let highestIncome = Math.max(...monthlyData.map(data => data.income));
let highestExpense = Math.max(...monthlyData.map(data => data.expenses));

let highestAmount = Math.max(highestIncome, highestExpense);

let increment;

if (highestAmount < 1000) {
    increment = 100
} else if ( highestAmount >= 1000 && highestAmount < 5000) {
    increment = 500
} else {
    increment = 1000
}

console.log("highestAmount:", highestAmount);
console.log("increment:", increment);

let chartMax = Math.ceil(highestAmount / increment) * increment;

let scale = 180 / chartMax;
let interval = chartMax / 4;

let yLabels = document.querySelectorAll(".y-label");

yLabels.forEach((label, index) => {
    let labelValue = chartMax - (interval * index);

    label.textContent = labelValue.toLocaleString("en-US", {
        style: "currency",
        currency: currentCurrency,
        maximumFractionDigits: 0
    });
});

monthlyData.forEach((data, index) => {
    let incomeHeight = data.income * scale;
    let incomeY = 220 - incomeHeight;
    let incomeX = 70 + (index * 45.45);

    let expenseHeight = data.expenses * scale;
    let expenseY = 220 - expenseHeight;
    let expenseX = incomeX + 15;

    let incomeBar = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "rect"
    );

    let expenseBar = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "rect"
    );

    incomeBar.setAttribute("height", incomeHeight);
    incomeBar.setAttribute("y", incomeY);
    incomeBar.setAttribute("x", incomeX);
    incomeBar.setAttribute("width", 12);
    incomeBar.setAttribute("fill", "#32CD32");

    expenseBar.setAttribute("height", expenseHeight);
    expenseBar.setAttribute("y", expenseY);
    expenseBar.setAttribute("x", expenseX);
    expenseBar.setAttribute("width", 12);
    expenseBar.setAttribute("fill", "red");

    monthlyChart.appendChild(incomeBar);
    monthlyChart.appendChild(expenseBar);
});

}

const categoryList = document.getElementById("category-list");

let editingCategoryIndex = null;

function displayCategories() {
    categoryList.innerHTML = "";

    categories.forEach((category, index) => {
        let categoryRow = document.createElement("div");
        categoryRow.classList.add("category-row");

        let categoryColor = document.createElement("span");
        categoryColor.classList.add("category-color");
        categoryColor.style.backgroundColor = category.color;

        let categoryName = document.createElement("span");
        categoryName.textContent = category.name;

        let editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.classList.add("edit-btn");

        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.classList.add("delete-btn");

        // Edit category
        editButton.addEventListener("click", () => {
            editingCategoryIndex = index;

            document.getElementById("category-name").value = category.name;
            document.getElementById("category-color").value = category.color;

            categoryOverlay.hidden = false;
        });

        // Delete category
        deleteButton.addEventListener("click", () => {
            if (confirm(`Delete the category "${category.name}"?`)) {
                categories.splice(index, 1);

                localStorage.setItem("categories", JSON.stringify(categories));

                displayCategories();
                populateTransactionCategories();
            }
        });

        categoryRow.appendChild(categoryColor);
        categoryRow.appendChild(categoryName);
        categoryRow.appendChild(editButton);
        categoryRow.appendChild(deleteButton);

        categoryList.appendChild(categoryRow);
    });
}

if (categoryList) {
    displayCategories();
}

const addCategoryButton = document.getElementById("add-category");
const categoryForm = document.getElementById("category-form");
const categoryOverlay = document.getElementById("category-overlay");
const closeCategoryForm = document.getElementById("close-category-form");

if (addCategoryButton && categoryForm && categoryOverlay) {
    addCategoryButton.addEventListener("click", () => {
        editingCategoryIndex = null;

        categoryForm.reset();
        categoryOverlay.hidden = false;
    });
}

if (closeCategoryForm) {
    closeCategoryForm.addEventListener("click", () => {
        categoryOverlay.hidden = true;
    });
}

if (categoryForm) {
    categoryForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const categoryNameInput = document.getElementById("category-name");
        const categoryColorInput = document.getElementById("category-color");

        let categoryName = categoryNameInput.value.trim();
        let categoryColor = categoryColorInput.value;

        if (categoryName === "") {
            alert("Please enter a category name.");
            return;
        }

        let categoryExists = categories.some((category, index) =>
            index !== editingCategoryIndex &&
            category.name.toLowerCase() === categoryName.toLowerCase()
        );

        if (categoryExists) {
            alert("This category already exists.");
            return;
        }

        // Editing an existing category
        if (editingCategoryIndex !== null) {
            let oldCategoryName = categories[editingCategoryIndex].name;

            categories[editingCategoryIndex] = {
                name: categoryName,
                color: categoryColor
            };

            // Update transactions that used the old category name
            transactions.forEach(transaction => {
                if (transaction.category === oldCategoryName) {
                    transaction.category = categoryName;
                }
            });

            localStorage.setItem("transactions", JSON.stringify(transactions));
        }

        // Adding a new category
        else {
            categories.push({
                name: categoryName,
                color: categoryColor
            });
        }

        localStorage.setItem("categories", JSON.stringify(categories));

        displayCategories();
        populateTransactionCategories();

        editingCategoryIndex = null;

        categoryForm.reset();
        categoryOverlay.hidden = true;
    });
}

const transactionCategory = document.getElementById("transaction-category");

function populateTransactionCategories() {
    if (!transactionCategory) return;

    transactionCategory.innerHTML = "";

    categories.forEach(category => {
        let option = document.createElement("option");

        option.value = category.name;
        option.textContent = category.name;

        transactionCategory.appendChild(option);
    });
}

populateTransactionCategories();

// --------------------------------------------------
// DATA MANAGEMENT
// --------------------------------------------------

const exportTransactionsButton = document.getElementById("export-transactions");

if (exportTransactionsButton) {
    exportTransactionsButton.addEventListener("click", () => {

        let csvContent = "Name,Amount,Category,Type,Date\n";

        transactions.forEach(transaction => {
            let row = [
                transaction.name,
                transaction.amount,
                transaction.category,
                transaction.type,
                transaction.date
            ];

            csvContent += row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",") + "\n";
        });

        let file = new Blob([csvContent], {
            type: "text/csv;charset=utf-8;"
        });

        let link = document.createElement("a");
        let url = URL.createObjectURL(file);

        link.href = url;
        link.download = "cashuru-transactions.csv";

        link.click();

        URL.revokeObjectURL(url);
    });
}

const clearTransactionsButton = document.getElementById("clear-transactions");

if (clearTransactionsButton) {
    clearTransactionsButton.addEventListener("click", () => {

        if (confirm("Are you sure you want to delete all transactions? This cannot be undone.")) {

            transactions = [];

            localStorage.setItem("transactions", JSON.stringify(transactions));

            alert("Transaction history has been cleared.");
        }
    });
}

const resetCashuruButton = document.getElementById("reset-cashuru");

if (resetCashuruButton) {
    resetCashuruButton.addEventListener("click", () => {

        if (confirm("Are you sure you want to reset Cashuru? All transactions, custom categories, and preferences will be permanently deleted.")) {

            localStorage.removeItem("transactions");
            localStorage.removeItem("categories");

            localStorage.removeItem("theme");
            localStorage.removeItem("darkmode");

            localStorage.removeItem("currency");
            localStorage.removeItem("dateFormat");
            localStorage.removeItem("weekStart");

            localStorage.removeItem("reducedMotion");
            localStorage.removeItem("largerText");
            localStorage.removeItem("highContrast");

            location.reload();
        }
    });
}

// --------------------------------------------------
// ACCESSIBILITY SETTINGS
// --------------------------------------------------

const reducedMotionToggle = document.getElementById("reduced-motion");

let reducedMotion = localStorage.getItem("reducedMotion") === "true";

document.body.classList.toggle("reduced-motion", reducedMotion);

if (reducedMotionToggle) {
    reducedMotionToggle.checked = reducedMotion;
    

    reducedMotionToggle.addEventListener("change", () => {
        reducedMotion = reducedMotionToggle.checked;

        localStorage.setItem("reducedMotion", reducedMotion);
        document.body.classList.toggle("reduced-motion", reducedMotion);
    });
}

const largerTextToggle = document.getElementById("larger-text");

let largerText = localStorage.getItem("largerText") === "true";

document.body.classList.toggle("larger-text", largerText);

if (largerTextToggle) {
    largerTextToggle.checked = largerText;
    
    largerTextToggle.addEventListener("change", () => {
        largerText = largerTextToggle.checked;

        localStorage.setItem("largerText", largerText);
        document.body.classList.toggle("larger-text", largerText);
    });
}

const highContrastToggle = document.getElementById("high-contrast");

let highContrast = localStorage.getItem("highContrast") === "true";

// Apply the saved setting on every page
document.body.classList.toggle("high-contrast", highContrast);

// Only listen for changes if the toggle exists
if (highContrastToggle) {
    highContrastToggle.checked = highContrast;

    highContrastToggle.addEventListener("change", () => {
        highContrast = highContrastToggle.checked;

        localStorage.setItem("highContrast", highContrast);
        document.body.classList.toggle("high-contrast", highContrast);
    });
}