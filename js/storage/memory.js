// Storage adapter that keeps nothing: the lists are loaded from the data files each time
// the page opens, and changes made in Admin last until it is reloaded.
(function () {
  const SESSION_KEY = "treatmentFinder.session";
  let data = null;
  const load = () => data || (data = App.initialData());
  const copy = value => JSON.parse(JSON.stringify(value));
  let added = 0;

  function save(kind, record) {
    const saved = copy(record.id ? record : { ...record, id: `new-${Date.now().toString(36)}-${++added}` });
    const list = load()[kind];
    const index = list.findIndex(r => r.id === saved.id);
    if (index === -1) list.push(saved);
    else list[index] = saved;
    return copy(saved);
  }
  function remove(kind, id) {
    load()[kind] = load()[kind].filter(r => r.id !== id);
  }

  App.storageAdapters.memory = {
    async listPatients() { return copy(load().patients); },
    async getPatient(id) { return copy(load().patients.find(p => p.id === id) || null); },
    async savePatient(patient) { return save("patients", patient); },
    async deletePatient(id) { remove("patients", id); },
    async listTreatments() { return copy(load().treatments); },
    async saveTreatment(treatment) { return save("treatments", treatment); },
    async deleteTreatment(id) { remove("treatments", id); },
    // Only the chosen patient is remembered, so a refresh stays on their page.
    async getSession() { return sessionStorage.getItem(SESSION_KEY); },
    async setSession(patientId) { sessionStorage.setItem(SESSION_KEY, patientId); },
    async clearSession() { sessionStorage.removeItem(SESSION_KEY); },
    async reset() {
      data = null;
      sessionStorage.removeItem(SESSION_KEY);
    }
  };
})();
