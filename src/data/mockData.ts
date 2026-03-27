import type {
  User, Company, Product, Customer, Order, Table,
  MenuItem, Supplier, Employee, Reservation, Notification,
  SalesData, PaymentBreakdown, PublicPage, PublicOrder
} from '@/types'

// ─── Users ────────────────────────────────────────────────────────────────────
export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'أحمد الإداري', email: 'admin@nexaerp.com', role: 'super_admin', portal: 'admin', company: 'NexaERP' },
  { id: 'u2', name: 'سارة الدعم', email: 'support@nexaerp.com', role: 'support', portal: 'admin', company: 'NexaERP' },
  { id: 'u3', name: 'خالد المحاسب', email: 'finance@nexaerp.com', role: 'finance', portal: 'admin', company: 'NexaERP' },
  { id: 'u4', name: 'محمد مالك النور', email: 'owner@nour.com', role: 'market_owner', portal: 'market', company: 'سوبر ماركت النور' },
  { id: 'u5', name: 'فاطمة المديرة', email: 'manager@nour.com', role: 'market_manager', portal: 'market', company: 'سوبر ماركت النور' },
  { id: 'u6', name: 'علي الكاشير', email: 'cashier@nour.com', role: 'cashier', portal: 'market', company: 'سوبر ماركت النور' },
  { id: 'u7', name: 'عمر مالك البرج', email: 'owner@burj.com', role: 'rest_owner', portal: 'restaurant', company: 'مطعم البرج' },
  { id: 'u8', name: 'ليلى النادلة', email: 'waiter@burj.com', role: 'waiter', portal: 'restaurant', company: 'مطعم البرج' },
  { id: 'u9', name: 'حسن الطباخ', email: 'chef@burj.com', role: 'chef', portal: 'restaurant', company: 'مطعم البرج' },
  { id: 'u10', name: 'ياسر السائق', email: 'driver@burj.com', role: 'driver', portal: 'restaurant', company: 'مطعم البرج' },
]

// ─── Companies ────────────────────────────────────────────────────────────────
export const MOCK_COMPANIES: Company[] = [
  { id: 'c1', name: 'سوبر ماركت النور', type: 'market', plan: 'pro', status: 'active', users: 6, revenue: 84500, joinedAt: '2024-01-15', expiresAt: '2025-01-15', country: 'السعودية', phone: '+966501234567' },
  { id: 'c2', name: 'مطعم البرج', type: 'restaurant', plan: 'enterprise', status: 'active', users: 12, revenue: 125000, joinedAt: '2023-11-01', expiresAt: '2024-11-01', country: 'السعودية', phone: '+966507654321' },
  { id: 'c3', name: 'متاجر الريف', type: 'market', plan: 'starter', status: 'trial', users: 2, revenue: 12000, joinedAt: '2024-07-01', expiresAt: '2024-08-01', country: 'الإمارات', phone: '+971501111111' },
  { id: 'c4', name: 'مطاعم الشام', type: 'restaurant', plan: 'pro', status: 'active', users: 8, revenue: 67000, joinedAt: '2024-02-20', expiresAt: '2025-02-20', country: 'الكويت', phone: '+965512345678' },
  { id: 'c5', name: 'هايبر ستار', type: 'both', plan: 'enterprise', status: 'active', users: 25, revenue: 310000, joinedAt: '2023-06-10', expiresAt: '2025-06-10', country: 'السعودية', phone: '+966509876543' },
  { id: 'c6', name: 'مارت الخليج', type: 'market', plan: 'pro', status: 'suspended', users: 4, revenue: 0, joinedAt: '2024-03-01', expiresAt: '2024-09-01', country: 'البحرين', phone: '+973336677889' },
]

