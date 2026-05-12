import { useState } from "react";
import { useRoute, Link } from "wouter";
import { motion } from "framer-motion";
import { ShoppingCart, Heart, Star, Package, ChevronLeft, Sparkles, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import StarRating from "@/components/StarRating";
import BookCard from "@/components/BookCard";
import { useGetBook, useGetBookReviews, useGetReviewSummary, useGetFeaturedBooks, useAddToCart, useAddToWishlist, useCreateReview, getGetCartQueryKey, getGetWishlistQueryKey, getGetBookReviewsQueryKey, getGetBookQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function BookDetail() {
  const [, params] = useRoute("/books/:id");
  const id = parseInt(params?.id ?? "0");
  const qc = useQueryClient();
  const { toast } = useToast();
  const [reviewRating, setReviewRating] = useState("5");
  const [reviewComment, setReviewComment] = useState("");
  const [showAiSummary, setShowAiSummary] = useState(false);

  const { data: book, isLoading } = useGetBook(id, { query: { enabled: !!id, queryKey: getGetBookQueryKey(id) } });
  const { data: reviews } = useGetBookReviews(id, { query: { enabled: !!id, queryKey: getGetBookReviewsQueryKey(id) } });
  const { data: aiSummary, isFetching: fetchingAi } = useGetReviewSummary(id, { query: { enabled: showAiSummary && !!id } });
  const { data: featured } = useGetFeaturedBooks();
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const createReview = useCreateReview();

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-10">
          <Skeleton className="aspect-[2/3] rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="text-center py-20">
        <h2 className="font-serif text-2xl font-bold mb-2">Book not found</h2>
        <Link href="/books"><Button variant="outline">Back to Books</Button></Link>
      </div>
    );
  }

  const discount = book.originalPrice && book.originalPrice > book.price
    ? Math.round((1 - book.price / book.originalPrice) * 100)
    : null;

  function handleAddToCart() {
    addToCart.mutate({ data: { bookId: book!.id, quantity: 1 } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Added to cart", description: book!.title });
      },
    });
  }

  function handleWishlist() {
    addToWishlist.mutate({ data: { bookId: book!.id } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
        toast({ title: "Saved to wishlist" });
      },
    });
  }

  function handleReview() {
    if (!reviewComment.trim()) { toast({ title: "Please write a comment", variant: "destructive" }); return; }
    createReview.mutate({ data: { bookId: book!.id, rating: parseInt(reviewRating), comment: reviewComment } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetBookReviewsQueryKey(book!.id) });
        qc.invalidateQueries({ queryKey: getGetBookQueryKey(book!.id) });
        setReviewComment("");
        toast({ title: "Review posted" });
      },
    });
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Back */}
        <Link href="/books">
          <Button variant="ghost" size="sm" className="mb-6 gap-1">
            <ChevronLeft className="w-4 h-4" /> Back to Books
          </Button>
        </Link>

        {/* Main */}
        <div className="grid md:grid-cols-2 gap-10 mb-16">
          {/* Cover */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex justify-center">
            <div className="relative max-w-sm w-full">
              <img
                src={book.coverImage}
                alt={book.title}
                className="w-full aspect-[2/3] object-cover rounded-2xl shadow-xl"
                onError={e => { (e.target as HTMLImageElement).src = `https://placehold.co/400x600/f5e6d3/8b5e3c?text=${encodeURIComponent(book.title.slice(0, 15))}`; }}
                data-testid={`img-book-cover-${book.id}`}
              />
              {book.isBestseller && <Badge className="absolute top-4 left-4 bg-amber-500 text-white border-0">Bestseller</Badge>}
            </div>
          </motion.div>

          {/* Info */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col gap-4">
            {book.categoryName && <span className="text-sm font-medium text-primary">{book.categoryName}</span>}
            <h1 className="font-serif text-3xl font-bold leading-tight" data-testid={`text-book-title-${book.id}`}>{book.title}</h1>
            <p className="text-lg text-muted-foreground">by <span className="font-medium text-foreground">{book.author}</span></p>

            <StarRating rating={book.rating} count={book.ratingCount} size="md" />

            {/* Price */}
            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold text-foreground" data-testid={`text-price-${book.id}`}>${book.price.toFixed(2)}</span>
              {book.originalPrice && book.originalPrice > book.price && (
                <>
                  <span className="text-lg text-muted-foreground line-through">${book.originalPrice.toFixed(2)}</span>
                  <Badge variant="destructive">-{discount}%</Badge>
                </>
              )}
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2 text-sm">
              <Package className="w-4 h-4 text-muted-foreground" />
              <span className={book.stock > 0 ? "text-green-600" : "text-destructive"}>
                {book.stock > 0 ? `${book.stock} in stock` : "Out of stock"}
              </span>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button size="lg" className="flex-1 gap-2" onClick={handleAddToCart} disabled={addToCart.isPending || book.stock === 0} data-testid={`button-add-to-cart-${book.id}`}>
                <ShoppingCart className="w-4 h-4" /> {book.stock === 0 ? "Out of Stock" : "Add to Cart"}
              </Button>
              <Button size="lg" variant="outline" onClick={handleWishlist} disabled={addToWishlist.isPending} data-testid={`button-wishlist-${book.id}`}>
                <Heart className="w-4 h-4" />
              </Button>
            </div>

            {/* Description */}
            {book.description && (
              <div className="border-t border-border pt-4 mt-2">
                <h3 className="font-semibold mb-2">About this book</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{book.description}</p>
              </div>
            )}

            {/* Meta */}
            <div className="grid grid-cols-2 gap-3 text-sm border-t border-border pt-4">
              {book.publishedYear && <div><span className="text-muted-foreground">Published:</span> <span className="font-medium">{book.publishedYear}</span></div>}
              {book.pages && <div><span className="text-muted-foreground">Pages:</span> <span className="font-medium">{book.pages}</span></div>}
              {book.language && <div><span className="text-muted-foreground">Language:</span> <span className="font-medium">{book.language}</span></div>}
              {book.isbn && <div><span className="text-muted-foreground">ISBN:</span> <span className="font-medium">{book.isbn}</span></div>}
            </div>
          </motion.div>
        </div>

        {/* AI Review Summary */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="font-serif text-xl font-bold">Reviews</h2>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setShowAiSummary(true)} disabled={fetchingAi} data-testid="button-ai-summary">
              <Sparkles className="w-4 h-4 text-primary" /> AI Summary
            </Button>
          </div>

          {showAiSummary && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-primary/5 border border-primary/20 rounded-xl p-5 mb-6">
              <div className="flex items-center gap-2 mb-3 text-primary font-semibold">
                <Sparkles className="w-4 h-4" /> AI Review Analysis
              </div>
              {fetchingAi ? (
                <div className="space-y-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-3/4" /></div>
              ) : aiSummary ? (
                <>
                  <p className="text-sm leading-relaxed mb-3">{aiSummary.summary}</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Sentiment: {aiSummary.sentiment}</Badge>
                  </div>
                  {aiSummary.keyPoints?.length > 0 && (
                    <ul className="mt-3 space-y-1">
                      {aiSummary.keyPoints.map((p, i) => <li key={i} className="text-sm text-muted-foreground flex items-start gap-2"><span className="text-primary mt-1">•</span>{p}</li>)}
                    </ul>
                  )}
                </>
              ) : <p className="text-sm text-muted-foreground">Unable to generate summary.</p>}
            </motion.div>
          )}

          {/* Write review */}
          <div className="bg-card border border-card-border rounded-xl p-5 mb-6">
            <h3 className="font-semibold mb-3 flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Write a Review</h3>
            <div className="space-y-3">
              <Select value={reviewRating} onValueChange={setReviewRating}>
                <SelectTrigger className="w-[140px]" data-testid="select-review-rating">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[5,4,3,2,1].map(n => <SelectItem key={n} value={String(n)}>{n} {n === 1 ? "Star" : "Stars"}</SelectItem>)}
                </SelectContent>
              </Select>
              <Textarea
                data-testid="input-review-comment"
                placeholder="Share your thoughts about this book..."
                value={reviewComment}
                onChange={e => setReviewComment(e.target.value)}
                rows={3}
              />
              <Button size="sm" onClick={handleReview} disabled={createReview.isPending} data-testid="button-submit-review">
                Post Review
              </Button>
            </div>
          </div>

          {/* Reviews list */}
          <div className="space-y-4">
            {(reviews ?? []).length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No reviews yet. Be the first to review this book.</p>
            ) : (reviews ?? []).map(r => (
              <motion.div key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-card border border-card-border rounded-xl p-4" data-testid={`card-review-${r.id}`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-sm">{r.userName ?? "Anonymous"}</p>
                    <StarRating rating={r.rating} size="sm" />
                  </div>
                  <span className="text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
                {r.comment && <p className="text-sm text-muted-foreground leading-relaxed">{r.comment}</p>}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Related books */}
        {(featured ?? []).length > 0 && (
          <div>
            <h2 className="font-serif text-xl font-bold mb-6">You Might Also Like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {(featured ?? []).filter(b => b.id !== book.id).slice(0, 5).map(b => <BookCard key={b.id} book={b} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
