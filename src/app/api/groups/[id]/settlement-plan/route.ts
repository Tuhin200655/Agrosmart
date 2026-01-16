import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Expense from '@/models/Expense';
import { verifyToken } from '@/lib/auth';
import { simplifyDebts } from '@/lib/algorithm';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const { id: groupId } = await params;
    await dbConnect();

    // Auth check
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const token = authHeader.split(' ')[1];
    const decoded: any = verifyToken(token);
    if (!decoded) {
        return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
    }

    // 1. Fetch all expenses for the group
    const expenses = await Expense.find({ groupId });

    // 2. Calculate Net Balances
    const balances: { [key: string]: number } = {};

    expenses.forEach((expense: any) => {
        const paidBy = expense.paidBy.toString();
        const amount = expense.amount;

        // Payer gets +amount
        balances[paidBy] = (balances[paidBy] || 0) + amount;

        // Participants owe their share (subtract from their balance)
        expense.participants.forEach((p: any) => {
            const userId = p.userId.toString();
            const share = p.share;
            balances[userId] = (balances[userId] || 0) - share;
        });
    });

    // 3. Simplify Debts
    const transactions = simplifyDebts(balances);

    return NextResponse.json(transactions);

  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
