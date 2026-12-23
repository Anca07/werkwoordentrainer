// Pure answer-matching rules (see openspec/changes/port-the-ui/specs/answer-matching).

export const KINDS = ["ev", "mv", "pp"];

const PRONOUNS = { ev: ["ik"], mv: ["wij", "we"], pp: [] };

export const normalize = s => String(s ?? "").trim().toLowerCase().replace(/\s+/g, " ");

function stripPronoun(answer, kind) {
  for (const p of PRONOUNS[kind] ?? []) {
    if (answer.startsWith(p + " ")) return answer.slice(p.length + 1).trim();
  }
  return answer;
}

/** @param accepted array of accepted spellings; @param kind "ev" | "mv" | "pp" */
export function judge(input, accepted, kind) {
  const given = normalize(input);
  if (!given || !accepted || accepted.length === 0) return false;
  const bare = stripPronoun(given, kind);
  return accepted.some(a => {
    const n = normalize(a);
    return n === given || n === bare;
  });
}

/**
 * The fields a verb is asked for, given the selected options.
 * Forms the verb does not have are never included.
 * @param options { ev, mv, pp, aux } booleans
 */
export function askableFields(verb, options) {
  const fields = KINDS.filter(k => options[k] && verb[k] !== null);
  if (options.aux && verb.aux !== "-") fields.push("aux");
  return fields;
}

/** Verbs that have at least one askable field for these options. */
export const askableVerbs = (verbs, options) => verbs.filter(v => askableFields(v, options).length > 0);
