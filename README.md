# JS for Hirsel

`hirsel.ai/js@1` is a JavaScript and TypeScript bytecode VM written in Hirsel.
It depends on `std@1`, `hirsel.ai/regex@2` and `hirsel.ai/unicode@1`.
Regex property names use the exact spellings from the [Unicode 18 alias data](https://www.unicode.org/Public/18.0.0/ucd/PropertyValueAliases.txt)
under the [Unicode License](UNICODE-LICENSE). See the [normative Code Mode scope](SCOPE.md)
and the [Test262 corpus](tools/test262/README.md).

The laws exercise closures, destructuring, classes and accessors, generators,
async/await and Promise combinators, UTF-16 strings, BigInt, and selected
collection, JSON, RegExp, URL, and text encoding operations. The TypeScript
examples use annotations, interfaces, generics and explicit type arguments,
enums with tsc's numeric reverse mapping, abstract classes, and assertion
syntax; types and abstract members are erased as tsc emits them. Scripts can
return a value explicitly or complete with their last expression statement's
value; trailing declarations keep it. Imports, `with`, and decorators produce
syntax errors.

A function's text is its definition as the source has it, types included. A
built-in or bound function gives `function name() { [native code] }`.

These are left out on purpose:

- `eval` and the `Function` constructor. A cell runs only the source it was compiled from.
- `Proxy`. Every property operation in the VM would first have to check for a trap.
- Typed arrays other than `Uint8Array`.
- A cell's source is at most 8 KB, and a cell stops at its step limit.
- `this` at the top level is `undefined`, as in a module.

A `RegExp` with its own `exec` method is refused with a `TypeError` by `test` and by the
string operations, which match with the built-in one.

## Code Mode

Compile the source and its exact-name tool bindings with `codemode_compile`.
Start a fresh VM with `codemode_start`, a seed, and the time of the clock you grant.
The library never reads a clock itself. To let a program use the current time, pass it, in
milliseconds since 1970, to `codemode_start`; each `codemode_deliver` moves it on. `evaluate`
grants none, so there `Date.now()` and `new Date()` throw a `TypeError`, while dates made from
a number or text work.
Call `codemode_poll` until it yields, issues tool requests, waits, or finishes.
Send each reply once with `codemode_deliver` and the time of delivery.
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
Upper and lower casing of text over 64 bytes debits 16 steps for each 64 bytes and
can stop between them.

Work over a long value goes in small pieces and can stop after any of them, so
its length never has to fit one poll. `JSON.parse` debits one step for each value,
key, and 64 bytes of a string or number. Comparing two strings in the default
sort, copying a byte array in `structuredClone`, building
a `Uint8Array` from a length or another byte array, and `String.raw` debit one step
for each 64 bytes. So do trimming, padding, splitting on a string, and URI encoding
and decoding once the text is over 64 bytes, and joining, comparing, slicing and
searching strings, `TextEncoder`, `TextDecoder`, `btoa`, `atob`, `slice` of a byte
array, a long string used as a key, and finding an index in text that is not ASCII.
A `Uint8Array` made from an array debits 16 steps for each 64 elements, and reading or
writing `URLSearchParams` of more than 1,024 bytes one for each 4 bytes. `Map`, `Set`,
`WeakMap`, `groupBy` and `Object.fromEntries` read an array one element at a time, and so they do
a string, `Map` or `Set` of more than 1,024. `URLSearchParams` reads a list of pairs or a record
one name or value at a time. A `for`-`in` loop makes the text of
an index when its turn comes.

The product, quotient, remainder and power of long `BigInt`s, their text, and reading one from
text also stop between pieces, so another cell can run in the middle. A `BigInt` is made of
limbs of 32 bits:

| `BigInt` operation | Work debit |
| --- | --- |
| Product and power | Pairs of limbs / 8 |
| Quotient and remainder | Limbs of the quotient times limbs of the divisor / 5 |
| Text in a radix that is a power of two | Digits / 4 |
| Text in another radix | Limbs squared / 8 |
| Reading | Digits / 2, and limbs squared / 16 |

Work of up to 1,024 steps on them runs in one go.

Once `s` holds 2,048 bytes, `s += x` and `s = x + s` add to the text in place: a loop
that adds at either end pays for what it adds, not for `s` each time. Adding copies `s`
where another string already continues the same text at that end, and where the right
part starts with the second half of a surrogate pair, which can join a half that ends the
left part. Using a string that was added to in front as a key first debits one step for
each 64 bytes.

Some native operations run atomically. The work debit includes the step
that admits the operation (with a minimum of one step). Text is free up to 64 bytes:

| Operation | Work debit |
| --- | --- |
| A call, `apply` or spread, `Math.max` and `String.fromCharCode` | Arguments |
| Object spread and rest, and the keys of `for`-`in` | Properties |
| A `Map` or `Set` made from a shorter string, `Map` or `Set`, or from a `Uint8Array` | Elements |
| An argument read as text, by `new Error`, `Symbol`, `Date.parse` and others | 4 for each 64 bytes |
| `Number`, `parseInt` and `parseFloat` of text | 8 for each 64 bytes |
| Text parsed by `new URL`; its query as `searchParams` | Bytes / 8; bytes |
| `URLSearchParams` lookup | Pairs, and their bytes / 64 |
| Compiling a RegExp | 16 for each byte, and the sets and program it makes |
| Adding, comparing, shifting and bitwise operations on `BigInt`s | Limbs / 32 |
| A new property on an object with 64 to 128, or on a larger one whose keys were just listed | 2 for each property |
| The first deletion or redefinition on an object with 64 or more whose shape is shared or was just listed | 2 for each property |
| Listing the keys of an object with 64 or more after a deletion | 4 for each property |

A `BigInt` holds at most 2^20 bits; a larger result, literal or text is a
`RangeError`. The operations on it that run atomically take about 0.3 ms at that size. An
integer in a host reply is read exactly up to 2^18 bits.

Compiling a RegExp runs in one piece, however long the pattern is. A set costs 16 steps for each
ASCII range and 80 for each other range, and ignoring case 80 for each character it folds, up to
3,000 characters; the program for the linear engine costs a step for each 16 bytes, and its
working space one for each 32. These steps are debited just after the pattern is compiled. On
the measuring host `\p{L}` takes about 1 ms and 5 ms with the `i` flag, most patterns of 2 KB
take 1 to 10 ms, and one of 64 KB up to 30 ms. While a RegExp pattern longer than 1,024 bytes is compiled, it takes
256 bytes of the memory limit for each byte past that.

A regular expression runs on text of any length: every part of the work can stop
and go on in the next poll. A search by `hirsel.ai/regex` debits one step for each
byte its passes read and each thread they move, so `/^a/` reads little of a long
text and a match with captures can read its own text three times. Reading the
input to choose the engine, counting UTF-16 indexes and copying matches, captures
and split pieces debit one step for each 64 bytes. An ASCII input needs no
counting, and is read first only for a pattern that treats `\r` specially.

A RegExp runs on `hirsel.ai/regex` when that engine gives the JavaScript
answer for the pattern and the input. Lookaround, back references, loops
over an empty match, and inputs with split surrogate pairs, among others, run on
a backtracking matcher instead. It debits one step for each operation, each
character compared, and each choice undone, and it stops and resumes between
any two of them. Its stack is charged to the cell's memory, as are the program and
scratch space of each pattern the linear engine holds. A cell compiles a RegExp
literal the first time it runs and keeps that form, charged once, until the cell
ends; each evaluation charges only its new object. Nothing is shared between
cells. A pattern that takes
exponential time therefore ends at the cell's own `Steps` limit.

These run in one piece and were the longest pauses with a memory limit of 512 MiB, on a busy
host. `Number`, `parseInt`, `parseFloat` and `new URL` of 4 MB of text take 35 to 60 ms. The
heap's tables of objects, strings and `Map` or `Set` entries are copied when they double, which
takes 20 to 50 ms at a million entries; `join` of a byte array of a million elements and listing
the keys of an array of 300,000 take about 30 ms, and the text of an error made from 4 MB
15 ms. The time falls in proportion to the size, so a smaller memory limit bounds them all.

If the debit does not fit the remainder of the poll, the operation waits
for the next poll. If it cannot fit a fresh poll, the cell pays for it first,
over as many polls as that takes, and the operation then runs in one. It stops
with a `Steps` limit only when the cell cannot pay. The laws compare each long
operation at several poll sizes, and
check callback resumption and sort snapshot exhaustion.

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
poll waits for the next poll; a unit whose bound exceeds a fresh poll is paid
for in advance. A poll at quantum `q` therefore debits at most
`q + SLICE_OVERRUN` (64) steps, or returns that limit. A change to an object with
64 or more properties, a console call, and what compiling a RegExp makes are debited just
after them, before anything else runs. A
unit that has to pay twice pays at least double, and gets back what it does not
use; `codemode_usage` reports steps that never go down.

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

The built-in prototypes, constructors and namespaces are ordinary objects with
the standard property attributes, made for each cell when its VM starts
(`intrinsics.hirsel`). A program can add, replace and delete their members, and
inherits what it adds to `Object.prototype`. Nothing it changes outlives the
cell, and the encoder for results reads the value itself, never a built-in the
program could have changed. Installing private fields on a frozen object is
refused with a `TypeError`; this follows the stage 3 proposal and the pinned
Test262 corpus rather than today's specification text or Node 25.2.1. Reading a method, such as `arr.at` or `Date.now`,
allocates nothing, and the same function comes back every time
(`[].at === [].at`). Methods are unbound and take their receiver from the call. A native call is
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

Use a Hirsel toolchain with package content v5 support for `hirsel check` and
`hirsel test`. The release workflow pin tracks the published toolchain.

### Garbage collection

Heap collection is incremental, and its bound does not depend on heap size.
A collection marks and then sweeps in units of 32 steps that run between
instructions. The program keeps running between units; a write barrier marks
every reference it stores while marking is under way, so a collection never
frees a reachable record. The program is held, and only collector units run,
in three cases: for the last marking pass over its registers, frames and
continuations; once it has filled half of the heap that was free when the
collection began; and when a new object or array has no room, where a whole
collection runs before the allocation can fail.

One mark and one sweep cover every kind of heap record: objects, arrays,
closures and the upvalues they capture, native and bound functions, promises,
Maps, Sets, regular expressions, BigInts, symbols, byte arrays, generators,
strings and object shapes. Each freed record returns the bytes it was charged
and its slot is reused. The strings and symbols made while the VM starts, and
the empty shape, are permanent. A built-in function the program deletes or
replaces is freed like any other.

The roots are:

- the stack: every register up to the top frame's, each frame's closure,
  generator, receiver, constructed object, result promise and arguments, the
  open upvalues, and the suspended async and generator frames with the
  registers and upvalues they saved;
- the globals, name and value;
- the built-in prototypes, constructors and namespaces, and the permanent
  startup records;
- pending host calls: the promise of each call not yet delivered, and the
  error objects made for calls that failed;
- the microtask queue: each job's callback, argument and target promise;
- native work in progress: every value, method, key and shape a running
  builtin continuation holds (sort, JSON, structured clone, iteration,
  argument conversion);
- the pending exception, the last thrown value and the cell's result promise.

Shapes, interned strings, and `WeakMap` keys are held weakly. A shape lives
while an object, a child shape, or a continuation uses it; a dead shape leaves
its parent's transition cache in the sweep that frees it, and the inline
caches that name it are cleared before that sweep. An interned string leaves
the intern table when it is freed, so a later equal string is interned anew.
Every shape transition is cached, so a property added in the same order to
many objects reuses one shape. Live `WeakMap`s are traced in an incremental
ephemeron fixpoint pass (2 points per entry, 32 steps per 60-point unit) once
marking finishes; unmarked keys are then cleared, sparse tables are compacted,
and the freed entry and index bytes are returned to `heap_bytes` before sweep.

A collector unit does at most 60 points of work and is charged 32 steps, the
same charge as before closures, bound functions, strings and shapes were
collected: one point to visit a live record, one for each value, handle or
root read, two for each Map or Set entry, three for each promise reaction and
three for each record swept, plus one for every 32 bytes of a freed interned
string. The work a record adds to a collection is paid from this charge and
from the bytes the record is charged when it is made, which decide when the
next collection starts; there is no separate meter.

The constants are checked by timing whole incremental collections on the
release build against a spin loop: build a heap of one shape, run K
collections unit by unit while counting units, and divide the time between
K = 1 and the larger K by the units. The measuring host was under load (32
to 55 runnable on 32 cores), so each figure is the least of three runs and
runs differed by up to a factor of two. A spin-loop step cost 21.1 ns. The
dearest unit was the root pass of an otherwise empty heap at 564 ns, 26.7
steps against its 32-step charge, a margin of 17%. Per unit, before and after
this collector: 100,000 empty objects 306 and 395 ns; objects with four
properties 218 and 434; one-element arrays 277 and 284; 20,000-element arrays
269 and 380; closures 281 and 326; bound functions 465 and 415; strings 159
and 135; Map entries 182 and 316; Set entries 109 and 283. A collection of
100,000 live closures takes 21,144 units where it took 9,733, because their
upvalues are now traced and swept, and one of 100,000 live strings 7,194
where it took 1,855.

Throughput, in ns per step before and after: spin loop 22.3 and 21.1; add and
property read 22.5 and 28.1; object churn 18.1 and 17.2; array churn 15.7 and
20.1. These differences are inside the spread between runs. A loop that makes
a closure, a bound function and a fresh string each turn runs at 14.1 ns per
step in a heap that stays under 100 KiB; before, it ran out of a 256 MiB cell
within 130 million steps.

## Wasm compute export

Build the TypeScript bindings and wasm32 module with
`hirsel sdk ts . --target wasm32-unknown-unknown --entry hirsel.ai/js@1/js/evaluate --frozen --package-store vendor --output js-sdk`. The binding
exposes `call.modules.js.entries.evaluate(source, cellLimits, invocationLimits)`. It runs
the Code Mode profile with seed zero, no clock and an empty tool list, so
`Date.now()` and `new Date()` throw a `TypeError`.
It returns a cell outcome with JSON value bytes or a typed error, leveled
console entries, truncation flags, and usage.

Run the SDK smoke law with `node tools/wasm-smoke.mjs js-sdk`.
