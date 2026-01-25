import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Expense from '@/models/Expense';
import Group from '@/models/Group';
import User from '@/models/User';
import { calculateBalances, simplifyDebts } from '@/lib/settlement';
import { JwtPayload } from 'jsonwebtoken';

async function getUser() {
  const headersList = await headers();
  const authHeader = headersList.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token) as JwtPayload | null;
  if (!decoded || !decoded.userId) return null;
  return decoded.userId;
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getUser();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id: groupId } = await params;

    await dbConnect();

    const group = await Group.findById(groupId);
    if (!group) return NextResponse.json({ error: 'Group not found' }, { status: 404 });

    // Check access
    const isMember = group.members.some(m => m.userId && m.userId.toString() === userId.toString());
    if (!isMember) return NextResponse.json({ error: 'Access denied' }, { status: 403 });

    const expenses = await Expense.find({ groupId })
        .populate('paidBy', 'name')
        .populate('participants.userId', 'name');

    const balances = calculateBalances(expenses);
    const plan = simplifyDebts(balances);

    // Enrich plan with user names
    const enrichedPlan = await Promise.all(plan.map(async (t) => {
        const fromUser = await User.findById(t.from).select('name');
        const toUser = await User.findById(t.to).select('name');
        return {
            from: { _id: t.from, name: fromUser?.name || 'Unknown' },
            to: { _id: t.to, name: toUser?.name || 'Unknown' },
            amount: t.amount
        };
    }));

    return NextResponse.json({ plan: enrichedPlan, balances }, { status: 200 });

  } catch (error) {
    console.error('Settlement error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
