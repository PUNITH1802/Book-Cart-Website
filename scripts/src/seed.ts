import { db, categoriesTable, booksTable, usersTable } from "@workspace/db";
import { createHash } from "crypto";

function hashPassword(password: string): string {
  return createHash("sha256").update(password + (process.env.SESSION_SECRET ?? "secret")).digest("hex");
}

async function seed() {
  console.log("Seeding database...");

  // Categories
  const cats = await db.insert(categoriesTable).values([
    { name: "Fiction", slug: "fiction", description: "Novels, short stories and other imaginative narratives" },
    { name: "Non-Fiction", slug: "non-fiction", description: "Factual books covering real events and ideas" },
    { name: "Science Fiction", slug: "sci-fi", description: "Futuristic technology, space, and science-based fiction" },
    { name: "Mystery & Thriller", slug: "mystery", description: "Suspenseful stories of crime and detection" },
    { name: "Fantasy", slug: "fantasy", description: "Magical worlds and extraordinary beings" },
    { name: "Biography", slug: "biography", description: "Life stories of remarkable people" },
    { name: "Self-Help", slug: "self-help", description: "Books for personal growth and development" },
    { name: "History", slug: "history", description: "Stories from the past that shaped our world" },
  ]).onConflictDoNothing().returning();
  console.log(`Inserted ${cats.length} categories`);

  // Lookup categories
  const allCats = await db.select().from(categoriesTable);
  const catMap = Object.fromEntries(allCats.map(c => [c.slug, c.id]));

  // Books
  const books = [
    { title: "The Midnight Library", author: "Matt Haig", description: "Between life and death there is a library, and within that library, the shelves go on forever. Every book provides a chance to try another life you could have lived.", price: 14.99, originalPrice: 19.99, coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=450&fit=crop", categoryId: catMap["fiction"], stock: 45, rating: 4.2, ratingCount: 1823, isbn: "9780525559474", publishedYear: 2020, pages: 304, isFeatured: true, isBestseller: true },
    { title: "Project Hail Mary", author: "Andy Weir", description: "A lone astronaut must save the earth from disaster. But first he has to remember what he is, and what he's doing there.", price: 16.99, originalPrice: 24.99, coverImage: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?w=300&h=450&fit=crop", categoryId: catMap["sci-fi"], stock: 38, rating: 4.8, ratingCount: 3241, isbn: "9780593135204", publishedYear: 2021, pages: 476, isFeatured: true, isBestseller: true },
    { title: "Atomic Habits", author: "James Clear", description: "An easy and proven way to build good habits and break bad ones.", price: 13.99, originalPrice: 18.99, coverImage: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&h=450&fit=crop", categoryId: catMap["self-help"], stock: 120, rating: 4.6, ratingCount: 8934, isbn: "9780735211292", publishedYear: 2018, pages: 320, isFeatured: true, isBestseller: true },
    { title: "The Name of the Wind", author: "Patrick Rothfuss", description: "The riveting first-person narrative of a young man who grows to be the most notorious wizard his world has ever seen.", price: 12.99, coverImage: "https://images.unsplash.com/photo-1518459031867-a89b944bffe4?w=300&h=450&fit=crop", categoryId: catMap["fantasy"], stock: 55, rating: 4.5, ratingCount: 5621, isbn: "9780756404079", publishedYear: 2007, pages: 662, isFeatured: true },
    { title: "Gone Girl", author: "Gillian Flynn", description: "On a warm summer morning in North Carthage, Missouri, Nick Dunne's wife, Amy, goes missing.", price: 11.99, originalPrice: 16.99, coverImage: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300&h=450&fit=crop", categoryId: catMap["mystery"], stock: 67, rating: 4.0, ratingCount: 7234, isbn: "9780307588364", publishedYear: 2012, pages: 422, isFeatured: true, isBestseller: true },
    { title: "Sapiens", author: "Yuval Noah Harari", description: "A brief history of humankind — from the Stone Age to the Silicon Age.", price: 15.99, originalPrice: 20.99, coverImage: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=450&fit=crop", categoryId: catMap["history"], stock: 89, rating: 4.4, ratingCount: 12453, isbn: "9780062316097", publishedYear: 2011, pages: 443, isFeatured: true, isBestseller: true },
    { title: "Educated", author: "Tara Westover", description: "A memoir about a young girl who, kept out of school, leaves her survivalist family and goes on to earn a PhD from Cambridge University.", price: 13.49, originalPrice: 17.99, coverImage: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=300&h=450&fit=crop", categoryId: catMap["biography"], stock: 73, rating: 4.7, ratingCount: 6782, isbn: "9780399590504", publishedYear: 2018, pages: 334, isFeatured: true },
    { title: "Dune", author: "Frank Herbert", description: "The godfather of all science fiction. A sweeping tale of a desert planet, political intrigue, and the chosen one.", price: 14.49, originalPrice: 18.99, coverImage: "https://images.unsplash.com/photo-1419640303358-44f0d27f48e7?w=300&h=450&fit=crop", categoryId: catMap["sci-fi"], stock: 92, rating: 4.6, ratingCount: 9871, isbn: "9780441013593", publishedYear: 1965, pages: 412, isFeatured: true, isBestseller: true },
    { title: "The Great Gatsby", author: "F. Scott Fitzgerald", description: "A story of the mysteriously wealthy Jay Gatsby and his love for Daisy Buchanan, set in the Jazz Age.", price: 8.99, coverImage: "https://images.unsplash.com/photo-1550399105-c4db5952b4ea?w=300&h=450&fit=crop", categoryId: catMap["fiction"], stock: 200, rating: 4.1, ratingCount: 15234, isbn: "9780743273565", publishedYear: 1925, pages: 180 },
    { title: "1984", author: "George Orwell", description: "A dystopian novel about a totalitarian government that surveils its citizens through 'Big Brother'.", price: 9.99, coverImage: "https://images.unsplash.com/photo-1476275466078-4cdc8d9d6fcd?w=300&h=450&fit=crop", categoryId: catMap["fiction"], stock: 150, rating: 4.7, ratingCount: 18923, isbn: "9780451524935", publishedYear: 1949, pages: 328, isBestseller: true },
    { title: "The Hitchhiker's Guide to the Galaxy", author: "Douglas Adams", description: "Seconds before Earth is demolished for a hyperspace bypass, Arthur Dent is whisked into space.", price: 10.99, coverImage: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=300&h=450&fit=crop", categoryId: catMap["sci-fi"], stock: 84, rating: 4.5, ratingCount: 11234, isbn: "9780345391803", publishedYear: 1979, pages: 193 },
    { title: "To Kill a Mockingbird", author: "Harper Lee", description: "A powerful story of racial injustice and moral growth seen through the eyes of young Scout Finch.", price: 9.49, coverImage: "https://images.unsplash.com/photo-1495640388908-05fa85288e61?w=300&h=450&fit=crop", categoryId: catMap["fiction"], stock: 110, rating: 4.8, ratingCount: 22341, isbn: "9780061935466", publishedYear: 1960, pages: 281, isBestseller: true },
    { title: "The Psychology of Money", author: "Morgan Housel", description: "Timeless lessons on wealth, greed, and happiness through short stories exploring people's relationship with money.", price: 14.99, coverImage: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=300&h=450&fit=crop", categoryId: catMap["self-help"], stock: 95, rating: 4.5, ratingCount: 7823, isbn: "9780857197689", publishedYear: 2020, pages: 242, isBestseller: true },
    { title: "A Game of Thrones", author: "George R.R. Martin", description: "In a land where summers can last decades and winters a lifetime, trouble is brewing in the realm.", price: 16.49, originalPrice: 22.99, coverImage: "https://images.unsplash.com/photo-1506466010722-395aa2bef877?w=300&h=450&fit=crop", categoryId: catMap["fantasy"], stock: 78, rating: 4.4, ratingCount: 14567, isbn: "9780553593716", publishedYear: 1996, pages: 694, isBestseller: true },
    { title: "The Silent Patient", author: "Alex Michaelides", description: "Alicia Berenson's life is seemingly perfect until one evening she shoots her husband five times.", price: 12.49, originalPrice: 16.99, coverImage: "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=300&h=450&fit=crop", categoryId: catMap["mystery"], stock: 62, rating: 4.2, ratingCount: 8932, isbn: "9781250301697", publishedYear: 2019, pages: 336 },
    { title: "Steve Jobs", author: "Walter Isaacson", description: "Based on exclusive interviews, this is the riveting story of the creative entrepreneur whose passion for perfection changed the world.", price: 17.99, originalPrice: 24.99, coverImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=450&fit=crop", categoryId: catMap["biography"], stock: 53, rating: 4.3, ratingCount: 9234, isbn: "9781451648539", publishedYear: 2011, pages: 630 },
    { title: "The Lean Startup", author: "Eric Ries", description: "How today's entrepreneurs use continuous innovation to create radically successful businesses.", price: 13.99, originalPrice: 18.99, coverImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&h=450&fit=crop", categoryId: catMap["non-fiction"], stock: 67, rating: 4.1, ratingCount: 5432, isbn: "9780307887894", publishedYear: 2011, pages: 336 },
    { title: "The Alchemist", author: "Paulo Coelho", description: "A novel about a young Andalusian shepherd and his journey to the pyramids of Egypt, after having a recurring dream about finding a treasure.", price: 10.99, originalPrice: 14.99, coverImage: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=300&h=450&fit=crop", categoryId: catMap["fiction"], stock: 145, rating: 4.3, ratingCount: 19823, publishedYear: 1988, pages: 208, isBestseller: true },
    { title: "Thinking, Fast and Slow", author: "Daniel Kahneman", description: "A groundbreaking tour of the mind that explains the two systems that drive the way we think.", price: 14.49, coverImage: "https://images.unsplash.com/photo-1559827291-72ee739d0d9a?w=300&h=450&fit=crop", categoryId: catMap["non-fiction"], stock: 81, rating: 4.4, ratingCount: 6789, isbn: "9780374533557", publishedYear: 2011, pages: 499 },
    { title: "Harry Potter and the Sorcerer's Stone", author: "J.K. Rowling", description: "Harry Potter has never been the star of a Quidditch team or had the best birthday. But a letter arrives and his life is forever changed.", price: 11.99, originalPrice: 14.99, coverImage: "https://images.unsplash.com/photo-1553484771-371a605b060b?w=300&h=450&fit=crop", categoryId: catMap["fantasy"], stock: 200, rating: 4.9, ratingCount: 45231, isbn: "9780590353427", publishedYear: 1997, pages: 309, isFeatured: true, isBestseller: true },
  ];

  const inserted = await db.insert(booksTable).values(books).onConflictDoNothing().returning();
  console.log(`Inserted ${inserted.length} books`);

  // Admin user
  const admins = await db.insert(usersTable).values({
    name: "Admin",
    email: "admin@bookcart.com",
    passwordHash: hashPassword("password123"),
    role: "admin",
  }).onConflictDoNothing().returning();
  console.log(`Inserted ${admins.length} admin user`);

  console.log("Seeding complete!");
}

seed().catch(err => { console.error(err); process.exit(1); });
