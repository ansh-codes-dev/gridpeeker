(function () {
  var old = document.getElementById('grid-overlay');
  if (old) {
    if (old.stop) old.stop();
    return;
  }

  var showGrid = true;
  var showFlex = true;
  var showTags = true;
  var showKids = true;
  var waiting = false;

  var c = document.createElement('canvas');
  c.id = 'grid-overlay';
  c.style.position = 'fixed';
  c.style.top = '0';
  c.style.left = '0';
  c.style.width = '100vw';
  c.style.height = '100vh';
  c.style.pointerEvents = 'none';
  c.style.zIndex = '2147483646';
  document.body.appendChild(c);

  var ctx = c.getContext('2d');

  var bar = document.createElement('div');
  bar.id = 'gp-bar';
  bar.style.cssText = 'position:fixed;top:12px;right:12px;z-index:2147483647;background:#181818;color:#eee;border:1px solid #444;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,0.45);padding:8px 10px;width:210px;font:12px monospace;';
    bar.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<b>GridPeeker</b>' +
        '<span>' +
          '<button id="gp-s" title="Move Left/Right" style="background:#333;color:#fff;border:0;border-radius:3px;cursor:pointer;margin-right:4px;">&lt;&gt;</button>' +
          '<button id="gp-m" title="Minimize" style="background:#333;color:#fff;border:0;border-radius:3px;cursor:pointer;margin-right:4px;">-</button>' +
          '<button id="gp-r" title="Refresh (R)" style="background:#333;color:#fff;border:0;border-radius:3px;cursor:pointer;margin-right:4px;">↻</button>' +
          '<button id="gp-x" title="Close (Esc)" style="background:#333;color:#fff;border:0;border-radius:3px;cursor:pointer;">x</button>' +
        '</span>' +
      '</div>' +
      '<div id="gp-body" style="margin-top:6px;">' +
        '<div><label><input type="checkbox" id="gp-g" checked> <span style="color:#ff3b5c">■</span> Grid</label></div>' +
        '<div><label><input type="checkbox" id="gp-f" checked> <span style="color:#00d26a">■</span> Flex</label></div>' +
        '<div><label><input type="checkbox" id="gp-t" checked> Labels</label></div>' +
        '<div><label><input type="checkbox" id="gp-k" checked> Child Boxes</label></div>' +
        '<div style="margin-top:6px;">Opacity <input type="range" id="gp-op" min="0.2" max="1" step="0.1" value="1" style="width:90px;vertical-align:middle;"></div>' +
        '<div id="gp-count" style="margin-top:6px;color:#aaa;font-size:11px;">...</div>' +
      '</div>';
  document.body.appendChild(bar);

  function size() {
    var dpr = window.devicePixelRatio || 1;
    c.width = window.innerWidth * dpr;
    c.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    waiting = false;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    var els = document.body.querySelectorAll('*');
    var gCount = 0;
    var fCount = 0;

    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el === c || el === bar || bar.contains(el)) continue;

      var r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) continue;

      var cs = getComputedStyle(el);
      var d = cs.display;
      var isGrid = d === 'grid' || d === 'inline-grid';
      var isFlex = d === 'flex' || d === 'inline-flex';

      if (isGrid) gCount++;
      if (isFlex) fCount++;

      if (!isGrid && !isFlex) continue;
      if (isGrid && !showGrid) continue;
      if (isFlex && !showFlex) continue;

      var color = isGrid ? '#ff3b5c' : '#00d26a';
      ctx.lineWidth = 1.5;
      ctx.setLineDash(isGrid ? [5, 3] : []);
      ctx.strokeStyle = color;
      ctx.strokeRect(r.left, r.top, r.width, r.height);
      ctx.fillStyle = isGrid ? 'rgba(255, 59, 92, 0.08)' : 'rgba(0, 210, 106, 0.08)';
      ctx.fillRect(r.left, r.top, r.width, r.height);

      if (showKids) {
        ctx.setLineDash([]);
        ctx.lineWidth = 1;
        for (var j = 0; j < el.children.length; j++) {
          var kr = el.children[j].getBoundingClientRect();
          if (kr.width > 0 && kr.height > 0) {
            ctx.strokeRect(kr.left, kr.top, kr.width, kr.height);
          }
        }
      }

      if (showTags && r.width > 45) {
              var gap = cs.gap;
              var gapTxt = (gap && gap !== 'normal' && gap !== '0px') ? ' gap:' + gap : '';
              var extra = '';
              if (isGrid && cs.gridTemplateColumns && cs.gridTemplateColumns !== 'none') {
                var cleaned = cs.gridTemplateColumns.replace(/\[.*?\]/g, '').trim();
                if (cleaned) extra = cleaned.split(/\s+/).length + 'c ';
              }
              if (isFlex && cs.flexWrap === 'wrap') extra = 'wrap ';
              var type = isGrid ? 'grid ' : (cs.flexDirection.indexOf('column') === 0 ? 'flex-col ' : 'flex-row ');
              var label = type + extra + Math.round(r.width) + 'x' + Math.round(r.height) + gapTxt;
        ctx.font = '10px monospace';
        var tw = ctx.measureText(label).width + 6;
        var ty = r.top > 14 ? r.top - 14 : r.top;
        ctx.fillStyle = color;
        ctx.fillRect(r.left, ty, tw, 14);
        ctx.fillStyle = '#111';
        ctx.fillText(label, r.left + 3, ty + 10);
      }
    }

    var info = document.getElementById('gp-count');
