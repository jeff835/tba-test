/*
 * TBA Art Merch — Shop (v3)
 * Ref: tba-art-merch-market — button-style filters, bilingual, centered header
 */
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { merchCategories, artists, priceRanges } from '@/lib/mockData';
import { useApp } from '@/contexts/AppContext';

export default function Shop() {
  const { productList } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedArtist, setSelectedArtist] = useState('all');
  const [selectedPrice, setSelectedPrice] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'popular'>('newest');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const clearFilters = () => {
    setSelectedCategory('all');
    setSelectedArtist('all');
    setSelectedPrice('all');
    setSearchQuery('');
  };

  const hasActiveFilters = selectedCategory !== 'all' || selectedArtist !== 'all' || selectedPrice !== 'all' || searchQuery.trim() !== '';

  const filtered = useMemo(() => {
    let list = productList.filter(p => p.type === 'merch' && p.isListed !== false);
    if (selectedCategory !== 'all') {
      list = list.filter(p => p.category === selectedCategory);
    }
    if (selectedArtist !== 'all') {
      list = list.filter(p => p.artistId === selectedArtist);
    }
    if (selectedPrice !== 'all') {
      const range = priceRanges.find(r => r.id === selectedPrice);
      if (range) list = list.filter(p => p.price >= range.min && p.price < range.max);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.artistName.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    switch (sortBy) {
      case 'price-asc': list.sort((a, b) => a.price - b.price); break;
      case 'price-desc': list.sort((a, b) => b.price - a.price); break;
      case 'popular': list.sort((a, b) => b.likes - a.likes); break;
    }
    return list;
  }, [selectedCategory, selectedArtist, selectedPrice, searchQuery, sortBy]);

  const FilterPanel = () => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="搜尋商品..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-9 h-10 text-sm rounded-lg"
          />
        </div>
      </div>

      {/* Category — Button style */}
      <div>
        <p className="text-xs font-semibold text-foreground mb-2 tracking-wide">
          分類 <span className="text-muted-foreground italic font-normal">CATEGORY</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
              selectedCategory === 'all'
                ? 'bg-navy text-white border-navy'
                : 'bg-white text-foreground/70 border-border/60 hover:border-navy/30'
            }`}
          >
            全部商品 <span className="opacity-60 italic text-[10px]">All</span>
          </button>
          {merchCategories.filter(c => c.id !== 'all').map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                selectedCategory === cat.id
                  ? 'bg-navy text-white border-navy'
                  : 'bg-white text-foreground/70 border-border/60 hover:border-navy/30'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Artist — Button style */}
      <div>
        <p className="text-xs font-semibold text-foreground mb-2 tracking-wide">
          藝術家 <span className="text-muted-foreground italic font-normal">ARTIST</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSelectedArtist('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
              selectedArtist === 'all'
                ? 'bg-navy text-white border-navy'
                : 'bg-white text-foreground/70 border-border/60 hover:border-navy/30'
            }`}
          >
            所有藝術家 <span className="opacity-60 italic text-[10px]">All</span>
          </button>
          {artists.map(a => (
            <button
              key={a.id}
              onClick={() => setSelectedArtist(a.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border flex items-center gap-1.5 ${
                selectedArtist === a.id
                  ? 'bg-navy text-white border-navy'
                  : 'bg-white text-foreground/70 border-border/60 hover:border-navy/30'
              }`}
            >
              <img src={a.avatar} alt="" className="w-4 h-4 rounded-full object-cover" />
              {a.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price — Button style */}
      <div>
        <p className="text-xs font-semibold text-foreground mb-2 tracking-wide">
          價格 <span className="text-muted-foreground italic font-normal">PRICE</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          {priceRanges.map(r => (
            <button
              key={r.id}
              onClick={() => setSelectedPrice(r.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                selectedPrice === r.id
                  ? 'bg-navy text-white border-navy'
                  : 'bg-white text-foreground/70 border-border/60 hover:border-navy/30'
              }`}
            >
              {r.id === 'all' ? 'All' : r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Clear */}
      {hasActiveFilters && (
        <Button variant="outline" size="sm" className="w-full text-xs rounded-full" onClick={clearFilters}>
          清除所有篩選
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header — Centered, bilingual */}
      <section className="bg-[#fafaf8] border-b border-border/40">
        <div className="container py-10 lg:py-14 text-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase italic mb-2">Art Merchandise</p>
            <h1 className="text-3xl lg:text-4xl text-foreground mb-2">周邊市集</h1>
            <p className="text-muted-foreground text-sm max-w-lg mx-auto font-body">
              探索由藝術家親自設計的獨特周邊商品，每一件都是藝術與生活的完美結合。
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <div className="container py-8 lg:py-10">
        <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-[84px]">
              <FilterPanel />
            </div>
          </aside>

          {/* Mobile Filter Toggle */}
          <div className="lg:hidden mb-4 flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs rounded-full" onClick={() => setMobileFilterOpen(true)}>
              <SlidersHorizontal className="w-3.5 h-3.5" /> 篩選
              {hasActiveFilters && <span className="w-1.5 h-1.5 bg-navy rounded-full" />}
            </Button>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              className="text-xs bg-white border border-border rounded-full px-3 py-2 text-foreground/70 focus:outline-none"
            >
              <option value="newest">最新上架</option>
              <option value="popular">最受歡迎</option>
              <option value="price-asc">價格低到高</option>
              <option value="price-desc">價格高到低</option>
            </select>
          </div>

          {/* Mobile Filter Drawer */}
          {mobileFilterOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-black/40" onClick={() => setMobileFilterOpen(false)} />
              <motion.div
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                className="absolute left-0 top-0 bottom-0 w-80 bg-white p-6 overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold">篩選</h3>
                  <Button variant="ghost" size="icon" onClick={() => setMobileFilterOpen(false)}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>
                <FilterPanel />
              </motion.div>
            </div>
          )}

          {/* Products */}
          <div>
            {/* Toolbar */}
            <div className="hidden lg:flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground">
                顯示 <span className="font-medium text-foreground">{filtered.length}</span> 件商品
              </p>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as typeof sortBy)}
                className="text-xs bg-white border border-border rounded-full px-4 py-2 text-foreground/70 focus:outline-none"
              >
                <option value="newest">最新上架</option>
                <option value="popular">最受歡迎</option>
                <option value="price-asc">價格低到高</option>
                <option value="price-desc">價格高到低</option>
              </select>
            </div>

            {/* Active Filter Tags */}
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedCategory !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-navy/5 text-navy text-xs rounded-full">
                    {merchCategories.find(mc => mc.id === selectedCategory)?.label}
                    <button onClick={() => setSelectedCategory('all')}><X className="w-3 h-3" /></button>
                  </span>
                )}
                {selectedArtist !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-navy/5 text-navy text-xs rounded-full">
                    {artists.find(ar => ar.id === selectedArtist)?.name}
                    <button onClick={() => setSelectedArtist('all')}><X className="w-3 h-3" /></button>
                  </span>
                )}
                {selectedPrice !== 'all' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-navy/5 text-navy text-xs rounded-full">
                    {priceRanges.find(r => r.id === selectedPrice)?.label}
                    <button onClick={() => setSelectedPrice('all')}><X className="w-3 h-3" /></button>
                  </span>
                )}
              </div>
            )}

            {/* Grid */}
            {filtered.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 lg:gap-5">
                {filtered.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="text-muted-foreground mb-2">找不到符合條件的商品</p>
                <Button variant="ghost" onClick={clearFilters} className="text-navy">清除篩選</Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
