import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, ordersTable, orderItemsTable, cartItemsTable, booksTable, categoriesTable } from "@workspace/db";
import { CreateOrderBody, GetOrderParams } from "@workspace/api-zod";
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

async function getOrderWithItems(orderId: number) {
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, orderId));
  if (!order) return null;
  const items = await db
    .select({
      id: orderItemsTable.id,
      bookId: orderItemsTable.bookId,
      quantity: orderItemsTable.quantity,
      price: orderItemsTable.price,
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
    .from(orderItemsTable)
    .leftJoin(booksTable, eq(orderItemsTable.bookId, booksTable.id))
    .leftJoin(categoriesTable, eq(booksTable.categoryId, categoriesTable.id))
    .where(eq(orderItemsTable.orderId, orderId));

  return {
    ...order,
    createdAt: order.createdAt.toISOString(),
    items: items.map(i => ({
      id: i.id,
      bookId: i.bookId,
      quantity: i.quantity,
      price: i.price,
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
    })),
  };
}

router.get("/orders", async (req, res): Promise<void> => {
  const userId = getUserId(req);
  const orders = await db.select().from(ordersTable).where(eq(ordersTable.userId, userId));
  const full = await Promise.all(orders.map(o => getOrderWithItems(o.id)));
  res.json(full.filter(Boolean));
});

router.post("/orders", async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const userId = parsed.data.userId ?? getUserId(req);
  const cartItems = await db
    .select({ id: cartItemsTable.id, bookId: cartItemsTable.bookId, quantity: cartItemsTable.quantity, price: booksTable.price })
    .from(cartItemsTable)
    .leftJoin(booksTable, eq(cartItemsTable.bookId, booksTable.id))
    .where(eq(cartItemsTable.userId, userId));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const totalAmount = cartItems.reduce((sum, i) => sum + (i.price ?? 0) * i.quantity, 0);
  const [order] = await db.insert(ordersTable).values({
    userId,
    totalAmount,
    status: "pending",
    shippingAddress: parsed.data.shippingAddress,
  }).returning();

  await db.insert(orderItemsTable).values(
    cartItems.map(i => ({ orderId: order.id, bookId: i.bookId, quantity: i.quantity, price: i.price ?? 0 }))
  );

  // clear cart
  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, userId));

  const full = await getOrderWithItems(order.id);
  res.status(201).json(full);
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const full = await getOrderWithItems(params.data.id);
  if (!full) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(full);
});

export default router;
