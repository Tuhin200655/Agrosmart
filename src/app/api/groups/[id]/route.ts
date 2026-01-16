import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Group from '@/models/Group';
import { verifyToken } from '@/lib/auth';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = await params;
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

    const group = await Group.findById(id).populate('members.userId', 'name email');
    if (!group) {
        return NextResponse.json({ message: 'Group not found' }, { status: 404 });
    }

    // Check if user is member
    const isMember = group.members.some((m: any) => m.userId._id.toString() === decoded.userId);
    if (!isMember) {
        return NextResponse.json({ message: 'Access denied' }, { status: 403 });
    }

    return NextResponse.json(group);
  } catch (error: any) {
    return NextResponse.json(
      { message: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
