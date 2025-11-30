/**
 * Utility functions for Egyptian National ID processing
 * 
 * Egyptian National ID format: XYYMMDDSSIIIGZ (14 digits)
 * - X: Century code (2 for 1900-1999, 3 for 2000-2099)
 * - YY: Year (last 2 digits)
 * - MM: Month (01-12)
 * - DD: Day (01-31)
 * - SS: Governorate code
 * - IIIG: Unique serial number and gender indicator
 * - Z: Check digit
 * 
 * Example: 30309250102696
 * - X = 3 (2000s century)
 * - YY = 03 (year 2003)
 * - MM = 09 (September)
 * - DD = 25 (25th day)
 * Result: 25 September 2003
 */

export interface BirthDate {
  day: string;
  month: string;
  year: string;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

/**
 * Extract birth date from Egyptian National ID
 * @param nationalId - 14-digit Egyptian National ID (required)
 * @returns BirthDate object with day, month (name), and year, or null if invalid
 */
export function extractBirthDateFromNationalId(nationalId: string | null | undefined): BirthDate | null {
  if (!nationalId) {
    return null;
  }

  // Egyptian National ID must be exactly 14 digits
  if (nationalId.length !== 14) {
    console.warn(`National ID must be exactly 14 digits. Received ${nationalId.length} digits:`, nationalId);
    return null;
  }

  // Extract century code (first digit)
  const centuryCode = parseInt(nationalId.substring(0, 1), 10);
  
  // Extract YY, MM, DD from positions 1-6 (first 7 digits contain date info)
  const yearDigits = parseInt(nationalId.substring(1, 3), 10);
  const monthDigits = parseInt(nationalId.substring(3, 5), 10);
  const dayDigits = parseInt(nationalId.substring(5, 7), 10);

  // Validate century code
  if (centuryCode !== 2 && centuryCode !== 3) {
    console.warn('Invalid century code:', centuryCode, 'from National ID:', nationalId);
    return null;
  }

  // Validate month and day
  if (monthDigits < 1 || monthDigits > 12) {
    console.warn('Invalid month:', monthDigits, 'from National ID:', nationalId);
    return null;
  }
  if (dayDigits < 1 || dayDigits > 31) {
    console.warn('Invalid day:', dayDigits, 'from National ID:', nationalId);
    return null;
  }

  // Determine the full year based on century code
  // 2 = 1900s, 3 = 2000s
  const fullYear = centuryCode === 2 
    ? 1900 + yearDigits 
    : 2000 + yearDigits;

  // Get month name
  const monthName = MONTH_NAMES[monthDigits - 1];

  return {
    day: dayDigits.toString().padStart(2, '0'),
    month: monthName,
    year: fullYear.toString(),
  };
}

