# Code Mode language scope

This document defines the target for hirsel.ai/js@1. A failure inside the
target is a defect even if the current interpreter rejects the program.
The profile runs one strict, implicitly async cell in a fresh VM. A cell can
return explicitly, use top-level await or produce its final expression.
Trailing declarations preserve that value. The host supplies a seed, the
time, bounded console output and a frozen object of named tools. There is no
ambient I/O, timer queue, module resolver, browser or Node environment.

## Language

Use ECMA-262 strict semantics for ordinary expressions and operators,
BigInt, template and regular expression literals, UTF-16 strings, references,
lexical scope, function and var hoisting, block bindings and the temporal
dead zone. This includes short-circuiting, optional chains, destructuring
bindings and assignments, defaults, rest, spread, arguments, closures and
arrows. Loops include for-in, for-of and for-await-of. Labels, switch,
abrupt completion, exception unwinding and finally are in scope.

The target includes functions, construction, generators and delegation,
async functions, async iteration, promises and their microtasks. It includes
class declarations and expressions, computed keys, fields, private names,
methods, accessors, static members, inheritance, super and instanceof.
Class static blocks, decorators and new.target are outside the target.
A cell is a function body, so script-global bindings, directives changing
to sloppy mode, and the script-only prohibition on return are outside it.
Tests that combine these semantics with supported features can still expose
gaps. Keep them visible until an explicit scope rule addresses them.

TypeScript annotations, interfaces, generics, explicit type arguments,
assertions, abstract declarations and parameter properties follow the
parser's type erasure and lowering. Numeric enums have reverse mappings.
TypeScript namespaces and decorators are refused. Test262 covers ECMAScript
only. The native TypeScript laws remain required.

## Built-in surface

The following operations, including coercion and guest callbacks, define the
intended API. Method names denote instance operations unless marked static.
Where a method is supported, its ordinary behavior is in scope even when
the reflection it would need to be observed fully is outside the surface.

- Object literals (including `__proto__` property syntax), property reads and
  writes, accessors, deletion, membership, hasOwnProperty, isPrototypeOf,
  propertyIsEnumerable, toString, toLocaleString and valueOf. Object statics are create, getPrototypeOf,
  setPrototypeOf, keys, values, entries, fromEntries, assign, freeze, isFrozen,
  seal, isSealed, preventExtensions, isExtensible, hasOwn, is, groupBy,
  defineProperty, defineProperties, getOwnPropertyDescriptor,
  getOwnPropertyDescriptors, getOwnPropertyNames and getOwnPropertySymbols.
  Callables have call, apply and bind.
- Array statics are isArray, of, from and fromAsync. Operations are push, pop, shift,
  unshift, slice, splice, concat, join, indexOf, lastIndexOf, includes, at,
  reverse, toReversed, sort, toSorted, fill, flat, flatMap, map, filter,
  reduce, reduceRight, forEach, find, findIndex, findLast, findLastIndex,
  some, every, entries, keys, values, with, toSpliced, toString and
  toLocaleString.
- String statics are fromCharCode, fromCodePoint and raw. Operations are charAt,
  charCodeAt, codePointAt, at, slice, substring, substr, indexOf, lastIndexOf,
  includes, startsWith, endsWith, split, replace, replaceAll, match,
  matchAll, search, trim, trimStart, trimEnd, padStart, padEnd, repeat,
  toUpperCase, toLowerCase, toLocaleUpperCase, toLocaleLowerCase (both without
  locale tailoring), localeCompare (by code point after canonical composition) and concat.
- Boolean, Number, BigInt and Symbol conversion, numeric parsing and finite,
  integer, safe-integer and NaN checks. Number supports toFixed,
  toExponential, toPrecision, toString and toLocaleString. BigInt supports toString and toLocaleString. Symbol keys
  and iterator, asyncIterator, toStringTag and toPrimitive are in scope, and
  so is a Symbol's description.
- Math constants and abs, floor, ceil, round, trunc, sqrt, cbrt, pow, min,
  max, sign, exp, expm1, log, log2, log10, log1p, sin, cos, tan, asin,
  acos, atan, atan2, sinh, cosh, tanh, hypot, clz32, imul, fround and
  seeded random. Date has all of ECMA-262's constructor forms,
  statics, component getters and setters, and text forms. UTC is its only time
  zone, so getHours equals getUTCHours and getTimezoneOffset is 0. The current
  time comes from the clock the host grants; without one, Date.now(), new Date()
  and Date() throw a TypeError that names them. Date.parse reads the standard's
  format, with UTC when no offset is given, and the output of toString,
  toUTCString and toDateString; other text is NaN. The three locale forms write
  en-US and refuse other locales and any options.
