import {connect} from 'cloudflare:sockets';
import worker from './worker.mjs';
import {sendGMX} from './gmx.mjs';

export default {
  fetch(req, env) {
    return worker.fetch(req, {
      DB: env.DB, BOOKING_ADMIN: env.BOOKING_ADMIN, SEND_CONFIRMATIONS: env.SEND_CONFIRMATIONS,
      MAIL_PROVIDER: 'gmx', MAIL_FROM: env.MAIL_FROM, GMX_APP_PASSWORD: env.GMX_APP_PASSWORD,
      sendGMX: (to, receipt) => sendGMX(connect, env, to, receipt)
    });
  }
};
