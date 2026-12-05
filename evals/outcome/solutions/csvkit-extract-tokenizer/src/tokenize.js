/** Split one CSV line (no newlines inside fields) into its raw field strings. */
export function tokenize(line) {
  return line.split(',');
}
