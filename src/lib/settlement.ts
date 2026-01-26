interface Transaction {
  from: string;
  to: string;
  amount: number;
}

interface BalanceMap {
  [userId: string]: number;
}

export function calculateBalances(expenses: any[]): BalanceMap {
  const balances: BalanceMap = {};

  expenses.forEach((expense) => {
    // Handle populated object or string ID
    const paidBy = typeof expense.paidBy === 'object' ? expense.paidBy._id.toString() : expense.paidBy.toString();
    const amount = expense.amount;

    // Payer is owed the full amount they paid (temporarily)
    balances[paidBy] = (balances[paidBy] || 0) + amount;

    expense.participants.forEach((p: any) => {
      const participantId = typeof p.userId === 'object' ? p.userId._id.toString() : p.userId.toString();
      const share = p.share;

      // Participant owes their share
      balances[participantId] = (balances[participantId] || 0) - share;
    });
  });

  return balances;
}

export function simplifyDebts(balances: BalanceMap): Transaction[] {
  const creditors: { userId: string; amount: number }[] = [];
  const debtors: { userId: string; amount: number }[] = [];

  for (const [userId, amount] of Object.entries(balances)) {
    // Round to 2 decimals to avoid floating point issues
    const net = Math.round(amount * 100) / 100;
    if (net > 0) creditors.push({ userId, amount: net });
    else if (net < 0) debtors.push({ userId, amount: Math.abs(net) });
  }

  // Sort largest amounts first for greedy algorithm
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const transactions: Transaction[] = [];
  let i = 0;
  let j = 0;

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];

    const settleAmount = Math.min(creditor.amount, debtor.amount);

    if (settleAmount > 0.009) { // minimal amount filter
        transactions.push({
          from: debtor.userId,
          to: creditor.userId,
          amount: parseFloat(settleAmount.toFixed(2)),
        });
    }

    creditor.amount -= settleAmount;
    debtor.amount -= settleAmount;

    // Check against epsilon for zero
    if (creditor.amount < 0.01) i++;
    if (debtor.amount < 0.01) j++;
  }

  return transactions;
}
