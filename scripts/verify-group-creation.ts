import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import User from '../src/models/User';

async function run() {
  const mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();

  process.env.MONGODB_URI = uri;
  console.log("Connected to in-memory DB at", uri);

  // Connect manually first to ensure models are registered
  await mongoose.connect(uri);

  // Dynamic import to ensure env var is set before db.ts is evaluated
  const { POST } = await import('../src/app/api/groups/route');

  // Create a dummy user
  const user = await User.create({
    name: "Test User",
    email: "test@example.com",
    password: "hashedpassword"
  });
  console.log("Created dummy user:", user._id);

  // Test API
  const body = {
    name: "Test Group",
    description: "A group for testing",
    image: "https://example.com/group.jpg",
    currency: "EUR",
    userId: user._id.toString()
  };

  // Mock Request
  const req = new Request("http://localhost:3000/api/groups", {
    method: "POST",
    body: JSON.stringify(body),
    headers: {
      "Content-Type": "application/json"
    }
  });

  // Call the handler
  const response = await POST(req as any);

  console.log("Response status:", response.status);

  if (response.status === 201) {
    const data = await response.json();
    console.log("Created Group:", data);

    if (data.name === "Test Group" && data.createdBy === user._id.toString() && data.image === "https://example.com/group.jpg") {
        console.log("SUCCESS: Group created correctly.");
    } else {
        console.error("FAILURE: Group data mismatch.");
        process.exit(1);
    }

  } else {
    const error = await response.json();
    console.error("FAILURE: API returned error", error);
    process.exit(1);
  }

  await mongoose.disconnect();
  await mongoServer.stop();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
