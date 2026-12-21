const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const FONT_DIR = path.join(__dirname, '..', 'fonts');
const ASSET_DIR = path.join(__dirname, '..', 'assets');
const FONT_REGULAR = path.join(FONT_DIR, 'NotoSerifJP-Regular.otf');
const FONT_BOLD = path.join(FONT_DIR, 'NotoSerifJP-Bold.otf');
const WORDMARK = path.join(ASSET_DIR, 'naau-noa-wordmark.png');
const PORTRAIT = path.join(ASSET_DIR, 'provider-portrait.jpg');

const PROGRAM = 'MENTAL MASTER PROGRAM（6ヶ月）';
const TITLE = 'コーチングプログラム利用規約（6ヶ月）';

const ARTICLES = [
  {
    heading: '第１条　サービス内容',
    paragraphs: [
      '本プログラムは、NLP（神経言語プログラミング）・Huna（古代ハワイの伝統技法）および自律神経へのアプローチを活用し、パニック障害の根本原因である扁桃体の誤認識を特定・解除・書き換えすることを目的とした、6ヶ月間のオンラインコーチングプログラム（Zoom）です。',
    ],
    bullets: [
      '初回セッション：潜在意識の書き換えセッション（2時間 × 2日）',
      '定期コーチング：初回の2時間×2日の終了後、2週間に1回のペースで60分のオンラインコーチング（Zoom）を実施／必要に応じて潜在意識の書き換えを実施',
      'メッセージサポート：プログラム期間中の日々のチャットサポート',
      '期間：6ヶ月間',
      '形式：Zoom（オンライン）/ 全国どこからでも',
      '料金：無料個別相談にてご案内します',
    ],
  },
  {
    heading: '第２条　料金および支払い',
    paragraphs: [
      '料金はプログラム開始前に所定の方法でお支払いいただきます。',
      'ただし、第５条に定めるセッション中止の場合には、当該回の料金を申し受けません。',
      'パニック障害の症状の改善に全く結果が出ない場合の全額返金は、第６条に定めます。',
    ],
  },
  {
    heading: '第３条　免責事項（重要）',
    blocks: [
      { warn: '【本プログラムは医療行為ではありません】' },
      { text: '本プログラムは医師法その他の医療・治療に関する法律に基づく医療行為ではありません。疾病の診断・治療・処方を目的とするものではなく、医療の代替として利用することはできません。現在治療中の疾患がある方は、必ず担当医の指示に従い、本プログラムと並行して医療を継続してください。' },
      { warn: '【効果・結果について】' },
      { text: '心身の変化・回復の程度には個人差があります。ただし、パニック障害の症状の改善に全く結果が出ない場合は、第６条に定めるとおり、支払済みの本プログラム料金を全額返金します。' },
      { warn: '【症状の悪化・緊急時について】' },
      { text: 'セッション中または終了後に依頼者の心身の状態が悪化した場合、提供者はその責任を負いません。緊急の場合は速やかに医療機関または救急に連絡するものとします。' },
    ],
  },
  {
    heading: '第４条　潜在意識のプログラムと効果の個人差',
    paragraphs: [
      '人の潜在意識には無数のプログラム（無意識の信念・反応パターン）が重層的に存在しています。パニック障害の症状や不安パターンの根本に、複数のプログラムが複合的に関与している場合があります。',
      'その場合、1回のセッションで特定のプログラムを書き換えたとしても、他のプログラムが残存しているために、症状の緩和が緩やかに感じられることがあります。これは本プログラムの効果がないことを意味するものではなく、潜在意識の構造的な特性によるものです。',
      '依頼者はこの性質を十分に理解した上でプログラムに参加するものとします。',
    ],
  },
  {
    heading: '第５条　潜在意識の書き換え許可が得られない場合のセッション中止',
    paragraphs: [
      '本プログラムでは、依頼者の潜在意識が書き換えを「許可」している状態であることが必要条件となります。セッション中に依頼者の潜在意識が書き換えに対して強い抵抗を示し、提供者の判断によりセッションの継続が依頼者にとって適切でないと判断した場合、提供者はセッションを中止することがあります。',
      'この場合、当該回のセッション料金は一切申し受けません。ただし、セッション中止はあくまで依頼者の保護を目的とした提供者の裁量的判断であり、依頼者はその判断に対して異議を申し立てることができません。',
    ],
  },
  {
    heading: '第６条　全額返金',
    paragraphs: [
      'プログラム期間（6ヶ月）を通じて、パニック障害の症状の改善に全く結果が出ない場合、提供者は依頼者が支払済みの本プログラム料金を全額返金します。',
      '「全く結果が出ない」とは、パニック障害の症状について改善が一つも確認できない場合をいいます。一部でも改善が確認できた場合は、本条の返金対象にはあたりません。',
      '返金を希望する依頼者は、プログラム期間の終了後、提供者にその旨を申し出るものとします。提供者は、セッションの内容をふまえて確認し、全額を返金します。',
    ],
  },
  {
    heading: '第７条　返金の範囲',
    paragraphs: [
      '全額返金は、第６条に定める場合に行います。第５条に定める提供者の判断によるセッション中止の場合は、当該回の料金を申し受けません。',
      '次の場合は、返金の対象になりません。',
    ],
    bullets: [
      '依頼者の都合でプログラムを途中で中断した場合',
      'パニック障害の症状に、一部でも改善が確認できた場合',
      '体調・気分の変化、誤解、後悔、その他の主観的な理由のみによる場合',
    ],
  },
  {
    heading: '第８条　依頼者の自己責任',
    paragraphs: ['依頼者は以下を理解・同意した上でセッションに参加します。'],
    bullets: [
      'セッションへの積極的な参加と誠実な自己開示に努めること',
      'セッション外での行動・選択は依頼者自身の判断と責任において行うこと',
      '結果が期待と異なる場合でも、第６条に定める全額返金の場合を除き、その原因を提供者に帰属させないこと',
      '心身の状態に変化があった場合は速やかに医療機関へ相談すること',
    ],
  },
  {
    heading: '第９条　医療機関受診の継続義務',
    paragraphs: [
      'パニック障害・適応障害・うつ病・自律神経失調症その他の精神疾患・身体疾患で医療機関を受診中の依頼者は、本プログラム参加中も医師の指示に従い受診を継続するものとします。',
      '提供者が医療的サポートが必要と判断した場合、依頼者に医療機関の受診を強く勧めることがあります。',
    ],
  },
  {
    heading: '第１０条　録音・録画・情報の取り扱い',
    paragraphs: [
      '依頼者は、提供者の書面による事前承諾なく、セッションを録音・録画・スクリーンショット等の方法で記録することを禁じます。提供者が提供するコンテンツの無断複製・転載・SNS投稿・第三者への共有を禁じます。',
    ],
  },
  {
    heading: '第１１条　誹謗中傷および虚偽申告の禁止',
    paragraphs: [
      '依頼者は、本プログラムの内容・提供者・関係者に関して、SNS・口コミサイト等において事実に反する情報や誹謗中傷を投稿・発言することを禁じます。違反により提供者に損害が生じた場合、依頼者は損害賠償責任を負います。',
    ],
  },
  {
    heading: '第１２条　個人情報の取り扱い',
    paragraphs: [
      '提供者は依頼者から取得した個人情報を本プログラムの提供目的以外に使用せず、第三者に提供しません（依頼者の安全確保のために必要と判断した場合を除く）。',
    ],
  },
  {
    heading: '第１３条　秘密保持',
    paragraphs: [
      '提供者および依頼者は、本プログラムを通じて知り得た相手方の情報を、相手方の書面による同意なく第三者に開示・漏洩しないものとします。',
    ],
  },
  {
    heading: '第１４条　準拠法および管轄',
    paragraphs: [
      '本規約は日本法に準拠します。紛争については神奈川県を管轄する裁判所を第一審の専属的合意管轄裁判所とします。',
    ],
  },
  {
    heading: '第１５条　協議解決',
    paragraphs: [
      '本規約に定めのない事項または解釈に疑義が生じた場合には、双方誠意をもって協議し解決するものとします。',
    ],
  },
];

