/*
 * TBA Art Merch — Incubator (v3)
 * Bilingual, wish cards with voting, progress bars
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Plus, MessageCircle, Sparkles, TrendingUp, CheckCircle, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { wishCards } from '@/lib/mockData';
import { useApp } from '@/contexts/AppContext';
import { toast } from '@/components/Toast';

const statusMap: Record<string, { label: string; color: string }> = {
  active: { label: '募集中', color: 'bg-amber-50 text-amber-600 border-amber-200' },
  reached: { label: '已達標', color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  producing: { label: '製作中', color: 'bg-blue-50 text-blue-600 border-blue-200' },
  completed: { label: '已完成', color: 'bg-purple-50 text-purple-600 border-purple-200' },
};

export default function Incubator() {
  const { isLoggedIn } = useApp();
  const [filter, setFilter] = useState<string>('all');
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());

  const filtered = filter === 'all' ? wishCards : wishCards.filter(w => w.status === filter);

  const handleVote = (id: string) => {
    if (!isLoggedIn) { toast.error('請先登入才能投票'); return; }
    setVotedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
    toast.success(votedIds.has(id) ? '已取消投票' : '投票成功！');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header */}
      <section className="bg-[#fafaf8] border-b border-border/40">
        <div className="container py-10 lg:py-14 text-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <p className="text-xs text-muted-foreground tracking-[0.2em] uppercase italic mb-2">Incubator</p>
            <h1 className="text-3xl lg:text-4xl text-foreground mb-2">孵化室</h1>
            <p className="text-muted-foreground text-sm max-w-lg mx-auto font-body">
              許下你的願望，投票支持想要的商品。當投票達標，藝術家就會開始製作！
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container py-8 lg:py-10">
        {/* Filter + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: '全部', labelEn: 'All' },
              { id: 'active', label: '募集中', labelEn: 'Active' },
              { id: 'reached', label: '已達標', labelEn: 'Reached' },
              { id: 'producing', label: '製作中', labelEn: 'Producing' },
              { id: 'completed', label: '已完成', labelEn: 'Done' },
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                  filter === f.id
                    ? 'bg-navy text-white border-navy'
                    : 'bg-white text-foreground/70 border-border/60 hover:border-navy/30'
                }`}
              >
                {f.label} <span className="opacity-60 italic text-[10px]">{f.labelEn}</span>
              </button>
            ))}
          </div>
          <Button
            className="bg-navy text-white hover:bg-navy-light h-9 px-5 text-xs gap-1.5 rounded-full"
            onClick={() => {
              if (!isLoggedIn) { toast.error('請先登入才能許願'); return; }
              toast.info('功能開發中：提交新願望');
            }}
          >
            <Plus className="w-3.5 h-3.5" /> 許願
          </Button>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((w, i) => {
            const s = statusMap[w.status] || statusMap.active;
            const voted = votedIds.has(w.id);
            const currentVotes = voted ? w.votes + 1 : w.votes;
            const progress = Math.min(100, (currentVotes / w.targetVotes) * 100);
            return (
              <motion.div
                key={w.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: Math.min(i * 0.05, 0.3) }}
                className="bg-white rounded-xl border border-border/60 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-5">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <img src={w.userAvatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{w.userName}</p>
                        <p className="text-[10px] text-muted-foreground">{w.createdAt}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className={`text-[10px] ${s.color}`}>{s.label}</Badge>
                  </div>

                  {/* Content */}
                  <p className="text-sm text-foreground/80 leading-relaxed mb-3">{w.description}</p>

                  {/* Target */}
                  <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground">
                    <span>希望 <span className="font-medium text-navy">{w.artistName}</span> 製作</span>
                    <span className="bg-muted/50 px-2 py-0.5 rounded-full">{w.productType}</span>
                  </div>

                  {/* Progress */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-muted-foreground">投票進度</span>
                      <span className="text-xs font-medium text-navy">{currentVotes} / {w.targetVotes}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-navy rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant={voted ? 'default' : 'outline'}
                      size="sm"
                      className={`flex-1 h-9 text-xs gap-1.5 rounded-full ${
                        voted ? 'bg-navy text-white hover:bg-navy-light' : 'text-navy border-navy/20 hover:bg-navy/5'
                      }`}
                      onClick={() => handleVote(w.id)}
                      disabled={w.status !== 'active'}
                    >
                      <Heart className={`w-3.5 h-3.5 ${voted ? 'fill-current' : ''}`} />
                      {voted ? '已投票' : '投票支持'}
                    </Button>
                    <Button variant="ghost" size="sm" className="h-9 text-xs gap-1 text-muted-foreground" onClick={() => toast.info('功能開發中：留言')}>
                      <MessageCircle className="w-3.5 h-3.5" /> 0
                    </Button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <Sparkles className="w-10 h-10 text-muted-foreground/20 mx-auto mb-3" />
            <p className="text-muted-foreground">目前沒有符合條件的願望</p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
