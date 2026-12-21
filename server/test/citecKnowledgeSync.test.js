const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createGroups, stripHtml } = require("../scripts/syncCitecKnowledge");

test("public HTML is reduced to readable text without script content", () => {
  const text = stripHtml(
    "<h2>Fees</h2><p>Registration &amp; tuition</p><script>privateData()</script>",
  );

  assert.match(text, /Fees/);
  assert.match(text, /Registration & tuition/);
  assert.doesNotMatch(text, /privateData/);
});

test("knowledge batches retain the matching public page URL", () => {
  const groups = createGroups([
    {
      key: "history",
      category: "website",
      title: "History",
      url: "https://citechitm.com/#/about/history",
      body: "CITEC history notes",
    },
    {
      key: "admissions",
      category: "website",
      title: "Admissions",
      url: "https://citechitm.com/#/admissions",
      body: "Admission information",
    },
  ]);

  assert.equal(groups.length, 2);
  assert.ok(groups.some((group) => group.sourceUrl.endsWith("#/about/history")));
  assert.ok(groups.some((group) => group.sourceUrl.endsWith("#/admissions")));
});
