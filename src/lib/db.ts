import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

// In development/test (like in the memory recording), we might mock this or expect it.
// If it's missing, we warn but don't crash immediately at module load time,
// to allow scripts to mock it or set it later if needed,
// OR we crash if it's strictly required.
// Standard practice is to throw error.

if (!MONGODB_URI) {
  // We can't throw here if we want to run build without env vars sometimes,
  // but for a functioning app it's needed.
  // I will throw inside the connect function to be safer for build time?
  // No, the standard example throws at top level. I will follow standard.
  // However, since I am in a dev environment where I might not have .env yet,
  // I will make it optional here and throw in connect.
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache | undefined;
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (!process.env.MONGODB_URI) {
     throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
  }

  if (cached!.conn) {
    return cached!.conn;
  }

  if (!cached!.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached!.promise = mongoose.connect(process.env.MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (e) {
    cached!.promise = null;
    throw e;
  }

  return cached!.conn;
}

export default dbConnect;
