(function () {
  App.storage = App.storageAdapters[App.config.storage];

  const routes = {
    "#/": "login",
    "#/patient": "patient",
    "#/register": "register",
    "#/profile": "profile",
    "#/admin": "admin",
    "#/admin/patient": "patientForm",
    "#/admin/treatment": "treatmentForm"
  };
  let latest = 0;

  App.render = async function () {
    const run = ++latest;
    const view = document.getElementById("view");
    try {
      // An edit page adds the record id: #/admin/patient/<id>
      const [, path, id] = location.hash.match(/^(#\/admin\/(?:patient|treatment))\/([\w-]+)$/) || [null, location.hash];
      const nodes = await App.views[routes[path] || "login"](id);
      if (run === latest) view.replaceChildren(...nodes.filter(Boolean)); // optional parts may be null
    } catch (error) {
      console.error(error);
      view.textContent = "Something went wrong: " + error.message;
    }
  };

  window.addEventListener("hashchange", App.render);
  App.render();
})();
