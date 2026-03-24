/*
 * TBA Art Merch Platform — Cart
 * Design: Gallery White Cube — clean cart layout
 */
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useApp } from '@/contexts/AppContext';
import { toast } from '@/components/Toast';

export default function Cart() {
  const { cartItems, updateCartQuantity, removeFromCart, clearCart, cartTotalPrice } = useApp();

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <ShoppingBag className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="font-display text-2xl text-foreground mb-2">購物車是空的</h2>
          <p className="text-muted-foreground mb-6">去市集逛逛，發現你喜歡的藝術周邊吧！</p>
          <Link href="/shop">
            <Button className="bg-navy text-white hover:bg-navy-light h-11 px-6 gap-2">
              <ArrowLeft className="w-4 h-4" /> 前往市集
            </Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8 lg:py-12">
        <h1 className="font-display text-2xl lg:text-3xl text-foreground mb-8">購物車</h1>

        <div className="grid lg:grid-cols-[1fr_360px] gap-8">
          {/* Items */}
          <div className="space-y-4">
            {cartItems.map((item, i) => (
              <motion.div
                key={item.productId}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="bg-white rounded-xl border border-border/40 p-4 flex gap-4"
              >
                <Link href={`/product/${item.productId}`}>
                  <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                    <img src={item.product.image} alt={item.product.title} className="w-full h-full object-cover" />
                  </div>
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">{item.product.artistName}</p>
                      <h3 className="text-sm font-medium text-foreground line-clamp-1">{item.product.title}</h3>
                    </div>
                    <button
                      onClick={() => {
                        removeFromCart(item.productId);
                        toast.info('已從購物車移除');
                      }}
                      className="text-muted-foreground hover:text-destructive transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-border rounded-lg">
                      <button
                        onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-navy">
                      NT$ {(item.product.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:sticky lg:top-24">
            <div className="bg-white rounded-xl border border-border/40 p-6">
              <h3 className="font-display text-lg text-foreground mb-4">訂單摘要</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">小計</span>
                  <span className="font-medium">NT$ {cartTotalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">運費</span>
                  <span className="font-medium text-green-600">免運費</span>
                </div>
                <Separator />
                <div className="flex justify-between text-base">
                  <span className="font-medium">合計</span>
                  <span className="font-semibold text-navy text-lg">NT$ {cartTotalPrice.toLocaleString()}</span>
                </div>
              </div>
              <Button
                className="w-full bg-navy text-white hover:bg-navy-light h-12 mt-6 text-sm font-medium gap-2"
                onClick={() => toast.info('功能開發中：結帳流程')}
              >
                前往結帳 <ArrowRight className="w-4 h-4" />
              </Button>
              <Link href="/shop">
                <Button variant="ghost" className="w-full mt-2 text-sm text-muted-foreground">
                  繼續購物
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
