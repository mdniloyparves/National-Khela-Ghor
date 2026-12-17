import {
  ArrowLeft,
  Edit3,
  LogOut,
  Package,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  UserCheck,
  UserMinus,
  X,
} from 'lucide-react';
import {FormEvent, useState} from 'react';
import {MATERIAL_FILTERS} from '../data/products';
import {
  AdminMemberRecord,
  CategoryId,
  OrderRecord,
  OrderStatus,
  Product,
  StoreSettings,
  SubCategoryId,
  UserProfileRecord,
  VisualType,
} from '../types/store';
import {formatBdt, toBnDigits} from '../utils/format';
import {BangladeshFlagLogo} from './BangladeshFlagLogo';

interface AdminDashboardProps {
  products: Product[];
  orders: OrderRecord[];
  settings: StoreSettings;
  adminEmail: string;
  isPrimaryOwner: boolean;
  adminMembers: AdminMemberRecord[];
  registeredUsers: UserProfileRecord[];
  onGrantAdminAccess: (user: UserProfileRecord) => Promise<void>;
  onRevokeAdminAccess: (uid: string) => Promise<void>;
  onLogout: () => Promise<void>;
  onUpdateSettings: (settings: StoreSettings) => void;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onResetDemoData: () => void;
  onCloseAdmin: () => void;
}

const SUBCAT_BY_CATEGORY: Record<
  Exclude<CategoryId, 'all'>,
  {id: Exclude<SubCategoryId, 'all'>; label: string}[]
> = {
  badminton: [
    {id: 'rackets', label: 'ব্যাডমিন্টন র‍্যাকেট'},
    {id: 'shuttlecocks', label: 'ফেদার ও নাইলন শাটলকক'},
    {id: 'nets-grips', label: 'ব্যাডমিন্টন নেট ও গ্রিপ'},
    {id: 'combos', label: 'কম্বো অফার'},
  ],
  cricket: [
    {id: 'cricket-bats', label: 'ক্রিকেট ব্যাট'},
    {id: 'cricket-balls', label: 'ক্রিকেট বল'},
    {id: 'cricket-accessories', label: 'গ্লাভস, প্যাড, হেলমেট ও স্টাম্প'},
    {id: 'combos', label: 'কম্বো অফার'},
  ],
  football: [
    {id: 'footballs', label: 'ম্যাচ ও ট্রেনিং ফুটবল'},
    {id: 'football-accessories', label: 'বুট, গ্লাভস, গার্ড ও পাম্প'},
    {id: 'combos', label: 'কম্বো অফার'},
  ],
};

function getDefaultVisualForCategory(
  category: Exclude<CategoryId, 'all'>,
  subCategory: Exclude<SubCategoryId, 'all'>,
  alt: string,
): VisualType {
  if (category === 'badminton') {
    if (subCategory === 'shuttlecocks') {
      return {
        kind: 'photo',
        src: '/src/assets/images/badminton_shuttlecocks_tube_1797440585952.jpg',
        alt,
      };
    }
    if (subCategory === 'nets-grips') {
      return {kind: 'studio-svg', variant: 'net-overgrip', alt};
    }
    if (subCategory === 'combos') {
      return {kind: 'studio-svg', variant: 'combo-badminton', alt};
    }
    return {
      kind: 'photo',
      src: '/src/assets/images/badminton_carbon_racket_1797440583290.jpg',
      alt,
    };
  }
  if (category === 'cricket') {
    if (subCategory === 'cricket-balls') {
      return {kind: 'studio-svg', variant: 'balls-tape-tennis', alt};
    }
    if (subCategory === 'cricket-accessories') {
      return {
        kind: 'photo',
        src: '/src/assets/images/cricket_protective_kit_1797440585630.jpg',
        alt,
      };
    }
    if (subCategory === 'combos') {
      return {kind: 'studio-svg', variant: 'combo-cricket', alt};
    }
    return {
      kind: 'photo',
      src: '/src/assets/images/cricket_willow_bat_1797440583155.jpg',
      alt,
    };
  }
  if (subCategory === 'combos') {
    return {kind: 'studio-svg', variant: 'combo-football', alt};
  }
  return {
    kind: 'photo',
    src: '/src/assets/images/football_match_gear_1797440587529.jpg',
    alt,
  };
}

