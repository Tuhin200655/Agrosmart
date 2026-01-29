import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { POST as registerPost } from '../app/api/auth/register/route';
import { POST as loginPost } from '../app/api/auth/login/route';
import { POST as groupPost, GET as groupGet } from '../app/api/groups/route';
import { NextRequest } from 'next/server';

async function verify() {
    console.log('Starting verification...');
    const mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    process.env.MONGODB_URI = uri;
    process.env.JWT_SECRET = 'test_secret';

    // Clear mongoose cache to ensure clean connection
    if (global.mongoose) {
        global.mongoose.conn = null;
        global.mongoose.promise = null;
    }

    // DB Connect is handled inside the routes, but they use process.env.MONGODB_URI
    // which we just set.

    // 1. Register
    console.log('Testing Registration...');
    const registerReq = new Request('http://localhost/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        })
    });
    const registerRes = await registerPost(registerReq);
    const registerData = await registerRes.json();

    if (registerRes.status !== 201) {
        console.error('Registration failed:', registerData);
        process.exit(1);
    }
    console.log('Registration successful:', registerData.user.email);
    const token = registerData.token;

    // 2. Login
    console.log('Testing Login...');
    const loginReq = new Request('http://localhost/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
            email: 'test@example.com',
            password: 'password123'
        })
    });
    const loginRes = await loginPost(loginReq);
    const loginData = await loginRes.json();

    if (loginRes.status !== 200) {
        console.error('Login failed:', loginData);
        process.exit(1);
    }
    console.log('Login successful');

    // 3. Create Group
    console.log('Testing Group Creation...');
    const groupReq = new NextRequest('http://localhost/api/groups', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            name: 'Test Group',
            description: 'A test group'
        })
    });

    const groupRes = await groupPost(groupReq);
    const groupData = await groupRes.json();

    if (groupRes.status !== 201) {
        console.error('Group creation failed:', groupData);
        process.exit(1);
    }
    console.log('Group created:', groupData.group.name);

    // 4. List Groups
    console.log('Testing List Groups...');
    const listReq = new NextRequest('http://localhost/api/groups', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    const listRes = await groupGet(listReq);
    const listData = await listRes.json();

    if (listRes.status !== 200) {
        console.error('List groups failed:', listData);
        process.exit(1);
    }
    console.log('Groups listed:', listData.groups.length);
    if (listData.groups.length !== 1) {
        console.error('Expected 1 group, found', listData.groups.length);
        process.exit(1);
    }

    console.log('Verification Complete! All checks passed.');
    await mongoose.disconnect();
    await mongod.stop();
}

verify().catch((err) => {
    console.error(err);
    process.exit(1);
});
