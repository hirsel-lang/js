# JS for Hirsel

`hirsel.ai/js@1` is a JavaScript and TypeScript bytecode VM written in Hirsel.
It depends on `std@1`.

The laws exercise closures, destructuring, classes and accessors, generators,
async/await and Promise combinators, UTF-16 strings, BigInt, and selected
collection, JSON, RegExp, URL, and text encoding operations. The TypeScript
examples use annotations, interfaces, generics and explicit type arguments,
enums with tsc's numeric reverse mapping, abstract classes, and assertion
syntax; types and abstract members are erased as tsc emits them. Scripts can
return a value explicitly or complete with their last expression statement's
value; trailing declarations keep it. Imports, `with`, and decorators produce
syntax errors.

## Code Mode

Compile the source and its exact-name tool bindings with `codemode_compile`.
Start a fresh VM with `codemode_start`, a seed, and an initial logical time.
Call `codemode_poll` until it yields, issues tool requests, waits, or finishes.
Send each reply once with `codemode_deliver` and the logical time of delivery.
Tool functions are own properties of the frozen `tools` object. A cell can
return plain JSON and bounded console output. Console arguments that are not
strings print as plain JSON when they are plain data, and otherwise as a fixed
tag such as `[function]`, `[symbol]`, `[array]` or `[object]`. Large identifiers must be
converted to strings before they cross the result boundary.

`codemode_fingerprint` covers the Code Mode profile version and the compiler,
runtime, and delivery entry revisions. `codemode_usage` reports charged work
and peak charged bytes, along with retained log bytes and issued intents.
The host tracks admission of each intent.

### Native work and poll budgets

The Code Mode continuation driver resumes ordinary property getters and
setters, sort comparators, function replacements, Map and Set `forEach`,
`Array.from` mapping and array-like reads, JSON `toJSON` hooks and revivers,
and `structuredClone` property reads. It also advances the converted bulk
array and collection loops and the clone's graph walk in steps. Sort reserves
both merge buffers before copying; collection `forEach`
reserves its snapshot before populating it. Repeat, join, replacement and JSON
stringification publish their output without an unmetered whole-string scan.

Some native operations run atomically. The work debit includes the step
that admits the operation (with a minimum of one step):

| Operation | Work debit |
| --- | --- |
| Guest `JSON.parse`, after input coercion | Input bytes |
| Match with a fixed compiled `std.regex` pattern | Remaining UTF-8 input bytes + capture slots (including the whole match) + 1 |
| JS backtracking match | `4 × (input bytes + 1) × (pattern AST nodes + 1)`; the matcher stops when that allowance is spent |
| Regex input conversion or one matched string copy | Bytes converted or copied |
| Default sort's UTF-16 string comparison | Combined byte lengths |
| Structured clone copy of a byte array or URL parameter pair | Bytes copied + 1 |

If the debit does not fit the remainder of the poll, the operation waits
for the next poll. If it cannot fit a fresh poll, Code Mode stops with a
`Steps` limit. The metering law checks fresh-poll admission for JSON and a
`std.regex` match, callback resumption, and sort snapshot exhaustion.

Every call into guest code, including generator resumption, Promise
executors and reactions, `groupBy` key functions, entry and spread getters,
and iterables consumed by builtins, runs as a frame on the one driver loop.
No builtin starts a nested run loop. A conversion whose `Symbol.toPrimitive`,
`valueOf` or `toString` can be guest code follows ECMA-262 ToPrimitive on the
driver: a continuation frame keeps the argument index, the pending key or the
accumulator, each hook runs as a frame, and the builtin or instruction then
runs once with the primitives. No step runs twice.

Every unit the driver runs (an instruction, a continuation step, a call a
step issues, a microtask, or a collector unit) charges its linear bound
before it changes any state. A unit whose bound does not fit the rest of the
poll waits for the next poll; a unit whose bound exceeds a fresh poll stops
Code Mode with a `Steps` limit. A poll at quantum `q` therefore runs at most
`q + SLICE_OVERRUN` (64) steps, or returns that limit.

Heap collection is incremental, and its bound does not depend on heap size.
A collection marks and then sweeps in units of 32 steps that run between
instructions. The program keeps running between units; a write barrier marks
every reference it stores while marking is under way, so a collection never
frees a reachable object. The program is held, and only collector units run,
in three cases: for the last marking pass over its registers, frames and
continuations; once it has filled half of the heap that was free when the
collection began; and when a new object or array has no room, where a whole
collection runs before the allocation can fail.

