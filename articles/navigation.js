const contents = document.querySelector('.reading .contents');
const toggle = contents.querySelector('button');
const list = contents.querySelector('ol');
const links = [...list.querySelectorAll('li:not([hidden]) a')].filter(link =>
  document.getElementById(link.hash.slice(1))?.hidden === false
);
const sections = links.map(link => document.getElementById(link.hash.slice(1)));
const compact = matchMedia('(max-width: 1023px)');

sections.forEach((section, index) => {
  const row = document.createElement('nav');
  row.className = 'neighbors';
  row.setAttribute('aria-label', 'Adjacent sections for ' + links[index].textContent);
  for (const offset of [-1, 1]) {
    const neighbor = links[index + offset];
    if (!neighbor) continue;
    const link = neighbor.cloneNode(true);
    link.rel = offset < 0 ? 'prev' : 'next';
    row.append(link);
  }
  section.append(row);
});

function reveal(link) {
  if (!list.clientHeight || !link) return;
  const item = link.getBoundingClientRect();
  const box = list.getBoundingClientRect();
  if (item.top < box.top) list.scrollTop += item.top - box.top;
  else if (item.bottom > box.bottom) list.scrollTop += item.bottom - box.bottom;
}

function setExpanded(open) {
  toggle.setAttribute('aria-expanded', String(open));
  if (open) reveal(list.querySelector('[aria-current]'));
}

toggle.addEventListener('click', () => setExpanded(toggle.getAttribute('aria-expanded') !== 'true'));
contents.addEventListener('click', event => {
  if (event.target.closest('a')) setExpanded(false);
});
contents.addEventListener('keydown', event => {
  if (event.key === 'Escape' && compact.matches) {
    setExpanded(false);
    toggle.focus({preventScroll:true});
  }
});
contents.addEventListener('focusout', event => {
  if (event.relatedTarget && !contents.contains(event.relatedTarget)) setExpanded(false);
});
document.addEventListener('click', event => {
  if (!contents.contains(event.target)) setExpanded(false);
});
compact.addEventListener('change', () => setExpanded(false));
contents.classList.add('enhanced');

// At the bottom several short sections can share the same scroll position.
let destination = location.hash;
let active = links.find(link => link.hash === destination) || links[0];
active.setAttribute('aria-current', 'location');
reveal(active);
function update() {
  const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
    + parseFloat(getComputedStyle(sections[0]).scrollMarginTop) + 3;
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  let index = sections.findLastIndex(section => section.getBoundingClientRect().top <= line);
  if (bottom) {
    const requested = links.findIndex(link => link.hash === destination);
    index = requested >= 0 && sections[requested].getBoundingClientRect().top >= line - 5
      ? requested : sections.length - 1;
  }
  const current = links[Math.max(0, index)];
  if (current === active) return;
  active?.removeAttribute('aria-current');
  active = current;
  active.setAttribute('aria-current', 'location');
  reveal(active);
}

window.addEventListener('hashchange', () => {
  destination = location.hash;
  update();
});
window.addEventListener('scroll', update, {passive:true});
window.addEventListener('scrollend', () => {
  if (scrollY + innerHeight < document.documentElement.scrollHeight - 2) destination = '';
});
window.addEventListener('resize', () => {
  update();
  reveal(active);
});
// Native fragment scrolling and history restoration can follow script execution.
window.addEventListener('pageshow', () => requestAnimationFrame(update));
