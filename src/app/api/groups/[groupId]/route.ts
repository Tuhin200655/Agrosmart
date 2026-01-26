import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Group from '@/models/Group';
import { verifyToken } from '@/lib/auth';
import { headers } from 'next/headers';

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

    await connectDB();

    const { groupId } = await params;

    const group = await Group.findOne({ _id: groupId, 'members.userId': decoded.userId });

    if (!group) {
      return NextResponse.json({ message: 'Group not found' }, { status: 404 });
    }

    return NextResponse.json({ group }, { status: 200 });
  } catch (error) {
    console.error('Fetch group error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
