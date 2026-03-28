import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { StorePageConfig, OnlineOrder, OnlineOrderStatus, OnlineReservation, OnlineReservationStatus } from '@/types'

// ─── Default page configs ─────────────────────────────────────────────────────
const DEFAULT_PAGES: StorePageConfig[] = [
  {
    id: 'pg1', slug: 'nour-market', companyId: 'c1', type: 'market',
    title: 'سوبر ماركت النور', subtitle: 'أجود المنتجات بأفضل الأسعار',
    logoEmoji: '🛒', primaryColor: '#3fb950', bannerText: 'عرض خاص! خصم 10% على الألبان اليوم 🎉',
    aboutText: 'سوبر ماركت النور — نخدمكم منذ 2010 بأفضل المنتجات الطازجة والأسعار التنافسية.',
    sections: { hero: true, products: true, deals: true, reservation: false, contact: true },
    published: true, createdAt: new Date().toISOString(),
  },
  {
    id: 'pg2', slug: 'burj-restaurant', companyId: 'c2', type: 'restaurant',
    title: 'مطعم البرج', subtitle: 'تجربة طعام لا تُنسى في قلب المدينة',
    logoEmoji: '🍽️', primaryColor: '#f78166', bannerText: 'احجز طاولتك الآن واستمتع بعرض العشاء الرومانسي ✨',
    aboutText: 'مطعم البرج يقدم أشهى المأكولات العربية والشرقية في أجواء فاخرة.',
    sections: { hero: true, products: true, deals: true, reservation: true, contact: true },
    published: true, createdAt: new Date().toISOString(),
  },
]

const DEFAULT_ORDERS: OnlineOrder[] = [
  { id: 'oo1', companyId: 'c1', slug: 'nour-market', type: 'delivery', customerName: 'أم سعد', phone: '0501111111', address: 'حي النزهة، شارع 5', items: [{ name: 'Milk 1L', nameAr: 'حليب كامل الدسم', price: 5.5, qty: 2 }, { name: 'Bread', nameAr: 'خبز توست', price: 3, qty: 1 }], total: 14, notes: '', status: 'new', createdAt: new Date(Date.now() - 20 * 60000).toISOString() },
  { id: 'oo2', companyId: 'c1', slug: 'nour-market', type: 'pickup', customerName: 'فهد الشمري', phone: '0509999999', address: '', items: [{ name: 'Pepsi 1.5L', nameAr: 'بيبسي', price: 4, qty: 3 }], total: 12, notes: 'استلام الساعة 6م', status: 'confirmed', createdAt: new Date(Date.now() - 60 * 60000).toISOString() },
]

const DEFAULT_RESERVATIONS: OnlineReservation[] = [
  { id: 'or1', companyId: 'c2', slug: 'burj-restaurant', customerName: 'عائلة الزهراني', phone: '0505050505', date: '2026-03-30', time: '19:30', guests: 6, notes: 'حجز عيد ميلاد', status: 'pending', createdAt: new Date(Date.now() - 30 * 60000).toISOString() },
]

// ─── Store interface ──────────────────────────────────────────────────────────
interface PublicStoreState {
  pageConfigs: StorePageConfig[]
  onlineOrders: OnlineOrder[]
  onlineReservations: OnlineReservation[]

  getConfigBySlug: (slug: string) => StorePageConfig | undefined
  upsertPageConfig: (config: StorePageConfig) => void
  deletePageConfig: (id: string) => void

  submitOnlineOrder: (order: Omit<OnlineOrder, 'id' | 'createdAt' | 'status'>) => void
  updateOnlineOrderStatus: (id: string, status: OnlineOrderStatus) => void

  submitOnlineReservation: (res: Omit<OnlineReservation, 'id' | 'createdAt' | 'status'>) => void
  updateReservationStatus: (id: string, status: OnlineReservationStatus) => void
}

export const usePublicStore = create<PublicStoreState>()(
  persist(
    (set, get) => ({
      pageConfigs: DEFAULT_PAGES,
      onlineOrders: DEFAULT_ORDERS,
      onlineReservations: DEFAULT_RESERVATIONS,

      getConfigBySlug: (slug) => get().pageConfigs.find(p => p.slug === slug),

      upsertPageConfig: (config) => {
        const exists = get().pageConfigs.find(p => p.id === config.id)
        if (exists) {
          set({ pageConfigs: get().pageConfigs.map(p => p.id === config.id ? config : p) })
        } else {
          set({ pageConfigs: [config, ...get().pageConfigs] })
        }
      },

      deletePageConfig: (id) =>
        set({ pageConfigs: get().pageConfigs.filter(p => p.id !== id) }),

      submitOnlineOrder: (order) => {
        const full: OnlineOrder = { ...order, id: `oo${Date.now()}`, status: 'new', createdAt: new Date().toISOString() }
        set({ onlineOrders: [full, ...get().onlineOrders] })
      },

      updateOnlineOrderStatus: (id, status) =>
        set({ onlineOrders: get().onlineOrders.map(o => o.id === id ? { ...o, status } : o) }),

      submitOnlineReservation: (res) => {
        const full: OnlineReservation = { ...res, id: `or${Date.now()}`, status: 'pending', createdAt: new Date().toISOString() }
        set({ onlineReservations: [full, ...get().onlineReservations] })
      },

      updateReservationStatus: (id, status) =>
        set({ onlineReservations: get().onlineReservations.map(r => r.id === id ? { ...r, status } : r) }),
    }),
    {
      name: 'nexaerp-public-store',
      partialize: (state) => ({
        pageConfigs: state.pageConfigs,
        onlineOrders: state.onlineOrders,
        onlineReservations: state.onlineReservations,
      }),
    }
  )
)
