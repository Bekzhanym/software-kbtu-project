/* Input validation: AC1 (future start), AC2 (1..120 min), AC6 (clear messages). Pure functions, no DOM. */
(function (root) {
  'use strict';

  var MIN_DURATION = 1;
  var MAX_DURATION = 120;
  var DATE_RE = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/;

  /** Parse "YYYY-MM-DDTHH:mm[:ss]" as LOCAL time. Returns a Date or null (wrong format / impossible date). */
  function parseLocalDateTime(value) {
    if (typeof value !== 'string') return null;
    var m = DATE_RE.exec(value.trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3], h = +m[4], mi = +m[5], s = m[6] ? +m[6] : 0;
    var dt = new Date(y, mo - 1, d, h, mi, s, 0);
    // Round-trip check rejects impossible values such as 2026-02-30 or 25:00.
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d ||
        dt.getHours() !== h || dt.getMinutes() !== mi || dt.getSeconds() !== s) {
      return null;
    }
    return dt;
  }

  function error(reasonCode, message) {
    return { ok: false, result: { available: null, reasonCode: reasonCode, message: message } };
  }

  /** Validate start against `now` (AC1, AC6). */
  function validateStart(startStr, now) {
    var start = parseLocalDateTime(startStr);
    if (!start) return error('INVALID_START', 'Please enter a valid start date and time.');
    if (start.getTime() <= now.getTime()) return error('START_NOT_FUTURE', 'Start time must be in the future.');
    return { ok: true, value: start };
  }

  /** Validate duration (AC2, AC6). Accepts a number or the raw text of an input field. */
  function validateDuration(raw) {
    var msg = 'Duration must be a whole number of minutes from ' + MIN_DURATION + ' to ' + MAX_DURATION + '.';
    var text = (raw === null || raw === undefined) ? '' : String(raw).trim();
    if (!/^-?\d+$/.test(text)) return error('INVALID_DURATION', msg); // rejects '', 'abc', '1.5', '1e2', HTML
    var n = Number(text);
    if (n < MIN_DURATION) return error('INVALID_DURATION', msg);
    if (n > MAX_DURATION) {
      // Issue #1: say what the limit is and what the user entered (n is a validated integer, safe to echo).
      return error('INVALID_DURATION', 'A booking can last at most ' + MAX_DURATION + ' minutes. ' +
        'You entered ' + n + ' minutes — please reduce the duration.');
    }
    return { ok: true, value: n };
  }

  var api = {
    MIN_DURATION: MIN_DURATION,
    MAX_DURATION: MAX_DURATION,
    parseLocalDateTime: parseLocalDateTime,
    validateStart: validateStart,
    validateDuration: validateDuration
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SmartCampus = Object.assign(root.SmartCampus || {}, api);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
