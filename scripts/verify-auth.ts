import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

// Set env vars
process.env.JWT_SECRET = 'test-secret';
process.env.NODE_ENV = 'test';

import { POST as registerHandler } from '../src/app/api/auth/register/route';
import { POST as loginHandler } from '../src/app/api/auth/login/route';

async function main() {
  console.log('Starting verification...');

  // 1. Start In-Memory MongoDB
  const mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  console.log('MongoMemoryServer started at:', uri);

  process.env.MONGODB_URI = uri;

  // 2. Mock Request for Register
  const registerBody = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123'
  };

  const registerReq = new Request('http://localhost:3000/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(registerBody),
    headers: { 'Content-Type': 'application/json' }
  });

  console.log('Testing Registration...');
  const registerRes = await registerHandler(registerReq);
  const registerData = await registerRes.json();

  if (registerRes.status === 201 && registerData.token) {
    console.log('✅ Registration Successful');
  } else {
    console.error('❌ Registration Failed', registerRes.status, registerData);
    process.exit(1);
  }

  // 3. Mock Request for Login
  const loginBody = {
    email: 'test@example.com',
    password: 'password123'
  };

  const loginReq = new Request('http://localhost:3000/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(loginBody),
    headers: { 'Content-Type': 'application/json' }
  });

  console.log('Testing Login...');
  const loginRes = await loginHandler(loginReq);
  const loginData = await loginRes.json();

  if (loginRes.status === 200 && loginData.token) {
    console.log('✅ Login Successful');
  } else {
    console.error('❌ Login Failed', loginRes.status, loginData);
    process.exit(1);
  }

  // 4. Test Duplicate Registration
  console.log('Testing Duplicate Registration...');
  const dupReq = new Request('http://localhost:3000/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(registerBody),
    headers: { 'Content-Type': 'application/json' }
  });

  const dupRes = await registerHandler(dupReq);

  if (dupRes.status === 409) {
    console.log('✅ Duplicate Registration Correctly Rejected');
  } else {
    console.error('❌ Duplicate Registration Validation Failed', dupRes.status);
    process.exit(1);
  }

  await mongoose.disconnect();
  await mongoServer.stop();
  console.log('Verification Complete.');
  process.exit(0);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
