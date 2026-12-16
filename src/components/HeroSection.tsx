import {ArrowRight, MessageCircle, Phone} from 'lucide-react';
import {useState} from 'react';
import {HERO_IMAGE_PATH} from '../data/products';
import {CategoryId, StoreSettings} from '../types/store';

interface HeroSectionProps {
  settings: StoreSettings;
  onShopNow: () => void;
  onSelectCategory: (category: CategoryId, combosOnly?: boolean) => void;
}

export function HeroSection({
  settings,
  onShopNow,
  onSelectCategory,
}: HeroSectionProps) {
  const [heroImgError, setHeroImgError] = useState(false);

  const jumpToCombos = () => {
    onSelectCategory('all', true);
    const el = document.getElementById('combos');
    if (el) el.scrollIntoView({behavior: 'smooth'});
  };

  const whatsappUrl = `https://wa.me/${settings.whatsappDigits.replace(
    /[^\d]/g,
    '',
  )}?text=${encodeURIComponent(
    'আসসালামু আলাইকুম ন্যাশনাল খেলা ঘর! আমি আপনাদের ক্রীড়া সামগ্রী সম্পর্কে জানতে চাই।',
  )}`;

  return (
    <section
      id="top"
      className="border-b border-slate-800 bg-slate-900 text-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-sm font-medium tracking-wide text-emerald-400">
                {settings.storeNameBn} ({settings.storeNameEn}) · {settings.address}
              </p>

              <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-5xl lg:leading-[1.15]">
                খেলার মাঠ ও টার্ফের সেরা ক্রীড়া সামগ্রী এবং কম্বো অফার
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
                আসল কার্বন ফাইবার ব্যাডমিন্টন র‍্যাকেট, স্পিড-৭৭ হাঁসের পালকের
                শাটলকক, টেপ টেনিস ও ইংলিশ উইলো ক্রিকেট ব্যাট এবং থার্মাল বন্ডেড
                ম্যাচ ফুটবল — মাগুরা থেকে সারা বাংলাদেশে ৪৮ ঘণ্টায় ক্যাশ অন
                ডেলিভারি।
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onShopNow}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0"
                >
                  <span>এখনই কিনুন</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={jumpToCombos}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-orange-500/70 bg-orange-500/10 px-5 py-3 text-sm font-semibold text-orange-300 transition-colors hover:bg-orange-500 hover:text-slate-950 whitespace-nowrap shrink-0"
                >
                  কম্বো অফার দেখুন
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-medium text-emerald-400 transition-colors hover:border-emerald-500 hover:text-emerald-300 whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>হোয়াটসঅ্যাপ</span>
                </a>
              </div>
            </div>

            {/* Clean Delivery & Contact Strip */}
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-800 pt-5">
              <div>
                <p className="font-mono text-base sm:text-lg font-semibold text-white tabular-nums">
                  ৳ ৭০ / ৳ ১৩০
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  ঢাকার ভেতরে ও বাইরে
                </p>
              </div>
              <div>
                <p className="font-mono text-base sm:text-lg font-semibold text-emerald-400 tabular-nums">
                  ৪৮ ঘণ্টা
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  সারা দেশে দ্রুত ডেলিভারি
                </p>
              </div>
              <div>
                <a
                  href={`tel:+${settings.whatsappDigits.replace(/[^\d]/g, '')}`}
                  className="inline-flex items-center gap-1 font-mono text-sm sm:text-base font-semibold text-orange-400 hover:text-orange-300"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>০১৭১৪-৯৯৮৭৯৯</span>
                </a>
                <p className="mt-0.5 text-xs text-slate-400">
                  সরাসরি কল ও হোয়াটসঅ্যাপ
                </p>
              </div>
            </div>
          </div>

          {/* Right Hero Photography */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[250px] overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
              {!heroImgError ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="ন্যাশনাল খেলা ঘর — ব্যাডমিন্টন র‍্যাকেট, ফেদার শাটলকক, ক্রিকেট ব্যাট ও ফুটবল কম্বো"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[280px] items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 p-8 text-center">
                  <p className="font-display text-xl font-semibold text-slate-200">
                    ন্যাশনাল খেলা ঘর — আসল ক্রীড়া সামগ্রী
                  </p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent p-5">
                <p className="text-xs font-medium text-slate-200">
                  ব্যাডমিন্টন কম্বো · টেপ টেনিস ও উইলো ব্যাট · ম্যাচ ফুটবল
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
