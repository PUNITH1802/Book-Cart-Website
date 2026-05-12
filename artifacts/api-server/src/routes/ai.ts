import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, booksTable, categoriesTable, reviewsTable } from "@workspace/db";
import { GetAiRecommendationsBody, AiChatBody, GetReviewSummaryParams } from "@workspace/api-zod";
import OpenAI from "openai";
import { logger } from "../lib/logger";

const router: IRouter = Router();

function getOpenAI() {
  return new OpenAI({
    baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY ?? "placeholder",
  });
}

router.post("/ai/recommend", async (req, res): Promise<void> => {
  const parsed = GetAiRecommendationsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { preferences } = parsed.data;

  // Fetch all books to provide context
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
    .limit(50);

  const bookList = books.map(b => `ID:${b.id} - "${b.title}" by ${b.author} (${b.categoryName ?? "General"}, $${b.price}, Rating: ${b.rating})`).join("\n");

  const openai = getOpenAI();
  const completion = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 1024,
    messages: [
      {
        role: "system",
        content: `You are BookCart's AI recommendation engine. Given a user's preferences, recommend the best matching books from the catalog and explain why. Return JSON with exactly this shape: {"bookIds": [number, ...], "reasoning": "string"}. Only include IDs from the provided catalog.`,
      },
      {
        role: "user",
        content: `User preferences: ${preferences}\n\nAvailable books:\n${bookList}\n\nRecommend the 3-5 best matches and explain your reasoning.`,
      },
    ],
  });

  let bookIds: number[] = [];
  let reasoning = "Based on your preferences, here are books you might enjoy.";

  try {
    const raw = completion.choices[0]?.message?.content ?? "{}";
    const json = JSON.parse(raw.replace(/```json\n?|\n?```/g, ""));
    bookIds = json.bookIds ?? [];
    reasoning = json.reasoning ?? reasoning;
  } catch {
    bookIds = books.slice(0, 3).map(b => b.id);
  }

  const recommended = books.filter(b => bookIds.includes(b.id)).map(b => ({ ...b, createdAt: b.createdAt.toISOString() }));

  res.json({ recommendations: recommended, reasoning });
});

router.post("/ai/chat", async (req, res): Promise<void> => {
  const parsed = AiChatBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { message, history = [] } = parsed.data;

  const openai = getOpenAI();
  const completion = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 1024,
    messages: [
      {
        role: "system",
        content: `You are BookCart's friendly AI assistant — an expert on books, literature, and our online bookstore. Help customers find books, answer questions about genres, authors, recommendations, reading lists, and BookCart services. Be warm, knowledgeable, and concise. Do not make up book titles that don't exist.`,
      },
      ...history.map(h => ({ role: h.role as "user" | "assistant", content: h.content })),
      { role: "user", content: message },
    ],
  });

  const reply = completion.choices[0]?.message?.content ?? "I'm sorry, I couldn't process your request. Please try again.";
  res.json({ reply });
});

router.get("/ai/review-summary/:bookId", async (req, res): Promise<void> => {
  const params = GetReviewSummaryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const reviews = await db
    .select({ rating: reviewsTable.rating, comment: reviewsTable.comment })
    .from(reviewsTable)
    .where(eq(reviewsTable.bookId, params.data.bookId))
    .orderBy(desc(reviewsTable.createdAt))
    .limit(20);

  if (reviews.length === 0) {
    res.json({ summary: "No reviews yet for this book.", sentiment: "neutral", keyPoints: [] });
    return;
  }

  const reviewText = reviews.map(r => `Rating: ${r.rating}/5 - "${r.comment ?? "No comment"}"`).join("\n");

  const openai = getOpenAI();
  const completion = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 512,
    messages: [
      {
        role: "system",
        content: `You are a book review analyst. Summarize customer reviews into a brief, helpful summary. Return JSON: {"summary": "2-3 sentence summary", "sentiment": "positive|negative|mixed|neutral", "keyPoints": ["point1","point2","point3"]}`,
      },
      { role: "user", content: `Reviews:\n${reviewText}` },
    ],
  });

  let result = { summary: "Readers have mixed opinions on this book.", sentiment: "mixed", keyPoints: [] as string[] };
  try {
    const raw = completion.choices[0]?.message?.content ?? "{}";
    result = JSON.parse(raw.replace(/```json\n?|\n?```/g, ""));
  } catch {
    // use defaults
  }

  res.json(result);
});

export default router;
