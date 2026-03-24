/*
 * TBA Art Merch — Navbar (v3)
 * Ref: tba-art-merch-market — TBA Logo left, center nav (bilingual), right icons
 */
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, Heart, Menu, X, Search,
  ChevronDown, LogOut, LayoutDashboard,
  User, Palette, Gift, Store, Truck,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { CDN, demoUsers } from '@/lib/mockData';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { UserRole } from '@/lib/store';
import { toast } from '@/components/Toast';

const navLinks = [
  { href: '/shop', label: '周邊市集', labelEn: 'SHOP' },
  { href: '/brand', label: '品牌好物', labelEn: 'BRAND' },
  { href: '/incubator', label: '孵化室', labelEn: 'INCUBATOR' },
  { href: '/artists', label: '藝術家', labelEn: 'ARTISTS' },
];

const roleLabels: Record<UserRole, string> = {
  consumer: '一般會員',
  artist: '藝術家',
  brand: '品牌商',
  supplier: '供應商',
  manufacturer: '製造商',
};

// Login dialog only shows these roles
const loginRoles: UserRole[] = ['consumer', 'artist'];

const roleIcons: Record<string, typeof User> = {
  consumer: User,
  artist: Palette,
  brand: Gift,
  supplier: Store,
  manufacturer: Truck,
};

