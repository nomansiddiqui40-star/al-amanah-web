import { useMemo, useState } from 'react';
import {
  MoreVertical,
  Plus,
  QrCode,
  ReceiptText,
  Search,
  ShoppingBag,
  Trash2,
  Edit3,
  UserCircle,
  X,
  CreditCard,
  TrendingUp,
} from 'lucide-react';
import {
  CustomerEntity,
  CustomerProfitStats,
  DueCollectionEntity,
  formatBDT,
  formatDateTime,
  getCustomerTier,
} from '../types';
import { CustomerAvatar } from './CustomerAvatar';

type FilterTab = 'ALL' | 'TOP_PROFIT' | 'DUE' | 'CREDIT' | 'RECENT_COLLECTIONS';

interface AdminPortalViewProps {
  customers: CustomerEntity[];
  profitStats: CustomerProfitStats[];
  dueCollections: DueCollectionEntity[];
  isAdmin: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenNewCustomer: () => void;
  onOpenScanner: () => void;
  onViewProfile: (customer: CustomerEntity) => void;
  onOrderForCustomer: (customer: CustomerEntity) => void;
  onEditCustomer: (customer: CustomerEntity) => void;
  onDeleteCustomer: (customer: CustomerEntity) => void;
  onCollectDue: (customer: CustomerEntity) => void;
  onOpenQuickCollection: () => void;
  onViewDueReceipt: (collection: DueCollectionEntity) => void;
}

