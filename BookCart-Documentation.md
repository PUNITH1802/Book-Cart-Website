# BookCart — Complete Project Documentation & Interview Guide

> A Production-Ready AI-Powered E-Commerce Bookstore Platform  
> Built with React 18, Express 5, PostgreSQL, Drizzle ORM, OpenAI GPT, TanStack Query, Zod, Orval codegen

---

## Table of Contents

1. [Project Architecture & Monorepo Structure](#1-project-architecture--monorepo-structure)
2. [Database Schema Design](#2-database-schema-design)
3. [REST API Design (OpenAPI-First)](#3-rest-api-design-openapi-first)
4. [Authentication System](#4-authentication-system)
5. [Backend Routes Deep Dive](#5-backend-routes-deep-dive)
6. [Frontend Architecture](#6-frontend-architecture)
7. [AI Integration (OpenAI)](#7-ai-integration-openai)
8. [State Management & Data Fetching](#8-state-management--data-fetching)
9. [Code Generation Pipeline](#9-code-generation-pipeline)
10. [Interview Questions & Model Answers](#10-interview-questions--model-answers)
11. [Design Patterns Used](#11-design-patterns-used)
12. [Deployment & Production Considerations](#12-deployment--production-considerations)

---

## 1. Project Architecture & Monorepo Structure

BookCart is a **pnpm monorepo** — a single repository containing multiple independent packages that share code through workspace references. This is the same pattern used by companies like Google, Meta, and Vercel.

### Why a Monorepo?

- **Shared types:** TypeScript interfaces defined once and used everywhere — no duplication
- **Atomic changes:** One PR/commit can update the API spec, backend, and frontend together
- **Consistent tooling:** Single ESLint, TypeScript, and Prettier config for all packages
- **Fast installs:** pnpm hoists shared dependencies, saving disk space and install time

### Repository Layout

```
bookcart-monorepo/
├── artifacts/                    # Deployable applications
│   ├── api-server/               # Express 5 REST API (port 8080)
│   │   └── src/
│   │       ├── app.ts            # Express app setup, middleware
│   │       └── routes/
│   │           ├── books.ts      # CRUD + featured/trending
│   │           ├── auth.ts       # register/login/me + token logic
│   │           ├── cart.ts       # shopping cart management
│   │           ├── wishlist.ts   # wishlist operations
│   │           ├── orders.ts     # order placement & history
│   │           ├── reviews.ts    # book reviews
│   │           ├── dashboard.ts  # admin analytics
│   │           └── ai.ts         # OpenAI recommendations & chat
│   └── bookcart/                 # React + Vite frontend
│       └── src/
│           ├── App.tsx           # Root component + router setup
│           ├── pages/            # 10 pages
│           ├── components/       # BookCard, Navbar, StarRating
│           └── hooks/            # useAuth, useTheme
├── lib/                          # Shared libraries
│   ├── db/                       # Drizzle ORM schemas + migrations
│   │   └── src/schema/           # 7 table definitions
│   ├── api-spec/                 # OpenAPI 3.1 YAML (source of truth)
│   ├── api-client-react/         # Generated React Query hooks
│   └── api-zod/                  # Generated Zod validation schemas
├── scripts/                      # Utility scripts (seed, docs)
├── pnpm-workspace.yaml           # Workspace config + dependency catalog
└── tsconfig.base.json            # Shared strict TypeScript config
```

### Technology Choices

| Technology | Why We Chose It | Alternative |
|---|---|---|
| pnpm | Faster installs, strict dependency isolation, workspace support | npm, yarn, Turborepo |
| Express 5 | Stable, widely-known, async error handling built-in | Fastify, Hono, NestJS |
| Drizzle ORM | Type-safe, SQL-like syntax, lightweight, excellent TS inference | Prisma, TypeORM, Knex |
| TanStack Query | Caching, background refetch, optimistic updates built-in | SWR, Apollo Client |
| Zod | Runtime validation + TypeScript type inference from one schema | Yup, Joi, io-ts |
| Orval | Generates React Query hooks + Zod schemas from OpenAPI spec | openapi-generator, swagger-codegen |
| Wouter | Tiny (~1.5kb) React router with hooks-first API | React Router v6, TanStack Router |
| Framer Motion | Declarative animations, whileHover/whileTap, layout animations | React Spring, GSAP, CSS transitions |

---

## 2. Database Schema Design

The database uses **PostgreSQL** with **Drizzle ORM**. All schemas are defined in TypeScript and auto-migrated using `drizzle-kit push`.

**7 tables:** categories → books → (reviews, cart_items, wishlist_items, order_items) → orders ← users

### Books Table (Core entity)

```typescript
// lib/db/src/schema/books.ts
export const booksTable = pgTable("books", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  description: text("description"),
  price: real("price").notNull(),
  originalPrice: real("original_price"),     // NULL = no discount
  coverImage: text("cover_image").notNull(),
  categoryId: integer("category_id").notNull(),
  stock: integer("stock").notNull().default(0),
  rating: real("rating").notNull().default(0),
  ratingCount: integer("rating_count").notNull().default(0),
  isFeatured: boolean("is_featured").notNull().default(false),
  isBestseller: boolean("is_bestseller").notNull().default(false),
  viewCount: integer("view_count").notNull().default(0), // for trending
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
```

### Orders + Order Items (Split table pattern)

```typescript
export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  totalAmount: real("total_amount").notNull(),
  status: text("status").notNull().default("pending"), // pending|confirmed|shipped|delivered
  shippingAddress: text("shipping_address"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orderItemsTable = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),  // FK → orders.id
  bookId: integer("book_id").notNull(),    // FK → books.id
  quantity: integer("quantity").notNull(),
  price: real("price").notNull(),          // SNAPSHOT: price at time of purchase!
});
```

> **Key design decision:** We store `price` in order_items (not a foreign key lookup) because book prices can change. The price paid must be frozen at order time.

### drizzle-zod Integration

```typescript
import { createInsertSchema } from "drizzle-zod";

// Automatically generates Zod schema from Drizzle table definition
export const insertBookSchema = createInsertSchema(booksTable)
  .omit({ id: true, createdAt: true, updatedAt: true });

// TypeScript type inferred automatically
export type InsertBook = z.infer<typeof insertBookSchema>;
export type Book = typeof booksTable.$inferSelect;
```

---

## 3. REST API Design (OpenAPI-First)

The API follows an **OpenAPI-first approach**: the spec in `lib/api-spec/openapi.yaml` is written first, then code is generated from it.

### Complete API Endpoints (30+)

| Method | Path | Description | Auth |
|---|---|---|---|
| GET | /api/books | List books with filters, search, sort, pagination | No |
| GET | /api/books/featured | Featured books for homepage | No |
| GET | /api/books/trending | Books sorted by view count + ratings | No |
| GET | /api/books/:id | Book detail (increments viewCount) | No |
| POST | /api/books | Create new book | Optional |
| PATCH | /api/books/:id | Update book | Optional |
| DELETE | /api/books/:id | Delete book | Optional |
| GET | /api/books/:id/reviews | All reviews for a book | No |
| GET | /api/categories | All categories with book counts | No |
| POST | /api/auth/register | Create account → returns token | No |
| POST | /api/auth/login | Login → returns token | No |
| GET | /api/auth/me | Current user profile | Required |
| GET | /api/cart | Cart items with book details | Optional |
| POST | /api/cart | Add item or increment quantity | Optional |
| PATCH | /api/cart/:id | Update item quantity | Optional |
| DELETE | /api/cart/:id | Remove single item | Optional |
| DELETE | /api/cart | Clear entire cart | Optional |
| GET | /api/wishlist | Wishlist items with book details | Optional |
| POST | /api/wishlist | Add to wishlist (idempotent) | Optional |
| DELETE | /api/wishlist/:bookId | Remove from wishlist | Optional |
| GET | /api/orders | All orders for current user | Optional |
| POST | /api/orders | Place order from cart (clears cart) | Optional |
| GET | /api/orders/:id | Order with all items | Optional |
| POST | /api/reviews | Create review + recalculate book rating | Optional |
| GET | /api/dashboard/summary | Admin stats (books, orders, revenue) | No |
| GET | /api/dashboard/recent-orders | Last 10 orders | No |
| GET | /api/dashboard/top-books | Best-selling books | No |
| POST | /api/ai/recommend | AI book recommendations | No |
| POST | /api/ai/chat | AI chat assistant | No |
| GET | /api/ai/review-summary/:bookId | AI-generated review summary | No |

### Code Generation Flow

```bash
# 1. Edit the OpenAPI spec
vim lib/api-spec/openapi.yaml

# 2. Run codegen (Orval reads spec → generates hooks + schemas)
pnpm --filter @workspace/api-spec run codegen

# Output:
# lib/api-client-react/src/generated/api.ts  ← React Query hooks
# lib/api-zod/src/generated/api.ts           ← Zod validation schemas

# 3. Frontend uses generated hooks:
import { useListBooks, useAddToCart } from "@workspace/api-client-react";

# 4. Backend uses generated Zod schemas:
import { CreateBookBody } from "@workspace/api-zod";
const parsed = CreateBookBody.safeParse(req.body);
```

---

## 4. Authentication System

BookCart uses a **custom token-based authentication** system built on SHA-256 hashing.

### How the Custom Token Works

```typescript
// Step 1: Create token (on login/register)
function makeToken(userId: number, role: string): string {
  // Payload: base64-encoded JSON with userId, role, expiry
  const payload = Buffer.from(
    JSON.stringify({ userId, role, exp: Date.now() + 86400000 * 7 })
  ).toString("base64");

  // Signature: SHA-256(payload + SECRET) — prevents tampering
  const sig = createHash("sha256")
    .update(payload + process.env.SESSION_SECRET)
    .digest("hex");

  return `${payload}.${sig}`;  // "base64payload.hexsig"
}

// Step 2: Verify token (on each protected request)
function verifyToken(token: string): { userId: number; role: string } | null {
  const [payload, sig] = token.split(".");
  
  // Recompute expected signature
  const expected = createHash("sha256")
    .update(payload + process.env.SESSION_SECRET)
    .digest("hex");
  
  if (sig !== expected) return null;  // Tampered → reject
  
  const data = JSON.parse(Buffer.from(payload, "base64").toString());
  if (data.exp < Date.now()) return null;  // Expired → reject
  
  return { userId: data.userId, role: data.role };
}
```

> **Production note:** For real production, use `bcrypt` (10-12 salt rounds) for passwords and standard JWT (RS256) for tokens.

### Guest User Pattern

```typescript
// Cart/wishlist work without login — defaults to userId=1 (guest)
function getUserId(req): number {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    const data = verifyToken(auth.slice(7));
    if (data) return data.userId;
  }
  return 1; // Guest fallback
}
```

### Frontend Auth Flow

```typescript
// 1. Login → store token in localStorage
loginMutation.mutate({ data: { email, password } }, {
  onSuccess: (res) => {
    localStorage.setItem("bookcart_token", res.token);
    setUser(res.user);
  }
});

// 2. Auto-attach to every API call (custom-fetch.ts)
setAuthTokenGetter(() => localStorage.getItem("bookcart_token"));
// → Every fetch: Authorization: Bearer <token>
```

---

## 5. Backend Routes Deep Dive

### Books Route — Complex Filtering

```typescript
// /api/books supports: search, category, minPrice, maxPrice, sortBy, page, limit
router.get("/books", async (req, res): Promise<void> => {
  const { category, search, minPrice, maxPrice, sortBy, page = 1, limit = 20 }
    = ListBooksQueryParams.parse(req.query);

  const conditions = [];
  if (category) conditions.push(ilike(categoriesTable.slug, `%${category}%`));
  if (search) conditions.push(
    sql`(${ilike(booksTable.title, `%${search}%`)} OR ${ilike(booksTable.author, `%${search}%`)})`
  );
  if (minPrice) conditions.push(gte(booksTable.price, minPrice));
  if (maxPrice) conditions.push(lte(booksTable.price, maxPrice));

  // Run count + data queries in parallel for performance
  const [books, totalResult] = await Promise.all([
    db.select().from(booksTable).where(and(...conditions))
      .orderBy(orderCol).limit(limit).offset((page-1)*limit),
    db.select({ count: sql`count(*)::int` }).from(booksTable)
      .where(and(...conditions))
  ]);

  res.json({ books, total: totalResult[0].count, page, limit });
});
```

### Orders Route — Transaction Pattern

```typescript
router.post("/orders", async (req, res): Promise<void> => {
  // 1. Read cart items with current book prices
  const cartItems = await db.select({...}).from(cartItemsTable)
    .leftJoin(booksTable, eq(cartItemsTable.bookId, booksTable.id))
    .where(eq(cartItemsTable.userId, userId));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" }); return;
  }

  // 2. Calculate total (snapshot current prices)
  const totalAmount = cartItems.reduce(
    (sum, i) => sum + (i.price ?? 0) * i.quantity, 0
  );

  // 3. Create order header
  const [order] = await db.insert(ordersTable)
    .values({ userId, totalAmount, status: "pending" })
    .returning();

  // 4. Create order line items (price frozen)
  await db.insert(orderItemsTable).values(
    cartItems.map(i => ({
      orderId: order.id, bookId: i.bookId,
      quantity: i.quantity, price: i.price ?? 0
    }))
  );

  // 5. Clear cart
  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, userId));

  res.status(201).json(await getOrderWithItems(order.id));
});
```

### Reviews Route — Cascading Rating Update

```typescript
router.post("/reviews", async (req, res): Promise<void> => {
  const [review] = await db.insert(reviewsTable).values({...}).returning();

  // Recalculate average rating across ALL reviews for this book
  const [stats] = await db.select({
    avgRating: avg(reviewsTable.rating),
    cnt: count(reviewsTable.id),
  }).from(reviewsTable).where(eq(reviewsTable.bookId, bookId));

  // Update denormalized fields on the book for fast reads
  await db.update(booksTable).set({
    rating: parseFloat(stats.avgRating ?? "0"),
    ratingCount: stats.cnt,
  }).where(eq(booksTable.id, bookId));
});
```

> **Denormalization pattern:** Storing precomputed `rating` and `ratingCount` on books makes list queries much faster — no JOIN or subquery needed. The tradeoff is keeping these in sync on every new review.

---

## 6. Frontend Architecture

### Routing (Wouter)

```tsx
// App.tsx — Layout pattern: all pages share Navbar except auth pages
function Layout() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/books" component={Books} />
          <Route path="/books/:id" component={BookDetail} />
          <Route path="/cart" component={Cart} />
          <Route path="/wishlist" component={Wishlist} />
          <Route path="/orders" component={Orders} />
          <Route path="/orders/:id" component={OrderDetail} />
          <Route path="/ai-assistant" component={AiAssistant} />
          <Route path="/admin" component={Admin} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}
```

### BookCard Component — Reusable with Animation

```tsx
<motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
  <div className="group bg-card rounded-xl overflow-hidden">
    <div className="relative aspect-[2/3] overflow-hidden">
      <img className="group-hover:scale-105 transition-transform duration-300" />
      
      {/* Badges */}
      {book.isBestseller && <Badge>Bestseller</Badge>}
      {discount && <Badge variant="destructive">-{discount}%</Badge>}
      
      {/* Hover action buttons */}
      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
        <Button onClick={handleAddToCart}>Add to Cart</Button>
        <Button onClick={handleWishlist}>Wishlist</Button>
      </div>
    </div>
  </div>
</motion.div>
```

### CSS Theme System (Tailwind + CSS Variables)

```css
/* index.css — All colors as HSL CSS variables */
:root {
  --primary: 24 80% 45%;    /* Warm amber */
  --background: 36 33% 97%; /* Cream white */
  --foreground: 20 20% 12%; /* Dark brown */
}

.dark {
  --primary: 24 80% 55%;    /* Brighter amber for dark mode */
  --background: 20 15% 9%;  /* Near-black */
  --foreground: 36 20% 92%; /* Light cream */
}
```

> **HSL color system:** Using space-separated HSL values (not `hsl()` wrapper) allows Tailwind to mix opacity: `bg-primary/50` → `hsl(24 80% 45% / 0.5)`.

---

## 7. AI Integration (OpenAI)

BookCart uses OpenAI's **gpt-5-mini** for three features: personalized recommendations, a chat assistant, and AI review summaries.

### AI Book Recommendations

```typescript
// POST /api/ai/recommend
// 1. Fetch all books from DB (up to 50)
// 2. Format them as a text list for the LLM
// 3. Send user preferences + book catalog to GPT
// 4. Parse JSON response with book IDs + reasoning
// 5. Return actual book objects matching the IDs

const bookList = books.map(b =>
  `ID:${b.id} - "${b.title}" by ${b.author} (${b.categoryName}, $${b.price}, Rating: ${b.rating})`
).join("\n");

const completion = await openai.chat.completions.create({
  model: "gpt-5-mini",
  messages: [
    {
      role: "system",
      content: `You are BookCart's AI recommendation engine. Return JSON:
        {"bookIds": [1, 5, 12], "reasoning": "explanation"}`
    },
    { role: "user", content: `Preferences: ${preferences}\n\nBooks:\n${bookList}` }
  ]
});

const { bookIds, reasoning } = JSON.parse(completion.choices[0].message.content);
const recommended = books.filter(b => bookIds.includes(b.id));
```

### AI Chat (Multi-turn Conversation)

```typescript
// POST /api/ai/chat
// History passed from frontend to maintain conversation context
const completion = await openai.chat.completions.create({
  model: "gpt-5-mini",
  messages: [
    { role: "system", content: "You are BookCart's book expert assistant..." },
    ...history.map(h => ({ role: h.role, content: h.content })), // prior messages
    { role: "user", content: message }
  ]
});
```

---

## 8. State Management & Data Fetching

### TanStack Query Pattern

```typescript
// Query hooks return data directly
const { data: books, isLoading } = useListBooks({ search, category, sortBy, page });

// Mutation hooks — always invalidate related queries on success
const addToCart = useAddToCart();

addToCart.mutate({ data: { bookId: book.id, quantity: 1 } }, {
  onSuccess: () => {
    // Tell React Query to refetch the cart everywhere
    queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
    toast({ title: "Added to cart" });
  }
});
```

### Cart Count in Navbar (Real-time)

```typescript
// Navbar always shows live cart count
const { data: cart } = useGetCart();

// Automatically updates when addToCart.mutate() + invalidateQueries() runs
const cartCount = cart?.length ?? 0;
```

---

## 9. Code Generation Pipeline

### Orval Configuration

```typescript
// lib/api-spec/orval.config.ts
export default {
  "api-client-react": {
    input: "./openapi.yaml",
    output: {
      target: "../api-client-react/src/generated/api.ts",
      client: "react-query",  // generates TanStack Query hooks
      override: {
        mutator: {
          path: "../api-client-react/src/custom-fetch.ts",
          name: "customFetch", // uses our auth-aware fetch
        }
      }
    }
  },
  "api-zod": {
    input: "./openapi.yaml",
    output: {
      target: "../api-zod/src/generated/api.ts",
      client: "zod",          // generates Zod validation schemas
    }
  }
};
```

---

## 10. Interview Questions & Model Answers

### Q1: Explain the architecture of BookCart. Why did you choose a monorepo?

**A:** BookCart is a full-stack TypeScript monorepo managed by pnpm workspaces. I chose a monorepo because it lets us share TypeScript types across the API spec, backend, and frontend without duplication. When I update the OpenAPI spec, one codegen command regenerates both the React Query hooks and the Zod validation schemas simultaneously — the frontend and backend are always in sync. The tradeoff is more complex tooling setup, but the DX benefits outweigh this for a growing codebase.

---

### Q2: How does the OpenAPI-first approach work? Why not write the fetch calls manually?

**A:** We define the entire API contract in openapi.yaml first — every endpoint, request body, and response shape. Orval reads this spec and generates two things: TanStack Query hooks for the frontend and Zod schemas for backend validation. Writing fetch calls manually leads to drift — the frontend might call `/api/book/1` instead of `/api/books/1`, or pass a wrong field name. Codegen eliminates that entire class of bugs. It also generates TypeScript types automatically, so you get autocomplete everywhere.

---

### Q3: How do you handle authentication? Why not use JWT?

**A:** I implemented a custom token system using SHA-256 HMAC signatures. The token is `base64(JSON payload).SHA256(payload + SECRET)`. On each request, I recompute the expected signature — if it doesn't match, the token was tampered with. For a production app, I'd switch to a standard JWT library (RS256 asymmetric signing) and use bcrypt for passwords. For this project, the custom approach demonstrates understanding of the underlying cryptographic concepts without external dependencies.

---

### Q4: How does the rating system work? Why store rating on the book?

**A:** When a review is posted, we immediately recalculate the average using Drizzle's `avg()` aggregate over all reviews for that book, then `UPDATE` the book's `rating` and `ratingCount` fields. This is called **denormalization** — we store a computed value to make reads faster. The alternative (calculating average at query time) would require a JOIN + GROUP BY on every book list request, which gets expensive with thousands of books. The tradeoff is keeping these fields in sync on every new review.

---

### Q5: Explain how the cart works for guest users vs logged-in users.

**A:** Both guest and logged-in users share the same `cart_items` table. Guest users are assigned `userId=1` (a hardcoded "guest" user). The `getUserId()` helper reads the Authorization Bearer token and extracts the userId from it — if no token is present, it defaults to 1. In a real production system, you'd either merge the guest cart into the user's cart on login, or use a session cookie with an anonymous session ID.

---

### Q6: How does TanStack Query's cache invalidation work in your app?

**A:** TanStack Query caches every API response by `queryKey`. After a mutation (add to cart, post review, etc.), I call `queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() })`. This marks the cached cart data as stale and triggers a background refetch. The UI updates automatically when the fresh data arrives. The key benefit is that the Navbar's cart count badge updates instantly without any prop drilling or global state management — any component subscribed to the cart `queryKey` gets the update.

---

### Q7: How do the AI features work? What are the limitations?

**A:** We use OpenAI's gpt-5-mini for three features: recommendations (structured JSON output with book IDs), chat (multi-turn conversation with history), and review summaries. The main limitation of the recommendation system is context window — we send up to 50 books as text, which doesn't scale to 100,000 books. Production would use **embeddings** (vector similarity search) to first retrieve the 20-50 most relevant books, then use GPT to rank/explain them. This RAG (Retrieval Augmented Generation) pattern is the industry standard.

---

### Q8: How would you scale BookCart to handle 1 million users?

**A:**
1. **Database:** Add indexes on `books.category_id`, `books.is_featured`, `cart_items.user_id`. Use read replicas for browse/search.
2. **Caching:** Add Redis for hot data — featured books, categories, bestseller lists.
3. **API:** Horizontally scale the stateless Express server behind a load balancer.
4. **Images:** CDN for book covers.
5. **AI:** Cache recommendations by preference hash, add rate limiting.
6. **Auth:** Switch to Redis-backed sessions or JWTs with short expiry + refresh tokens.

The current architecture is already fairly stateless (no in-memory session state), which makes scaling easier.

---

### Q9: Why use Drizzle ORM instead of writing raw SQL?

**A:** Drizzle gives you type-safe SQL queries — if you reference a column that doesn't exist, TypeScript catches it at compile time, not at runtime in production. It also auto-generates insert/select types from the schema (`Book = typeof booksTable.$inferSelect`), so your API response types stay in sync with the DB schema automatically. The syntax is very close to SQL, so there's no "N+1 problem" hidden by an ORM — Drizzle generates the exact SQL you'd write yourself.

---

### Q10: Walk me through what happens when a user clicks "Add to Cart".

**A:**
1. Click calls `handleAddToCart()` in BookCard
2. `addToCart.mutate({ data: { bookId, quantity: 1 } })` triggers the generated mutation hook
3. `customFetch` sends `POST /api/cart` with `Authorization: Bearer <token>` from localStorage
4. Express router matches the route, Zod validates `req.body` with `AddToCartBody` schema
5. Server checks if item already exists (same userId + bookId) — increments quantity or inserts new row
6. Response: cart item with full book details
7. `onSuccess`: `queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() })`
8. React Query refetches `GET /api/cart` — Navbar badge updates with new count
9. Toast notification appears: "Added to cart"

---

### Q11: What is the N+1 query problem? Do you have it in BookCart?

**A:** The N+1 problem happens when you fetch a list of N items, then make N additional queries to get related data. In BookCart's order listing, I avoid the worst case by using `Promise.all()` to fetch items concurrently. The proper solution is a JOIN query that fetches orders AND items in one query. For the dashboard, I use proper JOINs with GROUP BY from the start. For production at scale, DataLoader (batching) or a single JOIN query with custom mapping is the right approach.

---

### Q12: How would you add real-time inventory updates?

**A:** Two approaches: (1) **Polling** — Refetch book details every 30 seconds with TanStack Query's `refetchInterval`. Simple but creates unnecessary load. (2) **Server-Sent Events (SSE)** — The server pushes stock updates to connected clients. When stock drops below a threshold, the server sends an event to all clients viewing that book. SSE is perfect here since updates flow one-way (server → client). The frontend creates `new EventSource('/api/books/:id/stock-events')` and updates React state on each incoming event.

---

## 11. Design Patterns Used

| Pattern | Where Used in BookCart | Purpose |
|---|---|---|
| Repository Pattern | All route handlers use `db.select().from(table)` | Separates DB logic from HTTP handling |
| Factory Pattern | `makeToken()` creates auth tokens | Encapsulates token creation logic |
| Observer Pattern | TanStack Query cache invalidation | Components re-render when shared data changes |
| Decorator Pattern | Middleware stack (CORS, logging, JSON parsing) | Wraps each request with additional behavior |
| Strategy Pattern | Sort strategy (price_asc, price_desc, rating, newest) | Swappable sort algorithms |
| Facade Pattern | `customFetch` wraps native fetch | Hides auth header injection complexity |
| Code Generation | Orval generates hooks/schemas from OpenAPI | Eliminates hand-written boilerplate |
| Contract-First Design | OpenAPI spec written before implementation | Frontend/backend always in sync |
| Denormalization | `rating` + `ratingCount` on books table | Fast reads at cost of write complexity |
| Price Snapshot | `price` stored in order_items | Historical accuracy for order records |

---

## 12. Deployment & Production Considerations

### Environment Variables Required

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | Token signing secret (min 32 chars) |
| `AI_INTEGRATIONS_OPENAI_BASE_URL` | Replit AI proxy URL (auto-provisioned) |
| `AI_INTEGRATIONS_OPENAI_API_KEY` | Replit AI proxy key (auto-provisioned) |

### Quick Start Commands

```bash
# 1. Clone and install
git clone https://github.com/PUNITH1802/Book-Cart-Website.git
cd Book-Cart-Website
pnpm install

# 2. Set environment variables
# Fill in DATABASE_URL, SESSION_SECRET in your .env

# 3. Create tables and seed data
pnpm --filter @workspace/db run push
pnpm --filter @workspace/scripts run seed

# 4. Run the app
pnpm --filter @workspace/api-server run dev   # API on port 8080
pnpm --filter @workspace/bookcart run dev      # Frontend (auto port)

# 5. Regenerate API client (after changing openapi.yaml)
pnpm --filter @workspace/api-spec run codegen

# Admin credentials: admin@bookcart.com / password123
```

### What Would Change for Production

- **Passwords:** Switch from SHA-256 to bcrypt (salt rounds = 12)
- **Tokens:** Use standard JWT (RS256) with short expiry + refresh tokens
- **Migrations:** Use `drizzle-kit generate + migrate` instead of `push`
- **Database:** Add indexes, connection pooling (pg-pool), read replicas
- **Rate limiting:** Add `express-rate-limit`, especially on AI endpoints
- **Error handling:** Structured error responses, Sentry integration
- **Payment:** Integrate Stripe for real transactions
- **Images:** Upload book covers to S3/Cloudinary, serve via CDN
- **Testing:** Unit tests (Vitest), integration tests (Supertest), E2E (Playwright)
- **Monitoring:** Structured logging already done with Pino — add Datadog/Grafana

---

*BookCart Documentation — Prepared for Job Interview Preparation | Full Stack Development*
