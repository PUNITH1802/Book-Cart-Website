import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, Sparkles, BookOpen, Star, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import BookCard from "@/components/BookCard";
import { useGetFeaturedBooks, useGetTrendingBooks, useListCategories } from "@workspace/api-client-react";

const stagger = {
  animate: { transition: { staggerChildren: 0.07 } },
};
const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function Home() {
  const { data: featured, isLoading: loadingFeatured } = useGetFeaturedBooks();
  const { data: trending, isLoading: loadingTrending } = useGetTrendingBooks();
  const { data: categories, isLoading: loadingCats } = useListCategories();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/20 py-20 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex-1 text-center md:text-left"
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" /> AI-Powered Book Discovery
            </div>
            <h1 className="font-serif text-4xl md:text-6xl font-bold text-foreground leading-tight mb-6">
              Your Next Great <br />
              <span className="text-primary">Read Awaits</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-md">
              Discover thousands of books handpicked by our AI. From timeless classics to modern masterpieces — find your perfect story.
            </p>
            <div className="flex flex-wrap gap-4 justify-center md:justify-start">
              <Link href="/books">
                <Button size="lg" className="gap-2" data-testid="button-browse-books">
                  Browse Books <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/ai-assistant">
                <Button size="lg" variant="outline" className="gap-2" data-testid="button-ai-assistant">
                  <Sparkles className="w-4 h-4" /> Ask AI
                </Button>
              </Link>
            </div>

            {/* Trust signals */}
            <div className="flex flex-wrap gap-6 mt-10 justify-center md:justify-start text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5"><BookOpen className="w-4 h-4 text-primary" /> 10,000+ Books</div>
              <div className="flex items-center gap-1.5"><Star className="w-4 h-4 text-amber-400" /> Top Rated</div>
              <div className="flex items-center gap-1.5"><Truck className="w-4 h-4 text-primary" /> Fast Delivery</div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex-1 hidden md:flex justify-center"
          >
            <div className="grid grid-cols-3 gap-3 max-w-xs">
              {(featured ?? []).slice(0, 6).map((book, i) => (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * i }}
                  className={i % 2 === 0 ? "mt-4" : ""}
                >
                  <img
                    src={book.coverImage}
                    alt={book.title}
                    className="w-full aspect-[2/3] object-cover rounded-lg shadow-md"
                    onError={e => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/120x180/f5e6d3/8b5e3c?text=${encodeURIComponent(book.title.slice(0, 8))}`;
                    }}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-serif text-2xl font-bold">Browse by Category</h2>
            <Link href="/books"><Button variant="ghost" size="sm" className="gap-1">All Books <ArrowRight className="w-4 h-4" /></Button></Link>
          </div>
          {loadingCats ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
            </div>
          ) : (
            <motion.div variants={stagger} initial="initial" animate="animate" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {(categories ?? []).map(cat => (
                <motion.div key={cat.id} variants={fadeUp}>
                  <Link href={`/books?category=${cat.slug}`}>
                    <div className="bg-card border border-card-border rounded-xl p-4 text-center hover:border-primary/50 hover:shadow-sm transition-all cursor-pointer group" data-testid={`card-category-${cat.id}`}>
                      <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mx-auto mb-2 group-hover:bg-primary group-hover:text-white transition-colors">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <p className="text-sm font-medium text-foreground leading-tight">{cat.name}</p>
                      {cat.bookCount != null && <p className="text-xs text-muted-foreground mt-0.5">{cat.bookCount} books</p>}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Featured Books */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-serif text-2xl font-bold">Featured Books</h2>
              <p className="text-muted-foreground text-sm mt-1">Handpicked by our editorial team</p>
            </div>
            <Link href="/books"><Button variant="ghost" size="sm" className="gap-1">View All <ArrowRight className="w-4 h-4" /></Button></Link>
          </div>
          {loadingFeatured ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-[2/3] rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <motion.div variants={stagger} initial="initial" animate="animate" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {(featured ?? []).map(book => (
                <motion.div key={book.id} variants={fadeUp}>
                  <BookCard book={book} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Trending */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-serif text-2xl font-bold">Trending Now</h2>
              <p className="text-muted-foreground text-sm mt-1">Most popular this week</p>
            </div>
            <Link href="/books?sortBy=rating"><Button variant="ghost" size="sm" className="gap-1">View All <ArrowRight className="w-4 h-4" /></Button></Link>
          </div>
          {loadingTrending ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="aspect-[2/3] rounded-xl" />)}
            </div>
          ) : (
            <motion.div variants={stagger} initial="initial" animate="animate" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {(trending ?? []).map(book => (
                <motion.div key={book.id} variants={fadeUp}>
                  <BookCard book={book} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* AI CTA */}
      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="bg-gradient-to-br from-primary/10 to-accent/20 rounded-2xl p-10 border border-primary/20">
              <Sparkles className="w-10 h-10 text-primary mx-auto mb-4" />
              <h2 className="font-serif text-3xl font-bold mb-3">Let AI Find Your Next Book</h2>
              <p className="text-muted-foreground mb-6">Tell our AI what you love to read and get personalized recommendations instantly.</p>
              <Link href="/ai-assistant">
                <Button size="lg" className="gap-2" data-testid="button-try-ai">
                  <Sparkles className="w-4 h-4" /> Try AI Recommendations
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            <span className="font-serif font-bold text-foreground">BookCart</span>
          </div>
          <p className="text-sm text-muted-foreground">Your intelligent online bookstore. Built with React, Node.js, PostgreSQL and AI.</p>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <Link href="/books" className="hover:text-foreground transition-colors">Books</Link>
            <Link href="/ai-assistant" className="hover:text-foreground transition-colors">AI</Link>
            <Link href="/orders" className="hover:text-foreground transition-colors">Orders</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
