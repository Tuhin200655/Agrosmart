interface BalanceMap {
  [userId: string]: number;
}

export interface Transaction {
  from: string;
  to: string;
  amount: number;
}

export function simplifyDebts(balances: BalanceMap): Transaction[] {
  // Convert map to arrays of creditors and debtors
  const creditors: { userId: string; amount: number }[] = [];
  const debtors: { userId: string; amount: number }[] = [];

  for (const [userId, amount] of Object.entries(balances)) {
    // Round to avoid floating point issues
    const roundedAmount = Math.round(amount * 100) / 100;
    if (roundedAmount > 0.01) {
      creditors.push({ userId, amount: roundedAmount });
    } else if (roundedAmount < -0.01) {
      debtors.push({ userId, amount: Math.abs(roundedAmount) });
    }
  }

  // Sort by amount descending to optimize (Greedy approach)
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const transactions: Transaction[] = [];
  let i = 0; // creditor index
  let j = 0; // debtor index

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];

    const settleAmount = Math.min(creditor.amount, debtor.amount);

    // Create transaction
    transactions.push({
      from: debtor.userId,
      to: creditor.userId,
      amount: settleAmount
    });

    // Update remaining amounts
    creditor.amount -= settleAmount;
    debtor.amount -= settleAmount;

    // Move indices if settled
    if (Math.abs(creditor.amount) < 0.01) i++;
    if (Math.abs(debtor.amount) < 0.01) j++;
  }

  return transactions;
}
