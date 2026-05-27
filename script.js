const BASE_URL = "https://expense-backend-aa4u.onrender.com";

async function addExpense() {
  const amount = document.getElementById("amount").value;
  const category = document.getElementById("category").value;
  const date = document.getElementById("date").value;

  console.log("Button clicked");

  // ✅ Validation
  if (!amount || !date) {
    alert("Please enter all fields");
    return;
  }

  try {
    const res = await fetch(`${BASE_URL}/add-expense`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ amount, category, date })
    });

    console.log("Response:", res);

    // ✅ Clear inputs
    document.getElementById("amount").value = "";
    document.getElementById("date").value = "";

    loadExpenses();
  } catch (err) {
    console.log("Error adding expense:", err);
  }
}

let chart; // ✅ global chart

async function loadExpenses() {
  try {
    let res = await fetch(`${BASE_URL}/expenses`);
    let data = await res.json();

    let list = document.getElementById("expenseList");
    let insightCard = document.getElementById("insightsCard");

    list.innerHTML = "";

    // ✅ No data
    if (data.length === 0) {
      list.innerHTML = "<li>No expenses found yet!</li>";

      if (insightCard) insightCard.style.display = "none";
      if (chart) chart.destroy();

      document.getElementById("totalAmount").innerText = "₹0";
      document.getElementById("totalCount").innerText = "0";
      return;
    }

    let total = 0;
    let categoryTotals = {};

    data.forEach(exp => {
      let item = `
        <li>
          <span>₹${exp.amount} - ${exp.category} - ${exp.date}</span>
          <button onclick="deleteExpense('${exp._id}')" class="delete-btn">Delete</button>
        </li>
      `;
      list.innerHTML += item;

      let amt = parseFloat(exp.amount);
      total += amt;

      categoryTotals[exp.category] =
        (categoryTotals[exp.category] || 0) + amt;
    });

    // ✅ Update total
    document.getElementById("totalAmount").innerText = "₹" + total;

    // ✅ Update count
    document.getElementById("totalCount").innerText = data.length;

    // ✅ Insights
    generateInsights(total, categoryTotals);

    // ✅ Chart
    renderChart(categoryTotals);

  } catch (err) {
    console.log("Error loading expenses:", err);
  }
}

// ✅ DELETE
async function deleteExpense(id) {
  if (!confirm("Are you sure you want to delete this entry?")) return;

  try {
    const res = await fetch(`${BASE_URL}/delete-expense/${id}`, {
      method: "DELETE"
    });

    if (res.ok) {
      console.log("Deleted successfully");
      loadExpenses();
    }
  } catch (err) {
    console.log("Error deleting:", err);
  }
}

// ✅ INSIGHTS
function generateInsights(total, categoryTotals) {
  let insightBox = document.getElementById("insightMessage");
  let insightCard = document.getElementById("insightsCard");

  let messages = [];

  if (total > 500) {
    messages.push(`🔴 <strong>High Spending:</strong> Total is ₹${total}`);
  }

  for (let cat in categoryTotals) {
    let percentage = (categoryTotals[cat] / total) * 100;

    if (cat.toLowerCase().includes("food") && percentage > 40) {
      messages.push(`🍔 <strong>Food Alert:</strong> ${percentage.toFixed(0)}% spent on food`);
    }
  }

  if (messages.length > 0) {
    insightCard.style.display = "block";
    insightBox.innerHTML = messages.map(m => `<p>${m}</p>`).join("");
  } else {
    insightCard.style.display = "none";
  }
}

// ✅ CHART
function renderChart(categoryTotals) {
  const ctx = document.getElementById("expenseChart").getContext("2d");

  const labels = Object.keys(categoryTotals);
  const data = Object.values(categoryTotals);

  if (chart) {
    chart.destroy();
  }

  chart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Expenses",
          data: data,
          backgroundColor: [
            "#6c5ce7",
            "#00b894",
            "#fdcb6e",
            "#e17055",
            "#0984e3"
          ]
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom"
        }
      }
    }
  });
}

// ✅ Load on start
loadExpenses();