import { describe, it, expect } from 'vitest';
import { DocumentParserService } from '../src/services/documentParser.service.js';

describe('DocumentParserService', () => {
  it('should sanitize and clean text properly', () => {
    const dirty = 'Hello \0 World!   Multiple   spaces \r\n and \n\n\n linebreaks.';
    const sanitized = DocumentParserService.sanitizeText(dirty);
    expect(sanitized).not.toContain('\0');
    expect(sanitized).not.toContain('\r');
    expect(sanitized).toContain('Hello World!');
  });

  it('should extract text from TXT buffer successfully', async () => {
    const textContent = 'ApexFlow Brand Guidelines 2026. The official brand color is deep indigo. Always write ApexFlow Platform with capital P.';
    const buffer = Buffer.from(textContent, 'utf-8');

    const result = await DocumentParserService.extractText(buffer, 'txt');
    expect(result.text).toContain('ApexFlow Brand Guidelines 2026');
    expect(result.charCount).toBeGreaterThan(20);
  });

  it('should extract text from a valid small PDF buffer even when backed by Buffer pool slab', async () => {
    const streamContent = 'BT\n/F1 12 Tf\n72 712 Td\n(ApexFlow Brand Guidelines 2026 PDF Policy) Tj\nET\n';
    const pdfObjs = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
      '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
      `5 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}endstream\nendobj\n`,
    ];
    let pdfStr = '%PDF-1.4\n';
    const offsets = [0];
    for (const o of pdfObjs) {
      offsets.push(pdfStr.length);
      pdfStr += o;
    }
    const xrefPos = pdfStr.length;
    pdfStr += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      pdfStr += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdfStr += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

    const pdfBuffer = Buffer.from(pdfStr, 'utf-8');
    const result = await DocumentParserService.extractText(pdfBuffer, 'pdf');
    expect(result.text).toContain('ApexFlow Brand Guidelines 2026 PDF Policy');
    expect(result.pageCount).toBe(1);
  });

  it('should reject empty or whitespace-only documents', async () => {
    const emptyBuffer = Buffer.from('    \n\n  \t  ', 'utf-8');
    await expect(DocumentParserService.extractText(emptyBuffer, 'txt')).rejects.toThrow(
      'Extracted text is empty or too short'
    );
  });

  it('should chunk documents into meaningful cohesive chunks with overlap', () => {
    const longText = `
Section 1: Brand Principles.
ApexFlow represents security and high throughput. Our brand voice is authoritative and precise.

Section 2: Terminology Rules.
Always refer to the system as ApexFlow Platform. Never call it a bot or a simple script.

Section 3: Pricing and Claims.
Never describe our solution as cheap. We are cost-effective with high enterprise ROI.
    `.repeat(5);

    const chunks = DocumentParserService.chunkDocument(longText, 'ApexFlow Guidelines', 250, 40);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks[0].chunkIndex).toBe(0);
    expect(chunks[0].content.length).toBeGreaterThan(50);
    expect(chunks[0].title).toContain('ApexFlow Guidelines');
  });
});

