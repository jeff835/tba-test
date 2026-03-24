/*
 * TBA Art Merch Platform — Product Detail
 * Design: Gallery White Cube — image carousel + info panel
 */
import { useState, useMemo } from 'react';
import { useParams, Link } from 'wouter';
import { motion } from 'framer-motion';
import {
  Heart,
  ShoppingBag,
  Minus,
  Plus,
  ArrowLeft,
  Share2,
  Shield,
  Truck,
  RotateCcw,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import ImageCarousel from '@/components/ImageCarousel';

import { useApp } from '@/contexts/AppContext';
import { toast } from '@/components/Toast';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { addToCart, toggleFavorite, isFavorite, productList } = useApp();
  const product = productList.find(p => p.id === id);
  const [quantity, setQuantity] = useState(1);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return productList.filter(p => p.id !== product.id && (p.artistId === product.artistId || p.category === product.category)).slice(0, 4);
  }, [product]);

  // Build the full image list: primary image + additional images (deduplicated)
  const allImages = useMemo(() => {
    if (!product) return [];
    const imgs: string[] = [product.image];
    if (product.images && product.images.length > 0) {
      for (const img of product.images) {
        if (img && !imgs.includes(img)) {
          imgs.push(img);
        }
      }
    }
    return imgs;
  }, [product]);

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <p className="text-muted-foreground mb-4">找不到此商品</p>
          <Link href="/shop"><Button variant="outline">返回市集</Button></Link>
        </div>
        <Footer />
      </div>
    );
  }

  const fav = isFavorite(product.id);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-6">
          <Link href="/shop"><span className="hover:text-navy transition-colors">周邊市集</span></Link>
          <span>/</span>
          <span className="text-foreground">{product.title}</span>
        </div>

        {/* Main */}
        <div className="grid lg:grid-cols-[1fr_420px] gap-8 lg:gap-12">
          {/* Image Carousel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <ImageCarousel
              images={allImages}
              alt={product.title}
              aspectRatio="aspect-square"
              showThumbnails={allImages.length > 1}
              showDots={allImages.length > 1}
              showArrows={allImages.length > 1}
            />
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col"
          >
            {/* Artist */}
            <Link href={`/artist/${product.artistId}`}>
              <div className="flex items-center gap-2.5 mb-4 group">
                <img
                  src={product.artistAvatar}
                  alt={product.artistName}
                  className="w-10 h-10 rounded-full object-cover border-2 border-gold/30"
                />
                <div>
                  <p className="text-sm font-medium text-foreground group-hover:text-navy transition-colors">
                    {product.artistName}
                  </p>
                  <p className="text-[11px] text-muted-foreground">作品：{product.artworkTitle}</p>
                </div>
              </div>
            </Link>

            <h1 className="font-display text-2xl lg:text-3xl text-foreground mb-3">{product.title}</h1>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {product.tags.map(t => (
                <Badge key={t} variant="outline" className="text-[10px] px-2 py-0.5 font-normal">{t}</Badge>
              ))}
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-3xl font-semibold text-navy">
                NT$ {product.price.toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-base text-muted-foreground line-through">
                  NT$ {product.originalPrice.toLocaleString()}
                </span>
              )}
            </div>

            <Separator className="my-4" />

            {/* Description */}
            <p className="text-sm text-muted-foreground leading-relaxed mb-6 font-body">
              {product.description}
            </p>

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm text-foreground font-medium">數量</span>
              <div className="flex items-center border border-border rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mb-6">
              <Button
                className="flex-1 bg-navy text-white hover:bg-navy-light h-12 text-sm font-medium gap-2"
                onClick={() => {
                  addToCart(product, quantity);
                  toast.success(`已將 ${quantity} 件商品加入購物車`);
                }}
              >
                <ShoppingBag className="w-4 h-4" /> 加入購物車
              </Button>
              <Button
                variant="outline"
                className={`h-12 w-12 p-0 ${fav ? 'border-red-300 text-red-500' : 'border-border text-muted-foreground hover:text-red-500'}`}
                onClick={() => {
                  toggleFavorite(product.id);
                  toast.info(fav ? '已取消收藏' : '已加入收藏');
                }}
              >
                <Heart className={`w-5 h-5 ${fav ? 'fill-current' : ''}`} />
              </Button>
              <Button variant="outline" className="h-12 w-12 p-0 text-muted-foreground" onClick={() => toast.info('已複製分享連結')}>
                <Share2 className="w-4 h-4" />
              </Button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Shield, label: '品質保證' },
                { icon: Truck, label: '全台配送' },
                { icon: RotateCcw, label: '7天鑑賞' },
              ].map(b => (
                <div key={b.label} className="flex flex-col items-center gap-1.5 bg-muted/50 rounded-lg p-3">
                  <b.icon className="w-4 h-4 text-navy" />
                  <span className="text-[10px] text-muted-foreground">{b.label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Related */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 mb-8">
            <h2 className="text-xl text-foreground mb-6">你可能也會喜歡</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
              {relatedProducts.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>

      <Footer />
    </div>
  );
}
