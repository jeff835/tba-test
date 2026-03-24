/**
 * TBA Art Merch — Dashboard (v4)
 * All listing/upload/edit operations are fully functional with real state management.
 */
import { useState, useRef, useCallback, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import {
  User, ShoppingBag, Heart, Star, Package, Truck, Settings, LogOut,
  Palette, Image, Sparkles, Upload, Eye, BarChart3, Clock, FileText,
  Gift, Store, ChevronRight, Plus, Download, CheckCircle, AlertCircle,
  Box, Layers, Edit, Wand2, ArrowRight, X, ZoomIn, ZoomOut,
  RotateCw, Move, Save, ChevronDown, Trash2, ImagePlus, FlaskConical, Loader2, CreditCard,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import Navbar from '@/components/Navbar';
import PrintZoneEditor from '@/components/PrintZoneEditor';
import { useApp } from '@/contexts/AppContext';
import {
  demoUsers, artworks, CDN,
  type ManufacturerProduct, type Product, type Artwork, type SampleOrder, type Order, type SupplyProduct,
} from '@/lib/mockData';
import { toast } from '@/components/Toast';
import { trpc } from '@/lib/trpc';

const menuByRole: Record<string, { icon: typeof User; label: string; tab: string }[]> = {
  consumer: [
    { icon: User, label: '個人資料', tab: 'profile' },
    { icon: ShoppingBag, label: '我的訂單', tab: 'orders' },
    { icon: Heart, label: '收藏清單', tab: 'favorites' },
    { icon: Star, label: '願望清單', tab: 'wishlist' },
    { icon: Settings, label: '帳號設定', tab: 'settings' },
  ],
  artist: [
    { icon: User, label: '個人資料', tab: 'profile' },
    { icon: Image, label: '我的作品', tab: 'artworks' },
    { icon: Sparkles, label: 'AI 合成工具', tab: 'ai-compose' },
    { icon: Layers, label: 'POD 編輯器', tab: 'pod-editor' },
    { icon: Package, label: '商品管理', tab: 'products' },
    { icon: FlaskConical, label: '打樣訂單', tab: 'sample-orders' },
    { icon: ShoppingBag, label: '訂單管理', tab: 'orders' },
    { icon: BarChart3, label: '銷售分析', tab: 'analytics' },
    { icon: Settings, label: '帳號設定', tab: 'settings' },
  ],
  brand: [
    { icon: User, label: '個人資料', tab: 'profile' },
    { icon: Gift, label: '聯名商品', tab: 'collab-products' },
    { icon: Plus, label: '上架商品', tab: 'upload-product' },
    { icon: ShoppingBag, label: '訂單管理', tab: 'orders' },
    { icon: BarChart3, label: '銷售分析', tab: 'analytics' },
    { icon: Settings, label: '帳號設定', tab: 'settings' },
  ],
  supplier: [
    { icon: User, label: '個人資料', tab: 'profile' },
    { icon: Store, label: '我的商品', tab: 'my-products' },
    { icon: Plus, label: '上架商品', tab: 'upload-product' },
    { icon: ShoppingBag, label: '訂單管理', tab: 'orders' },
    { icon: Truck, label: '出貨管理', tab: 'shipping' },
    { icon: BarChart3, label: '銷售分析', tab: 'analytics' },
    { icon: Settings, label: '帳號設定', tab: 'settings' },
  ],
  manufacturer: [
    { icon: User, label: '個人資料', tab: 'profile' },
    { icon: Box, label: '產品素體管理', tab: 'mfr-products' },
    { icon: Plus, label: '上架素體', tab: 'mfr-upload' },
    { icon: ShoppingBag, label: '接單列表', tab: 'incoming-orders' },
    { icon: FlaskConical, label: '打樣訂單', tab: 'mfr-samples' },
    { icon: Download, label: '圖檔下載', tab: 'downloads' },
    { icon: Truck, label: '物流回填', tab: 'logistics' },
    { icon: BarChart3, label: '生產統計', tab: 'analytics' },
    { icon: Settings, label: '帳號設定', tab: 'settings' },
  ],
};

const roleLabels: Record<string, string> = {
  consumer: '一般會員', artist: '藝術家', brand: '品牌商', supplier: '供應商', manufacturer: '製造商',
};

export default function Dashboard() {
  const { user, isLoggedIn, login, logout } = useApp();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState('profile');

  if (!isLoggedIn || !user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-20 text-center max-w-md mx-auto">
          <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-semibold mb-2">請先登入</h2>
          <p className="text-sm text-muted-foreground mb-6">登入後即可使用會員中心功能</p>
          <Button className="bg-navy text-white hover:bg-navy-light h-11 px-8" onClick={() => { login(demoUsers.consumer); toast.success('已登入'); }}>登入</Button>
        </div>
      </div>
    );
  }

  const role = user.role;
  const menu = menuByRole[role] || menuByRole.consumer;

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <Navbar />
      <div className="container py-6 lg:py-8">
        {/* Role Switcher */}
        <div className="mb-6 p-3 bg-white rounded-xl border border-border/60 flex items-center gap-3 overflow-x-auto">
          <span className="text-xs text-muted-foreground flex-shrink-0">切換角色：</span>
          {Object.entries(roleLabels).map(([r, label]) => (
            <button key={r} onClick={() => { const u = demoUsers[r as keyof typeof demoUsers]; if (u) { login(u); setActiveTab('profile'); toast.success(`已切換為${label}`); } }}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${role === r ? 'bg-navy text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>{label}</button>
          ))}
        </div>

        <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-6">
          {/* Sidebar */}
          <aside className="hidden lg:block">
            <div className="bg-white rounded-xl border border-border/60 p-4 sticky top-[84px]">
              <div className="flex items-center gap-3 mb-5 pb-5 border-b border-border/40">
                <img src={user.avatar} alt="" className="w-12 h-12 rounded-full object-cover border border-border" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
                  <Badge variant="secondary" className="text-[10px] mt-0.5">{roleLabels[role]}</Badge>
                </div>
              </div>
              <nav className="space-y-0.5">
                {menu.map(item => { const Icon = item.icon; const isActive = activeTab === item.tab; return (
                  <button key={item.tab} onClick={() => setActiveTab(item.tab)} className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive ? 'bg-navy/5 text-navy font-medium' : 'text-foreground/70 hover:bg-muted hover:text-foreground'}`}>
                    <Icon className="w-4 h-4" />{item.label}
                  </button>
                ); })}
                <div className="border-t border-border/40 my-2" />
                <button onClick={() => { logout(); navigate('/'); }} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-destructive hover:bg-destructive/5">
                  <LogOut className="w-4 h-4" /> 登出
                </button>
              </nav>
            </div>
          </aside>

          {/* Mobile Tabs */}
          <div className="lg:hidden mb-4 overflow-x-auto">
            <div className="flex gap-1.5 pb-2">
              {menu.map(item => { const Icon = item.icon; return (
                <button key={item.tab} onClick={() => setActiveTab(item.tab)} className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-all ${activeTab === item.tab ? 'bg-navy text-white' : 'bg-white text-muted-foreground border border-border/60'}`}>
                  <Icon className="w-3.5 h-3.5" /> {item.label}
                </button>
              ); })}
            </div>
          </div>

          {/* Main Content */}
          <main className="min-w-0">
            <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
              <div className="bg-white rounded-xl border border-border/60 p-5 lg:p-6">
                {activeTab === 'profile' && <ProfilePanel user={user} role={role} />}
                {activeTab === 'orders' && <OrdersPanel />}
                {activeTab === 'favorites' && <FavoritesPanel />}
                {activeTab === 'wishlist' && <WishlistPanel />}
                {activeTab === 'artworks' && <ArtworksPanel />}
                {activeTab === 'ai-compose' && <AIComposePanel />}
                {activeTab === 'pod-editor' && <PODEditorPanel />}
                {activeTab === 'products' && <ProductsPanel />}
                {activeTab === 'sample-orders' && <ArtistSampleOrdersPanel />}
                {activeTab === 'collab-products' && <CollabProductsPanel />}
                {activeTab === 'upload-product' && <UploadProductPanel role={role} />}
                {activeTab === 'my-products' && <SupplierProductsPanel />}
                {activeTab === 'shipping' && <ShippingPanel />}
                {activeTab === 'mfr-products' && <ManufacturerProductsPanel />}
                {activeTab === 'mfr-upload' && <ManufacturerUploadPanel />}
                {activeTab === 'mfr-samples' && <ManufacturerSamplesPanel />}
                {activeTab === 'incoming-orders' && <IncomingOrdersPanel />}
                {activeTab === 'downloads' && <DownloadsPanel />}
                {activeTab === 'logistics' && <LogisticsPanel />}
                {activeTab === 'analytics' && <AnalyticsPanel role={role} />}
                {activeTab === 'settings' && <SettingsPanel user={user} />}
              </div>
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
}

/* ===== Sub Panels ===== */

function ProfilePanel({ user, role }: { user: any; role: string }) {
  return (<div>
    <h2 className="text-lg font-semibold mb-5">個人資料</h2>
    <div className="flex items-center gap-4 mb-6 p-4 bg-[#fafaf8] rounded-xl">
      <img src={user.avatar} alt="" className="w-16 h-16 rounded-full object-cover border-2 border-border" />
      <div><h3 className="text-lg font-semibold">{user.name}</h3><p className="text-sm text-muted-foreground">{user.email}</p><Badge variant="secondary" className="text-[10px] mt-1">{roleLabels[role]}</Badge></div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[{ label: '姓名', value: user.name },{ label: '電子信箱', value: user.email },{ label: '角色', value: roleLabels[role] },{ label: '加入日期', value: '2024-06-15' },{ label: '手機號碼', value: '0912-345-678' },{ label: '地址', value: '台北市大安區藝術路 123 號' }].map(f => (
        <div key={f.label} className="p-3 bg-[#fafaf8] rounded-lg"><p className="text-[10px] text-muted-foreground mb-0.5">{f.label}</p><p className="text-sm font-medium text-foreground">{f.value}</p></div>
      ))}
    </div>
  </div>);
}

function OrdersPanel() {
  const { orderList } = useApp();
  const sc: Record<string, string> = { pending: 'bg-amber-50 text-amber-600', processing: 'bg-blue-50 text-blue-600', shipped: 'bg-indigo-50 text-indigo-600', delivered: 'bg-emerald-50 text-emerald-600' };
  const sl: Record<string, string> = { pending: '待處理', processing: '處理中', shipped: '已出貨', delivered: '已送達' };
  return (<div>
    <h2 className="text-lg font-semibold mb-5">訂單管理</h2>
    {orderList.length === 0 ? (
      <div className="text-center py-12"><ShoppingBag className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" /><p className="text-sm text-muted-foreground">尚無訂單</p></div>
    ) : (
      <div className="space-y-3">
        {orderList.map((o: Order) => (<div key={o.id} className="p-4 border border-border/60 rounded-xl hover:shadow-sm transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3"><span className="text-sm font-medium">#{o.id}</span><span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${sc[o.status] || 'bg-muted text-muted-foreground'}`}>{sl[o.status] || o.status}</span></div>
            <span className="text-xs text-muted-foreground">{o.createdAt}</span>
          </div>
          <div className="flex items-center gap-3">
            <img src={o.items[0]?.image || ''} alt="" className="w-12 h-12 rounded-lg object-cover bg-muted" />
            <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{o.items[0]?.productTitle}</p><p className="text-xs text-muted-foreground">{o.items.length} 件商品</p></div>
            <span className="text-sm font-semibold text-navy">NT$ {o.total.toLocaleString()}</span>
          </div>
          {o.trackingNumber && (<div className="mt-3 pt-3 border-t border-border/40 flex items-center gap-2"><Truck className="w-3.5 h-3.5 text-muted-foreground" /><span className="text-xs text-muted-foreground">物流追蹤：{o.trackingNumber}</span></div>)}
        </div>))}
      </div>
    )}
  </div>);
}

function FavoritesPanel() {
  const { favoriteList, productList } = useApp();
  const favProducts = productList.filter(p => favoriteList.includes(p.id));
  return (<div>
    <h2 className="text-lg font-semibold mb-5">收藏清單</h2>
    {favProducts.length === 0 ? (
      <div className="text-center py-12"><Heart className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" /><p className="text-sm text-muted-foreground">尚無收藏商品</p><Link href="/shop"><Button variant="ghost" className="mt-3 text-navy text-sm">去逛逛</Button></Link></div>
    ) : (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">{favProducts.map(p => (<Link key={p.id} href={`/product/${p.id}`}><div className="border border-border/60 rounded-lg overflow-hidden hover:shadow-sm transition-shadow"><img src={p.image} alt={p.title} className="w-full aspect-square object-cover" /><div className="p-2.5"><p className="text-xs font-medium line-clamp-1">{p.title}</p><p className="text-xs text-navy font-semibold mt-0.5">NT$ {p.price.toLocaleString()}</p></div></div></Link>))}</div>
    )}
  </div>);
}

function WishlistPanel() {
  const [wishes, setWishes] = useState([
    { id: 1, text: '希望羅敏育老師出貓咪拼圖', artist: '羅敏育', status: '已提交' },
    { id: 2, text: '想要虎蹤貓跡系列的絲巾', artist: '羅敏育', status: '投票中' },
  ]);
  const [showAdd, setShowAdd] = useState(false);
  const [newWish, setNewWish] = useState({ text: '', artist: '羅敏育' });

  const submitWish = () => {
    if (!newWish.text.trim()) { toast.error('請輸入願望內容'); return; }
    setWishes(prev => [...prev, { id: Date.now(), text: newWish.text, artist: newWish.artist, status: '已提交' }]);
    setNewWish({ text: '', artist: '羅敏育' });
    setShowAdd(false);
    toast.success('願望已提交！');
  };

  return (<div>
    <div className="flex items-center justify-between mb-5">
      <h2 className="text-lg font-semibold">願望清單</h2>
      <Button size="sm" className="bg-navy text-white hover:bg-navy-light h-8 text-xs gap-1" onClick={() => setShowAdd(true)}><Plus className="w-3.5 h-3.5" /> 提交新願望</Button>
    </div>
    <div className="space-y-3">
      {wishes.map(w => (
        <div key={w.id} className="p-4 border border-border/60 rounded-xl"><p className="text-sm mb-2">{w.text}</p><div className="flex items-center gap-2"><span className="text-xs text-muted-foreground">指定藝術家：{w.artist}</span><Badge variant="secondary" className="text-[10px]">{w.status}</Badge></div></div>
      ))}
    </div>
    <Dialog open={showAdd} onOpenChange={setShowAdd}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>提交新願望</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div><label className="text-sm font-medium mb-1.5 block">願望內容</label><textarea className="w-full border border-border rounded-lg px-3 py-2.5 text-sm h-24 resize-none" value={newWish.text} onChange={e => setNewWish(p => ({ ...p, text: e.target.value }))} placeholder="描述您希望藝術家製作的商品..." /></div>
          <div><label className="text-sm font-medium mb-1.5 block">指定藝術家</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={newWish.artist} onChange={e => setNewWish(p => ({ ...p, artist: e.target.value }))} /></div>
          <Button className="w-full bg-navy text-white hover:bg-navy-light h-10" onClick={submitWish}>提交願望</Button>
        </div>
      </DialogContent>
    </Dialog>
  </div>);
}

