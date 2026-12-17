import {User} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  AdminMemberRecord,
  OrderRecord,
  OrderStatus,
  Product,
  StoreSettings,
  UserProfileRecord,
} from '../types/store';

function serializeProduct(product: Product) {
  const payload: Record<string, unknown> = {
    id: product.id,
    sku: product.sku,
    name: product.name,
    localContext: product.localContext,
    category: product.category,
    subCategory: product.subCategory,
    subCategoryLabel: product.subCategoryLabel,
    brandStyle: product.brandStyle,
    material: product.material,
    level: product.level,
    priceBdt: product.priceBdt,
    inStock: product.inStock,
    stockCount: Math.max(0, Math.floor(product.stockCount)),
    shortSpec: product.shortSpec,
    description: product.description,
    variants: product.variants.slice(0, 10),
    specs: product.specs.slice(0, 12),
    visual: product.visual,
    updatedAt: serverTimestamp(),
  };

  if (
    typeof product.compareAtBdt === 'number' &&
    product.compareAtBdt >= product.priceBdt
  ) {
    payload.compareAtBdt = product.compareAtBdt;
  }
  if (typeof product.isFeatured === 'boolean') {
    payload.isFeatured = product.isFeatured;
  }
  if (typeof product.isBestSeller === 'boolean') {
    payload.isBestSeller = product.isBestSeller;
  }
  if (typeof product.isCombo === 'boolean') {
    payload.isCombo = product.isCombo;
  }

  return payload;
}

export async function fetchPublicCatalog(): Promise<Product[] | null> {
  const path = 'products';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return snap.docs.map((d) => d.data() as Product);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicStoreSettings(): Promise<StoreSettings | null> {
  const path = 'settings/store';
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<StoreSettings>;
    if (!data.storeNameBn || !data.phoneDisplay) return null;
    return {
      storeNameBn: data.storeNameBn,
      storeNameEn: data.storeNameEn ?? 'National Khela Ghor',
      proprietorName: data.proprietorName ?? '',
      address: data.address ?? '',
      phoneDisplay: data.phoneDisplay,
      whatsappDigits: data.whatsappDigits ?? '8801714998799',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveProductToFirestore(product: Product): Promise<void> {
  const path = `products/${product.id}`;
  try {
    await setDoc(doc(db, 'products', product.id), serializeProduct(product));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductFromFirestore(
  productId: string,
): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveStoreSettingsToFirestore(
  settings: StoreSettings,
): Promise<void> {
  const path = 'settings/store';
  try {
    await setDoc(doc(db, 'settings', 'store'), {
      storeNameBn: settings.storeNameBn,
      storeNameEn: settings.storeNameEn,
      proprietorName: settings.proprietorName,
      address: settings.address,
      phoneDisplay: settings.phoneDisplay,
      whatsappDigits: settings.whatsappDigits,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedInitialCatalogAndSettings(
  products: Product[],
  settings: StoreSettings,
): Promise<void> {
  const path = 'products';
  try {
    const batch = writeBatch(db);
    for (const product of products.slice(0, 50)) {
      batch.set(doc(db, 'products', product.id), serializeProduct(product));
    }
    batch.set(doc(db, 'settings', 'store'), {
      storeNameBn: settings.storeNameBn,
      storeNameEn: settings.storeNameEn,
      proprietorName: settings.proprietorName,
      address: settings.address,
      phoneDisplay: settings.phoneDisplay,
      whatsappDigits: settings.whatsappDigits,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createOrderAtomic(order: OrderRecord): Promise<void> {
  const path = `orders/${order.orderId}`;
  try {
    const batch = writeBatch(db);
    const serverTime = serverTimestamp();

    const orderPayload: Record<string, unknown> = {
      orderId: order.orderId,
      createdAt: order.createdAt,
      serverCreatedAt: serverTime,
      customerName: order.customerName,
      phone: order.phone,
      district: order.district,
      address: order.address,
      deliveryZone: order.deliveryZone,
      paymentMethod: order.paymentMethod,
      items: order.items.slice(0, 30),
      subtotalBdt: order.subtotalBdt,
      deliveryFeeBdt: order.deliveryFeeBdt,
      totalBdt: order.totalBdt,
      status: 'পেন্ডিং',
    };
    if (order.transactionId) {
      orderPayload.transactionId = order.transactionId;
    }

    const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);

    batch.set(doc(db, 'orders', order.orderId), orderPayload);
    batch.set(doc(db, 'order_tracking', order.orderId), {
      orderId: order.orderId,
      district: order.district,
      itemCount,
      paymentMethod: order.paymentMethod,
      totalBdt: order.totalBdt,
      status: 'পেন্ডিং',
      createdAt: order.createdAt,
      serverCreatedAt: serverTime,
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface OrderTrackingSummary {
  orderId: string;
  district: string;
  itemCount: number;
  paymentMethod: OrderRecord['paymentMethod'];
  totalBdt: number;
  status: OrderStatus;
  createdAt: string;
}

export async function lookupOrderTrackingById(
  orderId: string,
): Promise<OrderTrackingSummary | null> {
  const normalized = orderId.trim().toUpperCase();
  if (!/^[a-zA-Z0-9_-]{4,32}$/.test(normalized)) return null;
  const path = `order_tracking/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'order_tracking', normalized));
    if (!snap.exists()) return null;
    return snap.data() as OrderTrackingSummary;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAdminOrders(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as OrderRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatusAtomic(
  orderId: string,
  status: OrderStatus,
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const orderSnap = await getDoc(doc(db, 'orders', orderId));
    if (!orderSnap.exists()) return;

    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', orderId), {status});
    const trackingSnap = await getDoc(doc(db, 'order_tracking', orderId));
    if (trackingSnap.exists()) {
      batch.update(doc(db, 'order_tracking', orderId), {status});
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncUserProfile(user: User): Promise<void> {
  if (!user.email) return;
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const displayName =
    user.displayName?.trim() || user.email.split('@')[0] || 'অ্যাডমিন';

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName,
        emailVerified: user.emailVerified,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName,
        emailVerified: user.emailVerified,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function checkIsUserAdmin(user: User): Promise<boolean> {
  if (!user.emailVerified || !user.email) return false;
  if (user.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAdminAccessDirectory(): Promise<{
  admins: AdminMemberRecord[];
  registeredUsers: UserProfileRecord[];
}> {
  try {
    const adminsSnap = await getDocs(query(collection(db, 'admins'), limit(50)));
    const admins = adminsSnap.docs.map((d) => d.data() as AdminMemberRecord);

    const usersSnap = await getDocs(query(collection(db, 'users'), limit(50)));
    const registeredUsers = usersSnap.docs.map(
      (d) => d.data() as UserProfileRecord,
    );

    return {admins, registeredUsers};
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function grantAdminAccess(
  targetUser: UserProfileRecord,
  addedByEmail: string,
): Promise<void> {
  const path = `admins/${targetUser.uid}`;
  try {
    await setDoc(doc(db, 'admins', targetUser.uid), {
      uid: targetUser.uid,
      email: targetUser.email,
      displayName: targetUser.displayName,
      addedByEmail,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function revokeAdminAccess(adminUid: string): Promise<void> {
  const path = `admins/${adminUid}`;
  try {
    await deleteDoc(doc(db, 'admins', adminUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
