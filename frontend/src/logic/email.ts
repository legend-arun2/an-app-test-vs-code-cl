/** Spots common misspellings of well-known email domains. Only listed mistakes, so real domains aren't flagged. */
const TYPOS: Record<string, string[]> = {
  'gmail.com': ['gamil.com', 'gamail.com', 'gmial.com', 'gmai.com', 'gmal.com', 'gmaill.com', 'gmali.com', 'gnail.com',
    'gmail.co', 'gmail.con', 'gmail.cm'],
  'hotmail.com': ['hotmial.com', 'hotmai.com', 'hotmal.com', 'hotmail.con'],
  'outlook.com': ['outlok.com', 'outloo.com', 'outlook.con'],
  'yahoo.com': ['yaho.com', 'yahooo.com', 'yahoo.con'],
};

/** The address that was probably meant, or null if nothing looks wrong. */
export function suggestEmail(email: string): string | null {
  const [name, domain, extra] = email.trim().split('@');
  if (!name || !domain || extra !== undefined) return null;
  const meant = Object.keys(TYPOS).find((right) => TYPOS[right].includes(domain.toLowerCase()));
  return meant ? `${name}@${meant}` : null;
}
