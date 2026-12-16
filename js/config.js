// "memory": lists come from the data files and changes are not kept.
// "browser": the same starting lists, with changes saved in localStorage.
window.App = { config: { storage: "memory", showNewBadge: false }, storageAdapters: {}, views: {} };
