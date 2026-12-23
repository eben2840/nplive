// The one site footer. Every page has an empty <footer class="foot wrap" data-site-footer> and loads
// this file, so the footer links are kept here and nowhere else.
(function () {
  var PAGES = [['/how-it-works/', 'How it works'], ['/features/', 'Features'], ['/check-in/', 'Check-in'],
               ['/who-its-for/', "Who's it for"], ['/pricing/', 'Pricing'], ['/about/', 'About us'],
               ['/events/', 'Events']];
  var SOCIAL = [['https://www.instagram.com/newproject.np', 'Instagram'],
                ['https://www.tiktok.com/@newproject.np', 'TikTok'],
                ['https://www.youtube.com/@newproject.np', 'YouTube']];

  function links(list) {
    return list.map(function (item) { return '<a href="' + item[0] + '">' + item[1] + '</a>'; }).join('');
  }

  // Loaded with defer, so the page is parsed and the footer is already there.
  document.querySelectorAll('[data-site-footer]').forEach(function (footer) {
    footer.innerHTML = '<a class="brand" href="/"><img src="/booking/app-icon.png" alt="">NP App</a>' +
      '<nav aria-label="Footer">' + links(PAGES) + links(SOCIAL) + '</nav>';
  });
})();
