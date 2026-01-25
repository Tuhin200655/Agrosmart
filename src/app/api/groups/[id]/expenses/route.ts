import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Expense from '@/models/Expense';
import Group from '@/models/Group';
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

    // Check access
    const group = await Group.findById(groupId);
    if (!group) return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    const isMember = group.members.some(m => m.userId && m.userId.toString() === userId.toString());
    if (!isMember) return NextResponse.json({ error: 'Access denied' }, { status: 403 });

    const expenses = await Expense.find({ groupId })
      .populate('paidBy', 'name email')
      .populate('participants.userId', 'name email')
      .sort({ date: -1 });

    return NextResponse.json({ expenses }, { status: 200 });
  } catch (error) {
    console.error('List expenses error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getUser();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id: groupId } = await params;
    const body = await req.json();
    const { title, amount, paidBy, participants, date, category } = body;

    if (!title || !amount || !paidBy || !participants || participants.length === 0) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await dbConnect();

    // Check access
    const group = await Group.findById(groupId);
    if (!group) return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    const isMember = group.members.some(m => m.userId && m.userId.toString() === userId.toString());
    if (!isMember) return NextResponse.json({ error: 'Access denied' }, { status: 403 });

    const newExpense = await Expense.create({
      groupId,
      title,
      amount,
      paidBy,
      participants,
      date: date || new Date(),
      category: category || 'Other',
      createdBy: userId,
    });

    return NextResponse.json({ expense: newExpense }, { status: 201 });
  } catch (error) {
    console.error('Create expense error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
