/*
 * TBA Art Merch — Favorites (v3)
 * Bilingual, clean layout
 */
import { useMemo } from 'react';
import { Link } from 'wouter';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';

import { useApp } from '@/contexts/AppContext';

export default function Favorites() {
  const { isFavorite, productList } = useApp();
  const favProducts = useMemo(() => productList.filter(p => isFavorite(p.id)), [isFavorite, productList]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-8 lg:py-12">
        <p className="text-xs tracking-[0.2em] uppercase text-navy font-medium mb-2">Favorites</p>
        <h1 className="text-2xl lg:text-3xl font-semibold text-foreground mb-8">我的收藏</h1>

        {favProducts.length > 0 ? (
          <>
            <p className="text-xs text-muted-foreground mb-5">共 {favProducts.length} 件收藏商品</p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-5">
              {favProducts.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-20">
            <Heart className="w-14 h-14 text-muted-foreground/20 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">還沒有收藏</h2>
            <p className="text-sm text-muted-foreground mb-6">去市集逛逛，收藏你喜歡的藝術周邊吧！</p>
            <Link href="/shop">
              <Button className="bg-navy text-white hover:bg-navy-light h-11 px-6">前往市集</Button>
            </Link>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
