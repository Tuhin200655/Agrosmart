import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'child_process';
import path from 'path';

async function start() {
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();

  console.log(`MongoMemoryServer started at ${uri}`);

  process.env.MONGODB_URI = uri;
  process.env.JWT_SECRET = 'dev-secret-key';

  const nextDev = spawn('npm', ['run', 'dev'], {
    stdio: 'inherit',
    env: { ...process.env },
    shell: true
  });

  nextDev.on('close', async (code) => {
    console.log(`Next.js process exited with code ${code}`);
    await mongod.stop();
  });

  process.on('SIGINT', async () => {
    nextDev.kill();
    await mongod.stop();
    process.exit();
  });
}

start();
