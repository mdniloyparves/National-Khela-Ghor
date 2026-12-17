import {FileText, Shield, X} from 'lucide-react';
import {useEffect} from 'react';
import {StoreSettings} from '../types/store';

export type LegalTab = 'terms' | 'privacy';

interface LegalPolicyModalProps {
  isOpen: boolean;
  activeTab: LegalTab;
  settings: StoreSettings;
  onTabChange: (tab: LegalTab) => void;
  onClose: () => void;
}

export function LegalPolicyModal({
  isOpen,
  activeTab,
  settings,
  onTabChange,
  onClose,
}: LegalPolicyModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <h2
              id="legal-modal-title"
              className="font-display text-lg font-bold text-slate-900"
            >
              {activeTab === 'terms'
                ? 'শর্তাবলী ও নীতিমালা (Terms & Conditions)'
                : 'গোপনীয়তা নীতি (Privacy Policy)'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="বন্ধ করুন"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-3">
          <div className="inline-flex rounded-lg bg-slate-200/75 p-1">
            <button
              type="button"
              onClick={() => onTabChange('terms')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'terms'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>শর্তাবলী (Terms &amp; Conditions)</span>
            </button>
            <button
              type="button"
              onClick={() => onTabChange('privacy')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'privacy'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              <span>গোপনীয়তা নীতি (Privacy Policy)</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 text-sm leading-relaxed text-slate-700">
          {activeTab === 'terms' ? (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                প্রতিষ্ঠান: {settings.storeNameBn} ({settings.storeNameEn}) ·
                প্রোপ্রাইটর: {settings.proprietorName} · ঠিকানা:{' '}
                {settings.address}
              </p>

              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  ১. অর্ডার ও মূল্য নীতি
                </h3>
                <p className="mt-1">
                  ওয়েবসাইটে প্রদর্শিত সকল ক্রীড়া সামগ্রীর মূল্য বাংলাদেশি টাকা
                  (৳)-এ নির্ধারিত। স্টকের প্রাপ্যতা সাপেক্ষে যেকোনো অর্ডার
                  কনফার্ম করা হয় এবং কম্বো অফারের মূল্য নির্ধারিত সময়ের জন্য
                  প্রযোজ্য।
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  ২. ডেলিভারি ও ক্যাশ অন ডেলিভারি
                </h3>
                <p className="mt-1">
                  ঢাকার ভেতরে ডেলিভারি চার্জ ৳ ৭০ এবং ঢাকার বাইরে সারা বাংলাদেশে
                  ৳ ১৩০। শোরুম ({settings.address}) থেকে সরাসরি পণ্য সংগ্রহ করলে
                  কোনো ডেলিভারি চার্জ প্রযোজ্য নয়। সাধারণত ৪৮ ঘণ্টার মধ্যে
                  কুরিয়ারের মাধ্যমে পণ্য পৌঁছে দেওয়া হয়।
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  ৩. পণ্য যাচাই ও পরিবর্তন নীতি
                </h3>
                <p className="mt-1">
                  ডেলিভারি ম্যানের সামনে প্যাকেট খুলে পণ্যের গুণগত মান, সাইজ ও
                  রঙ যাচাই করে নেওয়ার অনুরোধ করা হচ্ছে। কোনো উৎপাদনজনিত ত্রুটি বা
                  ভুল পণ্য পৌঁছালে ৭ দিনের মধ্যে অব্যবহৃত অবস্থায় সরাসরি
                  যোগাযোগ করলে কোনো অতিরিক্ত খরচ ছাড়াই পণ্য পরিবর্তন করে দেওয়া
                  হবে।
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  ৪. পেমেন্ট ও যোগাযোগ
                </h3>
                <p className="mt-1">
                  ক্যাশ অন ডেলিভারি ছাড়াও বিকাশ ও নগদ-এর মাধ্যমে পেমেন্ট করা
                  যায়। যেকোনো সহায়তার জন্য সরাসরি কল বা হোয়াটসঅ্যাপ করুন:{' '}
                  <span className="font-mono font-semibold text-slate-900">
                    {settings.phoneDisplay}
                  </span>
                  ।
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                প্রতিষ্ঠান: {settings.storeNameBn} ({settings.storeNameEn}) ·
                সর্বশেষ হালনাগাদ: ২০২৬
              </p>

              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  ১. আমরা কী কী তথ্য সংগ্রহ করি
                </h3>
                <p className="mt-1">
                  আপনার অর্ডার প্রক্রিয়া ও সঠিক ঠিকানায় পণ্য পৌঁছে দেওয়ার জন্য
                  আমরা শুধুমাত্র আপনার পূর্ণ নাম, ১১ ডিজিটের মোবাইল নম্বর, জেলা,
                  বিস্তারিত ডেলিভারি ঠিকানা এবং মোবাইল ব্যাংকিং পেমেন্টের ক্ষেত্রে
                  ট্রানজেকশন আইডি (TrxID) সংগ্রহ করি।
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  ২. তথ্যের ব্যবহার ও সুরক্ষা
                </h3>
                <p className="mt-1">
                  আপনার প্রদত্ত ব্যক্তিগত তথ্য শুধুমাত্র অর্ডার কনফার্মেশন,
                  ইনভয়েস তৈরি ও কুরিয়ার ডেলিভারির কাজে ব্যবহৃত হয়। আপনার
                  কার্ট ও সাম্প্রতিক অর্ডারের তথ্য আপনার ব্রাউজারের লোকাল
                  স্টোরেজে সংরক্ষিত থাকে। আমরা কোনো তৃতীয় পক্ষ বা মার্কেটিং
                  সংস্থার কাছে ক্রেতাদের তথ্য বিক্রি বা শেয়ার করি না।
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  ৩. তথ্য সংশোধন ও যোগাযোগ
                </h3>
                <p className="mt-1">
                  অর্ডার সংক্রান্ত যেকোনো তথ্য সংশোধন বা মুছে ফেলতে চাইলে আমাদের
                  সরাসরি ফোন বা হোয়াটসঅ্যাপ নম্বরে (
                  <span className="font-mono font-semibold text-slate-900">
                    {settings.phoneDisplay}
                  </span>
                  ) অথবা আমাদের শোরুমে ({settings.address}) যোগাযোগ করতে পারেন।
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Action */}
        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg bg-slate-900 px-5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            বুঝেছি, বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
}
