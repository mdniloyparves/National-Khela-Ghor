import {MessageCircle, Plus} from 'lucide-react';
import {Product, StoreSettings} from '../types/store';
import {buildSingleProductWhatsAppUrl, formatBdt} from '../utils/format';
import {ProductVisual} from './ProductVisual';

interface ProductCardProps {
  product: Product;
  settings: StoreSettings;
  onQuickView: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({
  product,
  settings,
  onQuickView,
  onQuickAdd,
}: ProductCardProps) {
  const categoryLabel =
    product.category === 'badminton'
      ? 'ব্যাডমিন্টন'
      : product.category === 'cricket'
        ? 'ক্রিকেট'
        : 'ফুটবল';

  const kickerLabel = product.isCombo
    ? `${categoryLabel} · কম্বো অফার`
    : `${categoryLabel} · ${product.material}`;

  const isAvailable = product.inStock && product.stockCount > 0;
  const defaultVariant = product.variants[0]?.label ?? 'স্ট্যান্ডার্ড';
  const whatsappUrl = buildSingleProductWhatsAppUrl(
    settings.whatsappDigits,
    product.name,
    defaultVariant,
    1,
    product.priceBdt,
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onQuickView(product)}
        className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
      >
        <ProductVisual visual={product.visual} />
      </button>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-500 truncate">
              {kickerLabel}
            </span>
            <span
              className={`font-semibold whitespace-nowrap shrink-0 ${
                isAvailable ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              {isAvailable ? 'স্টকে আছে' : 'স্টক শেষ'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="mt-2 block text-left focus-visible:outline-2 focus-visible:outline-emerald-500"
          >
            <h3 className="font-display text-base font-semibold leading-snug text-slate-900 transition-colors group-hover:text-emerald-700">
              {product.name}
            </h3>
          </button>

          <p className="mt-1.5 text-xs leading-relaxed text-slate-500 line-clamp-2">
            {product.shortSpec}
          </p>
        </div>

        <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                {formatBdt(product.priceBdt)}
              </span>
              {product.compareAtBdt &&
                product.compareAtBdt > product.priceBdt && (
                  <span className="font-mono text-xs text-slate-400 line-through tabular-nums">
                    {formatBdt(product.compareAtBdt)}
                  </span>
                )}
            </div>

            <button
              type="button"
              onClick={() => onQuickAdd(product)}
              disabled={!isAvailable}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>কার্টে যোগ করুন</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-900 hover:bg-white"
            >
              এখনই অর্ডার করুন
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>হোয়াটসঅ্যাপে অর্ডার</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