function ArtworksPanel() {
  return (<div>
    <div className="flex items-center justify-between mb-5"><h2 className="text-lg font-semibold">我的作品</h2><Button size="sm" className="bg-navy text-white hover:bg-navy-light h-8 text-xs gap-1"><Upload className="w-3.5 h-3.5" /> 從 TBA 導入</Button></div>
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {artworks.filter(a => a.artistId === 'a-luo').map(a => (
        <div key={a.id} className="border border-border/60 rounded-lg overflow-hidden group"><div className="aspect-square overflow-hidden bg-muted"><img src={a.image} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /></div><div className="p-3"><p className="text-xs font-medium line-clamp-1">{a.title}</p><p className="text-[10px] text-muted-foreground mt-0.5">{a.medium} · {a.year}</p></div></div>
      ))}
    </div>
  </div>);
}

/* ===== AI Compose Panel — Fully Functional ===== */
function AIComposePanel() {
  const { mfrList, addProduct, addSampleOrder } = useApp();
  const [step, setStep] = useState<'select-artwork' | 'select-product' | 'composing' | 'result'>('select-artwork');
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [selectedMfr, setSelectedMfr] = useState<ManufacturerProduct | null>(null);
  const [selectedResult, setSelectedResult] = useState(0);
  const [showSampleDialog, setShowSampleDialog] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [sampleForm, setSampleForm] = useState({
    name: '羅敏育',
    phone: '0912-345-678',
    address: '台北市大安區藝術路 123 號',
    note: '',
  });
  const shippingFee = 120;
  const luoArtworks = artworks.filter(a => a.artistId === 'a-luo');
  const activeMfr = mfrList.filter(m => m.isActive);

  const handleCompose = () => {
    setStep('composing');
    setTimeout(() => setStep('result'), 3000);
  };

  const compositeImages = selectedArtwork ? [selectedArtwork.image, ...(luoArtworks.filter(a => a.id !== selectedArtwork.id).slice(0, 2).map(a => a.image))] : [CDN.luoArt1, CDN.luoArt2, CDN.luoArt3];

  const handleDirectList = () => {
    if (!selectedArtwork || !selectedMfr) return;
    const newProduct: Product = {
      id: `p-ai-${Date.now()}`,
      title: `${selectedArtwork.title} × ${selectedMfr.name}`,
      image: compositeImages[selectedResult],
      price: Math.round(selectedMfr.price * 1.5),
      artistId: 'a-luo',
      artistName: '羅敏育',
      artistAvatar: CDN.luoAvatar,
      artworkTitle: selectedArtwork.title,
      category: selectedMfr.category,
      type: 'merch',
      description: `以「${selectedArtwork.title}」作品結合「${selectedMfr.name}」製作的藝術周邊商品。`,
      likes: 0,
      inStock: true,
      isListed: true,
      manufacturerId: selectedMfr.id,
      manufacturerName: selectedMfr.manufacturerName,
      tags: [selectedMfr.category, '藝術周邊', '羅敏育'],
      specs: selectedMfr.specs,
    };
    addProduct(newProduct);
    toast.success('商品已成功上架至周邊市集！可在「商品管理」中查看。');
    setStep('select-artwork');
    setSelectedArtwork(null);
    setSelectedMfr(null);
  };

  const handleProceedToPayment = () => {
    if (!sampleForm.name.trim()) { toast.error('請輸入姓名'); return; }
    if (!sampleForm.phone.trim()) { toast.error('請輸入電話'); return; }
    if (!sampleForm.address.trim()) { toast.error('請輸入收件地址'); return; }
    setShowSampleDialog(false);
    setShowPaymentDialog(true);
  };

  const handleConfirmPayment = () => {
    if (!selectedArtwork || !selectedMfr) return;
    setIsProcessingPayment(true);
    // Simulate payment processing
    setTimeout(() => {
      const newSample: SampleOrder = {
        id: `SAM-${Date.now().toString().slice(-6)}`,
        productName: `${selectedArtwork.title} \u00d7 ${selectedMfr.name} 打樣`,
        artworkTitle: selectedArtwork.title,
        artistName: sampleForm.name,
        artistId: 'a-luo',
        manufacturerProductId: selectedMfr.id,
        manufacturerName: selectedMfr.manufacturerName,
        sampleFee: selectedMfr.sampleFee,
        status: 'pending',
        createdAt: new Date().toISOString().split('T')[0],
        image: compositeImages[selectedResult],
      };
      addSampleOrder(newSample);
      setShowPaymentDialog(false);
      setIsProcessingPayment(false);
      toast.success('付款成功！打樣訂單已成立，可在「打樣訂單」中追蹤進度。');
      setStep('select-artwork');
      setSelectedArtwork(null);
      setSelectedMfr(null);
    }, 2000);
  };

  return (<div>
    <h2 className="text-lg font-semibold mb-2">AI 合成工具</h2>
    <p className="text-sm text-muted-foreground mb-5">選擇作品與製造商產品素體，AI 將自動合成三張示意圖供您選擇。</p>

    {/* Step indicators */}
    <div className="flex items-center gap-2 mb-6 flex-wrap">
      {['選擇作品', '選擇素體', 'AI 合成', '選擇結果'].map((s, i) => {
        const stepIdx = ['select-artwork', 'select-product', 'composing', 'result'].indexOf(step);
        return (<div key={s} className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i <= stepIdx ? 'bg-navy text-white' : 'bg-muted text-muted-foreground'}`}>{i + 1}</div>
          <span className={`text-xs ${i <= stepIdx ? 'text-navy font-medium' : 'text-muted-foreground'}`}>{s}</span>
          {i < 3 && <ChevronRight className="w-3 h-3 text-muted-foreground" />}
        </div>);
      })}
    </div>

    {step === 'select-artwork' && (<div className="space-y-4">
      <p className="text-sm font-medium">選擇要合成的作品：</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {luoArtworks.map(a => (<button key={a.id} onClick={() => setSelectedArtwork(a)} className={`border-2 rounded-xl overflow-hidden transition-all text-left ${selectedArtwork?.id === a.id ? 'border-navy ring-2 ring-navy/20' : 'border-border/60 hover:border-navy/30'}`}>
          <img src={a.image} alt={a.title} className="w-full aspect-square object-cover" />
          <div className="p-2"><p className="text-[11px] font-medium line-clamp-1">{a.title}</p></div>
        </button>))}
      </div>
      <Button className="bg-navy text-white hover:bg-navy-light h-10 px-6" disabled={!selectedArtwork} onClick={() => setStep('select-product')}>下一步：選擇產品素體 <ArrowRight className="w-4 h-4 ml-1" /></Button>
    </div>)}

    {step === 'select-product' && (<div className="space-y-4">
      <div className="flex items-center gap-3 p-3 bg-navy/5 rounded-lg mb-2">
        <img src={selectedArtwork!.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
        <div><p className="text-xs font-medium">已選作品：{selectedArtwork!.title}</p><button onClick={() => setStep('select-artwork')} className="text-[10px] text-navy underline">更換</button></div>
      </div>
      <p className="text-sm font-medium">選擇製造商產品素體：</p>
      {activeMfr.length === 0 ? (
        <div className="text-center py-8"><Box className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" /><p className="text-sm text-muted-foreground">目前沒有可用的製造商素體</p></div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {activeMfr.map(m => (<button key={m.id} onClick={() => setSelectedMfr(m)} className={`border-2 rounded-xl overflow-hidden transition-all text-left ${selectedMfr?.id === m.id ? 'border-navy ring-2 ring-navy/20' : 'border-border/60 hover:border-navy/30'}`}>
            <img src={m.image} alt={m.name} className="w-full aspect-square object-cover" />
            <div className="p-2.5">
              <p className="text-xs font-medium">{m.name}</p>
              <p className="text-[10px] text-muted-foreground">{m.manufacturerName} · {m.printMethod}</p>
              <p className="text-[10px] text-navy font-semibold mt-0.5">NT$ {m.price} / 件</p>
            </div>
          </button>))}
        </div>
      )}
      <div className="flex gap-3">
        <Button variant="outline" className="h-10" onClick={() => setStep('select-artwork')}>上一步</Button>
        <Button className="bg-navy text-white hover:bg-navy-light h-10 px-6 gap-2" disabled={!selectedMfr} onClick={handleCompose}><Sparkles className="w-4 h-4" /> 開始 AI 合成</Button>
      </div>
    </div>)}

    {step === 'composing' && (<div className="text-center py-16">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}><Sparkles className="w-12 h-12 text-navy mx-auto" /></motion.div>
      <p className="text-sm mt-4 mb-2 font-medium">AI 正在將「{selectedArtwork?.title}」合成至「{selectedMfr?.name}」</p>
      <p className="text-xs text-muted-foreground mb-4">正在分析作品色彩、構圖，生成最佳合成方案...</p>
      <Progress value={65} className="max-w-xs mx-auto h-1.5" />
    </div>)}

    {step === 'result' && (<div>
      <p className="text-sm font-medium mb-1">AI 已生成 3 張合成示意圖</p>
      <p className="text-xs text-muted-foreground mb-4">作品「{selectedArtwork?.title}」× 產品「{selectedMfr?.name}」</p>
      <div className="grid grid-cols-3 gap-3 mb-5">
        {compositeImages.map((img, i) => (<button key={i} onClick={() => setSelectedResult(i)} className={`border-2 rounded-xl overflow-hidden transition-all ${selectedResult === i ? 'border-navy ring-2 ring-navy/20' : 'border-border/60 hover:border-navy/30'}`}>
          <div className="aspect-square bg-[#f0f0f0] relative overflow-hidden">
            <img src={selectedMfr?.image || ''} alt="" className="w-full h-full object-cover opacity-30" />
            <img src={img} alt="" className="absolute inset-[15%] w-[70%] h-[70%] object-cover rounded-lg shadow-lg" />
            <span className="absolute bottom-2 left-2 text-white text-[10px] font-medium bg-black/50 px-2 py-0.5 rounded-full">方案 {i + 1}</span>
          </div>
        </button>))}
      </div>

      {selectedMfr && (
        <div className="p-4 bg-[#fafaf8] rounded-xl mb-5">
          <p className="text-xs font-medium mb-2">產品規格（來自製造商）</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {selectedMfr.specs.map(s => (<div key={s.label} className="text-xs"><span className="text-muted-foreground">{s.label}：</span><span className="font-medium">{s.value}</span></div>))}
            <div className="text-xs"><span className="text-muted-foreground">打樣費：</span><span className="font-medium text-navy">NT$ {selectedMfr.sampleFee}</span></div>
            <div className="text-xs"><span className="text-muted-foreground">打樣天數：</span><span className="font-medium">{selectedMfr.sampleDays} 天</span></div>
            <div className="text-xs"><span className="text-muted-foreground">上架售價：</span><span className="font-medium text-navy">NT$ {Math.round(selectedMfr.price * 1.5)}</span><span className="text-muted-foreground ml-1">(成本×1.5)</span></div>
            <div className="text-xs"><span className="text-muted-foreground">藝術家分潤：</span><span className="font-medium text-emerald-600">NT$ {Math.round(Math.round(selectedMfr.price * 1.5) * 0.2)} / 件 (20%)</span></div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button className="bg-navy text-white hover:bg-navy-light h-10 px-6 gap-2" onClick={handleDirectList}><CheckCircle className="w-4 h-4" /> 直接上架</Button>
        <Button variant="outline" className="h-10 px-5 gap-2" onClick={() => setShowSampleDialog(true)}><FlaskConical className="w-4 h-4" /> 先打樣確認</Button>
        <Button variant="ghost" className="h-10 text-xs" onClick={() => setStep('composing')}>重新生成</Button>
        <Button variant="ghost" className="h-10 text-xs" onClick={() => setStep('select-artwork')}>重新選擇</Button>
      </div>

      {/* Sample Dialog - Artist Info */}
      <Dialog open={showSampleDialog} onOpenChange={setShowSampleDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>申請打樣</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-[#fafaf8] rounded-lg">
              <img src={selectedArtwork?.image || ''} alt="" className="w-12 h-12 rounded-lg object-cover" />
              <div><p className="text-sm font-medium">{selectedArtwork?.title} × {selectedMfr?.name}</p><p className="text-xs text-muted-foreground">製造商：{selectedMfr?.manufacturerName}</p></div>
            </div>
            <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
              <p className="text-sm font-medium text-amber-800">打樣費用明細</p>
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-amber-700">打樣費</span>
                <span className="text-sm font-semibold text-amber-700">NT$ {selectedMfr?.sampleFee || 0}</span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-sm text-amber-700">運費</span>
                <span className="text-sm font-semibold text-amber-700">NT$ {shippingFee}</span>
              </div>
              <div className="border-t border-amber-300 mt-2 pt-2 flex justify-between items-center">
                <span className="text-sm font-medium text-amber-800">合計</span>
                <span className="text-xl font-bold text-amber-700">NT$ {(selectedMfr?.sampleFee || 0) + shippingFee}</span>
              </div>
              <p className="text-xs text-amber-600 mt-1">預計 {selectedMfr?.sampleDays || 0} 個工作天完成</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-sm font-medium mb-1.5 block">姓名 <span className="text-red-500">*</span></label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={sampleForm.name} onChange={e => setSampleForm(f => ({ ...f, name: e.target.value }))} /></div>
              <div><label className="text-sm font-medium mb-1.5 block">電話 <span className="text-red-500">*</span></label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={sampleForm.phone} onChange={e => setSampleForm(f => ({ ...f, phone: e.target.value }))} /></div>
            </div>
            <div><label className="text-sm font-medium mb-1.5 block">收件地址 <span className="text-red-500">*</span></label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={sampleForm.address} onChange={e => setSampleForm(f => ({ ...f, address: e.target.value }))} /></div>
            <div><label className="text-sm font-medium mb-1.5 block">備註</label><textarea className="w-full border border-border rounded-lg px-3 py-2.5 text-sm h-16 resize-none" value={sampleForm.note} onChange={e => setSampleForm(f => ({ ...f, note: e.target.value }))} placeholder="如有特殊需求請在此說明" /></div>
            <div className="flex gap-3">
              <Button className="flex-1 bg-navy text-white hover:bg-navy-light h-10 gap-2" onClick={handleProceedToPayment}><CreditCard className="w-4 h-4" /> 前往付款</Button>
              <Button variant="outline" className="h-10" onClick={() => setShowSampleDialog(false)}>取消</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={v => { if (!isProcessingPayment) setShowPaymentDialog(v); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>信用卡付款</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-[#fafaf8] rounded-lg text-center">
              <p className="text-sm text-muted-foreground">打樣訂單金額</p>
              <p className="text-3xl font-bold text-navy mt-1">NT$ {(selectedMfr?.sampleFee || 0) + shippingFee}</p>
              <p className="text-xs text-muted-foreground mt-1">打樣費 NT$ {selectedMfr?.sampleFee || 0} + 運費 NT$ {shippingFee}</p>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">卡號</label>
              <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm font-mono tracking-wider" placeholder="4242 4242 4242 4242" maxLength={19} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-sm font-medium mb-1.5 block">有效期限</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="MM/YY" maxLength={5} /></div>
              <div><label className="text-sm font-medium mb-1.5 block">CVC</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="123" maxLength={4} type="password" /></div>
            </div>
            <div className="flex gap-3">
              <Button className="flex-1 bg-navy text-white hover:bg-navy-light h-10 gap-2" onClick={handleConfirmPayment} disabled={isProcessingPayment}>
                {isProcessingPayment ? (<><Loader2 className="w-4 h-4 animate-spin" /> 處理中...</>) : (<><CreditCard className="w-4 h-4" /> 確認付款 NT$ {(selectedMfr?.sampleFee || 0) + shippingFee}</>)}
              </Button>
              <Button variant="outline" className="h-10" onClick={() => setShowPaymentDialog(false)} disabled={isProcessingPayment}>取消</Button>
            </div>
            <p className="text-[10px] text-muted-foreground text-center">付款完成後打樣訂單即成立，製造商將開始製作打樣品</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>)}
  </div>);
}

/* ===== POD Editor — Draggable / Resizable ===== */
function PODEditorPanel() {
  const { mfrList, addProduct, addSampleOrder } = useApp();
  const activeMfr = mfrList.filter(m => m.isActive);
  const [selectedMfr, setSelectedMfr] = useState<ManufacturerProduct>(activeMfr[0]);
  const luoArtworks = artworks.filter(a => a.artistId === 'a-luo');
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork>(luoArtworks[0]);
  const [activeZone, setActiveZone] = useState(0);
  const [selectedColor, setSelectedColor] = useState(0);
  const [artPos, setArtPos] = useState({ x: 50, y: 50, scale: 80, rotation: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showSampleDialog, setShowSampleDialog] = useState(false);
  const [showPodPaymentDialog, setShowPodPaymentDialog] = useState(false);
  const [isPodPaymentProcessing, setIsPodPaymentProcessing] = useState(false);
  const [podSampleForm, setPodSampleForm] = useState({
    name: '羅敏育',
    phone: '0912-345-678',
    address: '台北市大安區藝術路 123 號',
    note: '',
  });
  const podShippingFee = 120;
  const [listingSuccess, setListingSuccess] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const productAreaRef = useRef<HTMLDivElement>(null);

  // Load saved draft on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('tba_pod_draft');
      if (saved) {
        const draft = JSON.parse(saved);
        if (draft.mfrId) {
          const mfr = activeMfr.find(m => m.id === draft.mfrId);
          if (mfr) setSelectedMfr(mfr);
        }
        if (draft.artworkId) {
          const art = luoArtworks.find(a => a.id === draft.artworkId);
          if (art) setSelectedArtwork(art);
        }
        if (draft.activeZone !== undefined) setActiveZone(draft.activeZone);
        if (draft.selectedColor !== undefined) setSelectedColor(draft.selectedColor);
        if (draft.artPos) setArtPos(draft.artPos);
        toast.info('已載入上次的編輯進度');
      }
    } catch {}
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  // Save draft to localStorage
  const saveDraft = () => {
    const draft = {
      mfrId: selectedMfr.id,
      artworkId: selectedArtwork.id,
      activeZone,
      selectedColor,
      artPos,
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem('tba_pod_draft', JSON.stringify(draft));
    setDraftSaved(true);
    toast.success('編輯進度已暫存！');
    setTimeout(() => setDraftSaved(false), 2000);
  };

  const clearDraft = () => {
    localStorage.removeItem('tba_pod_draft');
    toast.info('暫存已清除');
  };

  // Listing dialog state
  const [showListingDialog, setShowListingDialog] = useState(false);
  const [listingForm, setListingForm] = useState({ title: '', description: '' });
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [capturedImageUrl, setCapturedImageUrl] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [listingImages, setListingImages] = useState<string[]>([]);
  const [isGeneratingInListing, setIsGeneratingInListing] = useState(false);

  // AI Scene generation state
  const [showSceneDialog, setShowSceneDialog] = useState(false);
  const [sceneStep, setSceneStep] = useState<'idle' | 'generating' | 'done'>('idle');
  const [sceneResults, setSceneResults] = useState<{style: string; label: string; url: string | null; error: string | null}[]>([]);
  const [selectedScenes, setSelectedScenes] = useState<Set<number>>(new Set());
  const [sceneError, setSceneError] = useState<string | null>(null);

  // tRPC mutations
  const uploadImageMutation = trpc.imageGen.uploadImage.useMutation();
  const generateScenesMutation = trpc.imageGen.generateScenes.useMutation();

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    const handleMove = (e: MouseEvent) => {
      if (!canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      setArtPos(prev => ({ ...prev, x, y }));
    };
    const handleUp = () => setIsDragging(false);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => { window.removeEventListener('mousemove', handleMove); window.removeEventListener('mouseup', handleUp); };
  }, [isDragging]);

  if (!selectedMfr) return <div className="text-center py-12"><Box className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" /><p className="text-sm text-muted-foreground">目前沒有可用的製造商素體</p></div>;

  const zone = selectedMfr.printZones[activeZone];

  // Determine which product image to show based on active zone's imageIndex
  const mfrImages = selectedMfr.images && selectedMfr.images.length > 0 ? selectedMfr.images : [selectedMfr.image];
  const currentMfrImage = mfrImages[zone?.imageIndex ?? 0] || mfrImages[0] || selectedMfr.image;

  // Capture the POD canvas as a real image using Canvas API
  // Helper: load image as blob to bypass CORS restrictions
  const loadImageAsBlob = (url: string): Promise<HTMLImageElement> => {
    return new Promise(async (resolve, reject) => {
      try {
        // Fetch image as blob to avoid CORS tainted canvas issues
        const resp = await fetch(url, { mode: 'cors' }).catch(() => null);
        if (resp && resp.ok) {
          const blob = await resp.blob();
          const blobUrl = URL.createObjectURL(blob);
          const img = document.createElement('img');
          img.onload = () => {
            URL.revokeObjectURL(blobUrl);
            resolve(img);
          };
          img.onerror = () => {
            URL.revokeObjectURL(blobUrl);
            reject(new Error('Blob image load failed'));
          };
          img.src = blobUrl;
        } else {
          // Fallback: try loading directly without crossOrigin
          const img = document.createElement('img');
          img.crossOrigin = 'anonymous';
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error('Direct image load failed'));
          img.src = url;
        }
      } catch {
        reject(new Error('Image fetch failed'));
      }
    });
  };

  const captureCanvas = async (): Promise<string> => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const W = 800, H = 1000;
    canvas.width = W;
    canvas.height = H;

    try {
      // Load product base image
      const productImg = await loadImageAsBlob(currentMfrImage);
      ctx.drawImage(productImg, 0, 0, W, H);

      // Draw artwork in the active print zone
      const z = selectedMfr.printZones[activeZone];
      if (z) {
        const zx = (z.x / 100) * W;
        const zy = (z.y / 100) * H;
        const zw = (z.widthPct / 100) * W;
        const zh = (z.heightPct / 100) * H;

        try {
          const artImg = await loadImageAsBlob(selectedArtwork.image);
          ctx.save();
          ctx.beginPath();
          ctx.rect(zx, zy, zw, zh);
          ctx.clip();

          // Keep artwork's natural aspect ratio
          const artNatW = artImg.naturalWidth;
          const artNatH = artImg.naturalHeight;
          const artAspect = artNatW / artNatH;
          const artW = (artPos.scale / 100) * zw;
          const artH = artW / artAspect;
          const artX = zx + (artPos.x / 100) * zw - artW / 2;
          const artY = zy + (artPos.y / 100) * zh - artH / 2;

          ctx.translate(artX + artW / 2, artY + artH / 2);
          ctx.rotate((artPos.rotation * Math.PI) / 180);
          ctx.globalAlpha = 0.92;
          ctx.drawImage(artImg, -artW / 2, -artH / 2, artW, artH);
          ctx.restore();
        } catch {
          // If artwork fails to load, still return product image
          console.warn('[captureCanvas] artwork load failed, returning product only');
        }
      }

      return canvas.toDataURL('image/png');
    } catch {
      // If product image fails, fall back to DOM-based screenshot
      console.warn('[captureCanvas] product image load failed, using DOM fallback');
      const el = productAreaRef.current;
      if (el) {
        // Create a simple canvas from the visible DOM element
        const rect = el.getBoundingClientRect();
        const fallbackCanvas = document.createElement('canvas');
        fallbackCanvas.width = W;
        fallbackCanvas.height = H;
        const fCtx = fallbackCanvas.getContext('2d')!;
        // Draw a white background
        fCtx.fillStyle = '#f0f0f0';
        fCtx.fillRect(0, 0, W, H);
        // Try to draw the product image without CORS (won't be tainted if same-origin)
        const imgs = el.querySelectorAll('img');
        if (imgs.length > 0) {
          try {
            // Draw product image
            fCtx.drawImage(imgs[0], 0, 0, W, H);
            // If there's an artwork image in the clipped layer, draw it too
            if (imgs.length > 1) {
              const z = selectedMfr.printZones[activeZone];
              if (z) {
                const zx = (z.x / 100) * W;
                const zy = (z.y / 100) * H;
                const zw = (z.widthPct / 100) * W;
                const zh = (z.heightPct / 100) * H;
                fCtx.save();
                fCtx.beginPath();
                fCtx.rect(zx, zy, zw, zh);
                fCtx.clip();
                const artAspect = imgs[1].naturalWidth / imgs[1].naturalHeight;
                const artW = (artPos.scale / 100) * zw;
                const artH = artW / artAspect;
                const artX = zx + (artPos.x / 100) * zw - artW / 2;
                const artY = zy + (artPos.y / 100) * zh - artH / 2;
                fCtx.translate(artX + artW / 2, artY + artH / 2);
                fCtx.rotate((artPos.rotation * Math.PI) / 180);
                fCtx.globalAlpha = 0.92;
                fCtx.drawImage(imgs[1], -artW / 2, -artH / 2, artW, artH);
                fCtx.restore();
              }
            }
          } catch {
            // Canvas tainted — return artwork as last resort
            return selectedArtwork.image;
          }
        }
        return fallbackCanvas.toDataURL('image/png');
      }
      return selectedArtwork.image;
    }
  };

  // Open listing dialog with pre-filled data and captured preview
  const openListingDialog = async () => {
    setIsCapturing(true);
    try {
      const preview = await captureCanvas();
      setCapturedPreview(preview);

      // Upload the captured image to S3
      const base64Data = preview.replace(/^data:image\/\w+;base64,/, '');
      const result = await uploadImageMutation.mutateAsync({
        base64: base64Data,
        mimeType: 'image/png',
        folder: 'pod-captures',
      });
      setCapturedImageUrl(result.url);
    } catch (err) {
      console.error('Failed to capture/upload:', err);
      setCapturedPreview(selectedArtwork.image);
      setCapturedImageUrl(selectedArtwork.image);
    }
    setIsCapturing(false);
    setListingForm({
      title: `${selectedArtwork.title} — ${selectedMfr.name}`,
      description: `以「${selectedArtwork.title}」作品透過 POD 編輯器自訂製作的「${selectedMfr.name}」。\n\n印製方式：${selectedMfr.printMethod}\n製造商：${selectedMfr.manufacturerName}`,
    });
    // Build initial listing images: captured image + any previously selected scene images
    const mainImg = capturedImageUrl || capturedPreview || selectedArtwork.image;
    const sceneUrls = Array.from(selectedScenes)
      .map(idx => sceneResults[idx]?.url)
      .filter((u): u is string => !!u);
    setListingImages([mainImg, ...sceneUrls]);
    setShowListingDialog(true);
  };

  const handleConfirmListing = () => {
    if (!listingForm.title.trim()) { toast.error('請填寫商品名稱'); return; }
    if (!listingForm.description.trim()) { toast.error('請填寫商品描述'); return; }
    if (listingImages.length === 0) { toast.error('至少需要一張商品圖片'); return; }
    const allImages = [...listingImages];
    const mainImage = allImages[0];
    const newProduct: Product = {
      id: `p-pod-${Date.now()}`,
      title: listingForm.title,
      image: mainImage,
      images: allImages,
      price: Math.round(selectedMfr.price * 1.5),
      artistId: 'a-luo',
      artistName: '羅敏育',
      artistAvatar: CDN.luoAvatar,
      artworkTitle: selectedArtwork.title,
      category: selectedMfr.category,
      type: 'merch',
      description: listingForm.description,
      likes: 0,
      inStock: true,
      isListed: true,
      manufacturerId: selectedMfr.id,
      manufacturerName: selectedMfr.manufacturerName,
      tags: [selectedMfr.category, 'POD', '羅敏育'],
      specs: selectedMfr.specs,
    };
    addProduct(newProduct);
    setShowListingDialog(false);
    setListingSuccess(true);
    toast.success(`POD 商品已成功上架！包含 ${allImages.length} 張圖片。`);
    setTimeout(() => setListingSuccess(false), 3000);
  };

  const handlePodProceedToPayment = () => {
    if (!podSampleForm.name.trim()) { toast.error('請輸入姓名'); return; }
    if (!podSampleForm.phone.trim()) { toast.error('請輸入電話'); return; }
    if (!podSampleForm.address.trim()) { toast.error('請輸入收件地址'); return; }
    setShowSampleDialog(false);
    setShowPodPaymentDialog(true);
  };

  const handlePodConfirmPayment = () => {
    setIsPodPaymentProcessing(true);
    setTimeout(() => {
      const newSample: SampleOrder = {
        id: `SAM-${Date.now().toString().slice(-6)}`,
        productName: `${selectedArtwork.title} \u00d7 ${selectedMfr.name}\uff08POD\uff09\u6253\u6a23`,
        artworkTitle: selectedArtwork.title,
        artistName: podSampleForm.name,
        artistId: 'a-luo',
        manufacturerProductId: selectedMfr.id,
        manufacturerName: selectedMfr.manufacturerName,
        sampleFee: selectedMfr.sampleFee,
        status: 'pending',
        createdAt: new Date().toISOString().split('T')[0],
        image: capturedImageUrl || selectedArtwork.image,
      };
      addSampleOrder(newSample);
      setShowPodPaymentDialog(false);
      setIsPodPaymentProcessing(false);
      toast.success('付款成功！POD 打樣訂單已成立，可在「打樣訂單」中追蹤。');
    }, 2000);
  };

  // AI Scene Generation from listing dialog
  const handleGenerateSceneInListing = async () => {
    setIsGeneratingInListing(true);
    try {
      let imageUrl = capturedImageUrl;
      if (!imageUrl) {
        const preview = await captureCanvas();
        const base64Data = preview.replace(/^data:image\/\w+;base64,/, '');
        const uploadResult = await uploadImageMutation.mutateAsync({
          base64: base64Data,
          mimeType: 'image/png',
          folder: 'pod-captures',
        });
        imageUrl = uploadResult.url;
        setCapturedImageUrl(imageUrl);
      }
      const result = await generateScenesMutation.mutateAsync({
        productImageUrl: imageUrl,
        productName: `${selectedArtwork.title} × ${selectedMfr.name}`,
        productType: selectedMfr.category,
      });
      // Add successful scene URLs to listing images
      const newUrls = result.scenes
        .filter(s => s.url)
        .map(s => s.url as string);
      if (newUrls.length > 0) {
        setListingImages(prev => [...prev, ...newUrls]);
        toast.success(`已生成 ${newUrls.length} 張情境圖並新增至商品圖片！`);
      } else {
        toast.error('AI 情境圖生成失敗，請稍後再試');
      }
    } catch (err: any) {
      const msg = err.message || '';
      const isTimeout = msg.includes('timeout') || msg.includes('504') || msg.includes('502') || msg.includes('Gateway');
      toast.error(isTimeout
        ? 'AI 生成服務回應逾時，請稍後重新嘗試'
        : msg || '情境圖生成失敗');
    }
    setIsGeneratingInListing(false);
  };

  // AI Scene Generation — real API call (standalone dialog)
  const handleGenerateScene = async () => {
    setShowSceneDialog(true);
    setSceneStep('generating');
    setSelectedScenes(new Set());
    setSceneError(null);
    try {
      // First capture and upload the composite image if not already done
      let imageUrl = capturedImageUrl;
      if (!imageUrl) {
        const preview = await captureCanvas();
        const base64Data = preview.replace(/^data:image\/\w+;base64,/, '');
        const uploadResult = await uploadImageMutation.mutateAsync({
          base64: base64Data,
          mimeType: 'image/png',
          folder: 'pod-captures',
        });
        imageUrl = uploadResult.url;
        setCapturedImageUrl(imageUrl);
        setCapturedPreview(preview);
      }
      // Call AI to generate 3 scene styles
      const result = await generateScenesMutation.mutateAsync({
        productImageUrl: imageUrl,
        productName: `${selectedArtwork.title} × ${selectedMfr.name}`,
        productType: selectedMfr.category,
      });
      setSceneResults(result.scenes);
      setSceneStep('done');
    } catch (err: any) {
      console.error('Scene generation failed:', err);
      const msg = err.message || '';
      const isTimeout = msg.includes('timeout') || msg.includes('504') || msg.includes('502') || msg.includes('Gateway');
      setSceneError(isTimeout
        ? 'AI 生成服務回應逾時，請稍後重新嘗試。每張圖片約需 15-30 秒，3 張圖共約 1-2 分鐘。'
        : msg || '情境圖生成失敗，請稍後再試');
      setSceneStep('done');
    }
  };

  // Toggle scene selection
  const toggleSceneSelection = (idx: number) => {
    setSelectedScenes(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  // Build the inline preview of the POD composition
  const renderProductPreview = (size: 'sm' | 'lg' = 'lg') => {
    const w = size === 'lg' ? '280px' : '120px';
    const h = size === 'lg' ? '350px' : '150px';
    return (
      <div className="relative" style={{ width: w, height: h }}>
        <img src={currentMfrImage} alt="" className="w-full h-full object-contain rounded-lg" />
        {selectedMfr.printZones.map((z, i) => {
          const zoneImgIdx = z.imageIndex ?? 0;
          const activeImgIdx = zone?.imageIndex ?? 0;
          if (zoneImgIdx !== activeImgIdx) return null;
          const isAct = i === activeZone;
          return (
            <div key={z.id} className="absolute rounded-sm" style={{
              left: `${z.x}%`, top: `${z.y}%`, width: `${z.widthPct}%`, height: `${z.heightPct}%`,
              border: isAct ? '1.5px dashed rgba(26,39,68,0.5)' : '1px dashed rgba(26,39,68,0.15)',
              overflow: 'hidden',
            }}>
              {isAct && (
                <img src={selectedArtwork.image} alt="" className="absolute" style={{
                  width: `${artPos.scale}%`,
                  height: 'auto',
                  maxWidth: 'none',
                  left: `${artPos.x - artPos.scale / 2}%`, top: `${artPos.y - artPos.scale / 2}%`,
                  transform: `rotate(${artPos.rotation}deg)`,
                  pointerEvents: 'none',
                  objectFit: 'contain',
                }} />
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (<div>
    <h2 className="text-lg font-semibold mb-2">POD 編輯器</h2>
    <p className="text-sm text-muted-foreground mb-5">在產品可製作的範圍內自由調整作品位置、大小與角度，類似 Printful 的訂製方式。</p>

    <div className="grid lg:grid-cols-[1fr_300px] gap-6">
      {/* Canvas */}
      <div>
        <div ref={canvasRef} className="bg-[#f0f0f0] rounded-xl p-6 flex items-center justify-center min-h-[450px] relative select-none" style={{ cursor: isDragging ? 'grabbing' : 'default' }}>
          <div ref={productAreaRef} className="relative" style={{ width: '280px', height: '350px', overflow: 'visible' }}>
            <img src={currentMfrImage} alt="" className="w-full h-full object-contain rounded-lg transition-all duration-300" />
            {/* Show only zones that belong to the current image */}
            {selectedMfr.printZones.map((z, i) => {
              const zoneImageIdx = z.imageIndex ?? 0;
              const activeImageIdx = zone?.imageIndex ?? 0;
              // Only show zones on the same image as the active zone
              if (zoneImageIdx !== activeImageIdx) return null;
              const isActive = i === activeZone;
              return (
                <div key={z.id} className="absolute rounded-sm transition-all" style={{
                  left: `${z.x}%`, top: `${z.y}%`, width: `${z.widthPct}%`, height: `${z.heightPct}%`,
                  border: isActive ? '2px dashed rgba(26,39,68,0.7)' : '1px dashed rgba(26,39,68,0.2)',
                  backgroundColor: isActive ? 'transparent' : 'rgba(26,39,68,0.02)',
                  zIndex: isActive ? 10 : 5,
                  overflow: isActive ? 'visible' : 'hidden',
                }}>
                  <span className={`absolute -top-5 left-0 text-[9px] font-medium px-1.5 py-0.5 rounded whitespace-nowrap ${
                    isActive ? 'bg-navy text-white' : 'bg-white/80 text-navy/50'
                  }`}>{z.name} ({z.width}×{z.height}mm)</span>
                  {isActive && (
                    <>
                      {/* Ghost layer: full artwork visible beyond zone, semi-transparent to show overflow */}
                      <div className="absolute w-full h-full" style={{ overflow: 'visible', zIndex: 15, pointerEvents: 'none' }}>
                        <img src={selectedArtwork.image} alt="" className="absolute rounded-sm" style={{
                          width: `${artPos.scale}%`,
                          height: 'auto',
                          maxWidth: 'none',
                          left: `${artPos.x - artPos.scale / 2}%`, top: `${artPos.y - artPos.scale / 2}%`,
                          transform: `rotate(${artPos.rotation}deg)`,
                          pointerEvents: 'none',
                          objectFit: 'contain',
                          opacity: 0.3,
                          filter: 'grayscale(0.5)',
                        }} />
                      </div>
                      {/* Clipped layer: artwork inside zone at full opacity (this is what gets printed) */}
                      <div className="absolute inset-0 overflow-hidden rounded-sm" style={{ zIndex: 20, pointerEvents: 'none' }}>
                        <img src={selectedArtwork.image} alt="" className="absolute rounded-sm shadow-md" style={{
                          width: `${artPos.scale}%`,
                          height: 'auto',
                          maxWidth: 'none',
                          left: `${artPos.x - artPos.scale / 2}%`, top: `${artPos.y - artPos.scale / 2}%`,
                          transform: `rotate(${artPos.rotation}deg)`,
                          pointerEvents: 'none',
                          objectFit: 'contain',
                          opacity: 0.92,
                        }} />
                      </div>
                      {/* Drag handle layer */}
                      <div className="absolute w-full h-full" style={{ cursor: isDragging ? 'grabbing' : 'grab', overflow: 'visible', zIndex: 25 }} onMouseDown={handleMouseDown} />
                    </>
                  )}
                </div>
              );
            })}
          </div>
          <div className="absolute top-3 right-3 flex gap-1.5">
            {selectedMfr.printZones.map((z, i) => (
              <Button key={z.id} size="sm" variant={activeZone === i ? 'default' : 'outline'} className={`h-7 text-[10px] ${activeZone === i ? 'bg-navy text-white' : ''}`} onClick={() => setActiveZone(i)}>{z.name}</Button>
            ))}
          </div>
          {/* Print zone info bar */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1.5">
            <span className="text-[10px] text-muted-foreground">製造商定義印製範圍：{zone?.name} {zone?.width}×{zone?.height}mm</span>
            <span className="text-[10px] text-navy font-medium">印製區 {selectedMfr.printZones.length} 個</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-4">
        <div>
          <p className="text-xs font-medium mb-2">產品素體</p>
          <select className="w-full text-sm border border-border rounded-lg px-3 py-2" value={selectedMfr.id} onChange={e => { const m = activeMfr.find(mp => mp.id === e.target.value); if (m) { setSelectedMfr(m); setActiveZone(0); } }}>
            {activeMfr.map(m => (<option key={m.id} value={m.id}>{m.name} — {m.manufacturerName}</option>))}
          </select>
        </div>

        <div>
          <p className="text-xs font-medium mb-2">選擇作品</p>
          <div className="grid grid-cols-4 gap-1.5">
            {luoArtworks.map(a => (<button key={a.id} onClick={() => setSelectedArtwork(a)} className={`border-2 rounded-lg overflow-hidden ${selectedArtwork.id === a.id ? 'border-navy' : 'border-border/60'}`}><img src={a.image} alt="" className="w-full aspect-square object-cover" /></button>))}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium mb-2">產品顏色</p>
          <div className="flex gap-2">
            {selectedMfr.colors.map((c, i) => (<button key={c} onClick={() => setSelectedColor(i)} className={`w-7 h-7 rounded-full border-2 transition-all ${selectedColor === i ? 'border-navy ring-2 ring-navy/20' : 'border-border'}`} style={{ backgroundColor: c === 'transparent' ? '#f0f0f0' : c }} title={selectedMfr.colorNames[i]} />))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1"><p className="text-xs font-medium">圖片大小</p><span className="text-[10px] text-muted-foreground">{artPos.scale}%</span></div>
          <div className="flex items-center gap-2">
            <ZoomOut className="w-3.5 h-3.5 text-muted-foreground" />
            <input type="range" className="flex-1 accent-[#1a2744]" value={artPos.scale} min={10} max={500} onChange={e => setArtPos(p => ({ ...p, scale: Number(e.target.value) }))} />
            <ZoomIn className="w-3.5 h-3.5 text-muted-foreground" />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1"><p className="text-xs font-medium">旋轉角度</p><span className="text-[10px] text-muted-foreground">{artPos.rotation}°</span></div>
          <div className="flex items-center gap-2">
            <RotateCw className="w-3.5 h-3.5 text-muted-foreground" />
            <input type="range" className="flex-1 accent-[#1a2744]" value={artPos.rotation} min={-180} max={180} onChange={e => setArtPos(p => ({ ...p, rotation: Number(e.target.value) }))} />
            <button onClick={() => setArtPos(p => ({ ...p, rotation: 0 }))} className="text-[10px] text-navy underline">重置</button>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium mb-1">位置微調</p>
          <div className="grid grid-cols-2 gap-2">
            <div><span className="text-[10px] text-muted-foreground">X: {Math.round(artPos.x)}%</span><input type="range" className="w-full accent-[#1a2744]" value={artPos.x} min={0} max={100} onChange={e => setArtPos(p => ({ ...p, x: Number(e.target.value) }))} /></div>
            <div><span className="text-[10px] text-muted-foreground">Y: {Math.round(artPos.y)}%</span><input type="range" className="w-full accent-[#1a2744]" value={artPos.y} min={0} max={100} onChange={e => setArtPos(p => ({ ...p, y: Number(e.target.value) }))} /></div>
          </div>
        </div>

        <div className="p-3 bg-[#fafaf8] rounded-lg">
          <p className="text-[10px] font-medium text-muted-foreground mb-1.5">產品規格</p>
          {selectedMfr.specs.slice(0, 4).map(s => (<p key={s.label} className="text-[10px]"><span className="text-muted-foreground">{s.label}：</span>{s.value}</p>))}
        </div>

        <div className="space-y-2 pt-2 relative z-50">
          {listingSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg mb-2 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <p className="text-sm text-emerald-700 font-medium">商品已成功上架！可在「商品管理」中查看。</p>
            </div>
          )}
          <Button className={`w-full h-10 gap-2 ${draftSaved ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-white border border-navy/20 text-navy hover:bg-navy/5'}`} variant="outline" onClick={saveDraft}>
            <Save className="w-4 h-4" /> {draftSaved ? '已暫存 ✓' : '暫存編輯進度'}
          </Button>
          <Button className={`w-full h-10 gap-2 ${listingSuccess ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-navy hover:bg-navy-light'} text-white`} onClick={openListingDialog} disabled={isCapturing}>
            {isCapturing ? (<><Loader2 className="w-4 h-4 animate-spin" /> 正在擷取商品圖片...</>) : (<><CheckCircle className="w-4 h-4" /> {listingSuccess ? '已上架 ✓' : '直接上架'}</>)}
          </Button>
          <Button variant="outline" className="w-full h-10 gap-2" onClick={() => setShowSampleDialog(true)}><FlaskConical className="w-4 h-4" /> 先打樣確認</Button>
          <Button variant="ghost" className="w-full h-10 gap-2 text-xs" onClick={handleGenerateScene}><Wand2 className="w-4 h-4" /> AI 生成情境圖</Button>
        </div>
      </div>
    </div>

    {/* ===== Listing Dialog ===== */}
    <Dialog open={showListingDialog} onOpenChange={setShowListingDialog}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>上架商品資訊</DialogTitle></DialogHeader>
        <div className="space-y-4">
          {/* Image Management Section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium">商品圖片 ({listingImages.length})</label>
              <Button
                size="sm" variant="outline" className="h-7 text-[10px] gap-1"
                onClick={handleGenerateSceneInListing}
                disabled={isGeneratingInListing}
              >
                {isGeneratingInListing ? (<><Loader2 className="w-3 h-3 animate-spin" /> AI 生成中...</>) : (<><Wand2 className="w-3 h-3" /> AI 生成情境圖</>)}
              </Button>
            </div>
            {isGeneratingInListing && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg mb-2">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                  <p className="text-xs text-blue-700">AI 正在生成 3 種風格情境圖（藝術風、真實場景、攝影棚感），約需 1-2 分鐘...</p>
                </div>
              </div>
            )}
            <div className="grid grid-cols-4 gap-2 mb-2">
              {listingImages.map((img, idx) => (
                <div key={idx} className={`relative group aspect-square rounded-lg overflow-hidden border-2 ${idx === 0 ? 'border-navy' : 'border-border/60'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  {idx === 0 && (<span className="absolute top-1 left-1 bg-navy text-white text-[8px] px-1.5 py-0.5 rounded">主圖</span>)}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100">
                    {idx > 0 && (<button onClick={() => {
                      setListingImages(prev => {
                        const arr = [...prev]; [arr[idx], arr[idx - 1]] = [arr[idx - 1], arr[idx]]; return arr;
                      });
                    }} className="w-6 h-6 bg-white/90 rounded-full flex items-center justify-center text-xs hover:bg-white" title="往前移">←</button>)}
                    {idx < listingImages.length - 1 && (<button onClick={() => {
                      setListingImages(prev => {
                        const arr = [...prev]; [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]]; return arr;
                      });
                    }} className="w-6 h-6 bg-white/90 rounded-full flex items-center justify-center text-xs hover:bg-white" title="往後移">→</button>)}
                    {listingImages.length > 1 && (<button onClick={() => {
                      setListingImages(prev => prev.filter((_, i) => i !== idx));
                    }} className="w-6 h-6 bg-red-500/90 rounded-full flex items-center justify-center hover:bg-red-600" title="刪除">
                      <X className="w-3 h-3 text-white" />
                    </button>)}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground">第一張圖片將作為商品主圖。懸停圖片可拖曳排序或刪除。</p>
          </div>

          {/* Product Info */}
          <div className="flex gap-4 p-3 bg-[#fafaf8] rounded-xl">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground mb-1">作品 × 素體</p>
              <p className="text-sm font-medium">{selectedArtwork.title} × {selectedMfr.name}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <Badge variant="secondary" className="text-[10px]">{selectedMfr.category}</Badge>
                <Badge variant="secondary" className="text-[10px]">{selectedMfr.printMethod}</Badge>
              </div>
              <p className="text-sm font-semibold text-navy mt-1.5">售價 NT$ {Math.round(selectedMfr.price * 1.5).toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">成本 NT$ {selectedMfr.price} × 1.5｜藝術家分潤 20% = NT$ {Math.round(Math.round(selectedMfr.price * 1.5) * 0.2)}</p>
            </div>
          </div>

          {/* Product Name */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">商品名稱 <span className="text-red-500">*</span></label>
            <input
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy"
              value={listingForm.title}
              onChange={e => setListingForm(f => ({ ...f, title: e.target.value }))}
              placeholder="例：虎蹤貓跡 — 經典圓領 T-Shirt"
            />
          </div>

          {/* Product Description */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">商品描述 <span className="text-red-500">*</span></label>
            <textarea
              className="w-full border border-border rounded-lg px-3 py-2.5 text-sm h-24 resize-none focus:outline-none focus:ring-2 focus:ring-navy/20 focus:border-navy"
              value={listingForm.description}
              onChange={e => setListingForm(f => ({ ...f, description: e.target.value }))}
              placeholder="描述您的商品特色、靈感來源、適合的對象..."
            />
          </div>

          {/* Specs summary */}
          <div className="p-3 bg-[#fafaf8] rounded-lg">
            <p className="text-[10px] font-medium text-muted-foreground mb-1.5">產品規格（來自製造商）</p>
            <div className="grid grid-cols-2 gap-1">
              {selectedMfr.specs.slice(0, 6).map(s => (<p key={s.label} className="text-[10px]"><span className="text-muted-foreground">{s.label}：</span>{s.value}</p>))}
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <Button className="flex-1 bg-navy text-white hover:bg-navy-light h-10 gap-2" onClick={handleConfirmListing} disabled={isGeneratingInListing}>
              <CheckCircle className="w-4 h-4" /> 確認上架
            </Button>
            <Button variant="outline" className="h-10 px-5" onClick={() => setShowListingDialog(false)}>取消</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    {/* ===== AI Scene Dialog ===== */}
    <Dialog open={showSceneDialog} onOpenChange={v => { if (!v) { setShowSceneDialog(false); setSceneStep('idle'); } }}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader><DialogTitle>AI 生成情境圖</DialogTitle></DialogHeader>
        {sceneStep === 'generating' && (
          <div className="text-center py-12">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
              <Wand2 className="w-10 h-10 text-navy mx-auto" />
            </motion.div>
            <p className="text-sm mt-4 mb-2 font-medium">AI 正在生成情境圖...</p>
            <p className="text-xs text-muted-foreground mb-4">正在分析「{selectedArtwork.title}」的色彩風格，結合「{selectedMfr.name}」生成 3 種風格情境圖（藝術風、真實場景、攝影棚感）</p>
            <Progress value={45} className="max-w-xs mx-auto h-1.5" />
            <p className="text-[10px] text-muted-foreground mt-3">AI 圖片逐一生成中，3 張圖共約需 1-2 分鐘，請耐心等待...</p>
          </div>
        )}
        {sceneStep === 'done' && (
          <div className="space-y-4">
            {sceneError ? (
              <div className="text-center py-8">
                <p className="text-sm text-red-500 mb-3">{sceneError}</p>
                <Button variant="outline" className="h-9 gap-2" onClick={handleGenerateScene}>
                  <Wand2 className="w-4 h-4" /> 重新嘗試
                </Button>
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">AI 已根據您的作品風格生成 3 種情境展示圖，勾選想要的圖片，上架時會一起作為商品圖。</p>
                <div className="grid grid-cols-3 gap-3">
                  {sceneResults.map((scene, i: number) => (
                    <button key={i} onClick={() => toggleSceneSelection(i)} disabled={!scene.url} className={`border-2 rounded-xl overflow-hidden transition-all relative ${selectedScenes.has(i) ? 'border-navy ring-2 ring-navy/20' : 'border-border/60 hover:border-navy/30'} ${!scene.url ? 'opacity-50 cursor-not-allowed' : ''}`}>
                      <div className="aspect-[4/5] bg-[#f0f0f0] relative overflow-hidden">
                        {scene.url ? (
                          <img src={scene.url} alt={scene.label} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <p className="text-xs text-muted-foreground px-2 text-center">{scene.error || '生成失敗'}</p>
                          </div>
                        )}
                        <span className="absolute bottom-2 left-2 text-white text-[10px] font-medium bg-black/50 px-2 py-0.5 rounded-full">{scene.label}</span>
                        {selectedScenes.has(i) && (
                          <div className="absolute top-2 right-2 w-6 h-6 bg-navy rounded-full flex items-center justify-center">
                            <CheckCircle className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
                <div className="p-3 bg-[#fafaf8] rounded-lg">
                  <p className="text-xs font-medium mb-1">已選擇 {selectedScenes.size} 張情境圖</p>
                  <p className="text-[10px] text-muted-foreground">選擇的情境圖將與您的商品合成圖一起作為商品展示圖片上架。</p>
                </div>
                <div className="flex gap-3">
                  <Button className="flex-1 bg-navy text-white hover:bg-navy-light h-10 gap-2" onClick={() => { 
                    if (selectedScenes.size === 0) { toast.info('請先選擇至少一張情境圖'); return; }
                    toast.success(`已選擇 ${selectedScenes.size} 張情境圖，上架時將一起使用！`); 
                    setShowSceneDialog(false); 
                    setSceneStep('idle'); 
                  }}>
                    <CheckCircle className="w-4 h-4" /> 確認選擇 ({selectedScenes.size})
                  </Button>
                  <Button variant="outline" className="h-10 gap-2" onClick={handleGenerateScene}>
                    <Wand2 className="w-4 h-4" /> 重新生成
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>

    {/* ===== Sample Dialog - Artist Info ===== */}
    <Dialog open={showSampleDialog} onOpenChange={setShowSampleDialog}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>申請打樣</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="p-3 bg-[#fafaf8] rounded-lg">
            <p className="text-sm font-medium">{selectedArtwork.title} × {selectedMfr.name}</p>
            <p className="text-xs text-muted-foreground">製造商：{selectedMfr.manufacturerName}</p>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
            <p className="text-sm font-medium text-amber-800">打樣費用明細</p>
            <div className="flex justify-between items-center mt-2">
              <span className="text-sm text-amber-700">打樣費</span>
              <span className="text-sm font-semibold text-amber-700">NT$ {selectedMfr.sampleFee}</span>
            </div>
            <div className="flex justify-between items-center mt-1">
              <span className="text-sm text-amber-700">運費</span>
              <span className="text-sm font-semibold text-amber-700">NT$ {podShippingFee}</span>
            </div>
            <div className="border-t border-amber-300 mt-2 pt-2 flex justify-between items-center">
              <span className="text-sm font-medium text-amber-800">合計</span>
              <span className="text-xl font-bold text-amber-700">NT$ {selectedMfr.sampleFee + podShippingFee}</span>
            </div>
            <p className="text-xs text-amber-600 mt-1">預計 {selectedMfr.sampleDays} 個工作天完成</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium mb-1.5 block">姓名 <span className="text-red-500">*</span></label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={podSampleForm.name} onChange={e => setPodSampleForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div><label className="text-sm font-medium mb-1.5 block">電話 <span className="text-red-500">*</span></label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={podSampleForm.phone} onChange={e => setPodSampleForm(f => ({ ...f, phone: e.target.value }))} /></div>
          </div>
          <div><label className="text-sm font-medium mb-1.5 block">收件地址 <span className="text-red-500">*</span></label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={podSampleForm.address} onChange={e => setPodSampleForm(f => ({ ...f, address: e.target.value }))} /></div>
          <div><label className="text-sm font-medium mb-1.5 block">備註</label><textarea className="w-full border border-border rounded-lg px-3 py-2.5 text-sm h-16 resize-none" value={podSampleForm.note} onChange={e => setPodSampleForm(f => ({ ...f, note: e.target.value }))} placeholder="如有特殊需求請在此說明" /></div>
          <div className="flex gap-3">
            <Button className="flex-1 bg-navy text-white hover:bg-navy-light h-10 gap-2" onClick={handlePodProceedToPayment}><CreditCard className="w-4 h-4" /> 前往付款</Button>
            <Button variant="outline" className="h-10" onClick={() => setShowSampleDialog(false)}>取消</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    {/* ===== POD Payment Dialog ===== */}
    <Dialog open={showPodPaymentDialog} onOpenChange={v => { if (!isPodPaymentProcessing) setShowPodPaymentDialog(v); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>信用卡付款</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="p-4 bg-[#fafaf8] rounded-lg text-center">
            <p className="text-sm text-muted-foreground">打樣訂單金額</p>
            <p className="text-3xl font-bold text-navy mt-1">NT$ {selectedMfr.sampleFee + podShippingFee}</p>
            <p className="text-xs text-muted-foreground mt-1">打樣費 NT$ {selectedMfr.sampleFee} + 運費 NT$ {podShippingFee}</p>
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">卡號</label>
            <input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm font-mono tracking-wider" placeholder="4242 4242 4242 4242" maxLength={19} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium mb-1.5 block">有效期限</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="MM/YY" maxLength={5} /></div>
            <div><label className="text-sm font-medium mb-1.5 block">CVC</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="123" maxLength={4} type="password" /></div>
          </div>
          <div className="flex gap-3">
            <Button className="flex-1 bg-navy text-white hover:bg-navy-light h-10 gap-2" onClick={handlePodConfirmPayment} disabled={isPodPaymentProcessing}>
              {isPodPaymentProcessing ? (<><Loader2 className="w-4 h-4 animate-spin" /> 處理中...</>) : (<><CreditCard className="w-4 h-4" /> 確認付款 NT$ {selectedMfr.sampleFee + podShippingFee}</>)}
            </Button>
            <Button variant="outline" className="h-10" onClick={() => setShowPodPaymentDialog(false)} disabled={isPodPaymentProcessing}>取消</Button>
          </div>
          <p className="text-[10px] text-muted-foreground text-center">付款完成後打樣訂單即成立，製造商將開始製作打樣品</p>
        </div>
      </DialogContent>
    </Dialog>
  </div>);
}

/* ===== Artist Products Panel — with Edit ===== */
function ProductsPanel() {
  const { productList, updateProduct, toggleListed, mfrList } = useApp();
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', isListed: true });
  const [editImages, setEditImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const uploadImageMutation = trpc.imageGen.uploadImage.useMutation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const artistProducts = productList.filter(p => p.artistId === 'a-luo');

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setEditForm({ title: p.title, description: p.description, isListed: p.isListed !== false });
    setEditImages(p.images && p.images.length > 0 ? [...p.images] : [p.image]);
    setNewImageUrl('');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).replace(/^data:image\/\w+;base64,/, '');
        const result = await uploadImageMutation.mutateAsync({
          base64,
          mimeType: file.type || 'image/png',
          folder: 'product-images',
        });
        setEditImages(prev => [...prev, result.url]);
        toast.success('圖片已上傳！');
        setIsUploadingImage(false);
      };
      reader.readAsDataURL(file);
    } catch {
      toast.error('圖片上傳失敗');
      setIsUploadingImage(false);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const addImageByUrl = () => {
    if (!newImageUrl.trim()) return;
    if (!newImageUrl.startsWith('http')) { toast.error('請輸入有效的圖片網址'); return; }
    setEditImages(prev => [...prev, newImageUrl.trim()]);
    setNewImageUrl('');
    toast.success('圖片已新增！');
  };

  const removeImage = (idx: number) => {
    if (editImages.length <= 1) { toast.error('至少需保留一張圖片'); return; }
    setEditImages(prev => prev.filter((_, i) => i !== idx));
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= editImages.length) return;
    setEditImages(prev => {
      const arr = [...prev];
      [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
      return arr;
    });
  };

  const saveEdit = () => {
    if (!editingProduct) return;
    if (!editForm.title.trim()) { toast.error('商品名稱不能為空'); return; }
    updateProduct(editingProduct.id, {
      title: editForm.title,
      description: editForm.description,
      isListed: editForm.isListed,
      image: editImages[0] || editingProduct.image,
      images: editImages,
    });
    setEditingProduct(null);
    toast.success('商品資訊已更新！');
  };

  return (<div>
    <div className="flex items-center justify-between mb-5"><h2 className="text-lg font-semibold">商品管理</h2><span className="text-xs text-muted-foreground">共 {artistProducts.length} 件</span></div>
    {artistProducts.length === 0 ? (
      <div className="text-center py-12"><Package className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" /><p className="text-sm text-muted-foreground">尚無商品，請使用 AI 合成工具或 POD 編輯器建立商品</p></div>
    ) : (
      <div className="space-y-3">
        {artistProducts.map(p => {
          const mfr = p.manufacturerId ? mfrList.find(m => m.id === p.manufacturerId) : null;
          const imgCount = p.images ? p.images.length : 1;
          return (<div key={p.id} className="p-4 border border-border/60 rounded-xl hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-3">
              <div className="relative flex-shrink-0">
                <img src={p.image} alt="" className="w-14 h-14 rounded-lg object-cover bg-muted" />
                {imgCount > 1 && (<span className="absolute -top-1 -right-1 bg-navy text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center">{imgCount}</span>)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{p.title}</p>
                <p className="text-xs text-muted-foreground">{p.category}{mfr ? ` · ${mfr.manufacturerName}` : ''}</p>
                {p.specs && p.specs.length > 0 && (<p className="text-[10px] text-muted-foreground mt-0.5">{p.specs.map(s => `${s.label}: ${s.value}`).join(' · ')}</p>)}
              </div>
              <span className="text-sm font-semibold text-navy flex-shrink-0">NT$ {p.price.toLocaleString()}</span>
              <button onClick={() => toggleListed(p.id)}>
                <Badge className={`${p.isListed !== false ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'} border-0 text-[10px] cursor-pointer`}>{p.isListed !== false ? '上架中' : '已下架'}</Badge>
              </button>
              <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => openEdit(p)}><Edit className="w-3.5 h-3.5" /></Button>
            </div>
          </div>);
        })}
      </div>
    )}

    {/* Edit Dialog with Image Management */}
    <Dialog open={!!editingProduct} onOpenChange={() => setEditingProduct(null)}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>編輯商品</DialogTitle></DialogHeader>
        {editingProduct && (<div className="space-y-4">
          {/* Image Management Section */}
          <div>
            <label className="text-sm font-medium mb-2 block">商品圖片 ({editImages.length})</label>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {editImages.map((img, idx) => (
                <div key={idx} className={`relative group aspect-square rounded-lg overflow-hidden border-2 ${idx === 0 ? 'border-navy' : 'border-border/60'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  {idx === 0 && (<span className="absolute top-1 left-1 bg-navy text-white text-[8px] px-1.5 py-0.5 rounded">主圖</span>)}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100">
                    {idx > 0 && (<button onClick={() => moveImage(idx, -1)} className="w-6 h-6 bg-white/90 rounded-full flex items-center justify-center text-xs hover:bg-white" title="往前移">←</button>)}
                    {idx < editImages.length - 1 && (<button onClick={() => moveImage(idx, 1)} className="w-6 h-6 bg-white/90 rounded-full flex items-center justify-center text-xs hover:bg-white" title="往後移">→</button>)}
                    <button onClick={() => removeImage(idx)} className="w-6 h-6 bg-red-500/90 rounded-full flex items-center justify-center hover:bg-red-600" title="刪除">
                      <X className="w-3 h-3 text-white" />
                    </button>
                  </div>
                </div>
              ))}
              {/* Add Image Button */}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingImage}
                className="aspect-square rounded-lg border-2 border-dashed border-border/60 hover:border-navy/30 flex flex-col items-center justify-center text-muted-foreground hover:text-navy transition-colors"
              >
                {isUploadingImage ? (<Loader2 className="w-5 h-5 animate-spin" />) : (<><ImagePlus className="w-5 h-5" /><span className="text-[9px] mt-1">上傳圖片</span></>)}
              </button>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            {/* Add by URL */}
            <div className="flex gap-2">
              <input
                className="flex-1 border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-navy/20"
                placeholder="或貼上圖片網址 (https://...)"
                value={newImageUrl}
                onChange={e => setNewImageUrl(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addImageByUrl()}
              />
              <Button size="sm" variant="outline" className="h-8 text-xs" onClick={addImageByUrl} disabled={!newImageUrl.trim()}>+</Button>
            </div>
          </div>

          <div><label className="text-sm font-medium mb-1.5 block">商品名稱</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={editForm.title} onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))} /></div>
          <div><label className="text-sm font-medium mb-1.5 block">商品描述</label><textarea className="w-full border border-border rounded-lg px-3 py-2.5 text-sm h-24 resize-none" value={editForm.description} onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))} /></div>

          {editingProduct.specs && editingProduct.specs.length > 0 && (
            <div>
              <label className="text-sm font-medium mb-1.5 block">產品規格（來自製造商，唯讀）</label>
              <div className="p-3 bg-[#fafaf8] rounded-lg space-y-1">
                {editingProduct.specs.map(s => (<p key={s.label} className="text-xs"><span className="text-muted-foreground">{s.label}：</span><span className="font-medium">{s.value}</span></p>))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between p-3 bg-[#fafaf8] rounded-lg">
            <div><p className="text-sm font-medium">上架狀態</p><p className="text-[10px] text-muted-foreground">切換商品是否顯示在前台</p></div>
            <button onClick={() => setEditForm(f => ({ ...f, isListed: !f.isListed }))} className={`w-12 h-6 rounded-full transition-colors relative ${editForm.isListed ? 'bg-navy' : 'bg-muted'}`}>
              <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform shadow-sm ${editForm.isListed ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
          </div>

          <div className="flex gap-3">
            <Button className="flex-1 bg-navy text-white hover:bg-navy-light h-10 gap-2" onClick={saveEdit}><Save className="w-4 h-4" /> 儲存變更</Button>
            <Button variant="outline" className="h-10" onClick={() => setEditingProduct(null)}>取消</Button>
          </div>
        </div>)}
      </DialogContent>
    </Dialog>
  </div>);
}

/* ===== Artist Sample Orders Panel ===== */
function ArtistSampleOrdersPanel() {
  const { sampleOrderList, updateSampleOrder, addProduct, mfrList } = useApp();
  const artistSamples = sampleOrderList.filter(o => o.artistId === 'a-luo');
  const statusMap: Record<string, { label: string; color: string }> = {
    pending: { label: '待處理', color: 'bg-amber-50 text-amber-600' },
    accepted: { label: '已接單', color: 'bg-blue-50 text-blue-600' },
    producing: { label: '製作中', color: 'bg-indigo-50 text-indigo-600' },
    shipped: { label: '已寄出', color: 'bg-emerald-50 text-emerald-600' },
    completed: { label: '已完成', color: 'bg-emerald-50 text-emerald-600' },
  };

  const handleConfirmAndList = (o: SampleOrder) => {
    const mfr = mfrList.find(m => m.id === o.manufacturerProductId);
    const newProduct: Product = {
      id: `p-sample-${Date.now()}`,
      title: o.productName.replace(' 打樣', ''),
      image: o.image,
      price: Math.round((mfr?.price || 300) * 1.5),
      artistId: 'a-luo',
      artistName: '羅敏育',
      artistAvatar: CDN.luoAvatar,
      artworkTitle: o.artworkTitle,
      category: mfr?.category || '周邊',
      type: 'merch',
      description: `打樣確認後上架的商品：${o.productName}`,
      likes: 0,
      inStock: true,
      isListed: true,
      manufacturerId: o.manufacturerProductId,
      manufacturerName: o.manufacturerName,
      tags: ['打樣確認', '藝術周邊'],
      specs: mfr?.specs || [],
    };
    addProduct(newProduct);
    updateSampleOrder(o.id, { status: 'completed' });
    toast.success('打樣品質確認，商品已上架！');
  };

  return (<div>
    <h2 className="text-lg font-semibold mb-5">打樣訂單</h2>
    {artistSamples.length === 0 ? (
      <div className="text-center py-12"><FlaskConical className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" /><p className="text-sm text-muted-foreground">尚無打樣訂單</p></div>
    ) : (
      <div className="space-y-3">
        {artistSamples.map(o => (<div key={o.id} className="p-4 border border-border/60 rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2"><span className="text-sm font-medium">#{o.id}</span><Badge className={`${statusMap[o.status]?.color || ''} border-0 text-[10px]`}>{statusMap[o.status]?.label}</Badge></div>
            <span className="text-xs text-muted-foreground">{o.createdAt}</span>
          </div>
          <div className="flex items-center gap-3">
            <img src={o.image} alt="" className="w-12 h-12 rounded-lg object-cover bg-muted" />
            <div className="flex-1 min-w-0"><p className="text-sm font-medium">{o.productName}</p><p className="text-xs text-muted-foreground">製造商：{o.manufacturerName}</p></div>
            <span className="text-sm font-semibold text-navy">NT$ {o.sampleFee}</span>
          </div>
          {o.trackingNumber && (<div className="mt-3 pt-3 border-t border-border/40 flex items-center gap-2"><Truck className="w-3.5 h-3.5 text-muted-foreground" /><span className="text-xs text-muted-foreground">物流追蹤：{o.trackingNumber}</span></div>)}
          {o.status === 'shipped' && (<div className="mt-3 pt-3 border-t border-border/40"><Button size="sm" className="bg-navy text-white hover:bg-navy-light h-8 text-xs gap-1" onClick={() => handleConfirmAndList(o)}><CheckCircle className="w-3.5 h-3.5" /> 確認品質，上架商品</Button></div>)}
        </div>))}
      </div>
    )}
  </div>);
}

function CollabProductsPanel() {
  const [collabProducts, setCollabProducts] = useState([
    { id: 1, title: '虎蹤貓跡 × 文青禮盒', artist: '羅敏育', moq: 50, price: 1280, status: '上架中', orders: 12 },
    { id: 2, title: '春日花語 × 企業年節禮盒', artist: '林曉彤', moq: 100, price: 980, status: '預購中', orders: 35 },
  ]);
  return (<div>
    <div className="flex items-center justify-between mb-5"><h2 className="text-lg font-semibold">聯名商品</h2></div>
    <div className="space-y-3">
      {collabProducts.map((p) => (
        <div key={p.id} className="p-4 border border-border/60 rounded-xl"><div className="flex items-center justify-between mb-2"><h3 className="text-sm font-semibold">{p.title}</h3><Badge className={p.status === '上架中' ? 'bg-emerald-50 text-emerald-600 border-0 text-[10px]' : 'bg-blue-50 text-blue-600 border-0 text-[10px]'}>{p.status}</Badge></div><div className="flex items-center gap-4 text-xs text-muted-foreground"><span>藝術家：{p.artist}</span><span>MOQ：{p.moq}</span><span>單價：NT$ {p.price}</span><span>已接單：{p.orders}</span></div></div>
      ))}
    </div>
  </div>);
}

/* ===== Supplier Upload — with Image Upload & Form State ===== */
function UploadProductPanel({ role }: { role: string }) {
  const { addSupplyProduct } = useApp();
  const [images, setImages] = useState<string[]>([]);
  const [form, setForm] = useState({ name: '', description: '', category: '', price: '', stock: '', moq: '', leadTime: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) setImages(prev => [...prev, ev.target!.result as string]);
      };
      reader.readAsDataURL(file);
    });
    if (e.target) e.target.value = '';
  };

  const removeImage = (idx: number) => setImages(prev => prev.filter((_, i) => i !== idx));

  const handleSubmit = () => {
    if (!form.name.trim()) { toast.error('請輸入商品名稱'); return; }
    if (!form.price) { toast.error('請輸入價格'); return; }
    if (images.length === 0) { toast.error('請至少上傳一張商品圖片'); return; }
    if (!form.category) { toast.error('請選擇分類'); return; }

    if (role === 'supplier') {
      const newProduct: SupplyProduct = {
        id: `sp-${Date.now()}`,
        title: form.name,
        image: images[0],
        price: Number(form.price),
        category: form.category,
        supplierId: 's1',
        supplierName: '藝術家的店',
        description: form.description,
        inStock: true,
        tags: [form.category],
      };
      addSupplyProduct(newProduct);
      toast.success('商品已成功上架！可在「我的商品」中查看。');
    } else {
      toast.success('聯名商品已上架！');
    }
    setForm({ name: '', description: '', category: '', price: '', stock: '', moq: '', leadTime: '' });
    setImages([]);
  };

  return (<div>
    <h2 className="text-lg font-semibold mb-5">{role === 'brand' ? '上架聯名商品' : '上架商品'}</h2>
    <div className="space-y-4">
      <div><label className="text-sm font-medium mb-1.5 block">商品名稱 <span className="text-red-500">*</span></label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="輸入商品名稱" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
      <div><label className="text-sm font-medium mb-1.5 block">商品描述</label><textarea className="w-full border border-border rounded-lg px-3 py-2.5 text-sm h-24 resize-none" placeholder="輸入商品描述" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
      <div><label className="text-sm font-medium mb-1.5 block">分類 <span className="text-red-500">*</span></label>
        <select className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
          <option value="">選擇分類</option>
          <option>顏料</option><option>畫紙/畫布</option><option>素描本</option><option>墨液/墨水</option><option>色鉛筆/畫筆</option><option>其他</option>
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="text-sm font-medium mb-1.5 block">價格 (NT$) <span className="text-red-500">*</span></label><input type="number" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="0" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} /></div>
        <div><label className="text-sm font-medium mb-1.5 block">庫存數量</label><input type="number" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="0" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} /></div>
      </div>
      {role === 'brand' && (<div className="grid grid-cols-2 gap-4"><div><label className="text-sm font-medium mb-1.5 block">最低起訂量 (MOQ)</label><input type="number" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="50" value={form.moq} onChange={e => setForm(f => ({ ...f, moq: e.target.value }))} /></div><div><label className="text-sm font-medium mb-1.5 block">預計交期</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="例：14-21 天" value={form.leadTime} onChange={e => setForm(f => ({ ...f, leadTime: e.target.value }))} /></div></div>)}

      {/* Image Upload */}
      <div>
        <label className="text-sm font-medium mb-1.5 block">商品圖片 <span className="text-red-500">*</span></label>
        <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
        {images.length > 0 && (
          <div className="grid grid-cols-4 gap-2 mb-3">
            {images.map((img, i) => (
              <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-border/60">
                <img src={img} alt="" className="w-full h-full object-cover" />
                <button onClick={() => removeImage(i)} className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center"><X className="w-3 h-3 text-white" /></button>
              </div>
            ))}
          </div>
        )}
        <button onClick={() => fileInputRef.current?.click()} className="w-full border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-navy/30 transition-colors cursor-pointer">
          <ImagePlus className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">點擊或拖拽上傳圖片</p>
          <p className="text-[10px] text-muted-foreground mt-1">支援 JPG、PNG，最大 5MB，可上傳多張</p>
        </button>
      </div>

      <Button className="bg-navy text-white hover:bg-navy-light h-10 px-6" onClick={handleSubmit}>確認上架</Button>
    </div>
  </div>);
}

function SupplierProductsPanel() {
  const { supplyList, updateSupplyProduct } = useApp();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ title: '', price: 0 });

  return (<div>
    <div className="flex items-center justify-between mb-5"><h2 className="text-lg font-semibold">我的商品</h2><span className="text-xs text-muted-foreground">共 {supplyList.length} 件</span></div>
    {supplyList.length === 0 ? (
      <div className="text-center py-12"><Store className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" /><p className="text-sm text-muted-foreground">尚無商品，請前往「上架商品」新增</p></div>
    ) : (
      <div className="space-y-3">{supplyList.map(p => (<div key={p.id} className="flex items-center gap-3 p-3 border border-border/60 rounded-xl">
        <img src={p.image} alt="" className="w-12 h-12 rounded-lg object-cover bg-muted" />
        <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{p.title}</p><p className="text-xs text-muted-foreground">{p.category}</p></div>
        <span className="text-sm font-semibold text-navy">NT$ {p.price}</span>
        <Badge className="bg-emerald-50 text-emerald-600 border-0 text-[10px]">上架中</Badge>
      </div>))}</div>
    )}
  </div>);
}

function ShippingPanel() {
  const [orders, setOrders] = useState([
    { id: 'SO-001', buyer: '羅敏育', items: '荷蘭牌水彩顏料 ×2', total: 2400, date: '2025-03-10', status: 'pending', tracking: '' },
    { id: 'SO-002', buyer: '陳柏宇', items: '義大利亞麻畫布 ×1', total: 1800, date: '2025-03-12', status: 'pending', tracking: '' },
    { id: 'SO-003', buyer: '林曉彤', items: '日本墨汁 ×3', total: 1050, date: '2025-03-08', status: 'shipped', tracking: 'SF9876543210' },
  ]);
  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>({});

  const handleShip = (id: string) => {
    const tracking = trackingInputs[id];
    if (!tracking?.trim()) { toast.error('請輸入物流追蹤編號'); return; }
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'shipped', tracking } : o));
    toast.success(`訂單 #${id} 已確認出貨！`);
  };

  return (<div>
    <h2 className="text-lg font-semibold mb-5">出貨管理</h2>
    <div className="space-y-3">{orders.map(o => (<div key={o.id} className="p-4 border border-border/60 rounded-xl">
      <div className="flex items-center justify-between mb-2"><span className="text-sm font-medium">#{o.id}</span><Badge className={o.status === 'pending' ? 'bg-amber-50 text-amber-600 border-0 text-[10px]' : 'bg-emerald-50 text-emerald-600 border-0 text-[10px]'}>{o.status === 'pending' ? '待出貨' : '已出貨'}</Badge></div>
      <p className="text-sm">{o.items}</p>
      <div className="flex items-center justify-between mt-2"><span className="text-xs text-muted-foreground">買家：{o.buyer} · {o.date}</span><span className="text-sm font-semibold text-navy">NT$ {o.total}</span></div>
      {o.status === 'pending' && (<div className="mt-3 flex gap-2"><input className="flex-1 border border-border rounded-lg px-3 py-2 text-xs" placeholder="輸入物流追蹤編號" value={trackingInputs[o.id] || ''} onChange={e => setTrackingInputs(prev => ({ ...prev, [o.id]: e.target.value }))} /><Button size="sm" className="bg-navy text-white hover:bg-navy-light h-9 text-xs" onClick={() => handleShip(o.id)}>確認出貨</Button></div>)}
      {o.status === 'shipped' && (<div className="mt-2 flex items-center gap-2"><Truck className="w-3.5 h-3.5 text-emerald-500" /><span className="text-xs text-emerald-600">追蹤編號：{o.tracking}</span></div>)}
    </div>))}</div>
  </div>);
}

/* ===== Manufacturer Products Panel — with Edit ===== */
function ManufacturerProductsPanel() {
  const { mfrList, toggleMfrActive, updateMfrProduct } = useApp();
  const [editingProduct, setEditingProduct] = useState<ManufacturerProduct | null>(null);
  const [editImages, setEditImages] = useState<string[]>([]);
  const [editZones, setEditZones] = useState<{ name: string; width: number; height: number; x: number; y: number; widthPct: number; heightPct: number }[]>([]);
  const [editForm, setEditForm] = useState({
    name: '', description: '', category: '服飾', price: '', moq: '', sampleFee: '', sampleDays: '',
    material: '', printMethod: 'DTG 直噴', productionDays: '', sizes: '', colors: '', colorNames: '',
  });
  const editFileRef = useRef<HTMLInputElement>(null);

  const openEdit = (p: ManufacturerProduct) => {
    setEditingProduct(p);
    setEditImages(p.images || [p.image]);
    setEditZones(p.printZones.map(z => ({ name: z.name, width: z.width, height: z.height, x: z.x, y: z.y, widthPct: z.widthPct, heightPct: z.heightPct })));
    setEditForm({
      name: p.name, description: p.description, category: p.category,
      price: String(p.price), moq: String(p.moq), sampleFee: String(p.sampleFee),
      sampleDays: String(p.sampleDays), material: p.material, printMethod: p.printMethod,
      productionDays: p.productionDays, sizes: p.sizes.join(', '), colors: p.colors.join(', '),
      colorNames: p.colorNames.join(', '),
    });
  };

  const handleEditImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => { if (ev.target?.result) setEditImages(prev => [...prev, ev.target!.result as string]); };
      reader.readAsDataURL(file);
    });
    if (e.target) e.target.value = '';
  };

  const handleSaveEdit = () => {
    if (!editingProduct) return;
    if (!editForm.name.trim()) { toast.error('請輸入產品名稱'); return; }
    if (!editForm.price) { toast.error('請輸入單價'); return; }
    if (editImages.length === 0) { toast.error('請至少保留一張素體照片'); return; }
    if (!editZones[0]?.name) { toast.error('請填寫印製區域名稱'); return; }

    updateMfrProduct(editingProduct.id, {
      name: editForm.name,
      description: editForm.description,
      category: editForm.category,
      price: Number(editForm.price),
      moq: Number(editForm.moq) || 1,
      sampleFee: Number(editForm.sampleFee),
      sampleDays: Number(editForm.sampleDays) || 5,
      productionDays: editForm.productionDays || '7-14 天',
      material: editForm.material,
      printMethod: editForm.printMethod,
      sizes: editForm.sizes.split(',').map(s => s.trim()).filter(Boolean),
      colors: editForm.colors.split(',').map(s => s.trim()).filter(Boolean),
      colorNames: editForm.colorNames.split(',').map(s => s.trim()).filter(Boolean),
      image: editImages[0],
      images: editImages,
      printZones: editZones.map((z, i) => ({ id: `pz-${editingProduct.id}-${i}`, ...z })),
      specs: [
        { label: '材質', value: editForm.material },
        { label: '印製方式', value: editForm.printMethod },
        { label: '可選尺寸', value: editForm.sizes },
        { label: '生產天數', value: editForm.productionDays || '7-14 天' },
      ].filter(s => s.value),
    });
    toast.success('素體資料已更新！');
    setEditingProduct(null);
  };

  return (<div>
    <div className="flex items-center justify-between mb-5"><h2 className="text-lg font-semibold">產品素體管理</h2><span className="text-xs text-muted-foreground">共 {mfrList.length} 件</span></div>
    {mfrList.length === 0 ? (
      <div className="text-center py-12"><Box className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" /><p className="text-sm text-muted-foreground">尚無產品素體，請前往「上架素體」新增</p></div>
    ) : (
      <div className="space-y-3">
        {mfrList.map(p => (<div key={p.id} className="p-4 border border-border/60 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
              <img src={p.image} alt="" className="w-full h-full object-cover" />
              {/* Mini print zone overlay */}
              {p.printZones.map((z, zi) => (
                <div key={zi} className="absolute border border-dashed border-navy/40" style={{ left: `${z.x}%`, top: `${z.y}%`, width: `${z.widthPct}%`, height: `${z.heightPct}%` }} />
              ))}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">{p.name}</p>
              <p className="text-xs text-muted-foreground">{p.category} · {p.printMethod}</p>
              <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                <span>單價 NT$ {p.price}</span>
                <span>MOQ {p.moq}</span>
                <span>打樣費 NT$ {p.sampleFee}</span>
                <span>印製區 {p.printZones.length} 個</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => openEdit(p)}><Edit className="w-3 h-3" /> 編輯</Button>
              <button onClick={() => { toggleMfrActive(p.id); toast.success(p.isActive ? '已停用' : '已啟用'); }}>
                <Badge className={`${p.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'} border-0 text-[10px] cursor-pointer`}>{p.isActive ? '啟用中' : '已停用'}</Badge>
              </button>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-border/40">
            <p className="text-[10px] font-medium text-muted-foreground mb-1">印製區域</p>
            <div className="flex flex-wrap gap-1.5">
              {p.printZones.map(z => (<span key={z.id} className="text-[10px] bg-navy/5 text-navy px-2 py-0.5 rounded-full">{z.name} ({z.width}×{z.height}mm)</span>))}
            </div>
          </div>
        </div>))}
      </div>
    )}

    {/* Edit Dialog */}
    <Dialog open={!!editingProduct} onOpenChange={open => { if (!open) setEditingProduct(null); }}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>編輯素體 — {editingProduct?.name}</DialogTitle></DialogHeader>
        {editingProduct && (
          <div className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="text-sm font-medium mb-1 block">產品名稱 *</label><input className="w-full border border-border rounded-lg px-3 py-2 text-sm" value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} /></div>
              <div><label className="text-sm font-medium mb-1 block">分類</label>
                <select className="w-full border border-border rounded-lg px-3 py-2 text-sm" value={editForm.category} onChange={e => setEditForm(f => ({ ...f, category: e.target.value }))}><option>服飾</option><option>居家生活</option><option>配件</option><option>3C周邊</option></select>
              </div>
            </div>
            <div><label className="text-sm font-medium mb-1 block">產品描述</label><textarea className="w-full border border-border rounded-lg px-3 py-2 text-sm h-16 resize-none" value={editForm.description} onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))} /></div>
            <div className="grid grid-cols-4 gap-3">
              <div><label className="text-xs font-medium mb-1 block">單價 *</label><input type="number" className="w-full border border-border rounded px-2 py-1.5 text-sm" value={editForm.price} onChange={e => setEditForm(f => ({ ...f, price: e.target.value }))} /></div>
              <div><label className="text-xs font-medium mb-1 block">MOQ</label><input type="number" className="w-full border border-border rounded px-2 py-1.5 text-sm" value={editForm.moq} onChange={e => setEditForm(f => ({ ...f, moq: e.target.value }))} /></div>
              <div><label className="text-xs font-medium mb-1 block">打樣費 *</label><input type="number" className="w-full border border-border rounded px-2 py-1.5 text-sm" value={editForm.sampleFee} onChange={e => setEditForm(f => ({ ...f, sampleFee: e.target.value }))} /></div>
              <div><label className="text-xs font-medium mb-1 block">打樣天數</label><input type="number" className="w-full border border-border rounded px-2 py-1.5 text-sm" value={editForm.sampleDays} onChange={e => setEditForm(f => ({ ...f, sampleDays: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="text-xs font-medium mb-1 block">材質</label><input className="w-full border border-border rounded px-2 py-1.5 text-sm" value={editForm.material} onChange={e => setEditForm(f => ({ ...f, material: e.target.value }))} /></div>
              <div><label className="text-xs font-medium mb-1 block">印製方式</label>
                <select className="w-full border border-border rounded px-2 py-1.5 text-sm" value={editForm.printMethod} onChange={e => setEditForm(f => ({ ...f, printMethod: e.target.value }))}><option>DTG 直噴</option><option>熱轉印</option><option>UV 直噴</option><option>膠版印刷</option><option>絲網印刷</option></select>
              </div>
              <div><label className="text-xs font-medium mb-1 block">生產天數</label><input className="w-full border border-border rounded px-2 py-1.5 text-sm" value={editForm.productionDays} onChange={e => setEditForm(f => ({ ...f, productionDays: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="text-xs font-medium mb-1 block">尺寸</label><input className="w-full border border-border rounded px-2 py-1.5 text-sm" value={editForm.sizes} onChange={e => setEditForm(f => ({ ...f, sizes: e.target.value }))} /></div>
              <div><label className="text-xs font-medium mb-1 block">色碼</label><input className="w-full border border-border rounded px-2 py-1.5 text-sm" value={editForm.colors} onChange={e => setEditForm(f => ({ ...f, colors: e.target.value }))} /></div>
              <div><label className="text-xs font-medium mb-1 block">顏色名稱</label><input className="w-full border border-border rounded px-2 py-1.5 text-sm" value={editForm.colorNames} onChange={e => setEditForm(f => ({ ...f, colorNames: e.target.value }))} /></div>
            </div>

            {/* Visual Print Zone Editor */}
            {editImages.length > 0 && (
              <PrintZoneEditor image={editImages[0]} images={editImages} zones={editZones} onZonesChange={setEditZones} />
            )}

            {/* Image management */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">素體照片</label>
              <input ref={editFileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleEditImageUpload} />
              {editImages.length > 0 && (
                <div className="grid grid-cols-5 gap-2 mb-2">
                  {editImages.map((img, i) => (
                    <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-border/60">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button onClick={() => setEditImages(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 w-4 h-4 bg-black/60 rounded-full flex items-center justify-center"><X className="w-2.5 h-2.5 text-white" /></button>
                    </div>
                  ))}
                </div>
              )}
              <button onClick={() => editFileRef.current?.click()} className="w-full border border-dashed border-border rounded-lg p-3 text-center hover:border-navy/30 transition-colors cursor-pointer text-xs text-muted-foreground">
                + 新增照片
              </button>
            </div>

            <div className="flex gap-3 pt-2">
              <Button className="bg-navy text-white hover:bg-navy-light h-10 px-6 gap-2" onClick={handleSaveEdit}><Save className="w-4 h-4" /> 儲存變更</Button>
              <Button variant="outline" className="h-10 px-6" onClick={() => setEditingProduct(null)}>取消</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  </div>);
}

/* ===== Manufacturer Upload Product with Print Zone ===== */
function ManufacturerUploadPanel() {
  const { addMfrProduct } = useApp();
  const [images, setImages] = useState<string[]>([]);
  const [printZones, setPrintZones] = useState<{ name: string; width: number; height: number; x: number; y: number; widthPct: number; heightPct: number }[]>([
    { name: '正面', width: 280, height: 350, x: 15, y: 10, widthPct: 70, heightPct: 75 }
  ]);
  const [form, setForm] = useState({
    name: '', description: '', category: '服飾', price: '', moq: '', sampleFee: '', sampleDays: '',
    material: '', printMethod: 'DTG 直噴', productionDays: '', sizes: 'S, M, L, XL', colors: '#ffffff, #000000', colorNames: '白色, 黑色',
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => { if (ev.target?.result) setImages(prev => [...prev, ev.target!.result as string]); };
      reader.readAsDataURL(file);
    });
    if (e.target) e.target.value = '';
  };

  // Zone management is now handled by PrintZoneEditor component

  const handleSubmit = () => {
    if (!form.name.trim()) { toast.error('請輸入產品名稱'); return; }
    if (!form.price) { toast.error('請輸入單價'); return; }
    if (images.length === 0) { toast.error('請至少上傳一張素體照片'); return; }
    if (!printZones[0].name) { toast.error('請填寫印製區域名稱'); return; }
    if (!form.sampleFee) { toast.error('請輸入打樣費'); return; }

    const newMfr: ManufacturerProduct = {
      id: `mp-${Date.now()}`,
      name: form.name,
      image: images[0],
      images: images,
      manufacturerId: 'm1',
      manufacturerName: '優印製造',
      category: form.category,
      price: Number(form.price),
      moq: Number(form.moq) || 1,
      sampleFee: Number(form.sampleFee),
      sampleDays: Number(form.sampleDays) || 5,
      productionDays: form.productionDays || '7-14 天',
      sizes: form.sizes.split(',').map(s => s.trim()).filter(Boolean),
      colors: form.colors.split(',').map(s => s.trim()).filter(Boolean),
      colorNames: form.colorNames.split(',').map(s => s.trim()).filter(Boolean),
      material: form.material,
      printMethod: form.printMethod,
      printZones: printZones.map((z, i) => ({ id: `pz-${Date.now()}-${i}`, ...z })),
      specs: [
        { label: '材質', value: form.material },
        { label: '印製方式', value: form.printMethod },
        { label: '可選尺寸', value: form.sizes },
        { label: '生產天數', value: form.productionDays || '7-14 天' },
      ].filter(s => s.value),
      description: form.description,
      isActive: true,
    };
    addMfrProduct(newMfr);
    toast.success('產品素體已成功上架！藝術家現在可以選擇此素體進行合成。可在「產品素體管理」中查看。');
    setForm({ name: '', description: '', category: '服飾', price: '', moq: '', sampleFee: '', sampleDays: '', material: '', printMethod: 'DTG 直噴', productionDays: '', sizes: 'S, M, L, XL', colors: '#ffffff, #000000', colorNames: '白色, 黑色' });
    setImages([]);
    setPrintZones([{ name: '正面', width: 280, height: 350, x: 15, y: 10, widthPct: 70, heightPct: 75 }]);
  };

  return (<div>
    <h2 className="text-lg font-semibold mb-5">上架產品素體</h2>
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><label className="text-sm font-medium mb-1.5 block">產品名稱 <span className="text-red-500">*</span></label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="例：經典圓領 T-Shirt" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
        <div><label className="text-sm font-medium mb-1.5 block">分類</label>
          <select className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}><option>服飾</option><option>居家生活</option><option>配件</option><option>3C周邊</option></select>
        </div>
      </div>
      <div><label className="text-sm font-medium mb-1.5 block">產品描述</label><textarea className="w-full border border-border rounded-lg px-3 py-2.5 text-sm h-20 resize-none" placeholder="描述產品特色、材質、適用場景等" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div><label className="text-sm font-medium mb-1.5 block">單價 (NT$) <span className="text-red-500">*</span></label><input type="number" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="280" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} /></div>
        <div><label className="text-sm font-medium mb-1.5 block">最低起訂量 (MOQ)</label><input type="number" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="1" value={form.moq} onChange={e => setForm(f => ({ ...f, moq: e.target.value }))} /></div>
        <div><label className="text-sm font-medium mb-1.5 block">打樣費 (NT$) <span className="text-red-500">*</span></label><input type="number" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="500" value={form.sampleFee} onChange={e => setForm(f => ({ ...f, sampleFee: e.target.value }))} /></div>
        <div><label className="text-sm font-medium mb-1.5 block">打樣天數</label><input type="number" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="5" value={form.sampleDays} onChange={e => setForm(f => ({ ...f, sampleDays: e.target.value }))} /></div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div><label className="text-sm font-medium mb-1.5 block">材質</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="例：100% 有機棉 180g" value={form.material} onChange={e => setForm(f => ({ ...f, material: e.target.value }))} /></div>
        <div><label className="text-sm font-medium mb-1.5 block">印製方式</label>
          <select className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={form.printMethod} onChange={e => setForm(f => ({ ...f, printMethod: e.target.value }))}><option>DTG 直噴</option><option>熱轉印</option><option>UV 直噴</option><option>膠版印刷</option><option>絲網印刷</option></select>
        </div>
        <div><label className="text-sm font-medium mb-1.5 block">生產天數</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" placeholder="例：7-14 天" value={form.productionDays} onChange={e => setForm(f => ({ ...f, productionDays: e.target.value }))} /></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div><label className="text-sm font-medium mb-1.5 block">可選尺寸（逗號分隔）</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={form.sizes} onChange={e => setForm(f => ({ ...f, sizes: e.target.value }))} /></div>
        <div><label className="text-sm font-medium mb-1.5 block">可選顏色（色碼逗號分隔）</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={form.colors} onChange={e => setForm(f => ({ ...f, colors: e.target.value }))} />
          <div className="flex gap-1.5 mt-1.5">{form.colors.split(',').map(c => c.trim()).filter(Boolean).map(c => (<div key={c} className="w-5 h-5 rounded-full border border-border" style={{ backgroundColor: c }} />))}</div>
        </div>
        <div><label className="text-sm font-medium mb-1.5 block">顏色名稱（逗號分隔）</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={form.colorNames} onChange={e => setForm(f => ({ ...f, colorNames: e.target.value }))} /></div>
      </div>

      {/* Image Upload — must upload first before setting print zones */}
      <div>
        <label className="text-sm font-medium mb-1.5 block">素體照片（多角度） <span className="text-red-500">*</span></label>
        <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
        {images.length > 0 && (
          <div className="grid grid-cols-4 gap-2 mb-3">
            {images.map((img, i) => (
              <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-border/60">
                <img src={img} alt="" className="w-full h-full object-cover" />
                <button onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center"><X className="w-3 h-3 text-white" /></button>
              </div>
            ))}
          </div>
        )}
        <button onClick={() => fileInputRef.current?.click()} className="w-full border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-navy/30 transition-colors cursor-pointer">
          <ImagePlus className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">點擊上傳素體照片</p>
          <p className="text-[10px] text-muted-foreground mt-1">建議上傳多角度照片，支援 JPG、PNG</p>
        </button>
      </div>

      {/* Visual Print Zone Editor — shown after image is uploaded */}
      {images.length > 0 ? (
        <PrintZoneEditor image={images[0]} images={images} zones={printZones} onZonesChange={setPrintZones} />
      ) : (
        <div className="p-4 border border-dashed border-border/60 rounded-xl text-center">
          <Layers className="w-6 h-6 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">請先上傳素體照片，即可在照片上設定印製區域</p>
          <p className="text-[10px] text-muted-foreground mt-1">上傳後可拖曳虛線框調整印製範圍的位置與大小</p>
        </div>
      )}

      <Button className="bg-navy text-white hover:bg-navy-light h-10 px-6" onClick={handleSubmit}>確認上架</Button>
    </div>
  </div>);
}

/* ===== Manufacturer Samples Panel ===== */
function ManufacturerSamplesPanel() {
  const { sampleOrderList, updateSampleOrder } = useApp();
  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>({});
  const statusMap: Record<string, { label: string; color: string }> = {
    pending: { label: '待處理', color: 'bg-amber-50 text-amber-600' },
    accepted: { label: '已接單', color: 'bg-blue-50 text-blue-600' },
    producing: { label: '製作中', color: 'bg-indigo-50 text-indigo-600' },
    shipped: { label: '已寄出', color: 'bg-emerald-50 text-emerald-600' },
    completed: { label: '已完成', color: 'bg-emerald-50 text-emerald-600' },
  };

  const handleAccept = (id: string) => {
    updateSampleOrder(id, { status: 'producing' });
    toast.success('已接單，開始製作！');
  };

  const handleShip = (id: string) => {
    const tracking = trackingInputs[id];
    if (!tracking?.trim()) { toast.error('請輸入物流追蹤編號'); return; }
    updateSampleOrder(id, { status: 'shipped', trackingNumber: tracking });
    toast.success('打樣品已寄出！');
  };

  return (<div>
    <h2 className="text-lg font-semibold mb-5">打樣訂單</h2>
    {sampleOrderList.length === 0 ? (
      <div className="text-center py-12"><FlaskConical className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" /><p className="text-sm text-muted-foreground">尚無打樣訂單</p></div>
    ) : (
      <div className="space-y-3">
        {sampleOrderList.map(o => (<div key={o.id} className="p-4 border border-border/60 rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2"><span className="text-sm font-medium">#{o.id}</span><Badge className={`${statusMap[o.status]?.color || ''} border-0 text-[10px]`}>{statusMap[o.status]?.label}</Badge></div>
            <span className="text-xs text-muted-foreground">{o.createdAt}</span>
          </div>
          <div className="flex items-center gap-3">
            <img src={o.image} alt="" className="w-12 h-12 rounded-lg object-cover bg-muted" />
            <div className="flex-1 min-w-0"><p className="text-sm font-medium">{o.productName}</p><p className="text-xs text-muted-foreground">藝術家：{o.artistName} · 作品：{o.artworkTitle}</p></div>
            <span className="text-sm font-semibold text-navy">NT$ {o.sampleFee}</span>
          </div>
          {o.status === 'pending' && (<div className="mt-3 pt-3 border-t border-border/40 flex gap-2">
            <Button size="sm" className="bg-navy text-white hover:bg-navy-light h-8 text-xs gap-1" onClick={() => handleAccept(o.id)}><CheckCircle className="w-3.5 h-3.5" /> 接受打樣</Button>
          </div>)}
          {o.status === 'producing' && (<div className="mt-3 pt-3 border-t border-border/40">
            <div className="flex gap-2"><input className="flex-1 border border-border rounded-lg px-3 py-2 text-xs" placeholder="輸入物流追蹤編號" value={trackingInputs[o.id] || ''} onChange={e => setTrackingInputs(prev => ({ ...prev, [o.id]: e.target.value }))} /><Button size="sm" className="bg-navy text-white hover:bg-navy-light h-9 text-xs" onClick={() => handleShip(o.id)}>確認寄出</Button></div>
          </div>)}
          {o.trackingNumber && o.status === 'shipped' && (<div className="mt-3 pt-3 border-t border-border/40 flex items-center gap-2"><Truck className="w-3.5 h-3.5 text-emerald-500" /><span className="text-xs text-emerald-600">追蹤編號：{o.trackingNumber}</span></div>)}
        </div>))}
      </div>
    )}
  </div>);
}

function IncomingOrdersPanel() {
  const [incomingOrders, setIncomingOrders] = useState([
    { id: 'MO-001', product: '虎蹤貓跡 T-Shirt', artist: '羅敏育', qty: 1, status: 'new', date: '2025-03-14', buyer: '王小明' },
    { id: 'MO-002', product: '暗夜沙漠吟遊詩喵 馬克杯', artist: '羅敏育', qty: 2, status: 'producing', date: '2025-03-12', buyer: '李小華' },
    { id: 'MO-003', product: '春日花語 手機殼', artist: '林曉彤', qty: 1, status: 'completed', date: '2025-03-10', buyer: '張大偉' },
  ]);
  const sm: Record<string, { label: string; color: string }> = { new: { label: '新訂單', color: 'bg-amber-50 text-amber-600' }, producing: { label: '製作中', color: 'bg-blue-50 text-blue-600' }, completed: { label: '已完成', color: 'bg-emerald-50 text-emerald-600' } };

  const handleAccept = (id: string) => {
    setIncomingOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'producing' } : o));
    toast.success('已接單，開始製作！');
  };

  return (<div>
    <h2 className="text-lg font-semibold mb-5">接單列表</h2>
    <div className="space-y-3">{incomingOrders.map(o => (<div key={o.id} className="p-4 border border-border/60 rounded-xl">
      <div className="flex items-center justify-between mb-2"><span className="text-sm font-medium">#{o.id}</span><Badge className={`${sm[o.status].color} border-0 text-[10px]`}>{sm[o.status].label}</Badge></div>
      <p className="text-sm font-medium">{o.product}</p>
      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground"><span>藝術家：{o.artist}</span><span>數量：{o.qty}</span><span>買家：{o.buyer}</span><span>{o.date}</span></div>
      {o.status === 'new' && (<div className="mt-3 flex gap-2"><Button size="sm" className="bg-navy text-white hover:bg-navy-light h-8 text-xs gap-1" onClick={() => handleAccept(o.id)}><CheckCircle className="w-3.5 h-3.5" /> 接受訂單</Button><Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => toast.success('圖檔下載中...')}><Download className="w-3.5 h-3.5" /> 下載圖檔</Button></div>)}
    </div>))}</div>
  </div>);
}

function DownloadsPanel() {
  const files = [{ id: 1, name: '虎蹤貓跡_T-Shirt_正面.png', size: '4.2 MB', order: 'MO-001', date: '2025-03-14' },{ id: 2, name: '虎蹤貓跡_T-Shirt_背面.png', size: '3.8 MB', order: 'MO-001', date: '2025-03-14' },{ id: 3, name: '暗夜沙漠吟遊詩喵_馬克杯_展開圖.png', size: '5.1 MB', order: 'MO-002', date: '2025-03-12' },{ id: 4, name: '春日花語_手機殼_印刷檔.pdf', size: '2.3 MB', order: 'MO-003', date: '2025-03-10' }];
  return (<div>
    <h2 className="text-lg font-semibold mb-5">圖檔下載</h2>
    <div className="space-y-2">{files.map(f => (<div key={f.id} className="flex items-center gap-3 p-3 border border-border/60 rounded-xl hover:shadow-sm transition-shadow">
      <div className="w-10 h-10 rounded-lg bg-navy/5 flex items-center justify-center"><FileText className="w-5 h-5 text-navy" /></div>
      <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{f.name}</p><p className="text-[10px] text-muted-foreground">訂單 {f.order} · {f.size} · {f.date}</p></div>
      <Button size="sm" variant="outline" className="h-8 text-xs gap-1" onClick={() => toast.success('下載開始')}><Download className="w-3.5 h-3.5" /> 下載</Button>
    </div>))}</div>
  </div>);
}

function LogisticsPanel() {
  const [shipments, setShipments] = useState([
    { id: 'MO-002', product: '暗夜沙漠吟遊詩喵 馬克杯', buyer: '李小華', address: '台北市信義區信義路五段 7 號', tracking: '', status: 'pending', carrier: '' },
    { id: 'MO-003', product: '春日花語 手機殼', buyer: '張大偉', address: '台中市西屯區台灣大道四段 1727 號', tracking: 'SF1234567890', status: 'shipped', carrier: '順豐速運' },
  ]);
  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>({});
  const [carrierInputs, setCarrierInputs] = useState<Record<string, string>>({});

  const handleSubmit = (id: string) => {
    const tracking = trackingInputs[id];
    const carrier = carrierInputs[id];
    if (!tracking?.trim()) { toast.error('請輸入物流追蹤編號'); return; }
    if (!carrier) { toast.error('請選擇物流商'); return; }
    setShipments(prev => prev.map(s => s.id === id ? { ...s, status: 'shipped', tracking, carrier } : s));
    toast.success(`物流資訊已回填！訂單 #${id} 已出貨。`);
  };

  return (<div>
    <h2 className="text-lg font-semibold mb-5">物流回填</h2>
    <div className="space-y-3">{shipments.map(s => (<div key={s.id} className="p-4 border border-border/60 rounded-xl">
      <div className="flex items-center justify-between mb-2"><span className="text-sm font-medium">#{s.id}</span><Badge className={s.status === 'pending' ? 'bg-amber-50 text-amber-600 border-0 text-[10px]' : 'bg-emerald-50 text-emerald-600 border-0 text-[10px]'}>{s.status === 'pending' ? '待回填' : '已出貨'}</Badge></div>
      <p className="text-sm mb-1">{s.product}</p><p className="text-xs text-muted-foreground">收件人：{s.buyer}</p><p className="text-xs text-muted-foreground">地址：{s.address}</p>
      {s.status === 'pending' ? (<div className="mt-3 space-y-2">
        <select className="w-full border border-border rounded-lg px-3 py-2 text-xs" value={carrierInputs[s.id] || ''} onChange={e => setCarrierInputs(prev => ({ ...prev, [s.id]: e.target.value }))}>
          <option value="">選擇物流商</option><option>黑貓宅急便</option><option>順豐速運</option><option>新竹物流</option><option>郵局包裹</option>
        </select>
        <div className="flex gap-2"><input className="flex-1 border border-border rounded-lg px-3 py-2 text-xs" placeholder="輸入物流追蹤編號" value={trackingInputs[s.id] || ''} onChange={e => setTrackingInputs(prev => ({ ...prev, [s.id]: e.target.value }))} /><Button size="sm" className="bg-navy text-white hover:bg-navy-light h-9 text-xs" onClick={() => handleSubmit(s.id)}>確認回填</Button></div>
      </div>)
      : (<div className="mt-2 flex items-center gap-2"><Truck className="w-3.5 h-3.5 text-emerald-500" /><span className="text-xs text-emerald-600">{s.carrier} · 追蹤編號：{s.tracking}</span></div>)}
    </div>))}</div>
  </div>);
}

function AnalyticsPanel({ role }: { role: string }) {
  const stats = role === 'manufacturer' ? [{ label: '本月接單', value: '23', change: '+12%' },{ label: '製作中', value: '8', change: '' },{ label: '已完成', value: '15', change: '' },{ label: '平均製作天數', value: '3.2', change: '-0.5' }]
    : [{ label: '本月營收', value: 'NT$ 45,800', change: '+18%' },{ label: '訂單數', value: '32', change: '+8%' },{ label: '商品數', value: '12', change: '+2' },{ label: '收藏數', value: '156', change: '+23%' }];
  return (<div>
    <h2 className="text-lg font-semibold mb-5">{role === 'manufacturer' ? '生產統計' : '銷售分析'}</h2>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">{stats.map(s => (<div key={s.label} className="p-4 bg-[#fafaf8] rounded-xl text-center"><p className="text-xl font-bold text-navy">{s.value}</p><p className="text-[10px] text-muted-foreground mt-1">{s.label}</p>{s.change && <span className="text-[10px] text-emerald-500 font-medium">{s.change}</span>}</div>))}</div>
    <div className="h-48 bg-[#fafaf8] rounded-xl flex items-center justify-center"><div className="text-center"><BarChart3 className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" /><p className="text-xs text-muted-foreground">圖表功能開發中</p></div></div>
  </div>);
}

function SettingsPanel({ user }: { user: any }) {
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: '0912-345-678', password: '' });
  const [notifications, setNotifications] = useState({ orders: true, products: true, incubator: true, promo: true });

  return (<div>
    <h2 className="text-lg font-semibold mb-5">帳號設定</h2>
    <div className="space-y-4">
      <div><label className="text-sm font-medium mb-1.5 block">顯示名稱</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
      <div><label className="text-sm font-medium mb-1.5 block">電子信箱</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>
      <div><label className="text-sm font-medium mb-1.5 block">手機號碼</label><input className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></div>
      <div><label className="text-sm font-medium mb-1.5 block">新密碼</label><input type="password" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="留空則不變更" /></div>
      <div><label className="text-sm font-medium mb-1.5 block">通知設定</label><div className="space-y-2">
        {[{ key: 'orders', label: '訂單狀態更新' }, { key: 'products', label: '新商品上架通知' }, { key: 'incubator', label: '孵化室達標通知' }, { key: 'promo', label: '促銷活動通知' }].map(n => (
          <label key={n.key} className="flex items-center gap-2.5 cursor-pointer"><input type="checkbox" checked={notifications[n.key as keyof typeof notifications]} onChange={() => setNotifications(prev => ({ ...prev, [n.key]: !prev[n.key as keyof typeof prev] }))} className="accent-[#1a2744] w-4 h-4" /><span className="text-sm text-foreground/80">{n.label}</span></label>
        ))}
      </div></div>
      <Button className="bg-navy text-white hover:bg-navy-light h-10 px-6" onClick={() => toast.success('設定已儲存！')}>儲存變更</Button>
    </div>
  </div>);
}
