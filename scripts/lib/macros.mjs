/**
 * Replace `${NAME}` macros inside the string values of already-parsed JSON. Substituting into
 * the serialised text instead breaks on Windows, where a path such as D:\\a\\x puts a lone
 * backslash into a JSON string literal (and `$&`-style patterns in a path must stay literal).
 */
export function resolveMacros(value, macros) {
  if (typeof value === 'string') {
    return Object.entries(macros).reduce((text, [name, to]) => text.replaceAll('${' + name + '}', () => to), value);
  }
  if (Array.isArray(value)) return value.map((v) => resolveMacros(v, macros));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveMacros(v, macros)]));
  }
  return value;
}
