# Test262 strict cell runner

The scheduled job uses tc39/test262 3bdf15a6e251c469fea90cc613486b84272785a7
(BSD-3-Clause, see TEST262-LICENSE). Follow the test262 job in
.github/workflows/laws.yml on a Kiln host with sibling checkouts. After checkout
the consumer builds offline against the packed JS library. The host inventories
every tracked test path. Each TSV line records the outcome and original ID.
The [scope](../../SCOPE.md) defines the refusal codes in scope.tsv and the
per-ID partition. An inventory or partition mismatch fails the run.

Each eligible file runs once in the strict cell profile. Parse and early
negatives compile without executing. Runtime negatives require the named
error. Other cases must reach the completion sentinel after the assertions.
For async tests the runner awaits a promise completed by $DONE. The runner
loads the full upstream sta.js, assert.js and requested includes. It compiles
each ordered include list and async mode once, checks that setup succeeds,
and uses a fresh VM and private copy of that compiled prelude for every ID.
A refused setup is a visible harness failure, including when a helper needs
excluded reflection. No missing API is simulated. The 8,192-byte cell source
cap covers the case and completion sentinel. The test-only harness compiler
admits up to 128 KiB of harness source, 16 MiB of compiler storage and
20 million compile steps. The VM's existing execution and retained program
limits still apply. Code Mode and the compute export have no prelude input.

## First scoped Kiln run

All 54,426 IDs matched. 28,283 received an explicit outside reason. Of the
26,143 in scope, 8,201 completed, 2,108 had the expected syntax error and
7 had the expected runtime error. There were 14,902 semantic failures,
859 source-limit cases and 66 execution-limit cases. The floor is 24,947
successful in-scope cases. Falling below it exits 2. Other failures and
resource limits still exit 1. The TSV artifact preserves each result.

Preserving native error constructor identity turned 1,705 failures into passes
with no pass regressions. The run had 13,197 semantic failures, 859 source
limits and 66 execution limits.

Inferring the names of anonymous initializers raised the floor from 12,021 to 12,823.
The full run had 12,395 semantic failures, 859 source limits and 66 execution limits.

Initializing generator parameters before suspension raised the floor from 12,823 to 13,459.
The full run had 11,759 semantic failures, 859 source limits and 66 execution limits.

Iterator-based binding, for-await value handling and lexical write checks raised the floor from 13,459 to 14,989.
The full run had 10,229 semantic failures, 859 source limits and 66 execution limits.

Lexical private names, class early errors and strict parameter validation raised the floor from 14,989 to 15,847.
The full run had 9,371 semantic failures, 859 source limits and 66 execution limits.

Generic array iteration, search and own-key checks raised the floor from 15,847 to 16,576.
The full run had 8,642 semantic failures, 859 source limits and 66 execution limits.

String prototype methods and receiver coercion raised the floor from 16,576 to 16,752.
The full run had 8,466 semantic failures, 859 source limits and 66 execution limits.

ECMAScript whitespace, line breaks and string trimming raised the floor from 16,752 to 16,837.
The full run had 8,381 semantic failures, 859 source limits and 66 execution limits.

Generator delegation and async request settlement across suspension raised the floor from 16,837 to 17,572.
The full run had 7,646 semantic failures, 859 source limits and 66 execution limits.

Unicode identifiers, strict shorthand checks and guest iterator handling in loops raised the floor from 17,572 to 18,055.
The full run had 7,163 semantic failures, 859 source limits and 66 execution limits.

Block-scoped functions, strict early errors, named methods and super property reads raised the floor from 18,055 to 18,537.
The full run had 6,681 semantic failures, 859 source limits and 66 execution limits.

Object construction and descriptor conversion for Object.create raised the floor from 18,537 to 18,697.
The full run had 6,521 semantic failures, 859 source limits and 66 execution limits.

Primitive wrappers, intrinsic object tags, function arity and loose equality raised the floor from 18,697 to 19,234.
The full run had 5,984 semantic failures, 859 source limits and 66 execution limits.