const ORDER_STATUSES: OrderStatus[] = [
  'পেন্ডিং',
  'কনফার্মড',
  'শিপড',
  'ডেলিভার্ড',
];

export function AdminDashboard({
  products,
  orders,
  settings,
  adminEmail,
  isPrimaryOwner,
  adminMembers,
  registeredUsers,
  onGrantAdminAccess,
  onRevokeAdminAccess,
  onLogout,
  onUpdateSettings,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onResetDemoData,
  onCloseAdmin,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<
    'products' | 'orders' | 'settings' | 'admins'
  >('products');
  const [productSearch, setProductSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    'সব' | OrderStatus
  >('সব');

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Settings form state
  const [proprietorName, setProprietorName] = useState(settings.proprietorName);
  const [storeAddress, setStoreAddress] = useState(settings.address);
  const [phoneDisplay, setPhoneDisplay] = useState(settings.phoneDisplay);
  const [whatsappDigits, setWhatsappDigits] = useState(settings.whatsappDigits);

  // Product Form states
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] =
    useState<Exclude<CategoryId, 'all'>>('badminton');
  const [formSubCategory, setFormSubCategory] =
    useState<Exclude<SubCategoryId, 'all'>>('rackets');
  const [formBrand, setFormBrand] = useState('ন্যাশনাল প্রো সিরিজ');
  const [formMaterial, setFormMaterial] = useState('কার্বন ফাইবার');
  const [formPrice, setFormPrice] = useState('2500');
  const [formCompareAt, setFormCompareAt] = useState('');
  const [formStock, setFormStock] = useState('20');
  const [formShortSpec, setFormShortSpec] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formVariantLabel, setFormVariantLabel] = useState('স্ট্যান্ডার্ড ম্যাচ স্পেক');
  const [formBestSeller, setFormBestSeller] = useState(false);
  const [formCombo, setFormCombo] = useState(false);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCategory('badminton');
    setFormSubCategory('rackets');
    setFormBrand('ন্যাশনাল প্রো সিরিজ');
    setFormMaterial('কার্বন ফাইবার');
    setFormPrice('2450');
    setFormCompareAt('');
    setFormStock('20');
    setFormShortSpec('টুর্নামেন্ট গ্রেড · যাচাইকৃত');
    setFormDesc(
      'ন্যাশনাল খেলা ঘর থেকে যাচাইকৃত আসল ক্রীড়া সামগ্রী। সারা বাংলাদেশে ৪৮ ঘণ্টায় ডেলিভারি।',
    );
    setFormVariantLabel('স্ট্যান্ডার্ড ম্যাচ স্পেক');
    setFormBestSeller(false);
    setFormCombo(false);
    setIsFormOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormCategory(p.category);
    setFormSubCategory(p.subCategory);
    setFormBrand(p.brandStyle);
    setFormMaterial(p.material);
    setFormPrice(String(p.priceBdt));
    setFormCompareAt(p.compareAtBdt ? String(p.compareAtBdt) : '');
    setFormStock(String(p.stockCount));
    setFormShortSpec(p.shortSpec);
    setFormDesc(p.description);
    setFormVariantLabel(p.variants[0]?.label ?? 'স্ট্যান্ডার্ড ম্যাচ স্পেক');
    setFormBestSeller(Boolean(p.isBestSeller));
    setFormCombo(Boolean(p.isCombo));
    setIsFormOpen(true);
  };

  const handleSaveProduct = (e: FormEvent) => {
    e.preventDefault();
    const parsedPrice = Math.max(50, Number(formPrice) || 0);
    const parsedCompare = formCompareAt ? Number(formCompareAt) : undefined;
    const parsedStock = Math.max(0, Math.floor(Number(formStock) || 0));
    const subLabel =
      SUBCAT_BY_CATEGORY[formCategory].find((s) => s.id === formSubCategory)
        ?.label ?? 'ক্রীড়া সামগ্রী';

    if (editingProduct) {
      const updated: Product = {
        ...editingProduct,
        name: formName.trim(),
        category: formCategory,
        subCategory: formSubCategory,
        subCategoryLabel: subLabel,
        brandStyle: formBrand.trim(),
        material: formMaterial,
        priceBdt: parsedPrice,
        compareAtBdt:
          parsedCompare && parsedCompare > parsedPrice
            ? parsedCompare
            : undefined,
        stockCount: parsedStock,
        inStock: parsedStock > 0,
        isBestSeller: formBestSeller,
        isCombo: formCombo,
        shortSpec: formShortSpec.trim(),
        description: formDesc.trim(),
      };
      onUpdateProduct(updated);
    } else {
      const id = `prd-${Date.now().toString().slice(-5)}`;
      const newProduct: Product = {
        id,
        sku: `NKG-${formCategory.slice(0, 3).toUpperCase()}-${Math.floor(
          400 + Math.random() * 500,
        )}`,
        name: formName.trim(),
        localContext: `${formBrand.trim()} · ${formMaterial}`,
        category: formCategory,
        subCategory: formSubCategory,
        subCategoryLabel: subLabel,
        brandStyle: formBrand.trim(),
        material: formMaterial,
        level: 'ম্যাচ ও ক্লাব',
        priceBdt: parsedPrice,
        compareAtBdt:
          parsedCompare && parsedCompare > parsedPrice
            ? parsedCompare
            : undefined,
        inStock: parsedStock > 0,
        stockCount: parsedStock,
        isFeatured: true,
        isBestSeller: formBestSeller,
        isCombo: formCombo,
        shortSpec: formShortSpec.trim() || `${formMaterial} · ${subLabel}`,
        description: formDesc.trim(),
        variants: [
          {id: 'default', label: formVariantLabel.trim() || 'স্ট্যান্ডার্ড'},
        ],
        specs: [
          {label: 'উপাদান', value: formMaterial},
          {label: 'ব্র্যান্ড সিরিজ', value: formBrand.trim()},
          {label: 'ক্যাটাগরি', value: subLabel},
          {label: 'ডেলিভারি', value: '৪৮ ঘণ্টায় সারা বাংলাদেশ'},
        ],
        visual: getDefaultVisualForCategory(
          formCategory,
          formSubCategory,
          formName.trim(),
        ),
      };
      onAddProduct(newProduct);
    }

    setIsFormOpen(false);
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      ...settings,
      proprietorName: proprietorName.trim() || settings.proprietorName,
      address: storeAddress.trim() || settings.address,
      phoneDisplay: phoneDisplay.trim() || settings.phoneDisplay,
      whatsappDigits:
        whatsappDigits.replace(/[^\d]/g, '') || settings.whatsappDigits,
    });
  };

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.material.toLowerCase().includes(q)
    );
  });

  const filteredOrders = orders.filter((o) =>
    orderStatusFilter === 'সব' ? true : o.status === orderStatusFilter,
  );

  const lowStockCount = products.filter((p) => p.stockCount <= 5).length;
  const totalOrderVolume = orders.reduce((sum, o) => sum + o.totalBdt, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BangladeshFlagLogo className="h-6 w-10" />
            <span className="font-display text-base sm:text-lg font-bold text-slate-900 whitespace-nowrap">
              {settings.storeNameBn}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="text-sm font-medium text-emerald-700 whitespace-nowrap">
              অ্যাডমিন প্যানেল
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-mono text-xs font-medium text-emerald-900">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>{adminEmail}</span>
            </span>

            <button
              type="button"
              onClick={onResetDemoData}
              className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ডিফল্ট ডেটা সিঙ্ক / রিসেট</span>
            </button>

            <button
              type="button"
              onClick={() => void onLogout()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>লগআউট</span>
            </button>

            <button
              type="button"
              onClick={onCloseAdmin}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>দোকানে ফিরে যান</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">মোট পণ্য</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {toBnDigits(products.length)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">
              কম স্টক / স্টক শেষ
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-orange-600 tabular-nums">
              {toBnDigits(lowStockCount)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">মোট অর্ডার</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {toBnDigits(orders.length)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">
              মোট অর্ডারের পরিমাণ
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
              {formatBdt(totalOrderVolume)}
            </p>
          </div>
        </div>

        {/* Workspace Section Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="inline-flex flex-wrap rounded-xl bg-slate-200/75 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'products'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <Package className="h-4 w-4" aria-hidden="true" />
              <span>পণ্য ও স্টক ({toBnDigits(products.length)})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'orders'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span>কাস্টমার অর্ডার ({toBnDigits(orders.length)})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'settings'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              <span>দোকানের সেটিংস</span>
            </button>
            {isPrimaryOwner && (
              <button
                type="button"
                onClick={() => setActiveTab('admins')}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'admins'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>অ্যাডমিন অ্যাক্সেস</span>
              </button>
            )}
          </div>

          {activeTab === 'products' && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  placeholder="পণ্যের নাম বা কোড খুঁজুন..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="h-10 w-56 rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-500 px-4 text-sm font-semibold text-slate-950 hover:bg-emerald-400 whitespace-nowrap"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>নতুন পণ্য যোগ করুন</span>
              </button>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(['সব', ...ORDER_STATUSES] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setOrderStatusFilter(status)}
                  className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    orderStatusFilter === status
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Tab 1: Products Table */}
        {activeTab === 'products' && (
          <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                    <th className="px-4 py-3">কোড</th>
                    <th className="px-4 py-3">পণ্যের নাম</th>
                    <th className="px-4 py-3">ক্যাটাগরি ও উপাদান</th>
                    <th className="px-4 py-3 text-right">স্টক</th>
                    <th className="px-4 py-3 text-right">মূল্য (৳)</th>
                    <th className="px-4 py-3 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-12 text-center text-sm text-slate-500"
                      >
                        কোনো পণ্য পাওয়া যায়নি।
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-mono text-xs text-slate-500 whitespace-nowrap">
                          {p.sku}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-500">
                            {p.isCombo ? 'কম্বো অফার' : p.subCategoryLabel}
                            {p.isBestSeller ? ' · বেস্ট সেলার' : ''}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                          <span className="font-medium text-slate-800">
                            {p.category === 'badminton'
                              ? 'ব্যাডমিন্টন'
                              : p.category === 'cricket'
                                ? 'ক্রিকেট'
                                : 'ফুটবল'}
                          </span>{' '}
                          · {p.material}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                          <span
                            className={`font-semibold ${
                              p.stockCount === 0
                                ? 'text-red-600'
                                : p.stockCount <= 5
                                  ? 'text-orange-600'
                                  : 'text-emerald-700'
                            }`}
                          >
                            {p.stockCount === 0
                              ? 'স্টক শেষ (০)'
                              : `${toBnDigits(p.stockCount)}টি`}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          {formatBdt(p.priceBdt)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              <span>এডিট</span>
                            </button>
                            <button
                              type="button"
                              aria-label={`${p.name} মুছে ফেলুন`}
                              onClick={() => onDeleteProduct(p.id)}
                              className="inline-flex h-8 items-center gap-1 rounded-md border border-red-200 px-2.5 text-xs font-medium text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>মুছুন</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Customer Orders Table */}
        {activeTab === 'orders' && (
          <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                    <th className="px-4 py-3">অর্ডার আইডি</th>
                    <th className="px-4 py-3">ক্রেতার তথ্য</th>
                    <th className="px-4 py-3">পণ্য ও ঠিকানা</th>
                    <th className="px-4 py-3">পেমেন্ট</th>
                    <th className="px-4 py-3 text-right">সর্বমোট (৳)</th>
                    <th className="px-4 py-3 text-right">অবস্থা পরিবর্তন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-12 text-center text-sm text-slate-500"
                      >
                        এই ক্যাটাগরিতে কোনো অর্ডার নেই।
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => (
                      <tr key={order.orderId} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <p className="font-mono text-xs font-bold text-slate-900">
                            #{order.orderId}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {new Date(order.createdAt).toLocaleDateString('bn-BD')}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">
                            {order.customerName}
                          </p>
                          <p className="font-mono text-xs text-slate-500">
                            {order.phone}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 max-w-xs">
                          <p className="font-medium text-slate-800 truncate">
                            {order.items
                              .map(
                                (i) => `${i.name} (×${toBnDigits(i.quantity)})`,
                              )
                              .join(', ')}
                          </p>
                          <p className="mt-0.5 truncate text-slate-500">
                            {order.district} · {order.address}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs whitespace-nowrap">
                          <span className="font-semibold text-slate-800">
                            {order.paymentMethod === 'cod'
                              ? 'ক্যাশ অন ডেলিভারি'
                              : order.paymentMethod === 'bkash'
                                ? 'বিকাশ'
                                : 'নগদ'}
                          </span>
                          {order.transactionId && (
                            <p className="font-mono text-[11px] text-slate-500">
                              {order.transactionId}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          {formatBdt(order.totalBdt)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <select
                            aria-label={`অর্ডার ${order.orderId} এর অবস্থা`}
                            value={order.status}
                            onChange={(e) =>
                              onUpdateOrderStatus(
                                order.orderId,
                                e.target.value as OrderStatus,
                              )
                            }
                            className={`h-9 rounded-lg border px-2.5 text-xs font-semibold focus:outline-none ${
                              order.status === 'ডেলিভার্ড'
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                : order.status === 'শিপড'
                                  ? 'border-orange-300 bg-orange-50 text-orange-800'
                                  : order.status === 'কনফার্মড'
                                    ? 'border-slate-300 bg-slate-100 text-slate-900'
                                    : 'border-slate-300 bg-white text-slate-700'
                            }`}
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Store Settings (Default Phone, WhatsApp & Address) */}
        {activeTab === 'settings' && (
          <div className="mt-6 max-w-xl rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">
              দোকানের যোগাযোগ ও ঠিকানা সেটিংস
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              এখানে সংরক্ষিত মোবাইল নম্বর ও ঠিকানা ওয়েবসাইটের হেডার, ফুটার,
              হোয়াটসঅ্যাপ অর্ডার লিংক এবং ইনভয়েসে স্বয়ংক্রিয়ভাবে প্রদর্শিত
              হবে।
            </p>

            <form onSubmit={handleSaveSettings} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  প্রোপ্রাইটরের নাম
                </label>
                <input
                  type="text"
                  required
                  value={proprietorName}
                  onChange={(e) => setProprietorName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  দোকানের ঠিকানা
                </label>
                <input
                  type="text"
                  required
                  value={storeAddress}
                  onChange={(e) => setStoreAddress(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  প্রদর্শিত ফোন নম্বর
                </label>
                <input
                  type="text"
                  required
                  value={phoneDisplay}
                  onChange={(e) => setPhoneDisplay(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  হোয়াটসঅ্যাপ নম্বর (wa.me ফরম্যাট, যেমন: 8801714998799)
                </label>
                <input
                  type="text"
                  required
                  value={whatsappDigits}
                  onChange={(e) => setWhatsappDigits(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 px-3.5 font-mono text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="h-11 rounded-lg bg-emerald-500 px-5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                সেটিংস সংরক্ষণ করুন
              </button>
            </form>
          </div>
        )}

        {/* Tab 4: Admin Access Management (Primary Owner Only) */}
        {activeTab === 'admins' && isPrimaryOwner && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">
                অনুমোদিত অ্যাডমিন তালিকা
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                মূল অ্যাডমিন ({adminEmail}) সর্বদা সম্পূর্ণ অ্যাক্সেস পাবেন।
                অতিরিক্ত টিম অ্যাডমিনদের তালিকা নিচে দেখানো হয়েছে।
              </p>

              <div className="mt-4 space-y-2.5">
                <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      মূল প্রোপ্রাইটর / ওনার
                    </p>
                    <p className="font-mono text-xs text-emerald-800">
                      {adminEmail}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-700">
                    স্থায়ী অ্যাডমিন
                  </span>
                </div>

                {adminMembers.length === 0 ? (
                  <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
                    এখনো কোনো অতিরিক্ত অ্যাডমিন যোগ করা হয়নি।
                  </p>
                ) : (
                  adminMembers.map((member) => (
                    <div
                      key={member.uid}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {member.displayName}
                        </p>
                        <p className="truncate font-mono text-xs text-slate-500">
                          {member.email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onRevokeAdminAccess(member.uid)}
                        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-red-200 px-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <UserMinus className="h-3.5 w-3.5" />
                        <span>অপসারণ</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-lg font-bold text-slate-900">
                নিবন্ধিত ইমেইল অ্যাকাউন্টসমূহ
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                কেউ ইমেইল দিয়ে নতুন অ্যাকাউন্ট তৈরি ও ভেরিফাই করলে এখান থেকে
                তাকে অ্যাডমিন অ্যাক্সেস দিতে পারবেন।
              </p>

              <div className="mt-4 space-y-2.5">
                {registeredUsers.filter(
                  (u) =>
                    u.email.toLowerCase() !== adminEmail.toLowerCase() &&
                    !adminMembers.some((a) => a.uid === u.uid),
                ).length === 0 ? (
                  <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
                    অনুমোদনের জন্য অপেক্ষমাণ কোনো নিবন্ধিত অ্যাকাউন্ট নেই।
                  </p>
                ) : (
                  registeredUsers
                    .filter(
                      (u) =>
                        u.email.toLowerCase() !== adminEmail.toLowerCase() &&
                        !adminMembers.some((a) => a.uid === u.uid),
                    )
                    .map((u) => (
                      <div
                        key={u.uid}
                        className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {u.displayName}
                          </p>
                          <p className="truncate font-mono text-xs text-slate-500">
                            {u.email}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {u.emailVerified
                              ? 'ইমেইল ভেরিফাইড'
                              : 'ভেরিফিকেশন বাকি'}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={!u.emailVerified}
                          onClick={() => void onGrantAdminAccess(u)}
                          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md bg-emerald-500 px-3 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          <span>অ্যাডমিন দিন</span>
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Add / Edit Product Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsFormOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {editingProduct ? 'পণ্য সম্পাদনা করুন' : 'নতুন পণ্য যোগ করুন'}
              </h2>
              <button
                type="button"
                aria-label="বন্ধ করুন"
                onClick={() => setIsFormOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  পণ্যের নাম
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="যেমন: কার্বন ফাইবার ব্যাডমিন্টন র‍্যাকেট"
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    ক্যাটাগরি
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => {
                      const nextCat = e.target.value as Exclude<
                        CategoryId,
                        'all'
                      >;
                      setFormCategory(nextCat);
                      setFormSubCategory(SUBCAT_BY_CATEGORY[nextCat][0].id);
                    }}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-slate-900 focus:outline-none"
                  >
                    <option value="badminton">ব্যাডমিন্টন</option>
                    <option value="cricket">ক্রিকেট</option>
                    <option value="football">ফুটবল</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    সাব-ক্যাটাগরি
                  </label>
                  <select
                    value={formSubCategory}
                    onChange={(e) =>
                      setFormSubCategory(
                        e.target.value as Exclude<SubCategoryId, 'all'>,
                      )
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-slate-900 focus:outline-none"
                  >
                    {SUBCAT_BY_CATEGORY[formCategory].map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    ব্র্যান্ড / ধরন
                  </label>
                  <input
                    type="text"
                    required
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    উপাদান
                  </label>
                  <select
                    value={formMaterial}
                    onChange={(e) => setFormMaterial(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-slate-900 focus:outline-none"
                  >
                    {MATERIAL_FILTERS.filter((m) => m !== 'সকল উপাদান').map(
                      (m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ),
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    বিক্রয় মূল্য (৳)
                  </label>
                  <input
                    type="number"
                    min={50}
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    পূর্বের মূল্য (৳)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="ঐচ্ছিক"
                    value={formCompareAt}
                    onChange={(e) => setFormCompareAt(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    স্টক সংখ্যা
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              {!editingProduct && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    ডিফল্ট সাইজ / ওজন অপশন
                  </label>
                  <input
                    type="text"
                    value={formVariantLabel}
                    onChange={(e) => setFormVariantLabel(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  সংক্ষিপ্ত স্পেসিফিকেশন
                </label>
                <input
                  type="text"
                  required
                  value={formShortSpec}
                  onChange={(e) => setFormShortSpec(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  বিস্তারিত বিবরণ
                </label>
                <textarea
                  rows={2}
                  required
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-6 pt-1 text-xs font-medium text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formBestSeller}
                    onChange={(e) => setFormBestSeller(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900"
                  />
                  <span>বেস্ট সেলার হিসেবে দেখান</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formCombo}
                    onChange={(e) => setFormCombo(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900"
                  />
                  <span>কম্বো অফার হিসেবে দেখান</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="h-10 rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="h-10 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  {editingProduct ? 'পরিবর্তন সংরক্ষণ' : 'পণ্য যোগ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
