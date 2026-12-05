// Fills the "what this page can see" panel. Everything is read and shown on the visitor's device; nothing is sent.
(function () {
  var ua = navigator.userAgent;
  function set(id, text) { var el = document.getElementById(id); if (el) el.textContent = text || 'Hidden'; }
  function version(re) { var m = ua.match(re); return m ? ' ' + m[1] : ''; }

  var browser =
    /Edg(A|iOS)?\//.test(ua) ? 'Edge' + version(/Edg(?:A|iOS)?\/(\d+)/) :
    /OPR\//.test(ua) ? 'Opera' + version(/OPR\/(\d+)/) :
    /SamsungBrowser\//.test(ua) ? 'Samsung Internet' + version(/SamsungBrowser\/(\d+)/) :
    /(Firefox|FxiOS)\//.test(ua) ? 'Firefox' + version(/(?:Firefox|FxiOS)\/(\d+)/) :
    /(Chrome|CriOS)\//.test(ua) ? 'Chrome' + version(/(?:Chrome|CriOS)\/(\d+)/) :
    /Safari\//.test(ua) ? 'Safari' + version(/Version\/(\d+)/) : 'Unknown browser';

  var system =
    /Android/.test(ua) ? (/Mobile/.test(ua) ? 'Android phone' : 'Android tablet') :
    /iPhone/.test(ua) ? 'iPhone' :
    /iPad/.test(ua) ? 'iPad' :
    /Windows/.test(ua) ? 'Windows computer' :
    /Mac OS X/.test(ua) ? 'Mac' :
    /Linux/.test(ua) ? 'Linux computer' : 'Unknown device';

  var zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' '); } catch (e) {}

  var language = navigator.language || '';
  try { language = new Intl.DisplayNames(['en'], { type: 'language' }).of(language); } catch (e) {}

  set('pk-browser', browser);
  set('pk-system', system);
  set('pk-zone', zone);
  set('pk-lang', language);
  set('pk-screen', screen.width + ' x ' + screen.height);
  set('pk-ua', ua);
})();
