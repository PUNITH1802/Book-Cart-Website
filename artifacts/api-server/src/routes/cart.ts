import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, cartItemsTable, booksTable, categoriesTable } from "@workspace/db";
import { AddToCartBody, UpdateCartItemBody, UpdateCartItemParams, RemoveCartItemParams } from "@workspace/api-zod";
import { verifyToken } from "./auth";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

function getUserId(req: any): number {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    const data = verifyToken(auth.slice(7));
    if (data) return data.userId;
  }
  return 1; // guest user
}

async function getCartWithBooks(userId: number) {
  const items = await db
    .select({
      id: cartItemsTable.id,
      bookId: cartItemsTable.bookId,
      quantity: cartItemsTable.quantity,
      bookTitle: booksTable.title,
      bookAuthor: booksTable.author,
      bookDescription: booksTable.description,
      bookPrice: booksTable.price,
      bookOriginalPrice: booksTable.originalPrice,
      bookCoverImage: booksTable.coverImage,
      bookCategoryId: booksTable.categoryId,
      bookCategoryName: categoriesTable.name,
      bookStock: booksTable.stock,
      bookRating: booksTable.rating,
      bookRatingCount: booksTable.ratingCount,
      bookIsbn: booksTable.isbn,
      bookPublishedYear: booksTable.publishedYear,
      bookPages: booksTable.pages,
      bookLanguage: booksTable.language,
      bookIsFeatured: booksTable.isFeatured,
      bookIsBestseller: booksTable.isBestseller,
      bookCreatedAt: booksTable.createdAt,
    })
    .from(cartItemsTable)
    .leftJoin(booksTable, eq(cartItemsTable.bookId, booksTable.id))
    .leftJoin(categoriesTable, eq(booksTable.categoryId, categoriesTable.id))
    .where(eq(cartItemsTable.userId, userId));

  return items.map(i => ({
    id: i.id,
    bookId: i.bookId,
    quantity: i.quantity,
    book: {
      id: i.bookId,
      title: i.bookTitle,
      author: i.bookAuthor,
      description: i.bookDescription,
      price: i.bookPrice,
      originalPrice: i.bookOriginalPrice,
      coverImage: i.bookCoverImage,
      categoryId: i.bookCategoryId,
      categoryName: i.bookCategoryName,
      stock: i.bookStock,
      rating: i.bookRating,
      ratingCount: i.bookRatingCount,
      isbn: i.bookIsbn,
      publishedYear: i.bookPublishedYear,
      pages: i.bookPages,
      language: i.bookLanguage,
      isFeatured: i.bookIsFeatured,
      isBestseller: i.bookIsBestseller,
      createdAt: i.bookCreatedAt?.toISOString(),
    },
  }));
}

router.get("/cart", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  res.json(await getCartWithBooks(userId));
});

router.post("/cart", async (req, res): Promise<void> => {
  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const userId = parsed.data.userId ?? getUserId(req);
  const { bookId, quantity } = parsed.data;

  const existing = await db.select().from(cartItemsTable)
    .where(and(eq(cartItemsTable.userId, userId), eq(cartItemsTable.bookId, bookId)));

  let item;
  if (existing.length > 0) {
    [item] = await db.update(cartItemsTable)
      .set({ quantity: existing[0].quantity + quantity })
      .where(eq(cartItemsTable.id, existing[0].id))
      .returning();
  } else {
    [item] = await db.insert(cartItemsTable).values({ userId, bookId, quantity }).returning();
  }

  const [withBook] = await getCartWithBooks(userId);
  const result = (await getCartWithBooks(userId)).find(i => i.id === item.id);
  res.status(201).json(result);
});

router.patch("/cart/:id", async (req, res): Promise<void> => {
  const params = UpdateCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateCartItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(cartItemsTable)
    .set({ quantity: parsed.data.quantity })
    .where(eq(cartItemsTable.id, params.data.id))
    .returning();
  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }
  const result = (await getCartWithBooks(item.userId)).find(i => i.id === item.id);
  res.json(result);
});

router.delete("/cart/:id", async (req, res): Promise<void> => {
  const params = RemoveCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(cartItemsTable).where(eq(cartItemsTable.id, params.data.id));
  res.sendStatus(204);
});

router.delete("/cart", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, userId));
  res.sendStatus(204);
});

export default router;
