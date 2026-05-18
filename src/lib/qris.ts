/**
 * QRIS dynamic generator + status checker.
 *
 * QRIS spec uses TLV (Tag-Length-Value) format with CRC16-CCITT checksum
 * at tag "63". To convert a STATIC QRIS into a DYNAMIC QRIS with a fixed
 * amount, we:
 *   1. Strip the trailing CRC (tag 6304XXXX)
 *   2. Replace tag "010211" (static marker) with "010212" (dynamic marker)
 *   3. Insert tag "54" with the transaction amount before tag "58" (country code)
 *   4. Recalculate CRC16-CCITT and append "6304XXXX"
 *
 * The result is a valid dynamic QRIS string that any QRIS app will read
 * as a fixed-amount payment.
 */

import QRCode from "qrcode";

function crc16(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i++) {
    crc ^= input.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc = crc << 1;
      }
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Generates a dynamic QRIS string from a static merchant QRIS code.
 */
export function buildDynamicQris(staticCode: string, amount: number): string {
  if (!staticCode) {
    // Fallback "demo" QRIS string so dev can still see a generated QR.
    // It is NOT a real merchant QRIS.
    const base = `00020101021226660014ID.LINKAJA.WWW011893600911002000000000215PREMIUMSTOREDEMO5204481253033605802ID5910PREMSTORE6007JAKARTA61051234062070703A01`;
    return appendAmountAndCrc(base, amount);
  }
  // Remove trailing CRC if present (last 8 chars: "6304XXXX")
  let cleaned = staticCode.trim();
  if (cleaned.length > 8 && cleaned.slice(-8, -4) === "6304") {
    cleaned = cleaned.slice(0, -8);
  }
  // Mark as dynamic
  cleaned = cleaned.replace("010211", "010212");

  return appendAmountAndCrc(cleaned, amount);
}

function appendAmountAndCrc(qris: string, amount: number): string {
  const amountStr = amount.toString();
  const amountTag = `54${amountStr.length.toString().padStart(2, "0")}${amountStr}`;

  // Insert amount tag before "5802" (country code tag)
  const idx = qris.indexOf("5802");
  let withAmount: string;
  if (idx === -1) {
    withAmount = qris + amountTag;
  } else {
    withAmount = qris.slice(0, idx) + amountTag + qris.slice(idx);
  }
  const withCrcSeed = withAmount + "6304";
  const crc = crc16(withCrcSeed);
  return withCrcSeed + crc;
}

/**
 * Generates a base64 PNG data URL for the given QRIS string.
 */
export async function generateQrisImage(qrisString: string): Promise<string> {
  return await QRCode.toDataURL(qrisString, {
    margin: 2,
    width: 360,
    errorCorrectionLevel: "M",
    color: { dark: "#0b1220", light: "#ffffff" }
  });
}

/**
 * Adds a small randomized "unique amount" to make each pending order's
 * payment amount unique. This is the standard trick used by Indonesian
 * QRIS gateways to match incoming mutations without a webhook.
 *
 * Example: price 35.000 -> 35.013 / 35.027 / etc.
 */
export function makeUniqueAmount(price: number): number {
  const offset = Math.floor(Math.random() * 90) + 1; // 1..90
  return price + offset;
}

/**
 * Check status of a payment. Implementation depends on QRIS_PROVIDER env.
 *
 *   - "manual"      -> always returns { paid: false }. The admin marks
 *                       it paid manually (or webhook does it).
 *   - "okeconnect"  -> calls OkeConnect mutation API and looks for an
 *                       incoming credit matching `uniqueAmount`.
 *   - "custom"      -> placeholder for the user's own gateway.
 */
export async function checkPaymentStatus(opts: {
  uniqueAmount: number;
  reference: string;
  createdAt: Date;
}): Promise<{ paid: boolean; rawAmount?: number; note?: string }> {
  const provider = (process.env.QRIS_PROVIDER || "manual").toLowerCase();
  const merchant = process.env.QRIS_MERCHANT_ID;
  const apiKey = process.env.QRIS_API_KEY;

  if (provider === "okeconnect" && merchant && apiKey) {
    try {
      const url = `https://gateway.okeconnect.com/api/mutasi/qris/${merchant}/${apiKey}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) return { paid: false, note: `gateway ${res.status}` };
      const data = (await res.json()) as {
        status: string;
        data?: Array<{
          date: string;
          amount: string;
          type: string;
          issuer_reff?: string;
          brand_name?: string;
        }>;
      };
      if (data.status !== "success" || !data.data) {
        return { paid: false, note: "no data" };
      }
      const since = opts.createdAt.getTime() - 60_000;
      const match = data.data.find((m) => {
        const amt = parseInt(m.amount, 10);
        const t = new Date(m.date).getTime();
        return (
          m.type?.toUpperCase() === "CR" &&
          amt === opts.uniqueAmount &&
          t >= since
        );
      });
      if (match) return { paid: true, rawAmount: parseInt(match.amount, 10) };
      return { paid: false };
    } catch (err) {
      return { paid: false, note: (err as Error).message };
    }
  }

  // Manual / custom: rely on webhook or admin action.
  return { paid: false };
}
