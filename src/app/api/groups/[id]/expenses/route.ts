import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Expense from '@/models/Expense';
import Group from '@/models/Group';
import { verifyToken } from '@/lib/auth';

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

    const expenses = await Expense.find({ groupId })
        .populate('paidBy', 'name email')
        .populate('participants.userId', 'name email')
        .sort({ date: -1 });

    return NextResponse.json(expenses);
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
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

    const body = await req.json();

    const expense = await Expense.create({
        ...body,
        groupId,
        createdBy: decoded.userId
    });

    return NextResponse.json(expense, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