ECMAScript regular expression validation and strict numeric literal scanning raised the floor from 19,234 to 19,671.
The full run had 5,547 semantic failures, 859 source limits and 66 execution limits.

Array properties, custom iteration, sparse slots and RegExp match metadata raised the floor from 19,671 to 19,976.
The full run had 5,242 semantic failures, 859 source limits and 66 execution limits.

Class field initialization, private receivers and strict binding checks raised the floor from 19,976 to 20,315.
The full run had 4,903 semantic failures, 859 source limits and 66 execution limits.

Array-like apply arguments, callable checks and bound function metadata raised the floor from 20,315 to 20,396.
The full run had 4,822 semantic failures, 859 source limits and 66 execution limits.

Assignment reference evaluation, ordinary function prototypes and immutable private methods raised the floor from 20,396 to 20,519.
The full run had 4,699 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

The descriptor count is a subset of semantic failures. It counts distinct
failing test files containing a direct `Object.defineProperty(` or
`Object.defineProperties(` call. It does not change the partition or floor.

String split limits, capture insertion and empty regular expression matches raised the floor from 20,519 to 20,547.
The full run had 4,671 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Promise combinator receivers, iterator closing and rejection propagation raised the floor from 20,547 to 20,671.
The full run had 4,547 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Primitive array receivers, decimal conversion and strict global writes raised the floor from 20,671 to 20,740.
The full run had 4,478 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Generic array editing and slicing on sparse receivers raised the floor from 20,740 to 20,789.
The full run had 4,429 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Shared Map, Set, RegExp, Date and Promise prototypes with receiver checks raised the floor from 20,789 to 20,865.
The full run had 4,353 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Callable metadata, promise capabilities, primitive wrappers and index conversion raised the floor from 20,865 to 21,122.
The full run had 4,096 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Default and destructured parameter binding order raised the floor from 21,122 to 21,154.
The full run had 4,064 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Live array and collection cursors and Unicode code-point iteration raised the floor from 21,154 to 21,169.
The full run had 4,049 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Derived constructor receivers, private instance installation and abrupt completion through finally raised the floor from 21,169 to 21,276.
The full run had 3,942 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Fresh private keys per class evaluation, computed super reads and iterator closing across generator returns raised the floor from 21,276 to 21,334.
The full run had 3,884 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Array methods and indexed reads inherited through ordinary prototypes raised the floor from 21,334 to 21,392.
The full run had 3,826 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Iterator-based array and argument spread raised the floor from 21,392 to 21,416.
The full run had 3,802 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Live keys, values and entries iterators for arrays, maps and sets raised the floor from 21,416 to 21,435.
The full run had 3,783 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Named properties on native objects and derived builtin prototypes raised the floor from 21,435 to 21,471.
The full run had 3,747 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

UTC date construction, ISO conversion at the time limits and generic Date conversion hooks raised the floor from 21,471 to 21,515.
The full run had 3,703 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

JSON replacer callbacks, ordered property lists and boxed primitives raised the floor from 21,515 to 21,537.
The full run had 3,681 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Destructuring target evaluation order and iterator closing across suspended initializers raised the floor from 21,537 to 21,574.
The full run had 3,644 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Freeze state for arrays, functions and native objects, including strict array writes raised the floor from 21,574 to 21,592.
The full run had 3,626 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 66 execution limits.

Tagged templates and strict tail calls raised the floor from 21,592 to 21,652.
The full run had 3,594 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.

Thenable jobs, per-element Promise capabilities and queued async generator requests raised the floor from 21,652 to 21,736.
The full run had 3,510 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.

Set operations with set-like arguments, observable getters and live iterators raised the floor from 21,736 to 21,761.
The full run had 3,485 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.

Promise resolution through guest then getters raised the floor from 21,761 to 21,773.
The full run had 3,473 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.

Array copying methods on array-like receivers raised the floor from 21,773 to 21,796.
The full run had 3,450 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.

Sparse splice moves, deletions and length writes on array-like receivers raised the floor from 21,796 to 21,811.
The full run had 3,435 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.

