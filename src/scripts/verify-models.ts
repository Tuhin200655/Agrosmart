import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import connectDB from '../lib/db';
import User from '../models/User';
import Group from '../models/Group';
import Expense from '../models/Expense';
import Settlement from '../models/Settlement';
import Notification from '../models/Notification';

async function verify() {
  let mongoServer: MongoMemoryServer;

  try {
    console.log('Starting MongoDB Memory Server...');
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();

    process.env.MONGODB_URI = uri;
    console.log(`MongoDB URI: ${uri}`);

    console.log('Connecting to database...');
    await connectDB();
    console.log('Connected.');

    // 1. Create User
    console.log('Creating User...');
    const user = new User({
      email: 'test@example.com',
      password: 'hashedpassword123',
      name: 'Test User',
    });
    await user.save();
    console.log('User created:', user._id);

    // 2. Create Group
    console.log('Creating Group...');
    const group = new Group({
      name: 'Test Trip',
      createdBy: user._id,
      members: [{ userId: user._id, role: 'admin' }],
    });
    await group.save();
    console.log('Group created:', group._id);

    // 3. Create Expense
    console.log('Creating Expense...');
    const expense = new Expense({
      groupId: group._id,
      title: 'Dinner',
      amount: 100,
      paidBy: user._id,
      participants: [{ userId: user._id, share: 100, shareType: 'equal' }],
      createdBy: user._id,
    });
    await expense.save();
    console.log('Expense created:', expense._id);

    // 4. Create Settlement (Self settlement for test? Or just dummy)
    console.log('Creating Settlement...');
    const settlement = new Settlement({
        groupId: group._id,
        from: user._id,
        to: user._id, // Just for schema validation
        amount: 50
    });
    await settlement.save();
    console.log('Settlement created:', settlement._id);

    // 5. Create Notification
    console.log('Creating Notification...');
    const notification = new Notification({
        userId: user._id,
        type: 'expense_added',
        title: 'New Expense',
        message: 'You added an expense',
        relatedExpense: expense._id
    });
    await notification.save();
    console.log('Notification created:', notification._id);

    console.log('Verification Successful! All models work.');

  } catch (error) {
    console.error('Verification Failed:', error);
    process.exit(1);
  } finally {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
    if (mongoServer!) {
        await mongoServer.stop();
    }
  }
}

verify();
