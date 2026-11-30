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

## Wasm compute export

Build the TypeScript bindings and wasm32 module with
`hirsel sdk ts . --target wasm32 --frozen --output js-sdk`. The binding
exposes `call.js.evaluate(source, cellLimits, invocationLimits)`. It runs
the Code Mode profile with seed and logical time zero and an empty tool list.
It returns a cell outcome with JSON value bytes or a typed error, leveled
console entries, truncation flags, and usage.

Run the SDK smoke law with `node tools/wasm-smoke.mjs js-sdk`.