const roleDesc: Record<string, string> = {
  consumer: '瀏覽商品、下單購買、收藏與願望清單',
  artist: '作品管理、AI 合成、POD 編輯器、商品上架',
  brand: '聯名商品上架、MOQ 設定、企業採購',
  supplier: '美術用品上架、訂單出貨管理',
  manufacturer: '接單製作、圖檔下載、物流回填',
};

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [location, navigate] = useLocation();
  const { cartTotalItems, isLoggedIn, user, login, logout } = useApp();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setLoginOpen(false);
    setUserMenuOpen(false);
  }, [location]);

  const handleRoleLogin = (role: UserRole) => {
    const u = demoUsers[role as keyof typeof demoUsers];
    if (u) {
      login({ id: u.id, name: u.name, email: u.email, avatar: u.avatar, role });
      setLoginOpen(false);
      toast.success(`已以「${roleLabels[role]}」身份登入`);
    }
  };

  // Build visible nav links
  const visibleLinks = isLoggedIn && user?.role === 'artist'
    ? [...navLinks.slice(0, 1), { href: '/art-supply', label: '美術市集', labelEn: 'SUPPLY' }, ...navLinks.slice(1)]
    : navLinks;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-white/95 backdrop-blur-md shadow-[0_1px_0_0_rgba(0,0,0,0.06)]' : 'bg-white'
        } border-b border-border/40`}
      >
        <div className="container flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <img src={CDN.logo} alt="TBA" className="h-8 w-auto" />
            <span className="text-[10px] text-muted-foreground tracking-[0.15em] font-medium hidden sm:block">ART MERCH</span>
          </Link>

          {/* Center Nav — Desktop */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {visibleLinks.map(link => {
              const active = location === link.href || location.startsWith(link.href + '/');
              return (
                <Link key={link.href} href={link.href}>
                  <span className={`relative px-4 py-2 text-sm transition-colors rounded-full cursor-pointer ${
                    active ? 'text-navy font-semibold bg-navy/5' : 'text-foreground/70 hover:text-navy hover:bg-navy/5'
                  }`}>
                    {link.label}
                    <span className="text-[10px] ml-1 opacity-50 italic">{link.labelEn}</span>
                    {active && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute bottom-0 left-4 right-4 h-0.5 bg-navy rounded-full"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            <Link href="/search">
              <Button variant="ghost" size="icon" className="text-foreground/60 hover:text-navy h-9 w-9">
                <Search className="w-[18px] h-[18px]" />
              </Button>
            </Link>
            <Link href="/favorites">
              <Button variant="ghost" size="icon" className="text-foreground/60 hover:text-navy h-9 w-9">
                <Heart className="w-[18px] h-[18px]" />
              </Button>
            </Link>
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="text-foreground/60 hover:text-navy h-9 w-9 relative">
                <ShoppingBag className="w-[18px] h-[18px]" />
                {cartTotalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-navy text-[10px] text-white font-bold rounded-full flex items-center justify-center">
                    {cartTotalItems}
                  </span>
                )}
              </Button>
            </Link>

            {/* User / Login — Desktop */}
            <div className="hidden lg:block ml-1.5">
              {isLoggedIn ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-full hover:bg-muted/50 transition-colors"
                  >
                    <img src={user!.avatar} alt="" className="w-7 h-7 rounded-full object-cover border border-border/40" />
                    <div className="text-left">
                      <p className="text-xs font-medium text-foreground leading-tight">{user!.name}</p>
                      <p className="text-[10px] text-muted-foreground leading-tight">{roleLabels[user!.role]}</p>
                    </div>
                    <ChevronDown className="w-3 h-3 text-muted-foreground" />
                  </button>
                  {userMenuOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                      <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl border border-border/60 shadow-lg py-1.5 z-50">
                        <div className="px-3 py-2 border-b border-border/40">
                          <p className="text-sm font-medium">{user!.name}</p>
                          <p className="text-[10px] text-muted-foreground">{user!.email}</p>
                          <span className="inline-block mt-1 text-[10px] bg-navy/5 text-navy px-2 py-0.5 rounded-full font-medium">{roleLabels[user!.role]}</span>
                        </div>
                        <Link href="/dashboard">
                          <button className="w-full text-left px-3 py-2.5 text-sm text-foreground/80 hover:bg-muted/50 flex items-center gap-2">
                            <LayoutDashboard className="w-3.5 h-3.5" /> 會員後台
                          </button>
                        </Link>
                        <Link href="/favorites">
                          <button className="w-full text-left px-3 py-2.5 text-sm text-foreground/80 hover:bg-muted/50 flex items-center gap-2">
                            <Heart className="w-3.5 h-3.5" /> 我的收藏
                          </button>
                        </Link>
                        <div className="border-t border-border/40 my-1" />
                        {/* Role switch */}
                        <div className="px-3 py-2">
                          <p className="text-[10px] text-muted-foreground mb-1.5">切換身份（測試用）</p>
                          <div className="flex flex-wrap gap-1">
                            {(Object.keys(roleLabels) as UserRole[]).map(r => (
                              <button
                                key={r}
                                onClick={() => { handleRoleLogin(r); setUserMenuOpen(false); }}
                                className={`text-[10px] px-2 py-0.5 rounded-full border transition-all ${
                                  user!.role === r
                                    ? 'bg-navy text-white border-navy'
                                    : 'border-border/60 text-foreground/60 hover:border-navy/30'
                                }`}
                              >
                                {roleLabels[r]}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="border-t border-border/40 my-1" />
                        <button
                          onClick={() => { logout(); setUserMenuOpen(false); navigate('/'); toast.info('已登出'); }}
                          className="w-full text-left px-3 py-2.5 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2"
                        >
                          <LogOut className="w-3.5 h-3.5" /> 登出
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <Button
                  size="sm"
                  className="bg-navy text-white hover:bg-navy-light h-8 px-5 text-xs rounded-full"
                  onClick={() => setLoginOpen(true)}
                >
                  登入
                </Button>
              )}
            </div>

            {/* Mobile menu toggle */}
            <Button variant="ghost" size="icon" className="lg:hidden text-foreground/60 h-9 w-9 ml-0.5" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 top-16 z-40 bg-white/98 backdrop-blur-lg lg:hidden"
          >
            <nav className="container py-6 flex flex-col gap-1">
              {visibleLinks.map(link => {
                const active = location === link.href;
                return (
                  <Link key={link.href} href={link.href}>
                    <span className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      active ? 'bg-navy/5 text-navy' : 'text-foreground hover:bg-muted'
                    }`}>
                      {link.label} <span className="text-[10px] opacity-50 italic">{link.labelEn}</span>
                    </span>
                  </Link>
                );
              })}
              <div className="border-t my-3" />
              {isLoggedIn ? (
                <>
                  <Link href="/dashboard">
                    <span className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium text-foreground hover:bg-muted">
                      <LayoutDashboard className="w-4 h-4" /> 會員後台
                    </span>
                  </Link>
                  <button
                    onClick={() => { logout(); setMobileOpen(false); }}
                    className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/5"
                  >
                    <LogOut className="w-4 h-4" /> 登出
                  </button>
                </>
              ) : (
                <div className="px-4 mt-2">
                  <Button className="w-full bg-navy text-white hover:bg-navy-light h-11" onClick={() => { setMobileOpen(false); setLoginOpen(true); }}>
                    登入 / 註冊
                  </Button>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Login Dialog */}
      <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-center">
              <img src={CDN.logo} alt="TBA" className="h-8 mx-auto mb-3" />
              <span className="text-lg font-semibold">登入</span>
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-2.5 mt-2">
            {loginRoles.map(role => {
              const Icon = roleIcons[role];
              return (
                <button
                  key={role}
                  onClick={() => handleRoleLogin(role)}
                  className="flex items-center gap-3 p-4 rounded-xl border border-border/60 hover:border-navy/40 hover:bg-navy/5 transition-all text-left group"
                >
                  <div className="w-11 h-11 rounded-lg bg-navy/5 group-hover:bg-navy group-hover:text-white flex items-center justify-center text-navy transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-foreground">{roleLabels[role]}</p>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>

      {/* Spacer */}
      <div className="h-16" />
    </>
  );
}
