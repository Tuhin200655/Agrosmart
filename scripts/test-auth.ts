
const BASE_URL = 'http://localhost:3000';

async function testAuth() {
  console.log('Testing Authentication Flow...');

  // 1. Register
  const uniqueEmail = `test${Date.now()}@example.com`;
  console.log(`\nRegistering user with email: ${uniqueEmail}`);

  const registerRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: uniqueEmail,
      password: 'password123',
      name: 'Test User'
    })
  });

  const registerData = await registerRes.json();
  console.log('Register Response Status:', registerRes.status);
  console.log('Register Response:', registerData);

  if (registerRes.status !== 201) {
    console.error('Registration failed');
    process.exit(1);
  }

  // 2. Login
  console.log('\nLogging in...');
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: uniqueEmail,
      password: 'password123'
    })
  });

  const loginData = await loginRes.json();
  console.log('Login Response Status:', loginRes.status);
  console.log('Login Response:', loginData);

  if (loginRes.status !== 200 || !loginData.token) {
    console.error('Login failed');
    process.exit(1);
  }

  const token = loginData.token;

  // 3. Get Me
  console.log('\nFetching current user profile...');
  const meRes = await fetch(`${BASE_URL}/api/users/me`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const meData = await meRes.json();
  console.log('Get Me Response Status:', meRes.status);
  console.log('Get Me Response:', meData);

  if (meRes.status !== 200 || meData.user.email !== uniqueEmail) {
    console.error('Fetch user failed');
    process.exit(1);
  }

  console.log('\nAuth flow verified successfully!');
}

testAuth().catch(console.error);
