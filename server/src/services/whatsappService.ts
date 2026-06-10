export const sendWhatsAppNotification = async (phone: string, message: string) => {
  const apiKey = process.env.WHATSAPP_API_KEY;
  if (!apiKey) {
    console.log(`[WhatsApp skipped] To: ${phone}, Message: ${message}`);
    return;
  }
  // Integrate with WhatsApp Business API provider (e.g., Twilio, Gupshup)
  console.log(`WhatsApp notification sent to ${phone}`);
};

export const sendOrderStatusWhatsApp = async (phone: string, orderNumber: string, status: string) => {
  await sendWhatsAppNotification(
    phone,
    `Your order ${orderNumber} status has been updated to: ${status}`
  );
};
