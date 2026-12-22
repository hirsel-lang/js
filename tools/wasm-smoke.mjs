import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const bundle = resolve(process.argv[2]);
const { load } = await import(pathToFileURL(join(bundle, 'index.js')));
const binding = await load(await readFile(join(bundle, 'compute.wasm')), { crypto: webcrypto });
const limits = {
    steps: 1_000_000n,
    charged_bytes: 1_048_576n,
    source_bytes: 8_192n,
    depth: 64,
    calls: 0,
    wire_bytes: 16_384n,
    result_bytes: 16_384n,
    log_bytes: 8_192n,
    log_count: 64,
    diagnostic_bytes: 4_096n,
    diagnostic_frames: 12,
};
const invocation = { bytes: 2_097_152n, steps: 40_000_000n };
const outcome = binding.call.modules.js.entries.evaluate('console.log(1+1); 6*7', limits, invocation);

assert.equal(outcome.tag, 'Returned', JSON.stringify(outcome, (_, v) => typeof v === 'bigint' ? String(v) : v));
const evaluation = outcome.value;
assert.equal(evaluation.error.tag, 'None');
assert.equal(evaluation.value_json.tag, 'Some');
assert.deepEqual(evaluation.logs, [{ level: 'log', text: '2' }]);
assert.equal(new TextDecoder().decode(evaluation.value_json.value), '42');
