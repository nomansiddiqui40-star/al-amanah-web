import { useRef, useState } from 'react';
import { Eye, EyeOff, Link2, Printer, QrCode, Send, Upload, X } from 'lucide-react';
import {
  CUSTOMER_AVATAR_PRESETS,
  CustomerEntity,
  DueCollectionEntity,
  SaleWithItems,
  formatBDT,
  formatDateTime,
  getOrderPaymentBreakdown,
} from '../types';

function ModalShell({
  title,
  subtitle,
  onClose,
  maxWidth = 'max-w-lg',
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
      <div
        className={`flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-2xl bg-white shadow-2xl`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="no-print flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

/* 1. Add / Edit Customer ID Dialog */
export function AddEditCustomerModal({
  initialCustomer,
  isStaffOrAdmin,
  onSave,
  onClose,
}: {
  initialCustomer: CustomerEntity | null;
  isStaffOrAdmin: boolean;
  onSave: (customer: Omit<CustomerEntity, 'id'> & { id?: number }) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initialCustomer?.name ?? '');
  const [phone, setPhone] = useState(initialCustomer?.phone ?? '');
  const [email, setEmail] = useState(initialCustomer?.email ?? '');
  const [address, setAddress] = useState(initialCustomer?.address ?? '');
  const [password, setPassword] = useState(initialCustomer?.password ?? '1234');
  const [showPwd, setShowPwd] = useState(false);
  const [notes, setNotes] = useState(initialCustomer?.notes ?? '');
  const [avatarIndex, setAvatarIndex] = useState(initialCustomer?.avatarIndex ?? 0);
  const [avatarUri, setAvatarUri] = useState(initialCustomer?.avatarUri ?? '');
  const [creditLimit, setCreditLimit] = useState(
    initialCustomer && initialCustomer.creditLimit > 0 ? String(initialCustomer.creditLimit) : ''
  );
  const [generatedCode] = useState(
    () =>
      initialCustomer?.customerCode ||
      `ALAM-CUST-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAvatarUri(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const creditVal = isStaffOrAdmin
      ? Math.max(0, Number(creditLimit) || 0)
      : initialCustomer?.creditLimit ?? 0;

    onSave({
      id: initialCustomer?.id,
      customerCode: generatedCode,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      password: password.trim() || '1234',
      avatarIndex,
      avatarUri,
      loyaltyPoints: initialCustomer?.loyaltyPoints ?? 0,
      totalSpent: initialCustomer?.totalSpent ?? 0,
      totalOrders: initialCustomer?.totalOrders ?? 0,
      creditLimit: creditVal,
      totalDue: initialCustomer?.totalDue ?? 0,
      notes: notes.trim(),
      createdAt: initialCustomer?.createdAt ?? Date.now(),
      isDeliveryPerson: initialCustomer?.isDeliveryPerson,
      isDeliveryOnline: initialCustomer?.isDeliveryOnline,
      vehicleType: initialCustomer?.vehicleType,
    });
  };

  return (
    <ModalShell
      title={
        !initialCustomer
          ? 'Open New Customer ID'
          : !isStaffOrAdmin
            ? 'Edit My Profile (নিজের প্রোফাইল)'
            : 'Edit Customer Profile'
      }
      subtitle={`Customer ID: ${generatedCode}`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">
              Profile Picture / Avatar
            </label>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
            >
              <Upload className="h-3.5 w-3.5" />
              {avatarUri ? 'Change Photo' : 'Upload Photo'}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {CUSTOMER_AVATAR_PRESETS.map((preset, idx) => {
              const selected = avatarIndex === idx && !avatarUri;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setAvatarIndex(idx);
                    setAvatarUri('');
                  }}
                  className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 text-lg transition-transform ${
                    preset.bgClass
                  } ${
                    selected
                      ? `${preset.borderClass} scale-110`
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {preset.emoji}
                </button>
              );
            })}
          </div>
          {avatarUri && (
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-teal-700">Custom photo selected</span>
              <button
                type="button"
                onClick={() => setAvatarUri('')}
                className="cursor-pointer font-semibold text-rose-600 hover:underline"
              >
                Remove Photo
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Customer Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Tanvir Ahmed"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1711-XXXXXX"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@example.com"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Home / Delivery Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House #, Road #, Area, City"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          {isStaffOrAdmin && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Credit Limit (৳) [Admin]
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={creditLimit}
                onChange={(e) => setCreditLimit(e.target.value)}
                placeholder="0 (disabled by default)"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
              />
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Account Password / PIN
            </label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 pr-9 text-sm focus:border-teal-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                aria-label={showPwd ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
              >
                {showPwd ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Preferences & Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Favorite items, delivery window, allergen note..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            {initialCustomer ? 'Save Profile' : 'Open Customer ID'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 2. Profile Picture / Avatar Dialog */
export function ProfilePictureModal({
  customer,
  onSave,
  onClose,
}: {
  customer: CustomerEntity;
  onSave: (avatarUri: string, avatarIndex: number) => void;
  onClose: () => void;
}) {
  const [selectedUri, setSelectedUri] = useState(customer.avatarUri);
  const [selectedIndex, setSelectedIndex] = useState(customer.avatarIndex);
  const [urlInput, setUrlInput] = useState('');
  const [showUrl, setShowUrl] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const preset =
    CUSTOMER_AVATAR_PRESETS[selectedIndex % CUSTOMER_AVATAR_PRESETS.length] ||
    CUSTOMER_AVATAR_PRESETS[0];

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setSelectedUri(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <ModalShell
      title="Customer Profile Picture"
      subtitle={`Set photo or choose avatar icon for ${customer.name}`}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <div className="space-y-5 text-center">
        <div
          className={`mx-auto inline-flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 ${preset.bgClass} ${preset.borderClass}`}
        >
          {selectedUri ? (
            <img
              src={selectedUri}
              alt="Preview"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-4xl">{preset.emoji}</span>
          )}
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-teal-700 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload Photo
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => setShowUrl(!showUrl)}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Link2 className="h-3.5 w-3.5" />
            Web Link
          </button>
        </div>

        {showUrl && (
          <div className="flex gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => urlInput.trim() && setSelectedUri(urlInput.trim())}
              className="cursor-pointer rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white"
            >
              Set
            </button>
          </div>
        )}

        <div className="border-t border-slate-100 pt-4 text-left">
          <p className="mb-2.5 text-xs font-semibold text-slate-700">
            Or choose an avatar icon
          </p>
          <div className="flex flex-wrap gap-2">
            {CUSTOMER_AVATAR_PRESETS.map((p, idx) => {
              const active = selectedIndex === idx && !selectedUri;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedIndex(idx);
                    setSelectedUri('');
                  }}
                  className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 text-xl ${
                    p.bgClass
                  } ${active ? p.borderClass : 'border-slate-200'}`}
                >
                  {p.emoji}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(selectedUri, selectedIndex)}
            className="cursor-pointer rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Save Picture
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 3. Admin Credit Limit Modal */
export function AdminCreditLimitModal({
  customer,
  onSave,
  onClose,
}: {
  customer: CustomerEntity;
  onSave: (limit: number) => void;
  onClose: () => void;
}) {
  const [enabled, setEnabled] = useState(customer.creditLimit > 0);
  const [limitInput, setLimitInput] = useState(
    customer.creditLimit > 0 ? String(customer.creditLimit) : '2000'
  );
  const presets = [500, 1000, 2000, 5000, 10000];
  const effective = enabled ? Math.max(0, Number(limitInput) || 0) : 0;
  const available = Math.max(0, effective - customer.totalDue);

  return (
    <ModalShell
      title="Admin Credit Limit Control"
      subtitle={`${customer.name} (${customer.customerCode})`}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <div
          className={`rounded-xl border p-4 ${
            enabled && effective > 0
              ? 'border-emerald-200 bg-emerald-50/70'
              : 'border-rose-200 bg-rose-50/70'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900">
                {enabled && effective > 0 ? 'Credit Selling Enabled' : 'Credit Selling Disabled'}
              </p>
              <p className="text-xs text-slate-600">
                {enabled && effective > 0
                  ? 'Customer can make purchases on store credit'
                  : 'Default state: No credit sales allowed'}
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="h-5 w-5 accent-teal-700"
              />
            </label>
          </div>

          <hr className="my-3 border-slate-200/70" />
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">Current Outstanding Due:</span>
              <span className="font-mono font-bold tabular-nums text-amber-700">
                {formatBDT(customer.totalDue)}
              </span>
            </div>
            {enabled && effective > 0 && (
              <>
                <div className="flex justify-between">
                  <span className="text-slate-600">New Approved Limit:</span>
                  <span className="font-mono font-bold tabular-nums text-emerald-700">
                    {formatBDT(effective)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Available Remaining Credit:</span>
                  <span className="font-mono font-bold tabular-nums text-slate-900">
                    {formatBDT(available)}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {enabled && (
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Set Approved Credit Limit (৳)
            </label>
            <input
              type="number"
              min="0"
              value={limitInput}
              onChange={(e) => setLimitInput(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setLimitInput(String(p))}
                  className="cursor-pointer rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-slate-700 hover:bg-slate-100"
                >
                  ৳{p}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(effective)}
            className="cursor-pointer rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Save Credit Limit
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 4. Record Due Payment Modal */
export function RecordDuePaymentModal({
  customer,
  onConfirm,
  onClose,
}: {
  customer: CustomerEntity;
  onConfirm: (amount: number, method: string, note: string) => void;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('Cash');
  const [note, setNote] = useState('');
  const methods = ['Cash', 'bKash / Nagad', 'Bank Card', 'Cheque'];
  const parsed = Number(amount) || 0;
  const projected = Math.max(0, customer.totalDue - parsed);

  return (
    <ModalShell
      title="Record Due Collection (বাকি আদায়)"
      subtitle={`Customer: ${customer.name}`}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-4">
          <span className="text-xs font-bold text-amber-900">Total Outstanding Due:</span>
          <span className="font-mono text-lg font-bold tabular-nums text-amber-800">
            {formatBDT(customer.totalDue)}
          </span>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Amount Collected (৳) *
          </label>
          <input
            type="number"
            min="1"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g. 500"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm tabular-nums focus:border-teal-600 focus:outline-none"
          />
          {customer.totalDue > 0 && (
            <button
              type="button"
              onClick={() => setAmount(String(customer.totalDue))}
              className="mt-1.5 cursor-pointer text-xs font-semibold text-teal-700 hover:underline"
            >
              Collect Full Due ({formatBDT(customer.totalDue)})
            </button>
          )}
        </div>

        {parsed > 0 && (
          <div
            className={`flex items-center justify-between rounded-lg border px-3.5 py-2 text-xs font-bold ${
              projected === 0
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            <span>জমার পর অবশিষ্ট বকেয়া:</span>
            <span className="font-mono tabular-nums">{formatBDT(projected)}</span>
          </div>
        )}

        <div>
          <p className="mb-1.5 text-xs font-semibold text-slate-700">Payment Method</p>
          <div className="flex flex-wrap gap-1.5">
            {methods.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold ${
                  method === m
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Note / Memo / Transaction ID
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Cleared via bKash TrxID..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={parsed <= 0}
            onClick={() => onConfirm(parsed, method, note)}
            className="cursor-pointer rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-40"
          >
            Confirm Collection
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 5. Quick Due Collection Dialog */
export function QuickDueCollectionModal({
  customers,
  onSelectCustomer,
  onClose,
}: {
  customers: CustomerEntity[];
  onSelectCustomer: (c: CustomerEntity) => void;
  onClose: () => void;
}) {
  const dueCustomers = customers.filter((c) => c.totalDue > 0);
  return (
    <ModalShell
      title="Record Due Collection"
      subtitle="Select a customer with an outstanding balance"
      onClose={onClose}
      maxWidth="max-w-md"
    >
      {dueCustomers.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-600">
          All customers have cleared their dues.
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {dueCustomers.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectCustomer(c)}
              className="flex w-full cursor-pointer items-center justify-between py-3 text-left hover:bg-slate-50"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">{c.name}</p>
                <p className="font-mono text-xs text-slate-500">{c.customerCode}</p>
              </div>
              <span className="font-mono text-sm font-bold tabular-nums text-rose-700">
                {formatBDT(c.totalDue)}
              </span>
            </button>
          ))}
        </div>
      )}
    </ModalShell>
  );
}

/* 6. Barcode / Customer ID Scanner Modal */
export function BarcodeScannerModal({
  customers,
  onScanned,
  onClose,
}: {
  customers: CustomerEntity[];
  onScanned: (code: string) => void;
  onClose: () => void;
}) {
  const [manual, setManual] = useState('');

  return (
    <ModalShell
      title="কাস্টমার আইডি স্ক্যানার"
      subtitle="গ্রাহকের মেম্বারশিপ কার্ড অথবা কিউআর কোড স্ক্যান করুন"
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-teal-500/60 bg-slate-950 py-10 text-white">
          <QrCode className="h-16 w-16 text-teal-400" />
          <p className="mt-3 text-xs text-slate-300">
            Select a sample member ID below or enter code manually
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (manual.trim()) onScanned(manual.trim());
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            placeholder="e.g. ALAM-CUST-1001"
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-teal-600 focus:outline-none"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            Lookup
          </button>
        </form>

        <div>
          <p className="mb-2 text-xs font-semibold text-slate-600">Quick Scan Sample Cards:</p>
          <div className="flex flex-wrap gap-1.5">
            {customers.slice(0, 4).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onScanned(c.customerCode)}
                className="cursor-pointer rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-800 hover:border-teal-600 hover:text-teal-700"
              >
                {c.customerCode}
              </button>
            ))}
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

/* 7. Sale Receipt Modal */
export function SaleReceiptModal({
  sale,
  isAdmin,
  onSendReceipt,
  onClose,
}: {
  sale: SaleWithItems;
  isAdmin: boolean;
  onSendReceipt?: (message: string) => void;
  onClose: () => void;
}) {
  const bd = getOrderPaymentBreakdown(sale.order);
  const profit = Math.max(
    0,
    sale.items.reduce((s, i) => s + (i.unitPrice - i.costPrice) * i.quantity, 0) -
      sale.order.discountAmount
  );

  return (
    <ModalShell
      title="Order Receipt"
      subtitle={`Invoice ${sale.order.invoiceNumber}`}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <div className="space-y-4 text-sm">
        <div className="border-b border-dashed border-slate-300 pb-3 text-center">
          <p className="text-base font-bold text-slate-900">Al Amanah Super Shop</p>
          <p className="text-xs text-slate-500">Customer Invoice · {formatDateTime(sale.order.timestamp)}</p>
        </div>

        <div className="flex justify-between text-xs">
          <div>
            <p className="text-slate-500">Customer</p>
            <p className="font-semibold text-slate-900">{sale.order.customerName}</p>
          </div>
          <div className="text-right">
            <p className="text-slate-500">Status</p>
            <p className={`font-bold ${bd.textClass}`}>
              {bd.labelEn} ({bd.labelBn})
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 border-y border-slate-200 py-2 text-xs">
          {sale.items.map((item, idx) => (
            <div key={idx} className="flex justify-between gap-3 py-1.5">
              <span className="text-slate-800">
                {item.quantity}x {item.productName}
              </span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {formatBDT(item.unitPrice * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-1 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums">{formatBDT(sale.order.subtotal)}</span>
          </div>
          {sale.order.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Discount</span>
              <span className="font-mono tabular-nums">-{formatBDT(sale.order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-600">
            <span>VAT / Tax</span>
            <span className="font-mono tabular-nums">{formatBDT(sale.order.taxAmount)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
            <span>Total ({sale.order.paymentMethod})</span>
            <span className="font-mono tabular-nums">{formatBDT(sale.order.totalAmount)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Paid Amount</span>
            <span className="font-mono font-semibold tabular-nums text-emerald-700">
              {formatBDT(sale.order.paidAmount)}
            </span>
          </div>
          {bd.dueAmount > 0 && (
            <div className="flex justify-between text-rose-700">
              <span>Due on Invoice</span>
              <span className="font-mono font-bold tabular-nums">{formatBDT(bd.dueAmount)}</span>
            </div>
          )}
        </div>

        {isAdmin && (
          <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
            <span className="font-semibold">Admin Order Profit</span>
            <span className="font-mono font-bold tabular-nums">+{formatBDT(profit)}</span>
          </div>
        )}

        <div className="no-print flex flex-wrap justify-end gap-2 pt-2">
          {onSendReceipt && (
            <button
              type="button"
              onClick={() =>
                onSendReceipt(
                  `Receipt ${sale.order.invoiceNumber}: Total ${formatBDT(
                    sale.order.totalAmount
                  )} (${bd.labelEn}). Thank you for shopping with Al Amanah Super Shop!`
                )
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Send className="h-3.5 w-3.5" />
              Send in Chat
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Receipt
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 8. Due Collection Voucher Modal */
export function DueReceiptModal({
  collection,
  onClose,
}: {
  collection: DueCollectionEntity;
  onClose: () => void;
}) {
  return (
    <ModalShell
      title="Due Collection Voucher"
      subtitle={`Voucher ${collection.receiptNumber}`}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <div className="space-y-4 text-sm">
        <div className="border-b border-dashed border-slate-300 pb-3 text-center">
          <p className="text-base font-bold text-slate-900">Al Amanah Super Shop</p>
          <p className="text-xs text-slate-500">
            বাকি আদায়ের রশিদ · {formatDateTime(collection.timestamp)}
          </p>
        </div>

        <dl className="space-y-2 text-xs">
          <div className="flex justify-between">
            <dt className="text-slate-500">Customer Name</dt>
            <dd className="font-semibold text-slate-900">{collection.customerName}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Payment Method</dt>
            <dd className="font-semibold text-slate-900">{collection.paymentMethod}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-500">Previous Due (পূর্বের বাকি)</dt>
            <dd className="font-mono tabular-nums text-slate-700">
              {formatBDT(collection.previousDue)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-emerald-700">
            <dt>Collected Now (জমা)</dt>
            <dd className="font-mono tabular-nums">+{formatBDT(collection.amount)}</dd>
          </div>
          <div className="flex justify-between text-xs font-bold text-slate-900">
            <dt>Remaining Due (অবশিষ্ট)</dt>
            <dd className="font-mono tabular-nums">{formatBDT(collection.remainingDue)}</dd>
          </div>
          {collection.note && (
            <div className="rounded-lg bg-slate-50 p-2.5 text-slate-600">
              Note: {collection.note}
            </div>
          )}
        </dl>

        <div className="no-print flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Voucher
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
