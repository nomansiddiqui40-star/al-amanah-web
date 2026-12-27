import { useEffect, useMemo, useState } from 'react';
import {
  Menu,
  Plus,
  ShieldCheck,
  Store,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_COMPLAINTS,
  INITIAL_CUSTOMERS,
  INITIAL_DUE_COLLECTIONS,
  INITIAL_MESSAGES,
  INITIAL_OFFERS,
  INITIAL_PRODUCTS,
  INITIAL_PRODUCT_REQUESTS,
  INITIAL_RENTALS,
  INITIAL_SALES,
  INITIAL_SAVED_CARTS,
} from './data/seedData';
import {
  AppRole,
  CartItem,
  ChatMessageEntity,
  ComplaintEntity,
  CustomerEntity,
  DeliveryRiderStatus,
  DueCollectionEntity,
  ProductRequestEntity,
  RentalBookingEntity,
  SaleWithItems,
  SavedCartItem,
  computeProfitStats,
  formatBDT,
} from './types';
import { AdminPortalView } from './components/AdminPortalView';
import {
  AdminCustomerProfileDrawer,
  CustomerPersonalProfileView,
} from './components/CustomerProfileView';
import { OrderModal } from './components/OrderModal';
import {
  AddEditCustomerModal,
  AdminCreditLimitModal,
  BarcodeScannerModal,
  DueReceiptModal,
  ProfilePictureModal,
  QuickDueCollectionModal,
  RecordDuePaymentModal,
  SaleReceiptModal,
} from './components/ActionModals';
import {
  BoltMapsTrackingModal,
  ComplaintModal,
  MessagingHubModal,
  OffersModal,
  RequestProductModal,
  RiderAlarmModal,
  RiderRegistrationModal,
} from './components/CustomerServiceModals';

const STORAGE_KEY = 'al_amanah_portal_state_v1';

