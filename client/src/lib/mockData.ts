// ============================================================
// TBA Art Merch Platform — Mock Data (v3)
// Added: ManufacturerProduct (素體), PrintZone, SampleOrder
// ============================================================

// CDN URLs
const CDN = {
  logo: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663101544144/YFmWCaVmV8eQLAtDFfpUPX/TBA_logo_橫式-BL_1d0d04f7.png',
  hero: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663101544144/YFmWCaVmV8eQLAtDFfpUPX/hero-banner-JRaTiD5Gd3zU2WxYybftvX.webp',
  merch: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663101544144/YFmWCaVmV8eQLAtDFfpUPX/art-merch-showcase-6UNtmWHk4PBhsHRZ8kT3Zn.webp',
  studio: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663101544144/YFmWCaVmV8eQLAtDFfpUPX/artist-studio-ZvPfoQr4coGoY8EC7TSsrU.webp',
  brand: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663101544144/YFmWCaVmV8eQLAtDFfpUPX/brand-collab-fDGn9ES6EzWbbsYhoXBpGP.webp',
  incubator: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663101544144/YFmWCaVmV8eQLAtDFfpUPX/incubator-concept-aYccVKxGNPFNyWHrFY7ALq.webp',
  luoAvatar: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663101544144/YFmWCaVmV8eQLAtDFfpUPX/artist-luominyu-avatar_8b70671d.jpeg',
  luoBanner: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663101544144/YFmWCaVmV8eQLAtDFfpUPX/artist-luominyu-banner_5188d73c.jpeg',
  luoArt1: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663101544144/YFmWCaVmV8eQLAtDFfpUPX/artist-luominyu-artwork1_e84fc543.jpeg',
  luoArt2: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663101544144/YFmWCaVmV8eQLAtDFfpUPX/artist-luominyu-artwork2_ffe90fed.jpeg',
  luoArt3: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663101544144/YFmWCaVmV8eQLAtDFfpUPX/artist-luominyu-artwork3_d7116ce7.jpeg',
  luoArt4: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663101544144/YFmWCaVmV8eQLAtDFfpUPX/artist-luominyu-artwork4_f83dbda9.jpeg',
};

export { CDN };

// ---- Interfaces ----
export interface Artist {
  id: string;
  name: string;
  nameEn: string;
  avatar: string;
  banner?: string;
  bio: string;
  bioEn?: string;
  verified: boolean;
  artworks: number;
  followers: number;
  tags: string[];
  specialties?: string[];
  exhibitions?: { year: string; title: string; venue: string }[];
}

export interface Artwork {
  id: string;
  title: string;
  titleEn?: string;
  image: string;
  artistId: string;
  artistName: string;
  medium: string;
  size?: string;
  year: number;
  price?: number;
}

export interface Product {
  id: string;
  title: string;
  titleEn?: string;
  image: string;
  images?: string[];
  price: number;
  originalPrice?: number;
  artistId: string;
  artistName: string;
  artistAvatar: string;
  artworkTitle: string;
  category: string;
  type: 'merch' | 'brand' | 'supply';
  description: string;
  likes: number;
  liked?: boolean;
  inStock: boolean;
  isListed?: boolean;
  manufacturerId?: string;
  manufacturerName?: string;
  moq?: number;
  leadTime?: string;
  tags: string[];
  specs?: { label: string; value: string }[];
}

export interface WishCard {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  artistId: string;
  artistName: string;
  productType: string;
  description: string;
  votes: number;
  voted?: boolean;
  targetVotes: number;
  status: 'active' | 'reached' | 'producing' | 'completed';
  createdAt: string;
  image?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  product: Product;
}

