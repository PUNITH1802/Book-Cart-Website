import { motion } from "framer-motion";
import { Heart, ShoppingCart, Eye } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import StarRating from "./StarRating";
import { useAddToCart, useAddToWishlist, getGetCartQueryKey, getGetWishlistQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Book {
  id: number;
  title: string;
  author: string;
  price: number;
  originalPrice?: number | null;
  coverImage: string;
  rating: number;
  ratingCount: number;
  isBestseller?: boolean;
  isFeatured?: boolean;
  stock: number;
  categoryName?: string | null;
}

interface BookCardProps {
  book: Book;
  className?: string;
}

export default function BookCard({ book, className }: BookCardProps) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();

  const discount = book.originalPrice && book.originalPrice > book.price
    ? Math.round((1 - book.price / book.originalPrice) * 100)
    : null;

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    addToCart.mutate({ data: { bookId: book.id, quantity: 1 } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Added to cart", description: book.title });
      },
    });
  }

  function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    addToWishlist.mutate({ data: { bookId: book.id } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
        toast({ title: "Saved to wishlist" });
      },
    });
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={cn("group relative", className)}
      data-testid={`card-book-${book.id}`}
    >
      <Link href={`/books/${book.id}`}>
        <div className="bg-card border border-card-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 h-full flex flex-col">
          {/* Cover image */}
          <div className="relative aspect-[2/3] overflow-hidden bg-muted">
            <img
              src={book.coverImage}
              alt={book.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={e => {
                (e.target as HTMLImageElement).src = `https://placehold.co/300x450/f5e6d3/8b5e3c?text=${encodeURIComponent(book.title.slice(0, 15))}`;
              }}
            />
            {/* Badges */}
            <div className="absolute top-2 left-2 flex flex-col gap-1">
              {book.isBestseller && <Badge className="text-[10px] bg-amber-500 text-white border-0">Bestseller</Badge>}
              {discount && <Badge variant="destructive" className="text-[10px] border-0">-{discount}%</Badge>}
            </div>
            {/* Action overlay */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200 flex items-end justify-center pb-3 opacity-0 group-hover:opacity-100">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className="shadow-lg"
                  onClick={handleWishlist}
                  disabled={addToWishlist.isPending}
                  data-testid={`button-wishlist-${book.id}`}
                >
                  <Heart className="w-3.5 h-3.5" />
                </Button>
                <Button
                  size="sm"
                  className="shadow-lg"
                  onClick={handleAddToCart}
                  disabled={addToCart.isPending || book.stock === 0}
                  data-testid={`button-add-cart-${book.id}`}
                >
                  <ShoppingCart className="w-3.5 h-3.5 mr-1" />
                  {book.stock === 0 ? "Out" : "Add"}
                </Button>
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="p-3 flex flex-col flex-1 gap-1">
            {book.categoryName && (
              <span className="text-[10px] font-medium text-primary uppercase tracking-wider">{book.categoryName}</span>
            )}
            <h3 className="font-serif font-semibold text-sm leading-tight line-clamp-2 text-foreground group-hover:text-primary transition-colors">
              {book.title}
            </h3>
            <p className="text-xs text-muted-foreground">{book.author}</p>
            <StarRating rating={book.rating} count={book.ratingCount} className="mt-auto pt-1" />
            <div className="flex items-center gap-2 mt-1">
              <span className="font-semibold text-foreground">${book.price.toFixed(2)}</span>
              {book.originalPrice && book.originalPrice > book.price && (
                <span className="text-xs text-muted-foreground line-through">${book.originalPrice.toFixed(2)}</span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
