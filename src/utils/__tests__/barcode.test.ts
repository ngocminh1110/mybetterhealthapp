import { parseFoodBarcode } from '../barcode';

describe('parseFoodBarcode', () => {
    it('accepts normal food barcodes', () => {
        expect(parseFoodBarcode('6408430000012')).toBe('6408430000012'); // EAN-13
        expect(parseFoodBarcode('96385074')).toBe('96385074'); // EAN-8
        expect(parseFoodBarcode(' 036000291452 ')).toBe('036000291452'); // UPC-A with spaces
    });

    it('rejects text that is not a food barcode', () => {
        expect(parseFoodBarcode('https://example.com')).toBeNull(); // e.g. a QR code
        expect(parseFoodBarcode('12345')).toBeNull(); // too short
        expect(parseFoodBarcode('')).toBeNull();
    });
});