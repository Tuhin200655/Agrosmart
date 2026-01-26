import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Expense from '@/models/Expense';
import Group from '@/models/Group';
import { verifyToken } from '@/lib/auth';
import { headers } from 'next/headers';
import { calculateBalances, simplifyDebts } from '@/lib/settlement';
import User from '@/models/User';

export async function GET(req: Request, { params }: { params: Promise<{ groupId: string }> }) {
  try {
    const headersList = await headers();
    const authorization = headersList.get('authorization');

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const token = authorization.split(' ')[1];
    const decoded = verifyToken(token) as any;

    if (!decoded || !decoded.userId) {
      return NextResponse.json({ message: 'Invalid token' }, { status: 401 });
    }

    const { groupId } = await params;

    await connectDB();

    const group = await Group.findOne({ _id: groupId, 'members.userId': decoded.userId });
    if (!group) {
      return NextResponse.json({ message: 'Group not found' }, { status: 404 });
    }

    const expenses = await Expense.find({ groupId });

    const balances = calculateBalances(expenses);
    const plan = simplifyDebts(balances);

    // Populate user names in plan
    const userIds = new Set<string>();
    plan.forEach(t => {
        userIds.add(t.from);
        userIds.add(t.to);
    });

    const users = await User.find({ _id: { $in: Array.from(userIds) } }).select('name');
    const userMap: {[key: string]: string} = {};
    users.forEach(u => {
        userMap[u._id.toString()] = u.name;
    });

    const enrichedPlan = plan.map(t => ({
        from: t.from,
        fromName: userMap[t.from] || 'Unknown',
        to: t.to,
        toName: userMap[t.to] || 'Unknown',
        amount: t.amount
    }));

    return NextResponse.json({ plan: enrichedPlan }, { status: 200 });
  } catch (error) {
    console.error('Settlement plan error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
