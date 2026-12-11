(() => {
  'use strict';

  const main = document.querySelector('main');
  const nav = document.querySelector('.main-nav');
  const menu = document.querySelector('.menu-toggle');
  const cards = [...document.querySelectorAll('.collection-card')];
  const filters = [...document.querySelectorAll('.filter-btn')];
  const count = document.querySelector('#collectionCount');
  const consult = document.querySelector('.consult-sheet');
  const collection = document.querySelector('.collection-modal');
  const lightbox = document.querySelector('.lightbox');
  const form = document.querySelector('#consultForm');
  const theme = form.elements.theme;
  const dateInput = form.elements.date;
  const modalConsult = document.querySelector('#modalConsult');
  let returnFocus;

  document.documentElement.classList.add('js');
  document.querySelectorAll('.collection-card-media, .mosaic-item').forEach(button => {
    button.disabled = false;
  });

  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero-stage');
  const slides = [...hero.querySelectorAll('.hero-slide')];
  const controls = hero.querySelector('.hero-controls');
  const dots = [...controls.querySelectorAll('.hero-dot')];
  const motionToggle = controls.querySelector('.hero-motion-toggle');
  let currentSlide = 0;
  let playHero = !motionPreference.matches;
  let heroVisible = true;
  let slideTimer;

  function selectSlide(index) {
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-current', i === index);
      slide.setAttribute('aria-hidden', String(i !== index));
      dots[i].setAttribute('aria-pressed', String(i === index));
    });
    currentSlide = index;
  }

  function updatePlayback() {
    clearInterval(slideTimer);
    const playing = playHero && heroVisible && !document.hidden;
    hero.classList.toggle('is-playing', playing && !motionPreference.matches);
    motionToggle.setAttribute('aria-label', playHero ? 'Pausar animação' : 'Reproduzir animação');
    if (playing) {
      slideTimer = setInterval(() => selectSlide((currentSlide + 1) % slides.length), 5800);
    }
  }

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      playHero = false;
      selectSlide(index);
      updatePlayback();
    });
  });

  motionToggle.addEventListener('click', () => {
    playHero = !playHero;
    updatePlayback();
  });

  motionPreference.addEventListener('change', () => {
    playHero = !motionPreference.matches;
    updatePlayback();
  });

  document.addEventListener('visibilitychange', updatePlayback);
  controls.hidden = false;
  updatePlayback();

  if ('IntersectionObserver' in window) {
    const heroObserver = new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      updatePlayback();
    }, { threshold: 0.15 });
    heroObserver.observe(hero);

    const entrances = new IntersectionObserver(entries => {
      const entering = entries.filter(entry => entry.isIntersecting);
      entering.forEach(({ target }, index) => {
        entrances.unobserve(target);
        if (motionPreference.matches) return;
        target.animate(
          [{ opacity: 0.35, translate: '0 22px' }, { opacity: 1, translate: '0 0' }],
          { duration: 550, delay: Math.min(index, 4) * 45, easing: 'cubic-bezier(.2,.75,.3,1)', fill: 'backwards' }
        );
      });
    }, { threshold: 0.15 });

    main.querySelectorAll('.editorial-heading, .collection-card, .experience-card, .mosaic-item, .testimonials figure').forEach(element => {
      entrances.observe(element);
    });
  }

  function track(event, params) {
    window.gtag?.('event', event, params);
  }

  function trackContact(themeName) {
    track('clique_whatsapp', { theme: themeName || 'geral' });
    window.fbq?.('track', 'Contact');
  }

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('open', open);
  }

  function showDialog(dialog, trigger, initialFocus) {
    returnFocus = trigger;
    dialog.showModal();
    document.body.classList.add('dialog-open');
    initialFocus.focus({ preventScroll: true });
  }

  function localDate() {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function openConsult(trigger, selectedTheme = '') {
    dateInput.min = localDate();
    if (selectedTheme) theme.value = selectedTheme;
    const firstField = matchMedia('(pointer: coarse)').matches
      ? consult.querySelector('[data-close-consult]')
      : form.elements.name;

    showDialog(consult, trigger, firstField);
    track('abrir_consulta', { tema: selectedTheme ? theme.selectedOptions[0].text : 'nao_informado' });
  }

  function openCollection(card, trigger) {
    const title = card.querySelector('h3').textContent;
    const image = card.querySelector('img');
    const enlarged = document.querySelector('#modalImage');
    enlarged.src = image.getAttribute('src');
    enlarged.alt = image.alt;
    document.querySelector('#modalTitle').textContent = title;
    document.querySelector('#modalCategory').textContent = card.querySelector('.collection-card-type').firstChild.textContent.trim();
    document.querySelector('#modalDescription').textContent = card.dataset.description;
    document.querySelector('#modalPrice').textContent = card.querySelector('.collection-card-price').textContent;
    document.querySelector('#modalPieces').textContent = card.querySelector('.collection-pieces').textContent;
    modalConsult.dataset.theme = card.querySelector('[data-theme]').dataset.theme;
    showDialog(collection, trigger, collection.querySelector('[data-close-collection]'));
    track('abrir_detalhe_colecao', { tema: title });
  }

  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });

  [consult, collection, lightbox].forEach(dialog => {
    dialog.addEventListener('click', event => {
      const bounds = dialog.getBoundingClientRect();
      const outside = event.target === dialog && (
        event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom
      );
      if (outside || event.target.closest('[data-close-consult], [data-close-collection], .lightbox-close')) {
        dialog.close();
      }
    });
    dialog.addEventListener('close', () => {
      if (document.querySelector('dialog[open]')) return;
      document.body.classList.remove('dialog-open');
      returnFocus?.focus({ preventScroll: true });
    });
  });

  document.addEventListener('click', event => {
    const trigger = event.target.closest('.js-open-consult, .js-collection-details, .mosaic-item, .js-whatsapp-direct');
    const inNav = event.target.closest('.main-nav a, .main-nav button');
    const navWasOpen = inNav && nav.classList.contains('open');
    if (navWasOpen) setMenu(false);
    if (!trigger) return;

    if (trigger.matches('.js-open-consult')) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openConsult(navWasOpen ? menu : trigger, trigger.dataset.theme);
    } else if (trigger.matches('.js-collection-details')) {
      openCollection(trigger.closest('.collection-card'), trigger);
    } else if (trigger.matches('.mosaic-item')) {
      const image = lightbox.querySelector('img');
      image.src = trigger.dataset.image;
      image.alt = trigger.querySelector('img').alt;
      showDialog(lightbox, trigger, lightbox.querySelector('button'));
      track('abrir_inspiracao', { imagem: trigger.dataset.image });
    } else {
      track('clique_whatsapp_direto');
      trackContact();
    }
  });

  modalConsult.addEventListener('click', () => {
    collection.close();
    openConsult(returnFocus, modalConsult.dataset.theme);
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    const region = form.elements.region.value.trim();
    if (!name) {
      form.elements.name.setCustomValidity('Informe seu nome.');
      form.elements.name.reportValidity();
      return;
    }

    const formattedDate = new Intl.DateTimeFormat('pt-BR').format(new Date(dateInput.value + 'T12:00:00'));
    const themeName = theme.selectedOptions[0].text;
    const lines = [
      'Olá! Vi o site da Monte Encante e quero consultar uma data.',
      '',
      'Nome: ' + name,
      'Data da festa: ' + formattedDate,
      'Tema: ' + themeName
    ];
    if (region) lines.push('Bairro/região: ' + region);
    lines.push('', 'Podem verificar a disponibilidade?');
    const url = 'https://wa.me/5511910604169?text=' + encodeURIComponent(lines.join('\n'));

    track('enviar_consulta_whatsapp', { tema: themeName });
    trackContact(themeName);
    window.location.assign(url);
  });

  form.elements.name.addEventListener('input', event => event.target.setCustomValidity(''));

  filters.forEach(button => {
    button.addEventListener('click', () => {
      const category = button.dataset.filter;
      let visible = 0;
      filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
      cards.forEach(card => {
        card.hidden = category !== 'todos' && !card.dataset.category.split(' ').includes(category);
        if (!card.hidden) visible++;
      });
      count.textContent = visible === 1 ? '1 coleção' : visible + ' coleções';
      track('filtro_colecao', { categoria: category });
    });
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          track('visualizar_secao', { secao: entry.target.id });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
    main.querySelectorAll('section[id]').forEach(section => observer.observe(section));
  }
})();
