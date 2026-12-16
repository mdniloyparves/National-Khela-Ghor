import {Check, MessageCircle, Minus, Plus, Truck, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Product, StoreSettings} from '../types/store';
import {
  buildSingleProductWhatsAppUrl,
  formatBdt,
  toBnDigits,
} from '../utils/format';
import {ProductVisual} from './ProductVisual';

interface ProductModalProps {
  product: Product | null;
  settings: StoreSettings;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    variantId: string,
    variantLabel: string,
    unitPriceBdt: number,
    quantity: number,
  ) => void;
  onOrderNowCod: (
    product: Product,
    variantId: string,
    variantLabel: string,
    unitPriceBdt: number,
    quantity: number,
  ) => void;
}

export function ProductModal({
  product,
  settings,
  onClose,
  onAddToCart,
  onOrderNowCod,
}: ProductModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeView, setActiveView] = useState<'studio' | 'zoom' | 'blueprint'>(
    'studio',
  );

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? '');
      setQuantity(1);
      setActiveView('studio');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const unitPrice = product.priceBdt + (activeVariant?.priceDelta ?? 0);
  const isAvailable = product.inStock && product.stockCount > 0;

  const whatsappUrl = buildSingleProductWhatsAppUrl(
    settings.whatsappDigits,
    product.name,
    activeVariant?.label ?? 'স্ট্যান্ডার্ড',
    quantity,
    unitPrice,
  );

  const handleAdd = () => {
    if (!activeVariant || !isAvailable) return;
    onAddToCart(
      product,
      activeVariant.id,
      activeVariant.label,
      unitPrice,
      quantity,
    );
    onClose();
  };

  const handleOrderNow = () => {
    if (!activeVariant || !isAvailable) return;
    onOrderNowCod(
      product,
      activeVariant.id,
      activeVariant.label,
      unitPrice,
      quantity,
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="পণ্যের বিবরণ বন্ধ করুন"
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Multi-View Product Gallery */}
          <div className="flex flex-col justify-between bg-slate-100 p-5 md:col-span-6">
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              {activeView === 'studio' && (
                <ProductVisual visual={product.visual} />
              )}

              {activeView === 'zoom' && (
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <div className="h-full w-full scale-125 transition-transform duration-300">
                    <ProductVisual visual={product.visual} />
                  </div>
                  <div className="pointer-events-none absolute bottom-3 left-3 rounded bg-slate-900/85 px-2.5 py-1 text-[11px] font-medium text-white">
                    ক্লোজ-আপ ভিউ · {product.material}
                  </div>
                </div>
              )}

              {activeView === 'blueprint' && (
                <div className="flex aspect-[4/3] w-full flex-col justify-between bg-slate-900 p-6 text-white">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span className="font-mono text-xs text-emerald-400">
                      {product.sku}
                    </span>
                    <span className="text-xs text-slate-400">
                      {product.material}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 py-2">
                    {product.specs.map((spec) => (
                      <div key={spec.label}>
                        <p className="text-[11px] text-slate-400">
                          {spec.label}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-white">
                          {spec.value}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-slate-800 pt-3 text-xs text-slate-300">
                    {settings.address} · ৪৮ ঘণ্টায় সারা বাংলাদেশে ডেলিভারি
                  </div>
                </div>
              )}
            </div>

            {/* Thumbnail View Switcher */}
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              {[
                {id: 'studio' as const, label: 'মূল ছবি'},
                {id: 'zoom' as const, label: 'ক্লোজ-আপ'},
                {id: 'blueprint' as const, label: 'বিবরণী চার্ট'},
              ].map((view) => {
                const isSelected = activeView === view.id;
                return (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => setActiveView(view.id)}
                    className={`min-h-[40px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {view.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-700">
                  {product.brandStyle}
                </span>
                <span aria-hidden="true">·</span>
                <span>{product.material}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-400">{product.sku}</span>
              </div>

              <h2
                id="pdp-modal-title"
                className="mt-2 font-display text-2xl font-bold text-slate-900 [text-wrap:balance]"
              >
                {product.name}
              </h2>

              <p className="mt-1 text-sm font-medium text-emerald-700">
                {product.localContext}
              </p>

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {formatBdt(unitPrice)}
                </span>
                {product.compareAtBdt &&
                  product.compareAtBdt > product.priceBdt && (
                    <span className="font-mono text-sm text-slate-400 line-through tabular-nums">
                      {formatBdt(
                        product.compareAtBdt +
                          (activeVariant?.priceDelta ?? 0),
                      )}
                    </span>
                  )}
                <span
                  className={`text-xs font-semibold ${
                    isAvailable ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {isAvailable
                    ? `স্টকে আছে (${toBnDigits(product.stockCount)}টি প্রস্তুত)`
                    : 'স্টক শেষ'}
                </span>
              </div>

              <p className="mt-3.5 text-sm leading-relaxed text-slate-600">
                {product.description}
              </p>

              {/* Variant / Size / Weight Selector */}
              <div className="mt-5">
                <label className="block text-xs font-semibold text-slate-600">
                  সাইজ / ওজন / ধরন নির্বাচন করুন
                </label>
                <div className="mt-2 flex flex-col gap-2">
                  {product.variants.map((variant) => {
                    const isSelected = variant.id === activeVariant?.id;
                    const variantPrice =
                      product.priceBdt + (variant.priceDelta ?? 0);
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`flex min-h-[42px] items-center justify-between rounded-lg border px-3.5 py-2 text-left text-sm transition-colors ${
                          isSelected
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'
                        }`}
                      >
                        <span className="flex items-center gap-2 font-medium">
                          {isSelected && (
                            <Check
                              className="h-4 w-4 text-emerald-400 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span>{variant.label}</span>
                        </span>
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            isSelected ? 'text-emerald-300' : 'text-slate-500'
                          }`}
                        >
                          {formatBdt(variantPrice)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Specifications Table */}
              <div className="mt-5 border-t border-slate-100 pt-4">
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  {product.specs.map((spec) => (
                    <div key={spec.label}>
                      <dt className="text-slate-400">{spec.label}</dt>
                      <dd className="mt-0.5 font-medium text-slate-800">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Purchase Actions */}
            <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-5">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-11 items-center rounded-lg border border-slate-200 bg-slate-50">
                  <button
                    type="button"
                    aria-label="পরিমাণ কমান"
                    disabled={!isAvailable}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="inline-flex h-11 w-10 items-center justify-center text-slate-700 hover:text-slate-950 disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums text-slate-900">
                    {toBnDigits(quantity)}
                  </span>
                  <button
                    type="button"
                    aria-label="পরিমাণ বাড়ান"
                    disabled={!isAvailable}
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stockCount, q + 1))
                    }
                    className="inline-flex h-11 w-10 items-center justify-center text-slate-700 hover:text-slate-950 disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={handleAdd}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap"
                >
                  <span>কার্টে যোগ করুন</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatBdt(unitPrice * quantity)}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={handleOrderNow}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 text-xs sm:text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 whitespace-nowrap"
                >
                  <Truck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>এখনই অর্ডার করুন (COD)</span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-11 items-center justify-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-50 px-4 text-xs sm:text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>হোয়াটসঅ্যাপে অর্ডার করুন</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
