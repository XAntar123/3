// ─── Auth Types ───────────────────────────────────────────────────────────────
export type Portal = 'admin' | 'market' | 'restaurant'

export type UserRole =
  | 'super_admin' | 'support' | 'finance'
  | 'market_owner' | 'market_manager' | 'cashier'
  | 'rest_owner' | 'waiter' | 'chef' | 'driver'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  portal: Portal
  avatar?: string
  company?: string
}

export interface AuthState {
  user: User | null
  token: string | null
  expiresAt: number | null
}

// ─── Company / Subscription ────────────────────────────────────────────────────
export type SubPlan = 'starter' | 'pro' | 'enterprise'
export type SubStatus = 'active' | 'trial' | 'expired' | 'suspended'
export type CompanyType = 'market' | 'restaurant' | 'both'

export interface Company {
  id: string
  name: string
  type: CompanyType
  plan: SubPlan
  status: SubStatus
  users: number
  revenue: number
  joinedAt: string
  expiresAt: string
  country: string
  phone: string
}

// ─── Products ─────────────────────────────────────────────────────────────────
export type ProductCategory =
  | 'beverages' | 'dairy' | 'bakery' | 'meat' | 'vegetables'
  | 'fruits' | 'snacks' | 'cleaning' | 'personal_care' | 'frozen'

export interface Product {
  id: string
  barcode: string
  name: string
  nameAr: string
  category: ProductCategory
  price: number
  cost: number
  stock: number
  unit: string
  image?: string
  expiryDate?: string
  supplier?: string
}

// ─── Cart / POS ────────────────────────────────────────────────────────────────
export interface CartItem {
  product: Product
  qty: number
  discount: number
}

export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'credit'

export interface Invoice {
  id: string
  items: CartItem[]
  subtotal: number
  discount: number
  tax: number
  total: number
  paymentMethod: PaymentMethod
  cashier: string
  customer?: Customer
  coupon?: string
  createdAt: string
}

// ─── Customer ─────────────────────────────────────────────────────────────────
export interface Customer {
  id: string
  name: string
  phone: string
  email?: string
  points: number
  discount: number
  totalPurchases: number
  joinedAt: string
}

// ─── Restaurant ───────────────────────────────────────────────────────────────
export type OrderStatus = 'new' | 'preparing' | 'ready' | 'delivered' | 'cancelled'
export type TableStatus = 'available' | 'occupied' | 'reserved' | 'cleaning'

export interface MenuItem {
  id: string
  name: string
  nameAr: string
  category: string
  price: number
  image?: string
  available: boolean
  preparationTime: number
}

export interface OrderItem {
  menuItem: MenuItem
  qty: number
  notes?: string
}

export interface Order {
  id: string
  tableId?: string
  waiter?: string
  items: OrderItem[]
  status: OrderStatus
  total: number
  notes?: string
  createdAt: string
  updatedAt: string
  isDelivery?: boolean
  customerName?: string
  address?: string
}

export interface Table {
  id: string
  number: number
  capacity: number
  status: TableStatus
  currentOrderId?: string
  section: string
}

// ─── KDS ──────────────────────────────────────────────────────────────────────
export interface KDSOrder extends Order {
  elapsed: number
  isLate: boolean
}

// ─── Notifications ────────────────────────────────────────────────────────────
export type NotifType = 'info' | 'success' | 'warning' | 'error'

export interface Notification {
  id: string
  type: NotifType
  title: string
  message: string
  read: boolean
  createdAt: string
}

// ─── Reports / Analytics ──────────────────────────────────────────────────────
export interface SalesData {
  label: string
  value: number
}

export interface PaymentBreakdown {
  cash: number
  card: number
  transfer: number
  credit: number
}

// ─── Supplier ─────────────────────────────────────────────────────────────────
export interface Supplier {
  id: string
  name: string
  phone: string
  email?: string
  category: string
  balance: number
  lastOrder: string
}

// ─── Employee ─────────────────────────────────────────────────────────────────
export type EmployeeStatus = 'active' | 'on_leave' | 'terminated'

export interface Employee {
  id: string
  name: string
  role: string
  department: string
  salary: number
  status: EmployeeStatus
  joinedAt: string
  phone: string
}

// ─── Reservation ──────────────────────────────────────────────────────────────
export interface Reservation {
  id: string
  customerName: string
  phone: string
  date: string
  time: string
  guests: number
  tableId?: string
  status: 'confirmed' | 'pending' | 'cancelled'
  notes?: string
}

// ─── Public Pages ─────────────────────────────────────────────────────────────
export type PublicPageTheme = 'modern' | 'classic' | 'minimal' | 'bold'

export interface PublicPageOffer {
  id: string
  title: string
  titleAr: string
  description: string
  descriptionAr: string
  discountPercent: number
  validFrom: string
  validUntil: string
  image?: string
  productIds: string[]
  isActive: boolean
}

export interface PublicPageProduct {
  id: string
  name: string
  nameAr: string
  description: string
  descriptionAr: string
  price: number
  originalPrice?: number
  image?: string
  category: string
  isAvailable: boolean
  isFeatured: boolean
}

export interface PublicPageSettings {
  primaryColor: string
  secondaryColor: string
  backgroundColor: string
  theme: PublicPageTheme
  showLogo: boolean
  showBanner: boolean
  bannerText: string
  bannerTextAr: string
  logoText: string
  logoEmoji: string
  footerText: string
  footerTextAr: string
  allowOrders: boolean
  allowGuestOrders: boolean
  whatsapp?: string
  instagram?: string
  location?: string
}

export interface PublicPageSection {
  id: string
  type: 'hero' | 'offers' | 'products' | 'about' | 'contact'
  isVisible: boolean
  order: number
}

export interface PublicPage {
  id: string
  companyId: string
  companyName: string
  companyType: CompanyType
  slug: string
  title: string
  titleAr: string
  description: string
  descriptionAr: string
  settings: PublicPageSettings
  sections: PublicPageSection[]
  offers: PublicPageOffer[]
  products: PublicPageProduct[]
  isPublished: boolean
  viewCount: number
  orderCount: number
  createdAt: string
  updatedAt: string
}

export interface PublicOrderItem {
  productId: string
  productName: string
  productNameAr: string
  price: number
  qty: number
}

export interface PublicOrder {
  id: string
  pageId: string
  companyId: string
  customerName: string
  customerPhone: string
  customerEmail?: string
  items: PublicOrderItem[]
  total: number
  status: 'pending' | 'confirmed' | 'preparing' | 'delivered' | 'cancelled'
  notes?: string
  createdAt: string
}
