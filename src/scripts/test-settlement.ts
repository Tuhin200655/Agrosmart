import { calculateBalances, simplifyDebts } from '../lib/settlement';

// Mock data structures
interface MockExpense {
  paidBy: string;
  amount: number;
  participants: { userId: string; share: number }[];
}

function runTest(name: string, expenses: MockExpense[], expectedTransactions: any[]) {
  console.log(`Running test: ${name}`);

  // Transform mock expense to format expected by calculateBalances (using strings for IDs)
  const formattedExpenses = expenses.map(e => ({
    paidBy: e.paidBy, // Already string in mock
    amount: e.amount,
    participants: e.participants.map(p => ({
      userId: p.userId,
      share: p.share
    }))
  }));

  const balances = calculateBalances(formattedExpenses);
  console.log('Balances:', balances);

  const transactions = simplifyDebts(balances);
  console.log('Transactions:', transactions);

  // Simple verification
  if (transactions.length !== expectedTransactions.length) {
    console.error(`FAILED: Expected ${expectedTransactions.length} transactions, got ${transactions.length}`);
    return;
  }

  // Check if transactions match expected (ignoring order for now, but simple cases should match)
  let passed = true;
  for (const expected of expectedTransactions) {
    const found = transactions.find(t =>
      t.from === expected.from &&
      t.to === expected.to &&
      Math.abs(t.amount - expected.amount) < 0.01
    );
    if (!found) {
      console.error(`FAILED: Missing transaction ${expected.from} -> ${expected.to} : ${expected.amount}`);
      passed = false;
    }
  }

  if (passed) {
    console.log('PASSED\n');
  } else {
    console.log('FAILED\n');
  }
}

// Test Case 1: Simple 2 people
// Alice pays 100 for Alice and Bob.
runTest('Simple Split', [
  {
    paidBy: 'Alice',
    amount: 100,
    participants: [
      { userId: 'Alice', share: 50 },
      { userId: 'Bob', share: 50 }
    ]
  }
], [
  { from: 'Bob', to: 'Alice', amount: 50 }
]);

// Test Case 2: 3 people, transitive debt
// Alice pays 30 (10 each).
// Bob pays 60 (20 each).
// Net: Alice 0, Bob +30, Charlie -30.
runTest('Three People Transitive', [
  {
    paidBy: 'Alice',
    amount: 30,
    participants: [
      { userId: 'Alice', share: 10 },
      { userId: 'Bob', share: 10 },
      { userId: 'Charlie', share: 10 }
    ]
  },
  {
    paidBy: 'Bob',
    amount: 60,
    participants: [
      { userId: 'Alice', share: 20 },
      { userId: 'Bob', share: 20 },
      { userId: 'Charlie', share: 20 }
    ]
  }
], [
  { from: 'Charlie', to: 'Bob', amount: 30 }
]);
