/*
 * TBA Art Merch — Art Supply Market (v2)
 * Only visible to artist role — locked for others
 */
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, ShoppingBag, Lock, Palette, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useApp } from '@/contexts/AppContext';
import { supplyCategories, demoUsers } from '@/lib/mockData';
import { toast } from '@/components/Toast';

export default function ArtSupply() {
  const { user, isLoggedIn, login, supplyList } = useApp();
  const isArtist = isLoggedIn && user?.role === 'artist';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc'>('newest');

  const toggleCategory = (catId: string) => {
    setSelectedCategories(prev =>
      prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]
    );
  };

  const filtered = useMemo(() => {
    let list = [...supplyList];
    if (selectedCategories.length > 0) list = list.filter(p => selectedCategories.includes(p.category));
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p => p.title.toLowerCase().includes(q) || p.tags.some(t => t.toLowerCase().includes(q)));
    }
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    return list;
  }, [selectedCategories, searchQuery, sortBy]);

  if (!isArtist) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 max-w-lg mx-auto text-center">
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-display text-foreground mb-2">美術市集</h2>
          <p className="text-sm text-muted-foreground mb-1">Art Supply Market</p>
          <p className="text-sm text-muted-foreground mb-8 max-w-sm mx-auto">
            美術市集為藝術家專屬的創作媒材採購平台。請以藝術家身份登入後即可瀏覽與選購。
          </p>
          <Button className="bg-navy text-white hover:bg-navy-light h-11 px-8" onClick={() => { login(demoUsers.artist); toast.success('已以藝術家身份登入'); }}>
            <Palette className="w-4 h-4 mr-2" /> 以藝術家身份登入
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <section className="bg-[#fafaf8] border-b border-border/40">
        <div className="container py-8 lg:py-12">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-muted-foreground tracking-[0.2em] uppercase">Art Supply Market</span>
              <Badge className="bg-navy/10 text-navy border-0 text-[10px]">藝術家專屬</Badge>
            </div>
            <h1 className="text-3xl lg:text-4xl text-foreground mb-2">美術市集</h1>
            <p className="text-muted-foreground text-sm max-w-lg">嚴選專業級創作媒材，由認證供應商直接供貨。</p>
          </motion.div>
        </div>
      </section>

      <div className="container py-8 lg:py-10">
        <div className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-8">
          <aside className="hidden lg:block">
            <div className="sticky top-[84px] space-y-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="搜尋用品..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9 h-10 text-sm" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground mb-3">分類</p>
                <div className="space-y-2">
                  {supplyCategories.filter(c => c.id !== 'all').map(cat => (
                    <label key={cat.id} className="flex items-center gap-2.5 cursor-pointer group">
                      <Checkbox checked={selectedCategories.includes(cat.id)} onCheckedChange={() => toggleCategory(cat.id)} className="data-[state=checked]:bg-navy data-[state=checked]:border-navy" />
                      <span className="text-sm text-foreground/80 group-hover:text-foreground">{cat.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <div>
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground">共 <span className="font-medium text-foreground">{filtered.length}</span> 件商品</p>
              <select value={sortBy} onChange={e => setSortBy(e.target.value as typeof sortBy)} className="text-xs bg-white border border-border rounded-lg px-3 py-2 text-foreground/70 focus:outline-none">
                <option value="newest">最新上架</option>
                <option value="price-asc">價格低到高</option>
                <option value="price-desc">價格高到低</option>
              </select>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 lg:gap-5">
              {filtered.map((p, i) => (
                <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.05 }} className="group bg-white rounded-xl border border-border/60 overflow-hidden hover:shadow-md transition-shadow">
                  <div className="aspect-square overflow-hidden bg-muted">
                    <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                  </div>
                  <div className="p-4">
                    <p className="text-[10px] text-muted-foreground mb-1">{p.supplierName}</p>
                    <h3 className="text-sm font-medium text-foreground line-clamp-2 mb-2 leading-snug">{p.title}</h3>
                    <div className="flex items-center justify-between">
                      <span className="text-base font-semibold text-navy">NT$ {p.price.toLocaleString()}</span>
                      <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => toast.success('已加入購物車')}>
                        <ShoppingBag className="w-3.5 h-3.5" /> 加入
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
