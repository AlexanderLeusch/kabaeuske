// Nur einzelne, einfache SMTP-Adressen akzeptieren. Keine Adresslisten oder Anzeigenamen.
export const validMailbox = value => typeof value === 'string' && value.length <= 254 &&
  /^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(value);

const encode = value => btoa(String.fromCharCode(...new TextEncoder().encode(value)));

// Ergebnis: accepted, authenticated (nur Anmeldung geprüft), denied (GMX lehnt die Anmeldung ab),
// rejected (Nachricht endgültig abgelehnt), unclear (Antwort nach der Übergabe fehlt), failed (später erneut versuchen).
export async function sendGMX(connect, env, to, receipt) {
  const from = env.MAIL_FROM;
  if (!validMailbox(from) || (receipt && !validMailbox(to)) || !env.GMX_APP_PASSWORD) return 'failed';
  let socket, reader, writer, over = false, phase = 'login';
  const close = async target => { try { await target?.close(); } catch { /* schon geschlossen */ } };
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = '';
  async function expect(code) {
    for (let lines = 0; lines < 64; lines++) {
      while (!buffer.includes('\r\n')) {
        const {done, value} = await reader.read();
        if (done || buffer.length + value.length > 16384) throw new Error('SMTP');
        buffer += decoder.decode(value, {stream:true});
      }
      const end = buffer.indexOf('\r\n');
      const line = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      if (line === String(code) || line.startsWith(code + ' ')) return;
      if (!line.startsWith(code + '-')) throw Object.assign(new Error('SMTP'), {permanent:/^5\d\d/.test(line)});
    }
    throw new Error('SMTP');
  }
  async function command(line, code) {
    await writer.write(encoder.encode(line + '\r\n'));
    await expect(code);
  }
  async function transmit() {
    const opened = await connect({hostname:'mail.gmx.net', port:465}, {secureTransport:'on'});
    if (over) { close(opened); return 'failed'; }
    socket = opened;
    reader = socket.readable.getReader();
    writer = socket.writable.getWriter();
    await expect(220);
    await command('EHLO alexanderleusch.github.io', 250);
    await command('AUTH LOGIN', 334);
    await command(encode(from), 334);
    await command(encode(env.GMX_APP_PASSWORD), 235);
    phase = 'sender';
    if (!receipt) {
      await command('QUIT',221);
      return 'authenticated';
    }
    const {subject,html} = receipt;
    await command('MAIL FROM:<' + from + '>', 250);
    phase = 'message';
    await command('RCPT TO:<' + to + '>', 250);
    await command('DATA', 354);
    phase = 'handover';
    await command([
      'From: =?UTF-8?B?' + encode('Theaterkreis Kabäuske') + '?= <' + from + '>',
      'To: <' + to + '>',
      'Date: ' + new Date().toUTCString(),
      'Message-ID: <' + crypto.randomUUID() + '@' + from.split('@')[1] + '>',
      'Subject: ' + subject.match(/.{1,28}/gu).map(s => '=?UTF-8?B?' + encode(s) + '?=').join('\r\n '),
      'MIME-Version: 1.0', 'Content-Type: text/html; charset=UTF-8',
      'Content-Transfer-Encoding: base64', '', ...encode(html).match(/.{1,76}/g), '.'
    ].join('\r\n'), 250);
    return 'accepted';
  }
  let timer;
  try {
    return await Promise.race([transmit(), new Promise(resolve => {
      timer = setTimeout(() => resolve(phase === 'handover' ? 'unclear' : 'failed'), 12000);
    })]);
  } catch (error) {
    if (phase === 'login') return error?.permanent ? 'denied' : 'failed';
    if (phase === 'handover') return error?.permanent ? 'rejected' : 'unclear';
    return phase === 'message' && error?.permanent ? 'rejected' : 'failed';
  } finally {
    over = true;
    clearTimeout(timer);
    close(socket);
  }
}
