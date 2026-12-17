import {PackageCheck, Search, X} from 'lucide-react';
import {FormEvent, useEffect, useState} from 'react';
import {
  lookupOrderTrackingById,
  OrderTrackingSummary,
} from '../services/firestoreStore';
import {OrderRecord, OrderStatus} from '../types/store';
import {formatBdt, toBnDigits} from '../utils/format';

interface OrderTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: OrderRecord[];
}

function getStatusColor(status: OrderStatus): string {
  switch (status) {
    case 'ডেলিভার্ড':
      return 'text-emerald-700';
    case 'শিপড':
      return 'text-orange-600';
    case 'কনফার্মড':
      return 'text-emerald-700';
    default:
      return 'text-slate-700';
  }
}

export function OrderTrackerModal({
  isOpen,
  onClose,
  orders,
}: OrderTrackerModalProps) {
  const [queryId, setQueryId] = useState('');
  const [searchedId, setSearchedId] = useState<string | null>(null);
  const [remoteTracking, setRemoteTracking] =
    useState<OrderTrackingSummary | null>(null);
  const [searchingRemote, setSearchingRemote] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredOrders = searchedId
    ? orders.filter((o) =>
        o.orderId.toLowerCase().includes(searchedId.toLowerCase()),
      )
    : orders;

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = queryId.trim().replace(/^#/, '');
    setSearchedId(cleaned || null);
    setRemoteTracking(null);

    if (!cleaned) return;
    const existsLocally = orders.some(
      (o) => o.orderId.toLowerCase() === cleaned.toLowerCase(),
    );
    if (!existsLocally) {
      setSearchingRemote(true);
      try {
        const result = await lookupOrderTrackingById(cleaned);
        setRemoteTracking(result);
      } catch {
        setRemoteTracking(null);
      } finally {
        setSearchingRemote(false);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-tracker-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2
            id="order-tracker-title"
            className="font-display text-lg font-bold text-slate-900"
          >
            অর্ডার ট্র্যাক করুন
          </h2>
          <button
            type="button"
            aria-label="অর্ডার ট্র্যাকার বন্ধ করুন"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSearch(e)} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="অর্ডার আইডি লিখুন (যেমন: NKG-1021)"
              value={queryId}
              onChange={(e) => {
                setQueryId(e.target.value);
                if (!e.target.value.trim()) {
                  setSearchedId(null);
                  setRemoteTracking(null);
                }
              }}
              className="h-11 w-full rounded-lg border border-slate-300 pl-9 pr-3 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={searchingRemote}
            className="h-11 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {searchingRemote ? 'খোঁজা হচ্ছে...' : 'খুঁজুন'}
          </button>
        </form>

        <div className="mt-5 max-h-[340px] space-y-3 overflow-y-auto">
          {filteredOrders.length === 0 && !remoteTracking ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
              <PackageCheck
                className="mx-auto h-8 w-8 text-slate-400"
                aria-hidden="true"
              />
              <p className="mt-2 text-sm font-semibold text-slate-800">
                কোনো অর্ডার পাওয়া যায়নি
              </p>
              <p className="mt-1 text-xs text-slate-500">
                আপনার অর্ডার আইডি (যেমন: NKG-1021 বা NKG-1022) যাচাই করুন।
              </p>
            </div>
          ) : (
            <>
              {remoteTracking && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-slate-900">
                      #{remoteTracking.orderId}
                    </span>
                    <span
                      className={`text-xs font-semibold ${getStatusColor(remoteTracking.status)}`}
                    >
                      অবস্থা: {remoteTracking.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {remoteTracking.district} ·{' '}
                    {toBnDigits(remoteTracking.itemCount)}টি পণ্য
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-xs">
                    <span className="text-slate-500">
                      {remoteTracking.paymentMethod === 'cod'
                        ? 'ক্যাশ অন ডেলিভারি'
                        : remoteTracking.paymentMethod === 'bkash'
                          ? 'বিকাশ'
                          : 'নগদ'}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatBdt(remoteTracking.totalBdt)}
                    </span>
                  </div>
                </div>
              )}

              {filteredOrders.map((order) => (
                <div
                  key={order.orderId}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-slate-900">
                      #{order.orderId}
                    </span>
                    <span
                      className={`text-xs font-semibold ${getStatusColor(order.status)}`}
                    >
                      অবস্থা: {order.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {order.customerName} · {order.district} ·{' '}
                    {toBnDigits(order.items.reduce((s, i) => s + i.quantity, 0))}টি
                    পণ্য
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                    <span className="text-slate-500">
                      {order.paymentMethod === 'cod'
                        ? 'ক্যাশ অন ডেলিভারি'
                        : order.paymentMethod === 'bkash'
                          ? `বিকাশ · ${order.transactionId ?? ''}`
                          : `নগদ · ${order.transactionId ?? ''}`}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatBdt(order.totalBdt)}
                    </span>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
