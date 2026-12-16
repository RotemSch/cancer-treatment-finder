// Small DOM helpers. Text is always inserted as text nodes, never as HTML.
App.el = function (tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (value !== false && value != null) node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...children.flat().filter(c => c != null && c !== false));
  return node;
};

App.cancerNames = ids =>
  App.seed.cancerTypes.filter(c => ids.includes(c.id)).map(c => c.name).join(", ");

App.cancerCheckboxes = function () {
  const el = App.el;
  return el("fieldset", null,
    el("legend", null, "Cancer types"),
    App.seed.cancerTypes.map(c =>
      el("label", null, el("input", { type: "checkbox", name: "cancer", value: c.id }), " " + c.name)));
};

App.checkCancerIds = (form, ids) =>
  form.querySelectorAll("input[name=cancer]").forEach(box => { box.checked = ids.includes(box.value); });

App.checkedCancerIds = form =>
  [...form.querySelectorAll("input[name=cancer]:checked")].map(box => box.value);
