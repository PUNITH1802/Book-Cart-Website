import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, wishlistItemsTable, booksTable, categoriesTable } from "@workspace/db";
import { AddToWishlistBody, RemoveFromWishlistParams } from "@workspace/api-zod";
import { verifyToken } from "./auth";

const router: IRouter = Router();

function getUserId(req: any): number {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    const data = verifyToken(auth.slice(7));
    if (data) return data.userId;
  }
  return 1;
}

async function getWishlistWithBooks(userId: number) {
  const items = await db
    .select({
      id: wishlistItemsTable.id,
      bookId: wishlistItemsTable.bookId,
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
    .from(wishlistItemsTable)
    .leftJoin(booksTable, eq(wishlistItemsTable.bookId, booksTable.id))
    .leftJoin(categoriesTable, eq(booksTable.categoryId, categoriesTable.id))
    .where(eq(wishlistItemsTable.userId, userId));

  return items.map(i => ({
    id: i.id,
    bookId: i.bookId,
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

router.get("/wishlist", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  res.json(await getWishlistWithBooks(userId));
});

router.post("/wishlist", async (req, res): Promise<void> => {
  const parsed = AddToWishlistBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const userId = parsed.data.userId ?? getUserId(req);
  const { bookId } = parsed.data;
  const existing = await db.select().from(wishlistItemsTable)
    .where(and(eq(wishlistItemsTable.userId, userId), eq(wishlistItemsTable.bookId, bookId)));
  if (existing.length > 0) {
    const result = (await getWishlistWithBooks(userId)).find(i => i.bookId === bookId);
    res.status(201).json(result);
    return;
  }
  const [item] = await db.insert(wishlistItemsTable).values({ userId, bookId }).returning();
  const result = (await getWishlistWithBooks(userId)).find(i => i.id === item.id);
  res.status(201).json(result);
});

router.delete("/wishlist/:bookId", async (req, res): Promise<void> => {
  const params = RemoveFromWishlistParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const userId = getUserId(req);
  await db.delete(wishlistItemsTable)
    .where(and(eq(wishlistItemsTable.userId, userId), eq(wishlistItemsTable.bookId, params.data.bookId)));
  res.sendStatus(204);
});

export default router;
