/* Yumi · web de presentación. Sin dependencias: el scroll mueve variables de CSS y site.css hace el resto. */
(function () {
  'use strict'
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)) }
  var clamp = function (n, a, b) { return Math.min(b, Math.max(a, n)) }

  /* Precios: funciona siempre, con o sin animaciones */
  var period = document.querySelector('[data-period]')
  period.addEventListener('pick', function (e) {
    $$('[data-mes]').forEach(function (n) { n.textContent = n.dataset[e.detail.value] })
  })

  /* Conversación */
  var log = document.querySelector('.y-chat ol')
  var samples = $$('.y-chat template').map(function (t) { return { q: t.dataset.q, a: t.innerHTML } })
  var busy = false, queue = [], touched = false
  function bubble(who, html) {
    var li = document.createElement('li'), b = document.createElement('div')
    b.className = 'y-bub y-bub--' + who; b.innerHTML = html; li.className = 'is-new'; li.appendChild(b); log.appendChild(li)
    while (log.children.length > 8) log.firstElementChild.remove()
    return b
  }
  function say(i) {
    if (busy) { queue = [i]; return }
    busy = true
    var s = samples[i], mine = bubble('me', ''), n = 0
    var done = function () { busy = false; if (queue.length) setTimeout(function () { if (queue.length) say(queue.shift()) }, calm ? 0 : 1300) }
    if (calm) { mine.textContent = s.q; bubble('yumi', s.a); done(); return }
    ;(function type() {
      mine.textContent = s.q.slice(0, ++n)
      if (n < s.q.length) { setTimeout(type, 26); return }
      setTimeout(function () {
        var b = bubble('yumi', '<span class="y-type"><i></i><i></i><i></i></span>')
        setTimeout(function () { b.innerHTML = s.a; done() }, 750)
      }, 250)
    })()
  }
  $$('[data-say]').forEach(function (b) { b.addEventListener('click', function () { if (!touched) { touched = true; queue = [] } say(+b.dataset.say) }) })

  if (calm || !('IntersectionObserver' in window)) return
  document.documentElement.classList.add('y-live')

  log.textContent = ''
  var chatSeen = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return
    chatSeen.disconnect()
    if (!touched) { queue = [1, 2, 3]; say(0) }
  }, { threshold: 0.35 })
  chatSeen.observe(log.parentElement)

  /* Palabra que rota en la portada: da dos vueltas y se queda en "de los dos" */
  var rot = document.querySelector('.y-rot'), words = $$('span', rot), at = 0, left = words.length * 2
  var spin = setInterval(function () {
    if (document.hidden) return
    rot.classList.add('is-live')
    var prev = words[at]; at = (at + 1) % words.length
    words.forEach(function (w) { w.classList.remove('is-out') })
    prev.classList.remove('is-on'); prev.classList.add('is-out'); words[at].classList.add('is-on')
    if (--left === 0) clearInterval(spin)
  }, 2200)

  /* Qué hace: qué tema está en el centro */
  var caps = $$('.y-cap'), shots = $$('.y-caps__phone img')
  var capOn = -1
  var pickCap = function (i) { if (i === capOn) return; capOn = i; caps.forEach(function (c, j) { c.classList.toggle('is-on', i === j) }); shots.forEach(function (s, j) { s.classList.toggle('is-on', i === j) }) }
  pickCap(0)

  /* Texto que se enciende palabra por palabra */
  $$('.y-lit').forEach(function (p) {
    p.innerHTML = p.textContent.trim().split(/\s+/).map(function (w) { return '<span>' + w + '</span>' }).join(' ')
  })

  /* Motor de scroll: una sola lectura por cuadro, y solo de lo que está cerca de la pantalla */
  $$('.y-scene').forEach(function (s) { s.classList.add('is-live') })
  var items = $$('[data-p]').map(function (el) { return { el: el, kind: el.dataset.p, near: false, last: null, lit: $$('.y-lit > span', el) } })
  var near = new IntersectionObserver(function (es) { es.forEach(function (e) { items.forEach(function (i) { if (i.el === e.target) i.near = e.isIntersecting }) }); ask() }, { rootMargin: '25% 0px' })
  items.forEach(function (i) { near.observe(i.el) })
  var bar = document.querySelector('.y-progress'), pending = false
  function ask() { if (!pending) { pending = true; requestAnimationFrame(tick) } }
  function tick() {
    pending = false
    var vh = window.innerHeight, max = document.documentElement.scrollHeight - vh
    var reads = items.filter(function (i) { return i.near }).map(function (i) { return [i, i.el.getBoundingClientRect()] })
    bar.style.setProperty('--p', max > 0 ? (window.scrollY / max).toFixed(4) : 0)
    reads.forEach(function (r) {
      var i = r[0], b = r[1], v
      if (i.kind === 'caps') {
        var best = 0, gap = Infinity
        caps.forEach(function (c, n) { var k = c.getBoundingClientRect(), g = Math.abs(k.top + k.height / 2 - vh / 2); if (g < gap) { gap = g; best = n } })
        pickCap(best)
        return
      }
      if (i.kind === 'pin') v = clamp(-b.top / Math.max(1, b.height - vh), 0, 1)
      else if (i.kind === 'enter') v = clamp((vh - b.top) / (vh * 0.75), 0, 1)
      else if (i.kind === 'top') v = clamp(window.scrollY / (vh * 0.45), 0, 1)
      else v = clamp((b.top + b.height / 2 - vh / 2) / (vh / 2 + b.height / 2), -1, 1)
      v = +v.toFixed(4)
      if (v === i.last) return
      i.last = v
      if (i.lit.length) i.lit.forEach(function (w, n) { w.style.setProperty('--o', clamp(0.18 + (v * 1.25 - n / i.lit.length) * 5, 0.18, 1).toFixed(2)) })
      else i.el.style.setProperty(i.kind === 'drift' ? '--d' : '--p', v)
    })
  }
  window.addEventListener('scroll', ask, { passive: true })
  window.addEventListener('resize', ask)
  ask()
})()
