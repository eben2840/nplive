// Booking flow on every device: reserve a free / pay-at-door ticket for ?id= with the app's
// fn_create_booking after a 6-digit email code. event.js draws the event and its ticket rows.
// Plain fetch to Supabase, no library or CDN; token kept in memory only, logged out after
// booking; all text set with textContent, never as HTML.
(function () {
  if (window.top !== window.self) { document.body.hidden = true; return; } // refuse to be framed
  var $ = function (id) { return document.getElementById(id); };
  // The app box waits for the event, so the page never shows it alone first.
  function settle() { $('loading').hidden = true; $('app').hidden = false; }

  var BASE = 'https://dcnnaoygtxswlhctyktc.supabase.co';
  var KEY = 'sb_publishable_T-0xOKcMcfv7LaElPlf_MQ__IUyoF64'; // public key, same as in the app; the database rules protect the data
  var ERRORS = {
    ALREADY_BOOKED: 'You already have a ticket for this event.',
    CAPACITY_EXCEEDED: 'Sorry, this ticket is sold out.',
    EVENT_NOT_BOOKABLE: 'Booking is closed for this event.',
    DEADLINE_PASSED: 'Booking is closed for this event.',
    SALES_CLOSED: 'Sales for this ticket have ended.',
    ACCESS_CODE_INVALID: 'Wrong access code.'
  };
  var t = window.NPI18N.t;
  var eventId = new URLSearchParams(location.search).get('id') || '';
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(eventId)) return settle(); // no event: only the app box
  var val = function (id) { return $(id).value.trim(); };

  async function api(path, body, token) {
    var headers = { apikey: KEY, 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    var res = await fetch(BASE + path, { method: body ? 'POST' : 'GET', headers: headers,
      body: body ? JSON.stringify(body) : undefined });
    var data = await res.json().catch(function () { return null; });
    if (!res.ok) throw new Error((data && (data.message || data.msg)) || String(res.status));
    return data;
  }

  function fail(message, button) {
    $('wb-err').textContent = message; if (button) button.disabled = false;
  }

  function messageOf(error) {
    var code = Object.keys(ERRORS).find(function (k) { return error.message.indexOf(k) >= 0; });
    return t(code ? ERRORS[code] : 'Something went wrong. Please try again.');
  }

  var token = null; // signed in only between the email code and the booking

  async function reserve(button) {
    var type = document.querySelector('input[name="wb-type"]:checked');
    try {
      var booking = await api('/rest/v1/rpc/fn_create_booking', {
        p_event_id: eventId, p_ticket_type_id: type.value, p_quantity: 1,
        p_first_name: val('wb-first'), p_last_name: val('wb-last'),
        p_attendees: [{ first_name: val('wb-first'), last_name: val('wb-last') }], p_marketing_opt_in: false,
        p_access_code: type.dataset.private ? val('wb-access') : null
      }, token);
      $('wb-form').hidden = $('wb-code').hidden = true;
      $('wb-done').hidden = false;
      $('wb-done').textContent = t('You are booked! Booking {number}. Your ticket is on its way to your email.',
        { number: booking.booking_number });
    } catch (error) {
      fail(messageOf(error), button);
      if (error.message.indexOf('ACCESS_CODE_INVALID') >= 0) { // back to the form to fix the code
        var again = $('wb-form').querySelector('button');
        again.textContent = t('Reserve'); again.disabled = false;
        $('wb-code').hidden = true; $('wb-form').hidden = false; $('wb-access').focus();
        return; // stays signed in, so no second email code is needed
      }
    }
    api('/auth/v1/logout', {}, token).catch(function () {}); token = null;
  }

  $('wb-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    var button = e.submitter; button.disabled = true; fail('');
    if (token) return reserve(button); // email already confirmed, only the access code was wrong
    try {
      await api('/auth/v1/otp', { email: val('wb-email'), create_user: true,
        data: { first_name: val('wb-first'), last_name: val('wb-last') } });
    } catch (_) { return fail(t('Could not send the code. Wait a minute and try again.'), button); }
    $('wb-sent').textContent = t('Enter the 6-digit code we sent to {email}.', { email: val('wb-email') });
    $('wb-form').hidden = true;
    $('wb-code').hidden = false; $('wb-otp').focus();
  });

  $('wb-code').addEventListener('submit', async function (e) {
    e.preventDefault();
    var button = e.submitter; button.disabled = true; fail('');
    try {
      token = (await api('/auth/v1/verify', { type: 'email', email: val('wb-email'), token: val('wb-otp') })).access_token;
    } catch (_) { return fail(t('Wrong or expired code.'), button); }
    await reserve(button);
  });

  window.NP = { $: $, api: api, eventId: eventId, settle: settle }; // for event.js
})();
