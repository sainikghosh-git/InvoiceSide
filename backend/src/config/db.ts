import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';
import { hasOverbroadDatabaseRole, UnsafeDatabaseRoleError } from './databaseRole.js';

mongoose.set('bufferCommands', false);
mongoose.set('autoCreate', false);
mongoose.set('autoIndex', false);
mongoose.connection.on('error', () => logger.error('MongoDB connection error'));

export async function connectDB(): Promise<void> {
  await mongoose.connect(env.MONGODB_URI, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });
  const hello = await mongoose.connection.db!.admin().command({ hello: 1 });
  if (!hello.setName && hello.msg !== 'isdbgrid') {
    await mongoose.disconnect();
    throw new Error('A MongoDB replica set or sharded cluster is required');
  }
  if (env.NODE_ENV === 'production') {
    const db = mongoose.connection.db!;
    const status = await db.admin().command({ connectionStatus: 1 });
    const roles = status.authInfo?.authenticatedUserRoles;
    if (!Array.isArray(roles) || !roles.length || hasOverbroadDatabaseRole(roles, db.databaseName)) {
      await mongoose.disconnect();
      throw new UnsafeDatabaseRoleError();
    }
  }
  await Promise.all(Object.values(mongoose.models).map(async model => {
    await model.createCollection();
    await model.createIndexes();
  }));
  logger.info('MongoDB ready');
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
}

export async function databaseReady(): Promise<boolean> {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) return false;
  try {
    await mongoose.connection.db.command({ ping: 1 }, { timeoutMS: 1000 });
    return true;
  } catch {
    return false;
  }
}
