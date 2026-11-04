/**
 * JSDoc plugin: lists `export default function Name()` under its own name.
 *
 * Without an @module tag, JSDoc names a documented default export
 * "module.exports", which the default template never renders, so every page
 * and component (all default exports) silently vanished from the docs. This
 * renames those doclets to the function's real name, as global functions.
 */

const fs = require('fs');
const path = require('path');

const DEFAULT_EXPORT = /export\s+default\s+(?:async\s+)?function\s+(\w+)/;
const sourceCache = new Map();

/**
 * Reads a source file once and keeps its lines.
 *
 * @param {string} file - Absolute path of the source file.
 * @returns {string[]} The file's lines.
 */
function sourceLines(file) {
  if (!sourceCache.has(file)) sourceCache.set(file, fs.readFileSync(file, 'utf8').split(/\r?\n/));
  return sourceCache.get(file);
}

exports.handlers = {
  newDoclet({ doclet }) {
    if (doclet.longname !== 'module.exports' || doclet.undocumented || !doclet.meta) return;
    const line = sourceLines(path.join(doclet.meta.path, doclet.meta.filename))[doclet.meta.lineno - 1] ?? '';
    const match = line.match(DEFAULT_EXPORT);
    if (!match) return;

    doclet.name = match[1];
    doclet.longname = match[1];
    doclet.scope = 'global';
    delete doclet.memberof;
  },
};
