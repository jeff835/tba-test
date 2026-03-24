/*
 * TBA Art Merch — Footer (v3)
 * Ref: tba-art-merch-market — dark navy bg, bilingual, social links
 */
import { Link } from 'wouter';
import { CDN } from '@/lib/mockData';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0a1628] text-white/80">
      <div className="container py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <img src={CDN.logo} alt="TBA" className="h-8 mb-4 brightness-0 invert" />
            <p className="text-sm text-white/50 leading-relaxed mb-4 font-body">
              TBA 藝術平台致力於媒合藝術家與品牌，將藝術的溫度帶入日常生活。
            </p>
            <p className="text-xs text-white/30 italic">Bridging Art & Life</p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              快速連結 <span className="text-xs text-white/30 italic font-normal ml-1">Links</span>
            </h4>
            <div className="space-y-2.5">
              {[
                { href: '/shop', label: '周邊市集' },
                { href: '/brand', label: '品牌好物' },
                { href: '/incubator', label: '孵化室' },
                { href: '/artists', label: '藝術家' },
              ].map(link => (
                <Link key={link.href} href={link.href}>
                  <span className="block text-sm text-white/50 hover:text-white transition-colors cursor-pointer">{link.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              聯絡我們 <span className="text-xs text-white/30 italic font-normal ml-1">Contact</span>
            </h4>
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-white/30 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-white/50">info@tba.tw</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-white/30 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-white/50">02-2345-6789</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-white/30 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-white/50">台北市大安區</span>
              </div>
            </div>
          </div>

          {/* Partner Login */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              合作夥伴 <span className="text-xs text-white/30 italic font-normal ml-1">Partners</span>
            </h4>
            <div className="space-y-2.5">
              <Link href="/dashboard">
                <span className="block text-sm text-white/50 hover:text-white transition-colors cursor-pointer">供應商登入</span>
              </Link>
              <Link href="/dashboard">
                <span className="block text-sm text-white/50 hover:text-white transition-colors cursor-pointer">製造商登入</span>
              </Link>
              <Link href="/dashboard">
                <span className="block text-sm text-white/50 hover:text-white transition-colors cursor-pointer">品牌商登入</span>
              </Link>
              <a href="https://www.tba.tw" target="_blank" rel="noopener noreferrer">
                <span className="block text-sm text-white/50 hover:text-white transition-colors cursor-pointer">TBA 本站</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/30">
            &copy; {new Date().getFullYear()} TBA Art Platform. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="text-xs text-white/30 hover:text-white/60 transition-colors">隱私政策</a>
            <a href="#" className="text-xs text-white/30 hover:text-white/60 transition-colors">使用條款</a>
            <a href="https://www.tba.tw" target="_blank" rel="noopener noreferrer" className="text-xs text-white/30 hover:text-white/60 transition-colors">
              www.tba.tw
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
