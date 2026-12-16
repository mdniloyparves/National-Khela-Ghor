import {CartItem, OrderRecord, StoreSettings} from '../types/store';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBnDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatBdt(amount: number): string {
  return `৳ ${toBnDigits(amount.toLocaleString('en-IN'))}`;
}

export function isValidBdPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s-]/g, '');
  return /^(\+?88)?01[3-9]\d{8}$/.test(cleaned);
}

export function buildSingleProductWhatsAppUrl(
  whatsappDigits: string,
  productName: string,
  variantLabel: string,
  quantity: number,
  unitPriceBdt: number,
): string {
  const cleanDigits = whatsappDigits.replace(/[^\d]/g, '') || '8801714998799';
  const total = unitPriceBdt * quantity;
  const message = [
    'আসসালামু আলাইকুম ন্যাশনাল খেলা ঘর! আমি নিচের পণ্যটি অর্ডার করতে চাই:',
    '',
    `পণ্য: ${productName}`,
    `ধরন/সাইজ: ${variantLabel}`,
    `পরিমাণ: ${toBnDigits(quantity)}টি`,
    `মূল্য: ${formatBdt(total)}`,
  ].join('\n');

  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export function buildCartWhatsAppUrl(
  whatsappDigits: string,
  items: CartItem[],
  subtotalBdt: number,
  deliveryFeeBdt: number,
  totalBdt: number,
  zoneLabel: string,
): string {
  const cleanDigits = whatsappDigits.replace(/[^\d]/g, '') || '8801714998799';
  const itemLines = items.map(
    (item, idx) =>
      `${toBnDigits(idx + 1)}. ${item.name} (${item.variantLabel}) × ${toBnDigits(
        item.quantity,
      )} — ${formatBdt(item.unitPriceBdt * item.quantity)}`,
  );

  const message = [
    'আসসালামু আলাইকুম ন্যাশনাল খেলা ঘর! আমি নিচের পণ্যটি অর্ডার করতে চাই:',
    '',
    ...itemLines,
    '',
    `মোট মূল্য: ${formatBdt(subtotalBdt)}`,
    `ডেলিভারি চার্জ (${zoneLabel}): ${formatBdt(deliveryFeeBdt)}`,
    `সর্বমোট: ${formatBdt(totalBdt)}`,
  ].join('\n');

  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export function generateInvoiceText(
  order: OrderRecord,
  settings: StoreSettings,
): string {
  const paymentLabel =
    order.paymentMethod === 'cod'
      ? 'ক্যাশ অন ডেলিভারি'
      : order.paymentMethod === 'bkash'
        ? `বিকাশ (TrxID: ${order.transactionId ?? ''})`
        : `নগদ (TrxID: ${order.transactionId ?? ''})`;

  const zoneLabel =
    order.deliveryZone === 'dhaka'
      ? 'ঢাকার ভেতরে'
      : order.deliveryZone === 'pickup'
        ? 'শোরুম পিকআপ (মাগুরা)'
        : 'ঢাকার বাইরে';

  const lines = [
    '====================================================',
    `          ${settings.storeNameBn} (${settings.storeNameEn})`,
    `          প্রোপ্রাইটর: ${settings.proprietorName}`,
    `          ঠিকানা: ${settings.address}`,
    `          মোবাইল ও হোয়াটসঅ্যাপ: ${settings.phoneDisplay}`,
    '====================================================',
    `অর্ডার আইডি:    #${order.orderId}`,
    `তারিখ:          ${new Date(order.createdAt).toLocaleString('bn-BD')}`,
    `অবস্থা:         ${order.status}`,
    '----------------------------------------------------',
    `ক্রেতার নাম:    ${order.customerName}`,
    `মোবাইল নম্বর:   ${order.phone}`,
    `জেলা:           ${order.district}`,
    `ঠিকানা:         ${order.address}`,
    `পেমেন্ট পদ্ধতি:  ${paymentLabel}`,
    '----------------------------------------------------',
    'অর্ডারকৃত পণ্যসমূহ:',
    ...order.items.map(
      (item, idx) =>
        `${toBnDigits(idx + 1)}. ${item.name} (${item.variantLabel}) ×${toBnDigits(
          item.quantity,
        )} = ${formatBdt(item.unitPriceBdt * item.quantity)}`,
    ),
    '----------------------------------------------------',
    `মোট মূল্য:      ${formatBdt(order.subtotalBdt)}`,
    `ডেলিভারি চার্জ (${zoneLabel}): ${formatBdt(order.deliveryFeeBdt)}`,
    `সর্বমোট প্রদেয়: ${formatBdt(order.totalBdt)}`,
    '====================================================',
    'ন্যাশনাল খেলা ঘর-এর সাথে থাকার জন্য ধন্যবাদ!',
  ];
  return lines.join('\n');
}
