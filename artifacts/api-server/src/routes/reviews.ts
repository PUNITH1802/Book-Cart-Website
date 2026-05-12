import { Router, type IRouter } from "express";
import { eq, avg, count } from "drizzle-orm";
import { db, reviewsTable, booksTable, usersTable } from "@workspace/db";
import { CreateReviewBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/reviews", async (req, res): Promise<void> => {
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { bookId, userId, rating, comment } = parsed.data;
  const effectiveUserId = userId ?? 1;

  const [review] = await db
    .insert(reviewsTable)
    .values({ bookId, userId: effectiveUserId, rating, comment })
    .returning();

  // Update book's average rating
  const [stats] = await db
    .select({
      avgRating: avg(reviewsTable.rating),
      cnt: count(reviewsTable.id),
    })
    .from(reviewsTable)
    .where(eq(reviewsTable.bookId, bookId));

  await db.update(booksTable).set({
    rating: parseFloat(stats.avgRating ?? "0"),
    ratingCount: stats.cnt,
  }).where(eq(booksTable.id, bookId));

  // Fetch with user info
  const [full] = await db
    .select({
      id: reviewsTable.id,
      bookId: reviewsTable.bookId,
      userId: reviewsTable.userId,
      userName: usersTable.name,
      userAvatar: usersTable.avatar,
      rating: reviewsTable.rating,
      comment: reviewsTable.comment,
      createdAt: reviewsTable.createdAt,
    })
    .from(reviewsTable)
    .leftJoin(usersTable, eq(reviewsTable.userId, usersTable.id))
    .where(eq(reviewsTable.id, review.id));

  res.status(201).json({ ...full, createdAt: full!.createdAt.toISOString() });
});

export default router;
