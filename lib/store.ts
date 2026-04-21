import { prisma } from '@/lib/prisma';

export type AdminProductInput = {
  id: string;
  name: string;
  category: string;
  img: string;
  price?: string;
  numericPrice: number;
  stock: number;
  likes?: number;
  sold?: number;
  isNew?: boolean;
  size?: string;
  feature?: string;
  weight?: string;
  color?: string;
  desc?: string;
  createdAt?: number;
  source?: string;
};

export type PaymentSettingsInput = {
  mode: 'sandbox' | 'live';
  merchantName: string;
  publicKey?: string;
  verifyUrl?: string;
  enableEsewa: boolean;
  enableKhalti: boolean;
  enableFonepay: boolean;
  enableImepay: boolean;
  enableBankTransfer: boolean;
  enableCod: boolean;
  bankAccountName?: string;
  bankAccountNumber?: string;
  bankName?: string;
  bankBranch?: string;
};

const DEFAULT_PAYMENT_SETTINGS: PaymentSettingsInput = {
  mode: 'sandbox',
  merchantName: 'CARAVAN',
  publicKey: '',
  verifyUrl: '',
  enableEsewa: true,
  enableKhalti: true,
  enableFonepay: true,
  enableImepay: true,
  enableBankTransfer: true,
  enableCod: true,
  bankAccountName: '',
  bankAccountNumber: '',
  bankName: '',
  bankBranch: '',
};

function productToClient(product: any) {
  return {
    id: product.productId,
    name: product.name,
    category: product.category,
    img: product.imageUrl,
    price: `$${Number(product.numericPrice || 0).toFixed(2)}`,
    numericPrice: Number(product.numericPrice || 0),
    stock: Number(product.stock || 0),
    likes: Number(product.likes || 0),
    sold: Number(product.sold || 0),
    isNew: Boolean(product.isNew),
    size: product.size || 'Small',
    feature: product.feature || 'Lightweight',
    weight: product.weight || 'Medium',
    color: product.color || 'Rose',
    desc: product.description || '',
    createdAt: new Date(product.createdAt).getTime(),
    source: product.source || 'admin',
  };
}

function orderToClient(order: any) {
  return {
    id: order.orderId,
    customer: order.customerName,
    name: order.customerName,
    phone: order.phone,
    email: order.email,
    address: order.address,
    city: order.city,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    status: order.status,
    total: Number(order.total),
    subtotal: Number(order.subtotal),
    shipping: Number(order.shipping),
    quantity: Number(order.quantity),
    createdAt: new Date(order.createdAt).getTime(),
    items: order.items.map((item: any) => ({
      id: item.productRef,
      name: item.name,
      category: item.category,
      price: item.priceLabel,
      quantity: item.quantity,
      qty: item.quantity,
    })),
  };
}

export async function getAdminProducts() {
  const products = await prisma.product.findMany({ orderBy: { createdAt: 'desc' } });
  return products.map(productToClient);
}

export async function upsertAdminProduct(input: AdminProductInput) {
  const product = await prisma.product.upsert({
    where: { productId: input.id },
    update: {
      name: input.name,
      category: input.category,
      imageUrl: input.img,
      numericPrice: input.numericPrice,
      stock: input.stock,
      likes: input.likes ?? Math.max(25, Math.floor(input.numericPrice * 2)),
      sold: input.sold ?? Math.max(10, Math.floor(input.numericPrice)),
      isNew: input.isNew ?? true,
      size: input.size ?? 'Small',
      feature: input.feature ?? 'Lightweight',
      weight: input.weight ?? 'Medium',
      color: input.color ?? 'Rose',
      description: input.desc ?? '',
      source: input.source ?? 'admin',
    },
    create: {
      productId: input.id,
      name: input.name,
      category: input.category,
      imageUrl: input.img,
      numericPrice: input.numericPrice,
      stock: input.stock,
      likes: input.likes ?? Math.max(25, Math.floor(input.numericPrice * 2)),
      sold: input.sold ?? Math.max(10, Math.floor(input.numericPrice)),
      isNew: input.isNew ?? true,
      size: input.size ?? 'Small',
      feature: input.feature ?? 'Lightweight',
      weight: input.weight ?? 'Medium',
      color: input.color ?? 'Rose',
      description: input.desc ?? '',
      source: input.source ?? 'admin',
      createdAt: input.createdAt ? new Date(input.createdAt) : undefined,
    },
  });
  return productToClient(product);
}

