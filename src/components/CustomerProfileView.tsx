import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bike,
  Camera,
  Car,
  Edit3,
  ExternalLink,
  ImagePlus,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  QrCode,
  ReceiptText,
  ShoppingBag,
  ShoppingCart,
  StickyNote,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  CustomerEntity,
  DueCollectionEntity,
  ProductEntity,
  ProductRequestEntity,
  RentalBookingEntity,
  SaleWithItems,
  SavedCartItem,
  formatBDT,
  formatDateTime,
  getCustomerTier,
  getOrderPaymentBreakdown,
} from '../types';
import { CustomerAvatar } from './CustomerAvatar';

function MembershipPassCard({
  customer,
  subtitleLabel,
  codeLabel,
  statusLabel,
  onChangePhoto,
}: {
  customer: CustomerEntity;
  subtitleLabel: string;
  codeLabel: string;
  statusLabel: string;
  onChangePhoto: () => void;
}) {
  const tier = getCustomerTier(customer.totalSpent);

  return (
    <div
      className="relative overflow-hidden rounded-2xl p-6 text-white shadow-sm"
      style={{
        background: `linear-gradient(135deg, #0f172a 0%, #1e293b 62%, ${tier.color} 100%)`,
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <CustomerAvatar
            customer={customer}
            size="md"
            showCameraBadge
            onClick={onChangePhoto}
          />
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-white/70">
              {subtitleLabel}
            </p>
            <h3 className="text-lg font-bold tracking-wide text-white">{customer.name}</h3>
          </div>
        </div>

        <span
          className="shrink-0 rounded-md px-2.5 py-1 text-[11px] font-bold tracking-wide text-white"
          style={{ backgroundColor: tier.color }}
        >
          {tier.name}
        </span>
      </div>

      <div className="mt-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold tracking-wider text-white/60">
            {codeLabel}
          </p>
          <p className="mt-0.5 font-mono text-base font-bold tracking-wider text-white tabular-nums">
            {customer.customerCode}
          </p>
          <p className="mt-1 text-xs text-white/75">
            Member since {new Date(customer.createdAt).getFullYear()} ·{' '}
            <span className="font-semibold text-amber-300 tabular-nums">
              {customer.loyaltyPoints} pts
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-white px-2.5 py-1.5 text-slate-900">
          <QrCode className="h-6 w-6" />
          <span className="text-[10px] font-bold tracking-wider">{statusLabel}</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- */
/* 1. Admin Customer Profile Sheet (Slide-over Drawer)           */
/* ------------------------------------------------------------- */
interface AdminCustomerProfileDrawerProps {
  customer: CustomerEntity;
  sales: SaleWithItems[];
  dueCollections: DueCollectionEntity[];
  isAdmin: boolean;
  onClose: () => void;
  onOrderProducts: () => void;
  onRequestProduct: () => void;
  onEditProfile: () => void;
  onChangePhoto: () => void;
  onOpenCreditLimit: () => void;
  onCollectDue: () => void;
  onViewSaleReceipt: (sale: SaleWithItems) => void;
  onViewDueReceipt: (col: DueCollectionEntity) => void;
}

export function AdminCustomerProfileDrawer({
  customer,
  sales,
  dueCollections,
  isAdmin,
  onClose,
  onOrderProducts,
  onRequestProduct,
  onEditProfile,
  onChangePhoto,
  onOpenCreditLimit,
  onCollectDue,
  onViewSaleReceipt,
  onViewDueReceipt,
}: AdminCustomerProfileDrawerProps) {
  const [activityTab, setActivityTab] = useState<'ORDERS' | 'DUES'>('ORDERS');

  const completedSales = sales.filter((s) => s.order.status === 'COMPLETED');
  const totalSpent = completedSales.reduce((sum, s) => sum + s.order.totalAmount, 0);
  const totalCost = completedSales.reduce(
    (sum, s) => sum + s.items.reduce((is, i) => is + i.costPrice * i.quantity, 0),
    0
  );
  const totalProfit = completedSales.reduce((sum, s) => {
    const gross = s.items.reduce(
      (is, i) => is + (i.unitPrice - i.costPrice) * i.quantity,
      0
    );
    return sum + Math.max(0, gross - s.order.discountAmount);
  }, 0);
  const marginPct = totalSpent > 0 ? (totalProfit / totalSpent) * 100 : 0;
  const avgProfit = completedSales.length > 0 ? totalProfit / completedSales.length : 0;
  const remainingCredit = Math.max(0, customer.creditLimit - customer.totalDue);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
      <div
        className="flex h-full w-full max-w-2xl flex-col overflow-hidden bg-slate-50 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Customer ID and Profile"
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">Customer ID & Profile</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile drawer"
            className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <MembershipPassCard
            customer={customer}
            subtitleLabel="SUPER SHOP PASS"
            codeLabel="CUSTOMER ID NUMBER"
            statusLabel="VERIFIED"
            onChangePhoto={onChangePhoto}
          />

          <button
            type="button"
            onClick={onChangePhoto}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Camera className="h-3.5 w-3.5" />
            Set / Change Profile Picture
          </button>

          {/* Admin Credit & Dues Manager */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Admin Credit & Dues Manager
              </h3>
              <span
                className={`text-xs font-semibold ${
                  customer.creditLimit > 0 ? 'text-emerald-700' : 'text-slate-500'
                }`}
              >
                {customer.creditLimit > 0 ? 'Credit Enabled' : 'Credit Disabled (৳0)'}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-4 border-y border-slate-100 py-3">
              <div>
                <p className="text-[11px] text-slate-500">Approved Limit</p>
                <p className="font-mono text-base font-bold tabular-nums text-slate-900">
                  {formatBDT(customer.creditLimit, 0)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Current Due</p>
                <p
                  className={`font-mono text-base font-bold tabular-nums ${
                    customer.totalDue > 0 ? 'text-amber-700' : 'text-emerald-700'
                  }`}
                >
                  {formatBDT(customer.totalDue)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Remaining Credit</p>
                <p className="font-mono text-base font-bold tabular-nums text-sky-700">
                  {formatBDT(remainingCredit, 0)}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-600">
              {customer.creditLimit > 0
                ? `Credit selling is active for this customer up to ${formatBDT(customer.creditLimit, 0)}.`
                : 'By default, credit is disabled. Set an approved credit limit to allow credit sales.'}
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onOpenCreditLimit}
                className="flex-1 cursor-pointer whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Set Credit Limit
              </button>
              <button
                type="button"
                onClick={onCollectDue}
                className="flex-1 cursor-pointer whitespace-nowrap rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
              >
                Collect Due
              </button>
            </div>
          </div>

          {/* Admin-Only Profit Analytics */}
          {isAdmin && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-emerald-950">
                    Admin Profit Analytics
                  </h3>
                  <p className="text-xs text-emerald-800">
                    এই কাস্টমার থেকে অর্জিত মোট লাভ ও মার্জিন
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-800">Admin Only</span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <p className="text-[11px] text-emerald-800">Net Profit (লাভ)</p>
                  <p className="font-mono text-base font-bold tabular-nums text-emerald-700">
                    +{formatBDT(totalProfit)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-emerald-800">Profit Margin</p>
                  <p className="font-mono text-base font-bold tabular-nums text-emerald-900">
                    {marginPct.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-emerald-800">Wholesale Cost</p>
                  <p className="font-mono text-sm font-semibold tabular-nums text-slate-800">
                    {formatBDT(totalCost)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-emerald-800">Avg Profit / Order</p>
                  <p className="font-mono text-sm font-semibold tabular-nums text-emerald-800">
                    {formatBDT(avgProfit)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-center">
              <p className="text-[11px] text-slate-500">Lifetime Spend</p>
              <p className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900">
                {formatBDT(customer.totalSpent)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-center">
              <p className="text-[11px] text-slate-500">Total Orders</p>
              <p className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900">
                {customer.totalOrders}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-center">
              <p className="text-[11px] text-slate-500">Loyalty Balance</p>
              <p className="mt-1 font-mono text-base font-bold tabular-nums text-violet-700">
                {customer.loyaltyPoints} pts
              </p>
            </div>
          </div>

          {/* Profile Details */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Profile Details</h3>
              <button
                type="button"
                onClick={onEditProfile}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Profile
              </button>
            </div>

            <dl className="mt-3 space-y-2.5 text-sm text-slate-700">
              {customer.phone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                  <dd className="tabular-nums">{customer.phone}</dd>
                </div>
              )}
              {customer.email && (
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                  <dd>{customer.email}</dd>
                </div>
              )}
              {customer.address && (
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                  <dd>{customer.address}</dd>
                </div>
              )}
              {customer.notes && (
                <div className="flex items-start gap-2.5">
                  <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <dd className="text-xs text-slate-600">{customer.notes}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Primary Actions */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={onOrderProducts}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <ShoppingBag className="h-4 w-4" />
              Order Products
            </button>
            <button
              type="button"
              onClick={onRequestProduct}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-teal-700 bg-white px-4 py-3 text-sm font-semibold text-teal-800 hover:bg-teal-50"
            >
              <ImagePlus className="h-4 w-4" />
              Request Item
            </button>
          </div>

          {/* Activity History Tabs */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">Customer Activity</h3>
              <div className="flex gap-1 rounded-lg bg-slate-200/70 p-1">
                <button
                  type="button"
                  onClick={() => setActivityTab('ORDERS')}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold ${
                    activityTab === 'ORDERS'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Orders ({sales.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActivityTab('DUES')}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold ${
                    activityTab === 'DUES'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Dues Paid ({dueCollections.length})
                </button>
              </div>
            </div>

            {activityTab === 'DUES' ? (
              dueCollections.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    No due payments collected yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Payment records and vouchers will appear here after collection.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {dueCollections.map((col) => (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => onViewDueReceipt(col)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-left transition-colors hover:bg-emerald-50/50"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-slate-900">
                            {col.receiptNumber}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="font-semibold text-emerald-700">
                            {col.remainingDue === 0 ? 'CLEARED' : 'PARTIAL'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {formatDateTime(col.timestamp)} · {col.paymentMethod}
                        </p>
                        <p className="mt-1 text-xs font-medium text-teal-800 tabular-nums">
                          পূর্বের {formatBDT(col.previousDue)} → বাকি {formatBDT(col.remainingDue)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-sm font-bold tabular-nums text-emerald-700">
                          +{formatBDT(col.amount)}
                        </p>
                        <p className="text-xs font-medium text-teal-700">View Voucher</p>
                      </div>
                    </button>
                  ))}
                </div>
              )
            ) : sales.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <p className="text-sm font-medium text-slate-700">No orders placed yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Use Order Products to place the first order for this customer.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {sales.map((sale) => {
                  const bd = getOrderPaymentBreakdown(sale.order);
                  const orderProfit = Math.max(
                    0,
                    sale.items.reduce(
                      (sum, i) => sum + (i.unitPrice - i.costPrice) * i.quantity,
                      0
                    ) - sale.order.discountAmount
                  );
                  return (
                    <button
                      key={sale.order.id}
                      type="button"
                      onClick={() => onViewSaleReceipt(sale)}
                      className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl border bg-white p-4 text-left transition-colors hover:bg-slate-50 ${bd.borderClass}`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-slate-900">
                            {sale.order.invoiceNumber}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className={`font-semibold ${bd.textClass}`}>{bd.labelEn}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {sale.items.reduce((s, i) => s + i.quantity, 0)} items ·{' '}
                          {formatDateTime(sale.order.timestamp)} · {sale.order.paymentMethod}
                        </p>
                        {(bd.status === 'PARTIAL' ||
                          bd.status === 'DUE' ||
                          sale.order.customerCurrentDue > 0) && (
                          <p className={`mt-1 text-xs font-medium tabular-nums ${bd.textClass}`}>
                            বকেয়া খতিয়ান: পূর্বের {formatBDT(sale.order.customerPreviousDue)} → বর্তমান {formatBDT(sale.order.customerCurrentDue)}
                          </p>
                        )}
                        {isAdmin && sale.order.status === 'COMPLETED' && (
                          <p className="mt-1 text-xs font-semibold tabular-nums text-emerald-700">
                            Profit: +{formatBDT(orderProfit)}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-sm font-bold tabular-nums text-slate-900">
                          {formatBDT(sale.order.totalAmount)}
                        </p>
                        <p className="text-xs font-medium text-teal-700">View Receipt</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- */
/* 2. Customer Personal Profile View (Self-Service Portal)       */
/* ------------------------------------------------------------- */
interface CustomerPersonalProfileViewProps {
  customer: CustomerEntity;
  sales: SaleWithItems[];
  allProducts: ProductEntity[];
  savedCart: SavedCartItem[];
  productRequests: ProductRequestEntity[];
  offersCount: number;
  unreadMessagesCount: number;
  rentals: RentalBookingEntity[];
  onOrderProducts: () => void;
  onEditProfile: () => void;
  onChangePhoto: () => void;
  onOpenOffers: () => void;
  onOpenChat: () => void;
  onOpenComplaint: () => void;
  onOpenRequestProduct: () => void;
  onOpenBoltMap: (sale?: SaleWithItems) => void;
  onOpenRiderRegistration: () => void;
  onToggleRiderOnline: () => void;
  onSimulateRiderAlarm: () => void;
  onClearSavedCart: () => void;
  onViewSaleReceipt: (sale: SaleWithItems) => void;
  onCreateRental: (booking: Omit<RentalBookingEntity, 'id' | 'timestamp' | 'status'>) => void;
  onSwitchToAdmin: () => void;
}

const VEHICLE_OPTIONS: {
  type: RentalBookingEntity['vehicleType'];
  rate: number;
  eta: string;
  desc: string;
}[] = [
  { type: 'Auto Rickshaw', rate: 80, eta: '4 min', desc: 'Short neighborhood rides' },
  { type: 'CNG', rate: 150, eta: '6 min', desc: 'Covered city trips' },
  { type: 'Private Car', rate: 380, eta: '9 min', desc: 'AC sedan up to 4 seats' },
  { type: 'Ambulance', rate: 650, eta: '7 min', desc: 'Emergency medical transport' },
];

export function CustomerPersonalProfileView({
  customer,
  sales,
  allProducts,
  savedCart,
  productRequests,
  offersCount,
  unreadMessagesCount,
  rentals,
  onOrderProducts,
  onEditProfile,
  onChangePhoto,
  onOpenOffers,
  onOpenChat,
  onOpenComplaint,
  onOpenRequestProduct,
  onOpenBoltMap,
  onOpenRiderRegistration,
  onToggleRiderOnline,
  onSimulateRiderAlarm,
  onClearSavedCart,
  onViewSaleReceipt,
  onCreateRental,
  onSwitchToAdmin,
}: CustomerPersonalProfileViewProps) {
  const [pickup, setPickup] = useState(customer.address || '');
  const [dropoff, setDropoff] = useState('');
  const [selectedVehicle, setSelectedVehicle] =
    useState<RentalBookingEntity['vehicleType']>('CNG');

  const activeAcceptedDeliveries = sales.filter(
    (s) =>
      s.order.deliveryStatus === 'ACCEPTED' ||
      s.order.deliveryStatus === 'PICKED_UP' ||
      s.order.deliveryStatus === 'ON_THE_WAY'
  );
  const deliveryPreparedOrders = sales.filter(
    (s) =>
      s.order.isPreparedForDelivery ||
      s.order.deliveryPersonName.length > 0 ||
      activeAcceptedDeliveries.some((a) => a.order.id === s.order.id)
  );

  const savedCartTotal = savedCart.reduce((sum, item) => {
    const prod = allProducts.find((p) => p.id === item.productId);
    const price = item.customPrice ?? prod?.discountedPrice ?? 0;
    return sum + price * item.quantity;
  }, 0);

  const selectedVehicleObj =
    VEHICLE_OPTIONS.find((v) => v.type === selectedVehicle) || VEHICLE_OPTIONS[0];

  const handleBookVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickup.trim() || !dropoff.trim()) return;
    onCreateRental({
      customerId: customer.id,
      vehicleType: selectedVehicle,
      pickup: pickup.trim(),
      dropoff: dropoff.trim(),
      estimatedFare: selectedVehicleObj.rate,
    });
    setDropoff('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
            My Profile & Loyalty ID
          </h1>
          <p className="text-sm text-slate-500">Al Amanah Super Shop Member Account</p>
        </div>
        <button
          type="button"
          onClick={onSwitchToAdmin}
          className="cursor-pointer whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Back to Admin View
        </button>
      </div>

      {/* Main 2-column Desktop Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Pass, Credit, Details, Services */}
        <div className="space-y-5 lg:col-span-5">
          <MembershipPassCard
            customer={customer}
            subtitleLabel="AL AMANAH VIP PASS"
            codeLabel="CUSTOMER ID CODE"
            statusLabel="ACTIVE"
            onChangePhoto={onChangePhoto}
          />

          <button
            type="button"
            onClick={onChangePhoto}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Camera className="h-3.5 w-3.5" />
            Set / Change My Profile Picture
          </button>

          {/* Bolt-Style Live Maps Card */}
          <button
            type="button"
            onClick={() => onOpenBoltMap(activeAcceptedDeliveries[0])}
            className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl bg-slate-900 p-5 text-left text-white transition-colors hover:bg-slate-800"
          >
            <div className="flex items-center gap-3.5">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-slate-950">
                <Car className="h-6 w-6" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold">Bolt Live Maps Hub</span>
                  <span className="text-[11px] font-bold text-emerald-400">Live</span>
                </div>
                <p className="mt-0.5 text-xs text-slate-300">
                  গুগল ম্যাপে পিন ফেলে ড্রপঅফ সেট ও লাইভ ট্র্যাক করুন
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-emerald-400" />
          </button>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-center">
              <p className="text-[11px] text-slate-500">Lifetime Spend</p>
              <p className="mt-1 font-mono text-sm font-bold tabular-nums text-slate-900">
                {formatBDT(customer.totalSpent)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-center">
              <p className="text-[11px] text-slate-500">Total Orders</p>
              <p className="mt-1 font-mono text-sm font-bold tabular-nums text-slate-900">
                {customer.totalOrders}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-center">
              <p className="text-[11px] text-slate-500">Points Balance</p>
              <p className="mt-1 font-mono text-sm font-bold tabular-nums text-violet-700">
                {customer.loyaltyPoints} pts
              </p>
            </div>
          </div>

          {/* Store Credit Balance */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <p
                className={`text-sm font-bold ${
                  customer.creditLimit > 0 ? 'text-emerald-800' : 'text-slate-700'
                }`}
              >
                {customer.creditLimit > 0
                  ? 'Store Credit Approved'
                  : 'Store Credit: Disabled'}
              </p>
              <p className="text-xs text-slate-500">
                {customer.creditLimit > 0
                  ? `Approved Limit: ${formatBDT(customer.creditLimit, 0)}`
                  : 'Admin has not enabled credit line'}
              </p>
            </div>
            {customer.totalDue > 0 && (
              <div className="text-right">
                <p className="text-[11px] text-amber-800">Outstanding Due</p>
                <p className="font-mono text-sm font-bold tabular-nums text-amber-700">
                  {formatBDT(customer.totalDue)}
                </p>
              </div>
            )}
          </div>

          {/* Contact & Delivery Details */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">My Personal Details</h2>
              <button
                type="button"
                onClick={onEditProfile}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Profile
              </button>
            </div>
            <dl className="mt-3 space-y-2 text-sm text-slate-700">
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                <dd className="tabular-nums">{customer.phone}</dd>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                <dd>{customer.email}</dd>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                <dd>{customer.address}</dd>
              </div>
              {customer.notes && (
                <div className="flex items-start gap-2.5">
                  <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <dd className="text-xs text-slate-600">{customer.notes}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Quick Interactive Services */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onOpenOffers}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-left transition-colors hover:bg-amber-100/70"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white">
                <Tag className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-amber-950">অফার ও নোটিশ</p>
                <p className="text-[11px] text-amber-800">{offersCount} active offers</p>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenChat}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-violet-200 bg-violet-50 p-3.5 text-left transition-colors hover:bg-violet-100/70"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white">
                <MessageSquare className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-violet-950">Staff Chat</p>
                <p className="text-[11px] text-violet-800">
                  Text & Voice {unreadMessagesCount > 0 ? `(${unreadMessagesCount})` : ''}
                </p>
              </div>
            </button>
          </div>

          {/* Direct Complaint Card */}
          <button
            type="button"
            onClick={onOpenComplaint}
            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-left transition-colors hover:bg-rose-100/70"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-rose-950">
                  অভিযোগ জানান (File Complaint)
                </p>
                <p className="text-xs text-rose-800">
                  পণ্য নষ্ট, ডেলিভারি বা স্টাফ সম্পর্কিত অভিযোগ সরাসরি অ্যাডমিনের কাছে পাঠান
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-rose-600" />
          </button>

          {/* Delivery Rider Dashboard or Application */}
          {customer.isDeliveryPerson ? (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Bike className="h-5 w-5 text-teal-700" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Delivery Rider Dashboard
                    </h3>
                    <p className="text-xs text-slate-500">
                      {customer.vehicleType || 'Motorbike'} ·{' '}
                      {customer.isDeliveryOnline ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleRiderOnline}
                  className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    customer.isDeliveryOnline
                      ? 'bg-emerald-700 text-white'
                      : 'border border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  {customer.isDeliveryOnline ? 'Go Offline' : 'Go Online'}
                </button>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={onSimulateRiderAlarm}
                  className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Simulate Incoming Order
                </button>
                <button
                  type="button"
                  onClick={onOpenRiderRegistration}
                  className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-50"
                >
                  Update Details
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenRiderRegistration}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-left hover:bg-slate-50"
            >
              <div className="flex items-center gap-3">
                <Bike className="h-5 w-5 text-teal-700" />
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Become a Delivery Rider
                  </p>
                  <p className="text-xs text-slate-500">
                    Earn on neighborhood order deliveries
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </button>
          )}
        </div>

        {/* Right Column: Live Tracking, Actions, Saved Cart, Rental, Requests, History */}
        <div className="space-y-5 lg:col-span-7">
          {/* Primary Ordering Actions */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={onOrderProducts}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-teal-700 bg-teal-700 p-5 text-left text-white transition-colors hover:bg-teal-800"
            >
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-6 w-6 shrink-0" />
                <div>
                  <p className="text-base font-bold">Order Store Products</p>
                  <p className="text-xs text-teal-100">
                    Earn points, delivery prep & discounts
                  </p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onOpenRequestProduct}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-teal-200 bg-teal-50 p-5 text-left text-teal-950 transition-colors hover:bg-teal-100/70"
            >
              <div className="flex items-center gap-3">
                <ImagePlus className="h-6 w-6 shrink-0 text-teal-700" />
                <div>
                  <p className="text-base font-bold">Request Any Product</p>
                  <p className="text-xs text-teal-800">
                    Submit product name & photo for sourcing
                  </p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-teal-700" />
            </button>
          </div>

          {/* Live Active Delivery Tracking Hero Cards */}
          {activeAcceptedDeliveries.map((sale) => {
            const ord = sale.order;
            const statusText =
              ord.deliveryStatus === 'ACCEPTED'
                ? 'রাইডার আপনার অর্ডার গ্রহণ করেছেন (পিকআপের পথে)'
                : ord.deliveryStatus === 'PICKED_UP'
                  ? 'শপ থেকে পণ্য সংগ্রহ সম্পন্ন'
                  : 'আপনার ঠিকানার উদ্দেশ্যে দ্রুত রওনা হয়েছেন';
            return (
              <div
                key={ord.id}
                className="rounded-xl border border-sky-300 bg-sky-50/70 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-sky-900">
                    লাইভ ডেলিভারি ট্র্যাকিং সক্রিয়
                  </span>
                  <span className="font-mono text-xs font-semibold text-sky-800">
                    #{ord.invoiceNumber}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white">
                      <Bike className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        রাইডার: {ord.deliveryPersonName}
                      </p>
                      <p className="text-xs font-medium text-sky-800">{statusText}</p>
                    </div>
                  </div>
                  {ord.deliveryPersonPhone && (
                    <a
                      href={`tel:${ord.deliveryPersonPhone}`}
                      aria-label="Call rider"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      <Phone className="h-4 w-4" />
                    </a>
                  )}
                </div>

                <p className="mt-3 text-xs text-slate-700">
                  গন্তব্য: {ord.deliveryAddress || customer.address}
                </p>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenBoltMap(sale)}
                    className="flex-1 cursor-pointer whitespace-nowrap rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    Bolt ম্যাপে লাইভ ট্র্যাক
                  </button>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${ord.deliveryRiderLat},${ord.deliveryRiderLng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-sky-300 bg-white px-3 py-2 text-xs font-semibold text-sky-900 hover:bg-sky-50"
                  >
                    ম্যাপ অ্যাপে পিন
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            );
          })}

          {/* Saved Cart History */}
          {savedCart.length > 0 && (
            <div className="rounded-xl border border-sky-200 bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white">
                    <ShoppingCart className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      পূর্বে নির্বাচিত কার্ট হিস্ট্রি ({savedCart.reduce((s, i) => s + i.quantity, 0)} টি পণ্য)
                    </h3>
                    <p className="text-xs text-slate-500">
                      লগআউটের পূর্বে বাছাই করা পণ্য এখানে সংরক্ষিত আছে
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClearSavedCart}
                  aria-label="Clear saved cart"
                  className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 divide-y divide-slate-100 text-xs">
                {savedCart.map((item) => {
                  const prod = allProducts.find((p) => p.id === item.productId);
                  const unit = item.customPrice ?? prod?.discountedPrice ?? 0;
                  return (
                    <div key={item.productId} className="flex items-center justify-between py-2">
                      <span className="font-medium text-slate-800">
                        <span className="mr-1.5 font-mono font-bold text-sky-700">
                          {item.quantity}x
                        </span>
                        {prod?.name ?? `Product #${item.productId}`}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-slate-900">
                        {formatBDT(unit * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="font-mono text-sm font-bold tabular-nums text-slate-900">
                  মোট: {formatBDT(savedCartTotal)}
                </span>
                <button
                  type="button"
                  onClick={onOrderProducts}
                  className="cursor-pointer rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700"
                >
                  কার্ট চালু রাখুন / অর্ডার করুন
                </button>
              </div>
            </div>
          )}

          {/* Vehicle Rental Section (গাড়ি ভাড়া করুন) */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  গাড়ি ভাড়া করুন (Vehicle Rental)
                </h3>
                <p className="text-xs text-slate-500">
                  Auto Rickshaw, CNG, Private Car & Ambulance booking
                </p>
              </div>
              <span className="font-mono text-xs font-semibold text-teal-700">
                Est. {formatBDT(selectedVehicleObj.rate, 0)}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {VEHICLE_OPTIONS.map((v) => {
                const active = selectedVehicle === v.type;
                return (
                  <button
                    key={v.type}
                    type="button"
                    onClick={() => setSelectedVehicle(v.type)}
                    className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
                      active
                        ? 'border-teal-700 bg-teal-50 text-teal-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-bold">{v.type}</p>
                    <p className="mt-0.5 font-mono text-xs tabular-nums text-slate-600">
                      {formatBDT(v.rate, 0)} · {v.eta}
                    </p>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleBookVehicle} className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                placeholder="Pickup location"
                required
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              />
              <input
                type="text"
                value={dropoff}
                onChange={(e) => setDropoff(e.target.value)}
                placeholder="Dropoff destination"
                required
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer whitespace-nowrap rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Book {selectedVehicle}
              </button>
            </form>

            {rentals.length > 0 && (
              <div className="mt-3 border-t border-slate-100 pt-3">
                <p className="mb-1.5 text-[11px] font-semibold text-slate-500">
                  Recent Rental Bookings
                </p>
                <div className="space-y-1.5 text-xs">
                  {rentals.slice(0, 3).map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between text-slate-700"
                    >
                      <span>
                        <strong>{r.vehicleType}</strong> · {r.pickup} → {r.dropoff}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-teal-700">
                        {formatBDT(r.estimatedFare, 0)} · {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Product Requests Tracker */}
          {productRequests.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  My Product Requests ({productRequests.length})
                </h3>
                <button
                  type="button"
                  onClick={onOpenRequestProduct}
                  className="cursor-pointer text-xs font-semibold text-teal-700 hover:underline"
                >
                  + New Request
                </button>
              </div>
              <div className="mt-3 divide-y divide-slate-100">
                {productRequests.map((req) => (
                  <div key={req.id} className="flex items-start justify-between gap-3 py-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {req.productName}
                      </p>
                      <p className="text-xs text-slate-500">
                        Ref: {req.referenceCode} · Qty: {req.targetQuantity}
                      </p>
                      {req.adminNote && (
                        <p className="mt-1 text-xs font-medium text-teal-800">
                          Note: {req.adminNote}
                        </p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 text-xs font-semibold ${
                        req.status === 'AVAILABLE_IN_STORE'
                          ? 'text-emerald-700'
                          : req.status === 'SOURCING'
                            ? 'text-amber-700'
                            : 'text-indigo-700'
                      }`}
                    >
                      {req.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Delivery Preparation Status */}
          {deliveryPreparedOrders.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-bold text-slate-900">
                Delivery Preparation Status ({deliveryPreparedOrders.length})
              </h3>
              <div className="mt-3 space-y-3">
                {deliveryPreparedOrders.map((sale) => (
                  <div
                    key={sale.order.id}
                    className="rounded-lg border border-slate-200 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">
                        {sale.order.invoiceNumber}
                      </span>
                      <span className="text-xs font-semibold text-sky-700">
                        {sale.order.deliveryPrepStatus.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Packaging: {sale.order.deliveryPackagingType} ·{' '}
                      {sale.order.deliveryAddress || 'Pickup / Counter'}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-700">
                        {sale.order.deliveryPersonName
                          ? `রাইডার: ${sale.order.deliveryPersonName}`
                          : 'রাইডার অপেক্ষমাণ...'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenBoltMap(sale)}
                        className="cursor-pointer rounded-md bg-sky-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-sky-700"
                      >
                        ম্যাপে ট্র্যাক করুন
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* My Order History */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                My Order History ({sales.length})
              </h3>
              <ReceiptText className="h-4 w-4 text-slate-400" />
            </div>

            {sales.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-medium text-slate-700">No orders placed yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Select Order Store Products to place your first order.
                </p>
              </div>
            ) : (
              <div className="mt-3 divide-y divide-slate-100">
                {sales.map((sale) => {
                  const bd = getOrderPaymentBreakdown(sale.order);
                  return (
                    <button
                      key={sale.order.id}
                      type="button"
                      onClick={() => onViewSaleReceipt(sale)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-slate-900">
                            {sale.order.invoiceNumber}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className={`font-semibold ${bd.textClass}`}>{bd.labelEn}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {sale.items.reduce((s, i) => s + i.quantity, 0)} items ·{' '}
                          {formatDateTime(sale.order.timestamp)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className={`font-mono text-sm font-bold tabular-nums ${bd.textClass}`}>
                          {formatBDT(sale.order.totalAmount)}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {sale.order.paymentMethod}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
