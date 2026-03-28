import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  CartItem, Product, PaymentMethod, Customer,
  KDSOrder, Order, Notification, NotifType,
  CommissionRecord, CommissionPayment, SystemMessage, MessageType, MessagePriority,
  ScaleSettings, ScaleBrand, Employee,
  CompanySettings, Currency, TaxConfig, Branch,
} from '@/types'
import { MOCK_EMPLOYEES } from '@/data/mockData'
import type { Lang } from '@/i18n'
import { MOCK_NOTIFICATIONS } from '@/data/mockData'

// ─── Default Company Settings ─────────────────────────────────────────────────
const DEFAULT_COMPANY_SETTINGS: Record<string, CompanySettings> = {
  c1: {
    companyId: 'c1',
    logoUrl: '',
    nameAr: 'سوبرماركت النور',
    nameEn: 'Nour Market',
    phone: '0500000001',
    email: 'info@nourmarket.sa',
    website: 'www.nourmarket.sa',
    addressAr: 'شارع الملك فهد، الرياض، المملكة العربية السعودية',
    addressEn: 'King Fahd Road, Riyadh, Saudi Arabia',
    timezone: 'Asia/Riyadh',
    dateFormat: 'dd/mm/yyyy',
    baseCurrencyId: 'c1_sar',
    currencies: [
      { id: 'c1_sar', code: 'SAR', nameAr: 'ريال سعودي',  nameEn: 'Saudi Riyal', symbol: 'ر.س', rateToBase: 1,    isBase: true  },
      { id: 'c1_usd', code: 'USD', nameAr: 'دولار أمريكي', nameEn: 'US Dollar',   symbol: '$',   rateToBase: 3.75, isBase: false },
    ],
    taxes: [
      { id: 'c1_vat', companyId: 'c1', nameAr: 'ضريبة القيمة المضافة', nameEn: 'VAT', rate: 15, enabled: true, appliedTo: 'all' },
    ],
    branches: [
      { id: 'c1_br_main', companyId: 'c1', nameAr: 'الفرع الرئيسي', nameEn: 'Main Branch', phone: '0500000001', addressAr: 'شارع الملك فهد، الرياض', addressEn: 'King Fahd Road, Riyadh', logo: '', isMain: true, createdAt: '2024-01-01' },
    ],
  },
  c2: {
    companyId: 'c2',
    logoUrl: '',
    nameAr: 'مطعم البرج',
    nameEn: 'Al Burj Restaurant',
    phone: '0500000002',
    email: 'info@burjrest.sa',
    website: 'www.burjrest.sa',
    addressAr: 'شارع التحلية، جدة، المملكة العربية السعودية',
    addressEn: 'Tahlia Street, Jeddah, Saudi Arabia',
    timezone: 'Asia/Riyadh',
    dateFormat: 'dd/mm/yyyy',
    baseCurrencyId: 'c2_sar',
    currencies: [
      { id: 'c2_sar', code: 'SAR', nameAr: 'ريال سعودي', nameEn: 'Saudi Riyal', symbol: 'ر.س', rateToBase: 1, isBase: true },
    ],
    taxes: [
      { id: 'c2_vat', companyId: 'c2', nameAr: 'ضريبة القيمة المضافة', nameEn: 'VAT', rate: 15, enabled: true, appliedTo: 'all' },
    ],
    branches: [
      { id: 'c2_br_main', companyId: 'c2', nameAr: 'الفرع الرئيسي', nameEn: 'Main Branch', phone: '0500000002', addressAr: 'شارع التحلية، جدة', addressEn: 'Tahlia Street, Jeddah', logo: '', isMain: true, createdAt: '2024-01-01' },
    ],
  },
}

// ─── Cart Slice ───────────────────────────────────────────────────────────────
interface CartSlice {
  cartItems: CartItem[]
  couponCode: string
  couponDiscount: number
  selectedCustomer: Customer | null
  paymentMethod: PaymentMethod

  addToCart: (product: Product) => void
  addCartItemFull: (item: CartItem) => void   // for weight/IMEI items
  removeFromCart: (productId: string) => void
  removeCartItemByKey: (key: string) => void  // key = product.id + weightKg/imei
  updateQty: (productId: string, qty: number) => void
  clearCart: () => void
  applyCoupon: (code: string, discount: number) => void
  removeCoupon: () => void
  setCustomer: (customer: Customer | null) => void
  setPaymentMethod: (method: PaymentMethod) => void

  getSubtotal: () => number
  getDiscount: () => number
  getTax: () => number
  getTotal: () => number
}

