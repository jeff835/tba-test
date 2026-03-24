/*
 * TBA Art Merch — Artists List (v3)
 * Bilingual, clean grid, reference UI style
 */
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { artists } from '@/lib/mockData';

export default function Artists() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <section className="border-b border-border/40">
        <div className="container py-10 lg:py-14">
          <p className="text-xs tracking-[0.2em] uppercase text-navy font-medium mb-2">Artists</p>
          <h1 className="text-3xl lg:text-4xl font-semibold text-foreground mb-2">合作藝術家</h1>
          <p className="text-sm text-muted-foreground max-w-lg leading-relaxed">
            來自各領域的優秀創作者，每位藝術家都為平台帶來獨特的藝術風格與創作能量。
          </p>
        </div>
      </section>

      {/* Grid */}
      <section className="py-8 lg:py-12">
        <div className="container">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {artists.map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: Math.min(i * 0.06, 0.3) }}
              >
                <Link href={`/artist/${a.id}`}>
                  <div className="group bg-white rounded-xl overflow-hidden border border-border/40 hover:shadow-md transition-shadow duration-300">
                    {/* Cover */}
                    <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                      {a.banner ? (
                        <img src={a.banner} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-navy/80 to-navy" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      {a.verified && (
                        <div className="absolute top-3 right-3 w-5 h-5 bg-navy rounded-full flex items-center justify-center">
                          <Star className="w-2.5 h-2.5 text-white fill-current" />
                        </div>
                      )}
                      {/* Avatar overlay */}
                      <div className="absolute bottom-0 left-4 translate-y-1/2">
                        <img
                          src={a.avatar}
                          alt={a.name}
                          className="w-14 h-14 rounded-full object-cover border-3 border-white shadow-md"
                        />
                      </div>
                    </div>

                    {/* Info */}
                    <div className="pt-9 pb-4 px-4">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-semibold text-foreground">{a.name}</h3>
                        {a.nameEn && <span className="text-xs text-muted-foreground italic">{a.nameEn}</span>}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-3">{a.bio}</p>
                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground mb-2.5">
                        <span>{a.artworks} 件作品</span>
                        <span className="w-0.5 h-0.5 rounded-full bg-border" />
                        <span>{a.followers.toLocaleString()} 追蹤</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {a.tags.slice(0, 4).map(t => (
                          <Badge key={t} variant="outline" className="text-[10px] px-2 py-0 font-normal">{t}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
