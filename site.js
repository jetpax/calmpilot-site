// The page's slideshows (tools/site_slides.py writes them: the reader itself in the hero, its apps
// in the Apps section), each by itself: one slide every 7 s, slowly, while it is on screen. The
// first frame is in the page; each of the others loads a slide ahead of being shown. The arrows
// step through and it carries on from there; the middle button stops and starts it. Under reduced
// motion it still moves on, without the fade.
document.querySelectorAll('.hs').forEach((box) => {
  const slides = [...box.querySelectorAll('.hs-slide')]
  const caption = box.querySelector('.hs-caption')
  const count = box.querySelector('.hs-count')
  const pause = box.querySelector('.hs-pause')
  let at = 0, playing = true, seen = true, timer = null

  const load = i => { const img = slides[i % slides.length].querySelector('img'); if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src } }
  const show = i => {
    at = (i + slides.length) % slides.length
    load(at); load(at + 1)
    slides.forEach((s, n) => { s.classList.toggle('hs-on', n === at); s.setAttribute('aria-hidden', n === at ? 'false' : 'true') })
    caption.textContent = slides[at].dataset.caption
    caption.classList.remove('hs-fade'); void caption.offsetWidth; caption.classList.add('hs-fade')
    count.textContent = `${at + 1} / ${slides.length}`
  }
  const run = () => {
    clearInterval(timer); timer = null
    if (playing && seen && !document.hidden) timer = setInterval(() => show(at + 1), 7000)
    box.classList.toggle('hs-paused', !playing)
    pause.setAttribute('aria-label', playing ? 'Pause' : 'Play')
    // Read out only when someone is stepping through, not every 7 s
    caption.setAttribute('aria-live', playing ? 'off' : 'polite')
  }

  box.querySelector('.hs-prev').onclick = () => { show(at - 1); run() }
  box.querySelector('.hs-next').onclick = () => { show(at + 1); run() }
  pause.onclick = () => { playing = !playing; if (playing) show(at + 1); run() }
  // The slide after the one showing is fetched once the show is on screen, not before
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) load(at + 1); run() }).observe(box)
  document.addEventListener('visibilitychange', run)
  box.querySelector('.hs-controls').hidden = false
  run()
})
