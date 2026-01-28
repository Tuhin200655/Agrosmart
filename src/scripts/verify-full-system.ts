import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'child_process';

async function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  console.log('Starting Full System Verification...');

  // 1. Start MongoDB
  const mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  console.log('MongoDB started at:', uri);

  // 2. Start Next.js Dev Server
  const env = { ...process.env, MONGODB_URI: uri };
  // Note: 'dev' script in package.json is "next dev --turbopack -p 9002"
  const nextDev = spawn('npm', ['run', 'dev'], {
    env,
    stdio: 'pipe',
    shell: true
  });

  let serverReady = false;

  nextDev.stdout?.on('data', (data) => {
    const output = data.toString();
    // console.log('[Next.js]', output);
    if (output.includes('Ready in') || output.includes('started server on') || output.includes('localhost:9002')) {
      serverReady = true;
    }
  });

  nextDev.stderr?.on('data', (data) => {
    // console.error('[Next.js Error]', data.toString());
  });

  console.log('Waiting for Next.js to be ready...');

  // Wait up to 60s
  for (let i = 0; i < 60; i++) {
    try {
        const res = await fetch('http://localhost:9002');
        if (res.status !== undefined) {
            serverReady = true;
            break;
        }
    } catch (e) {}
    await delay(1000);
  }

  if (!serverReady) {
    console.error('Timeout waiting for server');
    nextDev.kill();
    await mongoServer.stop();
    process.exit(1);
  }

  console.log('Server is ready. Running API tests...');

  try {
    const baseUrl = 'http://localhost:9002/api';

    // Test Register
    console.log('Testing Register...');
    const registerRes = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: 'System Test User',
            email: 'system@test.com',
            password: 'password123'
        })
    });

    if (!registerRes.ok) {
        const txt = await registerRes.text();
        throw new Error(`Register failed: ${registerRes.status} ${txt}`);
    }

    const registerData = await registerRes.json() as any;
    console.log('Register success:', registerData.user.email);
    const token = registerData.token;

    // Test Login
    console.log('Testing Login...');
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: 'system@test.com',
            password: 'password123'
        })
    });

    if (!loginRes.ok) {
         const txt = await loginRes.text();
         throw new Error(`Login failed: ${loginRes.status} ${txt}`);
    }
    const loginData = await loginRes.json() as any;
    console.log('Login success. Token received.');

    // Test Me
    console.log('Testing Me endpoint...');
    const meRes = await fetch(`${baseUrl}/users/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!meRes.ok) {
         const txt = await meRes.text();
         throw new Error(`Me failed: ${meRes.status} ${txt}`);
    }

    const meData = await meRes.json() as any;
    if (meData.user.email !== 'system@test.com') {
        throw new Error('Me endpoint returned wrong user');
    }
    console.log('Me endpoint success:', meData.user);

    console.log('FULL SYSTEM VERIFICATION PASSED ✅');

  } catch (error) {
    console.error('Verification failed:', error);
    process.exitCode = 1;
  } finally {
    console.log('Stopping server...');
    nextDev.kill();
    await mongoServer.stop();
    process.exit();
  }
}

run();
