export interface CustomerAvatarPreset {
  emoji: string;
  color: string;
  bgClass: string;
  borderClass: string;
}

export const CUSTOMER_AVATAR_PRESETS: CustomerAvatarPreset[] = [
  { emoji: '👤', color: '#0D9488', bgClass: 'bg-teal-50', borderClass: 'border-teal-600' },
  { emoji: '🌟', color: '#7C3AED', bgClass: 'bg-violet-50', borderClass: 'border-violet-600' },
  { emoji: '☕', color: '#D97706', bgClass: 'bg-amber-50', borderClass: 'border-amber-600' },
  { emoji: '🛍️', color: '#0288D1', bgClass: 'bg-sky-50', borderClass: 'border-sky-600' },
  { emoji: '🥐', color: '#E11D48', bgClass: 'bg-rose-50', borderClass: 'border-rose-600' },
  { emoji: '👑', color: '#CA8A04', bgClass: 'bg-yellow-50', borderClass: 'border-yellow-600' },
  { emoji: '🎯', color: '#16A34A', bgClass: 'bg-emerald-50', borderClass: 'border-emerald-600' },
  { emoji: '🚀', color: '#4F46E5', bgClass: 'bg-indigo-50', borderClass: 'border-indigo-600' },
];

export interface CustomerEntity {
  id: number;
  customerCode: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  password: string;
  avatarIndex: number;
  avatarUri: string;
  loyaltyPoints: number;
  totalSpent: number;
  totalOrders: number;
  creditLimit: number;
  totalDue: number;
  notes: string;
  createdAt: number;
  isDeliveryPerson?: boolean;
  isDeliveryOnline?: boolean;
  vehicleType?: string;
}

export interface ProductEntity {
  id: number;
  sku: string;
  name: string;
  category: string;
  unit: string;
  costPrice: number;
  sellingPrice: number;
  discountedPrice: number;
  hasActiveOffer: boolean;
  effectiveOfferTag?: string;
  hasWholesalePrice: boolean;
  wholesalePrice?: number;
  effectiveMinWholesaleQty?: number;
  stockQuantity: number;
  imageUrl?: string;
  accentColor: string;
}

export interface CartItem {
  product: ProductEntity;
  quantity: number;
}

export interface SavedCartItem {
  productId: number;
  quantity: number;
  customPrice?: number;
}

export type OrderPaymentStatusType = 'PAID' | 'PARTIAL' | 'DUE';

export type DeliveryPrepStatus =
  | 'PENDING_PREP'
  | 'PREPARING'
  | 'READY_FOR_HANDOFF'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED';

export type DeliveryRiderStatus =
  | 'NONE'
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'PICKED_UP'
  | 'ON_THE_WAY'
  | 'DELIVERED';

export interface SaleOrder {
  id: number;
  invoiceNumber: string;
  customerId: number;
  customerName: string;
  timestamp: number;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  paymentMethod: string;
  status: 'COMPLETED' | 'PENDING' | 'CANCELLED';
  notes: string;
  customerPreviousDue: number;
  customerCurrentDue: number;
  isPreparedForDelivery: boolean;
  deliveryPrepStatus: DeliveryPrepStatus;
  deliveryPackagingType: string;
  deliveryAddress: string;
  deliveryInstructions: string;
  deliveryPersonName: string;
  deliveryPersonPhone: string;
  deliveryStatus: DeliveryRiderStatus;
  deliveryRiderLat: number;
  deliveryRiderLng: number;
}

export interface SaleItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
}

export interface SaleWithItems {
  order: SaleOrder;
  items: SaleItem[];
}

export interface DueCollectionEntity {
  id: number;
  receiptNumber: string;
  customerId: number;
  customerName: string;
  amount: number;
  previousDue: number;
  remainingDue: number;
  paymentMethod: string;
  note: string;
  timestamp: number;
}

export interface CustomerProfitStats {
  customerId: number;
  totalOrders: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  profitMarginPercent: number;
}

export interface CustomerTier {
  name: string;
  color: string;
  minSpend: number;
  discountPercent: number;
}

export interface ProductRequestEntity {
  id: number;
  customerId: number;
  referenceCode: string;
  productName: string;
  targetQuantity: number;
  status: 'SUBMITTED' | 'SOURCING' | 'AVAILABLE_IN_STORE';
  adminNote: string;
  imageUri?: string;
  createdAt: number;
}

