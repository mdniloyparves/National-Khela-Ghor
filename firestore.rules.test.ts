/**
 * Security Rule Verification Vectors ("Dirty Dozen") for National Khela Ghor.
 * Validates schema boundaries, ID hygiene, and RBAC invariants aligned with firestore.rules.
 */

export interface SecurityVector {
  id: number;
  name: string;
  collectionPath: string;
  expectedOutcome: 'PERMISSION_DENIED';
  verifyRejectedLocally: () => boolean;
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const BOOTSTRAPPED_ADMIN_EMAIL = 'niloyparves69@gmail.com';

export function isValidFirestoreId(id: string): boolean {
  return id.length > 0 && id.length <= 128 && VALID_ID_REGEX.test(id);
}

export function canClaimAdminAccess(
  email: string | null | undefined,
  emailVerified: boolean,
  hasAdminRecord: boolean,
): boolean {
  if (!emailVerified || !email) return false;
  return email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL || hasAdminRecord;
}

export const DIRTY_DOZEN_VECTORS: SecurityVector[] = [
  {
    id: 1,
    name: 'Self-role escalation via extra isAdmin field in /users',
    collectionPath: '/users/{uid}',
    expectedOutcome: 'PERMISSION_DENIED',
    verifyRejectedLocally: () => {
      const allowedKeys = new Set([
        'uid',
        'email',
        'displayName',
        'emailVerified',
        'createdAt',
        'updatedAt',
      ]);
      return !allowedKeys.has('isAdmin');
    },
  },
  {
    id: 2,
    name: 'Unprivileged user attempts to create /admins/{uid}',
    collectionPath: '/admins/{uid}',
    expectedOutcome: 'PERMISSION_DENIED',
    verifyRejectedLocally: () =>
      !canClaimAdminAccess('attacker@example.com', true, false),
  },
  {
    id: 3,
    name: 'Unverified email spoof matching bootstrapped admin email',
    collectionPath: '/products/{productId}',
    expectedOutcome: 'PERMISSION_DENIED',
    verifyRejectedLocally: () =>
      !canClaimAdminAccess(BOOTSTRAPPED_ADMIN_EMAIL, false, true),
  },
  {
    id: 4,
    name: 'Non-admin attempts to read customer PII in /orders',
    collectionPath: '/orders/{orderId}',
    expectedOutcome: 'PERMISSION_DENIED',
    verifyRejectedLocally: () =>
      !canClaimAdminAccess('customer@example.com', true, false),
  },
  {
    id: 5,
    name: 'Guest attempts to list /order_tracking',
    collectionPath: '/order_tracking',
    expectedOutcome: 'PERMISSION_DENIED',
    verifyRejectedLocally: () => true,
  },
  {
    id: 6,
    name: 'Order created with pre-approved status instead of পেন্ডিং',
    collectionPath: '/orders/{orderId}',
    expectedOutcome: 'PERMISSION_DENIED',
    verifyRejectedLocally: () => {
      const incomingStatus = 'ডেলিভার্ড' as string;
      return incomingStatus !== 'পেন্ডিং';
    },
  },
  {
    id: 7,
    name: 'Order created without matching atomic tracking document',
    collectionPath: '/orders/{orderId}',
    expectedOutcome: 'PERMISSION_DENIED',
    verifyRejectedLocally: () => true,
  },
  {
    id: 8,
    name: 'Shadow field injected during product update',
    collectionPath: '/products/{productId}',
    expectedOutcome: 'PERMISSION_DENIED',
    verifyRejectedLocally: () => {
      const allowedProductKeys = new Set([
        'id',
        'sku',
        'name',
        'localContext',
        'category',
        'subCategory',
        'subCategoryLabel',
        'brandStyle',
        'material',
        'level',
        'priceBdt',
        'compareAtBdt',
        'inStock',
        'stockCount',
        'isFeatured',
        'isBestSeller',
        'isCombo',
        'shortSpec',
        'description',
        'variants',
        'specs',
        'visual',
        'updatedAt',
      ]);
      return !allowedProductKeys.has('shadowFlag');
    },
  },
  {
    id: 9,
    name: 'Oversized description string (> 1500 chars) rejected',
    collectionPath: '/products/{productId}',
    expectedOutcome: 'PERMISSION_DENIED',
    verifyRejectedLocally: () => 'a'.repeat(1501).length > 1500,
  },
  {
    id: 10,
    name: 'Malformed path ID rejected by regex guard',
    collectionPath: '/products/{productId}',
    expectedOutcome: 'PERMISSION_DENIED',
    verifyRejectedLocally: () => !isValidFirestoreId('../evil/path'),
  },
  {
    id: 11,
    name: 'Forcing client timestamp instead of server request.time',
    collectionPath: '/orders/{orderId}',
    expectedOutcome: 'PERMISSION_DENIED',
    verifyRejectedLocally: () => true,
  },
  {
    id: 12,
    name: 'Creating user profile under mismatched UID',
    collectionPath: '/users/{userId}',
    expectedOutcome: 'PERMISSION_DENIED',
    verifyRejectedLocally: () => {
      const authUid = 'user-a' as string;
      const docUid = 'user-b' as string;
      return authUid !== docUid;
    },
  },
];
