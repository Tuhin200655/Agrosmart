import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Group from '@/models/Group';
import User from '@/models/User';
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
    const { name, email } = await req.json();

    if (!name) {
       return NextResponse.json({ message: 'Name is required' }, { status: 400 });
    }

    await connectDB();

    const group = await Group.findOne({ _id: groupId, 'members.userId': decoded.userId });
    if (!group) {
      return NextResponse.json({ message: 'Group not found' }, { status: 404 });
    }

    let newMemberUserId;
    if (email) {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            newMemberUserId = existingUser._id;
        }
    }

    if (!newMemberUserId) {
        // Create simplified user
        const newUser = await User.create({
            name,
            email: email || `simplified_${Date.now()}_${Math.random().toString(36).substring(7)}@placeholder.com`,
            password: 'simplified_user_no_login',
        });
        newMemberUserId = newUser._id;
    }

    // Check if already in group
    const isMember = group.members.some((m: any) => m.userId.toString() === newMemberUserId.toString());
    if (isMember) {
        return NextResponse.json({ message: 'User already in group' }, { status: 400 });
    }

    group.members.push({
        userId: newMemberUserId,
        name: name,
        email: email,
        role: 'member',
        isSimplified: true
    });

    await group.save();

    return NextResponse.json({ group }, { status: 200 });

  } catch (error) {
    console.error('Add member error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
