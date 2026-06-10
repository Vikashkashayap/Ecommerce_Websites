import { IOrder } from '../models/Order';

export const generateGSTInvoice = (order: IOrder, companyDetails: Record<string, string>) => {
  const subtotal = order.itemsPrice;
  const cgst = order.taxPrice / 2;
  const sgst = order.taxPrice / 2;

  return {
    invoiceNumber: order.invoiceNumber || `INV-${order.orderNumber}`,
    invoiceDate: new Date().toISOString(),
    company: companyDetails,
    customer: {
      name: order.shippingAddress.fullName,
      phone: order.shippingAddress.phone,
      address: `${order.shippingAddress.addressLine1}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.postalCode}`,
    },
    items: order.items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      rate: item.price,
      amount: item.price * item.quantity,
      hsn: '998314',
      gstRate: 18,
    })),
    summary: {
      subtotal,
      cgst,
      sgst,
      totalTax: order.taxPrice,
      shipping: order.shippingPrice,
      discount: order.discountAmount,
      grandTotal: order.totalPrice,
    },
  };
};
