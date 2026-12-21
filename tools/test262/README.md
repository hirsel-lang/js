# Test262 strict cell runner

The scheduled job uses tc39/test262 at 3bdf15a6e251c469fea90cc613486b84272785a7
(BSD-3-Clause, see TEST262-LICENSE). Follow the test262 job in
.github/workflows/laws.yml on a Kiln host with sibling checkouts. The host
inventories every tracked path under test/. After checkout the consumer builds
offline against the packed JS library. Each TSV line records the outcome and
the original Test262 path. An incomplete inventory or fewer than 7,396 successful executions returns exit 2.
Above that floor, any failure or resource limit still returns exit 1.

Each eligible file runs once in the strict cell profile. Parse and early
negatives compile without executing. Runtime negatives require the named
error. Other cases must reach the completion sentinel after the assertions.
The runner reads upstream assert.js and requested includes. It expresses the
sta.js error helper as a class because prototype mutation is unavailable.
This profile does not test a second, non-strict execution of dual-mode cases.
The 8,192-byte cell source cap includes the harness.

## Kiln Direct run

Of 54,426 paths, 33,928 were attempted. 7,396 completed successfully,
2,527 were refused at parse or early validation and 9 at runtime as expected.
23,922 failed and 74 hit execution limits. There were 1,947 wrong parse
outcomes, 7 missing errors and 21,968 unexpected errors (10,143 TypeError,
6,777 ReferenceError, 3,998 Error, 1,045 SyntaxError and 5 RangeError).
These include unsupported language features and harness failures. The full
suite remains red.

The 20,498 skips were 314 module fixtures, 181 block-style flags, 836 modules,
5,531 asynchronous cases, 2,324 sloppy-only scripts, 30 raw scripts, 394 host
hooks and 10,888 cases over the source cap. The paths in the output matched
the input inventory in order, including the module fixtures.
