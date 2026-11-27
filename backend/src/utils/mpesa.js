import axios from 'axios';
import { nairobiTimestamp } from './dates.js';

function baseUrl() {
  return process.env.MPESA_ENV === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';
}

export function mpesaConfigured() {
  return Boolean(
    process.env.MPESA_CONSUMER_KEY &&
      process.env.MPESA_CONSUMER_SECRET &&
      process.env.MPESA_PASSKEY &&
      process.env.MPESA_SHORTCODE
  );
}

async function accessToken() {
  const key = process.env.MPESA_CONSUMER_KEY;
  const secret = process.env.MPESA_CONSUMER_SECRET;
  const auth = Buffer.from(`${key}:${secret}`).toString('base64');
  const { data } = await axios.get(`${baseUrl()}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${auth}` },
    timeout: 20000,
  });
  return data.access_token;
}

export async function stkPush({ phone, amount, accountReference }) {
  const token = await accessToken();
  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;
  const timestamp = nairobiTimestamp();
  const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');
  const callback = process.env.MPESA_CALLBACK_URL;
  if (!callback) {
    throw new Error('MPESA_CALLBACK_URL is not set.');
  }

  try {
    const { data } = await axios.post(
      `${baseUrl()}/mpesa/stkpush/v1/processrequest`,
      {
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: amount,
        PartyA: phone,
        PartyB: shortcode,
        PhoneNumber: phone,
        CallBackURL: callback,
        AccountReference: String(accountReference).slice(0, 12),
        TransactionDesc: 'Safisha waste collection',
      },
      { headers: { Authorization: `Bearer ${token}` }, timeout: 30000 }
    );
    return data;
  } catch (err) {
    const data = err.response?.data;
    const message =
      data?.errorMessage ||
      data?.error_description ||
      data?.fault?.faultstring ||
      'Safaricom could not send the M-Pesa prompt.';
    const error = new Error(message);
    error.status = 502;
    throw error;
  }
}
