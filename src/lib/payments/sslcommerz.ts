export interface CardInitResult {
  mode: "live" | "demo";
  sessionKey: string;
  redirectUrl: string;
}

export async function createSslcommerzCardPayment(params: {
  amountBdt: number;
  bookingCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  successUrl: string;
  failUrl: string;
  cancelUrl: string;
}): Promise<CardInitResult> {
  const mode = process.env.SSLCOMMERZ_MODE || "demo";
  const storeId = process.env.SSLCOMMERZ_STORE_ID;
  const storePass = process.env.SSLCOMMERZ_STORE_PASS;
  const baseUrl =
    process.env.SSLCOMMERZ_BASE_URL || "https://sandbox.sslcommerz.com";

  if (mode === "demo" || !storeId || !storePass) {
    return {
      mode: "demo",
      sessionKey: `CARD-DEMO-${params.bookingCode}`,
      redirectUrl: `/pay/${params.bookingCode}?gateway=CARD`,
    };
  }

  const form = new URLSearchParams({
    store_id: storeId,
    store_passwd: storePass,
    total_amount: String(params.amountBdt),
    currency: "BDT",
    tran_id: params.bookingCode,
    success_url: params.successUrl,
    fail_url: params.failUrl,
    cancel_url: params.cancelUrl,
    cus_name: params.customerName,
    cus_email: params.customerEmail,
    cus_phone: params.customerPhone,
    cus_add1: "Aided School Road, Zindabazar",
    cus_city: "Sylhet",
    cus_country: "Bangladesh",
    shipping_method: "NO",
    product_name: `TurfX Pitch Booking ${params.bookingCode}`,
    product_category: "Sports",
    product_profile: "general",
    multi_card_name: "visacard,mastercard,amexcard",
  });

  const res = await fetch(`${baseUrl}/gwprocess/v4/api.php`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  });
  const data = await res.json();
  if (data.status !== "SUCCESS" || !data.GatewayPageURL) {
    throw new Error(data.failedreason || "SSLCommerz session failed");
  }

  return {
    mode: "live",
    sessionKey: data.sessionkey || params.bookingCode,
    redirectUrl: data.GatewayPageURL,
  };
}
