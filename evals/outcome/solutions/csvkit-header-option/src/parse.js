/** Parse one CSV line (no newlines inside fields) into an array of field strings. */
export function parseLine(line) {
  return line.split(',');
}

/**
 * Parse a CSV document into records: one array of fields per non-empty line. With
 * `{ header: true }` the first line names the fields and each later record is an object; a
 * short record gets '' for the missing fields and a long one is a RangeError.
 */
export function parse(text, { header = false } = {}) {
  const lines = text.split(/\r?\n/).map((line, i) => ({ line, no: i + 1 })).filter((l) => l.line.length > 0);
  const records = lines.map((l) => ({ fields: parseLine(l.line), no: l.no }));
  if (!header) return records.map((r) => r.fields);
  if (!records.length) return [];
  const [head, ...rest] = records;
  return rest.map((r) => {
    if (r.fields.length > head.fields.length) throw new RangeError(`line ${r.no} has ${r.fields.length} fields; the header has ${head.fields.length}`);
    return Object.fromEntries(head.fields.map((name, i) => [name, r.fields[i] ?? '']));
  });
}
