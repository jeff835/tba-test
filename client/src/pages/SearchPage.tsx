/*
 * TBA Art Merch — Search Page (v3)
 * Bilingual, artist + product results
 */
import { useState, useMemo } from 'react';
import { useSearch, Link } from 'wouter';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { artists } from '@/lib/mockData';
import { useApp } from '@/contexts/AppContext';

export default function SearchPage() {
  const { productList } = useApp();
  const searchParams = new URLSearchParams(useSearch());
  const initialQ = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQ);
  const [searchTerm, setSearchTerm] = useState(initialQ);

  const results = useMemo(() => {
    if (!searchTerm.trim()) return [];
    const q = searchTerm.toLowerCase();
    return productList.filter(
      p =>
        p.title.toLowerCase().includes(q) ||
        p.artistName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
    );
  }, [searchTerm]);

  const matchedArtists = useMemo(() => {
    if (!searchTerm.trim()) return [];
    const q = searchTerm.toLowerCase();
    return artists.filter(
      a => a.name.toLowerCase().includes(q) || (a.nameEn && a.nameEn.toLowerCase().includes(q)) || a.tags.some(t => t.toLowerCase().includes(q))
    );
  }, [searchTerm]);

  const handleSearch = () => setSearchTerm(query);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8 lg:py-12">
        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-10">
          <p className="text-xs tracking-[0.2em] uppercase text-navy font-medium mb-2 text-center">Search</p>
          <h1 className="text-2xl lg:text-3xl font-semibold text-foreground text-center mb-6">搜尋</h1>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="搜尋商品、藝術家、分類..."
              className="w-full h-12 pl-12 pr-20 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy/40 transition-all"
              autoFocus
            />
            {query && (
              <button onClick={() => { setQuery(''); setSearchTerm(''); }} className="absolute right-14 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            )}
            <Button
              onClick={handleSearch}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-navy text-white hover:bg-navy-light h-9 px-4 text-xs"
            >
              搜尋
            </Button>
          </div>
        </div>

        {/* Artist Results */}
        {matchedArtists.length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              藝術家 <span className="text-xs text-muted-foreground italic font-normal ml-1">Artists · {matchedArtists.length} 位</span>
            </h2>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {matchedArtists.map(a => (
                <Link key={a.id} href={`/artist/${a.id}`}>
                  <div className="flex items-center gap-3 bg-white border border-border/40 rounded-xl p-3 pr-6 flex-shrink-0 hover:shadow-sm transition-shadow">
                    <img src={a.avatar} alt={a.name} className="w-12 h-12 rounded-full object-cover" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{a.name}</p>
                      <p className="text-[10px] text-muted-foreground">{a.artworks} 件作品</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Product Results */}
        {searchTerm ? (
          <>
            <h2 className="text-lg font-semibold text-foreground mb-4">
              商品 <span className="text-xs text-muted-foreground italic font-normal ml-1">Products · {results.length} 件</span>
            </h2>
            {results.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-5">
                {results.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <Search className="w-10 h-10 text-muted-foreground/20 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">找不到「{searchTerm}」的相關結果</p>
                <p className="text-xs text-muted-foreground mt-1">試試其他關鍵字</p>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <Search className="w-10 h-10 text-muted-foreground/20 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">輸入關鍵字開始搜尋</p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