export interface Order {
  id: string;
  items: { productTitle: string; quantity: number; price: number; image: string }[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  trackingNumber?: string;
  carrier?: string;
  createdAt: string;
  shippedAt?: string;
  deliveredAt?: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
}

export interface SupplyProduct {
  id: string;
  title: string;
  titleEn?: string;
  image: string;
  price: number;
  category: string;
  supplierId: string;
  supplierName: string;
  description: string;
  inStock: boolean;
  tags: string[];
}

// ---- NEW: Manufacturer Product (素體) ----
export interface PrintZone {
  id: string;
  name: string;           // e.g. "正面", "背面", "左袖"
  width: number;           // mm
  height: number;          // mm
  x: number;               // % position on preview
  y: number;               // % position on preview
  widthPct: number;        // % width on preview
  heightPct: number;       // % height on preview
  imageIndex?: number;     // index into ManufacturerProduct.images[] for this zone's photo
}

export interface ManufacturerProduct {
  id: string;
  name: string;
  nameEn?: string;
  image: string;            // 素體照片
  images?: string[];        // 多角度照片
  manufacturerId: string;
  manufacturerName: string;
  category: string;
  price: number;            // 單價
  moq: number;              // 最低起訂量
  sampleFee: number;        // 打樣費
  sampleDays: number;       // 打樣天數
  productionDays: string;   // 生產天數 (e.g. "7-14 天")
  sizes: string[];          // 可選尺寸
  colors: string[];         // 可選顏色 (hex)
  colorNames: string[];     // 顏色名稱
  material: string;
  weight?: string;
  printMethod: string;      // 印製方式
  printZones: PrintZone[];  // 可印製區域
  specs: { label: string; value: string }[];
  description: string;
  isActive: boolean;
}

// ---- NEW: Sample Order (打樣訂單) ----
export interface SampleOrder {
  id: string;
  productName: string;
  artworkTitle: string;
  artistName: string;
  artistId: string;
  manufacturerProductId: string;
  manufacturerName: string;
  sampleFee: number;
  status: 'pending' | 'accepted' | 'producing' | 'shipped' | 'completed';
  createdAt: string;
  trackingNumber?: string;
  image: string;
}

export interface Manufacturer {
  id: string;
  name: string;
  logo: string;
  productTypes: string[];
  description: string;
}

// ---- Demo Users ----
export const demoUsers = {
  consumer: {
    id: 'u-consumer',
    name: '王小明',
    email: 'consumer@tba.tw',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    role: 'consumer' as const,
  },
  artist: {
    id: 'u-artist-luo',
    name: '羅敏育',
    email: 'luominyu@tba.tw',
    avatar: CDN.luoAvatar,
    role: 'artist' as const,
  },
  brand: {
    id: 'u-brand',
    name: '好日子生活品牌',
    email: 'brand@tba.tw',
    avatar: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200&h=200&fit=crop',
    role: 'brand' as const,
  },
  supplier: {
    id: 'u-supplier',
    name: '藝術家的店',
    email: 'supplier@tba.tw',
    avatar: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=200&h=200&fit=crop',
    role: 'supplier' as const,
  },
  manufacturer: {
    id: 'u-manufacturer',
    name: '優印製造',
    email: 'manufacturer@tba.tw',
    avatar: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=200&h=200&fit=crop',
    role: 'manufacturer' as const,
  },
};

// ---- Artists ----
export const artists: Artist[] = [
  {
    id: 'a-luo', name: '羅敏育', nameEn: 'Luo Min-Yu', avatar: CDN.luoAvatar, banner: CDN.luoBanner,
    bio: '1985年生，獅子座，O型。睡眠時間少於8.5個小時就無法正常運作的繪圖工作者、斜槓地下金屬樂團BASS手、再斜槓很難被超越的8狗+17貓一家之主。於復興商工、景文科技大學視覺傳達系畢業，從事企業識別、商業設計、藝術插畫、網站設計，目前已擁有自己的聯合設計工作室。擅長圖像聯想、線條描繪，喜歡把藝術與設計的界線模糊、揉合、甚至倒置。',
    bioEn: 'Born in 1985, Leo, blood type O. An illustrator who cannot function with less than 8.5 hours of sleep, a bassist in an underground metal band, and a proud parent of 8 dogs and 17 cats.',
    verified: true, artworks: 28, followers: 4,
    tags: ['插畫', '電繪', '貓咪', '角色扮演'],
    specialties: ['電繪', '藝術微噴', '商業設計'],
    exhibitions: [
      { year: '2024', title: '虎蹤貓跡 The Clue', venue: '台中 日染樹梢' },
      { year: '2024', title: '虎蹤貓跡 The Clue', venue: '台南 1 Plus Cafe' },
      { year: '2023', title: 'STAART 亞洲插畫藝術博覽會', venue: '承億酒店' },
      { year: '2021', title: '台北插畫藝術節「醉後世界」', venue: '松山文創園區' },
    ],
  },
  { id: 'a1', name: '林曉彤', nameEn: 'Lin Xiao-Tong', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop', bio: '擅長水彩與數位插畫，作品以自然風景與花卉為主題，色彩溫暖柔和。', verified: true, artworks: 42, followers: 3200, tags: ['水彩', '插畫', '自然'] },
  { id: 'a2', name: '陳柏宇', nameEn: 'Chen Bo-Yu', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop', bio: '當代抽象藝術家，以大膽的色彩碰撞與幾何構成聞名。', verified: true, artworks: 28, followers: 5100, tags: ['抽象', '當代', '幾何'] },
  { id: 'a3', name: '張雨萱', nameEn: 'Zhang Yu-Xuan', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop', bio: '日系風格插畫家，擅長人物角色設計與故事性場景繪製。', verified: true, artworks: 65, followers: 8900, tags: ['插畫', '角色設計', '日系'] },
  { id: 'a4', name: '王志明', nameEn: 'Wang Zhi-Ming', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop', bio: '書法與水墨藝術家，將傳統東方美學融入現代設計語彙。', verified: false, artworks: 19, followers: 1800, tags: ['書法', '水墨', '東方'] },
  { id: 'a5', name: '李佳穎', nameEn: 'Li Jia-Ying', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop', bio: '攝影與複合媒材藝術家，以城市景觀與光影為創作主軸。', verified: true, artworks: 37, followers: 4200, tags: ['攝影', '複合媒材', '城市'] },
];

// ---- Artworks ----
export const artworks: Artwork[] = [
  { id: 'aw1', title: '虎蹤貓跡 — 請記住：高貴的臉龐', titleEn: 'Tiger Traces — Noble Face', image: CDN.luoArt1, artistId: 'a-luo', artistName: '羅敏育', medium: '電繪', size: '60×60 cm', year: 2025, price: 6500 },
  { id: 'aw2', title: '虎蹤貓跡 — 夜間聲學工程師', titleEn: 'Tiger Traces — Night Acoustic Engineer', image: CDN.luoArt2, artistId: 'a-luo', artistName: '羅敏育', medium: '電繪', size: '60×60 cm', year: 2025, price: 6500 },
  { id: 'aw3', title: '虎蹤貓跡 — 翻倒物體是在演算', titleEn: 'Tiger Traces — Calculating Storm', image: CDN.luoArt3, artistId: 'a-luo', artistName: '羅敏育', medium: '電繪', size: '60×60 cm', year: 2025, price: 6500 },
  { id: 'aw4', title: '虎蹤貓跡 — 生病就要吃藥藥', titleEn: 'Tiger Traces — Take Medicine', image: CDN.luoArt4, artistId: 'a-luo', artistName: '羅敏育', medium: '藝術微噴', size: '60×60 cm', year: 2023, price: 4500 },
  { id: 'aw5', title: '春日花語', image: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=600&h=600&fit=crop', artistId: 'a1', artistName: '林曉彤', medium: '水彩', year: 2024 },
  { id: 'aw6', title: '幾何宇宙', image: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600&h=600&fit=crop', artistId: 'a2', artistName: '陳柏宇', medium: '壓克力', year: 2024 },
];

// ---- Products (Merch) ----
export const products: Product[] = [
  { id: 'p1', title: '虎蹤貓跡 — 藝術手機殼', titleEn: 'Tiger Traces Phone Case', image: CDN.luoArt1, price: 650, artistId: 'a-luo', artistName: '羅敏育', artistAvatar: CDN.luoAvatar, artworkTitle: '虎蹤貓跡', category: '3C周邊', type: 'merch', description: '以羅敏育「虎蹤貓跡」系列電繪作品為設計，高品質 UV 印刷手機殼，支援 iPhone / Samsung 多型號。', likes: 234, inStock: true, isListed: true, manufacturerId: 'm3', manufacturerName: '創意壓克力', tags: ['手機殼', '插畫', '貓咪'], specs: [{ label: '材質', value: 'TPU 軟殼 + PC 硬背板' }, { label: '印刷方式', value: 'UV 直噴' }, { label: '適用型號', value: 'iPhone 15/14/13, Samsung S24/S23' }] },
  { id: 'p2', title: '虎蹤貓跡 — 陶瓷馬克杯', titleEn: 'Tiger Traces Ceramic Mug', image: CDN.luoArt2, price: 580, artistId: 'a-luo', artistName: '羅敏育', artistAvatar: CDN.luoAvatar, artworkTitle: '虎蹤貓跡', category: '居家生活', type: 'merch', description: '羅敏育的貓咪角色完美融入馬克杯曲面設計，350ml 容量，可微波加熱。', likes: 189, inStock: true, isListed: true, manufacturerId: 'm2', manufacturerName: '精品陶瓷', tags: ['馬克杯', '插畫', '貓咪'], specs: [{ label: '材質', value: '高溫燒製白瓷' }, { label: '容量', value: '350ml' }, { label: '印刷方式', value: '全彩熱轉印' }] },
  { id: 'p3', title: '春日花語 — 帆布托特包', titleEn: 'Spring Bloom Tote Bag', image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&h=600&fit=crop', price: 880, originalPrice: 1080, artistId: 'a1', artistName: '林曉彤', artistAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop', artworkTitle: '春日花語', category: '配件包款', type: 'merch', description: '以林曉彤的水彩花卉作品「春日花語」為設計，印製於高品質帆布托特包上。', likes: 312, inStock: true, isListed: true, manufacturerId: 'm1', manufacturerName: '優印製造', tags: ['托特包', '水彩', '花卉'], specs: [{ label: '材質', value: '12oz 純棉帆布' }, { label: '尺寸', value: '38×42cm' }, { label: '印刷方式', value: 'DTG 直噴' }] },
  { id: 'p4', title: '幾何宇宙 — 1000片拼圖', titleEn: 'Geometric Universe Puzzle', image: 'https://images.unsplash.com/photo-1606503153255-59d8b8b82176?w=600&h=600&fit=crop', price: 750, artistId: 'a2', artistName: '陳柏宇', artistAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop', artworkTitle: '幾何宇宙', category: '居家生活', type: 'merch', description: '陳柏宇的抽象幾何作品化為 1000 片高品質拼圖，適合收藏與裝框。', likes: 278, inStock: true, isListed: true, tags: ['拼圖', '抽象', '幾何'] },
  { id: 'p5', title: '星空物語 — 絲巾', titleEn: 'Starry Night Scarf', image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&h=600&fit=crop', price: 1680, originalPrice: 1980, artistId: 'a3', artistName: '張雨萱', artistAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop', artworkTitle: '星空物語', category: '配件包款', type: 'merch', description: '張雨萱的星空插畫以數位印花技術呈現於 100% 真絲絲巾上。', likes: 156, inStock: true, isListed: true, tags: ['絲巾', '插畫', '星空'] },
  { id: 'p6', title: '墨韻山水 — 藝術海報', titleEn: 'Ink Landscape Art Poster', image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600&h=600&fit=crop', price: 650, artistId: 'a4', artistName: '王志明', artistAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop', artworkTitle: '墨韻山水', category: '居家生活', type: 'merch', description: '王志明的水墨山水作品以高品質藝術微噴印製，附贈簡約木質畫框。', likes: 421, inStock: true, isListed: true, tags: ['海報', '水墨', '山水'] },
  { id: 'p7', title: '城市光影 — T-Shirt', titleEn: 'City Light T-Shirt', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop', price: 980, artistId: 'a5', artistName: '李佳穎', artistAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop', artworkTitle: '城市光影', category: '服飾', type: 'merch', description: '李佳穎的城市攝影作品以 DTG 直噴技術印製於 100% 有機棉 T-Shirt 上。', likes: 567, inStock: true, isListed: true, manufacturerId: 'm1', manufacturerName: '優印製造', tags: ['T-Shirt', '攝影', '城市'], specs: [{ label: '材質', value: '100% 有機棉 180g' }, { label: '尺寸', value: 'S / M / L / XL / 2XL' }, { label: '印刷方式', value: 'DTG 直噴' }] },
  { id: 'p8', title: '虎蹤貓跡 — 鑰匙圈', titleEn: 'Tiger Traces Keychain', image: CDN.luoArt3, price: 280, artistId: 'a-luo', artistName: '羅敏育', artistAvatar: CDN.luoAvatar, artworkTitle: '虎蹤貓跡', category: '配件包款', type: 'merch', description: '以壓克力材質呈現羅敏育的貓咪角色，小巧精緻的藝術隨身配件。', likes: 145, inStock: true, isListed: true, manufacturerId: 'm3', manufacturerName: '創意壓克力', tags: ['鑰匙圈', '壓克力', '貓咪'] },
  { id: 'p9', title: '虎蹤貓跡 — 明信片套組', titleEn: 'Tiger Traces Postcard Set', image: CDN.luoArt4, price: 280, artistId: 'a-luo', artistName: '羅敏育', artistAvatar: CDN.luoAvatar, artworkTitle: '虎蹤貓跡', category: '文具用品', type: 'merch', description: '精選 6 張「虎蹤貓跡」系列作品，高品質藝術微噴明信片，附信封。', likes: 198, inStock: true, isListed: true, tags: ['明信片', '插畫', '貓咪'] },
  { id: 'p10', title: '花漾年華 — 抱枕', titleEn: 'Flower Bloom Cushion', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=600&fit=crop', price: 1200, artistId: 'a1', artistName: '林曉彤', artistAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop', artworkTitle: '花漾年華', category: '居家生活', type: 'merch', description: '林曉彤的花卉插畫印製於柔軟抱枕上，45x45cm，含枕芯。', likes: 89, inStock: true, isListed: true, tags: ['抱枕', '花卉', '居家'] },
  { id: 'p11', title: '幾何律動 — 滑鼠墊', titleEn: 'Geometric Rhythm Mouse Pad', image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&h=600&fit=crop', price: 450, artistId: 'a2', artistName: '陳柏宇', artistAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop', artworkTitle: '幾何律動', category: '3C周邊', type: 'merch', description: '陳柏宇的幾何抽象作品延伸為超大尺寸滑鼠墊，80x30cm。', likes: 203, inStock: true, isListed: true, tags: ['滑鼠墊', '幾何', '3C'] },
  { id: 'p12', title: '夢境入口 — 帆布畫', titleEn: 'Dream Portal Canvas', image: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600&h=600&fit=crop', price: 2400, artistId: 'a3', artistName: '張雨萱', artistAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop', artworkTitle: '夢境入口', category: '居家生活', type: 'merch', description: '張雨萱的夢幻場景以高品質帆布畫呈現，60x80cm，附掛繩。', likes: 167, inStock: true, isListed: false, tags: ['帆布畫', '插畫', '夢幻'] },
];

// ---- Brand Products ----
export const brandProducts: Product[] = [
  { id: 'bp1', title: '藝術聯名中秋禮盒', titleEn: 'Art Collab Moon Festival Gift Box', image: CDN.brand, price: 2880, artistId: 'a1', artistName: '林曉彤', artistAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop', artworkTitle: '花漾年華', category: '禮盒', type: 'brand', description: '與知名茶品牌聯名，以林曉彤的花卉作品為包裝設計，內含精選茶葉、手工餅乾與藝術明信片套組。', likes: 89, inStock: true, moq: 50, leadTime: '14-21 個工作天', tags: ['禮盒', '聯名', '中秋'] },
  { id: 'bp2', title: '虎蹤貓跡聯名文具套組', titleEn: 'Tiger Traces Stationery Set', image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&h=600&fit=crop', price: 1280, artistId: 'a-luo', artistName: '羅敏育', artistAvatar: CDN.luoAvatar, artworkTitle: '虎蹤貓跡', category: '文具', type: 'brand', description: '與日本文具品牌聯名，將羅敏育的貓咪角色融入筆記本、鋼筆與書籤的設計中。', likes: 67, inStock: true, moq: 30, leadTime: '21-30 個工作天', tags: ['文具', '聯名', '貓咪'] },
  { id: 'bp3', title: '春節藝術紅包袋禮盒', titleEn: 'CNY Art Red Envelope Gift Box', image: 'https://images.unsplash.com/photo-1548438294-1ad5d5f4f063?w=600&h=600&fit=crop', price: 680, artistId: 'a4', artistName: '王志明', artistAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop', artworkTitle: '墨韻山水', category: '禮盒', type: 'brand', description: '王志明的書法藝術融入傳統紅包袋設計，一組六款不同書法祝福語。', likes: 234, inStock: true, moq: 100, leadTime: '7-14 個工作天', tags: ['紅包袋', '春節', '書法'] },
  { id: 'bp4', title: '藝術聯名環保杯套組', titleEn: 'Art Collab Eco Cup Set', image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&h=600&fit=crop', price: 1580, artistId: 'a2', artistName: '陳柏宇', artistAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop', artworkTitle: '幾何宇宙', category: '環保杯', type: 'brand', description: '與環保品牌聯名，陳柏宇的幾何藝術融入不鏽鋼保溫杯設計，500ml。', likes: 156, inStock: true, moq: 200, leadTime: '30-45 個工作天', tags: ['環保杯', '聯名', '幾何'] },
];

// ---- Supply Products ----
export const supplyProducts: SupplyProduct[] = [
  { id: 'sp1', title: '荷蘭皇家泰倫斯專家級水彩 24色組', titleEn: 'Royal Talens Watercolor 24 Set', image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&h=600&fit=crop', price: 3200, category: '顏料', supplierId: 's1', supplierName: '藝術家的店', description: '荷蘭百年品牌，專家級管狀水彩顏料，色彩飽和度高，透明度佳。', inStock: true, tags: ['水彩', '顏料', '專業級'] },
  { id: 'sp2', title: '義大利 Fabriano 冷壓水彩紙 300g', titleEn: 'Fabriano Cold Press Paper 300g', image: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=600&h=600&fit=crop', price: 680, category: '畫紙', supplierId: 's1', supplierName: '藝術家的店', description: '100% 純棉，冷壓紋理，適合水彩、淡彩與混合媒材創作。20 張/包。', inStock: true, tags: ['水彩紙', '畫紙', '義大利'] },
  { id: 'sp3', title: '日本吳竹書法墨液 180ml', titleEn: 'Kuretake Sumi Ink 180ml', image: 'https://images.unsplash.com/photo-1596638787647-904d822d751e?w=600&h=600&fit=crop', price: 420, category: '墨液', supplierId: 's2', supplierName: '墨香閣', description: '日本進口專業書法墨液，濃度適中，書寫流暢。', inStock: true, tags: ['墨液', '書法', '日本'] },
  { id: 'sp4', title: '英國 Winsor & Newton 油畫顏料 12色組', titleEn: 'W&N Oil Colour 12 Set', image: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=600&h=600&fit=crop', price: 2800, category: '顏料', supplierId: 's1', supplierName: '藝術家的店', description: '英國皇家御用品牌，藝術家級油畫顏料，色彩持久不變色。', inStock: true, tags: ['油畫', '顏料', '英國'] },
  { id: 'sp5', title: '法國 Canson 素描本 A4 120g', titleEn: 'Canson Sketch Pad A4 120g', image: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=600&h=600&fit=crop', price: 320, category: '素描本', supplierId: 's2', supplierName: '墨香閣', description: '法國百年品牌，細緻紋理適合鉛筆、炭筆與色鉛筆創作。60 頁/本。', inStock: true, tags: ['素描本', '畫紙', '法國'] },
  { id: 'sp6', title: '德國 Faber-Castell 藝術家級色鉛筆 36色', titleEn: 'Faber-Castell Polychromos 36 Set', image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&h=600&fit=crop', price: 1850, category: '色鉛筆', supplierId: 's1', supplierName: '藝術家的店', description: '德國頂級品牌，油性色鉛筆，色彩鮮豔易疊色。', inStock: true, tags: ['色鉛筆', '德國', '專業級'] },
  { id: 'sp7', title: '比利時 Lascaux 壓克力顏料 12色組', titleEn: 'Lascaux Acrylic 12 Set', image: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=600&h=600&fit=crop', price: 2400, category: '顏料', supplierId: 's1', supplierName: '藝術家的店', description: '瑞士製造，博物館等級壓克力顏料，耐光性極佳。', inStock: true, tags: ['壓克力', '顏料', '瑞士'] },
  { id: 'sp8', title: '日本 Holbein 不透明水彩 18色組', titleEn: 'Holbein Gouache 18 Set', image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&h=600&fit=crop', price: 1680, category: '顏料', supplierId: 's2', supplierName: '墨香閣', description: '日本 Holbein 不透明水彩，色彩濃郁，覆蓋力強。', inStock: true, tags: ['水彩', '不透明', '日本'] },
];

// ---- Wish Cards ----
export const wishCards: WishCard[] = [
  { id: 'w1', userId: 'u1', userName: '小美', userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop', artistId: 'a-luo', artistName: '羅敏育', productType: '抱枕', description: '好希望羅敏育老師的「虎蹤貓跡」系列可以做成抱枕！放在沙發上一定超可愛～', votes: 187, targetVotes: 200, status: 'active', createdAt: '2026-02-28', image: CDN.luoArt1 },
  { id: 'w2', userId: 'u2', userName: '阿凱', userAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop', artistId: 'a2', artistName: '陳柏宇', productType: '滑鼠墊', description: '陳柏宇的幾何系列做成超大滑鼠墊應該很帥，電競風格的那種！', votes: 203, targetVotes: 200, status: 'reached', createdAt: '2026-02-15', image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop' },
  { id: 'w3', userId: 'u3', userName: '雅婷', userAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop', artistId: 'a1', artistName: '林曉彤', productType: '雨傘', description: '林曉彤的花卉系列做成折疊傘，下雨天也能有好心情！', votes: 45, targetVotes: 150, status: 'active', createdAt: '2026-03-10' },
  { id: 'w4', userId: 'u4', userName: '大偉', userAvatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop', artistId: 'a-luo', artistName: '羅敏育', productType: '拼圖', description: '羅敏育的貓咪插畫做成 1000 片拼圖一定很療癒！可以擺在桌上當裝飾。', votes: 312, targetVotes: 300, status: 'producing', createdAt: '2026-01-20', image: CDN.luoArt3 },
  { id: 'w5', userId: 'u5', userName: '小琪', userAvatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200&h=200&fit=crop', artistId: 'a5', artistName: '李佳穎', productType: '明信片套組', description: '希望李佳穎的城市攝影系列可以出一套 12 張的明信片，每個月一張不同城市！', votes: 98, targetVotes: 100, status: 'active', createdAt: '2026-03-05' },
];

// ---- Orders ----
export const mockOrders: Order[] = [
  { id: 'TBA20260315001', items: [{ productTitle: '虎蹤貓跡 — 藝術手機殼', quantity: 1, price: 650, image: CDN.luoArt1 }, { productTitle: '虎蹤貓跡 — 鑰匙圈', quantity: 2, price: 280, image: CDN.luoArt3 }], total: 1210, status: 'shipped', trackingNumber: '7230001234567', carrier: '黑貓宅急便', createdAt: '2026-03-13', shippedAt: '2026-03-15', customerName: '王小明', customerEmail: 'consumer@tba.tw', shippingAddress: '台北市大安區忠孝東路四段100號' },
  { id: 'TBA20260312002', items: [{ productTitle: '春日花語 — 帆布托特包', quantity: 1, price: 880, image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&h=600&fit=crop' }], total: 880, status: 'delivered', trackingNumber: '7230009876543', carrier: '黑貓宅急便', createdAt: '2026-03-08', shippedAt: '2026-03-10', deliveredAt: '2026-03-12', customerName: '王小明', customerEmail: 'consumer@tba.tw', shippingAddress: '台北市大安區忠孝東路四段100號' },
  { id: 'TBA20260310003', items: [{ productTitle: '幾何宇宙 — 1000片拼圖', quantity: 1, price: 750, image: 'https://images.unsplash.com/photo-1606503153255-59d8b8b82176?w=600&h=600&fit=crop' }], total: 750, status: 'processing', createdAt: '2026-03-10', customerName: '李美麗', customerEmail: 'limei@gmail.com', shippingAddress: '新北市板橋區中山路一段50號' },
  { id: 'TBA20260308004', items: [{ productTitle: '虎蹤貓跡 — 陶瓷馬克杯', quantity: 3, price: 580, image: CDN.luoArt2 }], total: 1740, status: 'pending', createdAt: '2026-03-14', customerName: '張大偉', customerEmail: 'zhangdw@gmail.com', shippingAddress: '台中市西區民生路200號' },
  { id: 'TBA20260305005', items: [{ productTitle: '墨韻山水 — 藝術海報', quantity: 2, price: 650, image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600&h=600&fit=crop' }, { productTitle: '城市光影 — T-Shirt', quantity: 1, price: 980, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop' }], total: 2280, status: 'delivered', trackingNumber: '7230005555555', carrier: '7-11 交貨便', createdAt: '2026-03-01', shippedAt: '2026-03-03', deliveredAt: '2026-03-05', customerName: '陳怡君', customerEmail: 'chenyj@gmail.com', shippingAddress: '高雄市前鎮區中華五路789號' },
];

// ---- Manufacturer Products (素體) ----
export const manufacturerProducts: ManufacturerProduct[] = [
  {
    id: 'mp1', name: '經典圓領 T-Shirt', nameEn: 'Classic Crew Neck T-Shirt',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop',
    images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop', 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&h=600&fit=crop'],
    manufacturerId: 'm1', manufacturerName: '優印製造', category: '服飾',
    price: 280, moq: 1, sampleFee: 500, sampleDays: 5, productionDays: '7-14 天',
    sizes: ['S', 'M', 'L', 'XL', '2XL'], colors: ['#ffffff', '#000000', '#1a2744', '#c4a35a', '#e8e0d0'], colorNames: ['白色', '黑色', '深藍', '金色', '米色'],
    material: '100% 有機棉 180g', weight: '180g', printMethod: 'DTG 直噴',
    printZones: [
      { id: 'pz1', name: '正面', width: 280, height: 350, x: 25, y: 15, widthPct: 50, heightPct: 55, imageIndex: 0 },
      { id: 'pz2', name: '背面', width: 280, height: 350, x: 25, y: 15, widthPct: 50, heightPct: 55, imageIndex: 1 },
      { id: 'pz3', name: '左胸', width: 100, height: 100, x: 55, y: 18, widthPct: 18, heightPct: 16, imageIndex: 0 },
    ],
    specs: [{ label: '材質', value: '100% 有機棉 180g' }, { label: '印刷方式', value: 'DTG 直噴' }, { label: '印刷解析度', value: '1200 DPI' }, { label: '耐洗次數', value: '50+ 次不褪色' }, { label: '交期', value: '7-14 個工作天' }],
    description: '高品質有機棉 T-Shirt 素體，適合 DTG 直噴印刷，舒適透氣。', isActive: true,
  },
  {
    id: 'mp2', name: '陶瓷馬克杯 350ml', nameEn: 'Ceramic Mug 350ml',
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&h=600&fit=crop',
    manufacturerId: 'm2', manufacturerName: '精品陶瓷', category: '居家生活',
    price: 150, moq: 1, sampleFee: 350, sampleDays: 7, productionDays: '10-14 天',
    sizes: ['350ml'], colors: ['#ffffff', '#000000', '#f5f0e8'], colorNames: ['白色', '黑色', '奶油白'],
    material: '高溫燒製白瓷', weight: '320g', printMethod: '全彩熱轉印',
    printZones: [
      { id: 'pz4', name: '杯身正面', width: 200, height: 80, x: 10, y: 25, widthPct: 80, heightPct: 50 },
    ],
    specs: [{ label: '材質', value: '高溫燒製白瓷' }, { label: '容量', value: '350ml' }, { label: '印刷方式', value: '全彩熱轉印' }, { label: '耐溫', value: '可微波、可洗碗機' }, { label: '交期', value: '10-14 個工作天' }],
    description: '高品質陶瓷馬克杯素體，支援全彩熱轉印，可微波可洗碗機。', isActive: true,
  },
  {
    id: 'mp3', name: '壓克力鑰匙圈', nameEn: 'Acrylic Keychain',
    image: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=600&h=600&fit=crop',
    manufacturerId: 'm3', manufacturerName: '創意壓克力', category: '配件',
    price: 45, moq: 10, sampleFee: 200, sampleDays: 3, productionDays: '5-7 天',
    sizes: ['5×5cm', '6×6cm', '7×7cm'], colors: ['transparent'], colorNames: ['透明'],
    material: '3mm 透明壓克力', weight: '15g', printMethod: 'UV 直噴',
    printZones: [
      { id: 'pz5', name: '正面', width: 50, height: 50, x: 10, y: 10, widthPct: 80, heightPct: 80 },
      { id: 'pz6', name: '背面', width: 50, height: 50, x: 10, y: 10, widthPct: 80, heightPct: 80 },
    ],
    specs: [{ label: '材質', value: '3mm 透明壓克力' }, { label: '印刷方式', value: 'UV 直噴' }, { label: '配件', value: '含金屬鑰匙環' }, { label: '交期', value: '5-7 個工作天' }],
    description: '透明壓克力鑰匙圈素體，UV 直噴高品質印刷，含金屬鑰匙環。', isActive: true,
  },
  {
    id: 'mp4', name: '帆布托特包', nameEn: 'Canvas Tote Bag',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&h=600&fit=crop',
    manufacturerId: 'm1', manufacturerName: '優印製造', category: '配件',
    price: 180, moq: 1, sampleFee: 400, sampleDays: 5, productionDays: '7-10 天',
    sizes: ['38×42cm'], colors: ['#f5f0e8', '#000000', '#1a2744'], colorNames: ['米白', '黑色', '深藍'],
    material: '12oz 純棉帆布', weight: '280g', printMethod: 'DTG 直噴',
    printZones: [
      { id: 'pz7', name: '正面', width: 280, height: 300, x: 10, y: 10, widthPct: 80, heightPct: 75 },
      { id: 'pz8', name: '背面', width: 280, height: 300, x: 10, y: 10, widthPct: 80, heightPct: 75 },
    ],
    specs: [{ label: '材質', value: '12oz 純棉帆布' }, { label: '尺寸', value: '38×42cm' }, { label: '提把長度', value: '65cm' }, { label: '印刷方式', value: 'DTG 直噴' }, { label: '交期', value: '7-10 個工作天' }],
    description: '高品質純棉帆布托特包素體，適合 DTG 直噴印刷。', isActive: true,
  },
  {
    id: 'mp5', name: '手機殼 (iPhone/Samsung)', nameEn: 'Phone Case',
    image: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=600&h=600&fit=crop',
    manufacturerId: 'm3', manufacturerName: '創意壓克力', category: '3C周邊',
    price: 120, moq: 1, sampleFee: 300, sampleDays: 3, productionDays: '3-5 天',
    sizes: ['iPhone 16/15/14/13', 'Samsung S25/S24/S23'], colors: ['transparent', '#000000', '#ffffff'], colorNames: ['透明', '黑色', '白色'],
    material: 'TPU 軟殼 + PC 硬背板', weight: '35g', printMethod: 'UV 直噴',
    printZones: [
      { id: 'pz9', name: '背面', width: 65, height: 140, x: 5, y: 5, widthPct: 90, heightPct: 90 },
    ],
    specs: [{ label: '材質', value: 'TPU 軟殼 + PC 硬背板' }, { label: '印刷方式', value: 'UV 直噴' }, { label: '適用型號', value: 'iPhone 16/15/14/13, Samsung S25/S24/S23' }, { label: '交期', value: '3-5 個工作天' }],
    description: '手機殼素體，TPU 軟邊 + PC 硬背板，UV 直噴高品質印刷。', isActive: true,
  },
  {
    id: 'mp6', name: '1000片拼圖', nameEn: '1000 Piece Puzzle',
    image: 'https://images.unsplash.com/photo-1606503153255-59d8b8b82176?w=600&h=600&fit=crop',
    manufacturerId: 'm2', manufacturerName: '精品陶瓷', category: '居家生活',
    price: 220, moq: 5, sampleFee: 600, sampleDays: 10, productionDays: '14-21 天',
    sizes: ['50×70cm'], colors: ['#ffffff'], colorNames: ['白色'],
    material: '2mm 灰板紙 + 亮面覆膜', weight: '650g', printMethod: '膠版印刷',
    printZones: [
      { id: 'pz10', name: '拼圖正面', width: 500, height: 700, x: 0, y: 0, widthPct: 100, heightPct: 100 },
    ],
    specs: [{ label: '材質', value: '2mm 灰板紙 + 亮面覆膜' }, { label: '完成尺寸', value: '50×70cm' }, { label: '片數', value: '1000 片' }, { label: '包裝', value: '彩盒包裝' }, { label: '交期', value: '14-21 個工作天' }],
    description: '1000 片拼圖素體，高品質灰板紙材質，亮面覆膜，含彩盒包裝。', isActive: true,
  },
];

// ---- Sample Orders (打樣訂單) ----
export const sampleOrders: SampleOrder[] = [
  { id: 'SAM-001', productName: '虎蹤貓跡 T-Shirt 打樣', artworkTitle: '虎蹤貓跡 — 請記住：高貴的臉龐', artistName: '羅敏育', artistId: 'a-luo', manufacturerProductId: 'mp1', manufacturerName: '優印製造', sampleFee: 500, status: 'producing', createdAt: '2026-03-12', image: CDN.luoArt1 },
  { id: 'SAM-002', productName: '虎蹤貓跡 馬克杯 打樣', artworkTitle: '虎蹤貓跡 — 夜間聲學工程師', artistName: '羅敏育', artistId: 'a-luo', manufacturerProductId: 'mp2', manufacturerName: '精品陶瓷', sampleFee: 350, status: 'completed', createdAt: '2026-03-05', trackingNumber: 'SF9876543210', image: CDN.luoArt2 },
];

// ---- Manufacturers ----
export const manufacturers: Manufacturer[] = [
  { id: 'm1', name: '優印製造', logo: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=200&h=200&fit=crop', productTypes: ['T-Shirt', '帆布袋', '帽子'], description: '專業 DTG 直噴與熱轉印製造商，支援小量訂製。' },
  { id: 'm2', name: '精品陶瓷', logo: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=200&h=200&fit=crop', productTypes: ['馬克杯', '盤子', '花瓶', '拼圖'], description: '高溫燒製陶瓷製品，支援全彩轉印。' },
  { id: 'm3', name: '創意壓克力', logo: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=200&h=200&fit=crop', productTypes: ['鑰匙圈', '立牌', '手機殼'], description: '壓克力與樹脂製品專家，UV 印刷高品質。' },
];

// ---- Categories ----
export const merchCategories = [
  { id: 'all', label: '全部商品', labelEn: 'All' },
  { id: '居家生活', label: '居家生活', labelEn: 'Home' },
  { id: '配件包款', label: '配件包款', labelEn: 'Accessories' },
  { id: '3C周邊', label: '3C周邊', labelEn: '3C' },
  { id: '文具用品', label: '文具用品', labelEn: 'Stationery' },
  { id: '服飾', label: '服飾', labelEn: 'Apparel' },
];

export const supplyCategories = [
  { id: 'all', label: '全部', labelEn: 'All' },
  { id: '顏料', label: '顏料', labelEn: 'Paint' },
  { id: '畫紙', label: '畫紙/畫布', labelEn: 'Paper' },
  { id: '素描本', label: '素描本', labelEn: 'Sketchbook' },
  { id: '墨液', label: '墨液/墨水', labelEn: 'Ink' },
  { id: '色鉛筆', label: '色鉛筆/畫筆', labelEn: 'Pencils' },
];

export const priceRanges = [
  { id: 'all', label: 'All', min: 0, max: Infinity },
  { id: 'under500', label: 'NT$ 500 以下', min: 0, max: 500 },
  { id: '500to1000', label: 'NT$ 500 - 1,000', min: 500, max: 1000 },
  { id: 'over1000', label: 'NT$ 1,000 以上', min: 1000, max: Infinity },
];
