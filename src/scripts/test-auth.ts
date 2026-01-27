
async function testAuth() {
  const baseUrl = 'http://localhost:9002/api/auth';
  const timestamp = Date.now();
  const testUser = {
    name: 'Test User',
    email: `test${timestamp}@example.com`,
    password: 'password123'
  };

  console.log(`Using base URL: ${baseUrl}`);

  try {
    // 1. Test Registration
    console.log('\n--- Testing Registration ---');
    const registerRes = await fetch(`${baseUrl}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser),
    });

    if (!registerRes.ok) {
      const errorText = await registerRes.text();
      throw new Error(`Registration failed: ${registerRes.status} ${errorText}`);
    }

    const registerData = await registerRes.json();
    console.log('✅ Registration successful:', registerData.message);
    if (!registerData.token) throw new Error('❌ No token returned on register');
    if (registerData.user.password) throw new Error('❌ Password leaked in register response');

    // 2. Test Login
    console.log('\n--- Testing Login ---');
    const loginRes = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUser.email,
        password: testUser.password
      }),
    });

    if (!loginRes.ok) {
      const errorText = await loginRes.text();
      throw new Error(`Login failed: ${loginRes.status} ${errorText}`);
    }

    const loginData = await loginRes.json();
    console.log('✅ Login successful:', loginData.message);
    if (!loginData.token) throw new Error('❌ No token returned on login');
    if (loginData.user.password) throw new Error('❌ Password leaked in login response');

    console.log('\n🎉 All auth tests passed!');

  } catch (error) {
    console.error('\n❌ Test failed:', error);
    process.exit(1);
  }
}

testAuth();
