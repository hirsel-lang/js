# JS for Hirsel

`hirsel.ai/js@1` is a JavaScript and TypeScript bytecode VM written in Hirsel.
It depends on `std@1`.

The laws exercise closures, destructuring, classes and accessors, generators,
async/await and Promise combinators, UTF-16 strings, BigInt, and selected
collection, JSON, RegExp, URL, and text encoding operations. The TypeScript
examples use annotations, interfaces, generics, enums, and assertion syntax.
Scripts can return a value explicitly or use a final expression. Imports,
`with`, and decorators produce syntax errors.

## Code Mode

Compile the source and its exact-name tool bindings with `codemode_compile`.
Start a fresh VM with `codemode_start`, a seed, and an initial logical time.
Call `codemode_poll` until it yields, issues tool requests, waits, or finishes.
Send each reply once with `codemode_deliver` and the logical time of delivery.
Tool functions are own properties of the frozen `tools` object. A cell can
return plain JSON and bounded console output. Large identifiers must be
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
No builtin starts a nested run loop. A builtin that converts an argument
whose `Symbol.toPrimitive`, `valueOf` or `toString` is guest code follows
ECMA-262 ToPrimitive: the conversion stops the builtin's unit, the hook runs
as a frame, and the unit runs again from its start, reading each hook's
primitive from a replay log in order, so every hook runs once per conversion.

Every unit the driver runs (an instruction, a continuation step, a call a
step issues, a microtask, or a heap collection) charges its linear bound
before it changes any state. A collection's bound is one step per 256 heap
bytes plus one per 16 object and array handles. A unit whose bound does not fit
the rest of the poll waits for the next poll; a unit whose bound exceeds a
fresh poll stops Code Mode with a `Steps` limit. A poll at quantum `q`
therefore runs at most `q + SLICE_OVERRUN` (64) steps, or returns that limit.

## Wasm compute export

Build the TypeScript bindings and wasm32 module with
`hirsel sdk ts . --target wasm32 --frozen --output js-sdk`. The binding
exposes `call.js.evaluate(source, cellLimits, invocationLimits)`. It runs
the Code Mode profile with seed and logical time zero and an empty tool list.
It returns a cell outcome with JSON value bytes or a typed error, leveled
console entries, truncation flags, and usage.

Run the SDK smoke law with `node tools/wasm-smoke.mjs js-sdk`.
