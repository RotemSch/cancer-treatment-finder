const test = require("node:test");
const assert = require("node:assert");
const logic = require("../js/logic.js");

const patient = { fullName: "Dana  Test", dob: "1970-01-02", cancerTypeIds: ["type-a"], seenTreatmentIds: [] };
const treatment = (id, types, addedAt = "2026-01-01") => ({ id, cancerTypeIds: types, addedAt });

test("login ignores case and extra spaces, but not the date of birth", () => {
  assert.ok(logic.findPatient([patient], "  dana test ", "1970-01-02"));
  assert.strictEqual(logic.findPatient([patient], "Dana Test", "1970-01-03"), null);
});

test("only treatments sharing a cancer type are relevant", () => {
  const list = [treatment("1", ["type-a", "type-b"]), treatment("2", ["type-c"])];
  assert.deepStrictEqual(logic.relevantTreatments(patient, list).map(t => t.id), ["1"]);
});

test("after logout only later treatments are new, and they come first", () => {
  const seen = logic.markSeen(patient, ["1"]);
  const list = [treatment("1", ["type-a"]), treatment("2", ["type-a"], "2026-02-01")];
  assert.deepStrictEqual(
    logic.treatmentsForPatient(seen, list).map(t => [t.id, t.isNew]),
    [["2", true], ["1", false]]);
});

test("date of birth converts between mm/dd/yyyy and storage form", () => {
  assert.strictEqual(logic.parseDob("3/4/1951"), "1951-03-04");
  assert.strictEqual(logic.formatDob("1951-03-04"), "03/04/1951");
  assert.strictEqual(logic.parseDob("02/30/1980"), null);
  assert.strictEqual(logic.parseDob("1980-02-01"), null);
});

test("only web links are accepted", () => {
  assert.ok(logic.isWebUrl("https://example.org/x"));
  assert.ok(!logic.isWebUrl("javascript:alert(1)"));
});

test("a surgery is left out only when every affected eye already had it", () => {
  const surgery = { name: "Enucleation (eye removal)", treatmentTypes: ["Surgery"] };
  const patient = affectedEyes => ({ affectedEyes, previousSurgeries: [{ name: "Enucleation", eye: "left" }] });
  assert.ok(logic.isRepeatSurgery(patient(["left"]), surgery));
  assert.ok(!logic.isRepeatSurgery(patient(["right"]), surgery));
  assert.ok(!logic.isRepeatSurgery(patient(["left", "right"]), surgery));
  assert.ok(!logic.isRepeatSurgery(patient([]), surgery));
  assert.ok(!logic.isRepeatSurgery(patient(["left"]), { ...surgery, treatmentTypes: ["Radiation"] }));
});
