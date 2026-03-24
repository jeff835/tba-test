/*
 * TBA Art Merch — Brand Shop (v2)
 * Brand collab products with MOQ and lead time
 */
import { motion } from 'framer-motion';
import { ArrowRight, Package, Clock, Users, Gift, Heart, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { CDN } from '@/lib/mockData';
import { useApp } from '@/contexts/AppContext';
import { toast } from '@/components/Toast';

export default function BrandShop() {
  const { toggleFavorite, isFavorite, brandList } = useApp();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <section className="relative overflow-hidden bg-[#0a1628]">
        <div className="absolute inset-0">
          <img src={CDN.brand} alt="" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a1628] via-[#0a1628]/70 to-transparent" />
        </div>
        <div className="container relative z-10 py-14 lg:py-20">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="text-xs text-white/40 tracking-[0.2em] uppercase mb-2 block">Brand Collaboration</span>
            <h1 className="text-3xl lg:text-4xl text-white mb-3">品牌好物</h1>
            <p className="text-white/60 max-w-lg text-sm">
              藝術聯名與企業採購專區。品牌商與藝術家攜手打造的獨特商品，支援 MOQ 設定，適合企業禮贈品與節慶採購。
            </p>
            <div className="flex flex-wrap gap-6 text-white/40 text-xs mt-5">
              <div className="flex items-center gap-2"><Package className="w-4 h-4" /><span>MOQ 起訂量</span></div>
              <div className="flex items-center gap-2"><Clock className="w-4 h-4" /><span>預估交期</span></div>
              <div className="flex items-center gap-2"><Users className="w-4 h-4" /><span>企業採購</span></div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Products */}
      <section className="py-10 lg:py-14">
        <div className="container">
          <div className="grid gap-6 lg:gap-8">
            {brandList.map((p, i) => {
              const fav = isFavorite(p.id);
              return (
                <motion.div key={p.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}>
                  <div className="bg-white rounded-xl overflow-hidden border border-border/60 grid md:grid-cols-[360px_1fr] lg:grid-cols-[420px_1fr] hover:shadow-lg transition-shadow">
                    <div className="aspect-square md:aspect-auto overflow-hidden bg-muted">
                      <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-6 lg:p-8 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <img src={p.artistAvatar} alt="" className="w-5 h-5 rounded-full object-cover" />
                          <span className="text-xs text-muted-foreground">{p.artistName}</span>
                          <Badge className="bg-navy/5 text-navy border-0 text-[10px] ml-auto"><Gift className="w-3 h-3 mr-1" /> 聯名商品</Badge>
                        </div>
                        <h2 className="text-xl lg:text-2xl font-semibold text-foreground mb-3">{p.title}</h2>
                        <p className="text-sm text-muted-foreground leading-relaxed mb-5">{p.description}</p>
                        <div className="grid grid-cols-3 gap-3 mb-6">
                          <div className="bg-[#fafaf8] rounded-lg p-3 text-center">
                            <p className="text-lg font-bold text-navy">NT$ {p.price.toLocaleString()}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">單價</p>
                          </div>
                          <div className="bg-[#fafaf8] rounded-lg p-3 text-center">
                            <p className="text-lg font-bold text-navy">{p.moq}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">最低起訂量</p>
                          </div>
                          <div className="bg-[#fafaf8] rounded-lg p-3 text-center">
                            <p className="text-sm font-bold text-navy">{p.leadTime}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">預估交期</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <Button className="bg-navy text-white hover:bg-navy-light flex-1 h-11 gap-1.5" onClick={() => toast.info('功能開發中：索取報價單')}>
                          <FileText className="w-4 h-4" /> 索取報價單
                        </Button>
                        <Button variant="outline" className="h-11 w-11 p-0" onClick={() => { toggleFavorite(p.id); toast.info(fav ? '已取消收藏' : '已加入收藏'); }}>
                          <Heart className={`w-4 h-4 ${fav ? 'fill-red-500 text-red-500' : ''}`} />
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-[#fafaf8]">
        <div className="container text-center">
          <h2 className="text-2xl text-foreground mb-3">想成為品牌合作夥伴？</h2>
          <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">加入 TBA 品牌商計畫，讓您的商品與頂尖藝術家聯名。</p>
          <Button className="bg-navy text-white hover:bg-navy-light h-11 px-8 gap-2" onClick={() => toast.info('功能開發中')}>
            申請加入 <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
