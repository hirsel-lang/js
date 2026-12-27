# Ordinary property access

The program times one complete evaluation of a cell that performs 100,000
writes and 200,000 reads at three stable sites. It checks the sum 5,000,150,000
and prints elapsed nanoseconds. The interpreter guards cached slots by the
object's shape. Redefining a property's kind or attributes replaces that shape,
so hits need no getter, setter or writability lookup.

Build the program from a checkout of each revision:

```sh
hirsel build tools/property_access --frozen --package-store vendor --release -o access
```

Run both programs on the same core, alternating the order to check variance.

On an Intel Core i9-13900, CPU 10, seven alternating pairs gave these medians.
A is a97381d. B adds the loop in `plain.hirsel`, which runs instructions that need
only registers and existing slots without returning to the driver.

| Revision | Range ms | Median ms |
| --- | --- | --- |
| A | 70.1 to 77.0 | 73.9 |
| B | 22.7 to 26.8 | 23.2 |

This includes compilation, VM setup and loop overhead. It does not isolate a
single load or store.
