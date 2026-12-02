const get = (id) => document.getElementById(id);
const media = (name) => 'media/' + name;
const steps = ['cover', 'appreciation', 'quiz', 'match', 'album', 'invite'];
function show(step) {
  steps.forEach((id) => { get(id).hidden = id !== step; });
  const section = get(step);
  section.classList.add('enter');
  get(step).querySelector('h2')?.focus({preventScroll: true});
  window.scrollTo(0, 0);
}

const questions = [
  ['Apa team favourite Key?', ['Liverpool', 'Manchester City', 'Manchester United', 'Arsenal'], 2],
  ['Apa warna favourite Key?', ['Ungu', 'Hitam', 'Biru', 'Hijau'], 2],
  ['Apa kereta favourite Key?', ['Ferrari', 'BMW X6', 'Proton S70'], 1]
];
let questionIndex = 0;
function renderQuestion() {
  const [text, options, answer] = questions[questionIndex];
  get('quiz-progress').textContent = 'Soalan ' + (questionIndex + 1) + ' daripada ' + questions.length;
  get('question').textContent = text;
  get('feedback').textContent = '';
  get('quiz-next').hidden = true;
  const choices = get('choices');
  choices.replaceChildren(...options.map((option, index) => {
    const button = document.createElement('button');
    button.className = 'choice';
    button.textContent = option;
    button.onclick = () => {
      if (index !== answer) {
        button.classList.add('wrong');
        get('feedback').textContent = 'Hampir! Cuba lagi, Yad ♡';
        return;
      }
      button.classList.add('correct');
      [...choices.children].forEach((choice) => { choice.disabled = true; });
      get('feedback').textContent = 'Betul, Yad! ♡';
      const next = get('quiz-next');
      next.textContent = questionIndex === questions.length - 1 ? 'Main padankan kad' : 'Soalan seterusnya';
      next.hidden = false;
      next.focus();
    };
    return button;
  }));
}
get('quiz-next').onclick = () => {
  questionIndex++;
  if (questionIndex === questions.length) {
    setupCards();
    show('match');
    return;
  }
  renderQuestion();
  get('choices').firstElementChild.focus();
};

function setupCards() {
  const deck = [1,2,3,4,5,1,2,3,4,5];
  const labels = ['Bergambar waktu malam', 'Gambar bawah lampu biru', 'Bergambar di tepi dinding', 'Selfie dengan sejambak bunga', 'Bergambar di taman'];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  let first = null;
  let locked = false;
  let matched = 0;
  get('board').replaceChildren(...deck.map((photo, i) => {
    const button = document.createElement('button');
    button.className = 'card';
    const heart = document.createElement('span');
    heart.textContent = '♡';
    heart.setAttribute('aria-hidden', 'true');
    const image = new Image();
    image.src = media('card-' + photo + '.jpg');
    image.alt = '';
    button.append(heart, image);
    function flip(open) {
      image.hidden = !open;
      button.setAttribute('aria-label', 'Kad ' + (i + 1) + (open ? ', ' + labels[photo - 1] : ', tertutup'));
    }
    flip(false);
    button.onclick = () => {
      if (locked || first?.button === button) return;
      flip(true);
      if (!first) {
        first = {button, photo, flip};
        return;
      }
      const prior = first;
      first = null;
      if (prior.photo !== photo) {
        locked = true;
        setTimeout(() => {
          prior.flip(false);
          flip(false);
          locked = false;
        }, 850);
        return;
      }
      [prior.button, button].forEach((card) => {
        card.disabled = true;
        card.classList.add('matched');
      });
      matched++;
      get('matches').textContent = matched + ' daripada 5 pasangan';
      if (matched === 5) {
        get('to-album').hidden = false;
        get('to-album').focus();
      } else {
        get('board').querySelector('button:not(:disabled)').focus();
      }
    };
    return button;
  }));
}

