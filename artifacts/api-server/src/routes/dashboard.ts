import { Router, type IRouter } from "express";
import { count, sum, eq, desc, sql } from "drizzle-orm";
import { db, booksTable, ordersTable, usersTable, categoriesTable, orderItemsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const [booksCount] = await db.select({ count: count() }).from(booksTable);
  const [ordersCount] = await db.select({ count: count() }).from(ordersTable);
  const [usersCount] = await db.select({ count: count() }).from(usersTable);
  const [revenue] = await db.select({ total: sum(ordersTable.totalAmount) }).from(ordersTable);
  const [pending] = await db.select({ count: count() }).from(ordersTable).where(eq(ordersTable.status, "pending"));

  const categoryBreakdown = await db
    .select({
      categoryName: categoriesTable.name,
      count: count(booksTable.id),
    })
    .from(booksTable)
    .leftJoin(categoriesTable, eq(booksTable.categoryId, categoriesTable.id))
    .groupBy(categoriesTable.name)
    .orderBy(desc(count(booksTable.id)));

  res.json({
    totalBooks: booksCount.count,
    totalOrders: ordersCount.count,
    totalUsers: usersCount.count,
    totalRevenue: parseFloat(revenue.total ?? "0"),
    pendingOrders: pending.count,
    categoryBreakdown: categoryBreakdown.map(c => ({
      categoryName: c.categoryName ?? "Uncategorized",
      count: c.count,
    })),
  });
});

router.get("/dashboard/recent-orders", async (_req, res): Promise<void> => {
  const orders = await db
    .select()
    .from(ordersTable)
    .orderBy(desc(ordersTable.createdAt))
    .limit(10);
  res.json(orders.map(o => ({ ...o, createdAt: o.createdAt.toISOString(), items: [] })));
});

router.get("/dashboard/top-books", async (_req, res): Promise<void> => {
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
      soldCount: sql<number>`coalesce(sum(${orderItemsTable.quantity}), 0)::int`,
    })
    .from(booksTable)
    .leftJoin(categoriesTable, eq(booksTable.categoryId, categoriesTable.id))
    .leftJoin(orderItemsTable, eq(orderItemsTable.bookId, booksTable.id))
    .groupBy(booksTable.id, categoriesTable.name)
    .orderBy(desc(sql`sum(${orderItemsTable.quantity})`))
    .limit(10);
  res.json(books.map(b => ({ ...b, createdAt: b.createdAt.toISOString() })));
});

export default router;