export function AdminPortalView({
  customers,
  profitStats,
  dueCollections,
  isAdmin,
  searchQuery,
  onSearchChange,
  onOpenNewCustomer,
  onOpenScanner,
  onViewProfile,
  onOrderForCustomer,
  onEditCustomer,
  onDeleteCustomer,
  onCollectDue,
  onOpenQuickCollection,
  onViewDueReceipt,
}: AdminPortalViewProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('ALL');
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const profitMap = useMemo(() => {
    const map = new Map<number, CustomerProfitStats>();
    profitStats.forEach((p) => map.set(p.customerId, p));
    return map;
  }, [profitStats]);

  const totalLoyaltyPoints = useMemo(
    () => customers.reduce((sum, c) => sum + c.loyaltyPoints, 0),
    [customers]
  );
  const totalRevenue = useMemo(
    () => customers.reduce((sum, c) => sum + c.totalSpent, 0),
    [customers]
  );
  const totalProfit = useMemo(
    () => profitStats.reduce((sum, p) => sum + p.totalProfit, 0),
    [profitStats]
  );
  const totalOutstandingDue = useMemo(
    () => customers.reduce((sum, c) => sum + c.totalDue, 0),
    [customers]
  );

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = q
      ? customers.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.customerCode.toLowerCase().includes(q) ||
            c.phone.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q)
        )
      : customers;

    switch (activeTab) {
      case 'TOP_PROFIT':
        return [...base].sort(
          (a, b) =>
            (profitMap.get(b.id)?.totalProfit ?? 0) -
            (profitMap.get(a.id)?.totalProfit ?? 0)
        );
      case 'DUE':
        return base.filter((c) => c.totalDue > 0);
      case 'CREDIT':
        return base.filter((c) => c.creditLimit > 0);
      default:
        return base;
    }
  }, [customers, searchQuery, activeTab, profitMap]);

  const effectiveTab = !isAdmin && activeTab === 'TOP_PROFIT' ? 'ALL' : activeTab;

  return (
    <div className="space-y-6">
      {/* Top Portal Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 md:flex-row md:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
            Customer Portal & Self-Order
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Open customer IDs, manage credit limits and dues, view profit margins, or start an order.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewCustomer}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" />
          Open Customer ID
        </button>
      </section>

      {/* Metrics Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Registered Members</p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {customers.length}
            <span className="ml-1 font-sans text-sm font-normal text-slate-500">IDs</span>
          </p>
        </div>

        {isAdmin ? (
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Total Customer Profit (Admin)</p>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-emerald-700">
              +{formatBDT(totalProfit)}
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Total Outstanding Due</p>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-amber-700">
              {formatBDT(totalOutstandingDue)}
            </p>
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Orders Value</p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {formatBDT(totalRevenue)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Loyalty Points</p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {totalLoyaltyPoints.toLocaleString('en-US')}
            <span className="ml-1 font-sans text-sm font-normal text-slate-500">pts</span>
          </p>
        </div>
      </section>

      {/* Search + Scanner + Segmented Filter Bar */}
      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by name, ID code, phone, email..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenScanner}
            title="কাস্টমার আইডি / কার্ড স্ক্যান করুন"
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-teal-600 hover:text-teal-700"
          >
            <QrCode className="h-4 w-4" />
            Scan ID / QR
          </button>
        </div>

        {/* Segmented Filter Controls */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
          <FilterButton
            active={effectiveTab === 'ALL'}
            onClick={() => setActiveTab('ALL')}
            label={`All (${customers.length})`}
          />
          {isAdmin && (
            <FilterButton
              active={effectiveTab === 'TOP_PROFIT'}
              onClick={() => setActiveTab('TOP_PROFIT')}
              label="Highest Profit"
              icon={<TrendingUp className="h-3.5 w-3.5" />}
            />
          )}
          <FilterButton
            active={effectiveTab === 'DUE'}
            onClick={() => setActiveTab('DUE')}
            label={`With Dues (${customers.filter((c) => c.totalDue > 0).length})`}
          />
          <FilterButton
            active={effectiveTab === 'CREDIT'}
            onClick={() => setActiveTab('CREDIT')}
            label={`Credit Active (${customers.filter((c) => c.creditLimit > 0).length})`}
          />
          <FilterButton
            active={effectiveTab === 'RECENT_COLLECTIONS'}
            onClick={() => setActiveTab('RECENT_COLLECTIONS')}
            label={`Recent Collections (${dueCollections.length})`}
            icon={<ReceiptText className="h-3.5 w-3.5" />}
          />
        </div>
      </section>

      {/* Content Area */}
      {effectiveTab === 'RECENT_COLLECTIONS' ? (
        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Recent Due Collections (বাকি আদায়ের তালিকা)
              </h2>
              <p className="text-xs text-slate-500">
                Click any voucher row to view or print the collection receipt.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenQuickCollection}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
            >
              <CreditCard className="h-3.5 w-3.5" />
              Record New Collection
            </button>
          </div>

          {dueCollections.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-700">No due payments collected yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                Record a due collection to generate receipts here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                    <th className="px-5 py-3">Voucher</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Method & Note</th>
                    <th className="px-5 py-3 text-right">Previous Due</th>
                    <th className="px-5 py-3 text-right">Collected</th>
                    <th className="px-5 py-3 text-right">Remaining</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dueCollections.map((col) => {
                    const cust = customers.find((c) => c.id === col.customerId);
                    return (
                      <tr
                        key={col.id}
                        className="transition-colors hover:bg-slate-50"
                      >
                        <td className="px-5 py-3.5">
                          <div className="font-mono text-xs font-semibold text-slate-900">
                            {col.receiptNumber}
                          </div>
                          <div className="text-xs text-slate-500">
                            {formatDateTime(col.timestamp)}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => cust && onViewProfile(cust)}
                            className="cursor-pointer font-semibold text-slate-900 hover:text-teal-700"
                          >
                            {col.customerName}
                          </button>
                          <div className="text-xs text-slate-500">
                            {col.remainingDue <= 0 ? 'Cleared' : 'Partial Settlement'}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="text-xs font-medium text-slate-700">
                            {col.paymentMethod}
                          </div>
                          {col.note && (
                            <div className="max-w-xs truncate text-xs text-slate-500">
                              {col.note}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-600">
                          {formatBDT(col.previousDue)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-sm font-bold tabular-nums text-emerald-700">
                          +{formatBDT(col.amount)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-slate-800">
                          {formatBDT(col.remainingDue)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onViewDueReceipt(col)}
                              className="cursor-pointer whitespace-nowrap text-xs font-semibold text-teal-700 hover:underline"
                            >
                              Voucher
                            </button>
                            {cust && cust.totalDue > 0 && (
                              <button
                                type="button"
                                onClick={() => onCollectDue(cust)}
                                className="cursor-pointer whitespace-nowrap text-xs font-medium text-slate-600 hover:text-slate-900"
                              >
                                Collect More
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : filteredCustomers.length === 0 ? (
        <section className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-900">No Customer IDs found</p>
          <p className="mt-1 text-sm text-slate-500">
            {searchQuery
              ? `No customer matching "${searchQuery}". Try clearing the search or scanning another ID.`
              : 'Anyone can open their customer ID here to get a profile and order products.'}
          </p>
          <button
            type="button"
            onClick={onOpenNewCustomer}
            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" />
            Open Customer ID
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {filteredCustomers.map((customer) => {
            const tier = getCustomerTier(customer.totalSpent);
            const profit = profitMap.get(customer.id);
            const dueStatusLabel =
              customer.totalDue <= 0
                ? 'Paid (বাকি নেই)'
                : customer.totalDue < customer.totalSpent * 0.7 && customer.totalSpent > 0
                  ? `Partial Due: ${formatBDT(customer.totalDue)}`
                  : `Due: ${formatBDT(customer.totalDue)}`;
            const dueTextColor =
              customer.totalDue <= 0
                ? 'text-emerald-700'
                : customer.totalDue < customer.totalSpent * 0.7 && customer.totalSpent > 0
                  ? 'text-amber-700'
                  : 'text-rose-700';

            return (
              <article
                key={customer.id}
                className="relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onViewProfile(customer)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left"
                  >
                    <CustomerAvatar customer={customer} size="md" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <h3 className="truncate text-base font-bold text-slate-900">
                          {customer.name}
                        </h3>
                        <span
                          className="text-xs font-semibold"
                          style={{ color: tier.color }}
                        >
                          {tier.name}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500">
                        <span className="font-mono font-medium text-teal-700">
                          {customer.customerCode}
                        </span>
                        {customer.phone && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{customer.phone}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>

                  <div className="shrink-0 text-right">
                    <span className="font-mono text-sm font-bold tabular-nums text-violet-700">
                      {customer.loyaltyPoints} pts
                    </span>
                    <div className="text-[11px] text-slate-400">Loyalty</div>
                  </div>
                </div>

                {/* Unboxed status metadata line */}
                <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                  <span
                    className={
                      customer.creditLimit > 0
                        ? 'font-medium text-slate-700'
                        : 'text-slate-400'
                    }
                  >
                    {customer.creditLimit > 0
                      ? `Credit Limit: ${formatBDT(customer.creditLimit, 0)}`
                      : 'Credit Disabled'}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className={`font-semibold tabular-nums ${dueTextColor}`}>
                    {dueStatusLabel}
                  </span>
                  {isAdmin && profit && profit.totalOrders > 0 && (
                    <>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-semibold tabular-nums text-emerald-700">
                        Profit: +{formatBDT(profit.totalProfit)} ({profit.profitMarginPercent.toFixed(1)}%)
                      </span>
                    </>
                  )}
                </div>

                <hr className="my-3.5 border-slate-100" />

                {/* Bottom Metrics & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-5">
                    <div>
                      <p className="text-[11px] text-slate-500">Lifetime Spend</p>
                      <p className="font-mono text-sm font-bold tabular-nums text-slate-900">
                        {formatBDT(customer.totalSpent)}
                      </p>
                    </div>
                    {isAdmin && profit && profit.totalOrders > 0 && (
                      <div>
                        <p className="text-[11px] text-emerald-700">Admin Profit</p>
                        <p className="font-mono text-sm font-bold tabular-nums text-emerald-700">
                          +{formatBDT(profit.totalProfit)}
                        </p>
                      </div>
                    )}
                    <div>
                      <p className="text-[11px] text-slate-500">Orders</p>
                      <p className="font-mono text-sm font-semibold tabular-nums text-slate-900">
                        {customer.totalOrders}
                      </p>
                    </div>
                  </div>

                  <div className="relative flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOrderForCustomer(customer)}
                      className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Order Now
                    </button>
                    <button
                      type="button"
                      onClick={() => onViewProfile(customer)}
                      className="cursor-pointer whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
                    >
                      Profile
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId(openMenuId === customer.id ? null : customer.id)
                      }
                      aria-label={`More options for ${customer.name}`}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>

                    {openMenuId === customer.id && (
                      <div
                        className="absolute right-0 top-9 z-20 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
                        onMouseLeave={() => setOpenMenuId(null)}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            onViewProfile(customer);
                          }}
                          className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <UserCircle className="h-4 w-4 text-slate-400" />
                          View Full Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            onCollectDue(customer);
                          }}
                          className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <CreditCard className="h-4 w-4 text-slate-400" />
                          Collect Due
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            onEditCustomer(customer);
                          }}
                          className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Edit3 className="h-4 w-4 text-slate-400" />
                          Edit Details
                        </button>
                        <hr className="my-1 border-slate-100" />
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            onDeleteCustomer(customer);
                          }}
                          className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete Customer ID
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}

function FilterButton({
  active,
  onClick,
  label,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
        active
          ? 'bg-white text-slate-900 shadow-xs'
          : 'text-slate-600 hover:text-slate-900'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