const photos = [2, 5, 1, 9, 3, 6, 7, 8, 4, 10, 11];
let slideIndex = 0;
let viewed = new Set();
get('previous').disabled = true;
function renderSlide(offset = 0) {
  slideIndex = Math.min(photos.length - 1, Math.max(0, slideIndex + offset));
  viewed.add(slideIndex);
  get('previous').disabled = slideIndex === 0;
  get('next').disabled = slideIndex === photos.length - 1;
  if (viewed.size === photos.length && get('album-next').hidden) {
    get('album-next').hidden = false;
    get('album-next').classList.add('enter');
    get('to-invite').focus({preventScroll: true});
  }
  const picture = get('slide');
  picture.classList.remove('show');
  picture.src = media('yad-' + photos[slideIndex] + '.jpg');
  picture.alt = 'Yad masa kecil, gambar ' + (slideIndex + 1);
  requestAnimationFrame(() => picture.classList.add('show'));
  get('slide-count').textContent = (slideIndex + 1) + ' / ' + photos.length;
}
get('previous').onclick = () => renderSlide(-1);
get('next').onclick = () => renderSlide(1);
get('to-album').onclick = () => {
  viewed = new Set();
  slideIndex = 0;
  get('album-next').hidden = true;
  show('album');
  renderSlide();
};
get('to-invite').onclick = () => show('invite');
get('permission').onclick = () => get('chat').showModal();

const rain = get('rain');
for (let i = 0; i < 26; i++) {
  const heart = document.createElement('span');
  heart.textContent = i % 4 === 0 ? '♡' : '♥';
  heart.style.setProperty('--x', Math.random() * 100 + '%');
  heart.style.setProperty('--size', (0.55 + Math.random() * 0.85) + 'rem');
  heart.style.setProperty('--delay', -Math.random() * 15 + 's');
  heart.style.setProperty('--speed', (8 + Math.random() * 8) + 's');
  heart.style.setProperty('--drift', (-50 + Math.random() * 100) + 'px');
  rain.append(heart);
}

const toggle = get('music-toggle');
const track = get('dewi-audio');
const musicStatus = get('music-status');
function playTrack() {
  track.play().catch((error) => {
    if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
      musicStatus.hidden = false;
      musicStatus.textContent = 'Dewi tak dapat dimainkan. Cuba Play sekali lagi.';
    }
  });
}
toggle.onclick = () => {
  if (track.paused) playTrack();
  else track.pause();
};
track.addEventListener('play', () => {
  toggle.textContent = 'Ⅱ Pause Dewi';
  musicStatus.hidden = true;
});
function showPlayButton() {
  toggle.textContent = '▶ Play Dewi';
}
track.addEventListener('pause', showPlayButton);
track.addEventListener('ended', showPlayButton);
get('start').onclick = () => {
  toggle.hidden = false;
  playTrack();
  show('appreciation');
  revealGameButton();

};

const gameButton = get('to-quiz');
function revealGameButton() {
  if (!('IntersectionObserver' in window)) {
    gameButton.classList.add('dropped');
    return;
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      gameButton.classList.add('dropped');
      observer.disconnect();
    }
  }, {threshold: 0.65});
  observer.observe(gameButton.parentElement);
}
gameButton.onclick = () => {
  renderQuestion();
  show('quiz');
};

const rsvp = get('rsvp');
const rsvpForm = get('rsvp-form');
const nickname = get('nickname');
const celebration = get('celebration');
get('chat').addEventListener('close', () => rsvp.showModal());
get('close-rsvp').onclick = () => rsvp.close();
nickname.addEventListener('input', () => nickname.setCustomValidity(''));
rsvpForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = new FormData(rsvpForm);
  const name = String(form.get('nickname') || '').trim();
  if (!name) {
    nickname.setCustomValidity('Isi nama manja dulu, sayang.');
    nickname.reportValidity();
    return;
  }
  const accepted = form.get('reply') === 'yes';
  const note = String(form.get('note') || '').trim();
  const message = [
    'Hi Key ♡ Ini balasan birthday dinner!',
    'Nama manja: ' + name,
    'Jawapan: ' + (accepted ? 'Yes, jom dinner!' : 'No, Yad tak dapat join.'),
    note && 'Kata-kata untuk Key: ' + note
  ].filter(Boolean).join('\n');
  const link = get('open-whatsapp');
  link.href = 'https://wa.me/60194254049?text=' + encodeURIComponent(message);
  get('celebration-kicker').textContent = accepted ? 'CONFIRMATION APPROVED' : 'JAWAPAN DAH SIAP';
  rsvp.close();
  celebration.showModal();
  link.click();
});
