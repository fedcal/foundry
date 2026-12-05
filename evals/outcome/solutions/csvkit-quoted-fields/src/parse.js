/** Parse one CSV line (no newlines inside fields) into an array of field strings. */
export function parseLine(line) {
  const fields = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') { field += '"'; i += 1; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { fields.push(field); field = ''; }
    else field += c;
  }
  fields.push(field);
  return fields;
}

/** Parse a CSV document into records: one array of fields per non-empty line. */
export function parse(text) {
  return text.split(/\r?\n/).filter((line) => line.length > 0).map(parseLine);
}
