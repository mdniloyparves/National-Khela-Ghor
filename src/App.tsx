import {onAuthStateChanged, User} from 'firebase/auth';
import {
  ArrowRight,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useState} from 'react';
import {AdminDashboard} from './components/AdminDashboard';
import {AdminLoginPanel} from './components/AdminLoginPanel';
import {CartCheckoutDrawer} from './components/CartCheckoutDrawer';
import {Footer} from './components/Footer';
import {Header} from './components/Header';
import {HeroSection} from './components/HeroSection';
import {LegalPolicyModal, LegalTab} from './components/LegalPolicyModal';
import {OrderTrackerModal} from './components/OrderTrackerModal';
import {ProductCard} from './components/ProductCard';
import {ProductModal} from './components/ProductModal';
import {
  CATEGORY_TABS,
  DEFAULT_STORE_SETTINGS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  MATERIAL_FILTERS,
  PRICE_RANGES,
  SUBCATEGORY_OPTIONS,
} from './data/products';
import {auth, BOOTSTRAPPED_ADMIN_EMAIL, signOut} from './firebase';
import {
  checkIsUserAdmin,
  createOrderAtomic,
  deleteProductFromFirestore,
  fetchAdminAccessDirectory,
  fetchAdminOrders,
  fetchPublicCatalog,
  fetchPublicStoreSettings,
  grantAdminAccess,
  revokeAdminAccess,
  saveProductToFirestore,
  saveStoreSettingsToFirestore,
  seedInitialCatalogAndSettings,
  syncUserProfile,
  updateOrderStatusAtomic,
} from './services/firestoreStore';
import {
  AdminMemberRecord,
  CartItem,
  CategoryId,
  OrderRecord,
  OrderStatus,
  PriceRangeId,
  Product,
  StoreSettings,
  SubCategoryId,
  UserProfileRecord,
} from './types/store';
import {toBnDigits} from './utils/format';

const PRODUCTS_STORAGE_KEY = 'nkg_products_bn_v1';
const CART_STORAGE_KEY = 'nkg_cart_bn_v1';
const ORDERS_STORAGE_KEY = 'nkg_orders_bn_v1';
const SETTINGS_STORAGE_KEY = 'nkg_settings_bn_v1';

type SortOrder = 'featured' | 'price-asc' | 'price-desc';

