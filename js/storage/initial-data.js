// The patients and treatments every adapter starts from, taken from the data files.
// Ids follow the order in the files, so they stay the same across page reloads.
App.initialData = function () {
  const addedAt = new Date().toISOString();
  return JSON.parse(JSON.stringify({
    patients: App.samplePatients.map((p, i) => ({ ...p, id: `patient-${i + 1}`, seenTreatmentIds: [] })),
    treatments: App.reviewTreatments.map((t, i) => ({ ...t, id: `treatment-${i + 1}`, addedAt }))
  }));
};
