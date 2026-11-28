/**
 * Food products use EAN-13, EAN-8, UPC-A or UPC-E barcodes: 8, 12 or 13 digits.
 */

/** Barcode types the scanner should look for (only food product barcodes, no QR codes). */
export const FOOD_BARCODE_TYPES = ['ean13', 'ean8', 'upc_a', 'upc_e'] as const;

/** Cleans the scanned text and returns the barcode, or null if it is not a food barcode. */
export function parseFoodBarcode(data: string): string | null {
    const digits = data.trim();
    // UPC-E codes are 6–8 digits, EAN-13 is 13 digits; some scanners add a leading 0 (14 digits)
    return /^\d{6,14}$/.test(digits) ? digits : null;
}