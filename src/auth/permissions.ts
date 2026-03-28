import type { UserRole } from '@/types'

// ─── Permission Keys ──────────────────────────────────────────────────────────
export const MARKET_PERMISSIONS = [
  { key: 'market.pos',           labelAr: 'نقطة البيع',           labelEn: 'POS',             group: 'sales' },
  { key: 'market.inventory',     labelAr: 'المخزون',              labelEn: 'Inventory',        group: 'stock' },
  { key: 'market.products',      labelAr: 'المنتجات',             labelEn: 'Products',         group: 'stock' },
  { key: 'market.expiry',        labelAr: 'تواريخ الانتهاء',      labelEn: 'Expiry Dates',     group: 'stock' },
  { key: 'market.customers',     labelAr: 'العملاء',              labelEn: 'Customers',        group: 'sales' },
  { key: 'market.suppliers',     labelAr: 'الموردون',             labelEn: 'Suppliers',        group: 'stock' },
  { key: 'market.accounting',    labelAr: 'المحاسبة',             labelEn: 'Accounting',       group: 'finance' },
  { key: 'market.commissions',   labelAr: 'العمولات',             labelEn: 'Commissions',      group: 'finance' },
  { key: 'market.online_orders', labelAr: 'الطلبات الإلكترونية', labelEn: 'Online Orders',    group: 'sales' },
  { key: 'market.messages',      labelAr: 'الرسائل',              labelEn: 'Messages',         group: 'admin' },
  { key: 'market.reports',       labelAr: 'التقارير',             labelEn: 'Reports',          group: 'admin' },
  { key: 'market.hr',            labelAr: 'الموارد البشرية',      labelEn: 'HR',               group: 'admin' },
  { key: 'market.settings',      labelAr: 'الإعدادات',            labelEn: 'Settings',         group: 'admin' },
] as const

export const REST_PERMISSIONS = [
  { key: 'rest.kds',           labelAr: 'شاشة المطبخ',          labelEn: 'Kitchen (KDS)',    group: 'ops' },
  { key: 'rest.waiter',        labelAr: 'النادل',               labelEn: 'Waiter',           group: 'ops' },
  { key: 'rest.tables',        labelAr: 'الطاولات',             labelEn: 'Tables',           group: 'ops' },
  { key: 'rest.delivery',      labelAr: 'التوصيل',              labelEn: 'Delivery',         group: 'ops' },
  { key: 'rest.menu',          labelAr: 'القائمة',              labelEn: 'Menu',             group: 'admin' },
  { key: 'rest.reservations',  labelAr: 'الحجوزات',             labelEn: 'Reservations',     group: 'ops' },
  { key: 'rest.commissions',   labelAr: 'العمولات',             labelEn: 'Commissions',      group: 'finance' },
  { key: 'rest.online_orders', labelAr: 'الطلبات الإلكترونية', labelEn: 'Online Orders',    group: 'ops' },
  { key: 'rest.messages',      labelAr: 'الرسائل',              labelEn: 'Messages',         group: 'admin' },
  { key: 'rest.reports',       labelAr: 'التقارير',             labelEn: 'Reports',          group: 'admin' },
  { key: 'rest.hr',            labelAr: 'الموارد البشرية',      labelEn: 'HR',               group: 'admin' },
] as const

export type PermissionKey =
  | typeof MARKET_PERMISSIONS[number]['key']
  | typeof REST_PERMISSIONS[number]['key']
  | 'admin.*'

// ─── Default permissions per role ─────────────────────────────────────────────
const ALL_MARKET = MARKET_PERMISSIONS.map(p => p.key)
const ALL_REST   = REST_PERMISSIONS.map(p => p.key)

export const ROLE_DEFAULT_PERMISSIONS: Record<UserRole, string[]> = {
  super_admin:     ['admin.*'],
  support:         ['admin.*'],
  finance:         ['admin.*'],
  market_owner:    [...ALL_MARKET],
  market_manager:  ALL_MARKET.filter(p => !['market.hr', 'market.settings'].includes(p)),
  cashier:         ['market.pos', 'market.customers'],
  rest_owner:      [...ALL_REST],
  waiter:          ['rest.waiter', 'rest.tables', 'rest.reservations'],
  chef:            ['rest.kds'],
  driver:          ['rest.delivery'],
}

/** Resolve effective permissions: custom array (if non-empty) OR role defaults */
export function resolvePermissions(role: UserRole, customPerms: string[]): string[] {
  if (customPerms.length > 0) return customPerms
  return ROLE_DEFAULT_PERMISSIONS[role] ?? []
}

/** Check if a user has a given permission */
export function hasPermission(perms: string[], perm: string): boolean {
  return perms.includes('admin.*') || perms.includes(perm)
}

/** Load employee permissions from persisted store (for AuthContext login) */
export function loadEmployeePermsFromStorage(userId: string, role: UserRole): string[] {
  try {
    const raw = localStorage.getItem('nexaerp-store')
    if (raw) {
      const parsed = JSON.parse(raw)
      const employees: { userId?: string; permissions: string[] }[] =
        parsed?.state?.employees ?? []
      const emp = employees.find(e => e.userId === userId)
      if (emp && emp.permissions.length > 0) return emp.permissions
    }
  } catch { /* ignore */ }
  return ROLE_DEFAULT_PERMISSIONS[role] ?? []
}
