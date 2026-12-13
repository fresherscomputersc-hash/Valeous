import { and, desc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from '@/lib/errors';
import { getDb } from '@/server/db';
import { reviews, savedItems, users } from '@/server/db/schema';

export const engagementItemSchema = z.object({
  itemType: z.enum(['service', 'event', 'product']),
  itemId: z.string().uuid(),
});

const upsertReviewSchema = engagementItemSchema.extend({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional().nullable(),
});

export async function listItemReviews(itemType: string, itemId: string) {
  const parsed = engagementItemSchema.safeParse({ itemType, itemId });
  if (!parsed.success) {
    throw new AppError('VALIDATION_ERROR', 'Invalid itemType or itemId.', 400);
  }

  const db = getDb();
  const rows = await db
    .select({
      id: reviews.id,
      itemType: reviews.itemType,
      itemId: reviews.itemId,
      userId: reviews.userId,
      authorName: users.displayName,
      rating: reviews.rating,
      comment: reviews.comment,
      createdAt: reviews.createdAt,
      updatedAt: reviews.updatedAt,
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .where(
      and(
        eq(reviews.itemType, parsed.data.itemType),
        eq(reviews.itemId, parsed.data.itemId)
      )
    )
    .orderBy(desc(reviews.createdAt))
    .limit(50);

  const [summary] = await db
    .select({
      avgRating: sql<number>`coalesce(round(avg(${reviews.rating})::numeric, 1)::float8, 0)`,
      reviewCount: sql<number>`count(*)::int`,
    })
    .from(reviews)
    .where(
      and(
        eq(reviews.itemType, parsed.data.itemType),
        eq(reviews.itemId, parsed.data.itemId)
      )
    );

  return {
    reviews: rows,
    avgRating: Number(summary?.avgRating ?? 0),
    reviewCount: Number(summary?.reviewCount ?? 0),
  };
}

export async function upsertReview(userId: string, rawInput: unknown) {
  const parsed = upsertReviewSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError(
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message || 'Invalid review input.',
      400
    );
  }

  const d = parsed.data;
  const db = getDb();
  const [review] = await db
    .insert(reviews)
    .values({
      itemType: d.itemType,
      itemId: d.itemId,
      userId,
      rating: d.rating,
      comment: d.comment ?? null,
    })
    .onConflictDoUpdate({
      target: [reviews.userId, reviews.itemType, reviews.itemId],
      set: {
        rating: d.rating,
        comment: d.comment ?? null,
        updatedAt: new Date().toISOString(),
      },
    })
    .returning();

  return review!;
}

export async function listSavedItems(userId: string) {
  const db = getDb();
  return db
    .select()
    .from(savedItems)
    .where(eq(savedItems.userId, userId))
    .orderBy(desc(savedItems.createdAt));
}

export async function saveItem(userId: string, rawInput: unknown) {
  const parsed = engagementItemSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError('VALIDATION_ERROR', 'Invalid itemType or itemId.', 400);
  }

  const d = parsed.data;
  const db = getDb();
  const [saved] = await db
    .insert(savedItems)
    .values({
      userId,
      itemType: d.itemType,
      itemId: d.itemId,
    })
    .onConflictDoNothing({
      target: [savedItems.userId, savedItems.itemType, savedItems.itemId],
    })
    .returning();

  if (saved) return saved;

  const [existing] = await db
    .select()
    .from(savedItems)
    .where(
      and(
        eq(savedItems.userId, userId),
        eq(savedItems.itemType, d.itemType),
        eq(savedItems.itemId, d.itemId)
      )
    )
    .limit(1);

  return existing!;
}

export async function unsaveItem(userId: string, rawInput: unknown) {
  const parsed = engagementItemSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError('VALIDATION_ERROR', 'Invalid itemType or itemId.', 400);
  }

  const d = parsed.data;
  const db = getDb();
  const [deleted] = await db
    .delete(savedItems)
    .where(
      and(
        eq(savedItems.userId, userId),
        eq(savedItems.itemType, d.itemType),
        eq(savedItems.itemId, d.itemId)
      )
    )
    .returning();

  return { removed: Boolean(deleted) };
}
