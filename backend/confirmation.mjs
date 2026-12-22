// Versand bleibt aus, bis Absender, Zugang und Freigabe eingerichtet sind.
import {validMailbox} from './gmx.mjs';
export const mailEnabled = env => Boolean(env.SEND_CONFIRMATIONS === '1' && (
  env.MAIL_PROVIDER === 'gmx'
    ? validMailbox(env.MAIL_FROM) && env.GMX_APP_PASSWORD && typeof env.sendGMX === 'function'
    : (!env.MAIL_PROVIDER || env.MAIL_PROVIDER === 'resend') && env.RESEND_API_KEY && env.MAIL_FROM
));
export {confirmation} from '../js/receipt.mjs';
export async function sendReceipt(env, data, receipt) {
  if (!mailEnabled(env)) return 'off';
  try {
    if (env.MAIL_PROVIDER === 'gmx') return await env.sendGMX(data.email, receipt) === 'accepted' ? 'accepted' : 'failed';
    const response = await fetch('https://api.resend.com/emails',{
      method:'POST',signal:AbortSignal.timeout(7000),
      headers:{'Authorization':'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'ticket-'+data.id},
      body:JSON.stringify({from:env.MAIL_FROM,to:[data.email],...receipt})
    });
    return response.ok ? 'accepted' : 'failed';
  } catch { return 'failed'; }
}
