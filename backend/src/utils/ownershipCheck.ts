import { Model, Types, Document } from 'mongoose';

export class NotFoundError extends Error {
  constructor(message = 'Resource not found') {
    super(message);
    this.name = 'NotFoundError';
  }
}

export async function assertOwnership(
  model: Model<Document>,
  resourceId: string,
  userId: string,
  options?: { includeDeleted?: boolean }
): Promise<Document> {
  const query: Record<string, unknown> = {
    _id: new Types.ObjectId(resourceId),
    userId: new Types.ObjectId(userId),
  };

  if (!options?.includeDeleted) {
    query.isDeleted = { $ne: true };
  }

  const doc = await model.findOne(query).exec();

  if (!doc) {
    throw new NotFoundError();
  }

  return doc;
}

export async function assertOwnershipOrFail(
  model: Model<Document>,
  resourceId: string,
  userId: string,
  options?: { includeDeleted?: boolean; errorMessage?: string }
): Promise<Document> {
  try {
    return await assertOwnership(model, resourceId, userId, options);
  } catch (error) {
    if (error instanceof NotFoundError) {
      throw error;
    }
    throw new NotFoundError(options?.errorMessage);
  }
}

export function buildOwnershipQuery(userId: string, includeDeleted = false): Record<string, unknown> {
  const query: Record<string, unknown> = {
    userId: new Types.ObjectId(userId),
  };

  if (!includeDeleted) {
    query.isDeleted = { $ne: true };
  }

  return query;
}