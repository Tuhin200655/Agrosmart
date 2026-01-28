import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'child_process';

async function run() {
  console.log('Starting MongoMemoryServer...');
  const mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  console.log('MONGODB_URI:', uri);

  console.log('Starting Next.js Dev Server...');
  const env = { ...process.env, MONGODB_URI: uri, PORT: '9002' };
  const nextDev = spawn('npm', ['run', 'dev'], {
    env,
    stdio: 'inherit',
    shell: true
  });

  // Handle cleanup on exit
  const cleanup = async () => {
      console.log('Stopping...');
      nextDev.kill();
      await mongoServer.stop();
      process.exit();
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
}

run();
