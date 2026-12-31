import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI (recommended: local MongoDB or MongoDB Atlas).
 * Set USE_IN_MEMORY_DB=true in server/.env if you want mongodb-memory-server to
 * download and run an ephemeral MongoDB instance automatically.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();

  if (uri) {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');
    return;
  }

  if (process.env.USE_IN_MEMORY_DB === 'true') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    await mongoose.connect(memoryServer.getUri());
    console.log('Connected to in-memory MongoDB');
    return;
  }

  const fallbackUri = 'mongodb://127.0.0.1:27017/campusconnect';
  try {
    await mongoose.connect(fallbackUri, { serverSelectionTimeoutMS: 3000 });
    console.log('Connected to local MongoDB at 127.0.0.1:27017');
  } catch (err) {
    console.error(
      '\nCould not connect to MongoDB at 127.0.0.1:27017.\n' +
        'Set MONGODB_URI in server/.env (for example, a MongoDB Atlas connection string) or set USE_IN_MEMORY_DB=true.\n'
    );
    throw err;
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
