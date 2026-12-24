// The creatives form: saves one row in the NP database's creative_leads table. Plain fetch, no
// library; the key is the public one the app also uses, and the database rules only allow adding
// a row, never reading. All text is set with textContent, never as HTML.
(function () {
  var URL_ = 'https://dcnnaoygtxswlhctyktc.supabase.co/rest/v1/creative_leads';
  var KEY = 'sb_publishable_T-0xOKcMcfv7LaElPlf_MQ__IUyoF64';
  var t = window.NPI18N.t;
  var $ = function (id) { return document.getElementById(id); };
  var val = function (id) { return $(id).value.trim(); };
  var form = $('cr-form');
  // i18n.js leaves form fields alone, so the example text and the two lists are translated here.
  $('cr-link').placeholder = t($('cr-link').placeholder);
  function fill(id, names) {
    var shown = names.map(function (name) { return [name, t(name)]; }).sort(function (a, b) {
      return a[1].localeCompare(b[1], window.NPI18N.locale);
    });
    [['', t('Please choose…')]].concat(shown, [['Other', t('Other')]]).forEach(function (pair) {
      var option = document.createElement('option');
      option.value = pair[0]; option.textContent = pair[1]; $(id).append(option);
    });
  }
  fill('cr-craft', window.NPCreativeOptions.crafts);
  fill('cr-city', window.NPCreativeOptions.cities);

  function problem() {
    if (!val('cr-name') || !val('cr-craft') || !val('cr-city')) return 'Please fill in name, what you do and city.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('cr-email'))) return 'Please enter a valid email address.';
    if (val('cr-link') && !/^https?:\/\/\S+$/i.test(val('cr-link'))) return 'The link must start with https://';
    return '';
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var button = form.querySelector('button'), wrong = problem();
    $('cr-err').textContent = wrong ? t(wrong) : '';
    if (wrong) return;
    button.disabled = true;
    try {
      var res = await fetch(URL_, {
        method: 'POST',
        headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({
          name: val('cr-name'), email: val('cr-email'), craft: val('cr-craft'), city: val('cr-city'),
          link: val('cr-link') || null, note: val('cr-note') || null, locale: window.NPI18N.lang
        })
      });
      if (!res.ok) throw new Error(String(res.status));
      form.hidden = true; $('cr-done').hidden = false;
    } catch (_) {
      $('cr-err').textContent = t('Something went wrong. Please try again.');
      button.disabled = false;
    }
  });
})();