// ─── Products ─────────────────────────────────────────────────────────────────
export const MOCK_PRODUCTS: Product[] = [
  { id: 'p1', barcode: '6281234567890', name: 'Milk 1L', nameAr: 'حليب كامل الدسم 1 لتر', category: 'dairy', price: 5.50, cost: 3.20, stock: 120, unit: 'قطعة', expiryDate: '2025-02-15', supplier: 'الألبان الذهبية' },
  { id: 'p2', barcode: '6289876543210', name: 'Yogurt 500g', nameAr: 'زبادي طبيعي 500 جم', category: 'dairy', price: 4.00, cost: 2.40, stock: 85, unit: 'قطعة', expiryDate: '2025-01-30', supplier: 'الألبان الذهبية' },
  { id: 'p3', barcode: '6284567891234', name: 'Bread Loaf', nameAr: 'خبز توست أبيض', category: 'bakery', price: 3.00, cost: 1.80, stock: 45, unit: 'قطعة', expiryDate: '2025-01-20' },
  { id: 'p4', barcode: '6282345678901', name: 'Chicken 1kg', nameAr: 'دجاج مجمد 1 كجم', category: 'meat', price: 22.00, cost: 15.00, stock: 30, unit: 'كجم', expiryDate: '2025-03-10', supplier: 'مزارع الوفاء' },
  { id: 'p5', barcode: '6283456789012', name: 'Tomatoes 1kg', nameAr: 'طماطم طازجة 1 كجم', category: 'vegetables', price: 4.50, cost: 2.50, stock: 60, unit: 'كجم' },
  { id: 'p6', barcode: '6286789012345', name: 'Pepsi 1.5L', nameAr: 'بيبسي 1.5 لتر', category: 'beverages', price: 4.00, cost: 2.20, stock: 200, unit: 'قطعة', expiryDate: '2025-12-31' },
  { id: 'p7', barcode: '6287890123456', name: 'Water 1.5L', nameAr: 'ماء معدني 1.5 لتر', category: 'beverages', price: 1.50, cost: 0.80, stock: 500, unit: 'قطعة', expiryDate: '2026-06-01' },
  { id: 'p8', barcode: '6288901234567', name: 'Rice 5kg', nameAr: 'أرز بسمتي 5 كجم', category: 'snacks', price: 28.00, cost: 18.00, stock: 75, unit: 'كيس' },
  { id: 'p9', barcode: '6289012345678', name: 'Apples 1kg', nameAr: 'تفاح أخضر 1 كجم', category: 'fruits', price: 8.00, cost: 5.00, stock: 40, unit: 'كجم' },
  { id: 'p10', barcode: '6281023456789', name: 'Chips', nameAr: 'شيبس بالملح', category: 'snacks', price: 3.50, cost: 1.80, stock: 150, unit: 'قطعة', expiryDate: '2025-08-20' },
  { id: 'p11', barcode: '6281134567890', name: 'Detergent 2kg', nameAr: 'مسحوق غسيل 2 كجم', category: 'cleaning', price: 18.00, cost: 10.00, stock: 55, unit: 'قطعة', expiryDate: '2026-01-01' },
  { id: 'p12', barcode: '6281245678901', name: 'Shampoo 400ml', nameAr: 'شامبو للشعر 400 مل', category: 'personal_care', price: 15.00, cost: 8.50, stock: 35, unit: 'قطعة', expiryDate: '2026-05-01' },
  { id: 'p13', barcode: '6281356789012', name: 'Ice Cream 500ml', nameAr: 'آيس كريم فانيليا 500 مل', category: 'frozen', price: 12.00, cost: 7.00, stock: 25, unit: 'قطعة', expiryDate: '2025-06-30' },
  { id: 'p14', barcode: '6281467890123', name: 'Orange Juice 1L', nameAr: 'عصير برتقال طبيعي 1 لتر', category: 'beverages', price: 9.50, cost: 5.50, stock: 80, unit: 'قطعة', expiryDate: '2025-03-01' },
  { id: 'p15', barcode: '6281578901234', name: 'Cheese 200g', nameAr: 'جبن شيدر 200 جم', category: 'dairy', price: 12.00, cost: 7.50, stock: 45, unit: 'قطعة', expiryDate: '2025-04-15' },
  { id: 'p16', barcode: '6281689012345', name: 'Bananas 1kg', nameAr: 'موز طازج 1 كجم', category: 'fruits', price: 5.00, cost: 2.80, stock: 55, unit: 'كجم' },
]

