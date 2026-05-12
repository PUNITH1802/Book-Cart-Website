import { Router, type IRouter } from "express";
import { eq, ilike, gte, lte, desc, asc, and, sql } from "drizzle-orm";
import { db, booksTable, categoriesTable } from "@workspace/db";
import {
  ListBooksQueryParams,
  CreateBookBody,
  GetBookParams,
  UpdateBookParams,
  UpdateBookBody,
  DeleteBookParams,
  GetBookReviewsParams,
} from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/books/featured", async (_req, res): Promise<void> => {
  const books = await db
    .select({
      id: booksTable.id,
      title: booksTable.title,
      author: booksTable.author,
      description: booksTable.description,
      price: booksTable.price,
      originalPrice: booksTable.originalPrice,
      coverImage: booksTable.coverImage,
      categoryId: booksTable.categoryId,
      categoryName: categoriesTable.name,
      stock: booksTable.stock,
      rating: booksTable.rating,
      ratingCount: booksTable.ratingCount,
      isbn: booksTable.isbn,
      publishedYear: booksTable.publishedYear,
      pages: booksTable.pages,
      language: booksTable.language,
      isFeatured: booksTable.isFeatured,
      isBestseller: booksTable.isBestseller,
      createdAt: booksTable.createdAt,
    })
    .from(booksTable)
    .leftJoin(categoriesTable, eq(booksTable.categoryId, categoriesTable.id))
    .where(eq(booksTable.isFeatured, true))
    .limit(8);
  res.json(books.map(b => ({ ...b, createdAt: b.createdAt.toISOString() })));
});

router.get("/books/trending", async (_req, res): Promise<void> => {
  const books = await db
    .select({
      id: booksTable.id,
      title: booksTable.title,
      author: booksTable.author,
      description: booksTable.description,
      price: booksTable.price,
      originalPrice: booksTable.originalPrice,
      coverImage: booksTable.coverImage,
      categoryId: booksTable.categoryId,
      categoryName: categoriesTable.name,
      stock: booksTable.stock,
      rating: booksTable.rating,
      ratingCount: booksTable.ratingCount,
      isbn: booksTable.isbn,
      publishedYear: booksTable.publishedYear,
      pages: booksTable.pages,
      language: booksTable.language,
      isFeatured: booksTable.isFeatured,
      isBestseller: booksTable.isBestseller,
      createdAt: booksTable.createdAt,
    })
    .from(booksTable)
    .leftJoin(categoriesTable, eq(booksTable.categoryId, categoriesTable.id))
    .orderBy(desc(booksTable.viewCount), desc(booksTable.ratingCount))
    .limit(8);
  res.json(books.map(b => ({ ...b, createdAt: b.createdAt.toISOString() })));
});

