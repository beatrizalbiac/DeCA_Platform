// Parte 1. Contrato con la parte 4:
//   signPdf(pdfBuffer) -> Buffer con el PDF firmado en PAdES.
// Si no hay certificado configurado, devuelve el mismo buffer sin firmar.
import { config } from '../common/config.js';

export async function signPdf(pdfBuffer) {
  if (!config.signingCertPath) return pdfBuffer;
  // TODO parte 1: firmar con @signpdf/signpdf y @signpdf/signer-p12
  return pdfBuffer;
}
