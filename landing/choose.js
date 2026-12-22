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
    // Four steps: the clicked step lights up and the phone fades to that step's screen.
    var shot = document.getElementById('shot');
    var steps = document.querySelectorAll('.step[data-shot]');
    steps.forEach(function (step) {
      step.addEventListener('click', function () {
        steps.forEach(function (other) { other.classList.toggle('on', other === step); });
        shot.classList.add('fade');
        setTimeout(function () { shot.src = step.dataset.shot; shot.classList.remove('fade'); }, 250);
      });
    });
  });
})();
