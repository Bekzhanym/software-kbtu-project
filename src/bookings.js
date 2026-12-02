/* Fictional, read-only booking data for Room B-204 (see docs/CONTRACT.md §6). */
(function (root) {
  'use strict';

  var ROOM_NAME = 'Room B-204';

  var BOOKINGS = Object.freeze([
    Object.freeze({ id: 'BK-1', start: '2026-12-09T10:00', end: '2026-12-09T11:30', title: 'Robotics Club (fictional)' }),
    Object.freeze({ id: 'BK-2', start: '2026-12-10T14:00', end: '2026-12-10T15:00', title: 'Study Group A (fictional)' }),
    Object.freeze({ id: 'BK-3', start: '2026-12-14T09:00', end: '2026-12-14T10:00', title: 'Guest Lecture (fictional)' })
  ]);

  var api = { ROOM_NAME: ROOM_NAME, BOOKINGS: BOOKINGS };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SmartCampus = Object.assign(root.SmartCampus || {}, api);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
