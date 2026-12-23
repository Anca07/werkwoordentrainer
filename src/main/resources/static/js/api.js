// Loads verbs from the backend and maps them to the shape the UI uses.
// Absent forms are null; a form is { text, accepted[] } where "wilde/wou" is split into alternatives.

const AUX = { HEBBEN: "h", ZIJN: "b", BEIDE: "hb", NONE: "-" };

function toForm(value) {
  if (value === null || value === undefined || value === "") return null;
  return { text: value, accepted: value.split("/").map(s => s.trim()).filter(Boolean) };
}

export function toVerb(dto) {
  return {
    inf: dto.infinitive,
    ev: toForm(dto.pastSingular),
    mv: toForm(dto.pastPlural),
    pp: toForm(dto.pastParticiple),
    aux: AUX[dto.auxiliary] ?? "-",
    note: dto.note || ""
  };
}

export async function loadVerbs(fetchFn = fetch) {
  const res = await fetchFn("/api/verbs");
  if (!res.ok) throw new Error("Verbs request failed with status " + res.status);
  const dtos = await res.json();
  if (!Array.isArray(dtos) || dtos.length === 0) throw new Error("No verbs returned");
  return dtos.map(toVerb);
}
