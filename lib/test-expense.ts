
async function testExpenseAPI() {
  const response = await fetch("http://localhost:3000/api/expenses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Cookie": "token=PASTE_YOUR_TOKEN_HERE",
    },
    body: JSON.stringify({
      title: "Grocery Shopping",
      amount: 1500,
      category: "Food",
      expense_date: "2026-12-16",
    }),
  });

  const data = await response.json();

  console.log("Status:", response.status);
  console.log("Response:", data);
}

testExpenseAPI();
