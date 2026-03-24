/*
 * TBA Art Merch — Artist Profile (v3)
 * Bilingual, exhibition list, artworks + merch tabs
 */
import { useState, useMemo } from 'react';
import { useParams, Link } from 'wouter';
import { motion } from 'framer-motion';
import { Star, ArrowLeft, MapPin, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { artists, artworks, products } from '@/lib/mockData';

export default function ArtistProfile() {
  const { id } = useParams<{ id: string }>();
  const artist = artists.find(a => a.id === id);
  const artistArtworks = useMemo(() => artworks.filter(a => a.artistId === id), [id]);
  const artistProducts = useMemo(() => products.filter(p => p.artistId === id), [id]);
  const [tab, setTab] = useState<'merch' | 'artworks'>('merch');

  if (!artist) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center">
          <p className="text-muted-foreground mb-4">找不到此藝術家</p>
          <Link href="/artists"><Button variant="outline">返回藝術家列表</Button></Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Banner */}
      <section className="relative overflow-hidden">
        {artist.banner ? (
          <div className="h-48 lg:h-64">
            <img src={artist.banner} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a1628] via-[#0a1628]/60 to-transparent" />
          </div>
        ) : (
          <div className="h-48 lg:h-64 bg-navy" />
        )}

        <div className="container relative -mt-16 lg:-mt-20 pb-6">
          <Link href="/artists">
            <Button variant="ghost" size="sm" className="text-white/60 hover:text-white mb-4 -ml-2 gap-1 absolute top-[-80px] lg:top-[-120px]">
              <ArrowLeft className="w-4 h-4" /> 返回
            </Button>
          </Link>

          <div className="flex flex-col md:flex-row items-start gap-5">
            <img
              src={artist.avatar}
              alt={artist.name}
              className="w-24 h-24 lg:w-28 lg:h-28 rounded-full object-cover border-4 border-white shadow-lg flex-shrink-0"
            />
            <div className="flex-1 pt-2">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl lg:text-3xl font-semibold text-foreground">{artist.name}</h1>
                <span className="text-sm text-muted-foreground italic">{artist.nameEn}</span>
                {artist.verified && (
                  <div className="w-5 h-5 bg-navy rounded-full flex items-center justify-center">
                    <Star className="w-2.5 h-2.5 text-white fill-current" />
                  </div>
                )}
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                <span>{artist.artworks} 件作品</span>
                <span>{artist.followers.toLocaleString()} 追蹤</span>
              </div>
              <p className="text-sm text-foreground/70 leading-relaxed max-w-2xl mb-3">{artist.bio}</p>
              <div className="flex flex-wrap gap-1.5">
                {artist.tags.map(t => (
                  <Badge key={t} variant="outline" className="text-[10px] px-2 py-0.5">{t}</Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Exhibitions */}
      {artist.exhibitions && artist.exhibitions.length > 0 && (
        <section className="border-t border-border/40 bg-[#fafaf8]">
          <div className="container py-6">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              展覽經歷 <span className="text-xs text-muted-foreground italic font-normal ml-1">Exhibitions</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {artist.exhibitions.map((ex, i) => (
                <div key={i} className="flex items-center gap-3 p-2.5 bg-white rounded-lg border border-border/40">
                  <span className="text-xs text-navy font-semibold w-10 flex-shrink-0">{ex.year}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{ex.title}</p>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <MapPin className="w-2.5 h-2.5" /> {ex.venue}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Tabs */}
      <div className="border-b border-border/40">
        <div className="container flex gap-0">
          {[
            { id: 'merch' as const, label: '周邊商品', labelEn: 'Merch', count: artistProducts.length },
            { id: 'artworks' as const, label: '原始作品', labelEn: 'Artworks', count: artistArtworks.length },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-navy text-navy'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {t.label} <span className="text-[10px] opacity-60 italic">{t.labelEn}</span>
              <span className="ml-1.5 text-[10px] bg-muted px-1.5 py-0.5 rounded-full">{t.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <section className="py-8 lg:py-10">
        <div className="container">
          {tab === 'merch' && (
            artistProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-5">
                {artistProducts.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <p className="text-muted-foreground text-sm">此藝術家尚未上架周邊商品</p>
              </div>
            )
          )}

          {tab === 'artworks' && (
            artistArtworks.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-5">
                {artistArtworks.map((a, i) => (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: Math.min(i * 0.05, 0.3) }}
                    className="group"
                  >
                    <div className="aspect-square rounded-lg overflow-hidden bg-muted border border-border/40">
                      <img src={a.image} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="mt-2.5">
                      <p className="text-sm font-medium text-foreground line-clamp-1">{a.title}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{a.medium} · {a.year}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <p className="text-muted-foreground text-sm">尚無作品資料</p>
              </div>
            )
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
