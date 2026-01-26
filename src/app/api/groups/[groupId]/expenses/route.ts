import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Expense from '@/models/Expense';
import Group from '@/models/Group';
import { verifyToken } from '@/lib/auth';
import { headers } from 'next/headers';

export async function POST(req: Request, { params }: { params: Promise<{ groupId: string }> }) {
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
    const { title, amount, paidBy, participants } = await req.json();

    if (!title || !amount || !paidBy || !participants || participants.length === 0) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    await connectDB();

    // Verify user is member of group
    const group = await Group.findOne({ _id: groupId, 'members.userId': decoded.userId });
    if (!group) {
      return NextResponse.json({ message: 'Group not found' }, { status: 404 });
    }

    const expense = await Expense.create({
      groupId,
      title,
      amount,
      paidBy,
      participants,
      createdBy: decoded.userId
    });

    return NextResponse.json({ expense }, { status: 201 });
  } catch (error) {
    console.error('Create expense error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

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

    const expenses = await Expense.find({ groupId }).populate('paidBy', 'name').sort({ date: -1 });

    return NextResponse.json({ expenses }, { status: 200 });
  } catch (error) {
    console.error('Fetch expenses error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