- JSON parse and stringify, including revivers and toJSON. RegExp source,
  lastIndex, exec, test, flags g i m s y u, groups, lookarounds and
  backreferences, subject to the regex budgets in README.md. A Unicode
  property without data in the package, such as Emoji, is a SyntaxError. test and the String
  operations call the exec a RegExp has. The Symbol.match family is refused.
- Map and Set insertion order, size, lookup, modification, clear, keys,
  values, entries and forEach. Map.groupBy and Set union, intersection and
  difference. WeakMap get, set, has and delete with object and non-registered
  Symbol keys. Generator next, return and throw. Promise then, catch, finally,
  resolve, reject, all, allSettled, race, any and withResolvers.
- Error, TypeError, RangeError, SyntaxError, ReferenceError, URIError and
  AggregateError, with the `cause` option. Also URI encode/decode functions,
  URL, URLSearchParams from text, pairs or a record and with size, Uint8Array byte storage
  with from, length, byteLength, slice, subarray, join and toString, TextEncoder, TextDecoder,
  atob, btoa, structuredClone and the bounded console.

## Reflection

A cell can list the own names, symbols and descriptors of any value, built-ins
included, and read or change prototypes via `Object.getPrototypeOf`,
`Object.setPrototypeOf`, `Object.create`, `isPrototypeOf`, and `{__proto__: p}`
in object literals. Private class state is never listed. Prototype cycles and
relinking non-extensible or `Object.prototype` objects are refused, and chains
deeper than 512 links throw a `RangeError`. Each list is charged against
the memory limit as it grows and takes at least one step per key. A cell sees
and changes only its own heap, which ends with the run. The host reads the
result without running guest code.

These join the surface in this order, and stay outside until they do:

1. Reflect, starting with construct and ownKeys.

Proxy stays outside. Any object could be one, so every property read, write,
deletion, membership test, key list and call in the VM would first have to
check for a trap.

## Test262 scope rules

[scope.tsv](tools/test262/scope.tsv) gives ordered path prefixes, exact
feature tags, flags, harness includes and the host marker. The first match
gives the reason below. Module fixture names and resolution-only negatives
are module inputs. An unmatched path is in scope.
[partition.sha256](tools/test262/partition.sha256) pins the resulting decision
for every upstream path, and [known.tsv](tools/test262/known.tsv) lists the
cases in scope that do not pass. The test262 job checks both for every path.
An unsupported operation discovered in an untagged case remains a reported
failure until reviewed. A failing assertion, parser failure or resource
limit never selects an exclusion.

| Reason | Boundary |
| --- | --- |
| internationalization | No ECMA-402 constructors, locale database or Intl test host. |
| temporal | The cell exposes Date only, without Temporal. |
| legacy | Annex B web compatibility and sloppy-only scripts require a different execution mode. |
| nonstandard | Engine staging experiments and tests of the Test262 harness itself are outside ECMA-262 cells. |
| modules | No module linking, import, export, resolution or imported fixtures. |
| dynamic | No eval, source constructors or exposed constructors for generator and async function types. |
| realm | No global script realm, raw host scripts, ShadowRealm or $262 host hooks. |
| meta | No Proxy, no Reflect, and no reading or changing of prototypes or extensibility, as Reflection above explains. |
| weak | No weak collections, weak references or finalization callbacks. |
| binary | No general typed-array hierarchy, shared buffers, DataView, atomics or byte-array base64 extensions. |
| resource | No explicit resource management stacks, using declarations or SuppressedError. |
| iterator-api | Iteration is supported without the helper library or a prototype of its own for each built-in iterator. Those of generators, async generators and matchAll are in scope. |
| error-api | No EvalError, stack API or Error.isError. |
| syntax | Static blocks, new.target and decorators are excluded. |
| regex | No Unicode sets, match indices, modifier groups, duplicate named groups or RegExp.escape. |
| symbol-hooks | The well-known symbol protocols are limited to the four listed above. |
| extensions | Additional statics and prototype methods outside the explicit API list are excluded. |

## Comparison with Psychoscript

The [Psychoscript feature list](https://psychoscript.com/#supported) describes
a related strict VM. Hirsel's own contract takes precedence. Hirsel accepts
TypeScript, private members, ordinary function construction and Symbol()
where Psychoscript lists exclusions. Hirsel rejects import and provides no
require aliases. It has no WeakMap, WeakSet, iterator helpers, Headers,
Buffer, crypto helpers or Effect adapter. Its tool delivery protocol has no
host constructor or argument translation options. Randomness is seeded,
the time comes only from a granted clock, and VM admission uses the explicit CellLimits and poll
budgets described in README.md. Psychoscript's counts at Test262 250f204f
and its known-gap list do not define this package's pass criteria.
