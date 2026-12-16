// Admin pages, plus the patient form that patients also use for themselves.
(function () {
  const backLink = () => App.el("p", null, App.el("a", { href: "#/admin" }, "← Back to admin"));

  App.views.admin = async function () {
    const { el, storage } = App;
    const patients = await storage.listPatients();
    const treatments = await storage.listTreatments();

    function list(title, records, describe, editRoute, remove) {
      return el("section", { class: "card" },
        el("h2", null, `${title} (${records.length})`),
        records.map(r => el("div", { class: "row" },
          el("span", null, describe(r)),
          el("span", { class: "buttons" }, el("button", {
            type: "button", class: "secondary",
            onclick: () => { location.hash = `${editRoute}/${r.id}`; }
          }, "Edit"), el("button", {
            type: "button", class: "secondary",
            onclick: async () => {
              if (!confirm(`Delete "${r.fullName || r.name}"?`)) return;
              await remove(r.id);
              App.render();
            }
          }, "Delete")))));
    }

    return [
      el("section", { class: "card" },
        el("h1", null, "Admin"),
        el("div", { class: "actions" },
          el("button", { type: "button", onclick: () => { location.hash = "#/admin/patient"; } }, "Add patient"),
          el("button", { type: "button", onclick: () => { location.hash = "#/admin/treatment"; } }, "Add treatment"))),
      list("Patients", patients,
        p => `${p.fullName} · ${App.logic.formatDob(p.dob)} · ${App.cancerNames(p.cancerTypeIds)}`,
        "#/admin/patient", id => storage.deletePatient(id)),
      list("Treatments", treatments,
        t => `${t.name} · ${t.stage} · ${App.cancerNames(t.cancerTypeIds)}`,
        "#/admin/treatment", id => storage.deleteTreatment(id)),
      el("section", { class: "card" },
        el("h2", null, "Start over"),
        el("p", { class: "muted" }, App.config.storage === "memory"
          ? "Changes are not saved: reloading the page restores the original lists."
          : "Changes are saved in this browser."),
        el("button", {
          type: "button", class: "danger",
          onclick: async () => {
            if (!confirm("Discard all changes and restore the original lists?")) return;
            await storage.reset();
            App.render();
          }
        }, "Restore original lists"))
    ];
  };

  // Patients registering or editing their own details use the same form as Admin.
  App.views.register = () => App.views.patientForm(null, true);
  App.views.profile = async function () {
    const id = await App.storage.getSession();
    if (!id) { location.hash = "#/"; return []; }
    return App.views.patientForm(id, true);
  };

  App.views.patientForm = async function (id, self) {
    const { el, storage, logic } = App;
    const name = el("input", { type: "text", required: true, autocomplete: "off" });
    const dob = el("input", { type: "text", required: true, placeholder: "mm/dd/yyyy", inputmode: "numeric", autocomplete: "off" });
    const message = el("p", { role: "status" });
    const say = (text, type) => { message.textContent = text; message.className = type; };

    const existing = id ? await storage.getPatient(id) : null;
    if (id && !existing) { location.hash = self ? "#/" : "#/admin"; return []; }
    const title = self
      ? (existing ? "Edit my information" : "New patient")
      : (existing ? "Edit patient" : "Add patient");
    // After saving their own details, a patient goes straight to their treatments.
    const showTreatments = async patientId => {
      await storage.setSession(patientId);
      location.hash = "#/patient";
    };
    const stageInputs = App.seed.cancerTypes.map(c => {
      // A stage saved earlier in other words stays selectable, so editing does not lose it.
      const saved = ((existing && existing.cancerStages) || {})[c.id];
      const options = saved && !c.stages.includes(saved) ? [...c.stages, saved] : c.stages;
      const input = el("select", null, el("option", { value: "" }, "Not known"),
        options.map(stage => el("option", { value: stage }, stage)));
      return { id: c.id, input, field: el("label", { hidden: true }, `Stage of ${c.name.toLowerCase()}`, input) };
    });
    const previous = el("textarea", { rows: 4 });
    const eyeBoxes = App.seed.eyes.map(eye => el("input", { type: "checkbox", value: eye }));
    const eyeField = el("fieldset", null, el("legend", null, "Affected eye"),
      eyeBoxes.map(box => el("label", null, box, ` ${box.value}`)));

    // One row per previous surgery: treatment, eye and optional year.
    const surgeryNames = [...new Set([
      ...(await storage.listTreatments()).filter(t => (t.treatmentTypes || []).includes("Surgery")).map(t => t.name),
      ...((existing && existing.previousSurgeries) || []).map(s => s.name)
    ])].sort();
    const surgeryList = el("div");
    const surgeryRows = [];
    function addSurgeryRow(surgery = {}) {
      const choose = (label, placeholder, values, selected, text) => {
        const select = el("select", { "aria-label": label }, el("option", { value: "" }, placeholder),
          values.map(v => el("option", { value: v }, text ? text(v) : v)));
        select.value = selected || "";
        return select;
      };
      const row = {
        name: choose("Surgery", "Choose surgery", surgeryNames, surgery.name),
        eye: choose("Eye", "Choose eye", App.seed.eyes, surgery.eye, eye => `${eye} eye`),
        year: el("input", { type: "text", "aria-label": "Year", placeholder: "Year", inputmode: "numeric", maxlength: "4" })
      };
      row.year.value = surgery.year || "";
      const node = el("div", { class: "surgery-row" }, row.name, row.eye, row.year,
        el("button", { type: "button", class: "secondary", onclick: () => {
          surgeryRows.splice(surgeryRows.indexOf(row), 1);
          node.remove();
        } }, "Remove"));
      surgeryRows.push(row);
      surgeryList.append(node);
    }
    const surgeryField = el("fieldset", null, el("legend", null, "Previous surgeries"), surgeryList,
      el("button", { type: "button", class: "secondary", onclick: () => addSurgeryRow() }, "Add surgery"),
      !surgeryNames.length && el("p", { class: "muted" }, "Load or add surgical treatments first."));
    const showStageFields = () => {
      const checked = App.checkedCancerIds(form);
      stageInputs.forEach(s => { s.field.hidden = !checked.includes(s.id); });
    };

    const form = el("form", {
      class: "card",
      onsubmit: async event => {
        event.preventDefault();
        const fullName = name.value.trim().replace(/\s+/g, " ");
        const cancerTypeIds = App.checkedCancerIds(form);
        const isoDob = logic.parseDob(dob.value);
        if (!fullName) return say("Enter the patient's name.", "error");
        if (!isoDob || isoDob > new Date().toISOString().slice(0, 10)) {
          return say("Enter the date of birth as mm/dd/yyyy.", "error");
        }
        if (!cancerTypeIds.length) return say("Select at least one cancer type.", "error");
        const others = (await storage.listPatients()).filter(p => p.id !== id);
        if (logic.findPatient(others, fullName, isoDob)) {
          return say("A patient with this name and date of birth already exists.", "error");
        }
        const cancerStages = Object.fromEntries(stageInputs
          .filter(s => cancerTypeIds.includes(s.id)).map(s => [s.id, s.input.value]));
        const previousTreatments = previous.value.split("\n").map(line => line.trim()).filter(Boolean);
        const previousSurgeries = surgeryRows
          .map(row => ({ name: row.name.value, eye: row.eye.value, year: row.year.value.trim() }))
          .filter(s => s.name || s.eye || s.year);
        if (previousSurgeries.some(s => !s.name || !s.eye)) {
          return say("Choose the surgery and the eye for each previous surgery.", "error");
        }
        const affectedEyes = eyeBoxes.filter(box => box.checked).map(box => box.value);
        const details = { fullName, dob: isoDob, cancerTypeIds, cancerStages, previousTreatments,
          affectedEyes, previousSurgeries };
        if (existing) {
          // Re-read so that seen treatments recorded meanwhile are kept.
          const current = await storage.getPatient(id);
          if (!current) return say("This patient was deleted.", "error");
          await storage.savePatient({ ...current, ...details });
          if (self) return showTreatments(id);
          location.hash = "#/admin";
          return;
        }
        const saved = await storage.savePatient({ ...details, seenTreatmentIds: [] });
        if (self) return showTreatments(saved.id);
        form.reset();
        showStageFields();
        surgeryRows.length = 0;
        surgeryList.replaceChildren();
        say(`Added ${fullName}.`, "success");
      }
    },
      el("h1", null, title),
      el("label", null, "Full name", name),
      el("label", null, "Date of birth (mm/dd/yyyy)", dob),
      App.cancerCheckboxes(),
      stageInputs.map(s => s.field),
      eyeField,
      surgeryField,
      el("label", null, "Other previous treatments (one per line)", previous),
      el("button", { type: "submit" }, existing || self ? "Save" : title),
      message);

    if (existing) {
      name.value = existing.fullName;
      dob.value = logic.formatDob(existing.dob);
      App.checkCancerIds(form, existing.cancerTypeIds);
      stageInputs.forEach(s => { s.input.value = (existing.cancerStages || {})[s.id] || ""; });
      previous.value = (existing.previousTreatments || []).join("\n");
      eyeBoxes.forEach(box => { box.checked = (existing.affectedEyes || []).includes(box.value); });
      (existing.previousSurgeries || []).forEach(addSurgeryRow);
    }
    form.addEventListener("change", showStageFields);
    showStageFields();
    if (!self) return [backLink(), form];
    const back = existing ? ["#/patient", "← Back to my treatments"] : ["#/", "← Back to login"];
    return [el("p", null, el("a", { href: back[0] }, back[1])), form];
  };

  App.views.treatmentForm = async function (id) {
    const { el, storage, logic } = App;
    const select = options => el("select", null, options.map(o => el("option", { value: o }, o)));
    const name = el("input", { type: "text", required: true, autocomplete: "off" });
    const stage = select(App.seed.stages);
    const description = el("textarea", { rows: 3 });
    const efficacy = el("textarea", { rows: 2 });
    const sourceUrl = el("input", { type: "url", placeholder: "https://..." });
    const surgeryDescription = el("textarea", { rows: 2 });
    const surgeryField = el("label", { hidden: true }, "Short description of the surgery", surgeryDescription);
    const typeBoxes = App.seed.treatmentTypes.map(type =>
      el("input", { type: "checkbox", value: type, onchange: () => showSurgeryField() }));
    const checkedTypes = () => typeBoxes.filter(box => box.checked).map(box => box.value);
    const showSurgeryField = () => { surgeryField.hidden = !checkedTypes().includes("Surgery"); };
    const typeField = el("fieldset", null, el("legend", null, "Treatment type"),
      typeBoxes.map(box => el("label", null, box, " " + box.value)));
    const diseaseStages = el("input", { type: "text", placeholder: "for example: Groups A to C", autocomplete: "off" });
    const ageGroups = el("fieldset", null, el("legend", null, "Age group"),
      App.seed.ageGroups.map(g =>
        el("label", null, el("input", { type: "checkbox", name: "age", value: g }), " " + g)));
    const message = el("p", { role: "status" });
    const say = (text, type) => { message.textContent = text; message.className = type; };

    const existing = id ? (await storage.listTreatments()).find(t => t.id === id) : null;
    if (id && !existing) { location.hash = "#/admin"; return []; }
    const title = existing ? "Edit treatment" : "Add treatment";

    const form = el("form", {
      class: "card",
      onsubmit: async event => {
        event.preventDefault();
        const treatment = {
          name: name.value.trim(),
          cancerTypeIds: App.checkedCancerIds(form),
          stage: stage.value,
          description: description.value.trim(),
          efficacy: efficacy.value.trim(),
          sourceUrl: sourceUrl.value.trim(),
          treatmentTypes: checkedTypes(),
          surgeryDescription: checkedTypes().includes("Surgery") ? surgeryDescription.value.trim() : "",
          ageGroups: [...ageGroups.querySelectorAll("input:checked")].map(box => box.value),
          diseaseStages: diseaseStages.value.trim(),
          // An edit keeps the id and date, so it does not become New again.
          ...(existing ? { id, addedAt: existing.addedAt } : { addedAt: new Date().toISOString() })
        };
        if (!treatment.name) return say("Enter the treatment name.", "error");
        if (!treatment.cancerTypeIds.length) return say("Select at least one cancer type.", "error");
        if (!treatment.ageGroups.length) return say("Select at least one age group.", "error");
        if (!treatment.diseaseStages) return say("Enter the disease stages it supports.", "error");
        if (!treatment.treatmentTypes.length) return say("Select at least one treatment type.", "error");
        if (treatment.treatmentTypes.includes("Surgery") && !treatment.surgeryDescription) {
          return say("Describe the surgery in a few words.", "error");
        }
        if (treatment.sourceUrl && !logic.isWebUrl(treatment.sourceUrl)) {
          return say("The source link must start with http:// or https://", "error");
        }
        await storage.saveTreatment(treatment);
        if (existing) { location.hash = "#/admin"; return; }
        form.reset();
        showSurgeryField();
        say(`Added ${treatment.name}.`, "success");
      }
    },
      el("h1", null, title),
      el("label", null, "Name", name),
      App.cancerCheckboxes(),
      el("label", null, "Development status", stage),
      ageGroups,
      el("label", null, "Disease stages supported", diseaseStages),
      el("label", null, "Description", description),
      el("label", null, "Efficacy", efficacy),
      el("label", null, "Source link (optional)", sourceUrl),
      typeField,
      surgeryField,
      el("button", { type: "submit" }, existing ? "Save" : title),
      message);

    if (existing) {
      name.value = existing.name;
      stage.value = existing.stage;
      description.value = existing.description;
      efficacy.value = existing.efficacy || "";
      sourceUrl.value = existing.sourceUrl || "";
      typeBoxes.forEach(box => { box.checked = (existing.treatmentTypes || []).includes(box.value); });
      surgeryDescription.value = existing.surgeryDescription || "";
      showSurgeryField();
      diseaseStages.value = existing.diseaseStages || "";
      ageGroups.querySelectorAll("input").forEach(box => { box.checked = (existing.ageGroups || []).includes(box.value); });
      App.checkCancerIds(form, existing.cancerTypeIds);
    }
    return [backLink(), form];
  };
})();
