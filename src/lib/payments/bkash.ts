export interface BkashInitResult {
  mode: "live" | "demo";
  paymentID: string;
  redirectUrl: string;
}

export async function createBkashMerchantPayment(params: {
  amountBdt: number;
  bookingCode: string;
  callbackUrl: string;
}): Promise<BkashInitResult> {
  const mode = process.env.BKASH_MODE || "demo";
  const appKey = process.env.BKASH_APP_KEY;
  const appSecret = process.env.BKASH_APP_SECRET;
  const username = process.env.BKASH_USERNAME;
  const password = process.env.BKASH_PASSWORD;
  const baseUrl =
    process.env.BKASH_BASE_URL || "https://tokenized.sandbox.bka.sh/v1.2.0-beta";

  if (mode === "demo" || !appKey || !appSecret || !username || !password) {
    return {
      mode: "demo",
      paymentID: `BKASH-DEMO-${params.bookingCode}`,
      redirectUrl: `/pay/${params.bookingCode}?gateway=BKASH`,
    };
  }

  // 1. Grant Token
  const tokenRes = await fetch(`${baseUrl}/tokenized/checkout/token/grant`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      username,
      password,
    },
    body: JSON.stringify({ app_key: appKey, app_secret: appSecret }),
  });
  const tokenData = await tokenRes.json();
  if (!tokenData.id_token) {
    throw new Error(tokenData.statusMessage || "bKash token grant failed");
  }

  // 2. Create Payment
  const createRes = await fetch(`${baseUrl}/tokenized/checkout/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      authorization: tokenData.id_token,
      "x-app-key": appKey,
    },
    body: JSON.stringify({
      mode: "0011",
      payerReference: params.bookingCode,
      callbackURL: params.callbackUrl,
      amount: String(params.amountBdt),
      currency: "BDT",
      intent: "sale",
      merchantInvoiceNumber: params.bookingCode,
    }),
  });
  const createData = await createRes.json();
  if (!createData.bkashURL || !createData.paymentID) {
    throw new Error(createData.statusMessage || "bKash payment creation failed");
  }

  return {
    mode: "live",
    paymentID: createData.paymentID,
    redirectUrl: createData.bkashURL,
  };
}

export async function executeBkashMerchantPayment(paymentID: string) {
  const mode = process.env.BKASH_MODE || "demo";
  const appKey = process.env.BKASH_APP_KEY;
  const appSecret = process.env.BKASH_APP_SECRET;
  const username = process.env.BKASH_USERNAME;
  const password = process.env.BKASH_PASSWORD;
  const baseUrl =
    process.env.BKASH_BASE_URL || "https://tokenized.sandbox.bka.sh/v1.2.0-beta";

  if (mode === "demo" || !appKey || !appSecret || !username || !password) {
    return {
      trxID: `BK${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      transactionStatus: "Completed",
    };
  }

  const tokenRes = await fetch(`${baseUrl}/tokenized/checkout/token/grant`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      username,
      password,
    },
    body: JSON.stringify({ app_key: appKey, app_secret: appSecret }),
  });
  const tokenData = await tokenRes.json();

  const execRes = await fetch(`${baseUrl}/tokenized/checkout/execute`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      authorization: tokenData.id_token,
      "x-app-key": appKey,
    },
    body: JSON.stringify({ paymentID }),
  });
  const execData = await execRes.json();
  if (execData.transactionStatus !== "Completed") {
    throw new Error(execData.statusMessage || "bKash execution not completed");
  }

  return {
    trxID: execData.trxID as string,
    transactionStatus: execData.transactionStatus as string,
  };
}
