/* ============================================================================
   ASTRA-TRIO Dependency-Free SVG Charts
   Sparklines, momentum bars, and category donut chart (works fully offline).
   ============================================================================ */

(function () {
  window.AstraTrio = window.AstraTrio || {};
  var utils = window.AstraTrio.utils;

  var PALETTE = ['#d9483b', '#0d9468', '#d97706', '#be185d', '#65a30d', '#a21caf'];

  function renderSparkline(values, idSuffix) {
    var data = Array.isArray(values) && values.length > 1 ? values : [30, 45, 42, 60, 72];
    var width = 220;
    var height = 44;
    var pad = 4;
    var min = Math.min.apply(null, data);
    var max = Math.max.apply(null, data);
    var range = max - min || 1;

    var points = data.map(function (val, idx) {
      var x = pad + (idx / (data.length - 1)) * (width - pad * 2);
      var y = height - pad - ((val - min) / range) * (height - pad * 2);
      return { x: x, y: y };
    });

    var linePath = points
      .map(function (p, i) {
        return (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ',' + p.y.toFixed(1);
      })
      .join(' ');

    var areaPath =
      linePath +
      ' L' +
      points[points.length - 1].x.toFixed(1) +
      ',' +
      height +
      ' L' +
      points[0].x.toFixed(1) +
      ',' +
      height +
      ' Z';

    var gradId = 'sparkGrad-' + utils.escapeHtml(idSuffix || Math.random().toString(36).slice(2, 7));
    var last = points[points.length - 1];

    return (
      '<svg class="trend-sparkline" viewBox="0 0 ' +
      width +
      ' ' +
      height +
      '" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="' +
      gradId +
      '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#d9483b" stop-opacity="0.32" />' +
      '<stop offset="100%" stop-color="#d97706" stop-opacity="0.02" />' +
      '</linearGradient>' +
      '</defs>' +
      '<path d="' +
      areaPath +
      '" fill="url(#' +
      gradId +
      ')" />' +
      '<path d="' +
      linePath +
      '" fill="none" stroke="#d9483b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />' +
      '<circle cx="' +
      last.x.toFixed(1) +
      '" cy="' +
      last.y.toFixed(1) +
      '" r="3.4" fill="#d97706" stroke="#fff" stroke-width="1.4" />' +
      '</svg>'
    );
  }

  function renderDonut(items) {
    var counts = {};
    items.forEach(function (item) {
      var cat = item.category || 'Other';
      counts[cat] = (counts[cat] || 0) + 1;
    });

    var entries = Object.keys(counts)
      .map(function (k) {
        return { label: k, value: counts[k] };
      })
      .sort(function (a, b) {
        return b.value - a.value;
      });

    var total = entries.reduce(function (sum, e) {
      return sum + e.value;
    }, 0) || 1;

    var size = 148;
    var stroke = 20;
    var radius = (size - stroke) / 2;
    var circumference = 2 * Math.PI * radius;
    var offset = 0;

    var segments = entries
      .map(function (entry, idx) {
        var frac = entry.value / total;
        var dash = frac * circumference;
        var color = PALETTE[idx % PALETTE.length];
        var seg =
          '<circle cx="' +
          size / 2 +
          '" cy="' +
          size / 2 +
          '" r="' +
          radius +
          '" fill="none" stroke="' +
          color +
          '" stroke-width="' +
          stroke +
          '" stroke-dasharray="' +
          dash.toFixed(2) +
          ' ' +
          (circumference - dash).toFixed(2) +
          '" stroke-dashoffset="' +
          (-offset).toFixed(2) +
          '" transform="rotate(-90 ' +
          size / 2 +
          ' ' +
          size / 2 +
          ')" />';
        offset += dash;
        return seg;
      })
      .join('');

    var legend = entries
      .map(function (entry, idx) {
        var pct = Math.round((entry.value / total) * 100);
        return (
          '<div class="legend-item">' +
          '<span class="legend-left"><span class="legend-swatch" style="background:' +
          PALETTE[idx % PALETTE.length] +
          '"></span><span>' +
          utils.escapeHtml(entry.label) +
          '</span></span>' +
          '<strong class="text-xs">' +
          pct +
          '%</strong></div>'
        );
      })
      .join('');

    return (
      '<div class="donut-layout">' +
      '<svg width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 ' +
      size +
      ' ' +
      size +
      '" role="img" aria-label="Category distribution chart">' +
      '<circle cx="' +
      size / 2 +
      '" cy="' +
      size / 2 +
      '" r="' +
      radius +
      '" fill="none" stroke="var(--bg-subtle)" stroke-width="' +
      stroke +
      '" />' +
      segments +
      '<text x="50%" y="48%" text-anchor="middle" dominant-baseline="central" fill="var(--text-primary)" font-family="var(--font-display)" font-size="22" font-weight="800">' +
      entries.length +
      '</text>' +
      '<text x="50%" y="63%" text-anchor="middle" dominant-baseline="central" fill="var(--text-muted)" font-size="11" font-weight="600">categories</text>' +
      '</svg>' +
      '<div class="donut-legend">' +
      legend +
      '</div></div>'
    );
  }

  function renderMomentumBars(trends) {
    return (
      '<div class="trend-bar-list">' +
      trends
        .slice(0, 6)
        .map(function (t) {
          return (
            '<div class="trend-bar-row">' +
            '<div class="trend-bar-label-row">' +
            '<span class="font-semibold">' +
            utils.escapeHtml(t.topic) +
            '</span>' +
            '<span class="text-xs text-muted">' +
            t.momentum +
            '/100 · <span class="text-success font-semibold">' +
            utils.escapeHtml(t.changePct) +
            '</span></span>' +
            '</div>' +
            '<div class="trend-bar-track">' +
            '<div class="trend-bar-fill" style="width:' +
            Math.max(8, Math.min(100, t.momentum)) +
            '%"></div>' +
            '</div></div>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  window.AstraTrio.charts = {
    renderSparkline: renderSparkline,
    renderDonut: renderDonut,
    renderMomentumBars: renderMomentumBars
  };
})();
