import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendEmail = async (to: string, subject: string, html: string) => {
  if (!process.env.SMTP_USER) {
    console.log(`[Email skipped] To: ${to}, Subject: ${subject}`);
    return;
  }
  await transporter.sendMail({
    from: `"ShopVerse" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  });
};

export const sendOrderConfirmation = async (email: string, orderNumber: string, total: number) => {
  await sendEmail(
    email,
    `Order Confirmed - ${orderNumber}`,
    `<h2>Thank you for your order!</h2><p>Order <strong>${orderNumber}</strong> has been placed successfully.</p><p>Total: ₹${total}</p>`
  );
};

export const sendAbandonedCartEmail = async (email: string, itemCount: number) => {
  await sendEmail(
    email,
    'You left items in your cart',
    `<h2>Complete your purchase</h2><p>You have ${itemCount} item(s) waiting in your cart. Don't miss out!</p>`
  );
};

export const sendLowStockAlert = async (email: string, productName: string, stock: number) => {
  await sendEmail(
    email,
    `Low Stock Alert: ${productName}`,
    `<p>Product <strong>${productName}</strong> is running low. Current stock: ${stock}</p>`
  );
};