// ─── Customers ────────────────────────────────────────────────────────────────
export const MOCK_CUSTOMERS: Customer[] = [
  { id: 'cust1', name: 'أبو أحمد', phone: '0501234567', email: 'aboahmad@email.com', points: 450, discount: 5, totalPurchases: 4500, joinedAt: '2023-05-10' },
  { id: 'cust2', name: 'أم محمد', phone: '0509876543', points: 120, discount: 2, totalPurchases: 1200, joinedAt: '2024-01-20' },
  { id: 'cust3', name: 'عبدالله العمري', phone: '0551234567', email: 'aomari@email.com', points: 890, discount: 10, totalPurchases: 8900, joinedAt: '2023-02-14' },
  { id: 'cust4', name: 'نورة القحطاني', phone: '0561234567', points: 230, discount: 3, totalPurchases: 2300, joinedAt: '2023-09-01' },
  { id: 'cust5', name: 'فهد الغامدي', phone: '0571234567', email: 'fghamdi@email.com', points: 1200, discount: 15, totalPurchases: 12000, joinedAt: '2022-11-15' },
]

// ─── Menu Items ───────────────────────────────────────────────────────────────
export const MOCK_MENU_ITEMS: MenuItem[] = [
  { id: 'm1', name: 'Shawarma Chicken', nameAr: 'شاورما دجاج', category: 'main', price: 25, available: true, preparationTime: 10 },
  { id: 'm2', name: 'Shawarma Meat', nameAr: 'شاورما لحم', category: 'main', price: 30, available: true, preparationTime: 12 },
  { id: 'm3', name: 'Grilled Chicken', nameAr: 'دجاج مشوي', category: 'main', price: 45, available: true, preparationTime: 20 },
  { id: 'm4', name: 'Mixed Grill', nameAr: 'مشاوي مشكلة', category: 'main', price: 85, available: true, preparationTime: 25 },
  { id: 'm5', name: 'Hummus', nameAr: 'حمص بطحينة', category: 'appetizer', price: 12, available: true, preparationTime: 5 },
  { id: 'm6', name: 'Fattoush Salad', nameAr: 'سلطة فتوش', category: 'salad', price: 15, available: true, preparationTime: 5 },
  { id: 'm7', name: 'French Fries', nameAr: 'بطاطس مقلية', category: 'side', price: 10, available: true, preparationTime: 8 },
  { id: 'm8', name: 'Soft Drink', nameAr: 'مشروب غازي', category: 'drink', price: 5, available: true, preparationTime: 1 },
  { id: 'm9', name: 'Fresh Juice', nameAr: 'عصير طازج', category: 'drink', price: 15, available: true, preparationTime: 5 },
  { id: 'm10', name: 'Kunafa', nameAr: 'كنافة بالجبن', category: 'dessert', price: 20, available: true, preparationTime: 10 },
  { id: 'm11', name: 'Baklava', nameAr: 'بقلاوة مشكلة', category: 'dessert', price: 18, available: true, preparationTime: 3 },
  { id: 'm12', name: 'Lamb Kabsa', nameAr: 'كبسة لحم', category: 'main', price: 65, available: false, preparationTime: 40 },
]

// ─── Restaurant Orders ────────────────────────────────────────────────────────
const now = new Date()
const ago = (mins: number) => new Date(now.getTime() - mins * 60000).toISOString()

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ord1', tableId: 't3', waiter: 'ليلى',
    items: [
      { menuItem: MOCK_MENU_ITEMS[0], qty: 2 },
      { menuItem: MOCK_MENU_ITEMS[6], qty: 2 },
      { menuItem: MOCK_MENU_ITEMS[7], qty: 2 },
    ],
    status: 'new', total: 70, createdAt: ago(3), updatedAt: ago(3)
  },
  {
    id: 'ord2', tableId: 't1', waiter: 'ليلى',
    items: [
      { menuItem: MOCK_MENU_ITEMS[3], qty: 1 },
      { menuItem: MOCK_MENU_ITEMS[4], qty: 2 },
      { menuItem: MOCK_MENU_ITEMS[5], qty: 1 },
    ],
    status: 'preparing', total: 119, createdAt: ago(18), updatedAt: ago(15)
  },
  {
    id: 'ord3', tableId: 't5', waiter: 'ليلى',
    items: [
      { menuItem: MOCK_MENU_ITEMS[2], qty: 1 },
      { menuItem: MOCK_MENU_ITEMS[8], qty: 2 },
    ],
    status: 'ready', total: 75, createdAt: ago(25), updatedAt: ago(5)
  },
  {
    id: 'ord4', isDelivery: true, customerName: 'أبو سعد', address: 'حي النزهة',
    items: [
      { menuItem: MOCK_MENU_ITEMS[1], qty: 3 },
      { menuItem: MOCK_MENU_ITEMS[9], qty: 2 },
    ],
    status: 'new', total: 130, createdAt: ago(5), updatedAt: ago(5)
  },
  {
    id: 'ord5', tableId: 't2', waiter: 'ليلى',
    items: [
      { menuItem: MOCK_MENU_ITEMS[10], qty: 2 },
      { menuItem: MOCK_MENU_ITEMS[7], qty: 3 },
    ],
    status: 'preparing', total: 51, createdAt: ago(10), updatedAt: ago(8)
  },
]

