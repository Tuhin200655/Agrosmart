interface Transaction {
  from: string;
  to: string;
  amount: number;
}

interface Balance {
    [userId: string]: number;
}

export function calculateBalances(expenses: any[]): Balance {
  const balances: Balance = {};

  expenses.forEach(expense => {
    // Check if paidBy is populated (object) or just ID
    const payerId = expense.paidBy._id ? expense.paidBy._id.toString() : expense.paidBy.toString();
    const amount = expense.amount;

    if (!balances[payerId]) balances[payerId] = 0;
    balances[payerId] += amount;

    expense.participants.forEach((p: any) => {
      // Check if userId is populated
      const participantId = p.userId._id ? p.userId._id.toString() : p.userId.toString();
      const share = p.share;

      if (!balances[participantId]) balances[participantId] = 0;
      balances[participantId] -= share;
    });
  });

  return balances;
}

export function simplifyDebts(balances: Balance): Transaction[] {
  const creditors: { userId: string, amount: number }[] = [];
  const debtors: { userId: string, amount: number }[] = [];

  for (const [userId, amount] of Object.entries(balances)) {
      // Use a small epsilon for float comparison to avoid hanging on 0.0000001
      if (amount > 0.01) {
          creditors.push({ userId, amount });
      } else if (amount < -0.01) {
          debtors.push({ userId, amount: Math.abs(amount) });
      }
  }

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const transactions: Transaction[] = [];
  let i = 0;
  let j = 0;

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];

    const amount = Math.min(creditor.amount, debtor.amount);

    // Format to 2 decimal places to avoid float issues in display
    const formattedAmount = Number(amount.toFixed(2));

    if (formattedAmount > 0) {
        transactions.push({
            from: debtor.userId,
            to: creditor.userId,
            amount: formattedAmount
        });
    }

    creditor.amount -= amount;
    debtor.amount -= amount;

    if (creditor.amount < 0.01) i++;
    if (debtor.amount < 0.01) j++;
  }

  return transactions;
}
