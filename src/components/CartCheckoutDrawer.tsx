import {
  ArrowLeft,
  CheckCircle2,
  Download,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {FormEvent, useEffect, useState} from 'react';
import {BANGLADESH_DISTRICTS, DELIVERY_RATES} from '../data/products';
import {
  CartItem,
  DeliveryZone,
  OrderRecord,
  PaymentMethod,
  StoreSettings,
} from '../types/store';
import {
  buildCartWhatsAppUrl,
  formatBdt,
  generateInvoiceText,
  isValidBdPhone,
  toBnDigits,
} from '../utils/format';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  initialStep: 'cart' | 'checkout';
  settings: StoreSettings;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onOrderPlaced: (order: OrderRecord) => void;
}

export function CartCheckoutDrawer({
  isOpen,
  initialStep,
  settings,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onOrderPlaced,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'receipt'>('cart');
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('outside');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('মাগুরা (শালিখা / চতুর বাড়িয়া বাজার)');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [transactionId, setTransactionId] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(
    null,
  );

  useEffect(() => {
    if (isOpen) {
      if (items.length > 0) {
        setStep(initialStep);
        if (initialStep === 'checkout') {
          setPaymentMethod('cod');
        }
      } else if (step !== 'receipt') {
        setStep('cart');
      }
    }
  }, [isOpen, initialStep]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotalBdt = items.reduce(
    (sum, item) => sum + item.unitPriceBdt * item.quantity,
    0,
  );

  const deliveryFeeBdt =
    items.length === 0
      ? 0
      : deliveryZone === 'dhaka'
        ? DELIVERY_RATES.dhaka
        : deliveryZone === 'pickup'
          ? DELIVERY_RATES.pickup
          : DELIVERY_RATES.outside;

  const totalBdt = subtotalBdt + deliveryFeeBdt;

  const zoneLabel =
    deliveryZone === 'dhaka'
      ? 'ঢাকার ভেতরে'
      : deliveryZone === 'pickup'
        ? 'শোরুম পিকআপ (মাগুরা)'
        : 'ঢাকার বাইরে';

  const cartWhatsappUrl = buildCartWhatsAppUrl(
    settings.whatsappDigits,
    items,
    subtotalBdt,
    deliveryFeeBdt,
    totalBdt,
    zoneLabel,
  );

  const handleDistrictChange = (selectedDistrict: string) => {
    setDistrict(selectedDistrict);
    if (selectedDistrict === 'ঢাকা মেট্রো') {
      setDeliveryZone('dhaka');
    } else if (selectedDistrict.includes('মাগুরা')) {
      setDeliveryZone('outside');
    } else {
      setDeliveryZone('outside');
    }
  };

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (customerName.trim().length < 2) {
      setFormError('অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।');
      return;
    }
    if (!isValidBdPhone(phone)) {
      setFormError(
        'সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।',
      );
      return;
    }
    if (address.trim().length < 6) {
      setFormError(
        'অনুগ্রহ করে গ্রাম/বাড়ি, রাস্তা ও এলাকার সম্পূর্ণ ঠিকানা লিখুন।',
      );
      return;
    }
    if (
      (paymentMethod === 'bkash' || paymentMethod === 'nagad') &&
      transactionId.trim().length < 5
    ) {
      setFormError(
        `${paymentMethod === 'bkash' ? 'বিকাশ' : 'নগদ'} ট্রানজেকশন আইডি (TrxID) লিখুন।`,
      );
      return;
    }

    const orderNum = Math.floor(1000 + Math.random() * 9000);
    const newOrder: OrderRecord = {
      orderId: `NKG-${orderNum}`,
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      phone: phone.trim(),
      district,
      address: address.trim(),
      deliveryZone,
      paymentMethod,
      transactionId:
        paymentMethod === 'cod' ? undefined : transactionId.trim().toUpperCase(),
      items: [...items],
      subtotalBdt,
      deliveryFeeBdt,
      totalBdt,
      status: 'পেন্ডিং',
    };

    onOrderPlaced(newOrder);
    setConfirmedOrder(newOrder);
    setTransactionId('');
    setStep('receipt');
  };

  const handleDownloadInvoice = () => {
    if (!confirmedOrder) return;
    const text = generateInvoiceText(confirmedOrder, settings);
    const blob = new Blob([text], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${confirmedOrder.orderId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const resetAndClose = () => {
    setStep('cart');
    setConfirmedOrder(null);
    setFormError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-[2px] print:bg-white print:static print:block"
      role="dialog"
      aria-modal="true"
      aria-label="আপনার কার্ট ও চেকআউট"
      onClick={resetAndClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl print:max-w-none print:shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 print:hidden">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                aria-label="কার্টে ফিরে যান"
                onClick={() => {
                  setStep('cart');
                  setFormError('');
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-bold text-slate-900">
              {step === 'cart'
                ? 'আপনার কার্ট'
                : step === 'checkout'
                  ? 'অর্ডার ও ডেলিভারি তথ্য'
                  : 'অর্ডার কনফার্ম হয়েছে'}
            </h2>
          </div>

          <button
            type="button"
            aria-label="কার্ট বন্ধ করুন"
            onClick={resetAndClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step 1: Cart Items */}
        {step === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <p className="mt-4 font-display text-base font-semibold text-slate-900">
                    আপনার কার্ট বর্তমানে খালি
                  </p>
                  <p className="mt-1 max-w-xs text-sm text-slate-500">
                    অর্ডার করতে ব্যাডমিন্টন র‍্যাকেট, শাটলকক, ক্রিকেট ব্যাট বা
                    ফুটবল কার্টে যোগ করুন।
                  </p>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="mt-6 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    পণ্য দেখুন
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <li
                      key={`${item.productId}-${item.variantId}`}
                      className="flex items-start justify-between gap-4 py-4"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-400">
                          {item.categoryLabel}
                        </p>
                        <h3 className="mt-0.5 text-sm font-semibold text-slate-900">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.variantLabel}
                        </p>

                        <div className="mt-3 flex items-center gap-3">
                          <div className="inline-flex h-8 items-center rounded-md border border-slate-200 bg-white">
                            <button
                              type="button"
                              aria-label="পরিমাণ কমান"
                              onClick={() =>
                                onUpdateQty(item.productId, item.variantId, -1)
                              }
                              className="inline-flex h-8 w-8 items-center justify-center text-slate-600 hover:text-slate-950"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums text-slate-900">
                              {toBnDigits(item.quantity)}
                            </span>
                            <button
                              type="button"
                              aria-label="পরিমাণ বাড়ান"
                              onClick={() =>
                                onUpdateQty(item.productId, item.variantId, 1)
                              }
                              className="inline-flex h-8 w-8 items-center justify-center text-slate-600 hover:text-slate-950"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            aria-label={`${item.name} বাদ দিন`}
                            onClick={() =>
                              onRemoveItem(item.productId, item.variantId)
                            }
                            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>বাদ দিন</span>
                          </button>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {formatBdt(item.unitPriceBdt * item.quantity)}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
                          প্রতিটি {formatBdt(item.unitPriceBdt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-slate-200 bg-slate-50 px-6 py-5">
                <div className="mb-4">
                  <span className="block text-xs font-semibold text-slate-600">
                    ডেলিভারি এলাকা নির্বাচন করুন
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDeliveryZone('dhaka');
                        setDistrict('ঢাকা মেট্রো');
                      }}
                      className={`min-h-[38px] rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                        deliveryZone === 'dhaka'
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      ঢাকার ভেতরে (৳ ৭০)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeliveryZone('outside');
                        if (district === 'ঢাকা মেট্রো') setDistrict('যশোর');
                      }}
                      className={`min-h-[38px] rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                        deliveryZone === 'outside'
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      সারা বাংলাদেশ (৳ ১৩০)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeliveryZone('pickup');
                        setDistrict('মাগুরা (শালিখা / চতুর বাড়িয়া বাজার)');
                      }}
                      className={`min-h-[38px] rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                        deliveryZone === 'pickup'
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      শোরুম পিকআপ (৳ ০)
                    </button>
                  </div>
                </div>

                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <dt>মোট মূল্য</dt>
                    <dd className="font-mono font-medium text-slate-900 tabular-nums">
                      {formatBdt(subtotalBdt)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <dt>ডেলিভারি চার্জ ({zoneLabel})</dt>
                    <dd className="font-mono font-medium text-slate-900 tabular-nums">
                      {formatBdt(deliveryFeeBdt)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                    <dt>সর্বমোট</dt>
                    <dd className="font-mono tabular-nums">
                      {formatBdt(totalBdt)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 space-y-2">
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="flex h-11 w-full items-center justify-center rounded-lg bg-emerald-500 px-5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
                  >
                    চেকআউট করুন
                  </button>

                  <a
                    href={cartWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-emerald-600 bg-emerald-50 px-4 text-xs sm:text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>হোয়াটসঅ্যাপে অর্ডার কনফার্ম করুন</span>
                  </a>
                </div>
              </div>
            )}
          </>
        )}

        {/* Step 2: 1-Page Checkout Form */}
        {step === 'checkout' && (
          <form
            onSubmit={handleSubmitOrder}
            className="flex flex-1 flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-4 px-6 py-5">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                >
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  আপনার পূর্ণ নাম
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  placeholder="যেমন: তানভীর আহমেদ"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-semibold text-slate-700"
                >
                  মোবাইল নম্বর (১১ ডিজিট)
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  placeholder="017XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-district"
                  className="block text-xs font-semibold text-slate-700"
                >
                  জেলা নির্বাচন করুন
                </label>
                <select
                  id="checkout-district"
                  value={district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  {BANGLADESH_DISTRICTS.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold text-slate-700"
                >
                  সম্পূর্ণ ঠিকানা
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  required
                  placeholder="গ্রাম/বাড়ি নং, রোড ও এলাকার নাম লিখুন"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              {/* Payment Method */}
              <div>
                <span className="block text-xs font-semibold text-slate-700">
                  পেমেন্ট পদ্ধতি (ক্যাশ অন ডেলিভারি / বিকাশ / নগদ)
                </span>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[
                    {id: 'cod' as const, label: 'ক্যাশ অন ডেলিভারি'},
                    {id: 'bkash' as const, label: 'বিকাশ'},
                    {id: 'nagad' as const, label: 'নগদ'},
                  ].map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className={`min-h-[42px] rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${
                        paymentMethod === method.id
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {method.label}
                    </button>
                  ))}
                </div>

                {paymentMethod !== 'cod' && (
                  <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                    <p className="font-medium text-slate-900">
                      আমাদের {paymentMethod === 'bkash' ? 'বিকাশ' : 'নগদ'}{' '}
                      নম্বরে {formatBdt(totalBdt)} পাঠান:{' '}
                      <span className="font-mono font-semibold text-emerald-700">
                        {settings.phoneDisplay}
                      </span>
                    </p>
                    <label
                      htmlFor="trx-id"
                      className="mt-2 block text-[11px] font-semibold text-slate-600"
                    >
                      ট্রানজেকশন আইডি (TrxID) লিখুন
                    </label>
                    <input
                      id="trx-id"
                      type="text"
                      required
                      placeholder="যেমন: BK9X44201A"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-xs uppercase text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-6 py-5">
              <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
                <span>
                  মোট মূল্য ({toBnDigits(items.reduce((s, i) => s + i.quantity, 0))}টি পণ্য)
                </span>
                <span className="font-mono tabular-nums">
                  {formatBdt(subtotalBdt)}
                </span>
              </div>
              <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                <span>ডেলিভারি চার্জ ({zoneLabel})</span>
                <span className="font-mono tabular-nums">
                  {formatBdt(deliveryFeeBdt)}
                </span>
              </div>
              <div className="mb-3 flex items-center justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
                <span>সর্বমোট</span>
                <span className="font-mono tabular-nums">
                  {formatBdt(totalBdt)}
                </span>
              </div>
              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center rounded-lg bg-orange-500 px-5 text-sm font-semibold text-slate-950 transition-colors hover:bg-orange-400"
              >
                অর্ডার নিশ্চিত করুন · {formatBdt(totalBdt)}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Order Confirmation & Bengali Invoice */}
        {step === 'receipt' && confirmedOrder && (
          <div className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-6">
            <div>
              <div className="flex items-center gap-3">
                <CheckCircle2
                  className="h-8 w-8 text-emerald-600 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-mono text-xs font-semibold text-emerald-700">
                    অর্ডার #{confirmedOrder.orderId} সফলভাবে সম্পন্ন হয়েছে
                  </p>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {settings.storeNameBn} — ইনভয়েস
                  </h3>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                <div className="mb-3 border-b border-slate-200 pb-2 text-xs text-slate-600">
                  <p className="font-bold text-slate-900">
                    {settings.storeNameBn} ({settings.storeNameEn})
                  </p>
                  <p>প্রোপ্রাইটর: {settings.proprietorName}</p>
                  <p>{settings.address}</p>
                  <p className="font-mono">ফোন ও হোয়াটসঅ্যাপ: {settings.phoneDisplay}</p>
                </div>

                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">অর্ডার আইডি</dt>
                    <dd className="font-mono font-bold text-slate-900">
                      #{confirmedOrder.orderId}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">ক্রেতার নাম</dt>
                    <dd className="font-semibold text-slate-900">
                      {confirmedOrder.customerName}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">মোবাইল নম্বর</dt>
                    <dd className="font-mono text-slate-900">
                      {confirmedOrder.phone}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">জেলা</dt>
                    <dd className="font-medium text-slate-900 text-right">
                      {confirmedOrder.district}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500 shrink-0">ঠিকানা</dt>
                    <dd className="text-right text-slate-700">
                      {confirmedOrder.address}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">পেমেন্ট পদ্ধতি</dt>
                    <dd className="font-medium text-slate-900">
                      {confirmedOrder.paymentMethod === 'cod'
                        ? 'ক্যাশ অন ডেলিভারি'
                        : confirmedOrder.paymentMethod === 'bkash'
                          ? `বিকাশ (${confirmedOrder.transactionId})`
                          : `নগদ (${confirmedOrder.transactionId})`}
                    </dd>
                  </div>
                </dl>

                {/* Itemized Lines */}
                <div className="mt-3 border-t border-slate-200 pt-3">
                  <p className="text-[11px] font-semibold text-slate-500">
                    অর্ডারকৃত পণ্যসমূহ
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {confirmedOrder.items.map((item) => (
                      <li
                        key={`${item.productId}-${item.variantId}`}
                        className="flex justify-between gap-3 text-slate-700"
                      >
                        <span className="truncate">
                          {item.name} ×{toBnDigits(item.quantity)}
                        </span>
                        <span className="font-mono font-medium text-slate-900 tabular-nums shrink-0">
                          {formatBdt(item.unitPriceBdt * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <dl className="mt-3 space-y-1 border-t border-slate-200 pt-3 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <dt>মোট মূল্য</dt>
                    <dd className="font-mono tabular-nums">
                      {formatBdt(confirmedOrder.subtotalBdt)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <dt>ডেলিভারি চার্জ</dt>
                    <dd className="font-mono tabular-nums">
                      {formatBdt(confirmedOrder.deliveryFeeBdt)}
                    </dd>
                  </div>
                  <div className="flex justify-between pt-1 text-sm font-bold text-slate-900">
                    <dt>সর্বমোট</dt>
                    <dd className="font-mono tabular-nums">
                      {formatBdt(confirmedOrder.totalBdt)}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Invoice Print / Download Controls */}
              <div className="mt-4 grid grid-cols-2 gap-2.5 print:hidden">
                <button
                  type="button"
                  onClick={handlePrintInvoice}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>ইনভয়েস প্রিন্ট করুন</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadInvoice}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>ইনভয়েস ডাউনলোড</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={resetAndClose}
              className="mt-6 flex h-11 w-full items-center justify-center rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800 print:hidden"
            >
              আরও পণ্য দেখুন
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
