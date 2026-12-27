// The UI is an inline script; keep its parser as source so the Worker bundler
// cannot inject server-only helpers into a function serialized for the browser.
export const RECIPIENT_NAMES_SOURCE = String.raw`function resolveRecipientNames(text, members) {
  const byName = new Map();
  for (const member of members) {
    const normalized = member.name.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
    if (!byName.has(normalized)) byName.set(normalized, []);
    byName.get(normalized).push(member);
  }

  // A whole comma/newline-delimited group can be a registered name with spaces.
  // Otherwise, spaces can separate ordinary names such as "김하나 김두리".
  const groups = text.split(/[,;，、\n\r\t]+/).map((group) => group.trim()).filter(Boolean);
  const names = groups.flatMap((group) => byName.has(group.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase()) ? [group] : group.split(/\s+/));
  const seen = new Set(), ids = [], missing = [], ambiguous = [], unavailable = [];
  let duplicates = 0;
  for (const name of names) {
    const normalized = name.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
    if (seen.has(normalized)) { duplicates++; continue; }
    seen.add(normalized);
    const matches = byName.get(normalized) || [];
    if (matches.length === 0) missing.push(name);
    else if (matches.length > 1) ambiguous.push(name);
    else if (matches[0].disabled) unavailable.push(name);
    else ids.push(matches[0].id);
  }
  return { ids, missing, ambiguous, unavailable, duplicates, count: seen.size };
}`;
