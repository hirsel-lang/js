# Test262 strict cell runner

The test262 job in .github/workflows/laws.yml runs tc39/test262
3bdf15a6e251c469fea90cc613486b84272785a7 (BSD-3-Clause, see TEST262-LICENSE)
on every push and pull request. To repeat it, follow the job's steps with
sibling checkouts. The consumer builds offline against the packed JS library.

scope.tsv decides whether each of the 54,426 upstream paths is in
[scope](../../SCOPE.md) and, if not, why. Every path in scope must pass unless
known.tsv lists it, in the same order, as fail or limit. The job fails when an
outcome differs, in either direction. A fix therefore removes its rows from
known.tsv in the same commit, and a later loss of any one of them is reported
by path.

The job derives partition.tsv from the results, one row per path with `in` or
the reason that it is outside, and checks it against partition.sha256. A path
that is added, missing or reclassified changes the digest. After an intended
change to scope.tsv, compare the partition.tsv in the job's artifact with the
one from main, then commit the new digest.

A pass is a completed case or the specified syntax or runtime error. A fail
is a known defect or an excluded API that the case needs. A limit is a case
that needs more source, compile or execution budget than a cell has.

| Outcome | Paths |
| --- | --- |
| pass | 29,592 |
| fail | 1,333 |
| limit | 376 |
| outside | 23,125 |

Each line of results.tsv has the outcome, the path and, for a failure, its
message. The last lines give the totals and list every changed path.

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
