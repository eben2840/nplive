// The one site footer. Every page has an empty <footer class="site-foot" data-site-footer> and loads
// this file, so the footer content is kept here and nowhere else.
(function () {
  var COLUMNS = [
    ['Events', [['/events/', 'Find events'], ['/how-it-works/', 'How it works'], ['/who-its-for/', "Who's it for"],
                ['/creatives/', 'For creatives']]],
    ['For organizers', [['/how-it-works/#host', 'Host your own event'], ['/features/', 'Features'],
                        ['/check-in/', 'Check-in'], ['/pricing/', 'Pricing']]],
    ['NP App', [['/about/', 'About us'], ['https://apps.apple.com/app/id6808212163', 'Download for iPhone'],
                ['/download/np-app.apk', 'Download for Android']]]
  ];
  var ICONS = {
    Instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" ' +
               'height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" ' +
               'stroke="none"/></svg>',
    TikTok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-' +
            '2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6z"/></svg>',
    YouTube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2.5" y="5.5" width="19" ' +
             'height="13" rx="4"/><path d="M10 9.2l5 2.8-5 2.8z" fill="currentColor" stroke="none"/></svg>'
  };
  var SOCIAL = [['https://www.instagram.com/newproject.np', 'Instagram'], ['https://www.tiktok.com/@newproject.np', 'TikTok'],
                ['https://www.youtube.com/@newproject.np', 'YouTube']];

  function column(col) {
    var items = col[1].map(function (link) {
      var file = /\.apk$/.test(link[0]) ? ' download' : '';
      return '<li><a href="' + link[0] + '"' + file + '>' + link[1] + '</a></li>';
    }).join('');
    return '<div><h3>' + col[0] + '</h3><ul>' + items + '</ul></div>';
  }

  function icon(link) {
    return '<a href="' + link[0] + '" aria-label="' + link[1] + '">' + ICONS[link[1]] + '</a>';
  }

  var html = '<div class="wrap"><div class="foot-top"><div>' +
    '<a class="brand" href="/"><img src="/booking/app-icon.png" alt="">NP App</a>' +
    '<p class="foot-title">Art and creativity,<br>all in one place.</p>' +
    '<h3>Stay in the know</h3><div class="foot-icons">' + SOCIAL.map(icon).join('') + '</div></div>' +
    '<nav class="foot-nav" aria-label="Footer">' + COLUMNS.map(column).join('') + '</nav></div>' +
    '<div class="foot-bottom"><p>© ' + new Date().getFullYear() + ' New Project</p><nav class="foot-legal" aria-label="Legal">' +
    '<a href="/impressum/">Legal notice</a><a href="/privacy/">Privacy policy</a><a href="#">Back to top ↑</a></nav></div></div>';

  // Loaded with defer, so the page is parsed and the footer is already there.
  document.querySelectorAll('[data-site-footer]').forEach(function (footer) { footer.innerHTML = html; });
})();