// ─── KDS Slice ────────────────────────────────────────────────────────────────
interface KDSSlice {
  kdsOrders: KDSOrder[]
  kdsFilter: 'all' | 'new' | 'preparing' | 'ready'

  setKDSOrders: (orders: KDSOrder[]) => void
  addKDSOrder: (order: KDSOrder) => void
  updateKDSOrderStatus: (orderId: string, status: KDSOrder['status']) => void
  tickKDSTimers: () => void
  setKDSFilter: (f: KDSSlice['kdsFilter']) => void
}

// ─── Waiter Order Slice ───────────────────────────────────────────────────────
interface WaiterSlice {
  currentOrder: Partial<Order> | null
  setCurrentOrder: (order: Partial<Order> | null) => void
}

// ─── Notifications Slice ──────────────────────────────────────────────────────
interface NotifSlice {
  notifications: Notification[]
  unreadCount: number

  addNotification: (type: NotifType, title: string, message: string) => void
  markAllRead: () => void
  markRead: (id: string) => void
}

// ─── Toast Slice ──────────────────────────────────────────────────────────────
export interface Toast {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title?: string
  message: string
}

interface ToastSlice {
  toasts: Toast[]
  addToast: (type: Toast['type'], message: string, title?: string) => void
  removeToast: (id: string) => void
}

// ─── Sales / Analytics Slice ──────────────────────────────────────────────────
interface SalesSlice {
  todaySales: number
  dailyGoal: number
  heldTransactions: { id: string; items: CartItem[]; customer: Customer | null; note: string }[]

  addSale: (amount: number) => void
  resetDailySales: () => void
  setDailyGoal: (goal: number) => void
  holdTransaction: (note: string) => void
  recallTransaction: (id: string) => void
  removeHeld: (id: string) => void
}

// ─── Commission Slice ─────────────────────────────────────────────────────────
interface CommissionSlice {
  commissionSettings: Record<string, { enabled: boolean; rate: number }>
  commissionRecords: CommissionRecord[]
  commissionPayments: CommissionPayment[]

  setCommissionSettings: (companyId: string, s: { enabled: boolean; rate: number }) => void
  addCommissionRecord: (r: CommissionRecord) => void
  payCommissions: (payment: Omit<CommissionPayment, 'id' | 'createdAt'>) => void
}

// ─── Employee Slice ───────────────────────────────────────────────────────────
interface EmployeeSlice {
  employees: Employee[]
  addEmployee:    (e: Employee) => void
  updateEmployee: (id: string, patch: Partial<Employee>) => void
  deleteEmployee: (id: string) => void
}

// ─── Scale Settings Slice ─────────────────────────────────────────────────────
interface ScaleSlice {
  scaleSettings: Record<string, ScaleSettings>  // keyed by companyId
  setScaleSettings: (companyId: string, s: ScaleSettings) => void
}

// ─── Messaging Slice ──────────────────────────────────────────────────────────
interface MessagingSlice {
  systemMessages: SystemMessage[]
  sendMessage: (msg: Omit<SystemMessage, 'id' | 'createdAt' | 'read'>) => void
  markMessageRead: (id: string) => void
  deleteMessage: (id: string) => void
  getUnreadForRecipient: (recipientId: string) => number
}

// ─── UI Slice ─────────────────────────────────────────────────────────────────
interface UISlice {
  theme: 'dark' | 'light'
  lang: Lang
  sidebarOpen: boolean
  online: boolean

  toggleTheme: () => void
  setLang: (lang: Lang) => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setOnline: (online: boolean) => void
}

// ─── Company Settings Slice ───────────────────────────────────────────────────
interface CompanySettingsSlice {
  companySettings: Record<string, CompanySettings>
  updateCompanySettings: (companyId: string, patch: Partial<CompanySettings>) => void
  // Taxes
  addTax:    (companyId: string, tax: TaxConfig) => void
  updateTax: (companyId: string, taxId: string, patch: Partial<TaxConfig>) => void
  deleteTax: (companyId: string, taxId: string) => void
  // Currencies
  addCurrency:    (companyId: string, cur: Currency) => void
  updateCurrency: (companyId: string, curId: string, patch: Partial<Currency>) => void
  deleteCurrency: (companyId: string, curId: string) => void
  // Branches
  addBranch:    (companyId: string, branch: Branch) => void
  updateBranch: (companyId: string, branchId: string, patch: Partial<Branch>) => void
  deleteBranch: (companyId: string, branchId: string) => void
  // Tax calculation helpers (used by POS)
  getTaxBreakdown: (companyId: string) => { id: string; nameAr: string; nameEn: string; rate: number; amount: number }[]
}

