const one = (s, parent=document) => parent.querySelector(s);
const all = (s, parent=document) => [...parent.querySelectorAll(s)];
const header = one('header');
const menu = one('#menu');
const links = all('nav a');
const sections = links.map(link => one(link.hash));

function toggleMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  if (open) one('nav a').focus();
}
menu.onclick = () => toggleMenu(!header.classList.contains('open'));
all('header a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
matchMedia('(max-width:940px)').addEventListener('change', () => toggleMenu(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
function positionHeader() {
  header.classList.toggle('solid',scrollY > 60);
  let index = sections.findLastIndex(el => el.getBoundingClientRect().top < innerHeight * .36);
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) index = sections.length - 1;
  links.forEach((a,i) => {
    if (i === index) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
document.addEventListener('scroll', positionHeader, {passive:true});
window.addEventListener('resize', positionHeader);
positionHeader();

const slides = all('.slides img');
const modal = one('dialog');
let heroIndex = 0, galleryIndex = 0;
function showHero(step) {
  heroIndex = (heroIndex + step + slides.length) % slides.length;
  slides.forEach((img,i) => img.classList.toggle('current',i === heroIndex));
  one('#current').textContent = String(heroIndex + 1).padStart(2,'0');
  one('.count i').style.transform = 'translateX(' + heroIndex * 100 + '%)';
}
const rooms = [
  ['lounge.jpg', 'The sitting room', 'A single abstract work anchors the room, with olive upholstery picking up the colour of the stone below.'],
  ['suite.jpg', 'The principal suite', 'Mirrors carry the light of a tiered pendant across the headboard. Full-height curtains soften the stone floor.'],
  ['salon.jpg', 'The living room', 'A curve in the ceiling finds its echo in the rug below. Walnut tones and moss green frame the seating area.']
];
function showRoom(step) {
  galleryIndex = (galleryIndex + step + rooms.length) % rooms.length;
  const [file, title, caption] = rooms[galleryIndex];
  one('#large').src = 'images/' + file;
  one('#large').alt = title;
  one('h3',modal).textContent = title;
  one('p',modal).textContent = caption;
}
all('[data-index],#view-gallery').forEach(btn => btn.onclick = () => {
  galleryIndex = Number(btn.dataset.index || 0);
  showRoom(0);
  modal.showModal();
});
one('.close').onclick = () => modal.close();
function bindGallery(container, move) {
  one('.prev',container).onclick = () => move(-1);
  one('.next',container).onclick = () => move(1);
  let start;
  container.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  },{passive:true});
  container.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx)>55 && Math.abs(dx)>1.5*Math.abs(dy)) move(dx<0 ? 1 : -1);
    start = null;
  },{passive:true});
}
bindGallery(one('.hero'),showHero);
bindGallery(modal,showRoom);
document.addEventListener('keydown',e => {
  if (header.classList.contains('open') || e.altKey || e.ctrlKey || e.metaKey) return;
  const step = e.key==='ArrowLeft' ? -1 : e.key==='ArrowRight' ? 1 : 0;
  if (!step) return;
  if (modal.open) showRoom(step);
  else if (scrollY < innerHeight * .4 && !e.target.matches('input,textarea,select')) showHero(step);
});

const whatsApp = message => 'https://wa.me/917349022059?text=' + encodeURIComponent(message);
all('.index a').forEach(a => {
  const name = a.firstChild.textContent.trim() + ', ' + one('span',a).textContent;
  a.href = whatsApp('Hello Artemiz, could you share the portfolio for ' + name + '? I’d like to explore this residence as a reference for my home.');
  a.target = '_blank';
  a.rel = 'noopener';
  a.setAttribute('aria-label','Request the ' + name + ' portfolio on WhatsApp');
});
one('#enquiry').addEventListener('submit',e=>{
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const get = k => data.get(k).trim();
  const message = [
    'Hello Artemiz, I’m ' + get('person') + '. I’d like to request a private design consultation.',
    '',
    'Property location: ' + get('place'),
    'Property size: ' + Number(get('area')).toLocaleString('en-IN') + ' sq ft',
    'Interiors budget: ' + get('budget'),
    get('notes') ? 'Notes: ' + get('notes') : '',
    'Could you let me know a convenient time to speak?'
  ].join('\n');
  window.open(whatsApp(message),'_blank','noopener');
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry=>{
    if (entry.isIntersecting) {
      entry.target.classList.remove('pending');
      observer.unobserve(entry.target);
    }
  }),{rootMargin:'0px 0px 30px'});
  all('.reveal').forEach(el => {
    if(el.getBoundingClientRect().top > innerHeight) el.classList.add('pending');
    observer.observe(el);
  });
}