Named capture groups, backreferences and replacement arguments raised the floor from 21,811 to 21,823.
The full run had 3,423 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.

Private membership checks and function names in assignment expressions raised the floor from 21,823 to 21,842.
The full run had 3,404 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.

Delete on nullish receivers, optional properties and super references raised the floor from 21,842 to 21,851.
The full run had 3,395 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.
Ten cases now pass. One earlier false pass, language/expressions/delete/S11.4.1_A2.2_T3.js,
now fails visibly (D-NW-JS-DELETE). It expects a script global for `this`.
The strict cell receives undefined, so deleting `this.x` throws TypeError.
The partition is unchanged.

Array-like join, fill and reverse raised the floor from 21,851 to 21,866.
The full run had 3,380 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.

Exact mixed BigInt comparisons, string parsing and numeric updates raised the floor from 21,866 to 21,896.
The full run had 3,350 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.

Generic concat and rejecting commas following assignment rest targets raised the floor from 21,896 to 21,907.
The full run had 3,339 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.

Object rest and spread copying getters and UTF-16 string indices raised the floor from 21,907 to 21,913.
The full run had 3,333 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.

Object.assign target coercion and accessor order, scoped await and declaration terminators raised the floor from 21,913 to 21,927.
The full run had 3,319 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.

Array.from guest iteration, mapping and closing on mapper exceptions raised the floor from 21,927 to 21,937.
The full run had 3,309 semantic failures (1,423 depend on descriptor APIs), 859 source limits and 38 execution limits.

Array.from and Array.of custom result constructors raised the floor from 21,937 to 21,946.
The full run had 3,300 semantic failures (1,421 depend on descriptor APIs), 859 source limits and 38 execution limits.
Seven additional cases exercise the constructor behavior directly. Two
additional harness passes, Array/from/source-object-length-set-elem-prop-err.js
and Array/of/return-abrupt-from-data-property.js, catch TypeError inside
the constructor because preventExtensions and defineProperty are absent.
They do not establish that defining a non-configurable element works.

Callable name and length deletion with inherited fallback raised the floor from 21,946 to 21,968.
The full run had 3,278 semantic failures (1,421 depend on descriptor APIs), 859 source limits and 38 execution limits.

Sparse array-like sort and flat with captured length and unbounded depth argument raised the floor from 21,968 to 21,976.
The full run had 3,270 semantic failures (1,421 depend on descriptor APIs), 859 source limits and 38 execution limits.

Object enumeration, error string conversion and iterator closing for entry builders raised the floor from 21,976 to 22,020.
The full run had 3,226 semantic failures (1,421 depend on descriptor APIs), 859 source limits and 38 execution limits.

Computed key conversion before value evaluation and class field separators before generators raised the floor from 22,020 to 22,023.
The full run had 3,223 semantic failures (1,421 depend on descriptor APIs), 859 source limits and 38 execution limits.

Rejecting primitive constructor overrides in array-producing methods raised the floor from 22,023 to 22,029.
The full run had 3,217 semantic failures (1,421 depend on descriptor APIs), 859 source limits and 38 execution limits.

Adopting promises through the observable then method and validating the promise constructor raised the floor from 22,029 to 22,036.
The full run had 3,210 semantic failures (1,421 depend on descriptor APIs), 859 source limits and 38 execution limits.

Adopting cleanup results in Promise.finally, checking promise identity, handling omitted regexes and expanding string substitutions raised the floor from 22,036 to 22,055.
The full run had 3,191 semantic failures (1,421 depend on descriptor APIs), 859 source limits and 38 execution limits.

Respecting null prototype chains and converting split limits before separators raised the floor from 22,055 to 22,065.
The full run had 3,181 semantic failures (1,421 depend on descriptor APIs), 859 source limits and 38 execution limits.

Rejecting unescaped control characters and Symbol inputs in JSON.parse raised the floor from 22,065 to 22,072.
The full run had 3,174 semantic failures (1,421 depend on descriptor APIs), 859 source limits and 38 execution limits.

