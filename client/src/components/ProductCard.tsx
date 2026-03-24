/*
 * TBA Art Merch — ProductCard (v3)
 * Ref: tba-art-merch-market — dashed border, bilingual, hover overlay
 */
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import type { Product } from '@/lib/mockData';
import { toast } from '@/components/Toast';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addToCart, toggleFavorite, isFavorite } = useApp();
  const fav = isFavorite(product.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
      className="group"
    >
      <div className="bg-white rounded-xl border border-dashed border-navy/15 overflow-hidden hover:border-navy/30 hover:shadow-lg transition-all duration-300">
        <Link href={`/product/${product.id}`}>
          <div className="relative aspect-square overflow-hidden bg-[#f8f7f5]">
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-navy/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <span className="flex items-center gap-2 bg-white text-navy text-xs font-medium px-4 py-2 rounded-full shadow-lg">
                <Eye className="w-3.5 h-3.5" />
                查看商品 <span className="opacity-60 italic text-[10px]">VIEW DETAILS</span>
              </span>
            </div>
            {/* Quick actions */}
            <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
              <button
                onClick={e => { e.preventDefault(); e.stopPropagation(); toggleFavorite(product.id); toast.info(fav ? '已取消收藏' : '已加入收藏'); }}
                className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm shadow-sm transition-colors ${fav ? 'bg-red-500 text-white' : 'bg-white/90 text-foreground/60 hover:bg-white'}`}
              >
                <Heart className={`w-3.5 h-3.5 ${fav ? 'fill-current' : ''}`} />
              </button>
              <button
                onClick={e => { e.preventDefault(); e.stopPropagation(); addToCart(product); toast.success('已加入購物車'); }}
                className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-foreground/60" />
              </button>
            </div>
            {/* Sale badge */}
            {product.originalPrice && (
              <div className="absolute top-2.5 left-2.5">
                <span className="bg-amber-500 text-white text-[10px] font-medium px-2 py-0.5 rounded-full">優惠</span>
              </div>
            )}
          </div>
        </Link>
        <div className="p-3.5">
          {/* Artist */}
          <p className="text-[11px] text-muted-foreground mb-1">{product.artistName}</p>
          {/* Title */}
          <Link href={`/product/${product.id}`}>
            <h3 className="text-sm font-medium text-foreground leading-snug line-clamp-1 mb-0.5 group-hover:text-navy transition-colors cursor-pointer">
              {product.title}
            </h3>
          </Link>
          {product.titleEn && (
            <p className="text-[10px] text-muted-foreground italic line-clamp-1 mb-2">{product.titleEn}</p>
          )}
          {/* Price */}
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-semibold text-navy">NT$ {product.price.toLocaleString()}</span>
            {product.originalPrice && (
              <span className="text-[10px] text-muted-foreground line-through">NT$ {product.originalPrice.toLocaleString()}</span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
