import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../Panel.qml", import.meta.url), "utf8");
const helper = source.match(/function safeLabel\(value\) \{[\s\S]*?\n  \}/)[0];
const safe = vm.runInNewContext(`(${helper})`);
const sample = '<img src="https://example.invalid/x">\n<a href="test">test</a>';
assert.doesNotMatch(safe(sample), /[<>\n]/);
assert.equal(safe("Deep / Эфир"), "Deep / Эфир");
assert.equal(safe("x".repeat(300)).length, 256);
assert.match(source, /tooltipText: radioState.playing\s+\? root.safeLabel\(/);
assert.match(source, /ToolTip.text: root.safeLabel\(hint\)/);
assert.match(source, /"notify-send".*root.safeLabel\(radioState.stationName\)/);
assert.match(source, /component Readout: Text \{\s+textFormat: Text.PlainText/);
for (const locale of ["ru","en"]) {
  const catalog = JSON.parse(readFileSync(new URL(`../i18n/${locale}.json`, import.meta.url)));
  for (const [,key] of source.matchAll(/strings\.t\("([^"]+)"\)/g)) assert.ok(catalog[key], key);
}
