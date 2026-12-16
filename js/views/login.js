// POC only: the patient is picked from a list, with no authentication.
App.views.login = async function () {
  const { el, storage, logic } = App;
  await storage.clearSession();

  const patients = (await storage.listPatients()).sort((a, b) => a.fullName.localeCompare(b.fullName));
  const select = el("select", { required: true },
    el("option", { value: "" }, "Choose a patient"),
    patients.map(p => el("option", { value: p.id }, `${p.fullName} (${logic.formatDob(p.dob)})`)));

  const form = el("form", {
    class: "card",
    onsubmit: async event => {
      event.preventDefault();
      if (!select.value) return;
      await storage.setSession(select.value);
      location.hash = "#/patient";
    }
  },
    el("h1", null, "Patient login"),
    el("label", null, "Patient", select),
    el("button", { type: "submit", disabled: !patients.length }, "Show my treatments"),
    !patients.length && el("p", { class: "muted" }, "No patients yet. Add your details below."));

  const register = el("p", null, "New patient? ", el("a", { href: "#/register" }, "Add your details"));

  return [form, register];
};
