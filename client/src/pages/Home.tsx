/*
 * TBA Art Merch — Home (v3)
 * Ref: tba-art-merch-market — centered hero, bilingual, quote, art-life market
 */
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Store, Gift, Lightbulb, Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useRef } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { artists, wishCards, brandProducts, CDN } from '@/lib/mockData';
import { useApp } from '@/contexts/AppContext';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: 'easeOut' as const },
  }),
};

export default function Home() {
  const { productList } = useApp();
  const featuredProducts = productList.filter(p => p.type === 'merch' && p.isListed !== false).slice(0, 8);
  const featuredArtists = artists.slice(0, 6);
  const [artistPage, setArtistPage] = useState(0);
  const artistsPerPage = 4;
  const totalArtistPages = Math.ceil(featuredArtists.length / artistsPerPage);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ===== Hero — Centered, Bilingual ===== */}
      <section className="relative overflow-hidden bg-[#0a1628]">
        <div className="absolute inset-0">
          <img src={CDN.hero} alt="" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a1628]/60 via-[#0a1628]/40 to-[#0a1628]/80" />
        </div>
        <div className="container relative z-10 py-24 lg:py-36 text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <p className="text-sm lg:text-base text-white/40 italic font-light tracking-wide mb-4">
              Every Piece Starts with an Artist
            </p>
            <h1 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl text-white leading-tight mb-6 max-w-3xl mx-auto">
              每一件商品，<br className="hidden md:block" />都是一位藝術家的故事
            </h1>
            <p className="text-base lg:text-lg text-white/50 leading-relaxed mb-10 max-w-xl mx-auto font-body">
              探索由台灣藝術家親自設計的獨特周邊商品，將藝術的溫度帶進日常生活。
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/shop">
                <Button size="lg" className="bg-white text-[#0a1628] hover:bg-white/90 h-12 px-8 text-sm font-semibold gap-2 rounded-full">
                  探索市集 <span className="text-xs font-normal opacity-60">SHOP NOW</span> <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/artists">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 h-12 px-8 text-sm font-semibold bg-transparent rounded-full">
                  認識藝術家 <span className="text-xs font-normal opacity-60">ARTISTS</span>
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== Service Cards ===== */}
      <section className="py-16 lg:py-20 bg-background">
        <div className="container">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-12">
            <motion.p variants={fadeUp} custom={0} className="text-xs text-muted-foreground tracking-[0.2em] uppercase mb-2 italic">Our Services</motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="text-3xl lg:text-4xl text-foreground">平台服務</motion.h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Store, title: '周邊市集', titleEn: 'Merch Market', desc: '探索藝術家設計的獨特周邊商品，T-Shirt、馬克杯、手機殼等應有盡有。', href: '/shop', num: '01' },
              { icon: Gift, title: '品牌好物', titleEn: 'Brand Collab', desc: '藝術聯名與企業採購專區，禮盒、文具套組等限量商品。', href: '/brand', num: '02' },
              { icon: Lightbulb, title: '孵化室', titleEn: 'Incubator', desc: '許下你的願望，投票支持想要的商品，讓夢想周邊成真。', href: '/incubator', num: '03' },
            ].map((s, i) => (
              <motion.div key={s.title} variants={fadeUp} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <Link href={s.href}>
                  <div className="group p-8 rounded-2xl border border-border/60 hover:border-navy/20 transition-all hover:shadow-lg bg-white relative overflow-hidden">
                    <span className="absolute top-6 right-6 text-5xl font-display text-muted/30 leading-none">{s.num}</span>
                    <div className="w-12 h-12 rounded-xl bg-navy/5 text-navy flex items-center justify-center mb-5 group-hover:bg-navy group-hover:text-white transition-colors">
                      <s.icon className="w-6 h-6" />
                    </div>
                    <div className="flex items-baseline gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-foreground">{s.title}</h3>
                      <span className="text-xs text-muted-foreground italic">{s.titleEn}</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed font-body">{s.desc}</p>
                    <div className="mt-5 flex items-center gap-1 text-sm text-navy font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      前往 <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Featured Products — Art Life Market ===== */}
      <section className="py-16 lg:py-20 bg-[#fafaf8]">
        <div className="container">
          <div className="text-center mb-10">
            <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase italic mb-2">Art Life Market</p>
            <h2 className="text-3xl lg:text-4xl text-foreground mb-2">藝術生活市集</h2>
            <p className="text-sm text-muted-foreground font-body">將藝術的溫度，握在手心。</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
            {featuredProducts.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/shop">
              <Button variant="outline" className="rounded-full h-11 px-8 text-sm gap-2 border-navy/20 text-navy hover:bg-navy hover:text-white transition-all">
                查看全部商品 <span className="text-xs opacity-60 italic">VIEW ALL PRODUCTS</span> <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Quote Section ===== */}
      <section className="py-16 lg:py-24 bg-[#f0ede8]">
        <div className="container text-center max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <p className="text-xl lg:text-2xl text-foreground/80 leading-relaxed mb-4 font-body">
              「每一件藝術品，都是一個靈魂的低語。<br className="hidden md:block" />
              我們將這些呢喃，化作你生活中的美好物件。」
            </p>
            <p className="text-sm text-muted-foreground italic leading-relaxed">
              Every artwork is a whisper of the soul. We transform these murmurs into beautiful objects for your everyday life.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ===== Artists — Carousel style ===== */}
      <section className="py-16 lg:py-20 bg-background">
        <div className="container">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase italic mb-2">Meet the Creators</p>
              <h2 className="text-3xl lg:text-4xl text-foreground">合作藝術家</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setArtistPage(Math.max(0, artistPage - 1))}
                disabled={artistPage === 0}
                className="w-9 h-9 rounded-full border border-border/60 flex items-center justify-center text-muted-foreground hover:text-navy hover:border-navy/30 disabled:opacity-30 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setArtistPage(Math.min(totalArtistPages - 1, artistPage + 1))}
                disabled={artistPage >= totalArtistPages - 1}
                className="w-9 h-9 rounded-full border border-border/60 flex items-center justify-center text-muted-foreground hover:text-navy hover:border-navy/30 disabled:opacity-30 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {featuredArtists.slice(artistPage * artistsPerPage, (artistPage + 1) * artistsPerPage).map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              >
                <Link href={`/artist/${a.id}`}>
                  <div className="group text-center p-6 rounded-2xl border border-border/40 hover:border-navy/20 hover:shadow-md transition-all bg-white">
                    <div className="relative w-20 h-20 mx-auto mb-4 rounded-full overflow-hidden border-2 border-border/40 group-hover:border-navy/30 transition-colors">
                      <img src={a.avatar} alt={a.name} className="w-full h-full object-cover" />
                    </div>
                    <h3 className="text-sm font-semibold text-foreground group-hover:text-navy transition-colors">{a.name}</h3>
                    <p className="text-[11px] text-muted-foreground italic">{a.nameEn}</p>
                    <div className="flex flex-wrap justify-center gap-1 mt-2">
                      {a.tags.slice(0, 2).map(t => (
                        <span key={t} className="text-[10px] text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">{t}</span>
                      ))}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/artists">
              <Button variant="ghost" className="text-sm text-navy font-medium gap-1">
                查看全部藝術家 <span className="text-xs opacity-60 italic">ALL ARTISTS</span> <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Incubator Preview ===== */}
      <section className="py-16 lg:py-20 bg-[#fafaf8]">
        <div className="container">
          <div className="text-center mb-10">
            <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase italic mb-2">Incubator</p>
            <h2 className="text-3xl lg:text-4xl text-foreground mb-2">孵化室</h2>
            <p className="text-sm text-muted-foreground font-body max-w-md mx-auto">許下你的願望，投票支持想要的商品，達標後藝術家就會開始製作！</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {wishCards.slice(0, 3).map((w, i) => (
              <motion.div
                key={w.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="bg-white rounded-xl border border-border/60 p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-2.5 mb-3">
                  <img src={w.userAvatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{w.userName}</p>
                    <p className="text-[10px] text-muted-foreground">希望 {w.artistName} 製作 {w.productType}</p>
                  </div>
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed mb-4 line-clamp-2">{w.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-rose-400" />
                    <span className="text-sm font-semibold text-foreground">{w.votes}</span>
                    <span className="text-xs text-muted-foreground">/ {w.targetVotes}</span>
                  </div>
                  <div className="flex-1 mx-4 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-navy rounded-full transition-all"
                      style={{ width: `${Math.min(100, (w.votes / w.targetVotes) * 100)}%` }}
                    />
                  </div>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                    w.status === 'reached' ? 'bg-emerald-50 text-emerald-600' :
                    w.status === 'producing' ? 'bg-blue-50 text-blue-600' :
                    'bg-amber-50 text-amber-600'
                  }`}>
                    {w.status === 'active' ? '募集中' : w.status === 'reached' ? '已達標' : w.status === 'producing' ? '製作中' : '已完成'}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/incubator">
              <Button variant="outline" className="rounded-full h-10 px-6 text-sm gap-2 border-navy/20 text-navy hover:bg-navy hover:text-white">
                查看全部願望 <span className="text-xs opacity-60 italic">VIEW ALL</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="relative py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img src={CDN.studio} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[#0a1628]/75" />
        </div>
        <div className="container relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <Sparkles className="w-8 h-8 text-white/40 mx-auto mb-4" />
            <h2 className="text-3xl lg:text-4xl text-white mb-3">成為 TBA 藝術家</h2>
            <p className="text-sm text-white/40 italic mb-2">Become a TBA Artist</p>
            <p className="text-white/60 max-w-md mx-auto mb-8 font-body">
              將你的作品轉化為獨特周邊商品，AI 智慧合成讓創作變現更簡單。
            </p>
            <Link href="/dashboard">
              <Button size="lg" className="bg-white text-[#0a1628] hover:bg-white/90 h-12 px-8 gap-2 rounded-full">
                立即加入 <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
