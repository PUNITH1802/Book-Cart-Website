import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { useGetCart, useUpdateCartItem, useRemoveCartItem, useClearCart, useCreateOrder, getGetCartQueryKey, getListOrdersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export default function Cart() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [address, setAddress] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  const { data: cart, isLoading } = useGetCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const clearCart = useClearCart();
  const createOrder = useCreateOrder();

  const subtotal = (cart ?? []).reduce((sum, item) => sum + item.book.price * item.quantity, 0);

  function handleQty(id: number, qty: number) {
    if (qty < 1) return;
    updateItem.mutate({ id, data: { quantity: qty } }, {
      onSuccess: () => qc.invalidateQueries({ queryKey: getGetCartQueryKey() }),
    });
  }

  function handleRemove(id: number) {
    removeItem.mutate({ id }, {
      onSuccess: () => qc.invalidateQueries({ queryKey: getGetCartQueryKey() }),
    });
  }

  function handleOrder() {
    if (!address.trim()) { toast({ title: "Enter a shipping address", variant: "destructive" }); return; }
    setPlacingOrder(true);
    createOrder.mutate({ data: { shippingAddress: address } }, {
      onSuccess: (order) => {
        qc.invalidateQueries({ queryKey: getGetCartQueryKey() });
        qc.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        toast({ title: "Order placed!", description: `Order #${order.id} confirmed` });
        setLocation(`/orders/${order.id}`);
      },
      onError: () => {
        toast({ title: "Failed to place order", variant: "destructive" });
        setPlacingOrder(false);
      },
    });
  }

  if (isLoading) return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
      {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
    </div>
  );

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="font-serif text-3xl font-bold mb-8 flex items-center gap-3">
          <ShoppingCart className="w-7 h-7 text-primary" /> Shopping Cart
          {(cart ?? []).length > 0 && <span className="text-lg text-muted-foreground font-normal">({cart?.length} items)</span>}
        </h1>

        {(cart ?? []).length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
            <ShoppingCart className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h2 className="font-serif text-2xl font-bold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">Add some books to get started</p>
            <Link href="/books"><Button className="gap-2"><BookOpen className="w-4 h-4" /> Browse Books</Button></Link>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {/* Items */}
            <div className="md:col-span-2 space-y-4">
              <AnimatePresence mode="popLayout">
                {(cart ?? []).map(item => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-card border border-card-border rounded-xl p-4 flex gap-4"
                    data-testid={`card-cart-item-${item.id}`}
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
                        <h3 className="font-serif font-semibold leading-tight hover:text-primary transition-colors line-clamp-1">{item.book.title}</h3>
                      </Link>
                      <p className="text-sm text-muted-foreground">{item.book.author}</p>
                      <p className="font-semibold mt-1 text-foreground" data-testid={`text-price-${item.id}`}>${item.book.price.toFixed(2)}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => handleQty(item.id, item.quantity - 1)} data-testid={`button-decrease-${item.id}`}>
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-8 text-center text-sm font-medium" data-testid={`text-quantity-${item.id}`}>{item.quantity}</span>
                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => handleQty(item.id, item.quantity + 1)} data-testid={`button-increase-${item.id}`}>
                          <Plus className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive ml-2" onClick={() => handleRemove(item.id)} data-testid={`button-remove-${item.id}`}>
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-foreground">${(item.book.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Summary */}
            <div className="md:col-span-1">
              <div className="bg-card border border-card-border rounded-xl p-5 sticky top-24">
                <h2 className="font-serif font-bold text-lg mb-4">Order Summary</h2>
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                  <div className="flex justify-between text-muted-foreground"><span>Shipping</span><span>Free</span></div>
                  <div className="border-t border-border pt-2 flex justify-between font-bold text-base">
                    <span>Total</span><span data-testid="text-order-total">${subtotal.toFixed(2)}</span>
                  </div>
                </div>
                <Input
                  data-testid="input-shipping-address"
                  placeholder="Shipping address..."
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="mb-3"
                />
                <Button className="w-full gap-2" onClick={handleOrder} disabled={createOrder.isPending || placingOrder} data-testid="button-place-order">
                  Place Order <ArrowRight className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="w-full mt-2 text-destructive" onClick={() => clearCart.mutate({}, { onSuccess: () => qc.invalidateQueries({ queryKey: getGetCartQueryKey() }) })}>
                  Clear Cart
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
