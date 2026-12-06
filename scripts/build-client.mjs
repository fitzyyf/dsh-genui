/**
 * Wrap the built client bundle in the Harness module loader's format.
 *
 * The page loads a client plugin by evaluating a script that calls
 * `window.__ModuleLoader__.load({ id, factory })`. The factory returns the
 * module's exports, so this wrapper runs the compiled CommonJS body and hands
 * back its exports. React and its JSX runtime come from the page's own module
 * table, which is why they stay external.
 */
import { readFile, writeFile } from 'node:fs/promises';

const path = new URL('../dist/client.js', import.meta.url);
const source = await readFile(path, 'utf8');
const wrapped = `window.__ModuleLoader__.load({id:\`dsh-genui\`,factory:require=>{var module={exports:{}};var exports=module.exports;${source}\nreturn module.exports}});\n`;
await writeFile(path, wrapped);
console.log('wrapped dist/client.js');
