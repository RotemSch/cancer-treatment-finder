// Treatments taken from "Ocular Cancers: full draft" (rechecked against revision 257). Loaded from the Admin page.
// Age group is the typical patient age in that review, not an eligibility rule.
// "Approved" on long-established treatments means established practice as the review describes it.
(function () {
  const [child, adult] = App.seed.ageGroups;
  const unknown = "Not stated in source";

  // Rows: name, treatment types, development status, disease stages, description,
  // surgery description ("" when there is no surgery), source link (as cited in the review), efficacy
  function group(cancerTypeId, age, rows) {
    return rows.map(([name, treatmentTypes, stage, diseaseStages, description, surgeryDescription, sourceUrl, efficacy]) => ({
      name, cancerTypeIds: [cancerTypeId], stage, ageGroups: [age], diseaseStages, description,
      treatmentTypes, surgeryDescription, sourceUrl, efficacy
    }));
  }
  App.reviewTreatments = [
    // Retinoblastoma
    ...group("type-a", child, [
      ["Enucleation (eye removal)", ["Surgery"], "Approved", "Advanced disease, such as massive group E tumors",
        "Removal of the eye, the most invasive option.",
        "The eye is removed; an implant and later a prosthesis restore appearance.",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC7774148/",
        "Definitive cure if the eye is removed before the tumor spreads."],
      ["Intravenous chemotherapy (chemoreduction)", ["Chemotherapy"], "Approved", "Larger tumors, mainly when both eyes are affected",
        "Shrinks tumors so laser or freezing treatment can destroy them.", "",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC7774148/",
        "Over 20 years the eye was saved in 96% of group A, 91% of groups B and C, 71% of group D and 32% of group E."],
      ["Intra-arterial chemotherapy", ["Chemotherapy"], "Approved", "Groups B to E, non-heritable disease in one eye",
        "Chemotherapy delivered into the artery of the eye through a thin catheter.", "",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC7774148/",
        "Saved more eyes than intravenous chemotherapy in a study of 91 patients."],
      ["Intravitreal chemotherapy", ["Chemotherapy"], "Approved", "Tumor seeds in the vitreous that remain or return",
        "Chemotherapy injected into the gel of the eye.", "",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC7774148/",
        "Not stated in source"],
      ["Focal therapy (cryotherapy or thermotherapy)", ["Laser or freezing"], "Approved", "Small tumors (groups A to C), often with chemotherapy",
        "Freezing or laser heating of the tumor.", "",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC7774148/",
        "Thermotherapy achieves complete regression in over 85% of tumors."],
      ["Plaque brachytherapy", ["Radiation", "Surgery"], "Approved", "Small tumors, or after chemotherapy",
        "Local radiation with less harm to nearby tissue than external radiation.",
        "A radioactive plaque is stitched to the outer wall of the eye for a few days, then removed.",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC7774148/",
        "Successful in 79% of cases when used after intra-arterial chemotherapy."],
      ["External-beam radiation", ["Radiation"], "Approved", "Spread outside the eye, orbital recurrence, or after other treatments fail",
        "Raises the risk of second cancers in children with a germline RB1 mutation.", "",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC7774148/",
        "Not stated in source"]
    ]),
    ...group("type-a", child, [
      ["Chemoplaque (episcleral topotecan)", ["Chemotherapy", "Surgery"], "Phase 2", "Advanced disease in one eye, or resistant to treatment",
        "Trial NCT06679634 is recruiting.",
        "A small drug reservoir is attached to the outer wall of the eye.",
        "https://clinicaltrials.gov/study/NCT06679634",
        "No results yet; expected around November 2029."],
      ["Anti-GD2 antibodies", ["Immunotherapy"], unknown, "Spread outside the eye, or relapsed",
        "Evidence comes from a few children.", "",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC12299372/",
        "Two children free of disease for over 4 years on naxitamab; some remissions over 2 years on dinutuximab beta, with relapses."],
      ["Intensive multimodality therapy (ARET0321)", ["Chemotherapy", "Radiation"], "Phase 3", "Spread outside the eye (stages II to IV)",
        "Chemotherapy and radiation, plus stem cell transplant for distant spread. Significant toxicity; two children died of infection.", "",
        "https://doi.org/10.1200/JCO.21.02337",
        "1-year event-free survival: 88.1% for stages II to III, 82.6% for stage IVa, 28.3% for stage IVb or trilateral disease."]
    ]),

    // Uveal melanoma
    ...group("type-b", adult, [
      ["Plaque brachytherapy", ["Radiation", "Surgery"], "Approved", "Medium tumors",
        "Vision loss is common.",
        "A radioactive plaque is stitched over the tumor for a few days, then removed.",
        "https://doi.org/10.1038/s41572-020-0158-0",
        "Tumor control up to 98% and eye kept in about 95%; same survival as enucleation."],
      ["Proton beam therapy", ["Radiation"], "Approved", "Medium and large tumors",
        "Radiation aimed from outside the eye; complications develop over time.", "",
        "https://doi.org/10.3857/roj.2020.00318",
        "Tumor control 93.9% at 5 years and 92.1% at 10 years; eye kept in 91.1% and 87.3%."],
      ["Stereotactic radiosurgery", ["Radiation"], "Approved", unknown,
        "Focused radiation (Gamma Knife or CyberKnife).", "",
        "https://doi.org/10.3857/roj.2020.00318",
        "Tumor control 96 to 98%; 5-year survival 76%."],
      ["Transpupillary thermotherapy", ["Laser or freezing"], "Approved", "Small tumors",
        "Infrared laser heat.", "",
        "https://doi.org/10.1038/s41572-020-0158-0",
        "Controls over 90% of tumors at first; 29% recur by 5 years."],
      ["Local resection", ["Surgery"], "Approved", "Tumor inside the eye, including some large tumors",
        "Keeps the eye.",
        "The tumor is cut out while the eye is kept.",
        "https://doi.org/10.3857/roj.2020.00318",
        "5-year recurrence 41% in one study, compared with 7% for plaque therapy."],
      ["Enucleation (eye removal)", ["Surgery"], "Approved", "Large tumors (over about 18 to 20 mm wide or 12 mm thick)",
        "The eye is lost.",
        "The whole eye is removed.",
        "https://doi.org/10.1038/s41572-020-0158-0",
        "Same survival as plaque brachytherapy."]
    ]),
    ...group("type-b", adult, [
      ["Melphalan liver perfusion", ["Chemotherapy"], "Phase 3", "Metastatic disease in the liver",
        "High-dose chemotherapy sent only to the liver.", "",
        "https://doi.org/10.1038/s41572-020-0158-0",
        "Phase III trial (93 patients): better responses and disease control than the best alternative care; no effect on survival shown."],
      ["Tumor-infiltrating lymphocyte (TIL) therapy", ["Immunotherapy"], unknown, "Metastatic disease",
        "All patients had severe side effects and one died of sepsis.", "",
        "https://doi.org/10.1038/s41572-020-0158-0",
        "Tumors shrank in 7 of 20 patients in one study."],
      ["Tebentafusp", ["Immunotherapy"], "Approved", "Metastatic disease, only with tissue type HLA-A*02:01",
        "Steers the patient's T cells to melanoma cells. Approved in January 2022. Side effects (rash, fever, low blood pressure, liver test changes) are usually mild or moderate.", "",
        "https://doi.org/10.1056/NEJMoa2304753",
        "Phase III trial (378 patients): median survival 21.6 months compared with 16.9 months on comparison drugs; 27% compared with 18% alive at 3 years."],
      ["Combined immunotherapy (ipilimumab with nivolumab)", ["Immunotherapy"], unknown, "Metastatic disease",
        "Side effects include colitis, skin and hormone problems.", "",
        "https://doi.org/10.3892/etm.2021.10863",
        "Overall survival about 19 months."]
    ]),

    // Intraocular lymphoma
    ...group("type-c", adult, [
      ["Systemic high-dose methotrexate", ["Chemotherapy"], "Approved", "Disease in the eye, with or without brain involvement",
        "Chemotherapy through the bloodstream that also treats hidden brain disease.", "",
        "https://doi.org/10.1038/eye.2012.250",
        "Average 60 months from first symptoms when treated at the eye-only stage, 35 months when treated after brain involvement."],
      ["Ocular irradiation", ["Radiation"], "Approved", "Disease in the eye",
        "Can damage the eye.", "",
        "https://doi.org/10.1038/eye.2012.250",
        "Delayed progression but did not lengthen survival (176 patients)."],
      ["Intravitreal methotrexate", ["Chemotherapy"], "Approved", "Disease in the eye",
        "Repeated injections into the eye over about a year.", "",
        "https://doi.org/10.1038/eye.2012.250",
        "Remission after an average of 6.4 injections in a 10-year study; not shown to be better or worse than radiation."]
    ]),
    ...group("type-c", adult, [
      ["ZR-MTX with intravitreal methotrexate and zanubrutinib maintenance", ["Chemotherapy", "Targeted therapy", "Immunotherapy"], "Phase 2",
        "Newly diagnosed primary intraocular lymphoma",
        "Trial NCT06973811 is recruiting.", "",
        "https://clinicaltrials.gov/study/NCT06973811",
        "No results yet; expected October 2027."],
      ["Intravitreal rituximab", ["Immunotherapy"], unknown, "Disease in the eye",
        "May be less toxic than methotrexate.", "",
        "https://doi.org/10.1016/j.survophthal.2013.12.001",
        "Early reports: lymphoma first cleared from the eye, but later relapsed."]
    ]),

    // Intraocular medulloepithelioma
    ...group("type-d", child, [
      ["Enucleation (eye removal)", ["Surgery"], "Approved", "Advanced tumors",
        "Removal of the eye.",
        "The whole eye is removed, taking care not to spill tumor cells.",
        "https://doi.org/10.4103/ijo.IJO_845_19",
        "5-year survival 90 to 95% when the tumor is confined to the eye."],
      ["Local resection", ["Surgery"], "Approved", "Small tumors (up to 3 to 4 clock hours)",
        "Keeps the eye.",
        "The tumor is cut out while the eye is kept.",
        "https://doi.org/10.4103/ijo.IJO_845_19",
        "Up to 50% of tumors recur."],
      ["Cryotherapy", ["Laser or freezing"], "Approved", "Small or recurring tumors",
        "Freezing, without opening the eye.", "",
        "https://doi.org/10.4103/ijo.IJO_845_19",
        "Not stated in source"]
    ]),
    ...group("type-d", child, [
      ["Chemotherapy before plaque brachytherapy", ["Chemotherapy", "Radiation", "Surgery"], unknown, unknown,
        "Still to be explored.",
        "After chemotherapy, a radioactive plaque is placed on the eye and later removed.",
        "https://doi.org/10.4103/ijo.IJO_845_19",
        "One child: tumor regressed and was stable at 6 months."],
      ["Plaque brachytherapy", ["Radiation", "Surgery"], unknown, "Small tumors",
        "An eye-saving option studied in small series.",
        "A radioactive plaque is placed over the tumor and later removed.",
        "https://doi.org/10.4103/ijo.IJO_845_19",
        "83% tumor control and 67% of eyes saved in 6 cases; 80% regression in 5 cases."],
      ["Palladium-103 plaque with anti-VEGF injections", ["Radiation", "Surgery", "Targeted therapy"], unknown, "Ciliary body tumor",
        "Single case report.",
        "A radioactive plaque is placed over the tumor, followed by regular eye injections.",
        "https://doi.org/10.1016/j.ajoc.2026.102692",
        "One child: tumor thickness fell 46.2%, eye kept, no spread after 6 years; vision fell from 20/20 to 20/63."]
    ])
  ];
})();
