const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

function catalog() {
  const exports = {};
  const result = ts.transpileModule(fs.readFileSync("app/site-data.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  vm.runInNewContext(result.outputText, { exports });
  return exports;
}

test("all four published books appear in order and have distinct local cover assets", () => {
  const { series, bookFourAmazonLink, siteDescription } = catalog();
  assert.deepEqual(Array.from(series, book => book.position), [1, 2, 3, 4]);
  assert.equal(new Set(series.map(book => book.cover)).size, 4);
  series.forEach(book => assert.ok(fs.existsSync("public" + decodeURIComponent(book.cover))));
  assert.equal(series[3].title, "The Wound of Ages");
  assert.equal(bookFourAmazonLink, "https://www.amazon.com/dp/B0HLM26CJX");
  assert.equal(series[3].trackEvent, "buy_book_four");
  assert.match(siteDescription, /The Wound of Ages/);
  assert.match(siteDescription, /audiobook/);
});

test("audiobook assets are local and have verified Spotify release link and a sample", () => {
  const { audiobookCover, audiobookSample, audiobookSpotifyLink } = catalog();
  assert.equal(audiobookSpotifyLink, "https://open.spotify.com/show/0xVTobiD5vsjwnwWaPsYnU");
  for (const path of [audiobookCover, audiobookSample]) {
    assert.ok(fs.existsSync("public" + path));
    assert.ok(fs.statSync("public" + path).size > 0);
  }
  const home = fs.readFileSync("app/page.tsx", "utf8");
  assert.match(home, /id="audiobook"/);
  assert.match(home, /Now available on Spotify/);
  assert.match(home, /href=\{audiobookSpotifyLink\}/);
  assert.doesNotMatch(home, /Submitted for review|Coming to Spotify/);
  assert.match(home, /controls preload="none"/);
  assert.match(home, /href="\/#signup">Get Wellspring updates/);
});
