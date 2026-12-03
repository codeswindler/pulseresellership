import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { services } from "../services.mjs";
import { escapeHtml, leadDetail, loginPage, servicePage } from "../views.mjs";

test("the catalogue links to all eight unique, indexable service pages", async () => {
  const home = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  assert.equal(services.length, 8);
  assert.equal(new Set(services.map(service => service.title)).size, 8);
  assert.equal(new Set(services.map(service => service.description)).size, 8);
  for (const service of services) {
    const path = "/services/" + service.slug;
    assert(home.includes('href="' + path + '"'));
    const markup = servicePage(service, "https://example.com");
    assert(markup.includes('rel="canonical" href="https://example.com' + path + '"'));
    assert(markup.includes("<title>" + escapeHtml(service.title) + " | Pulse Cloud</title>"));
    assert(markup.includes('content="' + escapeHtml(service.description) + '"'));
    assert(markup.includes(encodeURIComponent(service.interest)));
    assert.match(markup, /href="\/assets\/favicon\.png" sizes="96x96"/);
    assert.doesNotMatch(markup, /noindex/);
  }
});

test("private screens prohibit indexing and escape lead content", () => {
  assert.match(loginPage(), /noindex, nofollow/);
  const untrusted = '<script>alert("lead")</script>';
  const markup = leadDetail({
    id: 1, full_name: untrusted, company: untrusted, email: "", phone: "", interest: "Bulk SMS",
    source: "Website", status: "New", message: untrusted, notes: untrusted,
    created_at_epoch: Date.parse("2026-12-03T12:00:00Z") / 1000,
  }, false);
  assert.doesNotMatch(markup, /<script>/);
  assert(markup.includes(escapeHtml(untrusted)));
  assert.match(markup, /noindex, nofollow/);
  assert.match(markup, /15:00/);
});
