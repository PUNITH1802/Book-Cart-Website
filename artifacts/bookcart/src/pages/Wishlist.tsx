import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Trash2, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import StarRating from "@/components/StarRating";
import { useGetWishlist, useRemoveFromWishlist, useAddToCart, getGetWishlistQueryKey, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Wishlist() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: wishlist, isLoading } = useGetWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const addToCart = useAddToCart();

  function handleRemove(bookId: number) {
    removeFromWishlist.mutate({ bookId }, {
      onSuccess: () => qc.invalidateQueries({ queryKey: getGetWishlistQueryKey() }),
    });
  }

  function handleAddToCart(bookId: number, title: string) {
    addToCart.mutate({ data: { bookId, quantity: 1 } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Added to cart", description: title });
      },
    });
  }

  if (isLoading) return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <h1 className="font-serif text-3xl font-bold mb-8 flex items-center gap-3">
          <Heart className="w-7 h-7 text-primary" /> Wishlist
          {(wishlist ?? []).length > 0 && <span className="text-lg text-muted-foreground font-normal">({wishlist?.length})</span>}
        </h1>

        {(wishlist ?? []).length === 0 ? (
          <div className="text-center py-20">
            <Heart className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h2 className="font-serif text-2xl font-bold mb-2">Your wishlist is empty</h2>
            <p className="text-muted-foreground mb-6">Save books you want to read later</p>
            <Link href="/books"><Button>Browse Books</Button></Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence mode="popLayout">
              {(wishlist ?? []).map(item => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-card border border-card-border rounded-xl p-4 flex gap-4"
                  data-testid={`card-wishlist-${item.id}`}
                >
                  <Link href={`/books/${item.bookId}`}>
                    <img
                      src={item.book.coverImage}
                      alt={item.book.title}
                      className="w-16 h-24 object-cover rounded-lg shrink-0"
                      onError={e => { (e.target as HTMLImageElement).src = `https://placehold.co/64x96/f5e6d3/8b5e3c?text=Book`; }}
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/books/${item.bookId}`}>
                      <h3 className="font-serif font-semibold text-sm leading-tight hover:text-primary transition-colors line-clamp-2">{item.book.title}</h3>
                    </Link>
                    <p className="text-xs text-muted-foreground mt-0.5">{item.book.author}</p>
                    <StarRating rating={item.book.rating} size="sm" className="mt-1" />
                    <p className="font-semibold mt-1">${item.book.price.toFixed(2)}</p>
                    <div className="flex gap-2 mt-2">
                      <Button size="sm" className="h-7 text-xs gap-1" onClick={() => handleAddToCart(item.bookId, item.book.title)} disabled={addToCart.isPending} data-testid={`button-add-cart-${item.id}`}>
                        <ShoppingCart className="w-3 h-3" /> Add
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleRemove(item.bookId)} data-testid={`button-remove-wishlist-${item.id}`}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