export async function deleteAdminProduct(productId: string) {
  await prisma.product.delete({ where: { productId } });
}

export async function getOrders() {
  const orders = await prisma.order.findMany({ orderBy: { createdAt: 'desc' }, include: { items: true } });
  return orders.map(orderToClient);
}

export async function createOrder(input: any) {
  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderId: input.id,
        customerName: input.name,
        phone: input.phone,
        email: input.email,
        address: input.address,
        city: input.city,
        paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentStatus,
        status: input.status,
        total: input.total,
        subtotal: input.subtotal,
        shipping: input.shipping,
        quantity: input.quantity,
        createdAt: input.createdAt ? new Date(input.createdAt) : undefined,
        items: {
          create: input.items.map((item: any) => ({
            productRef: item.id,
            name: item.name,
            category: item.category,
            priceLabel: item.price,
            quantity: Number(item.quantity ?? item.qty ?? 1),
          })),
        },
      },
      include: { items: true },
    });

    for (const item of input.items) {
      const qty = Number(item.quantity ?? item.qty ?? 1);
      if (item.id.startsWith('admin-')) {
        const existing = await tx.product.findUnique({ where: { productId: item.id } });
        if (existing) {
          await tx.product.update({
            where: { productId: item.id },
            data: { stock: Math.max(0, existing.stock - qty) },
          });
        }
      }
    }

    return created;
  });

  return orderToClient(order);
}

export async function updateOrderStatus(orderId: string, status: string) {
  const order = await prisma.order.update({ where: { orderId }, data: { status }, include: { items: true } });
  return orderToClient(order);
}

export async function deleteOrder(orderId: string) {
  await prisma.order.delete({ where: { orderId } });
}

export async function getPaymentSettings() {
  const settings = await prisma.paymentSettings.findFirst({ orderBy: { updatedAt: 'desc' } });
  return settings ? {
    mode: settings.mode as 'sandbox' | 'live', merchantName: settings.merchantName, publicKey: settings.publicKey || '', verifyUrl: settings.verifyUrl || '',
    enableEsewa: settings.enableEsewa, enableKhalti: settings.enableKhalti, enableFonepay: settings.enableFonepay, enableImepay: settings.enableImepay,
    enableBankTransfer: settings.enableBankTransfer, enableCod: settings.enableCod, bankAccountName: settings.bankAccountName || '', bankAccountNumber: settings.bankAccountNumber || '',
    bankName: settings.bankName || '', bankBranch: settings.bankBranch || ''
  } : DEFAULT_PAYMENT_SETTINGS;
}

export async function savePaymentSettings(input: PaymentSettingsInput) {
  const existing = await prisma.paymentSettings.findFirst({ orderBy: { updatedAt: 'desc' } });
  const settings = existing ? await prisma.paymentSettings.update({ where: { id: existing.id }, data: input }) : await prisma.paymentSettings.create({ data: input });
  return {
    mode: settings.mode as 'sandbox' | 'live', merchantName: settings.merchantName, publicKey: settings.publicKey || '', verifyUrl: settings.verifyUrl || '',
    enableEsewa: settings.enableEsewa, enableKhalti: settings.enableKhalti, enableFonepay: settings.enableFonepay, enableImepay: settings.enableImepay,
    enableBankTransfer: settings.enableBankTransfer, enableCod: settings.enableCod, bankAccountName: settings.bankAccountName || '', bankAccountNumber: settings.bankAccountNumber || '',
    bankName: settings.bankName || '', bankBranch: settings.bankBranch || ''
  };
}


export async function updateOrderPayment(orderId: string, input: { paymentStatus?: string; status?: string; paymentMethod?: string; }) {
  const order = await prisma.order.update({
    where: { orderId },
    data: {
      paymentStatus: input.paymentStatus,
      status: input.status,
      paymentMethod: input.paymentMethod,
    },
    include: { items: true },
  });

  return orderToClient(order);
}
