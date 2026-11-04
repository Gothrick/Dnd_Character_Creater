/**
 * JSDoc plugin: keeps tags whose type uses TypeScript syntax.
 *
 * The codebase documents some types TypeScript-style (`level?: number`,
 * `(next: X) => void`, `{...}[]`), which JSDoc's Closure-type parser rejects,
 * silently dropping the whole tag. This rewrites such types to `{*}` and moves
 * the original type into the description, so the parameter is still listed.
 */

const TYPED_TAG = /@(param|arg|argument|returns?|property|prop|type|typedef)\s*\{/g;
const TS_ONLY_SYNTAX = /=>|\?\s*:|\}\s*\[\]/;

/**
 * Finds the index of the brace that closes the one opened just before `start`.
 *
 * @param {string} text - The comment text.
 * @param {number} start - Index of the first character after the opening brace.
 * @returns {number} Index of the matching closing brace, or -1 if unbalanced.
 */
function findClosingBrace(text, start) {
  let depth = 1;
  for (let index = start; index < text.length; index++) {
    if (text[index] === '{') depth++;
    if (text[index] === '}' && --depth === 0) return index;
  }
  return -1;
}

/**
 * Rewrites every TypeScript-only type expression in a doc comment.
 *
 * @param {string} comment - The raw doc comment.
 * @returns {string} The comment with those types moved into the descriptions.
 */
function rewriteTsTypes(comment) {
  let result = '';
  let cursor = 0;
  for (const match of comment.matchAll(TYPED_TAG)) {
    const typeStart = match.index + match[0].length;
    if (typeStart < cursor) continue;
    const typeEnd = findClosingBrace(comment, typeStart);
    if (typeEnd === -1) break;
    const type = comment.slice(typeStart, typeEnd).replace(/\s*\n\s*\*?\s*/g, ' ').trim();
    if (!TS_ONLY_SYNTAX.test(type)) continue;

    // Keep the name (and an optional "- ") right after the type, then append the original type.
    const rest = comment.slice(typeEnd + 1);
    const nameMatch = match[1].startsWith('return') ? [''] : rest.match(/^\s*(\[[^\]]*\]|\S+)[ \t]*-?[ \t]*/);
    const head = nameMatch ? nameMatch[0].replace(/[ \t]*-?[ \t]*$/, '') : '';
    result += `${comment.slice(cursor, match.index)}@${match[1]} {*}${head} \`${type}\` — `;
    cursor = typeEnd + 1 + (nameMatch ? nameMatch[0].length : 0);
  }
  return result + comment.slice(cursor);
}

exports.handlers = {
  jsdocCommentFound(event) {
    event.comment = rewriteTsTypes(event.comment);
  },
};
