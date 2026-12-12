"""Prepare a public-only component import; never connects to a deployment.

Usage: python3 scripts/prepare-production-log.py /private/path/build-log.zip
Run log:export and verify-build-log-export.mjs immediately before preparing.
"""
import json
import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

snapshot = json.loads(Path('docs/build-log-snapshot.json').read_text())
assert snapshot['source'] == 'https://posh-toucan-669.convex.cloud'
entries = snapshot['entries']
history = [row for rows in snapshot['histories'].values() for row in rows]
ids = {row['_id'] for row in entries}
assert len(ids) == len(entries)
assert all(row['entryId'] in ids for row in history)
counts = snapshot['counts']
for count in counts:
    rows = [row for row in entries if row['cause'] == count['cause']]
    assert count['count'] == len(rows)
    assert count['reviewed'] == sum(row['reviewed'] for row in rows)
# Preserve entry/history IDs, current decisions, packet revisions and provenance.
# Counters are derived public data, with fresh IDs allocated by the import.
with ZipFile(sys.argv[1], 'x', ZIP_DEFLATED) as archive:
    for table, rows in [('entries', entries), ('reviewHistory', history), ('causeCounts', counts)]:
        archive.writestr(f'{table}/documents.jsonl', ''.join(json.dumps(row) + '\n' for row in rows))
print(json.dumps({'entries':len(entries), 'history':len(history), 'reviewed':sum(r['reviewed'] for r in entries), 'tables':['entries','reviewHistory','causeCounts']}))
