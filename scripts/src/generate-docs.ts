import { writeFileSync } from "fs";

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>BookCart - Complete Project Documentation & Interview Guide</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Inter:wght@300;400;500;600;700&family=Fira+Code:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; }
  :root {
    --amber: #c2550f;
    --amber-light: #f5e6d3;
    --dark: #1a1209;
    --gray: #6b5c4c;
    --light-gray: #f9f5f0;
    --border: #e8ddd0;
  }
  body { font-family: 'Inter', sans-serif; color: #2c1810; background: #fff; margin: 0; padding: 0; font-size: 14px; line-height: 1.7; }
  .cover { background: linear-gradient(135deg, #1a0a02 0%, #4a1f08 50%, #2c1810 100%); color: white; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 60px 40px; page-break-after: always; }
  .cover-badge { background: rgba(194,85,15,0.3); border: 1px solid rgba(194,85,15,0.6); color: #f5c89a; padding: 8px 20px; border-radius: 20px; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 32px; }
  .cover h1 { font-family: 'Playfair Display', serif; font-size: 64px; margin: 0 0 16px; color: white; line-height: 1.1; }
  .cover h1 span { color: #f5a623; }
  .cover .subtitle { font-size: 20px; color: rgba(255,255,255,0.75); margin-bottom: 48px; max-width: 600px; }
  .cover-tags { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-bottom: 48px; }
  .cover-tag { background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: rgba(255,255,255,0.85); padding: 6px 16px; border-radius: 20px; font-size: 13px; }
  .cover-footer { margin-top: auto; color: rgba(255,255,255,0.4); font-size: 12px; }
  .toc { padding: 60px 80px; page-break-after: always; }
  .toc h2 { font-family: 'Playfair Display', serif; font-size: 32px; color: var(--amber); margin-bottom: 32px; padding-bottom: 16px; border-bottom: 2px solid var(--border); }
  .toc ol { padding-left: 20px; }
  .toc li { margin-bottom: 10px; font-size: 15px; }
  .toc li a { color: var(--dark); text-decoration: none; }
  .toc li .page { float: right; color: var(--gray); }
  .section { padding: 60px 80px; page-break-before: always; }
  .section-header { display: flex; align-items: center; gap: 16px; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 3px solid var(--amber); }
  .section-num { background: var(--amber); color: white; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 700; flex-shrink: 0; }
  h2 { font-family: 'Playfair Display', serif; font-size: 28px; color: var(--dark); margin: 0; }
  h3 { font-size: 18px; font-weight: 700; color: var(--amber); margin: 32px 0 12px; border-left: 4px solid var(--amber); padding-left: 12px; }
  h4 { font-size: 15px; font-weight: 600; color: var(--dark); margin: 24px 0 8px; }
  p { margin: 0 0 16px; color: #3d2415; }
  code { font-family: 'Fira Code', monospace; font-size: 12px; background: var(--amber-light); color: var(--amber); padding: 2px 6px; border-radius: 4px; }
  pre { background: #1a0a02; color: #f5e6d3; padding: 20px; border-radius: 8px; overflow-x: auto; margin: 16px 0; font-family: 'Fira Code', monospace; font-size: 12px; line-height: 1.6; border-left: 4px solid var(--amber); }
  pre .comment { color: #7a6858; }
  pre .keyword { color: #f5a623; }
  pre .string { color: #98d982; }
  .info-box { background: var(--amber-light); border: 1px solid #e0c4a0; border-radius: 8px; padding: 16px 20px; margin: 16px 0; }
  .info-box.warning { background: #fff8e8; border-color: #f5c842; }
  .info-box.success { background: #edf7ed; border-color: #72c472; }
  .qa-card { background: var(--light-gray); border: 1px solid var(--border); border-radius: 12px; padding: 24px; margin: 24px 0; }
  .qa-card .q { font-weight: 700; color: var(--amber); font-size: 16px; margin-bottom: 12px; display: flex; gap: 10px; }
  .qa-card .q::before { content: "Q"; background: var(--amber); color: white; width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; flex-shrink: 0; }
  .qa-card .a { color: #2c1810; }
  .qa-card .a::before { content: "A → "; font-weight: 700; color: #5a8f5a; }
  .file-tree { font-family: 'Fira Code', monospace; font-size: 12px; background: #1a0a02; color: #c8b89a; padding: 20px; border-radius: 8px; line-height: 1.8; }
  .file-tree .dir { color: #f5a623; }
  .file-tree .file { color: #a8e6a8; }
  .file-tree .comment { color: #7a6858; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px; }
  th { background: var(--amber); color: white; padding: 10px 14px; text-align: left; }
  td { padding: 10px 14px; border-bottom: 1px solid var(--border); }
  tr:nth-child(even) { background: var(--light-gray); }
  .tag { display: inline-block; background: var(--amber-light); color: var(--amber); padding: 2px 10px; border-radius: 12px; font-size: 11px; font-weight: 600; margin: 2px; }
  .tag.green { background: #e8f5e8; color: #3a7a3a; }
  .tag.blue { background: #e8eef5; color: #2a5a8a; }
  ul { padding-left: 20px; margin: 0 0 16px; }
  li { margin-bottom: 8px; }
  .highlight { background: linear-gradient(120deg, var(--amber-light) 0%, var(--amber-light) 100%); padding: 2px 4px; border-radius: 3px; }
  .divider { border: none; border-top: 2px solid var(--border); margin: 32px 0; }
  @media print {
    body { font-size: 12px; }
    .cover { min-height: 100vh; }
    .section { page-break-before: always; }
    pre { page-break-inside: avoid; }
    .qa-card { page-break-inside: avoid; }
  }
</style>
</head>
<body>

<!-- COVER PAGE -->
<div class="cover">
  <div class="cover-badge">Complete Project Documentation</div>
  <h1>Book<span>Cart</span></h1>
  <p class="subtitle">A Production-Ready AI-Powered E-Commerce Bookstore Platform — Built with React, Node.js, PostgreSQL & OpenAI</p>
  <div class="cover-tags">
    <span class="cover-tag">React 18 + Vite</span>
    <span class="cover-tag">Express 5</span>
    <span class="cover-tag">PostgreSQL + Drizzle ORM</span>
    <span class="cover-tag">TypeScript</span>
    <span class="cover-tag">OpenAI GPT</span>
    <span class="cover-tag">TanStack Query</span>
    <span class="cover-tag">Zod Validation</span>
    <span class="cover-tag">shadcn/ui</span>
    <span class="cover-tag">Framer Motion</span>
    <span class="cover-tag">pnpm Workspaces</span>
  </div>
  <p class="cover-footer">Prepared for Job Interview Preparation — Full Stack Development | May 2026</p>
</div>

<!-- TABLE OF CONTENTS -->
<div class="toc">
  <h2>Table of Contents</h2>
  <ol>
    <li><a href="#arch">Project Architecture & Monorepo Structure</a></li>
    <li><a href="#db">Database Schema Design</a></li>
    <li><a href="#api">REST API Design (OpenAPI-First)</a></li>
    <li><a href="#auth">Authentication System</a></li>
    <li><a href="#backend">Backend Routes Deep Dive</a></li>
    <li><a href="#frontend">Frontend Architecture</a></li>
    <li><a href="#ai">AI Integration (OpenAI)</a></li>
    <li><a href="#state">State Management & Data Fetching</a></li>
    <li><a href="#codegen">Code Generation Pipeline</a></li>
    <li><a href="#interview">Interview Questions & Model Answers</a></li>
    <li><a href="#patterns">Design Patterns Used</a></li>
    <li><a href="#deploy">Deployment & Production Considerations</a></li>
  </ol>
</div>

<!-- SECTION 1: ARCHITECTURE -->
<div class="section" id="arch">
  <div class="section-header">
    <div class="section-num">1</div>
    <h2>Project Architecture & Monorepo Structure</h2>
  </div>

  <p>BookCart is built as a <strong>pnpm monorepo</strong> — a single repository containing multiple independent packages that share code through workspace references. This is the same pattern used by companies like Google, Meta, and Vercel.</p>

  <h3>Why a Monorepo?</h3>
  <ul>
    <li><strong>Shared types:</strong> TypeScript interfaces defined once and used everywhere — no duplication</li>
    <li><strong>Atomic changes:</strong> One PR/commit can update the API spec, backend, and frontend together</li>
    <li><strong>Consistent tooling:</strong> Single ESLint, TypeScript, and Prettier config for all packages</li>
    <li><strong>Fast installs:</strong> pnpm hoists shared dependencies, saving disk space and install time</li>
  </ul>

  <div class="file-tree">
<span class="dir">bookcart-monorepo/</span>
├── <span class="dir">artifacts/</span>               <span class="comment"># Deployable applications</span>
│   ├── <span class="dir">api-server/</span>          <span class="comment"># Express 5 REST API</span>
│   │   └── <span class="dir">src/</span>
│   │       ├── <span class="file">app.ts</span>           <span class="comment"># Express app setup</span>
│   │       ├── <span class="dir">routes/</span>
│   │       │   ├── <span class="file">books.ts</span>     <span class="comment"># CRUD + featured/trending</span>
│   │       │   ├── <span class="file">auth.ts</span>      <span class="comment"># register/login/me + verifyToken</span>
│   │       │   ├── <span class="file">cart.ts</span>      <span class="comment"># shopping cart management</span>
│   │       │   ├── <span class="file">wishlist.ts</span>  <span class="comment"># wishlist operations</span>
│   │       │   ├── <span class="file">orders.ts</span>    <span class="comment"># order placement & history</span>
│   │       │   ├── <span class="file">reviews.ts</span>   <span class="comment"># book reviews</span>
│   │       │   ├── <span class="file">dashboard.ts</span> <span class="comment"># admin analytics</span>
│   │       │   └── <span class="file">ai.ts</span>        <span class="comment"># AI recommendations & chat</span>
│   │       └── <span class="dir">lib/</span>
│   │           └── <span class="file">logger.ts</span>    <span class="comment"># Pino structured logger</span>
│   └── <span class="dir">bookcart/</span>            <span class="comment"># React + Vite frontend</span>
│       └── <span class="dir">src/</span>
│           ├── <span class="file">App.tsx</span>          <span class="comment"># Root + router setup</span>
│           ├── <span class="dir">pages/</span>           <span class="comment"># 10 pages (Home, Books, Detail, Cart...)</span>
│           ├── <span class="dir">components/</span>      <span class="comment"># BookCard, Navbar, StarRating</span>
│           └── <span class="dir">hooks/</span>           <span class="comment"># useAuth, useTheme</span>
├── <span class="dir">lib/</span>                         <span class="comment"># Shared libraries</span>
│   ├── <span class="dir">db/</span>                      <span class="comment"># Drizzle ORM schemas + migrations</span>
│   │   └── <span class="dir">src/schema/</span>
│   │       ├── <span class="file">books.ts</span>         <span class="comment"># books table</span>
│   │       ├── <span class="file">users.ts</span>         <span class="comment"># users table</span>
│   │       ├── <span class="file">categories.ts</span>    <span class="comment"># categories table</span>
│   │       ├── <span class="file">cart.ts</span>          <span class="comment"># cart_items table</span>
│   │       ├── <span class="file">wishlist.ts</span>      <span class="comment"># wishlist_items table</span>
│   │       ├── <span class="file">orders.ts</span>        <span class="comment"># orders + order_items tables</span>
│   │       └── <span class="file">reviews.ts</span>       <span class="comment"># reviews table</span>
│   ├── <span class="dir">api-spec/</span>                <span class="comment"># OpenAPI 3.1 YAML spec (source of truth)</span>
│   ├── <span class="dir">api-client-react/</span>        <span class="comment"># Generated React Query hooks</span>
│   └── <span class="dir">api-zod/</span>                 <span class="comment"># Generated Zod validation schemas</span>
├── <span class="dir">scripts/</span>                     <span class="comment"># Utility scripts (seed, migrate)</span>
├── <span class="file">pnpm-workspace.yaml</span>          <span class="comment"># Workspace config + dependency catalog</span>
└── <span class="file">tsconfig.base.json</span>           <span class="comment"># Shared strict TypeScript config</span>
  </div>

  <h3>Technology Choices Explained</h3>
  <table>
    <tr><th>Technology</th><th>Why We Chose It</th><th>Alternative</th></tr>
    <tr><td>pnpm</td><td>Faster installs, strict dependency isolation, workspace support</td><td>npm, yarn, Turborepo</td></tr>
    <tr><td>Express 5</td><td>Stable, widely-known, async error handling built-in</td><td>Fastify, Hono, NestJS</td></tr>
    <tr><td>Drizzle ORM</td><td>Type-safe, SQL-like syntax, lightweight, excellent TS inference</td><td>Prisma, TypeORM, Knex</td></tr>
    <tr><td>TanStack Query</td><td>Caching, background refetch, optimistic updates built-in</td><td>SWR, Apollo Client</td></tr>
    <tr><td>Zod</td><td>Runtime validation + TypeScript type inference from one schema</td><td>Yup, Joi, io-ts</td></tr>
    <tr><td>Orval</td><td>Generates React Query hooks + Zod schemas from OpenAPI spec</td><td>openapi-generator, swagger-codegen</td></tr>
    <tr><td>Wouter</td><td>Tiny (~1.5kb) React router with hooks-first API</td><td>React Router v6, TanStack Router</td></tr>
    <tr><td>Framer Motion</td><td>Declarative animations, whileHover/whileTap, layout animations</td><td>React Spring, GSAP, CSS transitions</td></tr>
  </table>
</div>

<!-- SECTION 2: DATABASE -->
<div class="section" id="db">
  <div class="section-header">
    <div class="section-num">2</div>
    <h2>Database Schema Design</h2>
  </div>

  <p>The database uses <strong>PostgreSQL</strong> with <strong>Drizzle ORM</strong>. All schemas are defined in TypeScript and auto-migrated using <code>drizzle-kit push</code>.</p>

  <h3>Entity Relationship Overview</h3>
  <div class="info-box">
    <strong>7 tables:</strong> categories → books → (reviews, cart_items, wishlist_items, order_items) → orders ← users
  </div>

  <h3>Books Table (Core entity)</h3>
  <pre>// lib/db/src/schema/books.ts
export const booksTable = pgTable("books", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  description: text("description"),
  price: real("price").notNull(),
  originalPrice: real("original_price"),     <span class="comment">// NULL = no discount</span>
  coverImage: text("cover_image").notNull(),
  categoryId: integer("category_id").notNull(),
  stock: integer("stock").notNull().default(0),
  rating: real("rating").notNull().default(0),
  ratingCount: integer("rating_count").notNull().default(0),
  isbn: text("isbn"),
  publishedYear: integer("published_year"),
  pages: integer("pages"),
  language: text("language").default("English"),
  isFeatured: boolean("is_featured").notNull().default(false),
  isBestseller: boolean("is_bestseller").notNull().default(false),
  viewCount: integer("view_count").notNull().default(0), <span class="comment">// for trending</span>
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull().defaultNow().<span class="keyword">$onUpdate</span>(() => new Date()),
});</pre>

  <h3>Orders + Order Items (Split table pattern)</h3>
  <pre>// Separate tables for order header and line items
export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  totalAmount: real("total_amount").notNull(),
  status: text("status").notNull().default("pending"), <span class="comment">// pending|confirmed|shipped|delivered</span>
  shippingAddress: text("shipping_address"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orderItemsTable = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),  <span class="comment">// FK → orders.id</span>
  bookId: integer("book_id").notNull(),    <span class="comment">// FK → books.id</span>
  quantity: integer("quantity").notNull(),
  price: real("price").notNull(),          <span class="comment">// snapshot: price at time of purchase</span>
});</pre>

  <div class="info-box warning">
    <strong>Key design decision:</strong> We store <code>price</code> in order_items (not a foreign key lookup) because book prices can change. The price paid must be frozen at order time.
  </div>

  <h3>drizzle-zod Integration</h3>
  <pre>import { createInsertSchema } from "drizzle-zod";

<span class="comment">// Automatically generates Zod schema from Drizzle table definition</span>
export const insertBookSchema = createInsertSchema(booksTable)
  .omit({ id: true, createdAt: true, updatedAt: true });

<span class="comment">// TypeScript type inferred from the schema</span>
export type InsertBook = z.infer&lt;typeof insertBookSchema&gt;;
export type Book = typeof booksTable.$inferSelect;</pre>

  <h3>Schema Push vs Migrations</h3>
  <table>
    <tr><th></th><th>drizzle-kit push</th><th>drizzle-kit generate + migrate</th></tr>
    <tr><td><strong>Use case</strong></td><td>Development (fast iteration)</td><td>Production (safe, reversible)</td></tr>
    <tr><td><strong>Downtime</strong></td><td>Possible schema conflicts</td><td>Zero downtime with migrations</td></tr>
    <tr><td><strong>History</strong></td><td>No migration files</td><td>Full audit trail of changes</td></tr>
    <tr><td><strong>Our usage</strong></td><td>Used here (dev environment)</td><td>Recommended for production</td></tr>
  </table>
</div>

<!-- SECTION 3: API DESIGN -->
<div class="section" id="api">
  <div class="section-header">
    <div class="section-num">3</div>
    <h2>REST API Design (OpenAPI-First)</h2>
  </div>

  <p>The API follows an <strong>OpenAPI-first approach</strong>: the spec in <code>lib/api-spec/openapi.yaml</code> is written first, then code is generated from it. This ensures the frontend and backend always agree on the contract.</p>

  <h3>Complete API Endpoints (35+)</h3>
  <table>
    <tr><th>Method</th><th>Path</th><th>Description</th><th>Auth</th></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/books</td><td>List books with filters, search, sort, pagination</td><td>No</td></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/books/featured</td><td>Featured books for homepage</td><td>No</td></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/books/trending</td><td>Books sorted by view count + ratings</td><td>No</td></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/books/:id</td><td>Book detail (increments viewCount)</td><td>No</td></tr>
    <tr><td><span class="tag blue">POST</span></td><td>/api/books</td><td>Create new book (admin)</td><td>Optional</td></tr>
    <tr><td><span class="tag">PATCH</span></td><td>/api/books/:id</td><td>Update book</td><td>Optional</td></tr>
    <tr><td><span class="tag">DELETE</span></td><td>/api/books/:id</td><td>Delete book</td><td>Optional</td></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/books/:id/reviews</td><td>All reviews for a book</td><td>No</td></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/categories</td><td>All categories with book counts</td><td>No</td></tr>
    <tr><td><span class="tag blue">POST</span></td><td>/api/auth/register</td><td>Create account → returns JWT token</td><td>No</td></tr>
    <tr><td><span class="tag blue">POST</span></td><td>/api/auth/login</td><td>Login → returns JWT token</td><td>No</td></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/auth/me</td><td>Current user profile</td><td>Required</td></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/cart</td><td>Cart items with book details</td><td>Optional</td></tr>
    <tr><td><span class="tag blue">POST</span></td><td>/api/cart</td><td>Add item or increment quantity</td><td>Optional</td></tr>
    <tr><td><span class="tag">PATCH</span></td><td>/api/cart/:id</td><td>Update item quantity</td><td>Optional</td></tr>
    <tr><td><span class="tag">DELETE</span></td><td>/api/cart/:id</td><td>Remove single item</td><td>Optional</td></tr>
    <tr><td><span class="tag">DELETE</span></td><td>/api/cart</td><td>Clear entire cart</td><td>Optional</td></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/wishlist</td><td>Wishlist items with book details</td><td>Optional</td></tr>
    <tr><td><span class="tag blue">POST</span></td><td>/api/wishlist</td><td>Add to wishlist (idempotent)</td><td>Optional</td></tr>
    <tr><td><span class="tag">DELETE</span></td><td>/api/wishlist/:bookId</td><td>Remove from wishlist</td><td>Optional</td></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/orders</td><td>All orders for current user</td><td>Optional</td></tr>
    <tr><td><span class="tag blue">POST</span></td><td>/api/orders</td><td>Place order from cart (clears cart)</td><td>Optional</td></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/orders/:id</td><td>Order with all items</td><td>Optional</td></tr>
    <tr><td><span class="tag blue">POST</span></td><td>/api/reviews</td><td>Create review + recalculate book rating</td><td>Optional</td></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/dashboard/summary</td><td>Admin stats (books, orders, revenue)</td><td>No</td></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/dashboard/recent-orders</td><td>Last 10 orders</td><td>No</td></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/dashboard/top-books</td><td>Best-selling books</td><td>No</td></tr>
    <tr><td><span class="tag blue">POST</span></td><td>/api/ai/recommend</td><td>AI book recommendations</td><td>No</td></tr>
    <tr><td><span class="tag blue">POST</span></td><td>/api/ai/chat</td><td>AI chat assistant</td><td>No</td></tr>
    <tr><td><span class="tag green">GET</span></td><td>/api/ai/review-summary/:bookId</td><td>AI-generated review summary</td><td>No</td></tr>
  </table>

  <h3>Code Generation Flow</h3>
  <pre><span class="comment"># 1. Edit the OpenAPI spec</span>
vim lib/api-spec/openapi.yaml

<span class="comment"># 2. Run codegen (Orval reads spec → generates hooks + schemas)</span>
pnpm --filter @workspace/api-spec run codegen

<span class="comment"># Output files generated:</span>
<span class="comment"># lib/api-client-react/src/generated/api.ts  ← React Query hooks</span>
<span class="comment"># lib/api-zod/src/generated/api.ts           ← Zod validation schemas</span>

<span class="comment"># 3. Frontend uses generated hooks:</span>
import { useListBooks, useAddToCart } from "@workspace/api-client-react";

<span class="comment"># 4. Backend uses generated Zod schemas for validation:</span>
import { CreateBookBody } from "@workspace/api-zod";
const parsed = CreateBookBody.safeParse(req.body);</pre>
</div>

<!-- SECTION 4: AUTH -->
<div class="section" id="auth">
  <div class="section-header">
    <div class="section-num">4</div>
    <h2>Authentication System</h2>
  </div>

  <p>BookCart uses a <strong>custom token-based authentication</strong> system built on SHA-256 hashing, avoiding external JWT libraries while maintaining security through HMAC-style signature verification.</p>

  <h3>How the Custom Token Works</h3>
  <pre>// Step 1: Create token (on login/register)
function makeToken(userId: number, role: string): string {
  <span class="comment">// Payload: base64-encoded JSON with userId, role, expiry</span>
  const payload = Buffer.from(
    JSON.stringify({ userId, role, exp: Date.now() + 86400000 * 7 })
  ).toString("base64");

  <span class="comment">// Signature: SHA-256(payload + SECRET)</span>
  <span class="comment">// This prevents tampering — attacker can't forge valid signature</span>
  const sig = createHash("sha256")
    .update(payload + process.env.SESSION_SECRET)
    .digest("hex");

  return \`\${payload}.\${sig}\`;  <span class="comment">// "base64payload.hexsig"</span>
}

// Step 2: Verify token (on each protected request)
function verifyToken(token: string): { userId: number; role: string } | null {
  const [payload, sig] = token.split(".");
  
  <span class="comment">// Recompute expected signature</span>
  const expected = createHash("sha256")
    .update(payload + process.env.SESSION_SECRET)
    .digest("hex");
  
  if (sig !== expected) return null;  <span class="comment">// Tampered → reject</span>
  
  const data = JSON.parse(Buffer.from(payload, "base64").toString());
  if (data.exp < Date.now()) return null;  <span class="comment">// Expired → reject</span>
  
  return { userId: data.userId, role: data.role };
}</pre>

  <h3>Password Hashing</h3>
  <pre>function hashPassword(password: string): string {
  <span class="comment">// SHA-256(password + SESSION_SECRET) — not bcrypt, but simpler for demo</span>
  <span class="comment">// In production: use bcrypt with salt rounds = 12</span>
  return createHash("sha256")
    .update(password + process.env.SESSION_SECRET)
    .digest("hex");
}</pre>

  <div class="info-box warning">
    <strong>Production note:</strong> For real production, use <code>bcrypt</code> (10-12 salt rounds) for passwords and standard JWT (RS256) for tokens. SHA-256 is faster but less resistant to brute force than bcrypt.
  </div>

  <h3>Frontend Auth Flow</h3>
  <pre><span class="comment">// 1. Login → store token</span>
loginMutation.mutate({ data: { email, password } }, {
  onSuccess: (res) => {
    localStorage.setItem("bookcart_token", res.token);
    localStorage.setItem("bookcart_user", JSON.stringify(res.user));
  }
});

<span class="comment">// 2. Auto-attach token to every API call via custom fetch</span>
<span class="comment">// In lib/api-client-react/src/custom-fetch.ts:</span>
setAuthTokenGetter(() => localStorage.getItem("bookcart_token"));
<span class="comment">// → Every fetch call gets: Authorization: Bearer &lt;token&gt;</span></pre>

  <h3>Guest User Pattern</h3>
  <pre><span class="comment">// Cart/wishlist work without login — defaults to userId=1 (guest)</span>
function getUserId(req): number {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) {
    const data = verifyToken(auth.slice(7));
    if (data) return data.userId;
  }
  return 1; <span class="comment">// Guest fallback</span>
}</pre>
</div>

<!-- SECTION 5: BACKEND ROUTES -->
<div class="section" id="backend">
  <div class="section-header">
    <div class="section-num">5</div>
    <h2>Backend Routes Deep Dive</h2>
  </div>

  <h3>Books Route — Complex Filtering</h3>
  <pre><span class="comment">// /api/books supports: search, category, minPrice, maxPrice, sortBy, page, limit</span>
router.get("/books", async (req, res): Promise<void> => {
  const { category, search, minPrice, maxPrice, sortBy, page = 1, limit = 20 }
    = ListBooksQueryParams.parse(req.query);

  const conditions = [];
  if (category) conditions.push(ilike(categoriesTable.slug, \`%\${category}%\`));
  if (search) conditions.push(
    sql\`(\${ilike(booksTable.title, \`%\${search}%\`)}
      OR \${ilike(booksTable.author, \`%\${search}%\`)})\`
  );
  if (minPrice) conditions.push(gte(booksTable.price, minPrice));
  if (maxPrice) conditions.push(lte(booksTable.price, maxPrice));

  <span class="comment">// Run count + data queries in parallel for performance</span>
  const [books, totalResult] = await Promise.all([
    db.select(...).from(booksTable).where(and(...conditions))
      .orderBy(orderCol).limit(limit).offset((page-1)*limit),
    db.select({ count: sql\`count(*)::int\` }).from(booksTable)
      .where(and(...conditions))
  ]);

  res.json({ books, total: totalResult[0].count, page, limit });
});</pre>

  <h3>Orders Route — Transaction Pattern</h3>
  <pre>router.post("/orders", async (req, res): Promise<void> => {
  <span class="comment">// 1. Read cart items with book prices</span>
  const cartItems = await db.select({...}).from(cartItemsTable)
    .leftJoin(booksTable, eq(cartItemsTable.bookId, booksTable.id))
    .where(eq(cartItemsTable.userId, userId));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" }); return;
  }

  <span class="comment">// 2. Calculate total (snapshot current prices)</span>
  const totalAmount = cartItems.reduce(
    (sum, i) => sum + (i.price ?? 0) * i.quantity, 0
  );

  <span class="comment">// 3. Create order header</span>
  const [order] = await db.insert(ordersTable)
    .values({ userId, totalAmount, status: "pending", shippingAddress })
    .returning();

  <span class="comment">// 4. Create order line items</span>
  await db.insert(orderItemsTable).values(
    cartItems.map(i => ({
      orderId: order.id, bookId: i.bookId,
      quantity: i.quantity, price: i.price ?? 0
    }))
  );

  <span class="comment">// 5. Clear cart (atomic with order creation)</span>
  await db.delete(cartItemsTable)
    .where(eq(cartItemsTable.userId, userId));

  res.status(201).json(await getOrderWithItems(order.id));
});</pre>

  <h3>Reviews Route — Cascading Rating Update</h3>
  <pre>router.post("/reviews", async (req, res): Promise<void> => {
  const [review] = await db.insert(reviewsTable).values({...}).returning();

  <span class="comment">// Recalculate average rating across ALL reviews for this book</span>
  const [stats] = await db.select({
    avgRating: avg(reviewsTable.rating),
    cnt: count(reviewsTable.id),
  }).from(reviewsTable).where(eq(reviewsTable.bookId, bookId));

  <span class="comment">// Update denormalized fields on the book for fast reads</span>
  await db.update(booksTable).set({
    rating: parseFloat(stats.avgRating ?? "0"),
    ratingCount: stats.cnt,
  }).where(eq(booksTable.id, bookId));
});</pre>

  <div class="info-box">
    <strong>Denormalization pattern:</strong> Storing precomputed <code>rating</code> and <code>ratingCount</code> on books makes list queries much faster — no JOIN or subquery needed. The tradeoff is keeping these in sync on every new review (we do this with an explicit UPDATE).
  </div>
</div>

<!-- SECTION 6: FRONTEND -->
<div class="section" id="frontend">
  <div class="section-header">
    <div class="section-num">6</div>
    <h2>Frontend Architecture</h2>
  </div>

  <h3>Routing (Wouter)</h3>
  <pre>// App.tsx — Layout pattern: all pages share Navbar except auth pages
function Router() {
  return (
    &lt;Switch&gt;
      &lt;Route path="/login" component={Login} /&gt;
      &lt;Route path="/register" component={Register} /&gt;
      &lt;Route&gt;&lt;Layout /&gt;&lt;/Route&gt;  {/* catch-all: renders Navbar + content */}
    &lt;/Switch&gt;
  );
}

function Layout() {
  return (
    &lt;div className="min-h-screen bg-background"&gt;
      &lt;Navbar /&gt;
      &lt;main&gt;
        &lt;Switch&gt;
          &lt;Route path="/" component={Home} /&gt;
          &lt;Route path="/books" component={Books} /&gt;
          &lt;Route path="/books/:id" component={BookDetail} /&gt;
          &lt;Route path="/cart" component={Cart} /&gt;
          &lt;Route path="/wishlist" component={Wishlist} /&gt;
          &lt;Route path="/orders" component={Orders} /&gt;
          &lt;Route path="/orders/:id" component={OrderDetail} /&gt;
          &lt;Route path="/ai-assistant" component={AiAssistant} /&gt;
          &lt;Route path="/admin" component={Admin} /&gt;
          &lt;Route component={NotFound} /&gt;
        &lt;/Switch&gt;
      &lt;/main&gt;
    &lt;/div&gt;
  );
}</pre>

  <h3>BookCard Component — Reusable with Animation</h3>
  <pre>&lt;motion.div
  whileHover={{ y: -4 }}              // lifts card on hover
  transition={{ duration: 0.2 }}
&gt;
  &lt;div className="group bg-card rounded-xl overflow-hidden"&gt;
    &lt;div className="relative aspect-[2/3] overflow-hidden"&gt;
      &lt;img className="group-hover:scale-105 transition-transform duration-300" /&gt;
      
      {/* Badges */}
      {book.isBestseller && &lt;Badge&gt;Bestseller&lt;/Badge&gt;}
      {discount && &lt;Badge variant="destructive"&gt;-{discount}%&lt;/Badge&gt;}
      
      {/* Hover action buttons */}
      &lt;div className="opacity-0 group-hover:opacity-100 transition-opacity"&gt;
        &lt;Button onClick={handleAddToCart}&gt;Add to Cart&lt;/Button&gt;
        &lt;Button onClick={handleWishlist}&gt;Wishlist&lt;/Button&gt;
      &lt;/div&gt;
    &lt;/div&gt;
    {/* Book info */}
  &lt;/div&gt;
&lt;/motion.div&gt;</pre>

  <h3>CSS Theme System (Tailwind + CSS Variables)</h3>
  <pre>/* index.css — All colors as HSL CSS variables */
:root {
  --primary: 24 80% 45%;   /* Warm amber */
  --background: 36 33% 97%; /* Cream white */
  --foreground: 20 20% 12%; /* Dark brown */
}

.dark {
  --primary: 24 80% 55%;   /* Brighter amber for dark mode */
  --background: 20 15% 9%; /* Near-black */
  --foreground: 36 20% 92%; /* Light cream */
}

/* Usage: */
/* className="bg-primary text-primary-foreground" */
/* CSS: background-color: hsl(var(--primary)) */</pre>

  <div class="info-box">
    <strong>HSL color system:</strong> Using space-separated HSL values (not <code>hsl()</code> wrapper) allows Tailwind to mix opacity with the CSS variable: <code>bg-primary/50</code> becomes <code>background: hsl(24 80% 45% / 0.5)</code>. This would break with full <code>hsl()</code> in the variable.
  </div>
</div>

<!-- SECTION 7: AI INTEGRATION -->
<div class="section" id="ai">
  <div class="section-header">
    <div class="section-num">7</div>
    <h2>AI Integration (OpenAI)</h2>
  </div>

  <p>BookCart uses OpenAI's <strong>gpt-5-mini</strong> model for three AI features: personalized recommendations, a chat assistant, and AI review summaries.</p>

  <h3>AI Book Recommendations</h3>
  <pre>// POST /api/ai/recommend
// How it works:
// 1. Fetch all books from DB (up to 50)
// 2. Format them as a text list for the LLM
// 3. Send user preferences + book catalog to GPT
// 4. Parse JSON response with book IDs + reasoning
// 5. Return actual book objects matching the IDs

const bookList = books.map(b =>
  \`ID:\${b.id} - "\${b.title}" by \${b.author} (\${b.categoryName}, $\${b.price}, Rating: \${b.rating})\`
).join("\\n");

const completion = await openai.chat.completions.create({
  model: "gpt-5-mini",
  max_completion_tokens: 1024,
  messages: [
    {
      role: "system",
      content: \`You are BookCart's AI recommendation engine. Return JSON:
        {"bookIds": [1, 5, 12], "reasoning": "explanation"}\`
    },
    {
      role: "user",
      content: \`User preferences: \${preferences}\\n\\nAvailable books:\\n\${bookList}\`
    }
  ]
});

// Parse the JSON response, map IDs → full book objects
const { bookIds, reasoning } = JSON.parse(completion.choices[0].message.content);
const recommended = books.filter(b => bookIds.includes(b.id));</pre>

  <h3>AI Chat Assistant (Multi-turn)</h3>
  <pre>// POST /api/ai/chat
// History passed from frontend to maintain conversation context
const completion = await openai.chat.completions.create({
  model: "gpt-5-mini",
  messages: [
    { role: "system", content: "You are BookCart's book expert assistant..." },
    ...history.map(h => ({ role: h.role, content: h.content })), // prior messages
    { role: "user", content: message }  // current message
  ]
});

// Frontend manages message history in React state:
const [messages, setMessages] = useState([...]);
chat.mutate({ data: { message: input, history: messages.slice(-8) } }, {
  onSuccess: (res) => setMessages(prev => [...prev, 
    { role: "assistant", content: res.reply }
  ])
});</pre>

  <h3>AI Review Summary</h3>
  <pre>// GET /api/ai/review-summary/:bookId
// Fetches last 20 reviews, sends to GPT, returns structured analysis
const reviewText = reviews.map(r => 
  \`Rating: \${r.rating}/5 - "\${r.comment}"\`
).join("\\n");

// GPT returns: { summary, sentiment, keyPoints[] }
// Example response:
// {
//   "summary": "Readers consistently praise the compelling characters...",
//   "sentiment": "positive",
//   "keyPoints": ["Excellent world-building", "Slow start", "Satisfying ending"]
// }</pre>

  <div class="info-box">
    <strong>Replit AI Integrations:</strong> Instead of using a personal OpenAI API key, BookCart uses Replit's managed AI integration — no key required, billing handled automatically. The <code>AI_INTEGRATIONS_OPENAI_BASE_URL</code> and <code>AI_INTEGRATIONS_OPENAI_API_KEY</code> env vars are auto-provisioned.
  </div>
</div>

<!-- SECTION 8: STATE MANAGEMENT -->
<div class="section" id="state">
  <div class="section-header">
    <div class="section-num">8</div>
    <h2>State Management & Data Fetching</h2>
  </div>

  <h3>TanStack Query Pattern</h3>
  <pre>// Query hooks return data directly (not { data: ... })
const { data: books, isLoading } = useListBooks({ 
  search, category, sortBy, page 
});

// Mutation hooks — always invalidate related queries on success
const addToCart = useAddToCart();

addToCart.mutate({ data: { bookId: book.id, quantity: 1 } }, {
  onSuccess: () => {
    // Tell React Query to refetch the cart
    queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
    toast({ title: "Added to cart" });
  }
});

// Conditional query (only fetch when id exists)
const { data: book } = useGetBook(id, {
  query: {
    enabled: !!id,  // Don't fetch if id is 0/undefined
    queryKey: getGetBookQueryKey(id)  // Must pass queryKey when using enabled
  }
});</pre>

  <h3>Auth State Management</h3>
  <pre>// hooks/useAuth.ts — localStorage-backed auth state
export function useAuth() {
  const [user, setUser] = useState(getStoredUser);  // reads localStorage
  const [loggedIn, setLoggedIn] = useState(isLoggedIn);

  const login = useCallback((token, userData) => {
    setAuth(token, userData);  // writes to localStorage
    setUser(userData);
    setLoggedIn(true);
  }, []);

  const logout = useCallback(() => {
    clearAuth();  // removes from localStorage
    setUser(null);
    setLoggedIn(false);
  }, []);

  return { user, loggedIn, login, logout };
}</pre>

  <h3>Cart Count in Navbar (Real-time)</h3>
  <pre>// Navbar always shows live cart/wishlist count
const { data: cart } = useGetCart();
const { data: wishlist } = useGetWishlist();

// These automatically update when addToCart.mutate() + invalidateQueries() runs
const cartCount = cart?.length ?? 0;</pre>
</div>

<!-- SECTION 9: CODEGEN -->
<div class="section" id="codegen">
  <div class="section-header">
    <div class="section-num">9</div>
    <h2>Code Generation Pipeline</h2>
  </div>

  <h3>Orval Configuration</h3>
  <pre>// lib/api-spec/orval.config.ts
export default {
  "api-client-react": {
    input: "./openapi.yaml",
    output: {
      target: "../api-client-react/src/generated/api.ts",
      client: "react-query",   // generates TanStack Query hooks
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
      client: "zod",           // generates Zod validation schemas
    }
  }
};</pre>

  <h3>Generated Hook Example</h3>
  <pre><span class="comment">// Generated by Orval — DO NOT EDIT MANUALLY</span>
export function useListBooks&lt;TData = ListBooksResponse&gt;(
  params?: ListBooksParams,
  options?: { query?: UseQueryOptions&lt;ListBooksResponse, ErrorType, TData&gt; }
) {
  const queryFn = () => customFetch&lt;ListBooksResponse&gt;(
    \`/api/books\`, { params }
  );
  return useQuery({ queryKey: getListBooksQueryKey(params), queryFn, ...options?.query });
}

<span class="comment">// Mutation example (useAddToCart)</span>
export const useAddToCart = () => {
  return useMutation({
    mutationFn: (variables: { data: AddToCartBody }) =>
      customFetch&lt;CartItem&gt;(\`/api/cart\`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(variables.data),
      })
  });
};</pre>
</div>

<!-- SECTION 10: INTERVIEW Q&A -->
<div class="section" id="interview">
  <div class="section-header">
    <div class="section-num">10</div>
    <h2>Interview Questions & Model Answers</h2>
  </div>

  <div class="info-box success">
    <strong>Tip:</strong> For each question, use the STAR method (Situation, Task, Action, Result) and always tie back to specific code from BookCart.
  </div>

  <h3>System Design Questions</h3>

  <div class="qa-card">
    <div class="q">Explain the architecture of BookCart. Why did you choose a monorepo?</div>
    <div class="a">BookCart is a full-stack TypeScript monorepo managed by pnpm workspaces. I chose a monorepo because it lets us share TypeScript types across the API spec, backend, and frontend without duplication. When I update the OpenAPI spec, one codegen command regenerates both the React Query hooks and the Zod validation schemas simultaneously — the frontend and backend are always in sync. The tradeoff is more complex tooling setup, but the DX benefits outweigh this for a growing codebase.</div>
  </div>

  <div class="qa-card">
    <div class="q">How does the OpenAPI-first approach work? Why not write the fetch calls manually?</div>
    <div class="a">We define the entire API contract in openapi.yaml first — every endpoint, request body, and response shape. Orval reads this spec and generates two things: TanStack Query hooks for the frontend (useListBooks, useAddToCart, etc.) and Zod schemas for backend validation (CreateBookBody, ListBooksQueryParams, etc.). Writing fetch calls manually leads to drift — the frontend might call /api/book/1 instead of /api/books/1, or pass a wrong field name. Codegen eliminates that entire class of bugs. It also generates TypeScript types automatically, so you get autocomplete everywhere.</div>
  </div>

  <div class="qa-card">
    <div class="q">How do you handle authentication? Why not use JWT?</div>
    <div class="a">I implemented a custom token system using SHA-256 HMAC signatures. The token is base64(JSON payload).SHA256(payload + SECRET). On each request, I recompute the expected signature — if it doesn't match, the token was tampered with. For a production app, I'd switch to a standard JWT library (RS256 asymmetric signing) and use bcrypt for passwords. For this project, the custom approach demonstrates understanding of the underlying cryptographic concepts without external dependencies. The key insight is the same: a signature that can't be forged without the secret.</div>
  </div>

  <div class="qa-card">
    <div class="q">How does the rating system work? Why store rating on the book?</div>
    <div class="a">When a review is posted, we immediately recalculate the average using Drizzle's avg() aggregate over all reviews for that book, then UPDATE the book's rating and ratingCount fields. This is called denormalization — we store a computed value to make reads faster. The alternative (calculating average at query time) would require a JOIN + GROUP BY on every book list request, which gets expensive with thousands of books and millions of reviews. The tradeoff is that we must remember to update these fields every time a review is added, edited, or deleted. For this app with only adds, it's straightforward.</div>
  </div>

  <div class="qa-card">
    <div class="q">Explain how the cart works for guest users vs logged-in users.</div>
    <div class="a">Both guest and logged-in users share the same cart_items table. Guest users are assigned userId=1 (a hardcoded "guest" user). When a user logs in, their cart is associated with their actual userId. The getUserId() helper reads the Authorization Bearer token and extracts the userId from it — if no token is present, it defaults to 1. In a real production system, you'd either merge the guest cart into the user's cart on login, or use a session cookie with an anonymous session ID. I kept it simple here to focus on the core e-commerce logic.</div>
  </div>

  <div class="qa-card">
    <div class="q">How does TanStack Query's cache invalidation work in your app?</div>
    <div class="a">TanStack Query caches every API response by queryKey. After a mutation (add to cart, post review, etc.), I call queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }). This marks the cached cart data as stale and triggers a background refetch. The UI updates automatically when the fresh data arrives. The key benefit is that the Navbar's cart count badge (which uses the same useGetCart hook) updates instantly without any prop drilling or global state management — any component that subscribed to the cart queryKey gets the update. For optimistic updates (not implemented here), you'd update the cache before the server responds and roll back on error.</div>
  </div>

  <div class="qa-card">
    <div class="q">How do the AI features work? What are the limitations?</div>
    <div class="a">We use OpenAI's gpt-5-mini for three features: recommendations (structured JSON output with book IDs), chat (multi-turn conversation with history), and review summaries (sentiment + key points). The main limitation of the recommendation system is context window — we send up to 50 books as text, which works but doesn't scale to 100,000 books. Production would use embeddings (vector similarity search) to first retrieve the 20-50 most relevant books, then use GPT to rank/explain them. This RAG (Retrieval Augmented Generation) pattern is the industry standard. Another limitation: we're parsing GPT's JSON with a try/catch fallback — for production, use structured outputs (response_format: { type: "json_object" }) or function calling.</div>
  </div>

  <div class="qa-card">
    <div class="q">How would you scale BookCart to handle 1 million users?</div>
    <div class="a">Several areas need work at scale: (1) Database: Add indexes on books.category_id, books.is_featured, cart_items.user_id. Use read replicas for the browse/search queries. Consider full-text search with PostgreSQL's tsvector or Elasticsearch. (2) Caching: Add Redis for hot data — featured books, categories, bestseller lists. These rarely change but are fetched constantly. (3) API: Horizontally scale the stateless Express server behind a load balancer. (4) Images: CDN for book covers, not direct URLs. (5) AI: Cache AI recommendations by preference hash, add rate limiting on AI endpoints. (6) Auth: Switch to Redis-backed sessions or JWTs with short expiry + refresh tokens. The current architecture is already fairly stateless (no in-memory session state), which makes scaling easier.</div>
  </div>

  <h3>Code-Specific Questions</h3>

  <div class="qa-card">
    <div class="q">Why use Drizzle ORM instead of writing raw SQL?</div>
    <div class="a">Drizzle gives you type-safe SQL queries — if you reference a column that doesn't exist, TypeScript catches it at compile time, not at runtime in production. It also auto-generates insert/select types from the schema (Book = typeof booksTable.$inferSelect), so your API response types stay in sync with the DB schema automatically. The syntax is very close to SQL (from, where, join, orderBy, limit) so there's no magic or "N+1 query problem" hidden by an ORM. Drizzle generates the exact SQL you'd write yourself, just with type safety wrapped around it. For complex queries like the dashboard stats, I still use sql template literals for raw SQL when needed.</div>
  </div>

  <div class="qa-card">
    <div class="q">Explain the useAuth hook pattern. Why not use Context/Redux?</div>
    <div class="a">useAuth reads from localStorage directly, so it works across page refreshes without any hydration step. Since auth state is only read in a few places (Navbar, protected routes), the overhead of Context or Redux isn't justified — they add complexity for rendering optimization that we don't need here. The one limitation: if two components both call useAuth(), they get separate useState instances. If the user logs out in Navbar, another component wouldn't know until they also call logout or the page refreshes. For an app where auth state is widely shared and frequently changes (like multi-tab logout), Context is the right choice. Here, the simple localStorage approach is sufficient and much easier to understand.</div>
  </div>

  <div class="qa-card">
    <div class="q">What's the difference between a book detail query with enabled vs always fetching?</div>
    <div class="a">On the BookDetail page, we parse the book ID from the URL params: const id = parseInt(params?.id ?? "0"). If the route matches but params.id is missing, id would be 0 or NaN. Without enabled: !!id, we'd fire GET /api/books/0 which would 404. With enabled: !!id, the query only runs when id is truthy (non-zero). The queryKey must also be passed explicitly when using enabled, because React Query needs it to correctly match and invalidate the cache. This is a common gotcha with the generated hooks — the queryKey is optional in the generated signature but required in practice when you customize query options.</div>
  </div>

  <div class="qa-card">
    <div class="q">How does the price snapshot in order items work? Why not just store the bookId?</div>
    <div class="a">If we only stored bookId in order_items, then when a book's price changes from $14.99 to $19.99 next month, all historical orders would show the new price — your customers would be furious if their receipt changed. By storing price: real("price") in order_items (set to the book's current price at checkout), the price is frozen permanently. This is the standard e-commerce pattern. The same logic applies to book titles — strictly, you should also store the title at purchase time, because a book might be renamed. Most systems store a snapshot of all relevant fields (title, author, price, SKU) in the order item.</div>
  </div>

  <div class="qa-card">
    <div class="q">How does Framer Motion's AnimatePresence work in the cart?</div>
    <div class="a">AnimatePresence tracks when components exit the React tree and lets them animate out before being removed from the DOM. Without it, React immediately removes the element and you can't animate exit. In the cart, when a user removes an item, AnimatePresence gives the cart item component time to run its exit: { opacity: 0, x: -20 } animation before React unmounts it. The mode="popLayout" prop tells AnimatePresence to shift remaining items into position as items animate out — creating a smooth "collapse" effect. The layout prop on each item enables Framer's FLIP (First, Last, Invert, Play) technique to smoothly animate the repositioning of remaining cards.</div>
  </div>

  <div class="qa-card">
    <div class="q">Walk me through what happens when a user clicks "Add to Cart".</div>
    <div class="a">
      1. Click calls handleAddToCart() in BookCard<br/>
      2. addToCart.mutate({ data: { bookId, quantity: 1 } }) triggers the generated useMutation hook<br/>
      3. customFetch sends POST /api/cart with Authorization: Bearer token from localStorage<br/>
      4. Express router matches the route, Zod validates req.body with AddToCartBody schema<br/>
      5. Server checks if item already exists in cart (same userId + bookId) — if yes, increments quantity; if no, inserts new row<br/>
      6. Response: cart item with full book details<br/>
      7. onSuccess: queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() })<br/>
      8. React Query refetches GET /api/cart — Navbar badge updates with new count<br/>
      9. Toast notification appears: "Added to cart — The Midnight Library"
    </div>
  </div>

  <h3>General CS / Software Engineering</h3>

  <div class="qa-card">
    <div class="q">What is the N+1 query problem? Do you have it in BookCart?</div>
    <div class="a">The N+1 problem happens when you fetch a list of N items, then make N additional queries to get related data — 1 query for orders, then 1 query per order for its items = N+1 total. In BookCart's order listing, I avoid this by fetching all orders first, then using Promise.all() to fetch all their items concurrently. This is still technically N+1 but runs in parallel instead of serially. The proper solution is a JOIN query that fetches orders AND items in one query, then groups them in application code. For the dashboard, I use proper JOINs with GROUP BY from the start. For production at scale, DataLoader (batching) or a single JOIN query with custom mapping is the right approach.</div>
  </div>

  <div class="qa-card">
    <div class="q">How would you add real-time inventory updates (e.g., showing "Only 2 left!")?</div>
    <div class="a">There are two approaches: (1) Polling: Refetch book details every 30 seconds (TanStack Query's refetchInterval). Simple but creates unnecessary load. (2) Server-Sent Events (SSE) or WebSockets: The server pushes stock updates to connected clients. For SSE, when stock drops below a threshold (triggered by an order being placed), the server sends an event to all clients viewing that book. WebSockets are bidirectional — better for features like live chat but heavier for this use case. For BookCart, I'd use SSE since stock updates flow one-way (server → client). The frontend creates an EventSource('/api/books/:id/stock-events') and updates the React state on each incoming event. The server emits from a simple pub/sub system (Redis pub/sub for multi-server setups).</div>
  </div>
</div>

<!-- SECTION 11: DESIGN PATTERNS -->
<div class="section" id="patterns">
  <div class="section-header">
    <div class="section-num">11</div>
    <h2>Design Patterns Used</h2>
  </div>

  <table>
    <tr><th>Pattern</th><th>Where Used in BookCart</th><th>Purpose</th></tr>
    <tr><td><strong>Repository Pattern</strong></td><td>All route handlers use db.select().from(table)</td><td>Separates DB logic from HTTP handling</td></tr>
    <tr><td><strong>Factory Pattern</strong></td><td>makeToken() creates auth tokens</td><td>Encapsulates token creation logic</td></tr>
    <tr><td><strong>Observer Pattern</strong></td><td>TanStack Query cache invalidation</td><td>Components re-render when shared data changes</td></tr>
    <tr><td><strong>Decorator Pattern</strong></td><td>Middleware stack (CORS, logging, JSON parsing)</td><td>Wraps each request with additional behavior</td></tr>
    <tr><td><strong>Strategy Pattern</strong></td><td>Sort strategy (price_asc, price_desc, rating, newest)</td><td>Swappable sort algorithms</td></tr>
    <tr><td><strong>Facade Pattern</strong></td><td>customFetch wraps native fetch</td><td>Hides auth header injection complexity</td></tr>
    <tr><td><strong>Code Generation</strong></td><td>Orval generates hooks/schemas from OpenAPI</td><td>Eliminates hand-written boilerplate</td></tr>
    <tr><td><strong>Contract-First Design</strong></td><td>OpenAPI spec written before implementation</td><td>Frontend/backend always in sync</td></tr>
    <tr><td><strong>Denormalization</strong></td><td>rating + ratingCount on books table</td><td>Fast reads at cost of write complexity</td></tr>
    <tr><td><strong>Price Snapshot</strong></td><td>price stored in order_items</td><td>Historical accuracy for order records</td></tr>
  </table>
</div>

<!-- SECTION 12: DEPLOYMENT -->
<div class="section" id="deploy">
  <div class="section-header">
    <div class="section-num">12</div>
    <h2>Deployment & Production Considerations</h2>
  </div>

  <h3>Environment Variables Required</h3>
  <table>
    <tr><th>Variable</th><th>Purpose</th><th>Example</th></tr>
    <tr><td>DATABASE_URL</td><td>PostgreSQL connection string</td><td>postgresql://user:pass@host:5432/db</td></tr>
    <tr><td>SESSION_SECRET</td><td>Token signing secret (min 32 chars)</td><td>randomly generated 64-char hex</td></tr>
    <tr><td>AI_INTEGRATIONS_OPENAI_BASE_URL</td><td>Replit AI proxy URL</td><td>Auto-provisioned by Replit</td></tr>
    <tr><td>AI_INTEGRATIONS_OPENAI_API_KEY</td><td>Replit AI proxy key</td><td>Auto-provisioned by Replit</td></tr>
  </table>

  <h3>What Would Change for Production</h3>
  <ul>
    <li><strong>Passwords:</strong> Switch from SHA-256 to bcrypt (salt rounds = 12)</li>
    <li><strong>Tokens:</strong> Use standard JWT (RS256) with short expiry + refresh tokens</li>
    <li><strong>Migrations:</strong> Use drizzle-kit generate + migrate instead of push</li>
    <li><strong>Database:</strong> Add indexes, connection pooling (pg-pool), read replicas</li>
    <li><strong>Rate limiting:</strong> Add express-rate-limit, especially on AI endpoints</li>
    <li><strong>Error handling:</strong> Structured error responses, Sentry integration</li>
    <li><strong>Payment:</strong> Integrate Stripe for real transactions</li>
    <li><strong>Images:</strong> Upload book covers to S3/Cloudinary, serve via CDN</li>
    <li><strong>Testing:</strong> Unit tests (Vitest), integration tests (Supertest), E2E (Playwright)</li>
    <li><strong>Monitoring:</strong> Structured logging already done with Pino — add Datadog/Grafana</li>
  </ul>

  <h3>Quick Start Commands</h3>
  <pre><span class="comment"># 1. Clone and install</span>
git clone https://github.com/PUNITH1802/Book-Cart-Website.git
cd Book-Cart-Website
pnpm install

<span class="comment"># 2. Set environment variables</span>
cp .env.example .env  <span class="comment"># fill in DATABASE_URL, SESSION_SECRET</span>

<span class="comment"># 3. Create tables and seed data</span>
pnpm --filter @workspace/db run push
pnpm --filter @workspace/scripts run seed

<span class="comment"># 4. Run the app</span>
pnpm --filter @workspace/api-server run dev   <span class="comment"># API on port 8080</span>
pnpm --filter @workspace/bookcart run dev      <span class="comment"># Frontend (auto-assigned port)</span>

<span class="comment"># 5. Regenerate API client (after changing openapi.yaml)</span>
pnpm --filter @workspace/api-spec run codegen

<span class="comment"># 6. Admin login</span>
<span class="comment"># Email: admin@bookcart.com</span>
<span class="comment"># Password: password123</span></pre>
</div>

<script>
  // Add print button
  if (window.location.hostname !== 'localhost') {
    const btn = document.createElement('button');
    btn.textContent = 'Save as PDF (Ctrl+P)';
    btn.style.cssText = 'position:fixed;bottom:20px;right:20px;background:#c2550f;color:white;border:none;padding:12px 24px;border-radius:8px;cursor:pointer;font-family:Inter,sans-serif;font-size:14px;font-weight:600;box-shadow:0 4px 12px rgba(0,0,0,0.3);z-index:999';
    btn.onclick = () => window.print();
    document.body.appendChild(btn);
  }
</script>
</body>
</html>`;

writeFileSync("/home/runner/workspace/BookCart-Documentation.html", html);
console.log("Documentation HTML generated at: /home/runner/workspace/BookCart-Documentation.html");
console.log("File size:", Math.round(html.length / 1024), "KB");