interface PersistedState {
  customers: CustomerEntity[];
  sales: SaleWithItems[];
  dueCollections: DueCollectionEntity[];
  productRequests: ProductRequestEntity[];
  complaints: ComplaintEntity[];
  messages: ChatMessageEntity[];
  savedCarts: Record<number, SavedCartItem[]>;
  rentals: RentalBookingEntity[];
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.customers) && parsed.customers.length > 0) {
        return {
          customers: parsed.customers,
          sales: Array.isArray(parsed.sales) ? parsed.sales : INITIAL_SALES,
          dueCollections: Array.isArray(parsed.dueCollections)
            ? parsed.dueCollections
            : INITIAL_DUE_COLLECTIONS,
          productRequests: Array.isArray(parsed.productRequests)
            ? parsed.productRequests
            : INITIAL_PRODUCT_REQUESTS,
          complaints: Array.isArray(parsed.complaints)
            ? parsed.complaints
            : INITIAL_COMPLAINTS,
          messages: Array.isArray(parsed.messages) ? parsed.messages : INITIAL_MESSAGES,
          savedCarts: parsed.savedCarts ?? INITIAL_SAVED_CARTS,
          rentals: Array.isArray(parsed.rentals) ? parsed.rentals : INITIAL_RENTALS,
        };
      }
    }
  } catch {
    // Fallback to initial state if storage is unreadable
  }
  return {
    customers: INITIAL_CUSTOMERS,
    sales: INITIAL_SALES,
    dueCollections: INITIAL_DUE_COLLECTIONS,
    productRequests: INITIAL_PRODUCT_REQUESTS,
    complaints: INITIAL_COMPLAINTS,
    messages: INITIAL_MESSAGES,
    savedCarts: INITIAL_SAVED_CARTS,
    rentals: INITIAL_RENTALS,
  };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [role, setRole] = useState<AppRole>('ADMIN');
  const [activeCustomerId, setActiveCustomerId] = useState<number>(
    () => state.customers[0]?.id ?? 1
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Modal / Drawer states
  const [drawerCustomerId, setDrawerCustomerId] = useState<number | null>(null);
  const [orderCustomerId, setOrderCustomerId] = useState<number | null>(null);
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerEntity | null>(null);
  const [photoTargetCustomer, setPhotoTargetCustomer] = useState<CustomerEntity | null>(null);
  const [creditTargetCustomer, setCreditTargetCustomer] = useState<CustomerEntity | null>(null);
  const [dueTargetCustomer, setDueTargetCustomer] = useState<CustomerEntity | null>(null);
  const [showQuickCollection, setShowQuickCollection] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [receiptSale, setReceiptSale] = useState<SaleWithItems | null>(null);
  const [receiptDue, setReceiptDue] = useState<DueCollectionEntity | null>(null);

  // Customer service modals
  const [showOffers, setShowOffers] = useState(false);
  const [chatCustomerId, setChatCustomerId] = useState<number | null>(null);
  const [requestCustomerId, setRequestCustomerId] = useState<number | null>(null);
  const [complaintCustomerId, setComplaintCustomerId] = useState<number | null>(null);
  const [riderRegCustomerId, setRiderRegCustomerId] = useState<number | null>(null);
  const [boltMapSale, setBoltMapSale] = useState<SaleWithItems | null | undefined>(undefined);
  const [showRiderAlarm, setShowRiderAlarm] = useState(false);

  const products = INITIAL_PRODUCTS;
  const offers = INITIAL_OFFERS;
  const isAdmin = role === 'ADMIN';
  const isStaffOrAdmin = role === 'ADMIN' || role === 'STAFF';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const notify = (msg: string) => setToast(msg);

  const profitStats = useMemo(
    () => computeProfitStats(state.customers, state.sales),
    [state.customers, state.sales]
  );

  const activeCustomer =
    state.customers.find((c) => c.id === activeCustomerId) ?? state.customers[0];
  const drawerCustomer =
    drawerCustomerId !== null
      ? state.customers.find((c) => c.id === drawerCustomerId) ?? null
      : null;
  const orderCustomer =
    orderCustomerId !== null
      ? state.customers.find((c) => c.id === orderCustomerId) ?? null
      : null;

  const initialCartForOrder: CartItem[] = useMemo(() => {
    if (!orderCustomer) return [];
    const saved = state.savedCarts[orderCustomer.id] ?? [];
    return saved
      .map((s) => {
        const prod = products.find((p) => p.id === s.productId);
        return prod ? { product: prod, quantity: s.quantity } : null;
      })
      .filter((x): x is CartItem => x !== null);
  }, [orderCustomer, state.savedCarts, products]);

  // CRUD handlers
  const handleSaveCustomer = (data: Omit<CustomerEntity, 'id'> & { id?: number }) => {
    if (data.id) {
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === data.id ? { ...c, ...data, id: data.id } : c
        ),
      }));
      notify(`Updated profile for ${data.name}`);
    } else {
      const nextId = Math.max(0, ...state.customers.map((c) => c.id)) + 1;
      const newCust: CustomerEntity = { ...data, id: nextId };
      setState((prev) => ({
        ...prev,
        customers: [newCust, ...prev.customers],
      }));
      setDrawerCustomerId(nextId);
      notify(`Opened new Customer ID ${newCust.customerCode}`);
    }
    setShowAddEditModal(false);
    setEditingCustomer(null);
  };

  const handleDeleteCustomer = (customer: CustomerEntity) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.filter((c) => c.id !== customer.id),
    }));
    if (drawerCustomerId === customer.id) setDrawerCustomerId(null);
    notify(`Removed ${customer.name}`);
  };

  const handleSavePhoto = (customerId: number, avatarUri: string, avatarIndex: number) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, avatarUri, avatarIndex } : c
      ),
    }));
    setPhotoTargetCustomer(null);
    notify('Profile picture updated');
  };

  const handleSaveCreditLimit = (customerId: number, limit: number) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, creditLimit: limit } : c
      ),
    }));
    setCreditTargetCustomer(null);
    notify(
      limit > 0
        ? `Approved credit limit set to ${formatBDT(limit, 0)}`
        : 'Store credit disabled'
    );
  };

  const handleRecordDueCollection = (
    customer: CustomerEntity,
    amount: number,
    method: string,
    note: string
  ) => {
    const previousDue = customer.totalDue;
    const remainingDue = Math.max(0, previousDue - amount);
    const col: DueCollectionEntity = {
      id: Date.now(),
      receiptNumber: `DUE-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      customerId: customer.id,
      customerName: customer.name,
      amount,
      previousDue,
      remainingDue,
      paymentMethod: method,
      note: note.trim(),
      timestamp: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customer.id ? { ...c, totalDue: remainingDue } : c
      ),
      dueCollections: [col, ...prev.dueCollections],
    }));
    setDueTargetCustomer(null);
    setReceiptDue(col);
    notify(`Collected ${formatBDT(amount)} from ${customer.name}`);
  };

  const handlePlaceOrder = (
    customer: CustomerEntity,
    payload: {
      cart: CartItem[];
      paymentMethod: string;
      subtotal: number;
      discount: number;
      tax: number;
      grandTotal: number;
      packagingType: string;
      deliveryAddress: string;
      deliveryInstructions: string;
      orderNotes: string;
    }
  ) => {
    const isCredit = payload.paymentMethod === 'Store Credit';
    const paidAmount = isCredit ? 0 : payload.grandTotal;
    const newDue = isCredit ? customer.totalDue + payload.grandTotal : customer.totalDue;
    const earnedPoints = Math.max(5, Math.floor(payload.grandTotal / 25));
    const invoiceNum = `INV-${new Date().getFullYear()}-${Math.floor(8900 + Math.random() * 1000)}`;

    const newSale: SaleWithItems = {
      order: {
        id: Date.now(),
        invoiceNumber: invoiceNum,
        customerId: customer.id,
        customerName: customer.name,
        timestamp: Date.now(),
        subtotal: payload.subtotal,
        discountAmount: payload.discount,
        taxAmount: payload.tax,
        totalAmount: payload.grandTotal,
        paidAmount,
        paymentMethod: payload.paymentMethod,
        status: 'COMPLETED',
        notes: payload.orderNotes,
        customerPreviousDue: customer.totalDue,
        customerCurrentDue: newDue,
        isPreparedForDelivery: true,
        deliveryPrepStatus: 'PREPARING',
        deliveryPackagingType: payload.packagingType,
        deliveryAddress: payload.deliveryAddress,
        deliveryInstructions: payload.deliveryInstructions,
        deliveryPersonName: 'Rakibul Islam',
        deliveryPersonPhone: '+880 1700-445566',
        deliveryStatus: 'ACCEPTED',
        deliveryRiderLat: 23.7465,
        deliveryRiderLng: 90.376,
      },
      items: payload.cart.map((c) => ({
        productId: c.product.id,
        productName: c.product.name,
        quantity: c.quantity,
        unitPrice: c.product.discountedPrice,
        costPrice: c.product.costPrice,
      })),
    };

    setState((prev) => {
      const nextCarts = { ...prev.savedCarts };
      delete nextCarts[customer.id];
      return {
        ...prev,
        sales: [newSale, ...prev.sales],
        savedCarts: nextCarts,
        customers: prev.customers.map((c) =>
          c.id === customer.id
            ? {
                ...c,
                totalSpent: c.totalSpent + payload.grandTotal,
                totalOrders: c.totalOrders + 1,
                loyaltyPoints: c.loyaltyPoints + earnedPoints,
                totalDue: newDue,
              }
            : c
        ),
      };
    });

    setOrderCustomerId(null);
    setReceiptSale(newSale);
    notify(`Order ${invoiceNum} placed (+${earnedPoints} pts)`);
  };

  const handleSendChat = (
    customerId: number,
    sender: 'CUSTOMER' | 'STAFF',
    content: string,
    isVoice?: boolean,
    invoiceRef?: string
  ) => {
    const cust = state.customers.find((c) => c.id === customerId);
    const msg: ChatMessageEntity = {
      id: Date.now(),
      customerId,
      sender,
      senderName: sender === 'STAFF' ? 'Al Amanah Desk' : cust?.name ?? 'Customer',
      content,
      isVoiceNote: isVoice,
      voiceDuration: isVoice ? '0:07' : undefined,
      deliveryRefInvoice: invoiceRef,
      timestamp: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, msg],
    }));
  };

  const handleSubmitRequest = (
    customerId: number,
    payload: { productName: string; targetQuantity: number; note: string; imageUri?: string }
  ) => {
    const req: ProductRequestEntity = {
      id: Date.now(),
      customerId,
      referenceCode: `REQ-${Math.floor(4100 + Math.random() * 5800)}`,
      productName: payload.productName,
      targetQuantity: payload.targetQuantity,
      status: 'SUBMITTED',
      adminNote: payload.note,
      imageUri: payload.imageUri,
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      productRequests: [req, ...prev.productRequests],
    }));
    setRequestCustomerId(null);
    notify(`Product request ${req.referenceCode} submitted`);
  };

  const handleSubmitComplaint = (
    customer: CustomerEntity,
    payload: { category: string; invoiceRef: string; message: string }
  ) => {
    const comp: ComplaintEntity = {
      id: Date.now(),
      customerId: customer.id,
      customerName: customer.name,
      category: payload.category,
      invoiceRef: payload.invoiceRef,
      message: payload.message,
      status: 'OPEN',
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      complaints: [comp, ...prev.complaints],
    }));
    setComplaintCustomerId(null);
    notify('Complaint sent directly to Admin');
  };

  const handleUpdateDeliveryStatus = (orderId: number, status: DeliveryRiderStatus) => {
    setState((prev) => ({
      ...prev,
      sales: prev.sales.map((s) =>
        s.order.id === orderId
          ? {
              ...s,
              order: {
                ...s.order,
                deliveryStatus: status,
                deliveryPrepStatus:
                  status === 'DELIVERED' ? 'DELIVERED' : 'OUT_FOR_DELIVERY',
              },
            }
          : s
      ),
    }));
    notify(`Delivery status updated to ${status.replace(/_/g, ' ')}`);
  };

  const handleCreateRental = (
    booking: Omit<RentalBookingEntity, 'id' | 'timestamp' | 'status'>
  ) => {
    const newBooking: RentalBookingEntity = {
      ...booking,
      id: Date.now(),
      status: 'REQUESTED',
      timestamp: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      rentals: [newBooking, ...prev.rentals],
    }));
    notify(`${booking.vehicleType} booking submitted`);
  };

  const liveBoltSale =
    boltMapSale && boltMapSale !== null
      ? state.sales.find((s) => s.order.id === boltMapSale.order.id) ?? boltMapSale
      : undefined;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center gap-2.5 px-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
            <Store className="h-4 w-4" />
          </span>
          <span className="text-sm font-bold tracking-tight text-slate-900">
            Al Amanah Shop
          </span>
        </div>

        <div className="space-y-1">
          <p className="px-2 pb-1 text-xs font-semibold text-slate-400">
            Portal Mode
          </p>
          <RoleNavItem
            active={role === 'ADMIN'}
            onClick={() => {
              setRole('ADMIN');
              setMobileMenuOpen(false);
            }}
            icon={<ShieldCheck className="h-4 w-4" />}
            label="Admin CRM"
          />
          <RoleNavItem
            active={role === 'STAFF'}
            onClick={() => {
              setRole('STAFF');
              setMobileMenuOpen(false);
            }}
            icon={<Users className="h-4 w-4" />}
            label="Staff Counter"
          />
          <RoleNavItem
            active={role === 'CUSTOMER'}
            onClick={() => {
              setRole('CUSTOMER');
              setMobileMenuOpen(false);
            }}
            icon={<UserCheck className="h-4 w-4" />}
            label="Customer View"
          />
        </div>

        {role === 'CUSTOMER' && (
          <div className="space-y-1.5 border-t border-slate-200 pt-4">
            <label
              htmlFor="active-customer-select"
              className="block px-2 text-xs font-semibold text-slate-500"
            >
              Preview As Member
            </label>
            <select
              id="active-customer-select"
              value={activeCustomer?.id ?? ''}
              onChange={(e) => setActiveCustomerId(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-teal-600 focus:outline-none"
            >
              {state.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.customerCode})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="space-y-1 border-t border-slate-200 pt-4 text-xs text-slate-600">
          <div className="flex justify-between px-2 py-1">
            <span>Open Complaints</span>
            <span className="font-mono font-semibold tabular-nums text-rose-700">
              {state.complaints.length}
            </span>
          </div>
          <div className="flex justify-between px-2 py-1">
            <span>Item Requests</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900">
              {state.productRequests.length}
            </span>
          </div>
          <div className="flex justify-between px-2 py-1">
            <span>Rental Trips</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900">
              {state.rentals.length}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          localStorage.removeItem(STORAGE_KEY);
          const fresh = loadState();
          setState(fresh);
          notify('Sample workspace data reset');
        }}
        className="w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
      >
        Reset Demo Data
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-3 rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contract (3 clean zones) */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-8 border-b border-slate-200 bg-white/95 px-4 py-3.5 backdrop-blur-xs lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="cursor-pointer rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="whitespace-nowrap shrink-0 text-base font-bold tracking-tight text-slate-900">
              Al Amanah Super Shop
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <button
              type="button"
              onClick={() => setRole('ADMIN')}
              className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 pb-0.5 transition-colors ${
                role === 'ADMIN'
                  ? 'border-teal-700 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => setRole('STAFF')}
              className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 pb-0.5 transition-colors ${
                role === 'STAFF'
                  ? 'border-teal-700 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Staff
            </button>
            <button
              type="button"
              onClick={() => setRole('CUSTOMER')}
              className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 pb-0.5 transition-colors ${
                role === 'CUSTOMER'
                  ? 'border-teal-700 text-slate-900'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => setShowOffers(true)}
              className="cursor-pointer whitespace-nowrap shrink-0 border-b-2 border-transparent pb-0.5 hover:text-slate-900"
            >
              Offers
            </button>
          </nav>

          <button
            type="button"
            onClick={() => {
              if (role === 'CUSTOMER' && activeCustomer) {
                setOrderCustomerId(activeCustomer.id);
              } else {
                setEditingCustomer(null);
                setShowAddEditModal(true);
              }
            }}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
          >
            <Plus className="h-3.5 w-3.5" />
            {role === 'CUSTOMER' ? 'Order Now' : 'Open ID'}
          </button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-6 lg:p-8">
          {isStaffOrAdmin ? (
            <AdminPortalView
              customers={state.customers}
              profitStats={profitStats}
              dueCollections={state.dueCollections}
              isAdmin={isAdmin}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onOpenNewCustomer={() => {
                setEditingCustomer(null);
                setShowAddEditModal(true);
              }}
              onOpenScanner={() => setShowScanner(true)}
              onViewProfile={(c) => setDrawerCustomerId(c.id)}
              onOrderForCustomer={(c) => setOrderCustomerId(c.id)}
              onEditCustomer={(c) => {
                setEditingCustomer(c);
                setShowAddEditModal(true);
              }}
              onDeleteCustomer={handleDeleteCustomer}
              onCollectDue={(c) => setDueTargetCustomer(c)}
              onOpenQuickCollection={() => setShowQuickCollection(true)}
              onViewDueReceipt={(col) => setReceiptDue(col)}
            />
          ) : activeCustomer ? (
            <CustomerPersonalProfileView
              customer={activeCustomer}
              sales={state.sales.filter((s) => s.order.customerId === activeCustomer.id)}
              allProducts={products}
              savedCart={state.savedCarts[activeCustomer.id] ?? []}
              productRequests={state.productRequests.filter(
                (r) => r.customerId === activeCustomer.id
              )}
              offersCount={offers.length}
              unreadMessagesCount={
                state.messages.filter(
                  (m) => m.customerId === activeCustomer.id && m.sender === 'STAFF'
                ).length
              }
              rentals={state.rentals.filter((r) => r.customerId === activeCustomer.id)}
              onOrderProducts={() => setOrderCustomerId(activeCustomer.id)}
              onEditProfile={() => {
                setEditingCustomer(activeCustomer);
                setShowAddEditModal(true);
              }}
              onChangePhoto={() => setPhotoTargetCustomer(activeCustomer)}
              onOpenOffers={() => setShowOffers(true)}
              onOpenChat={() => setChatCustomerId(activeCustomer.id)}
              onOpenComplaint={() => setComplaintCustomerId(activeCustomer.id)}
              onOpenRequestProduct={() => setRequestCustomerId(activeCustomer.id)}
              onOpenBoltMap={(sale) => setBoltMapSale(sale ?? null)}
              onOpenRiderRegistration={() => setRiderRegCustomerId(activeCustomer.id)}
              onToggleRiderOnline={() => {
                setState((prev) => ({
                  ...prev,
                  customers: prev.customers.map((c) =>
                    c.id === activeCustomer.id
                      ? { ...c, isDeliveryOnline: !c.isDeliveryOnline }
                      : c
                  ),
                }));
                notify(
                  activeCustomer.isDeliveryOnline ? 'You are now offline' : 'You are now online'
                );
              }}
              onSimulateRiderAlarm={() => setShowRiderAlarm(true)}
              onClearSavedCart={() => {
                setState((prev) => {
                  const next = { ...prev.savedCarts };
                  delete next[activeCustomer.id];
                  return { ...prev, savedCarts: next };
                });
                notify('Saved cart cleared');
              }}
              onViewSaleReceipt={(sale) => setReceiptSale(sale)}
              onCreateRental={handleCreateRental}
              onSwitchToAdmin={() => setRole('ADMIN')}
            />
          ) : null}
        </main>
      </div>

      {/* Admin Slide-over Customer Profile Drawer */}
      {drawerCustomer && (
        <AdminCustomerProfileDrawer
          customer={drawerCustomer}
          sales={state.sales.filter((s) => s.order.customerId === drawerCustomer.id)}
          dueCollections={state.dueCollections.filter(
            (d) => d.customerId === drawerCustomer.id
          )}
          isAdmin={isAdmin}
          onClose={() => setDrawerCustomerId(null)}
          onOrderProducts={() => setOrderCustomerId(drawerCustomer.id)}
          onRequestProduct={() => setRequestCustomerId(drawerCustomer.id)}
          onEditProfile={() => {
            setEditingCustomer(drawerCustomer);
            setShowAddEditModal(true);
          }}
          onChangePhoto={() => setPhotoTargetCustomer(drawerCustomer)}
          onOpenCreditLimit={() => setCreditTargetCustomer(drawerCustomer)}
          onCollectDue={() => setDueTargetCustomer(drawerCustomer)}
          onViewSaleReceipt={(sale) => setReceiptSale(sale)}
          onViewDueReceipt={(col) => setReceiptDue(col)}
        />
      )}

      {/* Self-Order Catalog Modal */}
      {orderCustomer && (
        <OrderModal
          customer={orderCustomer}
          products={products}
          initialCart={initialCartForOrder}
          onClose={() => setOrderCustomerId(null)}
          onCartChange={(cart) => {
            setState((prev) => ({
              ...prev,
              savedCarts: {
                ...prev.savedCarts,
                [orderCustomer.id]: cart.map((c) => ({
                  productId: c.product.id,
                  quantity: c.quantity,
                })),
              },
            }));
          }}
          onPlaceOrder={(payload) => handlePlaceOrder(orderCustomer, payload)}
        />
      )}

      {/* Action Modals */}
      {showAddEditModal && (
        <AddEditCustomerModal
          initialCustomer={editingCustomer}
          isStaffOrAdmin={isStaffOrAdmin}
          onSave={handleSaveCustomer}
          onClose={() => {
            setShowAddEditModal(false);
            setEditingCustomer(null);
          }}
        />
      )}

      {photoTargetCustomer && (
        <ProfilePictureModal
          customer={photoTargetCustomer}
          onSave={(uri, idx) => handleSavePhoto(photoTargetCustomer.id, uri, idx)}
          onClose={() => setPhotoTargetCustomer(null)}
        />
      )}

      {creditTargetCustomer && (
        <AdminCreditLimitModal
          customer={creditTargetCustomer}
          onSave={(limit) => handleSaveCreditLimit(creditTargetCustomer.id, limit)}
          onClose={() => setCreditTargetCustomer(null)}
        />
      )}

      {dueTargetCustomer && (
        <RecordDuePaymentModal
          customer={dueTargetCustomer}
          onConfirm={(amount, method, note) =>
            handleRecordDueCollection(dueTargetCustomer, amount, method, note)
          }
          onClose={() => setDueTargetCustomer(null)}
        />
      )}

      {showQuickCollection && (
        <QuickDueCollectionModal
          customers={state.customers}
          onSelectCustomer={(c) => {
            setShowQuickCollection(false);
            setDueTargetCustomer(c);
          }}
          onClose={() => setShowQuickCollection(false)}
        />
      )}

      {showScanner && (
        <BarcodeScannerModal
          customers={state.customers}
          onScanned={(code) => {
            setSearchQuery(code);
            setShowScanner(false);
            notify(`Filtered by scanned ID ${code}`);
          }}
          onClose={() => setShowScanner(false)}
        />
      )}

      {receiptSale && (
        <SaleReceiptModal
          sale={receiptSale}
          isAdmin={isAdmin}
          onSendReceipt={
            isStaffOrAdmin
              ? (message) => {
                  handleSendChat(
                    receiptSale.order.customerId,
                    'STAFF',
                    message,
                    false,
                    receiptSale.order.invoiceNumber
                  );
                  notify('Receipt sent to customer chat');
                }
              : undefined
          }
          onClose={() => setReceiptSale(null)}
        />
      )}

      {receiptDue && (
        <DueReceiptModal collection={receiptDue} onClose={() => setReceiptDue(null)} />
      )}

      {/* Customer Service Modals */}
      {showOffers && <OffersModal offers={offers} onClose={() => setShowOffers(false)} />}

      {chatCustomerId !== null && (
        <MessagingHubModal
          customer={
            state.customers.find((c) => c.id === chatCustomerId) ?? activeCustomer
          }
          messages={state.messages.filter((m) => m.customerId === chatCustomerId)}
          onSendMessage={(content, isVoice) =>
            handleSendChat(chatCustomerId, 'CUSTOMER', content, isVoice)
          }
          onClose={() => setChatCustomerId(null)}
        />
      )}

      {requestCustomerId !== null && (
        <RequestProductModal
          onSubmit={(payload) => handleSubmitRequest(requestCustomerId, payload)}
          onClose={() => setRequestCustomerId(null)}
        />
      )}

      {complaintCustomerId !== null && (
        <ComplaintModal
          customer={
            state.customers.find((c) => c.id === complaintCustomerId) ?? activeCustomer
          }
          onSubmit={(payload) => {
            const target =
              state.customers.find((c) => c.id === complaintCustomerId) ?? activeCustomer;
            handleSubmitComplaint(target, payload);
          }}
          onClose={() => setComplaintCustomerId(null)}
        />
      )}

      {riderRegCustomerId !== null && (
        <RiderRegistrationModal
          customer={
            state.customers.find((c) => c.id === riderRegCustomerId) ?? activeCustomer
          }
          onSubmit={(vehicleType) => {
            setState((prev) => ({
              ...prev,
              customers: prev.customers.map((c) =>
                c.id === riderRegCustomerId
                  ? {
                      ...c,
                      isDeliveryPerson: true,
                      isDeliveryOnline: true,
                      vehicleType,
                    }
                  : c
              ),
            }));
            setRiderRegCustomerId(null);
            notify('Delivery rider profile activated');
          }}
          onClose={() => setRiderRegCustomerId(null)}
        />
      )}

      {boltMapSale !== undefined && (
        <BoltMapsTrackingModal
          sale={liveBoltSale}
          onUpdateStatus={handleUpdateDeliveryStatus}
          onClose={() => setBoltMapSale(undefined)}
        />
      )}

      {showRiderAlarm && (
        <RiderAlarmModal
          onAccept={() => {
            setShowRiderAlarm(false);
            notify('Delivery trip INV-2026-8902 accepted');
          }}
          onDecline={() => setShowRiderAlarm(false)}
        />
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-[70] rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

function RoleNavItem({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors ${
        active
          ? 'bg-teal-50 text-teal-800'
          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
