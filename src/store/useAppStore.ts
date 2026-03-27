import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  CartItem, Product, PaymentMethod, Customer,
  KDSOrder, Order, Notification, NotifType,
  PublicPage, PublicOrder, PublicPageOffer, PublicPageProduct, PublicPageSettings, PublicPageSection
} from '@/types'
import type { Lang } from '@/i18n'
import { MOCK_NOTIFICATIONS, MOCK_PUBLIC_PAGES, MOCK_PUBLIC_ORDERS } from '@/data/mockData'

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

// ─── Public Pages Slice ───────────────────────────────────────────────────────
interface PublicPageSlice {
  publicPages: PublicPage[]
  publicOrders: PublicOrder[]

  getPageBySlug: (slug: string) => PublicPage | undefined
  getPageByCompany: (companyId: string) => PublicPage | undefined
  upsertPublicPage: (page: PublicPage) => void
  togglePagePublished: (pageId: string) => void
  updatePageSettings: (pageId: string, settings: Partial<PublicPageSettings>) => void
  updatePageSections: (pageId: string, sections: PublicPageSection[]) => void
  addPageOffer: (pageId: string, offer: PublicPageOffer) => void
  updatePageOffer: (pageId: string, offer: PublicPageOffer) => void
  removePageOffer: (pageId: string, offerId: string) => void
  addPageProduct: (pageId: string, product: PublicPageProduct) => void
  updatePageProduct: (pageId: string, product: PublicPageProduct) => void
  removePageProduct: (pageId: string, productId: string) => void
  updatePageSlug: (pageId: string, slug: string) => void
  placePublicOrder: (order: Omit<PublicOrder, 'id' | 'createdAt'>) => void
  updatePublicOrderStatus: (orderId: string, status: PublicOrder['status']) => void
  getOrdersByPage: (pageId: string) => PublicOrder[]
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
type AppStore = CartSlice & KDSSlice & WaiterSlice & NotifSlice & ToastSlice & SalesSlice & UISlice & PublicPageSlice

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

      // ── Public Pages ──────────────────────────────────────────────────────
      publicPages: MOCK_PUBLIC_PAGES,
      publicOrders: MOCK_PUBLIC_ORDERS,

      getPageBySlug: (slug) => get().publicPages.find(p => p.slug === slug),
      getPageByCompany: (companyId) => get().publicPages.find(p => p.companyId === companyId),

      upsertPublicPage: (page) => {
        const pages = get().publicPages
        const exists = pages.find(p => p.id === page.id)
        if (exists) {
          set({ publicPages: pages.map(p => p.id === page.id ? { ...page, updatedAt: new Date().toISOString() } : p) })
        } else {
          set({ publicPages: [...pages, { ...page, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }] })
        }
      },

      togglePagePublished: (pageId) =>
        set({ publicPages: get().publicPages.map(p => p.id === pageId ? { ...p, isPublished: !p.isPublished, updatedAt: new Date().toISOString() } : p) }),

      updatePageSettings: (pageId, settings) =>
        set({ publicPages: get().publicPages.map(p => p.id === pageId ? { ...p, settings: { ...p.settings, ...settings }, updatedAt: new Date().toISOString() } : p) }),

      updatePageSections: (pageId, sections) =>
        set({ publicPages: get().publicPages.map(p => p.id === pageId ? { ...p, sections, updatedAt: new Date().toISOString() } : p) }),

      addPageOffer: (pageId, offer) =>
        set({ publicPages: get().publicPages.map(p => p.id === pageId ? { ...p, offers: [...p.offers, offer], updatedAt: new Date().toISOString() } : p) }),

      updatePageOffer: (pageId, offer) =>
        set({ publicPages: get().publicPages.map(p => p.id === pageId ? { ...p, offers: p.offers.map(o => o.id === offer.id ? offer : o), updatedAt: new Date().toISOString() } : p) }),

      removePageOffer: (pageId, offerId) =>
        set({ publicPages: get().publicPages.map(p => p.id === pageId ? { ...p, offers: p.offers.filter(o => o.id !== offerId), updatedAt: new Date().toISOString() } : p) }),

      addPageProduct: (pageId, product) =>
        set({ publicPages: get().publicPages.map(p => p.id === pageId ? { ...p, products: [...p.products, product], updatedAt: new Date().toISOString() } : p) }),

      updatePageProduct: (pageId, product) =>
        set({ publicPages: get().publicPages.map(p => p.id === pageId ? { ...p, products: p.products.map(pr => pr.id === product.id ? product : pr), updatedAt: new Date().toISOString() } : p) }),

      removePageProduct: (pageId, productId) =>
        set({ publicPages: get().publicPages.map(p => p.id === pageId ? { ...p, products: p.products.filter(pr => pr.id !== productId), updatedAt: new Date().toISOString() } : p) }),

      updatePageSlug: (pageId, slug) =>
        set({ publicPages: get().publicPages.map(p => p.id === pageId ? { ...p, slug, updatedAt: new Date().toISOString() } : p) }),

      placePublicOrder: (order) => {
        const newOrder: PublicOrder = { ...order, id: `po${Date.now()}`, createdAt: new Date().toISOString() }
        set({ publicOrders: [newOrder, ...get().publicOrders] })
        set({ publicPages: get().publicPages.map(p => p.id === order.pageId ? { ...p, orderCount: p.orderCount + 1 } : p) })
      },

      updatePublicOrderStatus: (orderId, status) =>
        set({ publicOrders: get().publicOrders.map(o => o.id === orderId ? { ...o, status } : o) }),

      getOrdersByPage: (pageId) => get().publicOrders.filter(o => o.pageId === pageId),
    }),
    {
      name: 'nexaerp-store',
      partialize: (state) => ({ theme: state.theme, lang: state.lang }),
    }
  )
)
