// The UI is an inline script; keep its parser as source so the Worker bundler
// cannot inject server-only helpers into a function serialized for the browser.
export const RECIPIENT_NAMES_SOURCE = String.raw`function resolveRecipientNames(text, members) {
  const key = (value) => value.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
  const byName = new Map();
  for (const member of members) {
    const normalized = key(member.name);
    if (!byName.has(normalized)) byName.set(normalized, []);
    byName.get(normalized).push(member);
  }

  function lookup(name) {
    const normalized = key(name);
    const short = normalized.replace(/\s+/g, '');
    // A two-syllable Korean name could be either a full name or someone else's
    // given name, so include every matching suffix before deciding it is unique.
    if (/^[가-힣]{2}$/.test(short)) {
      return members.filter((member) => key(member.name).replace(/\s+/g, '').endsWith(short));
    }
    const exact = byName.get(normalized);
    if (exact) return exact;
    // A surname-free Korean name is usable only if it identifies one member.
    if (!/^[가-힣]{2,}$/.test(short)) return [];
    return members.filter((member) => key(member.name).replace(/\s+/g, '').endsWith(short));
  }
  function splitNames(value) {
    const groups = value.split(/[,;，、\t]+/).map((group) => group.trim()).filter(Boolean);
    return groups.flatMap((group) => byName.has(key(group)) ? [group] : group.split(/\s+/).filter(Boolean));
  }

  const names = [], review = [];
  let header = null;
  const groupLabels = new Set(['따로', '별도', '추가', '참석자', '명단', '예배위원', '예배위원포함']);
  const roleOrPresent = /^(?:예배\s*위원|부장|조장|헬퍼|참석|참석함|참석완료|도착|도착완료)(?:\s*(?:참석|완료|포함))?$/;
  for (const rawLine of text.split(/\r?\n/)) {
    let line = rawLine.trim();
    if (!line) continue;
    const heading = line.match(/^\[([^\]]{1,100})\]\s*(.*)$/);
    if (heading) {
      if (!header) {
        const label = heading[1].split('/')[0].trim();
        const count = heading[1].match(/(\d{1,3})\s*명/);
        header = { label, expected: count ? Number(count[1]) : null, onePer: /^1[~～-]3부예배$/.test(label.replace(/\s+/g, '')) };
      }
      line = heading[2].trim();
      if (!line) continue;
    }
    line = line.replace(/^[-•*]\s+/, '');
    const annotated = line.match(/^(.{1,60}?)\s+[-–—]\s+(.+)$/) || line.match(/^([가-힣]{2,})[-–—]([가-힣].+)$/) || line.match(/^(.{1,60}?)\s*[:：]\s*(.+)$/);
    if (!annotated || byName.has(key(line))) {
      names.push(...splitNames(line));
      continue;
    }
    const left = annotated[1].trim(), note = annotated[2].trim();
    if (groupLabels.has(key(left).replace(/\s+/g, ''))) {
      names.push(...splitNames(note));
    } else if (roleOrPresent.test(note)) {
      names.push(...splitNames(left));
    } else {
      for (const name of splitNames(left)) {
        review.push({ name, note, candidates: lookup(name).map((member) => ({ id: member.id, name: member.name })) });
      }
    }
  }

  const seen = new Set(), usedIds = new Set(), ids = [], missing = [], ambiguous = [], unavailable = [], ambiguousDetails = [];
  let duplicates = 0;
  for (const name of names) {
    const normalized = key(name);
    if (seen.has(normalized)) { duplicates++; continue; }
    seen.add(normalized);
    const matches = lookup(name);
    if (matches.length === 0) missing.push(name);
    else if (matches.length > 1) {
      ambiguous.push(name);
      ambiguousDetails.push({ name, candidates: matches.map((member) => member.name) });
    }
    else if (matches[0].disabled) unavailable.push(name);
    else if (usedIds.has(matches[0].id)) duplicates++;
    else { usedIds.add(matches[0].id); ids.push(matches[0].id); }
  }
  return { ids, missing, ambiguous, ambiguousDetails, unavailable, duplicates, count: ids.length + missing.length + ambiguous.length + unavailable.length, header, review };
}`;
