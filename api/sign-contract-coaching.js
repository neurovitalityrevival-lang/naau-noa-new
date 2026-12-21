const nodemailer = require('nodemailer');
const { escapeHtml } = require('./lib/escape-html');
const {
  PROGRAM,
  isMmp6mProgram,
  buildMmp6mContractPdf,
  pdfFilename,
  formatTokyo,
} = require('./lib/mmp6m-contract-pdf');

const MAX_TEXT = 200;
const MAX_ADDRESS = 300;
const MAX_SIGNATURE_BYTES = 1_500_000;

function cleanText(value, max) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);
}

function isValidEmail(email) {
  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) && email.length <= 254;
}

function decodeSignature(signatureData) {
  if (typeof signatureData !== 'string' || !signatureData.startsWith('data:image/png;base64,')) {
    const error = new Error('署名データの形式が正しくありません');
    error.status = 400;
    throw error;
  }
  const buf = Buffer.from(signatureData.slice('data:image/png;base64,'.length), 'base64');
  const png = buf.length >= 8
    && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  if (!png || buf.length < 80 || buf.length > MAX_SIGNATURE_BYTES) {
    const error = new Error('署名データが不正です');
    error.status = 400;
    throw error;
  }
  return buf;
}

function mailer() {
  const user = process.env.GMAIL_USER || 'neuro.vitality.revival@gmail.com';
  const pass = process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_PASS;
  if (!pass) {
    const error = new Error('メール送信の設定が完了していません');
    error.status = 503;
    throw error;
  }
  return {
    user,
    transporter: nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    }),
  };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  const body = req.body || {};
  const name = cleanText(body.name, MAX_TEXT);
  const address = cleanText(body.address, MAX_ADDRESS);
  const phone = cleanText(body.phone, 40);
  const email = cleanText(body.email, 254);
  const program = cleanText(body.programType, 80) || 'パニック障害改善コーチングプログラム（3ヶ月）';
  const agreedAt = body.agreedAt && !Number.isNaN(new Date(body.agreedAt).getTime())
    ? new Date(body.agreedAt).toISOString()
    : new Date().toISOString();

  if (!name || !address || !phone || !isValidEmail(email) || !body.signatureData) {
    return res.status(400).json({ error: '必須項目が不足しています' });
  }

  try {
    const signaturePng = decodeSignature(body.signatureData);
    const clientIp = cleanText(req.headers['x-forwarded-for']?.split(',')[0], 64);
    const dateStr = formatTokyo(new Date(agreedAt));
    const { user: gmailUser, transporter } = mailer();
    const safeName = escapeHtml(name);
    const safeAddress = escapeHtml(address);
    const safePhone = escapeHtml(phone);
    const safeEmail = escapeHtml(email);
    const safeProgram = escapeHtml(program);
    const safeDate = escapeHtml(dateStr);
    const safeIp = escapeHtml(clientIp || '—');

    const clientAttachments = [];
    const ownerAttachments = [];
    let clientPdfBase64 = null;
    let clientPdfName = null;

    if (isMmp6mProgram(program)) {
      const clientPdf = await buildMmp6mContractPdf({
        copy: 'client',
        name,
        address,
        phone,
        email,
        signaturePng,
        agreedAt,
      });
      const providerPdf = await buildMmp6mContractPdf({
        copy: 'provider',
        name,
        address,
        phone,
        email,
        signaturePng,
        agreedAt,
        clientIp,
      });
      clientPdfName = pdfFilename('client');
      clientPdfBase64 = clientPdf.toString('base64');
      clientAttachments.push({
        filename: clientPdfName,
        content: clientPdf,
        contentType: 'application/pdf',
      });
      ownerAttachments.push({
        filename: pdfFilename('provider'),
        content: providerPdf,
        contentType: 'application/pdf',
      });
    } else {
      const png = {
        filename: 'signature.png',
        content: signaturePng,
        contentType: 'image/png',
        cid: 'client_signature',
      };
      clientAttachments.push({ ...png, cid: 'client_signature' });
      ownerAttachments.push({ ...png, cid: 'owner_signature' });
    }

    const pdfNote = isMmp6mProgram(program)
      ? '契約書の控えPDFを添付しています。氏名・住所・電子署名が入った控えです。大切に保存してください。'
      : '内容をご確認の上、大切に保存してください。';

    await transporter.sendMail({
      from: `"Na'au Noa" <${gmailUser}>`,
      to: email,
      subject: `【Na'au Noa】${program} 契約書への電子署名を受け付けました`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#faf8f5;border-radius:12px;overflow:hidden;">
          <div style="background:#1a3a3a;padding:28px 32px;text-align:center;">
            <p style="color:#b8976a;font-size:1.2rem;letter-spacing:0.1em;margin:0;">Na'au Noa</p>
          </div>
          <div style="padding:32px;">
            <h2 style="color:#1a3a3a;font-size:1.1rem;margin-bottom:20px;">電子署名が完了しました</h2>
            <p style="color:#555;line-height:1.9;margin-bottom:6px;">${safeName} 様</p>
            <p style="color:#555;line-height:1.9;margin-bottom:24px;">
              ${safeProgram}の利用規約への電子署名が完了しました。<br>
              ${escapeHtml(pdfNote)}
            </p>
            <div style="background:#f0ebe3;border-radius:8px;padding:18px 22px;margin-bottom:24px;font-size:0.9rem;color:#1a3a3a;line-height:2.2;">
              <strong>署名日時：</strong>${safeDate}<br>
              <strong>プログラム：</strong>${safeProgram}<br>
              <strong>お名前：</strong>${safeName}<br>
              <strong>メール：</strong>${safeEmail}<br>
              <strong>電話番号：</strong>${safePhone}<br>
              <strong>ご住所：</strong>${safeAddress}
            </div>
            ${isMmp6mProgram(program) ? '' : `
            <div style="margin-bottom:24px;">
              <p style="color:#1a3a3a;font-weight:bold;font-size:0.9rem;margin-bottom:10px;">【あなたの電子署名】</p>
              <div style="background:#fff;border:1px solid #ddd;border-radius:8px;padding:12px;display:inline-block;">
                <img src="cid:client_signature" style="max-width:100%;height:auto;display:block;" alt="電子署名">
              </div>
            </div>`}
            <div style="background:#fff8e8;border-left:4px solid #b8976a;border-radius:4px;padding:14px 18px;margin-bottom:24px;font-size:0.85rem;color:#7a5c2a;line-height:1.9;">
              この控えに含まれる個人情報は、契約当事者以外には渡しません。<br>
              ご不明な点は 070-9197-4336 までご連絡ください。
            </div>
            <div style="padding-top:20px;border-top:1px solid #e0d8cc;color:#888;font-size:0.82rem;line-height:1.8;">
              Na'au Noa　代表 小松 大将<br>
              神奈川県茅ヶ崎市中海岸1-1-46<br>
              TEL: 070-9197-4336
            </div>
          </div>
        </div>
      `,
      attachments: clientAttachments,
    });

    await transporter.sendMail({
      from: `"Na'au Noa System" <${gmailUser}>`,
      to: gmailUser,
      subject: `【契約署名】${name} 様が署名しました（${program}）`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
          <h2 style="color:#1a3a3a;border-bottom:2px solid #b8976a;padding-bottom:8px;">新しい契約署名が届きました</h2>
          <table style="border-collapse:collapse;width:100%;font-size:0.9rem;margin-bottom:20px;">
            <tr><td style="padding:10px 14px;background:#f0ebe3;font-weight:bold;width:30%;border-bottom:1px solid #e0d8cc;">署名日時</td><td style="padding:10px 14px;border-bottom:1px solid #eee;">${safeDate}</td></tr>
            <tr><td style="padding:10px 14px;background:#f0ebe3;font-weight:bold;border-bottom:1px solid #e0d8cc;">プログラム</td><td style="padding:10px 14px;border-bottom:1px solid #eee;"><strong>${safeProgram}</strong></td></tr>
            <tr><td style="padding:10px 14px;background:#f0ebe3;font-weight:bold;border-bottom:1px solid #e0d8cc;">お名前</td><td style="padding:10px 14px;border-bottom:1px solid #eee;"><strong>${safeName}</strong></td></tr>
            <tr><td style="padding:10px 14px;background:#f0ebe3;font-weight:bold;border-bottom:1px solid #e0d8cc;">メール</td><td style="padding:10px 14px;border-bottom:1px solid #eee;">${safeEmail}</td></tr>
            <tr><td style="padding:10px 14px;background:#f0ebe3;font-weight:bold;border-bottom:1px solid #e0d8cc;">電話番号</td><td style="padding:10px 14px;border-bottom:1px solid #eee;">${safePhone}</td></tr>
            <tr><td style="padding:10px 14px;background:#f0ebe3;font-weight:bold;border-bottom:1px solid #e0d8cc;">ご住所</td><td style="padding:10px 14px;border-bottom:1px solid #eee;">${safeAddress}</td></tr>
            <tr><td style="padding:10px 14px;background:#f0ebe3;font-weight:bold;border-bottom:1px solid #e0d8cc;">IPアドレス</td><td style="padding:10px 14px;border-bottom:1px solid #eee;">${safeIp}</td></tr>
          </table>
          ${isMmp6mProgram(program) ? '<p>提供者控えPDFを添付しています。公開ページには保存していません。</p>' : '<p>署名画像を添付しています。</p>'}
        </div>
      `,
      attachments: ownerAttachments,
    });

    return res.status(200).json({
      success: true,
      program: isMmp6mProgram(program) ? PROGRAM : undefined,
      pdfBase64: clientPdfBase64 || undefined,
      pdfFilename: clientPdfName || undefined,
    });
  } catch (e) {
    const status = e.status || 500;
    if (status >= 500) console.error('sign-contract-coaching failed');
    return res.status(status).json({ error: status === 400 ? e.message : '契約書の作成または送信に失敗しました' });
  }
};
