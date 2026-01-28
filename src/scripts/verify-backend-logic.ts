import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import User from '../models/User';
import { hashPassword, verifyPassword, generateToken, verifyToken } from '../lib/auth';

async function runVerification() {
  console.log('Starting Backend Verification...');

  // 1. Start MongoDB Memory Server
  const mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();

  await mongoose.connect(uri);
  console.log('Connected to in-memory MongoDB');

  try {
    // 2. Test User Creation & Hashing
    const email = 'test@example.com';
    const password = 'password123';
    const name = 'Test User';

    console.log(`Creating user: ${email}`);
    const hashedPassword = await hashPassword(password);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    console.log('User created with ID:', user._id);

    // 3. Test Finding User
    const foundUser = await User.findOne({ email });
    if (!foundUser) throw new Error('User not found in DB');
    console.log('User found in DB');

    // 4. Test Password Verification
    const isMatch = await verifyPassword(password, foundUser.password!);
    if (!isMatch) throw new Error('Password verification failed');
    console.log('Password verification passed');

    const isNotMatch = await verifyPassword('wrongpassword', foundUser.password!);
    if (isNotMatch) throw new Error('Wrong password verification failed (it matched unexpectedly)');
    console.log('Wrong password check passed');

    // 5. Test JWT
    const token = generateToken({ userId: user._id, email: user.email });
    console.log('Token generated:', token);

    const decoded = verifyToken(token);
    if (!decoded || decoded.email !== email) throw new Error('Token verification failed');
    console.log('Token verification passed. Decoded:', decoded);

    console.log('ALL BACKEND LOGIC VERIFICATION PASSED ✅');

  } catch (error) {
    console.error('VERIFICATION FAILED ❌', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    await mongoServer.stop();
  }
}

runVerification();
