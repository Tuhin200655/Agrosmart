import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Group from '@/models/Group';
import { getUserIdFromRequest } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const groups = await Group.find({ 'members.userId': userId }).populate('members.userId', 'name email profilePicture');
    return NextResponse.json({ groups }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, description, currency } = await req.json();

    const group = await Group.create({
      name,
      description,
      currency: currency || 'USD',
      createdBy: userId,
      members: [{ userId, role: 'admin', joinedAt: new Date(), isSimplified: false }],
      inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
    });

    return NextResponse.json({ group }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
