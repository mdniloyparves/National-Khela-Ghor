import {MapPin, MessageCircle, Phone} from 'lucide-react';
import {CategoryId, StoreSettings} from '../types/store';
import {BangladeshFlagLogo} from './BangladeshFlagLogo';
import {LegalTab} from './LegalPolicyModal';

interface FooterProps {
  settings: StoreSettings;
  onSelectCategory: (category: CategoryId, combosOnly?: boolean) => void;
  onOpenTracker: () => void;
  onOpenAdmin: () => void;
  onOpenLegal: (tab: LegalTab) => void;
}

export function Footer({
  settings,
  onSelectCategory,
  onOpenTracker,
  onOpenAdmin,
  onOpenLegal,
}: FooterProps) {
  const jumpToCategory = (cat: CategoryId, combosOnly = false) => {
    onSelectCategory(cat, combosOnly);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({behavior: 'smooth'});
  };

  const cleanDigits = settings.whatsappDigits.replace(/[^\d]/g, '');
  const telHref = `tel:+${cleanDigits}`;
  const whatsappUrl = `https://wa.me/${cleanDigits}?text=${encodeURIComponent(
    'আসসালামু আলাইকুম ন্যাশনাল খেলা ঘর! আমি আপনাদের পণ্য সম্পর্কে জানতে চাই।',
  )}`;

  return (
    <footer className="border-t border-slate-800 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Store Info & Direct Contact */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <BangladeshFlagLogo className="h-7 w-11 border-slate-700" />
              <p className="font-display text-xl font-bold text-white">
                {settings.storeNameBn} ({settings.storeNameEn})
              </p>
            </div>
            <p className="mt-2.5 text-sm font-medium text-emerald-400">
              প্রোপ্রাইটর: {settings.proprietorName}
            </p>
            <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-slate-300">
              <MapPin
                className="mt-0.5 h-4 w-4 text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span>ঠিকানা: {settings.address}</span>
            </p>
            <p className="mt-2 text-sm text-slate-400">
              সারা বাংলাদেশের ক্লাব, স্কুল ও টার্ফ খেলোয়াড়দের জন্য নির্ভরযোগ্য
              ক্রীড়া সামগ্রী সরবরাহকারী প্রতিষ্ঠান।
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={telHref}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-orange-400 hover:text-orange-300"
              >
                <Phone className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                <span className="font-mono">{settings.phoneDisplay}</span>
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>হোয়াটসঅ্যাপে চ্যাট করুন</span>
              </a>
            </div>
          </div>

          {/* Categories & Quick Tools */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              ক্যাটাগরি ও সেবা
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('badminton')}
                  className="hover:text-white transition-colors"
                >
                  ব্যাডমিন্টন
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('cricket')}
                  className="hover:text-white transition-colors"
                >
                  ক্রিকেট
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('football')}
                  className="hover:text-white transition-colors"
                >
                  ফুটবল
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('all', true)}
                  className="hover:text-orange-400 transition-colors"
                >
                  কম্বো অফার
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTracker}
                  className="hover:text-emerald-400 transition-colors"
                >
                  অর্ডার ট্র্যাক করুন
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  অ্যাডমিন প্যানেল
                </button>
              </li>
            </ul>
          </div>

          {/* Delivery Schedule */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              ডেলিভারি ও পেমেন্ট তথ্য
            </h3>
            <dl className="mt-3 space-y-2 text-sm text-slate-400">
              <div className="flex justify-between gap-4">
                <dt>ঢাকার ভেতরে ডেলিভারি</dt>
                <dd className="font-mono text-slate-200 tabular-nums">৳ ৭০</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>ঢাকার বাইরে (৬৪ জেলা)</dt>
                <dd className="font-mono text-slate-200 tabular-nums">৳ ১৩০</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>শোরুম পিকআপ (মাগুরা)</dt>
                <dd className="font-mono text-emerald-400 tabular-nums">ফ্রি (৳ ০)</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>ডেলিভারি সময়</dt>
                <dd className="font-mono text-emerald-400 tabular-nums">
                  ৪৮ ঘণ্টার মধ্যে
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            © ২০২৬ {settings.storeNameBn} ({settings.storeNameEn}) — সর্বস্বত্ব
            সংরক্ষিত। {settings.address}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="text-slate-300 underline-offset-4 hover:text-white hover:underline transition-colors"
            >
              শর্তাবলী (Terms &amp; Conditions)
            </button>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="text-slate-300 underline-offset-4 hover:text-white hover:underline transition-colors"
            >
              গোপনীয়তা নীতি (Privacy Policy)
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
