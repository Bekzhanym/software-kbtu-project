/* Deterministic booking rules (AC1–AC6). Pure: no DOM, no clock, never mutates `bookings`. */
(function (root) {
  'use strict';

  var V = (typeof require === 'function') ? require('./validation.js') : root.SmartCampus;
  var ROOM = 'Room B-204';

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function fmtTime(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }

  /**
   * checkAvailability({ start, durationMin, blocked }, bookings, now)
   * -> { available: true|false|null, reasonCode, message }
   * Rule order: validation -> blocked -> overlap -> available (CONTRACT §3).
   */
  function checkAvailability(input, bookings, now) {
    input = input || {};

    // 1. Validation (AC1, AC2, AC6)
    var s = V.validateStart(input.start, now);
    if (!s.ok) return s.result;
    var d = V.validateDuration(input.durationMin);
    if (!d.ok) return d.result;

    var start = s.value;
    var end = new Date(start.getTime() + d.value * 60000);

    // 2. Blocked room (AC4)
    if (input.blocked === true) {
      return { available: false, reasonCode: 'ROOM_BLOCKED', message: ROOM + ' is blocked and cannot be booked.' };
    }

    // 3. Overlap with half-open intervals [start, end) (AC3)
    for (var i = 0; i < bookings.length; i++) {
      var b = bookings[i];
      var bs = V.parseLocalDateTime(b.start);
      var be = V.parseLocalDateTime(b.end);
      if (start < be && bs < end) {
        return {
          available: false,
          reasonCode: 'OVERLAP',
          message: 'Overlaps booking ' + b.id + ' (' + fmt(bs) + '–' + fmtTime(be) + ').'
        };
      }
    }

    // 4. Available (AC5)
    return { available: true, reasonCode: 'AVAILABLE', message: ROOM + ' is available from ' + fmt(start) + ' to ' + fmtTime(end) + '.' };
  }

  var api = { checkAvailability: checkAvailability, formatDateTime: fmt };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SmartCampus = Object.assign(root.SmartCampus || {}, api);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
