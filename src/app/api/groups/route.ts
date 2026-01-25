import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Group from '@/models/Group';
import User from '@/models/User';
import { JwtPayload } from 'jsonwebtoken';

// Helper to get user from token
async function getUser() {
  const headersList = await headers();
  const authHeader = headersList.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token) as JwtPayload | null;
  if (!decoded || !decoded.userId) return null;
  return decoded.userId;
}

export async function GET(req: Request) {
  try {
    const userId = await getUser();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    // Find groups where user is a member
    const groups = await Group.find({ 'members.userId': userId }).sort({ updatedAt: -1 });

    return NextResponse.json({ groups }, { status: 200 });
  } catch (error) {
    console.error('List groups error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getUser();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await dbConnect();
    const { name, description, currency } = await req.json();

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const user = await User.findById(userId);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const newGroup = await Group.create({
      name,
      description,
      currency: currency || 'USD',
      createdBy: userId,
      members: [{
        userId: userId,
        role: 'admin',
        joinedAt: new Date(),
        isSimplified: false
      }]
    });

    return NextResponse.json({ group: newGroup }, { status: 201 });
  } catch (error) {
    console.error('Create group error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
