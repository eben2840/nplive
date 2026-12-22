// "Free or paid" tabs: a tab shows its panel and hides the others. Without this file the
// first panel shows on its own.
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    var tabs = document.querySelectorAll('.choose [role="tab"]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (other) {
          var on = other === tab;
          other.setAttribute('aria-selected', String(on));
          document.getElementById(other.getAttribute('aria-controls')).hidden = !on;
        });
      });
    });
  });
})();
