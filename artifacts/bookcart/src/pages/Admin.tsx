import { motion } from "framer-motion";
import { LayoutDashboard, BookOpen, ShoppingBag, Users, DollarSign, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import StarRating from "@/components/StarRating";
import { useGetDashboardSummary, useGetRecentOrders, useGetTopBooks } from "@workspace/api-client-react";

const statusColor: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function Admin() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: recentOrders, isLoading: loadingOrders } = useGetRecentOrders();
  const { data: topBooks, isLoading: loadingTopBooks } = useGetTopBooks();

  const stats = [
    { label: "Total Books", value: summary?.totalBooks ?? 0, icon: BookOpen, color: "text-blue-600 bg-blue-50" },
    { label: "Total Orders", value: summary?.totalOrders ?? 0, icon: ShoppingBag, color: "text-purple-600 bg-purple-50" },
    { label: "Total Users", value: summary?.totalUsers ?? 0, icon: Users, color: "text-green-600 bg-green-50" },
    { label: "Revenue", value: `$${(summary?.totalRevenue ?? 0).toFixed(0)}`, icon: DollarSign, color: "text-amber-600 bg-amber-50" },
  ];

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="font-serif text-3xl font-bold mb-8 flex items-center gap-3">
          <LayoutDashboard className="w-7 h-7 text-primary" /> Admin Dashboard
        </h1>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {loadingSummary ? (
            Array.from({length:4}).map((_,i) => <Skeleton key={i} className="h-28 rounded-xl" />)
          ) : stats.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <div className="bg-card border border-card-border rounded-xl p-5" data-testid={`stat-${stat.label.toLowerCase().replace(/\s/g,"-")}`}>
                <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <div>
            <h2 className="font-serif text-xl font-bold mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-primary" /> Recent Orders</h2>
            <div className="bg-card border border-card-border rounded-xl overflow-hidden">
              {loadingOrders ? (
                <div className="p-4 space-y-3">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-10" />)}</div>
              ) : (recentOrders ?? []).length === 0 ? (
                <p className="p-6 text-center text-muted-foreground text-sm">No orders yet</p>
              ) : (
                <div className="divide-y divide-border">
                  {(recentOrders ?? []).map(order => (
                    <div key={order.id} className="px-4 py-3 flex items-center justify-between" data-testid={`row-order-${order.id}`}>
                      <div>
                        <p className="text-sm font-medium">Order #{order.id}</p>
                        <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${statusColor[order.status] ?? ""}`}>{order.status}</span>
                        <span className="font-semibold text-sm">${order.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Top Books */}
          <div>
            <h2 className="font-serif text-xl font-bold mb-4 flex items-center gap-2"><BookOpen className="w-5 h-5 text-primary" /> Top Selling Books</h2>
            <div className="bg-card border border-card-border rounded-xl overflow-hidden">
              {loadingTopBooks ? (
                <div className="p-4 space-y-3">{Array.from({length:5}).map((_,i)=><Skeleton key={i} className="h-14" />)}</div>
              ) : (topBooks ?? []).length === 0 ? (
                <p className="p-6 text-center text-muted-foreground text-sm">No data yet</p>
              ) : (
                <div className="divide-y divide-border">
                  {(topBooks ?? []).map((book, i) => (
                    <div key={book.id} className="px-4 py-3 flex items-center gap-3" data-testid={`row-topbook-${book.id}`}>
                      <span className="text-sm font-bold text-muted-foreground w-5 text-center">{i+1}</span>
                      <img src={book.coverImage} alt={book.title} className="w-8 h-12 object-cover rounded" onError={e=>{(e.target as HTMLImageElement).src=`https://placehold.co/32x48/f5e6d3/8b5e3c?text=B`}} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-1">{book.title}</p>
                        <StarRating rating={book.rating} size="sm" />
                      </div>
                      <span className="font-semibold text-sm">${book.price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Category Breakdown */}
          {summary?.categoryBreakdown && summary.categoryBreakdown.length > 0 && (
            <div className="lg:col-span-2">
              <h2 className="font-serif text-xl font-bold mb-4">Books by Category</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {summary.categoryBreakdown.map(cat => (
                  <div key={cat.categoryName} className="bg-card border border-card-border rounded-xl p-4 text-center" data-testid={`stat-category-${cat.categoryName}`}>
                    <p className="text-2xl font-bold text-primary">{cat.count}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">{cat.categoryName}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