// ─── Tables ───────────────────────────────────────────────────────────────────
export const MOCK_TABLES: Table[] = [
  { id: 't1', number: 1, capacity: 4, status: 'occupied', currentOrderId: 'ord2', section: 'الصالة الرئيسية' },
  { id: 't2', number: 2, capacity: 2, status: 'occupied', currentOrderId: 'ord5', section: 'الصالة الرئيسية' },
  { id: 't3', number: 3, capacity: 6, status: 'occupied', currentOrderId: 'ord1', section: 'الصالة الرئيسية' },
  { id: 't4', number: 4, capacity: 4, status: 'available', section: 'الصالة الرئيسية' },
  { id: 't5', number: 5, capacity: 8, status: 'occupied', currentOrderId: 'ord3', section: 'الصالة الرئيسية' },
  { id: 't6', number: 6, capacity: 4, status: 'reserved', section: 'الصالة الرئيسية' },
  { id: 't7', number: 7, capacity: 2, status: 'available', section: 'التراس' },
  { id: 't8', number: 8, capacity: 4, status: 'cleaning', section: 'التراس' },
  { id: 't9', number: 9, capacity: 6, status: 'available', section: 'التراس' },
  { id: 't10', number: 10, capacity: 4, status: 'available', section: 'VIP' },
]

// ─── Suppliers ────────────────────────────────────────────────────────────────
export const MOCK_SUPPLIERS: Supplier[] = [
  { id: 's1', name: 'الألبان الذهبية', phone: '0501111111', email: 'dairy@golden.com', category: 'ألبان', balance: -2500, lastOrder: '2025-01-10' },
  { id: 's2', name: 'مزارع الوفاء', phone: '0502222222', category: 'دواجن ولحوم', balance: -8000, lastOrder: '2025-01-12' },
  { id: 's3', name: 'شركة المشروبات', phone: '0503333333', email: 'drinks@co.com', category: 'مشروبات', balance: 0, lastOrder: '2025-01-08' },
  { id: 's4', name: 'مخبز الفجر', phone: '0504444444', category: 'مخبوزات', balance: -1200, lastOrder: '2025-01-14' },
  { id: 's5', name: 'توزيع المنظفات', phone: '0505555555', category: 'منظفات', balance: 500, lastOrder: '2024-12-28' },
]

// ─── Employees ────────────────────────────────────────────────────────────────
export const MOCK_EMPLOYEES: Employee[] = [
  { id: 'e1', name: 'علي الكاشير', role: 'كاشير', department: 'المبيعات', salary: 4500, status: 'active', joinedAt: '2023-01-15', phone: '0551111111' },
  { id: 'e2', name: 'فاطمة المستودع', role: 'أمين مستودع', department: 'المخزن', salary: 4000, status: 'active', joinedAt: '2023-03-01', phone: '0552222222' },
  { id: 'e3', name: 'محمد الحارس', role: 'أمن', department: 'الأمن', salary: 3500, status: 'active', joinedAt: '2022-11-10', phone: '0553333333' },
  { id: 'e4', name: 'نورة الخدمة', role: 'بائعة', department: 'المبيعات', salary: 4200, status: 'on_leave', joinedAt: '2024-02-01', phone: '0554444444' },
  { id: 'e5', name: 'خالد التوصيل', role: 'سائق', department: 'التوصيل', salary: 3800, status: 'active', joinedAt: '2023-07-15', phone: '0555555555' },
]

