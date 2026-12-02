/* Presentation only: reads the form, calls checkAvailability, renders with textContent (never innerHTML). */
(function () {
  'use strict';

  var SC = window.SmartCampus;

  function renderBookings() {
    var tbody = document.getElementById('bookings-body');
    tbody.textContent = '';
    SC.BOOKINGS.forEach(function (b) {
      var tr = document.createElement('tr');
      [b.id, b.start.replace('T', ' '), b.end.replace('T', ' '), b.title].forEach(function (v) {
        var td = document.createElement('td');
        td.textContent = v;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }

  function renderResult(r) {
    var box = document.getElementById('result');
    var label = r.available === true ? 'Available' : r.available === false ? 'Unavailable' : 'Please fix the input';
    box.className = 'result ' + (r.available === true ? 'ok' : r.available === false ? 'no' : 'err');
    box.textContent = '';
    var strong = document.createElement('strong');
    strong.textContent = label;
    var msg = document.createElement('span');
    msg.textContent = ' — ' + r.message + ' ';
    var code = document.createElement('code');
    code.textContent = '[code: ' + r.reasonCode + ']';
    box.appendChild(strong);
    box.appendChild(msg);
    box.appendChild(code);
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderBookings();
    document.getElementById('check-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = {
        start: document.getElementById('start').value,
        durationMin: document.getElementById('duration').value,
        blocked: document.getElementById('blocked').checked
      };
      var result = SC.checkAvailability(input, SC.BOOKINGS, new Date());
      renderResult(result);
      renderBookings(); // re-render from frozen data: proves bookings are unchanged (T8)
    });
  });
})();
