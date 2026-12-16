// Pure rules: no DOM, no storage.
(function (root) {
  function normalizeName(name) {
    return String(name).trim().replace(/\s+/g, " ").toLowerCase();
  }
  function findPatient(patients, fullName, dob) {
    const wanted = normalizeName(fullName);
    return patients.find(p => p.dob === dob && normalizeName(p.fullName) === wanted) || null;
  }
  function relevantTreatments(patient, treatments) {
    return treatments.filter(t => t.cancerTypeIds.some(id => patient.cancerTypeIds.includes(id)));
  }
  // Relevant treatments with isNew set; new ones first, then newest first.
  function treatmentsForPatient(patient, treatments) {
    return relevantTreatments(patient, treatments)
      .map(t => ({ ...t, isNew: !patient.seenTreatmentIds.includes(t.id) }))
      .sort((a, b) => (b.isNew - a.isNew) || b.addedAt.localeCompare(a.addedAt));
  }
  function markSeen(patient, treatmentIds) {
    return { ...patient, seenTreatmentIds: [...new Set([...patient.seenTreatmentIds, ...treatmentIds])] };
  }
  // Dates are stored as yyyy-mm-dd and typed or shown as mm/dd/yyyy.
  function formatDob(iso) {
    const [year, month, day] = iso.split("-");
    return `${month}/${day}/${year}`;
  }
  // Returns yyyy-mm-dd, or null if the text is not a real date.
  function parseDob(text) {
    const match = String(text).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!match) return null;
    const [month, day, year] = match.slice(1).map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    const real = year >= 1900 && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
    return real ? date.toISOString().slice(0, 10) : null;
  }

  // Eyes on which the patient already had this surgical treatment. Names are compared
  // without any bracketed part.
  function surgeryEyes(patient, treatment) {
    if (!(treatment.treatmentTypes || []).includes("Surgery")) return [];
    const base = name => normalizeName(name.replace(/\s*\(.*\)\s*$/, ""));
    const done = (patient.previousSurgeries || [])
      .filter(s => base(s.name) === base(treatment.name)).map(s => s.eye);
    return [...new Set(done)];
  }
  // Left out only if every affected eye already had it. Unknown affected eyes count as both.
  function isRepeatSurgery(patient, treatment) {
    const done = surgeryEyes(patient, treatment);
    const affected = (patient.affectedEyes || []).length ? patient.affectedEyes : ["left", "right"];
    return affected.every(eye => done.includes(eye));
  }
  function isWebUrl(value) {
    return /^https?:\/\/\S+$/i.test(value);
  }

  const logic = { normalizeName, findPatient, relevantTreatments, treatmentsForPatient, markSeen, formatDob, parseDob, isWebUrl, surgeryEyes, isRepeatSurgery };
  if (typeof module !== "undefined") module.exports = logic;
  else root.App.logic = logic;
})(this);