// ─── Reservations ─────────────────────────────────────────────────────────────
export const MOCK_RESERVATIONS: Reservation[] = [
  { id: 'r1', customerName: 'عائلة الأحمد', phone: '0561234567', date: '2025-01-20', time: '19:00', guests: 6, tableId: 't6', status: 'confirmed' },
  { id: 'r2', customerName: 'شركة الخليج', phone: '0562345678', date: '2025-01-20', time: '13:00', guests: 10, status: 'pending', notes: 'غرفة خاصة VIP' },
  { id: 'r3', customerName: 'أبو سلطان', phone: '0563456789', date: '2025-01-21', time: '20:30', guests: 4, tableId: 't10', status: 'confirmed' },
  { id: 'r4', customerName: 'نادي الأعمال', phone: '0564567890', date: '2025-01-22', time: '12:00', guests: 8, status: 'cancelled', notes: 'ألغي الحجز' },
]

// ─── Notifications ────────────────────────────────────────────────────────────
export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', type: 'warning', title: 'مخزون منخفض', message: 'الجبن شيدر — 45 قطعة متبقية', read: false, createdAt: ago(5) },
  { id: 'n2', type: 'success', title: 'طلبية جديدة', message: 'طلبية #ord4 — توصيل لأبو سعد', read: false, createdAt: ago(5) },
  { id: 'n3', type: 'info', title: 'اشتراك قادم', message: 'سوبر ماركت النور — ينتهي خلال 15 يوم', read: false, createdAt: ago(60) },
  { id: 'n4', type: 'error', title: 'خطأ في الدفع', message: 'فشلت عملية بطاقة الائتمان #1234', read: true, createdAt: ago(120) },
  { id: 'n5', type: 'success', title: 'دفعة مستلمة', message: 'مزارع الوفاء — 8,000 ريال', read: true, createdAt: ago(240) },
]

// ─── Analytics Data ───────────────────────────────────────────────────────────
export const MONTHLY_REVENUE: SalesData[] = [
  { label: 'يول', value: 42000 },
  { label: 'أغس', value: 55000 },
  { label: 'سبت', value: 48000 },
  { label: 'أكت', value: 63000 },
  { label: 'نوف', value: 71000 },
  { label: 'ديس', value: 89000 },
  { label: 'يناي', value: 95000 },
]

export const WEEKLY_SALES: SalesData[] = [
  { label: 'الأحد', value: 8400 },
  { label: 'الاثنين', value: 7200 },
  { label: 'الثلاثاء', value: 9100 },
  { label: 'الأربعاء', value: 8800 },
  { label: 'الخميس', value: 12500 },
  { label: 'الجمعة', value: 15000 },
  { label: 'السبت', value: 13200 },
]

export const PAYMENT_BREAKDOWN: PaymentBreakdown = {
  cash: 45,
  card: 35,
  transfer: 15,
  credit: 5,
}

export const ORDER_DIST = {
  dine_in: 55,
  delivery: 30,
  takeaway: 15,
}

// ─── Coupons ──────────────────────────────────────────────────────────────────
export const COUPONS: Record<string, number> = {
  NEXA10: 10,
  SAVE20: 20,
  VIP30: 30,
}