// ─── Combined Store ───────────────────────────────────────────────────────────
type AppStore = CartSlice & KDSSlice & WaiterSlice & NotifSlice & ToastSlice & SalesSlice & CommissionSlice & EmployeeSlice & ScaleSlice & MessagingSlice & CompanySettingsSlice & UISlice

const TAX_RATE = 0.15

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // ── Cart ──────────────────────────────────────────────────────────────
      cartItems: [],
      couponCode: '',
      couponDiscount: 0,
      selectedCustomer: null,
      paymentMethod: 'cash',

      addToCart: (product) => {
        const items = get().cartItems
        // Weight/IMEI products are never merged — always new line
        if (product.soldByWeight || product.requiresImei) return
        const existing = items.find(i => i.product.id === product.id)
        if (existing) {
          set({ cartItems: items.map(i => i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i) })
        } else {
          set({ cartItems: [...items, { product, qty: 1, discount: 0 }] })
        }
      },

      addCartItemFull: (item) =>
        set({ cartItems: [...get().cartItems, item] }),

      removeFromCart: (productId) =>
        set({ cartItems: get().cartItems.filter(i => i.product.id !== productId) }),

      removeCartItemByKey: (key) =>
        set({ cartItems: get().cartItems.filter((_, idx) => String(idx) !== key) }),

      updateQty: (productId, qty) => {
        if (qty <= 0) { get().removeFromCart(productId); return }
        set({ cartItems: get().cartItems.map(i => i.product.id === productId ? { ...i, qty } : i) })
      },

      clearCart: () => set({ cartItems: [], couponCode: '', couponDiscount: 0, selectedCustomer: null }),

      applyCoupon: (code, discount) => set({ couponCode: code, couponDiscount: discount }),
      removeCoupon: () => set({ couponCode: '', couponDiscount: 0 }),
      setCustomer: (customer) => set({ selectedCustomer: customer }),
      setPaymentMethod: (method) => set({ paymentMethod: method }),

      getSubtotal: () => get().cartItems.reduce((sum, i) => {
        if (i.weightKg !== undefined && i.product.pricePerKg !== undefined)
          return sum + i.product.pricePerKg * i.weightKg
        return sum + i.product.price * i.qty
      }, 0),

      getDiscount: () => {
        const sub = get().getSubtotal()
        const coupon = get().couponDiscount
        const loyalty = get().selectedCustomer?.discount ?? 0
        const maxDiscount = Math.max(coupon, loyalty)
        return sub * (maxDiscount / 100)
      },

      getTax: () => {
        const sub  = get().getSubtotal()
        const disc = get().getDiscount()
        const taxable = sub - disc
        const settings = get().companySettings['c1']
        if (!settings) return taxable * TAX_RATE
        const activeTaxes = settings.taxes.filter(t => t.enabled)
        if (activeTaxes.length === 0) return 0
        return activeTaxes.reduce((s, t) => s + taxable * (t.rate / 100), 0)
      },

      getTotal: () => get().getSubtotal() - get().getDiscount() + get().getTax(),

      // ── KDS ───────────────────────────────────────────────────────────────
      kdsOrders: [],
      kdsFilter: 'all',

      setKDSOrders: (orders) => set({ kdsOrders: orders }),
      addKDSOrder: (order) => set({ kdsOrders: [order, ...get().kdsOrders] }),

      updateKDSOrderStatus: (orderId, status) =>
        set({
          kdsOrders: get().kdsOrders.map(o =>
            o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o
          )
        }),

      tickKDSTimers: () =>
        set({
          kdsOrders: get().kdsOrders.map(o => {
            const elapsed = Math.floor((Date.now() - new Date(o.createdAt).getTime()) / 1000)
            return { ...o, elapsed, isLate: elapsed > 15 * 60 }
          })
        }),

      setKDSFilter: (f) => set({ kdsFilter: f }),

      // ── Waiter ────────────────────────────────────────────────────────────
      currentOrder: null,
      setCurrentOrder: (order) => set({ currentOrder: order }),

      // ── Notifications ─────────────────────────────────────────────────────
      notifications: MOCK_NOTIFICATIONS,
      unreadCount: MOCK_NOTIFICATIONS.filter(n => !n.read).length,

      addNotification: (type, title, message) => {
        const notif: Notification = {
          id: `n${Date.now()}`,
          type,
          title,
          message,
          read: false,
          createdAt: new Date().toISOString(),
        }
        const updated = [notif, ...get().notifications]
        set({ notifications: updated, unreadCount: updated.filter(n => !n.read).length })
      },

      markAllRead: () => {
        set({ notifications: get().notifications.map(n => ({ ...n, read: true })), unreadCount: 0 })
      },

      markRead: (id) => {
        const updated = get().notifications.map(n => n.id === id ? { ...n, read: true } : n)
        set({ notifications: updated, unreadCount: updated.filter(n => !n.read).length })
      },

      // ── UI ────────────────────────────────────────────────────────────────
      theme: 'dark',
      lang: 'ar',
      sidebarOpen: true,
      online: true,

      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark'
        document.documentElement.setAttribute('data-theme', next)
        set({ theme: next })
      },

      setLang: (lang) => {
        document.documentElement.setAttribute('lang', lang)
        document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr')
        set({ lang })
      },

      toggleSidebar: () => set({ sidebarOpen: !get().sidebarOpen }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setOnline: (online) => set({ online }),

      // ── Toasts ────────────────────────────────────────────────────────────
      toasts: [],
      addToast: (type, message, title) => {
        const toast: Toast = { id: `t${Date.now()}`, type, message, title }
        set({ toasts: [...get().toasts, toast] })
      },
      removeToast: (id) => set({ toasts: get().toasts.filter(t => t.id !== id) }),

      // ── Sales ─────────────────────────────────────────────────────────────
      todaySales: 8420,
      dailyGoal: 15000,
      heldTransactions: [],

      addSale: (amount) => set({ todaySales: get().todaySales + amount }),
      resetDailySales: () => set({ todaySales: 0 }),
      setDailyGoal: (goal) => set({ dailyGoal: goal }),

      holdTransaction: (note) => {
        const { cartItems, selectedCustomer, clearCart } = get()
        if (!cartItems.length) return
        const held = {
          id: `held-${Date.now()}`,
          items: [...cartItems],
          customer: selectedCustomer,
          note,
        }
        set({ heldTransactions: [...get().heldTransactions, held] })
        clearCart()
      },

      recallTransaction: (id) => {
        const held = get().heldTransactions.find(h => h.id === id)
        if (!held) return
        set({
          cartItems: held.items,
          selectedCustomer: held.customer,
          heldTransactions: get().heldTransactions.filter(h => h.id !== id),
        })
      },

      removeHeld: (id) =>
        set({ heldTransactions: get().heldTransactions.filter(h => h.id !== id) }),

      // ── Commissions ───────────────────────────────────────────────────────
      commissionSettings: {
        'c1': { enabled: true,  rate: 2.5 },
        'c2': { enabled: true,  rate: 3.0 },
        'c3': { enabled: false, rate: 2.0 },
      },
      commissionRecords: [
        { id: 'cr1', companyId: 'c1', employeeId: 'u6', employeeName: 'علي الكاشير',   role: 'cashier', invoiceId: 'INV-1001', saleAmount: 248, rate: 2.5, commissionAmount: 6.20,  createdAt: new Date(Date.now() - 2*3600000).toISOString(), paid: false },
        { id: 'cr2', companyId: 'c1', employeeId: 'u6', employeeName: 'علي الكاشير',   role: 'cashier', invoiceId: 'INV-1002', saleAmount: 185, rate: 2.5, commissionAmount: 4.63,  createdAt: new Date(Date.now() - 4*3600000).toISOString(), paid: false },
        { id: 'cr3', companyId: 'c1', employeeId: 'u5', employeeName: 'فاطمة المديرة', role: 'cashier', invoiceId: 'INV-1003', saleAmount: 412, rate: 2.5, commissionAmount: 10.30, createdAt: new Date(Date.now() - 6*3600000).toISOString(), paid: true  },
        { id: 'cr4', companyId: 'c2', employeeId: 'u8', employeeName: 'ليلى النادلة',  role: 'waiter',  invoiceId: 'ord1',     saleAmount: 70,  rate: 3.0, commissionAmount: 2.10,  createdAt: new Date(Date.now() - 1*3600000).toISOString(), paid: false },
        { id: 'cr5', companyId: 'c2', employeeId: 'u8', employeeName: 'ليلى النادلة',  role: 'waiter',  invoiceId: 'ord2',     saleAmount: 119, rate: 3.0, commissionAmount: 3.57,  createdAt: new Date(Date.now() - 3*3600000).toISOString(), paid: false },
      ] as CommissionRecord[],
      commissionPayments: [
        { id: 'cp1', companyId: 'c1', employeeId: 'u5', employeeName: 'فاطمة المديرة', amount: 10.30, method: 'cash',     recordIds: ['cr3'], note: 'تسوية نهاية وردية', createdAt: new Date(Date.now() - 1*86400000).toISOString() },
      ] as CommissionPayment[],

      setCommissionSettings: (companyId, s) =>
        set({ commissionSettings: { ...get().commissionSettings, [companyId]: s } }),

      addCommissionRecord: (r) =>
        set({ commissionRecords: [r, ...get().commissionRecords] }),

      payCommissions: (payment) => {
        const full: CommissionPayment = { ...payment, id: `cp${Date.now()}`, createdAt: new Date().toISOString() }
        set({
          commissionPayments: [full, ...get().commissionPayments],
          commissionRecords: get().commissionRecords.map(r =>
            payment.recordIds.includes(r.id) ? { ...r, paid: true } : r
          ),
        })
      },

      // ── Employees ─────────────────────────────────────────────────────────
      employees: MOCK_EMPLOYEES,

      addEmployee: (e) =>
        set({ employees: [e, ...get().employees] }),

      updateEmployee: (id, patch) =>
        set({ employees: get().employees.map(e => e.id === id ? { ...e, ...patch } : e) }),

      deleteEmployee: (id) =>
        set({ employees: get().employees.filter(e => e.id !== id) }),

      // ── Scale Settings ────────────────────────────────────────────────────
      scaleSettings: {
        'c1': {
          brand: 'standard' as ScaleBrand,
          prefix: '2',
          pluStart: 1, pluLength: 5,
          weightStart: 7, weightLength: 5,
          weightDivisor: 1000,
          enabled: true,
        },
        'c2': {
          brand: 'standard' as ScaleBrand,
          prefix: '2',
          pluStart: 1, pluLength: 5,
          weightStart: 7, weightLength: 5,
          weightDivisor: 1000,
          enabled: false,
        },
      } as Record<string, ScaleSettings>,

      setScaleSettings: (companyId, s) =>
        set({ scaleSettings: { ...get().scaleSettings, [companyId]: s } }),

      // ── Messaging ─────────────────────────────────────────────────────────
      systemMessages: [
        { id: 'msg1', fromId: 'admin', fromName: 'مدير النظام', toId: 'all',  subject: 'تحديث النظام v4.1', body: 'يسعدنا الإعلان عن تحديث النظام الجديد الذي يتضمن تحسينات كبيرة في الأداء وإضافة ميزات جديدة. يُرجى مراجعة التوثيق.', type: 'update',       priority: 'normal', read: false, createdAt: new Date(Date.now() - 2*3600000).toISOString() },
        { id: 'msg2', fromId: 'admin', fromName: 'مدير النظام', toId: 'c1',   subject: 'تنبيه: اشتراككم ينتهي قريبًا', body: 'نودّ إعلامكم بأن اشتراك سوبر ماركت النور سينتهي خلال 7 أيام. يُرجى التجديد لتجنب الانقطاع.', type: 'alert',        priority: 'urgent', read: false, createdAt: new Date(Date.now() - 5*3600000).toISOString() },
        { id: 'msg3', fromId: 'admin', fromName: 'مدير النظام', toId: 'c2',   subject: 'عرض ترقية الخطة', body: 'لدينا عرض خاص لترقية خطتكم إلى Enterprise بخصم 30%. تواصلوا معنا للاستفادة.', type: 'announcement', priority: 'normal', read: true,  readAt: new Date(Date.now() - 1*3600000).toISOString(), createdAt: new Date(Date.now() - 8*3600000).toISOString() },
        { id: 'msg4', fromId: 'c1',   fromName: 'سوبر ماركت النور', toId: 'admin', subject: 'استفسار عن زيادة المستخدمين', body: 'نرغب في إضافة 3 مستخدمين إضافيين لفريق العمل. هل يمكن تعديل حدود المستخدمين في خطتنا الحالية؟', type: 'inquiry', priority: 'normal', read: false, createdAt: new Date(Date.now() - 3*3600000).toISOString() },
        { id: 'msg5', fromId: 'c2',   fromName: 'مطعم البرج',      toId: 'admin', subject: 'مشكلة في طباعة الفواتير', body: 'نواجه مشكلة في طباعة الفواتير منذ الأمس. الطابعة متصلة ولكن الطباعة لا تعمل. يُرجى المساعدة.', type: 'inquiry', priority: 'urgent', read: true,  readAt: new Date(Date.now() - 30*60000).toISOString(), createdAt: new Date(Date.now() - 6*3600000).toISOString() },
      ] as SystemMessage[],

      sendMessage: (msg) => {
        const full: SystemMessage = { ...msg, id: `msg${Date.now()}`, read: false, createdAt: new Date().toISOString() }
        set({ systemMessages: [full, ...get().systemMessages] })
      },

      markMessageRead: (id) =>
        set({ systemMessages: get().systemMessages.map(m => m.id === id ? { ...m, read: true, readAt: new Date().toISOString() } : m) }),

      deleteMessage: (id) =>
        set({ systemMessages: get().systemMessages.filter(m => m.id !== id) }),

      getUnreadForRecipient: (recipientId) =>
        get().systemMessages.filter(m =>
          !m.read && (m.toId === recipientId || m.toId === 'all') && m.fromId !== recipientId
        ).length,

      // ── Company Settings ──────────────────────────────────────────────────
      companySettings: DEFAULT_COMPANY_SETTINGS,

      updateCompanySettings: (companyId, patch) =>
        set({ companySettings: { ...get().companySettings, [companyId]: { ...get().companySettings[companyId], ...patch } } }),

      addTax: (companyId, tax) => {
        const s = get().companySettings[companyId]
        if (!s) return
        set({ companySettings: { ...get().companySettings, [companyId]: { ...s, taxes: [...s.taxes, tax] } } })
      },
      updateTax: (companyId, taxId, patch) => {
        const s = get().companySettings[companyId]
        if (!s) return
        set({ companySettings: { ...get().companySettings, [companyId]: { ...s, taxes: s.taxes.map(t => t.id === taxId ? { ...t, ...patch } : t) } } })
      },
      deleteTax: (companyId, taxId) => {
        const s = get().companySettings[companyId]
        if (!s) return
        set({ companySettings: { ...get().companySettings, [companyId]: { ...s, taxes: s.taxes.filter(t => t.id !== taxId) } } })
      },

      addCurrency: (companyId, cur) => {
        const s = get().companySettings[companyId]
        if (!s) return
        set({ companySettings: { ...get().companySettings, [companyId]: { ...s, currencies: [...s.currencies, cur] } } })
      },
      updateCurrency: (companyId, curId, patch) => {
        const s = get().companySettings[companyId]
        if (!s) return
        set({ companySettings: { ...get().companySettings, [companyId]: { ...s, currencies: s.currencies.map(c => c.id === curId ? { ...c, ...patch } : c) } } })
      },
      deleteCurrency: (companyId, curId) => {
        const s = get().companySettings[companyId]
        if (!s) return
        set({ companySettings: { ...get().companySettings, [companyId]: { ...s, currencies: s.currencies.filter(c => c.id !== curId) } } })
      },

      addBranch: (companyId, branch) => {
        const s = get().companySettings[companyId]
        if (!s) return
        set({ companySettings: { ...get().companySettings, [companyId]: { ...s, branches: [...s.branches, branch] } } })
      },
      updateBranch: (companyId, branchId, patch) => {
        const s = get().companySettings[companyId]
        if (!s) return
        set({ companySettings: { ...get().companySettings, [companyId]: { ...s, branches: s.branches.map(b => b.id === branchId ? { ...b, ...patch } : b) } } })
      },
      deleteBranch: (companyId, branchId) => {
        const s = get().companySettings[companyId]
        if (!s) return
        set({ companySettings: { ...get().companySettings, [companyId]: { ...s, branches: s.branches.filter(b => b.id !== branchId) } } })
      },

      getTaxBreakdown: (companyId) => {
        const settings = get().companySettings[companyId]
        const sub  = get().getSubtotal()
        const disc = get().getDiscount()
        const taxable = sub - disc
        if (!settings) return [{ id: 'vat', nameAr: 'ضريبة القيمة المضافة', nameEn: 'VAT', rate: 15, amount: taxable * 0.15 }]
        return settings.taxes
          .filter(t => t.enabled)
          .map(t => ({ id: t.id, nameAr: t.nameAr, nameEn: t.nameEn, rate: t.rate, amount: parseFloat((taxable * (t.rate / 100)).toFixed(2)) }))
      },
    }),
    {
      name: 'nexaerp-store',
      partialize: (state) => ({ theme: state.theme, lang: state.lang }),
    }
  )
)
