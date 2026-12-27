import { useRef, useState } from 'react';
import {
  Bike,
  ExternalLink,
  MapPin,
  Mic,
  Navigation,
  Phone,
  Send,
  Tag,
  Upload,
  X,
} from 'lucide-react';
import {
  ChatMessageEntity,
  CustomerEntity,
  DeliveryRiderStatus,
  OfferNotificationEntity,
  SaleWithItems,
  formatBDT,
  formatDateTime,
} from '../types';

function ServiceModal({
  title,
  subtitle,
  onClose,
  dark = false,
  maxWidth = 'max-w-lg',
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  dark?: boolean;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-[1px]">
      <div
        className={`flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-2xl shadow-2xl ${
          dark ? 'bg-slate-950 text-white' : 'bg-white text-slate-900'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div
          className={`flex items-start justify-between gap-4 border-b px-6 py-4 ${
            dark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <div>
            <h2 className="text-lg font-bold">{title}</h2>
            {subtitle && (
              <p className={`mt-0.5 text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={`cursor-pointer rounded-lg p-1.5 ${
              dark
                ? 'text-slate-400 hover:bg-slate-800 hover:text-white'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

/* 1. Offer Notifications Dialog */
export function OffersModal({
  offers,
  onClose,
}: {
  offers: OfferNotificationEntity[];
  onClose: () => void;
}) {
  return (
    <ServiceModal
      title="অফার ও নোটিফিকেশন"
      subtitle={`${offers.length} active store offers and member deals`}
      onClose={onClose}
    >
      <div className="space-y-3">
        {offers.map((offer) => (
          <div
            key={offer.id}
            className="rounded-xl border border-amber-200 bg-amber-50/60 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Tag className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{offer.title}</h3>
                  <p className="mt-1 text-xs text-slate-700">{offer.description}</p>
                  <p className="mt-2 text-[11px] text-amber-900">
                    {offer.category} · Valid until {offer.validUntil}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-md bg-white px-2 py-1 font-mono text-xs font-bold text-amber-900 border border-amber-200">
                {offer.code}
              </span>
            </div>
          </div>
        ))}
      </div>
    </ServiceModal>
  );
}

/* 2. Messaging Hub (Text & Voice) */
export function MessagingHubModal({
  customer,
  messages,
  onSendMessage,
  onClose,
}: {
  customer: CustomerEntity;
  messages: ChatMessageEntity[];
  onSendMessage: (content: string, isVoice?: boolean) => void;
  onClose: () => void;
}) {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text.trim(), false);
    setText('');
  };

  return (
    <ServiceModal
      title="Staff Chat (Text & Voice)"
      subtitle={`Conversation with Al Amanah Desk · ${customer.name}`}
      onClose={onClose}
    >
      <div className="flex h-[52vh] flex-col">
        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <p className="py-12 text-center text-xs text-slate-500">
              Start a conversation with store staff.
            </p>
          ) : (
            messages.map((msg) => {
              const isMe = msg.sender === 'CUSTOMER';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs ${
                      isMe
                        ? 'bg-teal-700 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    {msg.deliveryRefInvoice && (
                      <p
                        className={`mb-1 font-mono text-[10px] font-semibold ${
                          isMe ? 'text-teal-200' : 'text-teal-700'
                        }`}
                      >
                        Ref: {msg.deliveryRefInvoice}
                      </p>
                    )}
                    {msg.isVoiceNote ? (
                      <div className="flex items-center gap-2">
                        <Mic className="h-3.5 w-3.5" />
                        <span>Voice Note ({msg.voiceDuration || '0:08'})</span>
                      </div>
                    ) : (
                      <p>{msg.content}</p>
                    )}
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-slate-400">
                    {msg.senderName} · {formatDateTime(msg.timestamp)}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-3 flex gap-2 border-t border-slate-200 pt-3">
          <button
            type="button"
            title="Send quick voice memo"
            onClick={() => onSendMessage('Voice message recorded', true)}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
          >
            <Mic className="h-4 w-4" />
          </button>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a message to store staff..."
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            <Send className="h-3.5 w-3.5" />
            Send
          </button>
        </form>
      </div>
    </ServiceModal>
  );
}

/* 3. Request Any Product Modal */
export function RequestProductModal({
  onSubmit,
  onClose,
}: {
  onSubmit: (payload: {
    productName: string;
    targetQuantity: number;
    note: string;
    imageUri?: string;
  }) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');
  const [imageUri, setImageUri] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUri(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <ServiceModal
      title="Request Any Product"
      subtitle="Submit product name and photo for express store sourcing"
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          onSubmit({
            productName: name.trim(),
            targetQuantity: Math.max(1, qty),
            note: note.trim(),
            imageUri: imageUri || undefined,
          });
        }}
        className="space-y-4"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Product Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Organic Mustard Oil (1 L)"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Target Quantity
          </label>
          <input
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Number(e.target.value) || 1)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Reference Photo (optional)
          </label>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 py-4 text-xs font-semibold text-slate-600 hover:border-teal-600 hover:text-teal-700"
          >
            <Upload className="h-4 w-4" />
            {imageUri ? 'Photo attached — click to replace' : 'Upload product photo'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
          {imageUri && (
            <img
              src={imageUri}
              alt="Request preview"
              className="mt-2 h-28 w-full rounded-lg object-cover"
            />
          )}
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Brand / Size Notes
          </label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Preferred brand or budget..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
        <div className="flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Submit Request
          </button>
        </div>
      </form>
    </ServiceModal>
  );
}

/* 4. Direct Admin Complaint Modal */
export function ComplaintModal({
  customer,
  onSubmit,
  onClose,
}: {
  customer: CustomerEntity;
  onSubmit: (payload: { category: string; invoiceRef: string; message: string }) => void;
  onClose: () => void;
}) {
  const [category, setCategory] = useState('Damaged Product');
  const [invoiceRef, setInvoiceRef] = useState('');
  const [message, setMessage] = useState('');
  const categories = ['Damaged Product', 'Late Delivery', 'Wrong Billing', 'Staff Behavior'];

  return (
    <ServiceModal
      title="অভিযোগ জানান (File Complaint)"
      subtitle={`Direct Admin Review · ${customer.name}`}
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!message.trim()) return;
          onSubmit({ category, invoiceRef: invoiceRef.trim(), message: message.trim() });
        }}
        className="space-y-4"
      >
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Complaint Category
          </label>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold ${
                  category === cat
                    ? 'bg-rose-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Invoice Number (optional)
          </label>
          <input
            type="text"
            value={invoiceRef}
            onChange={(e) => setInvoiceRef(e.target.value)}
            placeholder="e.g. INV-2026-8841"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-rose-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Complaint Details *
          </label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="আপনার অভিযোগ বিস্তারিত লিখুন..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-rose-600 focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-800"
          >
            Send to Admin
          </button>
        </div>
      </form>
    </ServiceModal>
  );
}

/* 5. Delivery Worker Registration Modal */
export function RiderRegistrationModal({
  customer,
  onSubmit,
  onClose,
}: {
  customer: CustomerEntity;
  onSubmit: (vehicleType: string) => void;
  onClose: () => void;
}) {
  const [vehicleType, setVehicleType] = useState(customer.vehicleType || 'Motorbike');
  const [nid, setNid] = useState('');
  const [contact, setContact] = useState('');

  return (
    <ServiceModal
      title="Delivery Partner Registration"
      subtitle="Register or update your rider profile"
      onClose={onClose}
      maxWidth="max-w-md"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(vehicleType);
        }}
        className="space-y-4"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Vehicle Type
          </label>
          <select
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          >
            <option>Bicycle</option>
            <option>Motorbike</option>
            <option>CNG / Auto</option>
            <option>Mini Van</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            NID Number
          </label>
          <input
            type="text"
            value={nid}
            onChange={(e) => setNid(e.target.value)}
            placeholder="National ID number"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Emergency Contact
          </label>
          <input
            type="tel"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="+880 1XXX-XXXXXX"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Save Rider Profile
          </button>
        </div>
      </form>
    </ServiceModal>
  );
}

/* 6. Bolt-Style Live Delivery Map Tracking Modal */
export function BoltMapsTrackingModal({
  sale,
  onUpdateStatus,
  onClose,
}: {
  sale?: SaleWithItems;
  onUpdateStatus?: (orderId: number, status: DeliveryRiderStatus) => void;
  onClose: () => void;
}) {
  const [dropoffPin, setDropoffPin] = useState(
    sale?.order.deliveryAddress || 'House 14, Road 6, Dhanmondi, Dhaka'
  );
  const steps: { status: DeliveryRiderStatus; label: string }[] = [
    { status: 'ACCEPTED', label: 'Accepted' },
    { status: 'PICKED_UP', label: 'Picked Up' },
    { status: 'ON_THE_WAY', label: 'On The Way' },
    { status: 'DELIVERED', label: 'Delivered' },
  ];
  const currentIdx = sale
    ? Math.max(
        0,
        steps.findIndex((s) => s.status === sale.order.deliveryStatus)
      )
    : 2;

  return (
    <ServiceModal
      title="Bolt Live Maps Hub"
      subtitle={
        sale
          ? `Tracking ${sale.order.invoiceNumber} · Rider ${sale.order.deliveryPersonName || 'Pending'}`
          : 'Live route preview & dropoff pin'
      }
      onClose={onClose}
      dark
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        {/* Stylized Route Visualization Canvas */}
        <div className="relative h-64 w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
          <svg
            viewBox="0 0 640 260"
            className="h-full w-full"
            aria-label="Delivery route visualization"
          >
            {/* Subtle city street grid */}
            <g stroke="#1e293b" strokeWidth="1.5">
              <line x1="0" y1="60" x2="640" y2="60" />
              <line x1="0" y1="130" x2="640" y2="130" />
              <line x1="0" y1="200" x2="640" y2="200" />
              <line x1="110" y1="0" x2="110" y2="260" />
              <line x1="250" y1="0" x2="250" y2="260" />
              <line x1="390" y1="0" x2="390" y2="260" />
              <line x1="520" y1="0" x2="520" y2="260" />
            </g>
            {/* Route path */}
            <path
              d="M 90 190 Q 210 175 260 120 T 535 72"
              fill="none"
              stroke="#00d775"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="8 6"
            />
            {/* Store origin pin */}
            <circle cx="90" cy="190" r="9" fill="#0ea5e9" stroke="#ffffff" strokeWidth="2.5" />
            <text x="64" y="218" fill="#cbd5e1" fontSize="11" fontWeight="600">
              Al Amanah Shop
            </text>
            {/* Rider current position */}
            <circle
              cx={currentIdx >= 3 ? 535 : currentIdx === 2 ? 360 : currentIdx === 1 ? 245 : 150}
              cy={currentIdx >= 3 ? 72 : currentIdx === 2 ? 98 : currentIdx === 1 ? 132 : 178}
              r="11"
              fill="#00d775"
              stroke="#0f172a"
              strokeWidth="3"
            />
            {/* Destination pin */}
            <circle cx="535" cy="72" r="9" fill="#f43f5e" stroke="#ffffff" strokeWidth="2.5" />
            <text x="488" y="52" fill="#fda4af" fontSize="11" fontWeight="600">
              Dropoff Pin
            </text>
          </svg>

          <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-lg bg-slate-950/90 px-3 py-1.5 text-xs text-slate-200 border border-slate-800">
            <Navigation className="h-3.5 w-3.5 text-emerald-400" />
            ETA: {currentIdx >= 3 ? 'Arrived' : currentIdx === 2 ? '8 min' : '15 min'}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {steps.map((s, idx) => (
            <button
              key={s.status}
              type="button"
              onClick={() => sale && onUpdateStatus?.(sale.order.id, s.status)}
              className={`cursor-pointer rounded-lg border px-2 py-2 text-center text-xs font-semibold transition-colors ${
                idx <= currentIdx
                  ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-800 bg-slate-900 text-slate-500 hover:border-slate-700'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
            <MapPin className="h-3.5 w-3.5 text-rose-400" />
            Dropoff Address Pin
          </label>
          <input
            type="text"
            value={dropoffPin}
            onChange={(e) => setDropoffPin(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {sale?.order.deliveryPersonPhone ? (
            <a
              href={`tel:${sale.order.deliveryPersonPhone}`}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
            >
              <Phone className="h-3.5 w-3.5 text-emerald-400" />
              Call {sale.order.deliveryPersonName}
            </a>
          ) : (
            <span className="text-xs text-slate-400">Rider assigned on dispatch</span>
          )}

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(dropoffPin)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300"
          >
            Open in Google Maps
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </ServiceModal>
  );
}

/* 7. Incoming Delivery Order Alarm Modal (for Rider Dashboard) */
export function RiderAlarmModal({
  onAccept,
  onDecline,
}: {
  onAccept: () => void;
  onDecline: () => void;
}) {
  return (
    <ServiceModal
      title="Incoming Delivery Request"
      subtitle="New express grocery drop near Dhanmondi 27"
      onClose={onDecline}
      maxWidth="max-w-sm"
    >
      <div className="space-y-4 text-center">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-teal-50 text-teal-700">
          <Bike className="h-7 w-7" />
        </span>
        <div>
          <p className="font-mono text-sm font-bold text-slate-900">INV-2026-8902</p>
          <p className="mt-1 text-xs text-slate-600">
            Pickup: Al Amanah Super Shop → Road 11, Dhanmondi (1.8 km)
          </p>
          <p className="mt-2 font-mono text-base font-bold text-emerald-700">
            Est. Payout: {formatBDT(85, 0)}
          </p>
        </div>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onDecline}
            className="flex-1 cursor-pointer rounded-lg border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="flex-1 cursor-pointer rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Accept Trip
          </button>
        </div>
      </div>
    </ServiceModal>
  );
}
