(function () {
  if (document.getElementById('gp-canvas')) return;

  var c = document.createElement('canvas');
  c.id = 'gp-canvas';
  c.style.position = 'fixed';
  c.style.top = '0';
  c.style.left = '0';
  c.style.pointerEvents = 'none';
  c.style.zIndex = '999998';
  document.body.appendChild(c);
  var ctx = c.getContext('2d');

  function size() {
    c.width = window.innerWidth;
    c.height = window.innerHeight;
  }

  function draw() {
    ctx.clearRect(0, 0, c.width, c.height);
    var els = document.body.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el === c) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (r.bottom < 0 || r.top > window.innerheight) continue;
      var d = getComputedStyle(el).display;
      if (d === 'grid' || d === 'inline-grid') {
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 3]);
        ctx.strokeStyle = '#ff3b5c';
        ctx.strokeRect(r.left, r.top, r.width, r.height);
        ctx.fillStyle = 'rgba(255, 59, 92, 0.08)';
        ctx.fillRect(r.left, r.top, r.width, r.height);
      }
    }
  }

  window.addEventListener('scroll', draw, true);
  window.addEventListener('resize', function () { size(); draw(); });

  size();
  draw();
})();
