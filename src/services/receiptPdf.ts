import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export type ReceiptPdfData = {
  schoolName: string;
  studentName: string;
  studentReference: string;
  classroom: string | null;
  receiptNumber: string;
  paidOn: string;
  amountCents: number;
  method: string;
  reference: string | null;
};

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const formatMoney = (cents: number) => {
  const [whole, decimal] = (cents / 100).toFixed(2).split('.');
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')},${decimal} MAD`;
};

const methodLabels: Record<string, string> = {
  cash: 'Espèces',
  transfer: 'Virement',
  cheque: 'Chèque',
  card: 'TPE',
  bill: 'Effet',
  salary_deduction: 'Retenue sur salaire',
  deposit: 'Versement',
  direct_debit: 'Prélèvement',
};

export function receiptPdfHtml(data: ReceiptPdfData) {
  const schoolName = escapeHtml(data.schoolName);
  const studentName = escapeHtml(data.studentName);
  const studentReference = escapeHtml(data.studentReference);
  const classroom = escapeHtml(data.classroom || 'Non renseignée');
  const receiptNumber = escapeHtml(data.receiptNumber);
  const paidOn = escapeHtml(data.paidOn);
  const method = escapeHtml(methodLabels[data.method] ?? data.method);
  const reference = escapeHtml(data.reference || '—');
  const amount = formatMoney(data.amountCents);
  const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><style>
    @page { size: A4; margin: 20mm; }
    body { color: #163f3a; font-family: Arial, sans-serif; font-size: 12pt; }
    .brand { color: #117d72; font-size: 11pt; font-weight: bold; letter-spacing: 2px; }
    h1 { margin: 8mm 0 2mm; font-size: 22pt; }
    .school { color: #758784; font-size: 11pt; }
    .rule { border: 0; border-top: 1px solid #dce8e2; margin: 9mm 0; }
    .number { background: #edf6f1; border-radius: 8px; padding: 12px 15px; font-weight: bold; }
    .row { display: flex; justify-content: space-between; gap: 20px; padding: 12px 0; border-bottom: 1px solid #edf1ef; }
    .label { color: #758784; }
    .value { color: #163f3a; font-weight: bold; text-align: right; }
    .amount { margin-top: 12mm; padding: 18px; border-radius: 10px; background: #163f3a; color: white; }
    .amount .label { color: #c8e3d8; }
    .amount strong { display: block; margin-top: 6px; font-size: 24pt; }
    .note { margin-top: 15mm; color: #758784; font-size: 9pt; line-height: 1.5; }
    .footer { margin-top: 12mm; color: #758784; font-size: 9pt; }
  </style></head><body>
    <div class="brand">MANAHIJ · ESPACE ÉDUCATION</div>
    <h1>Reçu de paiement</h1>
    <div class="school">${schoolName}</div>
    <hr class="rule" />
    <div class="number">N° ${receiptNumber}</div>
    <div class="row"><span class="label">Élève</span><span class="value">${studentName}</span></div>
    <div class="row"><span class="label">Référence élève</span><span class="value">${studentReference}</span></div>
    <div class="row"><span class="label">Classe</span><span class="value">${classroom}</span></div>
    <div class="row"><span class="label">Date du règlement</span><span class="value">${paidOn}</span></div>
    <div class="row"><span class="label">Mode de paiement</span><span class="value">${method}</span></div>
    <div class="row"><span class="label">Référence du paiement</span><span class="value">${reference}</span></div>
    <div class="amount"><span class="label">Montant reçu</span><strong>${amount}</strong></div>
    <div class="note">Copie récapitulative générée à partir du dossier financier de l’établissement. Ce document ne modifie pas le règlement enregistré.</div>
    <div class="footer">${schoolName} · CampusFlow</div>
  </body></html>`;

  return html;
}

export async function saveReceiptPdf(data: ReceiptPdfData) {
  await Print.printAsync({ html: receiptPdfHtml(data) });
}

export async function createAndShareReceiptPdf(data: ReceiptPdfData) {
  const file = await Print.printToFileAsync({ html: receiptPdfHtml(data), base64: false });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Partager le reçu ${data.receiptNumber}`,
      UTI: 'com.adobe.pdf',
    });
    return;
  }
  await Print.printAsync({ html: receiptPdfHtml(data) });
}
