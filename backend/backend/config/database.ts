import mongoose from 'mongoose';

const MAX_RETRIES = 5;
const RETRY_INTERVAL_MS = 5000;

let retryCount = 0;

const connectOptions: mongoose.ConnectOptions = {
  serverSelectionTimeoutMS: 10_000,
  socketTimeoutMS: 45_000,
  maxPoolSize: 10,
  minPoolSize: 2,
};

function handleConnectionEvents(): void {
  mongoose.connection.on('connected', () => {
    console.log('✅ MongoDB connected successfully');
    retryCount = 0;
  });

  mongoose.connection.on('error', (err: Error) => {
    console.error('❌ MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('⚠️  MongoDB disconnected');
    scheduleReconnect();
  });

  mongoose.connection.on('reconnected', () => {
    console.log('🔄 MongoDB reconnected');
  });

  process.on('SIGINT', gracefulShutdown('SIGINT'));
  process.on('SIGTERM', gracefulShutdown('SIGTERM'));
}

function gracefulShutdown(signal: string) {
  return async () => {
    console.log(`\n🛑 ${signal} received — closing MongoDB connection...`);
    await mongoose.connection.close();
    console.log('MongoDB connection closed. Exiting.');
    process.exit(0);
  };
}

function scheduleReconnect(): void {
  if (retryCount >= MAX_RETRIES) {
    console.error(`💀 MongoDB failed to reconnect after ${MAX_RETRIES} attempts. Giving up.`);
    return;
  }
  retryCount++;
  console.log(`🔁 Retrying MongoDB connection (attempt ${retryCount}/${MAX_RETRIES}) in ${RETRY_INTERVAL_MS / 1000}s...`);
  setTimeout(() => {
    const uri = process.env['MONGODB_URI'];
    if (uri) mongoose.connect(uri, connectOptions).catch(console.error);
  }, RETRY_INTERVAL_MS);
}

let _isMongoConnected = false;

export async function connectDatabase(): Promise<void> {
  const uri = process.env['MONGODB_URI'];

  if (!uri) {
    console.warn('⚠️  MONGODB_URI not set — running in demo mode (no database)');
    _isMongoConnected = false;
    return;
  }

  handleConnectionEvents();

  console.log('🔌 Connecting to MongoDB...');
  try {
    await mongoose.connect(uri, connectOptions);
    _isMongoConnected = true;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`⚠️  MongoDB connection failed: ${message}`);
    console.warn('⚠️  Running in demo mode (in-memory storage)');
    _isMongoConnected = false;
  }
}

export function isDatabaseConnected(): boolean {
  return _isMongoConnected && mongoose.connection.readyState === 1;
}

export function getDatabaseStatus(): {
  state: string;
  readyState: number;
} {
  if (!_isMongoConnected) {
    return { state: 'demo', readyState: 99 };
  }
  const stateMap: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
    99: 'uninitialized',
  };

  const readyState = mongoose.connection.readyState;
  return {
    state: stateMap[readyState] ?? 'unknown',
    readyState,
  };
}
