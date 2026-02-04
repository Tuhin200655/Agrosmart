import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { POST as registerHandler } from '@/app/api/auth/register/route';
import { POST as loginHandler } from '@/app/api/auth/login/route';
import { GET as meHandler } from '@/app/api/users/me/route';

// Mock Request object
class MockRequest {
  body: any;
  headers: Headers;

  constructor(body: any, headersInit?: Record<string, string>) {
    this.body = body;
    this.headers = new Headers(headersInit);
  }
  async json() {
    return this.body;
  }
}

async function run() {
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();

  process.env.MONGODB_URI = uri;
  process.env.JWT_SECRET = 'test-secret';

  console.log('Connecting to in-memory DB at:', uri);

  // Test Registration
  console.log('\n--- Testing Registration ---');
  const registerReq = new MockRequest({
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123'
  });

  const registerRes = await registerHandler(registerReq as unknown as Request);
  const registerData = await registerRes.json();
  console.log('Register Response Status:', registerRes.status);
  console.log('Register Response Data:', registerData);

  if (registerRes.status !== 201) {
    console.error('Registration failed!');
    await mongoose.disconnect();
    await mongod.stop();
    process.exit(1);
  }

  // Test Login
  console.log('\n--- Testing Login ---');
  const loginReq = new MockRequest({
    email: 'test@example.com',
    password: 'password123'
  });

  const loginRes = await loginHandler(loginReq as unknown as Request);
  const loginData = await loginRes.json();
  console.log('Login Response Status:', loginRes.status);
  console.log('Login Response Data:', loginData);

  if (loginRes.status !== 200 || !loginData.token) {
    console.error('Login failed!');
    await mongoose.disconnect();
    await mongod.stop();
    process.exit(1);
  }

  const token = loginData.token;

  // Test Get Me
  console.log('\n--- Testing Get Me ---');
  const meReq = new MockRequest({}, {
      'authorization': `Bearer ${token}`
  });

  const meRes = await meHandler(meReq as unknown as Request);
  const meData = await meRes.json();
  console.log('Me Response Status:', meRes.status);
  console.log('Me Response Data:', meData);

  if (meRes.status !== 200 || meData.email !== 'test@example.com') {
      console.error('Get Me failed!');
      await mongoose.disconnect();
      await mongod.stop();
      process.exit(1);
  }

  console.log('\nSUCCESS: Auth flows verified!');

  await mongoose.disconnect();
  await mongod.stop();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
