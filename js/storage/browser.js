// Storage adapter backed by localStorage. Every method is async so that other
// adapters (local folder, online database) can replace it without page changes.
(function () {
  const DATA_KEY = "treatmentFinder.data";
  const SESSION_KEY = "treatmentFinder.session";
  // Until something is saved, the lists come from the data files.
  const read = () => JSON.parse(localStorage.getItem(DATA_KEY)) || App.initialData();
  const write = data => localStorage.setItem(DATA_KEY, JSON.stringify(data));
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  function save(kind, record) {
    const data = read();
    const saved = record.id ? record : { ...record, id: newId() };
    const index = data[kind].findIndex(r => r.id === saved.id);
    if (index === -1) data[kind].push(saved);
    else data[kind][index] = saved;
    write(data);
    return saved;
  }
  function remove(kind, id) {
    const data = read();
    data[kind] = data[kind].filter(r => r.id !== id);
    write(data);
  }

  App.storageAdapters.browser = {
    async listPatients() { return read().patients; },
    async getPatient(id) { return read().patients.find(p => p.id === id) || null; },
    async savePatient(patient) { return save("patients", patient); },
    async deletePatient(id) { remove("patients", id); },
    async listTreatments() { return read().treatments; },
    async saveTreatment(treatment) { return save("treatments", treatment); },
    async deleteTreatment(id) { remove("treatments", id); },
    async getSession() { return sessionStorage.getItem(SESSION_KEY); },
    async setSession(patientId) { sessionStorage.setItem(SESSION_KEY, patientId); },
    async clearSession() { sessionStorage.removeItem(SESSION_KEY); },
    async reset() {
      localStorage.removeItem(DATA_KEY);
      sessionStorage.removeItem(SESSION_KEY);
    }
  };
})();
