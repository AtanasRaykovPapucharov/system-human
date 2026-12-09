// Node ESM resolver so dev scripts can import the browser modules directly.
import { register } from 'node:module'
register('data:text/javascript,' + encodeURIComponent(`
const root = '${process.cwd()}/';
export async function resolve(s, c, n) {
  if (s === 'three') return n(root + 'node_modules/three/build/three.module.js', c);
  if (s.startsWith('three/addons/')) return n(root + 'node_modules/three/examples/jsm/' + s.slice(13), c);
  if ((s.startsWith('.') || s.startsWith('/')) && !/\\.[mc]?js$/.test(s)) {
    try { return await n(s + '.js', c) } catch { return n(s + '/index.js', c) }
  }
  return n(s, c);
}`))