## Property descriptors

Admitting Object.defineProperty, Object.defineProperties, Object.getOwnPropertyDescriptor
and cases using propertyHelper.js brought 4,594 more IDs into scope. The next
applicable rule moved 111 other IDs to calendar and 65 to extensions. Of the
54,426 IDs, 30,737 are now in scope and 23,689 have an outside reason.

Before implementation, 89 of the 4,594 passed. Descriptor conversion,
redefinition and array length handling raised that to 1,164 and cleared
1,234 of the earlier 1,421 failures referencing defineProperty or
defineProperties. The floor rose from 22,072 to 24,485 with no lost passes.
The run had 2,149 semantic failures, 4,059 source limits and 44 execution
limits. See the [ordinary property benchmark](../property_access/README.md).

Compiling the full harness separately raised the floor to 24,649 with no
lost passes. Of the 4,594 newly admitted cases, 1,208 passed, 3,380
failed and six reached execution limits. Across the complete partition
there were 5,514 semantic or setup failures, 118 source limits and 456
execution limits. The earlier 1,421 descriptor failures retained 1,234 passes.

Array searches, sorting and edits now observe indexed getters, setters
and protected lengths. All 74 additional passes came from the original
descriptor failures, bringing that group to 1,308 of 1,421. The floor rose
to 24,723 without pass regressions. There were 5,440 semantic or setup
failures, 118 source limits and 456 execution limits.

Reading the target function's observable length and name during bind and
honoring bound function and Promise constructor descriptors raised the
floor to 24,762. The original descriptor group reached 1,336 passes and
the newly admitted group reached 1,219. The full run had 5,401 semantic
or setup failures, 118 source limits and 456 execution limits.

Reading the array constructor through its getter and looking up inherited
indexed properties raised the floor to 24,770. Eight more of the original
descriptor failures passed. The complete run had 5,393 semantic or setup
failures, 118 source limits and 456 execution limits.

Creating own properties without invoking inherited setters and observing
accessors during JSON revival raised the floor to 24,791. The original
descriptor group reached 1,352 passes. The full run had 5,372 semantic
or setup failures, 118 source limits and 456 execution limits.

Observing getters for Promise constructors, instanceof prototypes and
array iteration raised the floor to 24,796. The original descriptor group
reached 1,357 passes. The full run had 5,367 semantic or setup failures,
118 source limits and 456 execution limits.

Coercing RegExp lastIndex during execution, respecting read-only resets
and retaining function name and length descriptors raised the floor to
24,809. The original descriptor group reached 1,363 passes. The full run
had 5,354 semantic or setup failures, 118 source limits and 456 execution
limits. No prior pass was lost.

Forwarding non-final iterator results directly through synchronous yield*
raised the floor to 24,813. Of the original descriptor group, 1,366 now
pass. The full run had 5,350 semantic or setup failures, 118 source limits
and 456 execution limits.

Installing Array.prototype.values as the arguments object's own iterator
cleared 72 async generator delegation cases. The floor rose to 24,885
with no lost passes. The full run had 5,278 semantic or setup failures,
118 source limits and 456 execution limits.

Running both observable conversions of an array length descriptor raised
the floor to 24,897. Twelve more newly admitted cases passed, bringing
that group to 1,240. The full run had 5,266 semantic or setup failures,
118 source limits and 456 execution limits.

Closing the Array.from iterator on property creation failure raised the
floor to 24,898 and the original descriptor group to 1,367 passes. The
full run had 5,265 semantic or setup failures, 118 source limits and
456 execution limits.

Defining the class prototype, constructor and accessors with their
specified attributes raised the floor to 24,903 without pass regressions.
The full run had 5,260 semantic or setup failures, 118 source limits and
456 execution limits.

Exposing RegExp source and flag accessors on the prototype, reading the
flags in specification order and respecting inherited read-only properties
raised the floor to 24,947. The newly admitted group reached 1,247 passes.
The full run had 5,216 semantic or setup failures, 118 source limits and
456 execution limits, with no lost passes.
