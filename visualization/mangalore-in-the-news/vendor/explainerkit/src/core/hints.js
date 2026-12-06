// Development hints: short console messages that point an author at the library feature for something the library
// can see them doing by hand. Hints are shown only while developing (a page on localhost, 127.0.0.1 or a file URL,
// or with the debug switch), each hint at most once per page, and never change what is drawn, sampled or exported.
// One switch turns them off: configureHints({enabled: false}), or globalThis.EXPLAINERKIT_HINTS = false before the
// library loads.

import { assert, options } from './validate.js';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1', '0.0.0.0']);
const shown = new Set(),
  audited = new Set();
let setting = 'auto',
  auditSetting = 'auto',
  sink = null,
  projecting = 0,
  sampling = 0;

function developing() {
  const where = globalThis.location;
  if (!where || typeof where.hostname !== 'string') return false;
  return LOCAL_HOSTS.has(where.hostname) || where.hostname.endsWith('.localhost') || where.protocol === 'file:';
}
function automatic() {
  const g = globalThis;
  if (g.EXPLAINERKIT_HINTS === false) return false;
  if (g.EXPLAINERKIT_HINTS === true) return true;
  const where = g.location;
  if (!where || typeof where.hostname !== 'string') return false;
  const search = typeof where.search === 'string' ? where.search : '';
  if (/[?&]explainerkit-hints=(0|off|false)(&|$)/.test(search)) return false;
  if (/[?&]explainerkit-hints(=(1|on|true))?(&|$)/.test(search)) return true;
  return LOCAL_HOSTS.has(where.hostname) || where.hostname.endsWith('.localhost') || where.protocol === 'file:';
}

/** An import statement for a hint, written so that source scanners do not mistake it for a real import. */
export function importLine(names, module) {
  return ['import {', names, '} from ', "'", module, "';"].join('');
}

/** Whether a hint would be shown now. */
export function hintsEnabled() {
  return setting === 'auto' ? automatic() : setting;
}

/**
 * Whether the development audits run: on for localhost, 127.0.0.1 and file pages, off elsewhere, unless switched
 * with configureHints({audits}), globalThis.EXPLAINERKIT_AUDITS or ?explainerkit-audits=off|on.
 */
export function auditsEnabled() {
  if (auditSetting !== 'auto') return auditSetting;
  const g = globalThis;
  if (g.EXPLAINERKIT_AUDITS === false) return false;
  if (g.EXPLAINERKIT_AUDITS === true) return true;
  const search = typeof g.location?.search === 'string' ? g.location.search : '';
  if (/[?&]explainerkit-audits=(0|off|false)(&|$)/.test(search)) return false;
  if (/[?&]explainerkit-audits(=(1|on|true))?(&|$)/.test(search)) return true;
  return developing();
}

/** Record an audit issue by its key. Returns true the first time, so each issue is reported once per page. */
export function auditSeen(key) {
  if (audited.has(key)) return false;
  audited.add(key);
  return true;
}

/** Print an audit report once per id: as a console warning, or to the hint log when one is configured. */
export function auditReport(id, message) {
  if (shown.has(`audit:${id}`) || !auditsEnabled()) return false;
  shown.add(`audit:${id}`);
  const text = `${message}\nTurn these development audits off with configureHints({audits: false}) from explainerkit/core.`;
  try {
    if (sink) sink(text, Object.freeze({ id: `audit:${id}`, kind: 'audit' }));
    else globalThis.console?.warn?.(text);
  } catch {
    // A report must never change what the page does.
  }
  return true;
}

/**
 * Turn development hints and audits on or off, or send them somewhere other than the console.
 * `enabled` is true, false or 'auto' (the default: on for localhost, 127.0.0.1 and file pages, off elsewhere).
 * `audits` switches the automatic development audits the same way.
 * `log(message, {id})` replaces console.info. `reset: true` lets hints that were already shown appear again.
 */
export function configureHints(spec = {}) {
  if (spec === false || spec === true || spec === 'auto') spec = { enabled: spec };
  options(spec, ['enabled', 'audits', 'log', 'reset'], 'configureHints');
  assert(
    spec.audits === undefined || spec.audits === true || spec.audits === false || spec.audits === 'auto',
    'INVALID_OPTIONS',
    "audits is true, false or 'auto'. For example configureHints({audits: false}).",
  );
  assert(
    spec.enabled === undefined || spec.enabled === true || spec.enabled === false || spec.enabled === 'auto',
    'INVALID_OPTIONS',
    "Hints are enabled: true, false or 'auto'. For example configureHints({enabled: false}).",
  );
  assert(
    spec.log === undefined || spec.log === null || typeof spec.log === 'function',
    'INVALID_OPTIONS',
    'log is a function or null.',
  );
  if (spec.enabled !== undefined) setting = spec.enabled;
  if (spec.audits !== undefined) auditSetting = spec.audits;
  if (spec.log !== undefined) sink = spec.log;
  if (spec.reset) {
    shown.clear();
    audited.clear();
  }
  return Object.freeze({ enabled: hintsEnabled(), audits: auditsEnabled() });
}

/**
 * Show one hint, once. `lines` are the message: a sentence that says what was seen and what to use instead, then
 * a short code example. Returns true when the hint was shown.
 */
export function hint(id, lines) {
  if (shown.has(id) || !hintsEnabled()) return false;
  shown.add(id);
  const message = `ExplainerKit hint (${id}): ${[].concat(lines).join('\n')}\nTurn hints off with configureHints({enabled: false}) from explainerkit/core.`;
  try {
    if (sink) sink(message, Object.freeze({ id }));
    else globalThis.console?.info?.(message);
  } catch {
    // A hint must never change what the page does.
  }
  return true;
}

/** Players mark the time they spend inside an author's projection callback, so core objects can notice edits there. */
export function enterProjection() {
  projecting++;
}
export function leaveProjection() {
  projecting = Math.max(0, projecting - 1);
}
export function insideProjection() {
  return projecting > 0;
}

/** Scenes mark the time they spend sampling (evaluating bindings and timed options), for the same purpose. */
export function enterSampling() {
  sampling++;
}
export function leaveSampling() {
  sampling = Math.max(0, sampling - 1);
}
export function insideSampling() {
  return sampling > 0;
}