A collection frees unreachable objects, arrays, native functions and
promises, so the bound functions, settle functions and result promises that
`finally`, `then` and the combinators make for each call are reclaimed once
nothing refers to them. A native or promise is traced like any other heap
value: a promise's result and reactions, and a native's bound receiver and
the promise it settles, are marked from it, and pending host calls and queued
microtasks are roots. Natives made at startup are never freed. Closures,
bound functions, strings and object shapes are not collected yet. Every shape
transition is cached, so a property added in the same order to many objects
reuses one shape; before this, a non-enumerable property (as the combinators'
settled results add) made a new shape each time, and 4,000 turns of
`p.finally(f)` plus the four combinators exhausted a 256 KiB cell.

A collector unit does at most 60 points of work and is charged 32 steps:
one point to visit a live object or array, one for each slot, element or
root value read, two for each Map or Set entry, and three for each handle
swept. The constants come from timing whole incremental collections on the
release build against a spin loop: build a heap of one shape, run K
collections unit by unit while counting units and points, and divide the time
between K = 1 and the larger K by the points. A spin-loop step costs 19.7 ns
on the measuring host. The dearest work is array element reads at 0.44 steps
per point; Set entries cost 0.46 steps each, Map entries 0.59. A full unit of
the dearest work therefore costs 26.3 steps against its 32-step charge, a
margin of 22%.

Map and Set keep their entries in insertion order behind an open-addressing
index (`collection.hirsel`), so an insert, lookup or delete costs amortised
constant work. The index doubles, from 8 slots, on the insert that would fill
more than half of it. The old index stays readable, and each later insert
moves two of the entries that predate the growth, so a migration ends within
half as many inserts as it moves and no insert does more than a bounded
amount of rehashing. An operation counts points before it changes anything:
16 for the operation, one for each index slot it reads, one for each entry
migration moves, one per 16 slots of a new index, one per 32 code units of a
string key compared after the hashes match, and one per BigInt limb. It is
charged two steps a point, and a probe stops counting once it passes what
the poll can still admit. The constants come from timing 2,000,000 inserts and
then 2,000,000 lookups in scattered order on numeric keys, against the same
loops on an empty Map and against `Math.abs` calls, on the release build (a
spin-loop step costs 21.4 ns on the measuring host). An operation on an empty
Map costs 11.4 steps more than a `Math.abs` call and is charged 31.4 more; the
dearest work, an
insert into a large Map with its share of migration, costs 35.8 steps against
49.1, a margin of 37%, and a scattered lookup costs 21.5 against 34.3. Before
this index, an insert scanned every entry: 50,000 inserts ran 4.8 s in a
30-million-step poll.

Each builtin method and constructor static is one function object, made when
the VM starts (`intrinsics.hirsel`). Reading one, such as `arr.at` or
`Date.now`, is a single table lookup by the interned key that allocates
nothing, and the same function comes back every time (`[].at === [].at`).
Methods are unbound and take their receiver from the call. A native call is
charged its instruction plus 12 steps for dispatch, argument and receiver
handling (`NATIVE_CALL_STEPS`). The constant comes from timing 2,000,000
iterations of a loop around one call against the same loop at 200,000, on the
release build pinned to one CPU, with each call loop bracketed by spin loops
(a spin-loop step cost a median 22.3 ns, 17.3 to 37.5 ns on the loaded
measuring host). Over 5 runs a native call cost a median 5.4 to 8.8 steps
more than its instruction, including its method lookup; the dearest,
`Date.now()`, is charged 12 against 8.8, a margin of 36%. A closure call costs
what its instructions charge. Before this, every method read allocated a
48-byte function that was never freed, so 100,000 reads exhausted a 4 MiB
cell. Property writes and `in` compare the interned key (`length`,
`prototype`, `lastIndex`, an array index) without copying it into a string.
Re-measured the same way after that change (2,000,000 against 200,000
iterations, 5 runs, a loop step 19.4 ns), a bare read such as `x = Math.abs`
costs 21 to 23 ns per step it is charged, within the loop's own cost, so a read
carries no extra charge.

CI pins Hirsel v0.4.2-pre, which rejects the package's `hcfg` with "unknown
field"; that red is expected until the pin moves and is not worked around.

## Wasm compute export

Build the TypeScript bindings and wasm32 module with
`hirsel sdk ts . --target wasm32 --frozen --output js-sdk`. The binding
exposes `call.js.evaluate(source, cellLimits, invocationLimits)`. It runs
the Code Mode profile with seed and logical time zero and an empty tool list.
It returns a cell outcome with JSON value bytes or a typed error, leveled
console entries, truncation flags, and usage.

Run the SDK smoke law with `node tools/wasm-smoke.mjs js-sdk`.
