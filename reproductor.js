/* Reproductor flotante de YouTube (esquina inferior derecha).
   - Empieza a reproducirse al abrir la página. Los navegadores solo permiten
     la reproducción automática sin sonido, así que arranca silenciado y activa
     el sonido en cuanto la persona toca o escribe algo en la página.
   - Vuelve a reproducirse cuando la persona empieza a editar un CV
     (y reaparece una vez si lo había cerrado).
   - La X lo cierra. */
(function () {
  var VIDEO_ID = 'L6MqX3VgNxw';
  var player = null, ready = false, closed = false, reabierto = false, sonidoActivado = false;

  var css = document.createElement('style');
  css.textContent =
    '.micv-yt{position:fixed;right:16px;bottom:16px;z-index:9999;width:320px;max-width:calc(100vw - 32px);' +
    'background:#000;border-radius:12px;overflow:hidden;box-shadow:0 10px 30px -8px rgba(0,0,0,.45)}' +
    '.micv-yt[hidden]{display:none}' +
    '.micv-yt-video{position:relative;width:100%;padding-top:56.25%}' +
    '.micv-yt-video>div,.micv-yt-video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}' +
    '.micv-yt-cerrar{position:absolute;top:6px;right:6px;z-index:2;width:30px;height:30px;border-radius:50%;' +
    'border:0;background:rgba(0,0,0,.7);color:#fff;font:700 18px/30px Arial,sans-serif;cursor:pointer;padding:0}' +
    '.micv-yt-cerrar:hover{background:#000}.micv-yt-cerrar:focus-visible{outline:3px solid #fff}' +
    '@media(max-width:680px){.micv-yt{width:220px;bottom:72px;right:10px}}' +
    '@media print{.micv-yt{display:none!important}}';
  document.head.appendChild(css);

  var caja = document.createElement('div');
  caja.className = 'micv-yt';
  caja.innerHTML = '<button type="button" class="micv-yt-cerrar" aria-label="Cerrar video">×</button>' +
    '<div class="micv-yt-video"><div id="micvYtPlayer"></div></div>';
  document.body.appendChild(caja);

  caja.querySelector('.micv-yt-cerrar').addEventListener('click', function (e) {
    e.stopPropagation();
    closed = true;
    caja.hidden = true;
    if (ready) player.pauseVideo();
  });

  function reproducir() {
    if (!ready || closed) return;
    if (sonidoActivado) player.unMute();
    player.playVideo();
  }

  // Primer toque o tecla en la página: el navegador ya permite el sonido.
  function activarSonido() {
    if (sonidoActivado) return;
    sonidoActivado = true;
    reproducir();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, activarSonido, { capture: true, once: true });
  });

  // Al empezar a editar un CV: reproducir de nuevo (y mostrarlo una vez si estaba cerrado).
  function empezoAEditar() {
    if (closed && !reabierto) {
      reabierto = true;
      closed = false;
      caja.hidden = false;
    }
    reproducir();
  }
  var form = document.getElementById('form');
  if (form) form.addEventListener('focusin', empezoAEditar);
  var grid = document.getElementById('templateGrid');
  if (grid) grid.addEventListener('click', function (e) {
    if (e.target.closest('[data-template]')) empezoAEditar();
  });

  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player('micvYtPlayer', {
      videoId: VIDEO_ID,
      playerVars: { autoplay: 1, mute: 1, playsinline: 1, rel: 0 },
      events: {
        onReady: function (e) {
          ready = true;
          e.target.mute();
          if (!closed) e.target.playVideo();
          if (sonidoActivado) reproducir();
        }
      }
    });
  };
  var api = document.createElement('script');
  api.src = 'https://www.youtube.com/iframe_api';
  api.async = true;
  document.head.appendChild(api);
})();
