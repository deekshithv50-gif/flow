export interface Vendor {
  id: number;
  name: string;
  location: string;
  specialty: string;
  harvestWindow: string;
  rating: number;
  imageUrl: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  unit: string;
  sku: string;
  category: string;
  stock: number;
  vendorId: number;
  vendorName: string;
  origin: string;
  description: string;
  imageUrl: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderReceipt {
  orderId: string;
  status: string;
  paymentMethod: string;
  items: Array<{
    productId: number;
    name: string;
    sku: string;
    unit: string;
    price: number;
    quantity: number;
    lineTotal: number;
  }>;
  subtotal: number;
  deliveryFee: number;
  total: number;
  customer: {
    name: string;
    phone: string;
    address: string;
    postalCode: string;
  };
  createdAt: string;
}