if (info) info.textContent = gCount + ' grid | ' + fCount + ' flex (in view)';
  }

  function onScroll() {
    if (!waiting) {
      waiting = true;
      requestAnimationFrame(draw);
    }
  }

  function onResize() {
    size();
    onScroll();
  }

  function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
      var k = e.key.toLowerCase();
      if (e.key === 'Escape') c.stop();
      if (k === 'g') {
        showGrid = !showGrid;
        document.getElementById('gp-g').checked = showGrid;
        onScroll();
      }
      if (k === 'f') {
        showFlex = !showFlex;
        document.getElementById('gp-f').checked = showFlex;
        onScroll();
      }
      if (k === 'l') {
        showTags = !showTags;
        document.getElementById('gp-t').checked = showTags;
        onScroll();
      }
      if (k === 'k') {
        showKids = !showKids;
        document.getElementById('gp-k').checked = showKids;
        onScroll();
      }
      if (k === 'r') draw();
      if (k === 'h') {
            bar.style.display = bar.style.display === 'none' ? 'block' : 'none';
          }
      if (k === '0') {
            c.style.opacity = '1';
            document.getElementById('gp-op').value = '1';
          }
          if (k === 'm') {
            document.getElementById('gp-m').click();
          }
        }

        function onClick() {
            setTimeout(onScroll, 150);
          }

          c.stop = function () {
            window.removeEventListener('scroll', onScroll, true);
            window.removeEventListener('resize', onResize);
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('click', onClick, true);
            c.remove();
            bar.remove();
          };

  document.getElementById('gp-x').onclick = c.stop;
  document.getElementById('gp-r').onclick = draw;
    var onRight = true;
    document.getElementById('gp-s').onclick = function () {
      onRight = !onRight;
      bar.style.right = onRight ? '12px' : 'auto';
      bar.style.left = onRight ? 'auto' : '12px';
    };
    document.getElementById('gp-m').onclick = function () {
      var body = document.getElementById('gp-body');
      var hidden = body.style.display === 'none';
      body.style.display = hidden ? 'block' : 'none';
      this.textContent = hidden ? '-' : '+';
    };
  document.getElementById('gp-g').onchange = function (e) {
    showGrid = e.target.checked;
    onScroll();
  };
  document.getElementById('gp-f').onchange = function (e) {
    showFlex = e.target.checked;
    onScroll();
  };
  document.getElementById('gp-t').onchange = function (e) {
    showTags = e.target.checked;
    onScroll();
  };
  document.getElementById('gp-k').onchange = function (e) {
    showKids = e.target.checked;
    onScroll();
  };
  document.getElementById('gp-op').oninput = function (e) {
    c.style.opacity = e.target.value;
  };

  window.addEventListener('scroll', onScroll, true);
  window.addEventListener('resize', onResize);
  document.addEventListener('keydown', onKey);
  document.addEventListener('click', onClick, true);
  size();
  draw();
})();
