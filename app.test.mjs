import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const js = html.split("<script>")[1].split("</script>")[0];

// Each test gets a new storage partition and minimal document.
function check(name, scenario) {
  test(name, () => {
    const nodes = new Map();
    const storage = new Map();
    const document = {
      querySelector(key) {
        if (!nodes.has(key)) nodes.set(key, { querySelector: () => null });
        return nodes.get(key);
      },
      querySelectorAll: () => [],
    };
    runInNewContext(js + "\n" + scenario, {
      assert,
      document,
      window: { scrollTo() {} },
      confirm: () => true,
      localStorage: { getItem: (k) => storage.get(k), setItem: (k, v) => storage.set(k, v) },
    });
  });
}

check(
  "All cases have reachable best offers",
  `
  cases.forEach((d,j)=>{start(j);
  reply(0);
  assert.ok(price<=ceiling);
  extra=true;
  send();
  assert.equal(last.net,[50200,15800,24500][j]);
  review();
  assert.match(root.innerHTML,/Compare outcomes/)})
`,
);

check(
  "Early acceptance records the opening price",
  `
  start(0);
  reply(2);
  assert.equal(last.net,48000)
`,
);

check(
  "Two declines preserve the fallback",
  `
  start(2);
  reply(0);
  price=30000;
  send();
  assert.equal(turn,2);
  send();
  assert.equal(last.net,22500)
`,
);

check(
  "Conceding limits the next offer",
  `
  start(1);
  reply(1);
  assert.equal(ceiling,16000);
  extra=true;
  send();
  assert.equal(last.net,14800)
`,
);

check(
  "Walking away preserves a previous best",
  `
  start(0);
  reply(0);
  extra=true;
  send();
  start(0);
  reply(3);
  assert.equal(results[0],50200)
`,
);

check(
  "Challenge mode withholds the suggested amount",
  `
  coaching=false
  start(0)
  reply(0)
  assert.equal(price,60000)
  price=52000
  extra=true
  send()
  assert.equal(last.net,50200)
`,
);
check("Each reply advertises its displayed shortcut, including shuffled challenges", `
  coaching=false
  start(0)
  for(let k=1;k<=4;k++) assert.ok(root.innerHTML.includes('aria-keyshortcuts="'+k+'"'))
`)

check("The guided offer chart accounts for extras without revealing answers in Challenge",`
  coaching=true;start(0);reply(0);price=52000;extra=true
  assert.match(offerScale(),/50,200/)
  assert.match(offerScale(),/50,000/)
  coaching=false
  assert.equal(offerScale(),"")
`)

check("Guided price marker accounts for the cost and for a lower second-offer ceiling", `
  coaching=true;start(0);reply(0)
  assert.match(fallbackMark(),/50,000/)
  extra=true
  assert.match(fallbackMark(),/51,800/)
  ceiling=51000
  assert.match(fallbackMark(),/above your ceiling/)
  coaching=false
  assert.equal(fallbackMark(),"")
`)

check("A repeat buyer remembers the last outcome without counting the review twice", `
 start(0);reply(2);assert.equal(memory[0].count,1);
 finish(last.value,last.cost,last.msg);assert.equal(memory[0].count,1);
 start(0);assert.match(root.innerHTML,/Last time/);
 respondAgain();assert.equal(extra,true);assert.equal(price,51800);assert.equal(turn,1);assert.equal(reason,c.why);
 price=c.limit+c.trade;extra=true;send();
 assert.equal(memory[0].count,2);assert.equal(memory[0].net,50200);
 start(1);assert.doesNotMatch(root.innerHTML,/Last time/);
`);
