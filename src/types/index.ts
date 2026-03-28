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
  permissions?: string[]   // resolved at login from employee record or role defaults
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
  slug?: string
}

// ─── Products ─────────────────────────────────────────────────────────────────
export type ProductCategory =
  | 'beverages' | 'dairy' | 'bakery' | 'meat' | 'vegetables'
  | 'fruits' | 'snacks' | 'cleaning' | 'personal_care' | 'frozen'
  | 'electronics'

export type WeightUnit = 'kg' | 'g' | 'lb'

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
  // Weight-sold products
  soldByWeight?: boolean
  weightUnit?: WeightUnit
  pricePerKg?: number          // price per kg (used when soldByWeight=true)
  scalePlu?: string            // PLU code encoded in scale barcode (5 digits)
  // Electronics / IMEI tracking
  isElectronic?: boolean
  requiresImei?: boolean
  // Currency & Tax overrides
  currencyId?: string          // which currency this product is priced in ('' = base)
  taxIds?: string[]            // specific tax IDs applied; empty = use company defaults
}

// ─── Cart / POS ────────────────────────────────────────────────────────────────
export interface CartItem {
  product: Product
  qty: number
  discount: number
  weightKg?: number    // set when product.soldByWeight = true
  imei?: string        // set when product.requiresImei = true
}

// ─── Scale Settings ────────────────────────────────────────────────────────────
export type ScaleBrand =
  | 'standard' | 'dibal' | 'digi' | 'mettler' | 'bizerba' | 'cas' | 'ishida' | 'custom'

export interface ScalePreset {
  brand: ScaleBrand
  label: string
  prefix: string      // barcode prefix (e.g. '2')
  pluStart: number    // index where PLU starts
  pluLength: number   // digits reserved for PLU
  weightStart: number // index where weight starts
  weightLength: number
  weightDivisor: number  // e.g. 1000 → raw=01250 means 1.250 kg
}

export interface ScaleSettings {
  brand: ScaleBrand
  // overrides for 'custom' brand
  prefix: string
  pluStart: number
  pluLength: number
  weightStart: number
  weightLength: number
  weightDivisor: number
  enabled: boolean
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
export type SalaryType = 'monthly' | 'daily' | 'hourly'
export type DocType = 'national_id' | 'passport' | 'residence' | 'contract' | 'certificate' | 'other'

export interface EmployeeDocument {
  id: string
  name: string
  type: DocType
  uploadedAt: string
}

export interface Employee {
  id: string
  companyId: string
  userId?: string          // linked to auth user id (MOCK_USERS)
  name: string
  phone: string
  email: string
  address: string
  jobTitle: string
  department: string
  role: UserRole
  salary: number
  salaryType: SalaryType
  startDate: string
  status: EmployeeStatus
  permissions: string[]    // empty = use role defaults
  documents: EmployeeDocument[]
  notes?: string
  createdAt: string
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

// ─── Public Pages / Online Store ─────────────────────────────────────────────
export interface StorePageConfig {
  id: string
  slug: string
  companyId: string | null  // null = admin personal page
  type: 'market' | 'restaurant' | 'custom'
  title: string
  subtitle: string
  logoEmoji: string
  primaryColor: string
  bannerText: string
  aboutText: string
  sections: { hero: boolean; products: boolean; deals: boolean; reservation: boolean; contact: boolean }
  published: boolean
  createdAt: string
}

export type OnlineOrderStatus = 'new' | 'confirmed' | 'preparing' | 'delivered' | 'cancelled'

export interface OnlineOrder {
  id: string
  companyId: string
  slug: string
  type: 'delivery' | 'pickup'
  customerName: string
  phone: string
  address: string
  items: { name: string; nameAr: string; price: number; qty: number }[]
  total: number
  notes: string
  status: OnlineOrderStatus
  createdAt: string
}

export type OnlineReservationStatus = 'pending' | 'confirmed' | 'cancelled'

export interface OnlineReservation {
  id: string
  companyId: string
  slug: string
  customerName: string
  phone: string
  date: string
  time: string
  guests: number
  notes: string
  status: OnlineReservationStatus
  createdAt: string
}

// ─── Messaging System ────────────────────────────────────────────────────────
export type MessageType = 'announcement' | 'alert' | 'update' | 'inquiry'
export type MessagePriority = 'normal' | 'urgent'

export interface SystemMessage {
  id: string
  fromId: 'admin' | string        // 'admin' or companyId
  fromName: string
  toId: 'all' | string            // 'all' = broadcast, or companyId or 'admin'
  subject: string
  body: string
  type: MessageType
  priority: MessagePriority
  read: boolean
  readAt?: string
  createdAt: string
}

// ─── Currency ─────────────────────────────────────────────────────────────────
export interface Currency {
  id: string
  code: string        // ISO code: SAR, USD, EUR
  nameAr: string
  nameEn: string
  symbol: string
  rateToBase: number  // units of base currency per 1 of this currency (e.g. 3.75 for USD→SAR)
  isBase: boolean
}

// ─── Tax Configuration ─────────────────────────────────────────────────────────
export interface TaxConfig {
  id: string
  companyId: string
  nameAr: string
  nameEn: string
  rate: number        // percentage e.g. 15
  enabled: boolean
  appliedTo: 'all' | 'specific'  // 'all' items or only items with matching taxIds
}

// ─── Branch ────────────────────────────────────────────────────────────────────
export interface Branch {
  id: string
  companyId: string
  nameAr: string
  nameEn: string
  phone: string
  addressAr: string
  addressEn: string
  logo?: string       // base64 data URL or empty
  isMain: boolean
  createdAt: string
}

// ─── Company Settings ──────────────────────────────────────────────────────────
export type DateFormat = 'dd/mm/yyyy' | 'mm/dd/yyyy' | 'yyyy-mm-dd'

export interface CompanySettings {
  companyId: string
  // Profile
  logoUrl: string
  nameAr: string
  nameEn: string
  phone: string
  email: string
  website: string
  addressAr: string
  addressEn: string
  // Regional
  timezone: string
  dateFormat: DateFormat
  // Currencies
  baseCurrencyId: string
  currencies: Currency[]
  // Taxes
  taxes: TaxConfig[]
  // Branches
  branches: Branch[]
}

// ─── Commission System ────────────────────────────────────────────────────────
export interface CommissionRecord {
  id: string
  companyId: string
  employeeId: string
  employeeName: string
  role: 'cashier' | 'waiter'
  invoiceId: string
  saleAmount: number
  rate: number
  commissionAmount: number
  createdAt: string
  paid: boolean
}

export interface CommissionPayment {
  id: string
  companyId: string
  employeeId: string
  employeeName: string
  amount: number
  method: 'cash' | 'transfer'
  recordIds: string[]
  note: string
  createdAt: string
}
