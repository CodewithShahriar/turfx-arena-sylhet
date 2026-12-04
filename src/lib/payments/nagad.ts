import crypto from "node:crypto";

export interface NagadInitResult {
  mode: "live" | "demo";
  orderId: string;
  redirectUrl: string;
}

function signNagadPayload(payload: object, privateKeyPem: string): string {
  const sign = crypto.createSign("SHA256");
  sign.update(JSON.stringify(payload));
  sign.end();
  return sign.sign(privateKeyPem, "base64");
}

function encryptNagadPayload(payload: object, publicKeyPem: string): string {
  return crypto
    .publicEncrypt(
      { key: publicKeyPem, padding: crypto.constants.RSA_PKCS1_PADDING },
      Buffer.from(JSON.stringify(payload))
    )
    .toString("base64");
}

export async function createNagadMerchantPayment(params: {
  amountBdt: number;
  bookingCode: string;
  callbackUrl: string;
}): Promise<NagadInitResult> {
  const mode = process.env.NAGAD_MODE || "demo";
  const merchantId = process.env.NAGAD_MERCHANT_ID;
  const publicKey = process.env.NAGAD_PUBLIC_KEY;
  const privateKey = process.env.NAGAD_PRIVATE_KEY;
  const baseUrl =
    process.env.NAGAD_BASE_URL ||
    "http://sandbox.mynagad.com:10080/remote-payment-gateway-1.0/api/dfs";

  const orderId = params.bookingCode.replace(/[^A-Za-z0-9]/g, "") + Date.now().toString().slice(-6);

  if (mode === "demo" || !merchantId || !publicKey || !privateKey) {
    return {
      mode: "demo",
      orderId: `NAGAD-DEMO-${orderId}`,
      redirectUrl: `/pay/${params.bookingCode}?gateway=NAGAD`,
    };
  }

  const now = new Date();
  const dateTime = now
    .toISOString()
    .replace(/[-:T]/g, "")
    .slice(0, 14);
  const challenge = crypto.randomBytes(20).toString("hex");

  const sensitiveData = {
    merchantId,
    datetime: dateTime,
    orderId,
    challenge,
  };

  const initRes = await fetch(
    `${baseUrl}/check-out/initialize/${merchantId}/${orderId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-KM-IP-V4": "127.0.0.1",
        "X-KM-Client-Type": "PC_WEB",
        "X-KM-Api-Version": "v-0.2.0",
      },
      body: JSON.stringify({
        accountNumber: process.env.NAGAD_MERCHANT_NUMBER || "01700000001",
        dateTime,
        sensitiveData: encryptNagadPayload(sensitiveData, publicKey),
        signature: signNagadPayload(sensitiveData, privateKey),
      }),
    }
  );
  const initData = await initRes.json();
  if (!initData.sensitiveData) {
    throw new Error(initData.message || "Nagad initialization failed");
  }

  const completePayload = {
    merchantId,
    orderId,
    currencyCode: "050",
    amount: String(params.amountBdt),
    challenge,
  };

  const completeRes = await fetch(
    `${baseUrl}/check-out/complete/${initData.paymentReferenceId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-KM-IP-V4": "127.0.0.1",
        "X-KM-Client-Type": "PC_WEB",
        "X-KM-Api-Version": "v-0.2.0",
      },
      body: JSON.stringify({
        sensitiveData: encryptNagadPayload(completePayload, publicKey),
        signature: signNagadPayload(completePayload, privateKey),
        merchantCallbackURL: params.callbackUrl,
      }),
    }
  );
  const completeData = await completeRes.json();
  if (!completeData.callBackUrl) {
    throw new Error(completeData.message || "Nagad checkout URL failed");
  }

  return {
    mode: "live",
    orderId,
    redirectUrl: completeData.callBackUrl,
  };
}
