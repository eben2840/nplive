// Shared by every page: the "Menu" button on phones, the features filter and the pricing
// calculator. Each part only runs where its elements exist.
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var top = document.querySelector('.top'), menu = document.querySelector('.menu-btn');
    if (menu) menu.addEventListener('click', function () {
      menu.setAttribute('aria-expanded', String(top.classList.toggle('open')));
    });

    // Features: a filter pill shows only the cards of its group ("all" shows every card).
    var pills = document.querySelectorAll('.filters button');
    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        pills.forEach(function (other) { other.classList.toggle('on', other === pill); });
        document.querySelectorAll('.cards .card[data-group]').forEach(function (card) {
          card.hidden = pill.dataset.group !== 'all' && card.dataset.group !== pill.dataset.group;
        });
      });
    });

    // Pricing: price × guests; NP takes nothing, so the organizer keeps all of it.
    var price = document.getElementById('price'), guests = document.getElementById('guests');
    if (!price || !guests) return;
    var money = new Intl.NumberFormat(window.NPI18N.locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
    var euro = function (n) { return money.format(n); };
    function update() {
      var total = Number(price.value) * Number(guests.value);
      document.getElementById('price-out').textContent = euro(Number(price.value));
      document.getElementById('guests-out').textContent = guests.value;
      document.getElementById('gross').textContent = euro(total);
      document.getElementById('keep').textContent = euro(total);
    }
    price.addEventListener('input', update);
    guests.addEventListener('input', update);
    update();
  });
})();
