import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Store,
  Truck,
  X,
} from 'lucide-react';
import {
  CartItem,
  CustomerEntity,
  PAYMENT_METHODS,
  ProductEntity,
  formatBDT,
} from '../types';

interface OrderModalProps {
  customer: CustomerEntity;
  products: ProductEntity[];
  initialCart: CartItem[];
  onClose: () => void;
  onCartChange: (cart: CartItem[]) => void;
  onPlaceOrder: (payload: {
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
  }) => void;
}

const PACKAGING_OPTIONS = [
  'Standard Pack',
  'Eco Paper Box',
  'Thermal Insulated Bag',
  'Gift Wrap',
];

export function OrderModal({
  customer,
  products,
  initialCart,
  onClose,
  onCartChange,
  onPlaceOrder,
}: OrderModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState<CartItem[]>(initialCart);
  const [showCheckout, setShowCheckout] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [packagingType, setPackagingType] = useState(PACKAGING_OPTIONS[0]);
  const [deliveryAddress, setDeliveryAddress] = useState(customer.address);
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [orderNotes, setOrderNotes] = useState('');

  const categories = useMemo(() => {
    const uniq = Array.from(new Set(products.map((p) => p.category)));
    return ['All', ...uniq];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = selectedCategory === 'All' || p.category === selectedCategory;
      const searchOk =
        !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [products, searchQuery, selectedCategory]);

  const updateCart = (next: CartItem[]) => {
    setCart(next);
    onCartChange(next);
  };

  const addItem = (product: ProductEntity) => {
    if (product.stockQuantity <= 0) return;
    const idx = cart.findIndex((c) => c.product.id === product.id);
    if (idx >= 0) {
      if (cart[idx].quantity >= product.stockQuantity) return;
      const next = [...cart];
      next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
      updateCart(next);
    } else {
      updateCart([...cart, { product, quantity: 1 }]);
    }
  };

  const removeItem = (product: ProductEntity) => {
    const idx = cart.findIndex((c) => c.product.id === product.id);
    if (idx < 0) return;
    if (cart[idx].quantity > 1) {
      const next = [...cart];
      next[idx] = { ...next[idx], quantity: next[idx].quantity - 1 };
      updateCart(next);
    } else {
      updateCart(cart.filter((c) => c.product.id !== product.id));
    }
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.discountedPrice * item.quantity,
    0
  );
  const memberDiscount = customer.loyaltyPoints > 50 ? subtotal * 0.05 : 0;
  const tax = Math.max(0, subtotal - memberDiscount) * 0.05;
  const grandTotal = Math.max(0, subtotal - memberDiscount) + tax;
  const totalQty = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-[1px] sm:p-6">
      <div
        className="flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-slate-50 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Customer Self-Order Catalog"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-teal-700">
              <Store className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Customer Ordering: {customer.name}
              </h2>
              <p className="text-xs text-slate-500">
                <span className="font-mono font-semibold text-teal-700">
                  {customer.customerCode}
                </span>{' '}
                · {customer.loyaltyPoints} pts
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close catalog"
            className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        {!showCheckout ? (
          <>
            <div className="space-y-3 border-b border-slate-200 bg-white px-5 py-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search catalog to order..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      selectedCategory === cat
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {filteredProducts.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="text-sm font-semibold text-slate-700">No products found</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Try searching for a different item or category.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredProducts.map((product) => {
                    const inCart = cart.find((c) => c.product.id === product.id);
                    const qty = inCart?.quantity ?? 0;
                    const outOfStock = product.stockQuantity <= 0;

                    return (
                      <div
                        key={product.id}
                        className={`flex flex-col overflow-hidden rounded-xl border bg-white transition-colors ${
                          qty > 0 ? 'border-teal-600 ring-1 ring-teal-600/20' : 'border-slate-200'
                        }`}
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div
                              className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-white"
                              style={{
                                background: `linear-gradient(135deg, ${product.accentColor} 0%, #0f172a 100%)`,
                              }}
                            >
                              <Package className="h-7 w-7 opacity-80" />
                              <span className="text-[11px] font-medium opacity-90">
                                {product.category}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-3.5">
                          <div>
                            <p className="text-[11px] text-slate-500">
                              {product.category}
                              {product.hasActiveOffer && product.effectiveOfferTag && (
                                <span className="font-semibold text-amber-700">
                                  {' '}
                                  · {product.effectiveOfferTag}
                                </span>
                              )}
                            </p>
                            <h3 className="mt-0.5 line-clamp-2 text-sm font-bold text-slate-900">
                              {product.name}
                            </h3>
                            {product.hasWholesalePrice && product.wholesalePrice && (
                              <p className="mt-1 text-[11px] text-sky-700 tabular-nums">
                                Wholesale: {formatBDT(product.wholesalePrice, 0)} (Min{' '}
                                {product.effectiveMinWholesaleQty} {product.unit})
                              </p>
                            )}
                          </div>

                          <div className="mt-3 space-y-2.5">
                            <div className="flex items-baseline justify-between gap-2">
                              <div className="flex items-baseline gap-1.5">
                                <span
                                  className={`font-mono text-sm font-bold tabular-nums ${
                                    product.hasActiveOffer ? 'text-emerald-700' : 'text-slate-900'
                                  }`}
                                >
                                  {formatBDT(product.discountedPrice)}
                                </span>
                                {product.hasActiveOffer && (
                                  <span className="font-mono text-[11px] text-slate-400 line-through tabular-nums">
                                    {formatBDT(product.sellingPrice, 0)}
                                  </span>
                                )}
                              </div>
                              <span
                                className={`text-[11px] ${
                                  outOfStock ? 'font-semibold text-rose-600' : 'text-slate-500'
                                }`}
                              >
                                {outOfStock ? 'Out of stock' : `${product.stockQuantity} left`}
                              </span>
                            </div>

                            {qty > 0 ? (
                              <div className="flex items-center justify-between rounded-lg bg-slate-100 p-1">
                                <button
                                  type="button"
                                  onClick={() => removeItem(product)}
                                  aria-label={`Decrease quantity of ${product.name}`}
                                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-white text-slate-800 shadow-xs hover:bg-slate-50"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="font-mono text-sm font-bold tabular-nums text-slate-900">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => addItem(product)}
                                  disabled={qty >= product.stockQuantity}
                                  aria-label={`Increase quantity of ${product.name}`}
                                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-white text-slate-800 shadow-xs hover:bg-slate-50 disabled:opacity-40"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => addItem(product)}
                                disabled={outOfStock}
                                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-teal-700 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                              >
                                <ShoppingCart className="h-3.5 w-3.5" />
                                Add
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-4">
                <div>
                  <p className="text-xs text-slate-500">{totalQty} items selected</p>
                  <p className="font-mono text-lg font-bold tabular-nums text-slate-900">
                    Total: {formatBDT(grandTotal)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCheckout(true)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  Place Order
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          /* Checkout Step */
          <div className="flex-1 overflow-y-auto p-6">
            <div className="mx-auto max-w-2xl space-y-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Confirm Customer Order</h3>
                <p className="text-xs text-slate-500">
                  Ordering as <strong className="text-slate-900">{customer.name}</strong> (
                  {customer.customerCode})
                </p>
              </div>

              {/* Order Summary */}
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="space-y-2 text-sm">
                  {cart.map((item) => (
                    <div key={item.product.id} className="flex justify-between gap-3">
                      <span className="text-slate-700">
                        {item.quantity}x {item.product.name}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-slate-900">
                        {formatBDT(item.product.discountedPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                  <hr className="my-3 border-slate-100" />
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">{formatBDT(subtotal)}</span>
                  </div>
                  {memberDiscount > 0 && (
                    <div className="flex justify-between text-xs text-emerald-700">
                      <span>Member Loyalty Discount (5%)</span>
                      <span className="font-mono font-semibold tabular-nums">
                        -{formatBDT(memberDiscount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>VAT / Tax (5%)</span>
                    <span className="font-mono tabular-nums">{formatBDT(tax)}</span>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-bold text-slate-900">
                    <span>Grand Total</span>
                    <span className="font-mono tabular-nums text-teal-700">
                      {formatBDT(grandTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h4 className="text-sm font-bold text-slate-900">Payment Method</h4>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {PAYMENT_METHODS.map((method) => (
                    <label
                      key={method}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium ${
                        paymentMethod === method
                          ? 'border-teal-700 bg-teal-50 text-teal-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === method}
                        onChange={() => setPaymentMethod(method)}
                        className="accent-teal-700"
                      />
                      {method}
                    </label>
                  ))}
                </div>
              </div>

              {/* Delivery Preparation Options */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-teal-700" />
                  <h4 className="text-sm font-bold text-slate-900">
                    Delivery Preparation (প্রিপেয়ার ফর ডেলিভারি)
                  </h4>
                </div>
                <p className="text-xs text-slate-600">
                  কাস্টমার অর্ডার পলিসি: পেমেন্ট সম্পন্ন হলে দোকান স্টাফ পণ্য প্রস্তুত করে ডেলিভারি শুরু করবেন।
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Packaging Type
                    </label>
                    <select
                      value={packagingType}
                      onChange={(e) => setPackagingType(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                    >
                      {PACKAGING_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Delivery Address
                    </label>
                    <input
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Delivery Instructions
                  </label>
                  <input
                    type="text"
                    value={deliveryInstructions}
                    onChange={(e) => setDeliveryInstructions(e.target.value)}
                    placeholder="e.g. Call on arrival, leave at gate..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Order Notes / বিশেষ নির্দেশনা
                  </label>
                  <textarea
                    rows={2}
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="জরুরি ডেলিভারি বা বিশেষ প্যাকিং নোট..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCheckout(false)}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Back to Cart
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onPlaceOrder({
                      cart,
                      paymentMethod,
                      subtotal,
                      discount: memberDiscount,
                      tax,
                      grandTotal,
                      packagingType,
                      deliveryAddress,
                      deliveryInstructions,
                      orderNotes,
                    })
                  }
                  className="cursor-pointer rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  পেমেন্ট ও ডেলিভারি অর্ডার নিশ্চিত করুন
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
