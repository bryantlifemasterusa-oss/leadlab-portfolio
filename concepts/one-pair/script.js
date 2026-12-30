{
const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

document.documentElement.classList.add('js');

/* 1. The shoe stays on its spot, the places change while you scroll or tap a name. */
const PLACES = [
  ['street', 'Street', 'every event.'], ['office', 'Work', 'work.'], ['airport', 'Travel', 'travel.'], ['match', 'Game day', 'game day.'],
  ['wedding', 'Wedding', 'the wedding.'], ['concert', 'Concert', 'the concert.'], ['beach', 'Beach', 'the beach.'], ['home', 'Home', 'home.']];
const stage = $('.stage'), pin = $('.pin'), win = $('.window'), word = $('#word'), row = $('#places');
row.innerHTML = PLACES.map((p, i) => `<li><button type="button" id="place-${p[0]}" aria-pressed="${!i}">${p[1]}</button></li>`).join('');
win.insertAdjacentHTML('beforeend', PLACES.slice(1).map(p => `<div class="place"><img alt="" width="1080" height="1920" data-src="assets/places/${p[0]}.webp"></div>`).join(''));
const layers = [...win.children], tabs = [...row.querySelectorAll('button')];
let now = 0;
const load = i => { const im = layers[i]?.querySelector('img'); if (im?.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } };
const show = i => {
  if (i === now) return;
  now = i; load(i); load(i + 1);
  layers.forEach((l, k) => l.classList.toggle('on', k <= i));
  tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === i));
  word.textContent = PLACES[i][2];
  const t = tabs[i]; row.scrollTo({ left: t.offsetLeft - row.offsetLeft - 40, behavior: calm ? 'auto' : 'smooth' });
};
const way = () => stage.offsetHeight - pin.offsetHeight, start = () => stage.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(pin).top);
const read = () => { const p = Math.max(0, Math.min(.999, (scrollY - start()) / way())); show(Math.floor(p * PLACES.length)); };
addEventListener('scroll', read, { passive: true });
addEventListener('resize', read);
tabs.forEach((t, i) => t.addEventListener('click', () => scrollTo({ top: start() + way() * (i + .5) / PLACES.length, behavior: 'auto' })));
addEventListener('load', () => { read(); (window.requestIdleCallback || setTimeout)(() => PLACES.forEach((_, i) => load(i))); });

/* 2. Fold the heel: four photos, played forwards or backwards. */
const steps = [...$('#shoe').children], up = $('#up'), down = $('#down'), words = [...$('#states').children];
let at = 0, timer = 0, touched = false;
const fold = to => {
  up.setAttribute('aria-pressed', to === 0); down.setAttribute('aria-pressed', to === 3);
  words.forEach((w, k) => w.classList.toggle('off', (k === 0) !== (to === 0)));
  clearInterval(timer);
  const go = () => { if (at === to) return clearInterval(timer); at += Math.sign(to - at); steps.forEach((s, k) => s.hidden = k !== at); };
  if (calm) { at = to; steps.forEach((s, k) => s.hidden = k !== at); } else { go(); timer = setInterval(go, 75); }
};
up.addEventListener('click', () => { touched = true; fold(0); });
down.addEventListener('click', () => { touched = true; fold(3); });
const heelSeen = new IntersectionObserver(e => { if (e[0].isIntersecting) { heelSeen.disconnect(); if (!calm) setTimeout(() => touched || fold(3), 900); } }, { threshold: .6 });
heelSeen.observe($('#shoe'));

/* 3. The suitcase film plays when it is on screen, and the list follows it. */
const film = $('#trip'), items = [...$('#list').children], out = [2, 2.5, 3, 3.5, 4];
if (!calm) {
  film.controls = false;
  const seen = new IntersectionObserver(e => e[0].isIntersecting ? film.play().catch(() => film.controls = true) : film.pause(), { threshold: .3 });
  seen.observe(film);
}
film.addEventListener('timeupdate', () => out.forEach((t, i) => items[i].classList.toggle('gone', film.currentTime >= t - .15)));

/* 4. Only one ad plays at a time. */
const ads = [...document.querySelectorAll('.films video')];
ads.forEach(v => v.addEventListener('play', () => ads.forEach(o => o !== v && o.pause())));
}
