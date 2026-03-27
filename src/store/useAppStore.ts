import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  CartItem, Product, PaymentMethod, Customer,
  KDSOrder, Order, Notification, NotifType
} from '@/types'
import type { Lang } from '@/i18n'
import { MOCK_NOTIFICATIONS } from '@/data/mockData'

// ─── Cart Slice ───────────────────────────────────────────────────────────────
interface CartSlice {
  cartItems: CartItem[]
  couponCode: string
  couponDiscount: number
  selectedCustomer: Customer | null
  paymentMethod: PaymentMethod

  addToCart: (product: Product) => void
  removeFromCart: (productId: string) => void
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

// ─── Combined Store ───────────────────────────────────────────────────────────
type AppStore = CartSlice & KDSSlice & WaiterSlice & NotifSlice & UISlice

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
        const existing = items.find(i => i.product.id === product.id)
        if (existing) {
          set({ cartItems: items.map(i => i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i) })
        } else {
          set({ cartItems: [...items, { product, qty: 1, discount: 0 }] })
        }
      },

      removeFromCart: (productId) =>
        set({ cartItems: get().cartItems.filter(i => i.product.id !== productId) }),

      updateQty: (productId, qty) => {
        if (qty <= 0) { get().removeFromCart(productId); return }
        set({ cartItems: get().cartItems.map(i => i.product.id === productId ? { ...i, qty } : i) })
      },

      clearCart: () => set({ cartItems: [], couponCode: '', couponDiscount: 0, selectedCustomer: null }),

      applyCoupon: (code, discount) => set({ couponCode: code, couponDiscount: discount }),
      removeCoupon: () => set({ couponCode: '', couponDiscount: 0 }),
      setCustomer: (customer) => set({ selectedCustomer: customer }),
      setPaymentMethod: (method) => set({ paymentMethod: method }),

      getSubtotal: () => get().cartItems.reduce((sum, i) => sum + i.product.price * i.qty, 0),

      getDiscount: () => {
        const sub = get().getSubtotal()
        const coupon = get().couponDiscount
        const loyalty = get().selectedCustomer?.discount ?? 0
        const maxDiscount = Math.max(coupon, loyalty)
        return sub * (maxDiscount / 100)
      },

      getTax: () => {
        const sub = get().getSubtotal()
        const disc = get().getDiscount()
        return (sub - disc) * TAX_RATE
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
    }),
    {
      name: 'nexaerp-store',
      partialize: (state) => ({ theme: state.theme, lang: state.lang }),
    }
  )
)
