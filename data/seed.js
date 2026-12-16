// Change names only; keep the ids, because saved records point to them.
App.seed = {
  cancerTypes: [
    { id: "type-a", name: "Retinoblastoma",
      stages: ["Group A", "Group B", "Group C", "Group D", "Group E", "Outside the eye, stage I", "Outside the eye, stage II", "Outside the eye, stage III", "Outside the eye, stage IVa", "Outside the eye, stage IVb or trilateral"] },
    { id: "type-b", name: "Uveal melanoma",
      stages: ["Stage I", "Stage II", "Stage III", "Stage IV (spread to other organs)"] },
    { id: "type-c", name: "Intraocular lymphoma",
      stages: ["Eye only", "Eye and brain"] },
    { id: "type-d", name: "Intraocular medulloepithelioma",
      stages: ["Small (up to 3 to 4 clock hours)", "Advanced", "Spread into the eye socket"] }
  ],
  eyes: ["left", "right"],
  ageGroups: ["Children (under 18)", "Adults (18 and over)"],
  treatmentTypes: ["Surgery", "Radiation", "Chemotherapy", "Immunotherapy", "Targeted therapy", "Laser or freezing"],
  treatmentTypes: ["Surgery", "Radiation", "Chemotherapy", "Immunotherapy", "Targeted therapy", "Laser or freezing"],
  treatmentTypes: ["Surgery", "Radiation", "Chemotherapy", "Immunotherapy", "Targeted therapy", "Laser or freezing"],
  stages: ["Approved", "Phase 5", "Phase 4", "Phase 3", "Phase 2", "Phase 1", "Preclinical", "Not stated in source"]
};
