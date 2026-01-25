import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Group from '@/models/Group';
import User from '@/models/User';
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

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getUser();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id: groupId } = await params;
    const { email, name } = await req.json();

    if (!email && !name) {
      return NextResponse.json({ error: 'Email or Name is required' }, { status: 400 });
    }

    await dbConnect();
    const group = await Group.findById(groupId);

    if (!group) return NextResponse.json({ error: 'Group not found' }, { status: 404 });

    // Check if requester is a member
    const isMember = group.members.some(m => m.userId && m.userId.toString() === userId.toString());
    if (!isMember) return NextResponse.json({ error: 'Access denied' }, { status: 403 });

    // Add Member Logic
    let newMember;

    if (email) {
        // Find user by email
        const userToAdd = await User.findOne({ email });
        if (!userToAdd) {
            return NextResponse.json({ error: 'User with this email not found' }, { status: 404 });
        }

        // Check if already in group
        const exists = group.members.some(m => m.userId && m.userId.toString() === userToAdd._id.toString());
        if (exists) {
            return NextResponse.json({ error: 'User already in group' }, { status: 400 });
        }

        newMember = {
            userId: userToAdd._id,
            role: 'member',
            joinedAt: new Date(),
            isSimplified: false
        };
    } else {
        newMember = {
            name: name,
            role: 'member',
            joinedAt: new Date(),
            isSimplified: true
        };
    }

    group.members.push(newMember);
    await group.save();

    return NextResponse.json({ message: 'Member added', member: newMember }, { status: 200 });

  } catch (error) {
    console.error('Add member error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
