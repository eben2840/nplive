// Languages of the site. English is written in the pages themselves; every other language is a
// dictionary in /i18n/<code>.js keyed by the English text, so pages carry no translation markup.
// A saved choice wins, then ?lang=, then the browser's language. Load this first in <head>.
(function () {
  var LANGS = [{ code: 'en', label: 'EN', locale: 'en-GB' }, { code: 'de', label: 'DE', locale: 'de-DE' }];
  var STORE = 'np-lang';
  var INLINE = /^(A|B|BR|EM|I|SMALL|SPAN|STRONG|SUB|SUP)$/;
  var SKIP = /^(CODE|INPUT|NOSCRIPT|SCRIPT|SELECT|STYLE|SVG|TEXTAREA)$/;
  var ATTRS = ['alt', 'aria-label', 'placeholder', 'title'];
  var dictionaries = {};
  var has = function (map, key) { return Object.prototype.hasOwnProperty.call(map, key); };
  var norm = function (text) { return text.replace(/\s+/g, ' ').trim(); };
  var find = function (code) { return LANGS.filter(function (l) { return l.code === code; })[0]; };
  var save = function (code) { try { localStorage.setItem(STORE, code); } catch (_) { /* private mode */ } };
  var setText = function (node) { // keeps the spaces around the text
    return function (v) { node.nodeValue = node.nodeValue.match(/^\s*/)[0] + v + node.nodeValue.match(/\s*$/)[0]; };
  };
  function saved() { try { return find(localStorage.getItem(STORE)); } catch (_) { return null; } }
  function browser() {
    return (navigator.languages || [navigator.language || '']).map(function (l) {
      return find(String(l).slice(0, 2).toLowerCase());
    }).filter(Boolean)[0];
  }
  var asked = find(new URLSearchParams(location.search).get('lang'));
  if (asked) save(asked.code);
  var current = asked || saved() || browser() || LANGS[0], lang = current.code;
  // For text that scripts draw: t('Sold out'), t('Booking {number}', { number: n }).
  function t(text, vars) {
    var words = dictionaries[lang] || {}, out = lang !== 'en' && has(words, text) ? words[text] : text;
    return out.replace(/\{(\w+)\}/g, function (all, name) { return vars && has(vars, name) ? vars[name] : all; });
  }

  // Text mixed only with inline tags (a heading with one coloured word) is one phrase, so a translation may reorder it.
  function isPhrase(node) {
    var text = false;
    for (var c = node.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3 && c.nodeValue.trim()) text = true;
      if (c.nodeType === 1 && !INLINE.test(c.nodeName.toUpperCase())) return false;
    }
    return text;
  }

  // Calls visit(key, set) for the title, description and every phrase, text and attribute in the
  // body; a phrase that visit takes (returns true) is not split further.
  function each(visit) {
    visit(norm(document.title), function (v) { document.title = v; });
    var about = document.querySelector('meta[name="description"]');
    if (about) visit(norm(about.content), function (v) { about.content = v; });
    for (var stack = [document.body]; stack.length;) {
      var node = stack.pop();
      if (SKIP.test(node.nodeName.toUpperCase()) || node.hasAttribute('data-no-i18n')) continue;
      ATTRS.forEach(function (name) {
        var value = node.getAttribute(name);
        if (value) visit(norm(value), function (v) { node.setAttribute(name, v); });
      });
      if (isPhrase(node) && visit(norm(node.innerHTML), function (v) { node.innerHTML = v; })) continue;
      for (var c = node.lastChild; c; c = c.previousSibling) {
        if (c.nodeType === 1) stack.push(c);
        else if (c.nodeType === 3 && c.nodeValue.trim()) visit(norm(c.nodeValue), setText(c));
      }
    }
  }

  // A new choice reloads the page, so everything, also what scripts draw, starts in that language.
  function choose(code) {
    var url = new URL(location.href); save(code);
    if (!url.searchParams.has('lang')) return location.reload();
    url.searchParams.delete('lang'); location.replace(url.href);
  }
  function switcher(bar) {
    var box = document.createElement('div');
    box.className = 'lang'; box.setAttribute('role', 'group'); box.setAttribute('data-no-i18n', '');
    box.setAttribute('aria-label', t('Language'));
    LANGS.forEach(function (l) {
      var button = document.createElement('button');
      button.type = 'button'; button.lang = l.code; button.textContent = l.label;
      button.setAttribute('aria-pressed', String(l.code === lang));
      button.addEventListener('click', function () { if (l.code !== lang) choose(l.code); });
      box.append(button);
    });
    bar.append(box);
  }

  document.documentElement.lang = lang;
  document.addEventListener('DOMContentLoaded', function () {
    var words = dictionaries[lang] || {}, bar = document.querySelector('.top .bar');
    try {
      if (lang !== 'en') each(function (key, set) { return has(words, key) && (set(words[key]), true); });
      if (bar) switcher(bar);
    } finally { document.documentElement.classList.remove('i18n-wait'); }
  });
  if (lang !== 'en') document.documentElement.classList.add('i18n-wait'); // hidden until translated
  window.NPI18N = {
    lang: lang, locale: current.locale, t: t,
    add: function (code, words) { dictionaries[code] = words; },
    // Every key this page looks up, to check that a dictionary is complete.
    collect: function () { var keys = []; each(function (key) { keys.push(key); return true; }); return keys; }
  };
})();
