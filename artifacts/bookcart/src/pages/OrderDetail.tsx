import { useRoute, Link } from "wouter";
import { motion } from "framer-motion";
import { Package, ChevronLeft, MapPin, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";

const statusColor: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function OrderDetail() {
  const [, params] = useRoute("/orders/:id");
  const id = parseInt(params?.id ?? "0");

  const { data: order, isLoading } = useGetOrder(id, { query: { enabled: !!id, queryKey: getGetOrderQueryKey(id) } });

  if (isLoading) return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
      <Skeleton className="h-10 w-40" />
      <Skeleton className="h-32 rounded-xl" />
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );

  if (!order) return (
    <div className="text-center py-20">
      <h2 className="font-serif text-2xl font-bold mb-2">Order not found</h2>
      <Link href="/orders"><Button variant="outline">Back to Orders</Button></Link>
    </div>
  );

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <Link href="/orders">
          <Button variant="ghost" size="sm" className="mb-6 gap-1">
            <ChevronLeft className="w-4 h-4" /> Back to Orders
          </Button>
        </Link>

        <div className="flex items-center justify-between mb-8">
          <h1 className="font-serif text-3xl font-bold flex items-center gap-3">
            <Package className="w-7 h-7 text-primary" /> Order #{order.id}
          </h1>
          <span className={`text-sm px-3 py-1 rounded-full font-medium capitalize ${statusColor[order.status] ?? "bg-muted text-muted-foreground"}`}>
            {order.status}
          </span>
        </div>

        {/* Info */}
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-card border border-card-border rounded-xl p-4 flex items-start gap-3">
            <Calendar className="w-4 h-4 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-xs text-muted-foreground">Order Date</p>
              <p className="font-medium text-sm">{new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
            </div>
          </div>
          {order.shippingAddress && (
            <div className="bg-card border border-card-border rounded-xl p-4 flex items-start gap-3">
              <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground">Shipping Address</p>
                <p className="font-medium text-sm">{order.shippingAddress}</p>
              </div>
            </div>
          )}
        </div>

        {/* Items */}
        <div className="bg-card border border-card-border rounded-xl overflow-hidden mb-6">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-semibold">Order Items ({order.items?.length ?? 0})</h2>
          </div>
          <div className="divide-y divide-border">
            {(order.items ?? []).map(item => (
              <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-5 py-4 flex gap-4" data-testid={`row-order-item-${item.id}`}>
                <img
                  src={item.book.coverImage}
                  alt={item.book.title}
                  className="w-12 h-18 object-cover rounded-lg shrink-0"
                  onError={e => { (e.target as HTMLImageElement).src = `https://placehold.co/48x72/f5e6d3/8b5e3c?text=Book`; }}
                />
                <div className="flex-1 min-w-0">
                  <Link href={`/books/${item.bookId}`}>
                    <h3 className="font-serif font-semibold text-sm hover:text-primary transition-colors line-clamp-1">{item.book.title}</h3>
                  </Link>
                  <p className="text-xs text-muted-foreground">{item.book.author}</p>
                  <p className="text-sm mt-1">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                </div>
                <div className="text-right font-semibold">${(item.price * item.quantity).toFixed(2)}</div>
              </motion.div>
            ))}
          </div>
          <div className="px-5 py-4 bg-muted/30 flex justify-between font-bold">
            <span>Total</span>
            <span data-testid="text-total">${order.totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