router.get("/books", async (req, res): Promise<void> => {
  const parsed = ListBooksQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { category, search, minPrice, maxPrice, sortBy, page = 1, limit: limitVal = 20 } = parsed.data;

  const conditions = [];
  if (category) conditions.push(ilike(categoriesTable.slug, `%${category}%`));
  if (search) conditions.push(
    sql`(${ilike(booksTable.title, `%${search}%`)} OR ${ilike(booksTable.author, `%${search}%`)})`
  );
  if (minPrice !== undefined) conditions.push(gte(booksTable.price, minPrice));
  if (maxPrice !== undefined) conditions.push(lte(booksTable.price, maxPrice));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  let orderCol;
  if (sortBy === "price_asc") orderCol = asc(booksTable.price);
  else if (sortBy === "price_desc") orderCol = desc(booksTable.price);
  else if (sortBy === "rating") orderCol = desc(booksTable.rating);
  else orderCol = desc(booksTable.createdAt);

  const offset = ((page as number) - 1) * (limitVal as number);

  const [books, totalResult] = await Promise.all([
    db
      .select({
        id: booksTable.id,
        title: booksTable.title,
        author: booksTable.author,
        description: booksTable.description,
        price: booksTable.price,
        originalPrice: booksTable.originalPrice,
        coverImage: booksTable.coverImage,
        categoryId: booksTable.categoryId,
        categoryName: categoriesTable.name,
        stock: booksTable.stock,
        rating: booksTable.rating,
        ratingCount: booksTable.ratingCount,
        isbn: booksTable.isbn,
        publishedYear: booksTable.publishedYear,
        pages: booksTable.pages,
        language: booksTable.language,
        isFeatured: booksTable.isFeatured,
        isBestseller: booksTable.isBestseller,
        createdAt: booksTable.createdAt,
      })
      .from(booksTable)
      .leftJoin(categoriesTable, eq(booksTable.categoryId, categoriesTable.id))
      .where(whereClause)
      .orderBy(orderCol)
      .limit(limitVal as number)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(booksTable)
      .leftJoin(categoriesTable, eq(booksTable.categoryId, categoriesTable.id))
      .where(whereClause),
  ]);

  res.json({
    books: books.map(b => ({ ...b, createdAt: b.createdAt.toISOString() })),
    total: totalResult[0]?.count ?? 0,
    page: page as number,
    limit: limitVal as number,
  });
});

router.get("/books/:id", async (req, res): Promise<void> => {
  const params = GetBookParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [book] = await db
    .select({
      id: booksTable.id,
      title: booksTable.title,
      author: booksTable.author,
      description: booksTable.description,
      price: booksTable.price,
      originalPrice: booksTable.originalPrice,
      coverImage: booksTable.coverImage,
      categoryId: booksTable.categoryId,
      categoryName: categoriesTable.name,
      stock: booksTable.stock,
      rating: booksTable.rating,
      ratingCount: booksTable.ratingCount,
      isbn: booksTable.isbn,
      publishedYear: booksTable.publishedYear,
      pages: booksTable.pages,
      language: booksTable.language,
      isFeatured: booksTable.isFeatured,
      isBestseller: booksTable.isBestseller,
      createdAt: booksTable.createdAt,
    })
    .from(booksTable)
    .leftJoin(categoriesTable, eq(booksTable.categoryId, categoriesTable.id))
    .where(eq(booksTable.id, params.data.id));

  if (!book) {
    res.status(404).json({ error: "Book not found" });
    return;
  }

  // increment view count
  await db.update(booksTable).set({ viewCount: sql`${booksTable.viewCount} + 1` }).where(eq(booksTable.id, params.data.id));

  res.json({ ...book, createdAt: book.createdAt.toISOString() });
});

router.post("/books", async (req, res): Promise<void> => {
  const parsed = CreateBookBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [book] = await db.insert(booksTable).values(parsed.data).returning();
  res.status(201).json({ ...book, createdAt: book.createdAt.toISOString(), categoryName: null });
});

router.patch("/books/:id", async (req, res): Promise<void> => {
  const params = UpdateBookParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateBookBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [book] = await db.update(booksTable).set(parsed.data).where(eq(booksTable.id, params.data.id)).returning();
  if (!book) {
    res.status(404).json({ error: "Book not found" });
    return;
  }
  res.json({ ...book, createdAt: book.createdAt.toISOString(), categoryName: null });
});

router.delete("/books/:id", async (req, res): Promise<void> => {
  const params = DeleteBookParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [book] = await db.delete(booksTable).where(eq(booksTable.id, params.data.id)).returning();
  if (!book) {
    res.status(404).json({ error: "Book not found" });
    return;
  }
  res.sendStatus(204);
});

router.get("/books/:id/reviews", async (req, res): Promise<void> => {
  const params = GetBookReviewsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { reviewsTable, usersTable } = await import("@workspace/db");
  const reviews = await db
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
    .where(eq(reviewsTable.bookId, params.data.id))
    .orderBy(desc(reviewsTable.createdAt));
  res.json(reviews.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })));
});

export default router;
