# Ordinary property access

The program times one complete evaluation of a cell that performs 100,000
writes and 200,000 reads at three stable sites. It checks the sum 5,000,150,000
and prints elapsed nanoseconds. The interpreter guards cached slots by the
object's shape. Redefining a property's kind or attributes replaces that shape,
so hits need no getter, setter or writability lookup.

For each revision, stage the same consumer as in the Test262 workflow, using
`source/tools/property_access` instead of `source/tools/test262`. Build with
`hirsel build consumer --frozen --release --grant Clock --grant Stdout -o access`.
Run both programs on the same core, alternating the order to check variance.

On one Intel Core i9-13900, CPU 21, Hirsel 8728e122, the three paired
measurements used order AB, BA, AB. A is d6bb559 and B is this change.

| Revision | Elapsed ms | Median ms |
| --- | --- | --- |
| A | 2330.91, 2332.39, 2327.70 | 2330.91 |
| B | 2360.05, 2360.63, 2384.27 | 2360.63 |

Median elapsed time increased 1.28%. This includes compilation, VM setup
and loop overhead. It does not isolate a single load or store.
