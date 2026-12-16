App.views.patient = async function () {
  const { el, storage, logic } = App;
  const id = await storage.getSession();
  const patient = id && await storage.getPatient(id);
  if (!patient) {
    location.hash = "#/";
    return [];
  }

  const all = await storage.listTreatments();
  // Seen treatments are still recorded at logout, so the badge can be switched back on.
  const relevant = App.config.showNewBadge
    ? logic.treatmentsForPatient(patient, all)
    : logic.relevantTreatments(patient, all);
  const treatments = relevant.filter(t => !logic.isRepeatSurgery(patient, t));
  const excluded = [...new Set(relevant.filter(t => logic.isRepeatSurgery(patient, t)).map(t => t.name))];
  const shownIds = treatments.map(t => t.id);

  async function logout() {
    // Re-read so that changes made while logged in are not overwritten.
    const current = await storage.getPatient(patient.id);
    if (current) await storage.savePatient(logic.markSeen(current, shownIds));
    await storage.clearSession();
    location.hash = "#/";
  }

  const cards = treatments.map(t => {
    const url = logic.isWebUrl(t.sourceUrl) ? t.sourceUrl : null;
    const done = logic.surgeryEyes(patient, t);
    // A click anywhere on the card, or Enter when it has focus, opens the source in a new tab.
    const open = event => {
      if (String(getSelection())) return;
      window.open(url, "_blank", "noopener,noreferrer");
    };
    const link = { class: "card clickable", tabindex: "0", title: "Open the source", onclick: open,
      onkeydown: event => { if (event.key === "Enter") open(event); } };
    return el("article", url ? link : { class: "card" },
    el("h3", null, t.name, t.isNew && el("span", { class: "badge" }, "New")),
    el("p", { class: "muted" }, `${t.stage} · ${App.cancerNames(t.cancerTypeIds)}`),
    t.description && el("p", null, t.description),
    el("p", null, el("strong", null, "Efficacy: "), t.efficacy || "not set"),
    el("p", { class: "muted" }, `Age group: ${(t.ageGroups || []).join(", ") || "not set"}`),
    el("p", { class: "muted" }, `Disease stages: ${t.diseaseStages || "not set"}`),
    done.length
      ? el("p", { class: "error" }, `Already done on the ${done.join(" and ")} eye.`)
      : null,
    el("p", { class: "muted" }, `Treatment type: ${(t.treatmentTypes || []).join(", ") || "not set"}`),
    t.surgeryDescription && el("p", { class: "muted" }, `Surgery: ${t.surgeryDescription}`));
  });

  const history = [
    ...(patient.previousSurgeries || []).map(s => `${s.name}, ${s.eye} eye${s.year ? ` (${s.year})` : ""}`),
    ...(patient.previousTreatments || [])
  ];

  return [
    el("section", { class: "card" },
      el("h1", null, patient.fullName),
      el("p", null, `Date of birth: ${patient.dob}`),
      patient.cancerTypeIds.map(typeId => el("p", null,
        `${App.cancerNames([typeId])}: ${(patient.cancerStages || {})[typeId] || "stage not set"}`)),
      el("p", null, `Affected eye: ${(patient.affectedEyes || []).join(" and ") || "not set"}`),
      el("h2", null, "Previous treatments"),
      history.length
        ? el("ul", null, history.map(item => el("li", null, item)))
        : el("p", { class: "muted" }, "None recorded."),
      el("div", { class: "actions" },
        el("button", { type: "button", class: "secondary",
          onclick: () => { location.hash = "#/profile"; } }, "Edit my information"),
        el("button", { type: "button", onclick: logout }, "Logout"))),
    el("h2", null, `Relevant treatments (${treatments.length})`),
    excluded.length
      ? el("p", { class: "muted" }, `Not listed, because this surgery was already done on the affected eye: ${excluded.join(", ")}.`)
      : null,
    cards.length
      ? el("div", { class: "treatments" }, cards)
      : el("p", { class: "muted" }, "No treatments listed yet.")
  ];
};