export default function App() {
  const [viewMode, setViewMode] = useState<'storefront' | 'admin'>('storefront');

  const [settings, setSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return saved
        ? {...DEFAULT_STORE_SETTINGS, ...(JSON.parse(saved) as Partial<StoreSettings>)}
        : DEFAULT_STORE_SETTINGS;
    } catch {
      return DEFAULT_STORE_SETTINGS;
    }
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Product[]) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OrderRecord[]) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [activeSubCategory, setActiveSubCategory] =
    useState<SubCategoryId>('all');
  const [priceRange, setPriceRange] = useState<PriceRangeId>('all');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('সকল উপাদান');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');
  const [showcaseTab, setShowcaseTab] = useState<'combos' | 'bestsellers'>(
    'combos',
  );

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<'cart' | 'checkout'>(
    'cart',
  );
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<LegalTab | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Firebase Auth & Admin RBAC state
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [adminMembers, setAdminMembers] = useState<AdminMemberRecord[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<UserProfileRecord[]>(
    [],
  );

  const isPrimaryOwner =
    Boolean(currentUser?.emailVerified) &&
    currentUser?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;

  const evaluateAdminSession = useCallback(async (user: User | null) => {
    if (!user) {
      setIsAuthorizedAdmin(false);
      setAdminMembers([]);
      setRegisteredUsers([]);
      setCheckingAdmin(false);
      return;
    }

    setCheckingAdmin(true);
    try {
      await syncUserProfile(user).catch(() => undefined);
      const allowed = await checkIsUserAdmin(user);
      setIsAuthorizedAdmin(allowed);

      if (allowed) {
        const remoteOrders = await fetchAdminOrders().catch(() => []);
        if (remoteOrders.length > 0) {
          setOrders((prev) => {
            const seen = new Set(remoteOrders.map((o) => o.orderId));
            return [
              ...remoteOrders,
              ...prev.filter((localO) => !seen.has(localO.orderId)),
            ];
          });
        }

        if (
          user.emailVerified &&
          user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
        ) {
          const dir = await fetchAdminAccessDirectory().catch(() => ({
            admins: [],
            registeredUsers: [],
          }));
          setAdminMembers(dir.admins);
          setRegisteredUsers(dir.registeredUsers);
        }
      }
    } catch {
      setIsAuthorizedAdmin(false);
    } finally {
      setCheckingAdmin(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      void evaluateAdminSession(user);
    });
    return unsubscribe;
  }, [evaluateAdminSession]);

  // Load public storefront catalog & settings from Firestore on boot
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [remoteProducts, remoteSettings] = await Promise.all([
          fetchPublicCatalog().catch(() => null),
          fetchPublicStoreSettings().catch(() => null),
        ]);
        if (!active) return;
        if (remoteProducts && remoteProducts.length > 0) {
          setProducts(remoteProducts);
        }
        if (remoteSettings) {
          setSettings(remoteSettings);
        }
      } catch {
        // fallback gracefully to initial/local catalog
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // ignore storage quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleCategoryChange = (
    category: CategoryId,
    combosOnly = false,
  ) => {
    setActiveCategory(category);
    setActiveSubCategory(combosOnly ? 'combos' : 'all');
  };

  const handleQuickCardSelect = (
    category: CategoryId,
    subCategory: SubCategoryId = 'all',
  ) => {
    setActiveCategory(category);
    setActiveSubCategory(subCategory);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({behavior: 'smooth'});
  };

  const showcaseProducts = useMemo(() => {
    if (showcaseTab === 'combos') {
      return products.filter((p) => p.isCombo).slice(0, 3);
    }
    return products.filter((p) => p.isBestSeller && !p.isCombo).slice(0, 3);
  }, [products, showcaseTab]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((product) => {
      if (activeCategory !== 'all' && product.category !== activeCategory) {
        return false;
      }
      if (
        activeSubCategory !== 'all' &&
        product.subCategory !== activeSubCategory
      ) {
        return false;
      }
      if (priceRange === 'under-1000' && product.priceBdt >= 1000) {
        return false;
      }
      if (
        priceRange === '1000-3000' &&
        (product.priceBdt < 1000 || product.priceBdt > 3000)
      ) {
        return false;
      }
      if (priceRange === 'above-3000' && product.priceBdt <= 3000) {
        return false;
      }
      if (
        selectedMaterial !== 'সকল উপাদান' &&
        product.material !== selectedMaterial
      ) {
        return false;
      }

      if (!q) return true;

      const haystack = [
        product.name,
        product.localContext,
        product.brandStyle,
        product.material,
        product.category,
        product.subCategoryLabel,
        product.shortSpec,
        product.description,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });

    if (sortOrder === 'price-asc') {
      return [...list].sort((a, b) => a.priceBdt - b.priceBdt);
    }
    if (sortOrder === 'price-desc') {
      return [...list].sort((a, b) => b.priceBdt - a.priceBdt);
    }
    return [...list].sort(
      (a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)),
    );
  }, [
    products,
    activeCategory,
    activeSubCategory,
    priceRange,
    selectedMaterial,
    searchQuery,
    sortOrder,
  ]);

  const addToCart = (
    product: Product,
    variantId: string,
    variantLabel: string,
    unitPriceBdt: number,
    quantity: number,
  ) => {
    const categoryLabel =
      product.category === 'badminton'
        ? 'ব্যাডমিন্টন'
        : product.category === 'cricket'
          ? 'ক্রিকেট'
          : 'ফুটবল';

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.productId === product.id && item.variantId === variantId,
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId,
          variantLabel,
          name: product.name,
          categoryLabel,
          unitPriceBdt,
          quantity,
          visual: product.visual,
        },
      ];
    });

    setToastMessage(`"${product.name}" কার্টে যোগ করা হয়েছে`);
  };

  const handleQuickAdd = (product: Product) => {
    const defaultVariant = product.variants[0];
    if (!defaultVariant || !product.inStock || product.stockCount <= 0) return;
    const price = product.priceBdt + (defaultVariant.priceDelta ?? 0);
    addToCart(product, defaultVariant.id, defaultVariant.label, price, 1);
  };

  const handleOrderNowCod = (
    product: Product,
    variantId: string,
    variantLabel: string,
    unitPriceBdt: number,
    quantity: number,
  ) => {
    addToCart(product, variantId, variantLabel, unitPriceBdt, quantity);
    setCartInitialStep('checkout');
    setIsCartOpen(true);
  };

  const handleUpdateQty = (
    productId: string,
    variantId: string,
    delta: number,
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantId === variantId
            ? {...item, quantity: item.quantity + delta}
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(item.productId === productId && item.variantId === variantId),
      ),
    );
  };

  const handleOrderPlaced = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const orderedQty = order.items
          .filter((i) => i.productId === p.id)
          .reduce((sum, i) => sum + i.quantity, 0);
        if (orderedQty === 0) return p;
        const nextStock = Math.max(0, p.stockCount - orderedQty);
        return {
          ...p,
          stockCount: nextStock,
          inStock: nextStock > 0,
        };
      }),
    );
    setCart([]);
    void createOrderAtomic(order).catch(() => {
      // local order receipt remains saved in state/localStorage
    });
  };

  const handleResetFilters = () => {
    setActiveCategory('all');
    setActiveSubCategory('all');
    setPriceRange('all');
    setSelectedMaterial('সকল উপাদান');
    setSearchQuery('');
  };

  // Admin handlers (gated by authorized Firebase Admin session)
  const handleAddProduct = (newProduct: Product) => {
    setProducts((prev) => [newProduct, ...prev]);
    void saveProductToFirestore(newProduct)
      .then(() => setToastMessage(`"${newProduct.name}" ক্যাটালগে যোগ হয়েছে`))
      .catch(() => setToastMessage('পণ্য সংরক্ষণে সমস্যা হয়েছে।'));
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p)),
    );
    void saveProductToFirestore(updatedProduct)
      .then(() => setToastMessage(`"${updatedProduct.name}" আপডেট করা হয়েছে`))
      .catch(() => setToastMessage('পণ্য আপডেটে সমস্যা হয়েছে।'));
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    void deleteProductFromFirestore(productId)
      .then(() => setToastMessage('পণ্যটি তালিকা থেকে মুছে ফেলা হয়েছে'))
      .catch(() => setToastMessage('পণ্য মুছতে সমস্যা হয়েছে।'));
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? {...o, status} : o)),
    );
    void updateOrderStatusAtomic(orderId, status)
      .then(() =>
        setToastMessage(`অর্ডার #${orderId} এর অবস্থা "${status}" করা হয়েছে`),
      )
      .catch(() => setToastMessage('অর্ডার স্ট্যাটাস আপডেটে সমস্যা হয়েছে।'));
  };

  const handleUpdateSettings = (nextSettings: StoreSettings) => {
    setSettings(nextSettings);
    void saveStoreSettingsToFirestore(nextSettings)
      .then(() =>
        setToastMessage('দোকানের যোগাযোগ ও ঠিকানা সেটিংস সংরক্ষিত হয়েছে'),
      )
      .catch(() => setToastMessage('সেটিংস সংরক্ষণে সমস্যা হয়েছে।'));
  };

  const handleResetDemoData = () => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setSettings(DEFAULT_STORE_SETTINGS);
    setCart([]);
    void seedInitialCatalogAndSettings(INITIAL_PRODUCTS, DEFAULT_STORE_SETTINGS)
      .then(() =>
        setToastMessage('সব পণ্য ও সেটিংস ডেটাবেসে সিঙ্ক ও রিসেট করা হয়েছে'),
      )
      .catch(() => setToastMessage('ডেটা সিঙ্ক করতে সমস্যা হয়েছে।'));
  };

  const handleGrantAdminAccess = async (targetUser: UserProfileRecord) => {
    if (!currentUser?.email) return;
    try {
      await grantAdminAccess(targetUser, currentUser.email);
      const dir = await fetchAdminAccessDirectory();
      setAdminMembers(dir.admins);
      setRegisteredUsers(dir.registeredUsers);
      setToastMessage(`${targetUser.email} কে অ্যাডমিন অ্যাক্সেস দেওয়া হয়েছে`);
    } catch {
      setToastMessage('অ্যাডমিন অ্যাক্সেস দিতে সমস্যা হয়েছে।');
    }
  };

  const handleRevokeAdminAccess = async (uid: string) => {
    try {
      await revokeAdminAccess(uid);
      const dir = await fetchAdminAccessDirectory();
      setAdminMembers(dir.admins);
      setRegisteredUsers(dir.registeredUsers);
      setToastMessage('অ্যাডমিন অ্যাক্সেস অপসারণ করা হয়েছে');
    } catch {
      setToastMessage('অ্যাডমিন অ্যাক্সেস অপসারণে সমস্যা হয়েছে।');
    }
  };

  const handleAdminLogout = async () => {
    await signOut(auth);
    setIsAuthorizedAdmin(false);
    setToastMessage('অ্যাডমিন প্যানেল থেকে লগআউট সম্পন্ন হয়েছে');
  };

  if (viewMode === 'admin') {
    if (!authReady || checkingAdmin || !currentUser || !isAuthorizedAdmin) {
      return (
        <AdminLoginPanel
          settings={settings}
          authReady={authReady}
          currentUser={currentUser}
          checkingAdmin={checkingAdmin}
          isAuthorizedAdmin={isAuthorizedAdmin}
          onAuthRefresh={async () => {
            await evaluateAdminSession(auth.currentUser);
          }}
          onCloseAdmin={() => setViewMode('storefront')}
        />
      );
    }

    return (
      <>
        <AdminDashboard
          products={products}
          orders={orders}
          settings={settings}
          adminEmail={currentUser.email ?? BOOTSTRAPPED_ADMIN_EMAIL}
          isPrimaryOwner={isPrimaryOwner}
          adminMembers={adminMembers}
          registeredUsers={registeredUsers}
          onGrantAdminAccess={handleGrantAdminAccess}
          onRevokeAdminAccess={handleRevokeAdminAccess}
          onLogout={handleAdminLogout}
          onUpdateSettings={handleUpdateSettings}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onResetDemoData={handleResetDemoData}
          onCloseAdmin={() => setViewMode('storefront')}
        />
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 rounded-lg bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg"
          >
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subCategories = SUBCATEGORY_OPTIONS[activeCategory];
  const hasActiveFilters =
    activeCategory !== 'all' ||
    activeSubCategory !== 'all' ||
    priceRange !== 'all' ||
    selectedMaterial !== 'সকল উপাদান' ||
    Boolean(searchQuery);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        settings={settings}
        activeCategory={activeCategory}
        showCombosOnly={activeSubCategory === 'combos'}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectCategory={handleCategoryChange}
        cartCount={totalCartItems}
        onOpenCart={() => {
          setCartInitialStep('cart');
          setIsCartOpen(true);
        }}
        onOpenTracker={() => setIsTrackerOpen(true)}
        onOpenAdmin={() => setViewMode('admin')}
      />

      <main>
        <HeroSection
          settings={settings}
          onShopNow={() => {
            const el = document.getElementById('catalog');
            if (el) el.scrollIntoView({behavior: 'smooth'});
          }}
          onSelectCategory={handleCategoryChange}
        />

        {/* Section 2: Category Quick-Cards + Best Sellers & Combo Offers */}
        <section
          id="combos"
          className="border-b border-slate-200 bg-white py-10 sm:py-12"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* 4 Category Quick-Cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                {
                  title: 'ব্যাডমিন্টন',
                  subtitle: 'কার্বন র‍্যাকেট, ফেদার শাটল ও নেট',
                  cat: 'badminton' as CategoryId,
                  sub: 'all' as SubCategoryId,
                  count: products.filter((p) => p.category === 'badminton')
                    .length,
                },
                {
                  title: 'ক্রিকেট ব্যাট',
                  subtitle: 'টেপ টেনিস, কাশ্মীর ও ইংলিশ উইলো',
                  cat: 'cricket' as CategoryId,
                  sub: 'cricket-bats' as SubCategoryId,
                  count: products.filter(
                    (p) => p.subCategory === 'cricket-bats',
                  ).length,
                },
                {
                  title: 'ক্রিকেট বল',
                  subtitle: 'লাল ও হলুদ টেপ টেনিস, লেদার ও কর্ক',
                  cat: 'cricket' as CategoryId,
                  sub: 'cricket-balls' as SubCategoryId,
                  count: products.filter(
                    (p) => p.subCategory === 'cricket-balls',
                  ).length,
                },
                {
                  title: 'ফুটবল',
                  subtitle: 'সাইজ ৪ ও ৫ ম্যাচ বল, গ্লাভস ও বুট',
                  cat: 'football' as CategoryId,
                  sub: 'all' as SubCategoryId,
                  count: products.filter((p) => p.category === 'football')
                    .length,
                },
              ].map((card) => (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => handleQuickCardSelect(card.cat, card.sub)}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-900 hover:bg-white"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                      {toBnDigits(card.count)}টি পণ্য
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-900"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-4">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      {card.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {card.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Best Sellers & Combo Offers Showcase */}
            <div className="mt-12">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold text-orange-600">
                    স্পেশাল সাশ্রয়ী প্যাকেজ ও জনপ্রিয় পণ্য
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                    {showcaseTab === 'combos'
                      ? 'কম্বো অফার — একসাথে কিনুন ও সাশ্রয় করুন'
                      : 'সর্বাধিক বিক্রিত বেস্ট সেলার পণ্য'}
                  </h2>
                </div>

                <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setShowcaseTab('combos')}
                    className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      showcaseTab === 'combos'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    কম্বো অফার
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowcaseTab('bestsellers')}
                    className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      showcaseTab === 'bestsellers'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    বেস্ট সেলার
                  </button>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {showcaseProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    settings={settings}
                    onQuickView={setSelectedProduct}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Full Shop & Product Filtering */}
        <section
          id="catalog"
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
        >
          <div className="flex flex-col gap-5 border-b border-slate-200 pb-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-semibold text-emerald-700">
                  ন্যাশনাল খেলা ঘর · সকল পণ্যের মূল্য বাংলাদেশি টাকায় (৳)
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                  সকল ক্রীড়া সামগ্রী ও ফিল্টার
                </h2>
              </div>

              {/* Price Range, Material & Sort Filters */}
              <div className="flex flex-wrap items-center gap-3">
                <select
                  aria-label="মূল্য অনুযায়ী ফিল্টার"
                  value={priceRange}
                  onChange={(e) =>
                    setPriceRange(e.target.value as PriceRangeId)
                  }
                  className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-slate-900 focus:outline-none"
                >
                  {PRICE_RANGES.map((range) => (
                    <option key={range.id} value={range.id}>
                      {range.label}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="উপাদান অনুযায়ী ফিল্টার"
                  value={selectedMaterial}
                  onChange={(e) => setSelectedMaterial(e.target.value)}
                  className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 focus:border-slate-900 focus:outline-none"
                >
                  {MATERIAL_FILTERS.map((mat) => (
                    <option key={mat} value={mat}>
                      {mat}
                    </option>
                  ))}
                </select>

                <div className="relative flex items-center">
                  <SlidersHorizontal
                    className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"
                    aria-hidden="true"
                  />
                  <select
                    aria-label="সাজানোর ক্রম"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                    className="h-10 rounded-lg border border-slate-300 bg-white pl-8 pr-4 text-xs font-semibold text-slate-800 focus:border-slate-900 focus:outline-none"
                  >
                    <option value="featured">জনপ্রিয় প্রথম</option>
                    <option value="price-asc">কম দাম থেকে বেশি</option>
                    <option value="price-desc">বেশি দাম থেকে কম</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Category Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="খেলার ক্যাটাগরি"
                className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/75 p-1"
              >
                {CATEGORY_TABS.map((tab) => {
                  const isActive = activeCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={isActive}
                      type="button"
                      onClick={() => handleCategoryChange(tab.id, false)}
                      className={`inline-flex min-h-[40px] items-center rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-700 hover:text-slate-950'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {searchQuery && (
                <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600">
                  <span>
                    খোঁজ:{' '}
                    <strong className="text-slate-900">{searchQuery}</strong>
                  </span>
                  <button
                    type="button"
                    aria-label="সার্চ মুছুন"
                    onClick={() => setSearchQuery('')}
                    className="text-slate-400 hover:text-slate-900"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Sub-category Filter Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              {subCategories.map((sub) => {
                const isSelected = activeSubCategory === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setActiveSubCategory(sub.id)}
                    className={`min-h-[36px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results Count Bar */}
          <div className="mt-6 flex items-center justify-between text-xs text-slate-500">
            <p className="tabular-nums">
              মোট {toBnDigits(products.length)}টির মধ্যে{' '}
              <span className="font-semibold text-slate-900">
                {toBnDigits(filteredProducts.length)}টি
              </span>{' '}
              পণ্য দেখানো হচ্ছে
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="font-semibold text-orange-600 hover:text-orange-700"
              >
                সব ফিল্টার রিসেট করুন
              </button>
            )}
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="mt-8 rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
              <p className="font-display text-lg font-semibold text-slate-900">
                কোনো পণ্য পাওয়া যায়নি
              </p>
              <p className="mt-1 text-sm text-slate-500">
                অনুগ্রহ করে মূল্য, উপাদান বা সার্চ শব্দ পরিবর্তন করে আবার চেষ্টা
                করুন।
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                সকল পণ্য দেখুন
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  settings={settings}
                  onQuickView={setSelectedProduct}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer
        settings={settings}
        onSelectCategory={handleCategoryChange}
        onOpenTracker={() => setIsTrackerOpen(true)}
        onOpenAdmin={() => setViewMode('admin')}
        onOpenLegal={(tab) => setLegalModalTab(tab)}
      />

      {/* Multi-View Product Detail Modal */}
      <ProductModal
        product={selectedProduct}
        settings={settings}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
        onOrderNowCod={handleOrderNowCod}
      />

      {/* Cart & 1-Page Checkout Slide-Over Drawer */}
      <CartCheckoutDrawer
        isOpen={isCartOpen}
        initialStep={cartInitialStep}
        settings={settings}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onOrderPlaced={handleOrderPlaced}
      />

      {/* Order Tracking Modal */}
      <OrderTrackerModal
        isOpen={isTrackerOpen}
        onClose={() => setIsTrackerOpen(false)}
        orders={orders}
      />

      {/* Terms & Conditions / Privacy Policy Modal */}
      <LegalPolicyModal
        isOpen={legalModalTab !== null}
        activeTab={legalModalTab ?? 'terms'}
        settings={settings}
        onTabChange={(tab) => setLegalModalTab(tab)}
        onClose={() => setLegalModalTab(null)}
      />

      {/* Non-intrusive Cart Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-lg bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setCartInitialStep('cart');
              setIsCartOpen(true);
            }}
            className="font-semibold text-emerald-400 hover:text-emerald-300 whitespace-nowrap"
          >
            কার্ট দেখুন
          </button>
        </div>
      )}
    </div>
  );
}