function isMmp6mProgram(programType) {
  return programType === PROGRAM || programType === 'MENTAL MASTER PROGRAM（6ヶ月）';
}

function formatTokyo(date) {
  return new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function formatTokyoDate(date) {
  return new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

function copyLabel(copy) {
  if (copy === 'provider') return '提供者控え';
  if (copy === 'blank') return '依頼者控え（署名前）';
  return '依頼者控え';
}

function buildMmp6mContractPdf(options = {}) {
  const copy = options.copy || 'client';
  const signed = copy !== 'blank';
  const agreedAt = options.agreedAt ? new Date(options.agreedAt) : null;
  const dateLabel = signed && agreedAt && !Number.isNaN(agreedAt.getTime())
    ? formatTokyoDate(agreedAt)
    : '　　年　　月　　日';
  const dateTimeLabel = signed && agreedAt && !Number.isNaN(agreedAt.getTime())
    ? formatTokyo(agreedAt)
    : '未署名';

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 72, bottom: 58, left: 48, right: 48 },
      bufferPages: true,
      info: {
        Title: `MENTAL MASTER PROGRAM ${TITLE}`,
        Author: "Na'au Noa",
        Subject: copyLabel(copy),
      },
    });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const regular = FONT_REGULAR;
    const bold = FONT_BOLD;
    const pageWidth = doc.page.width;
    const contentWidth = pageWidth - 96;

    function paintChrome() {
      doc.save();
      doc.rect(0, 0, pageWidth, 42).fill('#1a3a3a');
      doc.fillColor('#f0e8d8').font(regular).fontSize(11)
        .text("Na'au Noa", 48, 15, { width: 220, lineBreak: false });
      doc.fillColor('#b8976a').fontSize(8)
        .text(copyLabel(copy), pageWidth - 188, 16, { width: 140, align: 'right', lineBreak: false });
      doc.restore();
      doc.x = 48;
      doc.y = 58;
    }

    doc.on('pageAdded', () => {
      paintChrome();
    });
    paintChrome();

    if (fs.existsSync(WORDMARK)) {
      doc.image(WORDMARK, (pageWidth - 220) / 2, doc.y, { width: 220, height: 54 });
      doc.y += 64;
    }

    doc.fillColor('#1a3a3a').font(bold).fontSize(16)
      .text('MENTAL MASTER PROGRAM', 48, doc.y, { width: contentWidth, align: 'center' });
    doc.moveDown(0.25);
    doc.fontSize(12).text(TITLE, { width: contentWidth, align: 'center' });
    doc.moveDown(0.35);
    doc.font(regular).fontSize(9).fillColor('#6b4c1e')
      .text(copy === 'blank'
        ? '本書は契約内容の確認用控えです。氏名・住所・電子署名は、署名後に作成する控えにのみ記載します。'
        : '本書は、利用規約・依頼者情報・電子署名を記した契約書の控えです。契約当事者以外へは渡さないでください。',
      { width: contentWidth, align: 'center' });
    doc.moveDown(0.8);

    doc.fillColor('#333333').font(regular).fontSize(10)
      .text('　Na\'au Noa（以下「提供者」）とクライアント（以下「依頼者」）は、MENTAL MASTER PROGRAM（6ヶ月）（以下「本プログラム」）の提供に関して、以下のとおり合意の上、本規約を締結します。', {
        width: contentWidth,
        align: 'justify',
        lineGap: 3,
      });
    doc.moveDown(0.7);

    function ensure(height) {
      if (doc.y + height > doc.page.height - 64) doc.addPage();
    }

    function paragraph(text, extra = {}) {
      ensure(36);
      doc.fillColor(extra.color || '#333333').font(extra.bold ? bold : regular).fontSize(extra.size || 10)
        .text(text, 48, doc.y, { width: contentWidth, align: 'justify', lineGap: 3 });
      doc.moveDown(0.35);
    }

    function bullets(items) {
      items.forEach((item) => {
        ensure(28);
        doc.fillColor('#333333').font(regular).fontSize(10)
          .text(`・${item}`, 60, doc.y, { width: contentWidth - 12, lineGap: 2 });
        doc.moveDown(0.2);
      });
      doc.moveDown(0.3);
    }

    ARTICLES.forEach((article) => {
      ensure(48);
      doc.fillColor('#1a3a3a').font(bold).fontSize(11)
        .text(article.heading, 48, doc.y, { width: contentWidth });
      doc.moveDown(0.15);
      const lineY = doc.y;
      doc.moveTo(48, lineY).lineTo(48 + contentWidth, lineY).lineWidth(0.6).strokeColor('#e0d8cc').stroke();
      doc.moveDown(0.4);
      (article.paragraphs || []).forEach((text) => paragraph(text));
      (article.blocks || []).forEach((block) => {
        if (block.warn) paragraph(block.warn, { color: '#8B0000', bold: true, size: 10 });
        if (block.text) paragraph(block.text);
      });
      if (article.bullets) bullets(article.bullets);
      doc.moveDown(0.25);
    });

    ensure(280);
    doc.moveDown(0.4);
    paragraph('本契約の締結を証するため、本書を電子的に作成し、提供者および依頼者が各自控えを保有します。');

    doc.fillColor('#1a3a3a').font(bold).fontSize(12).text('記名および電子署名', 48, doc.y, { width: contentWidth });
    doc.moveDown(0.4);
    paragraph(`契約締結日：${dateLabel}`);
    paragraph(`電子署名日時：${dateTimeLabel}（日本時間）`);
    if (copy === 'provider') {
      paragraph(`署名時IPアドレス：${options.clientIp || '—'}`);
    }

    ensure(210);
    const blockTop = doc.y;
    doc.roundedRect(48, blockTop, contentWidth, 188, 6).lineWidth(0.8).strokeColor('#e0d8cc').stroke();
    if (fs.existsSync(PORTRAIT)) {
      doc.image(PORTRAIT, 60, blockTop + 16, { width: 72, height: 90 });
    }
    const textX = 146;
    doc.fillColor('#1a3a3a').font(bold).fontSize(11).text('【提供者】', textX, blockTop + 16, { width: contentWidth - 110 });
    doc.font(regular).fontSize(10).fillColor('#333333');
    const providerLines = [
      '屋号：Na\'au Noa',
      '代表者：小松 大将',
      '所在地：神奈川県茅ヶ崎市中海岸1-1-46',
      'TEL：070-9197-4336',
      '形式：Zoom（オンライン）',
    ];
    providerLines.forEach((line, index) => {
      doc.text(line, textX, blockTop + 38 + index * 18, { width: contentWidth - 120 });
    });
    doc.y = blockTop + 200;

    ensure(230);
    const clientTop = doc.y;
    doc.roundedRect(48, clientTop, contentWidth, 210, 6).lineWidth(0.8).strokeColor('#e0d8cc').stroke();
    doc.fillColor('#1a3a3a').font(bold).fontSize(11).text('【依頼者】', 60, clientTop + 14, { width: contentWidth - 24 });
    const clientLines = [
      `お名前：${signed ? (options.name || '—') : ''}`,
      `ご住所：${signed ? (options.address || '—') : ''}`,
      `電話番号：${signed ? (options.phone || '—') : ''}`,
      `メールアドレス：${signed ? (options.email || '—') : ''}`,
    ];
    doc.font(regular).fontSize(10).fillColor('#333333');
    clientLines.forEach((line, index) => {
      const y = clientTop + 38 + index * 20;
      doc.text(line, 60, y, { width: contentWidth - 200 });
      if (!signed) {
        doc.moveTo(110, y + 14).lineTo(300, y + 14).lineWidth(0.4).strokeColor('#bbbbbb').stroke();
      }
    });
    doc.font(bold).fontSize(10).fillColor('#1a3a3a').text('電子署名', 360, clientTop + 38, { width: 140 });
    const sigX = 360;
    const sigY = clientTop + 58;
    doc.roundedRect(sigX, sigY, 160, 78, 4).lineWidth(0.6).strokeColor('#dddddd').stroke();
    if (signed && options.signaturePng && options.signaturePng.length) {
      try {
        doc.image(options.signaturePng, sigX + 8, sigY + 8, { fit: [144, 62], align: 'center', valign: 'center' });
      } catch (err) {
        doc.font(regular).fontSize(8).fillColor('#888').text('署名画像を表示できません', sigX + 10, sigY + 32, { width: 140 });
      }
    } else {
      doc.font(regular).fontSize(8).fillColor('#aaaaaa').text('署名欄', sigX + 10, sigY + 32, { width: 140, align: 'center' });
    }
    doc.y = clientTop + 224;

    doc.font(regular).fontSize(8).fillColor('#7a5c2a')
      .text('本書に記載する個人情報は、本プログラムの契約当事者の控えとしてのみ取り扱います。公開ページ、検索エンジン、ソースコードには保存しません。', 48, doc.y, {
        width: contentWidth,
        lineGap: 2,
      });

    const range = doc.bufferedPageRange();
    for (let i = 0; i < range.count; i += 1) {
      doc.switchToPage(range.start + i);
      const savedBottom = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      doc.font(regular).fontSize(8).fillColor('#888888')
        .text(`${copyLabel(copy)}　${i + 1} / ${range.count}`, 48, doc.page.height - 36, {
          width: contentWidth,
          align: 'center',
          lineBreak: false,
        });
      doc.page.margins.bottom = savedBottom;
    }

    doc.end();
  });
}

function pdfFilename(copy) {
  if (copy === 'provider') return 'MENTAL_MASTER_PROGRAM_6ヶ月_契約書_提供者控え.pdf';
  if (copy === 'blank') return 'MENTAL_MASTER_PROGRAM_6ヶ月_契約書_依頼者控え.pdf';
  return 'MENTAL_MASTER_PROGRAM_6ヶ月_契約書控え.pdf';
}

module.exports = {
  PROGRAM,
  TITLE,
  ARTICLES,
  isMmp6mProgram,
  buildMmp6mContractPdf,
  pdfFilename,
  formatTokyo,
};
