import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'child_process';

async function start() {
    try {
        const mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();
        console.log(`MongoMemoryServer started at ${uri}`);

        process.env.MONGODB_URI = uri;
        process.env.JWT_SECRET = 'dev_secret';

        const next = spawn('npx', ['next', 'dev', '--turbopack', '-p', '9002'], {
            stdio: 'inherit',
            env: { ...process.env }
        });

        next.on('close', async (code) => {
            console.log(`Next.js process exited with code ${code}`);
            await mongod.stop();
        });

        // Handle termination
        process.on('SIGINT', async () => {
            next.kill();
            await mongod.stop();
            process.exit();
        });
    } catch (error) {
        console.error('Failed to start:', error);
    }
}

start();