// ─── Public Pages ─────────────────────────────────────────────────────────────
export const MOCK_PUBLIC_PAGES: PublicPage[] = [
  {
    id: 'pp1',
    companyId: 'c1',
    companyName: 'سوبر ماركت النور',
    companyType: 'market',
    slug: 'nour-market',
    title: 'Nour Supermarket',
    titleAr: 'سوبر ماركت النور',
    description: 'Your neighborhood supermarket with the best prices',
    descriptionAr: 'سوبر ماركتك المفضل بأفضل الأسعار وأجود المنتجات',
    isPublished: true,
    viewCount: 1240,
    orderCount: 87,
    createdAt: '2024-01-15',
    updatedAt: '2024-07-20',
    settings: {
      primaryColor: '#22c55e',
      secondaryColor: '#16a34a',
      backgroundColor: '#f0fdf4',
      theme: 'modern',
      showLogo: true,
      showBanner: true,
      bannerText: 'Free delivery on orders over 100 SAR!',
      bannerTextAr: 'توصيل مجاني للطلبات فوق 100 ريال!',
      logoText: 'النور',
      logoEmoji: '🛒',
      footerText: 'Al Nour Supermarket - Open 7am to 12am',
      footerTextAr: 'سوبر ماركت النور - مفتوح من 7 صباحاً حتى 12 منتصف الليل',
      allowOrders: true,
      allowGuestOrders: true,
      whatsapp: '+966501234567',
      instagram: '@nour_market',
      location: 'الرياض - حي النخيل',
    },
    sections: [
      { id: 's1', type: 'hero', isVisible: true, order: 1 },
      { id: 's2', type: 'offers', isVisible: true, order: 2 },
      { id: 's3', type: 'products', isVisible: true, order: 3 },
      { id: 's4', type: 'about', isVisible: true, order: 4 },
      { id: 's5', type: 'contact', isVisible: true, order: 5 },
    ],
    offers: [
      {
        id: 'off1', title: 'Weekend Sale', titleAr: 'تخفيضات نهاية الأسبوع',
        description: 'Big discounts on dairy products', descriptionAr: 'خصومات كبيرة على منتجات الألبان',
        discountPercent: 20, validFrom: '2026-03-25', validUntil: '2026-03-30',
        productIds: ['pp1', 'pp2', 'pp5'], isActive: true,
      },
      {
        id: 'off2', title: 'Fresh Deals', titleAr: 'عروض المنتجات الطازجة',
        description: 'Save on fresh fruits and vegetables', descriptionAr: 'وفر على الفواكه والخضروات الطازجة',
        discountPercent: 15, validFrom: '2026-03-20', validUntil: '2026-04-05',
        productIds: ['pp3', 'pp4'], isActive: true,
      },
    ],
    products: [
      { id: 'pp1', name: 'Fresh Milk 1L', nameAr: 'حليب طازج 1 لتر', description: 'Full fat fresh milk', descriptionAr: 'حليب طازج كامل الدسم', price: 5.50, originalPrice: 7.00, category: 'ألبان', isAvailable: true, isFeatured: true },
      { id: 'pp2', name: 'Natural Yogurt', nameAr: 'زبادي طبيعي', description: 'Creamy natural yogurt 500g', descriptionAr: 'زبادي طبيعي كريمي 500 جم', price: 4.00, category: 'ألبان', isAvailable: true, isFeatured: true },
      { id: 'pp3', name: 'Fresh Tomatoes', nameAr: 'طماطم طازجة', description: 'Fresh tomatoes 1kg', descriptionAr: 'طماطم طازجة 1 كجم', price: 4.50, originalPrice: 6.00, category: 'خضروات', isAvailable: true, isFeatured: false },
      { id: 'pp4', name: 'Green Apples', nameAr: 'تفاح أخضر', description: 'Fresh green apples 1kg', descriptionAr: 'تفاح أخضر طازج 1 كجم', price: 8.00, category: 'فواكه', isAvailable: true, isFeatured: false },
      { id: 'pp5', name: 'Pepsi 1.5L', nameAr: 'بيبسي 1.5 لتر', description: 'Cold Pepsi Cola', descriptionAr: 'بيبسي كولا مثلجة', price: 4.00, originalPrice: 5.00, category: 'مشروبات', isAvailable: true, isFeatured: true },
      { id: 'pp6', name: 'Cheddar Cheese', nameAr: 'جبن شيدر', description: 'Premium cheddar cheese 200g', descriptionAr: 'جبن شيدر فاخر 200 جم', price: 12.00, category: 'ألبان', isAvailable: true, isFeatured: false },
    ],
  },
  {
    id: 'pp2',
    companyId: 'c2',
    companyName: 'مطعم البرج',
    companyType: 'restaurant',
    slug: 'burj-restaurant',
    title: 'Al Burj Restaurant',
    titleAr: 'مطعم البرج',
    description: 'Authentic Arabic cuisine in the heart of the city',
    descriptionAr: 'أصالة المطبخ العربي في قلب المدينة',
    isPublished: true,
    viewCount: 3560,
    orderCount: 215,
    createdAt: '2023-11-01',
    updatedAt: '2024-08-10',
    settings: {
      primaryColor: '#f59e0b',
      secondaryColor: '#d97706',
      backgroundColor: '#fffbeb',
      theme: 'bold',
      showLogo: true,
      showBanner: true,
      bannerText: 'Free delivery within 5km - Order now!',
      bannerTextAr: 'توصيل مجاني داخل 5 كم - اطلب الآن!',
      logoText: 'البرج',
      logoEmoji: '🍽️',
      footerText: 'Al Burj Restaurant - Serving since 2018',
      footerTextAr: 'مطعم البرج - نخدمكم منذ 2018',
      allowOrders: true,
      allowGuestOrders: true,
      whatsapp: '+966507654321',
      instagram: '@burj_restaurant',
      location: 'الرياض - حي العليا',
    },
    sections: [
      { id: 's1', type: 'hero', isVisible: true, order: 1 },
      { id: 's2', type: 'offers', isVisible: true, order: 2 },
      { id: 's3', type: 'products', isVisible: true, order: 3 },
      { id: 's4', type: 'about', isVisible: true, order: 4 },
      { id: 's5', type: 'contact', isVisible: true, order: 5 },
    ],
    offers: [
      {
        id: 'off3', title: 'Family Meal Deal', titleAr: 'وجبة العائلة',
        description: 'Family meal for 4 with drinks', descriptionAr: 'وجبة عائلية لـ 4 أشخاص مع المشروبات',
        discountPercent: 25, validFrom: '2026-03-01', validUntil: '2026-04-30',
        productIds: ['rp1', 'rp2'], isActive: true,
      },
    ],
    products: [
      { id: 'rp1', name: 'Grilled Chicken', nameAr: 'دجاج مشوي', description: 'Half grilled chicken with rice and salad', descriptionAr: 'نصف دجاجة مشوية مع أرز وسلطة', price: 45.00, category: 'دواجن', isAvailable: true, isFeatured: true },
      { id: 'rp2', name: 'Lamb Mandi', nameAr: 'مندي لحم', description: 'Traditional lamb mandi for 2 persons', descriptionAr: 'مندي لحم تقليدي لشخصين', price: 95.00, category: 'لحوم', isAvailable: true, isFeatured: true },
      { id: 'rp3', name: 'Shawarma', nameAr: 'شاورما دجاج', description: 'Chicken shawarma sandwich', descriptionAr: 'ساندويش شاورما دجاج', price: 18.00, category: 'ساندويشات', isAvailable: true, isFeatured: false },
      { id: 'rp4', name: 'Mixed Grill', nameAr: 'مشاوي مشكلة', description: 'Selection of grilled meats', descriptionAr: 'تشكيلة من أفضل المشاوي', price: 120.00, category: 'لحوم', isAvailable: true, isFeatured: true },
      { id: 'rp5', name: 'Hummus', nameAr: 'حمص بالطحينة', description: 'Creamy hummus with olive oil', descriptionAr: 'حمص كريمي مع زيت الزيتون', price: 15.00, category: 'مقبلات', isAvailable: true, isFeatured: false },
    ],
  },
]