export interface ComplaintEntity {
  id: number;
  customerId: number;
  customerName: string;
  category: string;
  invoiceRef: string;
  message: string;
  status: 'OPEN' | 'REVIEWED';
  createdAt: number;
}

export interface ChatMessageEntity {
  id: number;
  customerId: number;
  sender: 'CUSTOMER' | 'STAFF';
  senderName: string;
  content: string;
  isVoiceNote?: boolean;
  voiceDuration?: string;
  deliveryRefInvoice?: string;
  timestamp: number;
}

export interface OfferNotificationEntity {
  id: number;
  title: string;
  description: string;
  code: string;
  validUntil: string;
  category: string;
}

export interface RentalBookingEntity {
  id: number;
  customerId: number;
  vehicleType: 'Auto Rickshaw' | 'CNG' | 'Private Car' | 'Ambulance';
  pickup: string;
  dropoff: string;
  estimatedFare: number;
  status: 'REQUESTED' | 'DRIVER_ASSIGNED' | 'COMPLETED';
  timestamp: number;
}

export type AppRole = 'ADMIN' | 'STAFF' | 'CUSTOMER';

export const PAYMENT_METHODS = [
  'Mobile QR / bKash',
  'Nagad',
  'Cash on Delivery',
  'Bank Card',
  'Store Credit',
] as const;

export function getCustomerTier(totalSpent: number): CustomerTier {
  if (totalSpent >= 10000) {
    return { name: 'PLATINUM VIP', color: '#6366F1', minSpend: 10000, discountPercent: 10 };
  }
  if (totalSpent >= 5000) {
    return { name: 'GOLD MEMBER', color: '#D97706', minSpend: 5000, discountPercent: 7.5 };
  }
  if (totalSpent >= 2000) {
    return { name: 'SILVER MEMBER', color: '#0288D1', minSpend: 2000, discountPercent: 5 };
  }
  return { name: 'BRONZE MEMBER', color: '#64748B', minSpend: 0, discountPercent: 2 };
}

export function getOrderPaymentBreakdown(order: SaleOrder): {
  status: OrderPaymentStatusType;
  dueAmount: number;
  labelEn: string;
  labelBn: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
} {
  const dueAmount = Math.max(0, order.totalAmount - order.paidAmount);
  if (dueAmount <= 0.01) {
    return {
      status: 'PAID',
      dueAmount: 0,
      labelEn: 'PAID',
      labelBn: 'পরিশোধিত',
      textClass: 'text-emerald-700',
      bgClass: 'bg-emerald-50',
      borderClass: 'border-emerald-200',
    };
  }
  if (order.paidAmount > 0.01) {
    return {
      status: 'PARTIAL',
      dueAmount,
      labelEn: 'PARTIAL DUE',
      labelBn: 'আংশিক বাকি',
      textClass: 'text-amber-800',
      bgClass: 'bg-amber-50',
      borderClass: 'border-amber-200',
    };
  }
  return {
    status: 'DUE',
    dueAmount,
    labelEn: 'DUE',
    labelBn: 'বাকি',
    textClass: 'text-rose-700',
    bgClass: 'bg-rose-50',
    borderClass: 'border-rose-200',
  };
}

export function formatBDT(amount: number, decimals = 2): string {
  return `৳${amount.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatDateTime(ts: number): string {
  return new Date(ts).toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function computeProfitStats(
  customers: CustomerEntity[],
  sales: SaleWithItems[]
): CustomerProfitStats[] {
  return customers.map((c) => {
    const completed = sales.filter(
      (s) => s.order.customerId === c.id && s.order.status === 'COMPLETED'
    );
    const totalRevenue = completed.reduce((sum, s) => sum + s.order.totalAmount, 0);
    const totalCost = completed.reduce(
      (sum, s) => sum + s.items.reduce((isum, i) => isum + i.costPrice * i.quantity, 0),
      0
    );
    const totalProfit = completed.reduce((sum, s) => {
      const gross = s.items.reduce(
        (isum, i) => isum + (i.unitPrice - i.costPrice) * i.quantity,
        0
      );
      return sum + Math.max(0, gross - s.order.discountAmount);
    }, 0);
    const profitMarginPercent = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
    return {
      customerId: c.id,
      totalOrders: completed.length,
      totalRevenue,
      totalCost,
      totalProfit,
      profitMarginPercent,
    };
  });
}
