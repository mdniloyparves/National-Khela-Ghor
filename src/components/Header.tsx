import {
  ChevronDown,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';
import {useState} from 'react';
import {CategoryId, StoreSettings} from '../types/store';
import {toBnDigits} from '../utils/format';
import {BangladeshFlagLogo} from './BangladeshFlagLogo';

interface HeaderProps {
  settings: StoreSettings;
  activeCategory: CategoryId;
  showCombosOnly: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectCategory: (category: CategoryId, combosOnly?: boolean) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenTracker: () => void;
  onOpenAdmin: () => void;
}

export function Header({
  settings,
  activeCategory,
  showCombosOnly,
  searchQuery,
  onSearchChange,
  onSelectCategory,
  cartCount,
  onOpenCart,
  onOpenTracker,
  onOpenAdmin,
}: HeaderProps) {
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const scrollToCatalog = () => {
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({behavior: 'smooth'});
  };

  const scrollToTop = () => {
    onSelectCategory('all', false);
    const el = document.getElementById('top');
    if (el) el.scrollIntoView({behavior: 'smooth'});
  };

  const handleCategorySelect = (value: string) => {
    if (value === 'combos') {
      onSelectCategory('all', true);
    } else {
      onSelectCategory(value as CategoryId, false);
    }
    scrollToCatalog();
  };

  const handleSearchInput = (value: string) => {
    onSearchChange(value);
    if (value.trim().length === 1) {
      scrollToCatalog();
    }
  };

  const dropdownValue = showCombosOnly ? 'combos' : activeCategory;
  const telHref = `tel:+${settings.whatsappDigits.replace(/[^\d]/g, '')}`;

  return (
    <div className="sticky top-0 z-40">
      {/* Top Announcement Bar */}
      {!bannerDismissed && (
        <div className="border-b border-slate-800 bg-slate-950 text-slate-200">
          <div className="mx-auto flex min-h-[34px] max-w-7xl items-center justify-between gap-3 px-4 py-1 text-[11px] sm:px-6 lg:px-8">
            <p className="truncate font-medium">
              সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা | ৪৮ ঘণ্টার মধ্যে দ্রুত ডেলিভারি —{' '}
              <span className="text-emerald-400">{settings.address}</span>
            </p>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href={telHref}
                className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px] font-medium text-orange-400 hover:text-orange-300 whitespace-nowrap"
              >
                <Phone className="h-3 w-3" aria-hidden="true" />
                <span>{settings.phoneDisplay}</span>
              </a>
              <button
                type="button"
                aria-label="ঘোষণা বার বন্ধ করুন"
                onClick={() => setBannerDismissed(true)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Sticky Header */}
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="nkg-header-enter mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:gap-5 sm:px-6 lg:px-8">
          {/* Logo & Store Address */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={scrollToTop}
              className="group flex items-center gap-2.5 text-left transition-transform duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-emerald-500"
            >
              <BangladeshFlagLogo animated className="h-7 w-11" />
              <span>
                <span className="nkg-brand-badge block rounded-md bg-[#94e92b] px-2 py-0.5 font-display text-lg sm:text-xl font-bold tracking-tight text-slate-950 whitespace-nowrap shadow-2xs transition-transform duration-300 group-hover:scale-[1.03]">
                  {settings.storeNameBn}
                </span>
                <span className="hidden lg:flex items-center gap-1 pt-0.5 text-[11px] text-slate-500 whitespace-nowrap transition-colors duration-200 group-hover:text-slate-700">
                  <MapPin className="h-3 w-3 text-emerald-600 transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true" />
                  <span>{settings.address}</span>
                </span>
              </span>
            </button>
          </div>

          {/* Live Search Bar + Category Dropdown (Desktop & Tablet) */}
          <div className="hidden md:flex flex-1 max-w-lg items-center overflow-hidden rounded-lg border border-slate-300 bg-slate-50 transition-all duration-200 focus-within:border-slate-900 focus-within:bg-white focus-within:shadow-sm">
            <div className="relative border-r border-slate-200">
              <select
                aria-label="ক্যাটাগরি নির্বাচন করুন"
                value={dropdownValue}
                onChange={(e) => handleCategorySelect(e.target.value)}
                className="h-10 appearance-none bg-transparent pl-3 pr-8 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="all">সকল পণ্য</option>
                <option value="badminton">ব্যাডমিন্টন</option>
                <option value="cricket">ক্রিকেট</option>
                <option value="football">ফুটবল</option>
                <option value="combos">কম্বো অফার</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
            </div>

            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="পণ্যের নাম বা ক্যাটাগরি দিয়ে খুঁজুন"
                placeholder="র‍্যাকেট, ফেদার, টেপ টেনিস ব্যাট খুঁজুন..."
                value={searchQuery}
                onChange={(e) => handleSearchInput(e.target.value)}
                className="h-10 w-full bg-transparent pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="সার্চ মুছুন"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right Actions: Track Order + Admin Panel + Cart */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={telHref}
              className="hidden xl:inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-50 whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span className="font-mono">{settings.phoneDisplay}</span>
            </a>

            <button
              type="button"
              onClick={onOpenTracker}
              className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 active:translate-y-0 whitespace-nowrap shrink-0"
            >
              অর্ডার ট্র্যাক করুন
            </button>

            <button
              type="button"
              onClick={onOpenAdmin}
              className="hidden sm:inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500 hover:text-emerald-800 active:translate-y-0 whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>অ্যাডমিন প্যানেল</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="group relative inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800 active:translate-y-0 whitespace-nowrap shrink-0"
            >
              <span className="relative flex items-center justify-center">
                <ShoppingBag className="h-4 w-4 text-emerald-400 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
                {cartCount > 0 && (
                  <span className="nkg-cart-dot absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#94e92b]" />
                )}
              </span>
              <span className="tabular-nums">কার্ট ({toBnDigits(cartCount)})</span>
            </button>
          </div>
        </div>

        <div aria-hidden="true" className="nkg-track-ribbon h-[2px] w-full" />

        {/* Navigation Links Sub-Row (Clean Bengali Menu) */}
        <div className="border-t border-slate-100 bg-slate-50/80">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
            <nav
              aria-label="প্রধান মেনু"
              className="flex items-center gap-5 text-xs sm:text-sm font-medium text-slate-600"
            >
              <button
                type="button"
                onClick={scrollToTop}
                className="whitespace-nowrap shrink-0 hover:text-slate-950 transition-colors"
              >
                হোম
              </button>
              <button
                type="button"
                onClick={() => handleCategorySelect('all')}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-950 ${
                  activeCategory === 'all' && !showCombosOnly
                    ? 'font-semibold text-emerald-700'
                    : ''
                }`}
              >
                সকল পণ্য
              </button>
              <button
                type="button"
                onClick={() => handleCategorySelect('badminton')}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-950 ${
                  activeCategory === 'badminton'
                    ? 'font-semibold text-emerald-700'
                    : ''
                }`}
              >
                ব্যাডমিন্টন
              </button>
              <button
                type="button"
                onClick={() => handleCategorySelect('cricket')}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-950 ${
                  activeCategory === 'cricket'
                    ? 'font-semibold text-emerald-700'
                    : ''
                }`}
              >
                ক্রিকেট
              </button>
              <button
                type="button"
                onClick={() => handleCategorySelect('football')}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-950 ${
                  activeCategory === 'football'
                    ? 'font-semibold text-emerald-700'
                    : ''
                }`}
              >
                ফুটবল
              </button>
              <button
                type="button"
                onClick={() => handleCategorySelect('combos')}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-orange-600 ${
                  showCombosOnly ? 'font-semibold text-orange-600' : ''
                }`}
              >
                কম্বো অফার
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="sm:hidden whitespace-nowrap shrink-0 text-emerald-700 font-semibold"
              >
                অ্যাডমিন প্যানেল
              </button>
            </nav>

            <a
              href={`https://wa.me/${settings.whatsappDigits.replace(/[^\d]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap shrink-0"
            >
              <span>হোয়াটসঅ্যাপ সাপোর্ট: {settings.phoneDisplay}</span>
            </a>
          </div>
        </div>

        {/* Mobile Compact Search Row */}
        <div className="border-t border-slate-100 bg-white px-4 py-2 md:hidden">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="পণ্য খুঁজুন"
              placeholder="ব্যাডমিন্টন, ক্রিকেট ব্যাট, ফুটবল খুঁজুন..."
              value={searchQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </header>
    </div>
  );
}