export const MOCK_PUBLIC_ORDERS: PublicOrder[] = [
  {
    id: 'po1', pageId: 'pp1', companyId: 'c1',
    customerName: 'أبو أحمد', customerPhone: '0501234567', customerEmail: 'aboahmad@email.com',
    items: [
      { productId: 'pp1', productName: 'Fresh Milk 1L', productNameAr: 'حليب طازج 1 لتر', price: 5.50, qty: 2 },
      { productId: 'pp5', productName: 'Pepsi 1.5L', productNameAr: 'بيبسي 1.5 لتر', price: 4.00, qty: 3 },
    ],
    total: 23.00, status: 'delivered', notes: 'يرجى التوصيل قبل المغرب', createdAt: '2026-03-25T10:30:00',
  },
  {
    id: 'po2', pageId: 'pp2', companyId: 'c2',
    customerName: 'نورة القحطاني', customerPhone: '0561234567',
    items: [
      { productId: 'rp2', productName: 'Lamb Mandi', productNameAr: 'مندي لحم', price: 95.00, qty: 1 },
      { productId: 'rp5', productName: 'Hummus', productNameAr: 'حمص بالطحينة', price: 15.00, qty: 2 },
    ],
    total: 125.00, status: 'confirmed', createdAt: '2026-03-26T19:00:00',
  },
]
