const menu = document.querySelector('.menu');
const navigation = document.getElementById('nav-links');
const form = document.getElementById('inquiry-form');
const result = document.getElementById('inquiry-result');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});

const serviceChoices = document.querySelectorAll('[data-panel]');
const servicePanels = document.querySelectorAll('[data-service-panel]');
const panelContainer = document.querySelector('.service-panels');

function showService(service) {
  serviceChoices.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.panel === service));
  });
  servicePanels.forEach(panel => {
    panel.hidden = panel.dataset.servicePanel !== service;
  });
}

panelContainer?.classList.add('enhanced');
showService('search');

serviceChoices.forEach(button => {
  button.addEventListener('click', () => {
    showService(button.dataset.panel);
    if (window.matchMedia('(max-width: 680px)').matches) {
      panelContainer.scrollIntoView({ block: 'start' });
    }
  });
});

if (form) {
  const download = result.querySelector('a');
  let draftUrl;
  const requestedService = new URLSearchParams(window.location.search).get('service');
  const serviceField = form.elements.namedItem('service');
  if (Array.from(serviceField.options).some(option => option.value === requestedService)) {
    serviceField.value = requestedService;
  }

  document.querySelectorAll('[data-service], [data-option]').forEach(link => {
    link.addEventListener('click', () => {
      const { service, option } = link.dataset;
      if (service) form.elements.namedItem('service').value = service;
      if (option) form.elements.namedItem('option').value = option;
      result.hidden = true;
    });
  });

  form.addEventListener('input', () => { result.hidden = true; });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = form.elements;
    const service = fields.namedItem('service').selectedOptions[0].textContent;
    const option = fields.namedItem('option').selectedOptions[0].textContent;
    const draft = [
      'AI Growth Studio — Project inquiry',
      '',
      'Name: ' + fields.namedItem('name').value,
      'Work email: ' + fields.namedItem('email').value,
      'Service: ' + service,
      'Project type: ' + option,
      '',
      fields.namedItem('message').value
    ].join('\n');

    if (draftUrl) URL.revokeObjectURL(draftUrl);
    draftUrl = URL.createObjectURL(new Blob([draft], { type: 'text/plain;charset=utf-8' }));
    download.href = draftUrl;
    result.hidden = false;
  });
}

document.querySelectorAll('[data-assistant-showcase]').forEach(showcase => {
  const choices = showcase.querySelectorAll('[data-assistant-select]');
  const shots = showcase.querySelectorAll('[data-assistant-shot]');
  const caption = showcase.querySelector('[data-assistant-caption]');
  const lightbox = showcase.querySelector('dialog');
  const enlargedImage = lightbox.querySelector('img');
  const captions = {
    insights: 'Customer records and prospect information beside the email you’re reading.',
    reply: 'Reply templates and AI-assisted drafts, ready for your team to review.'
  };

  function selectAssistant(choice) {
    const selected = choice.dataset.assistantSelect;
    showcase.dataset.activeAssistant = selected;
    choices.forEach(button => {
      button.setAttribute('aria-pressed', String(button === choice));
    });
    shots.forEach(shot => {
      const active = shot.dataset.assistantShot === selected;
      shot.classList.toggle('is-active', active);
      shot.setAttribute('aria-hidden', String(!active));
      shot.tabIndex = active ? 0 : -1;
    });
    caption.textContent = captions[selected];
  }

  choices.forEach(choice => {
    choice.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') selectAssistant(choice);
    });
    choice.addEventListener('focus', () => selectAssistant(choice));
    choice.addEventListener('click', () => selectAssistant(choice));
  });

  shots.forEach(shot => {
    shot.addEventListener('click', event => {
      event.preventDefault();
      enlargedImage.src = shot.href;
      enlargedImage.alt = shot.querySelector('img').alt;
      lightbox.showModal();
    });
  });
});

document.querySelectorAll('[data-campaign-flip]').forEach(card => {
  const toggle = card.querySelector('[data-campaign-toggle]');
  const label = toggle.querySelector('[data-flip-label]');
  const front = card.querySelector('[data-campaign-front]');
  const back = card.querySelector('[data-campaign-back]');
  const originalLabel = label.textContent;
  const originalAccessibleLabel = toggle.getAttribute('aria-label');

  function setFlipped(flipped) {
    card.classList.toggle('is-flipped', flipped);
    toggle.setAttribute('aria-expanded', String(flipped));
    toggle.setAttribute('aria-label', flipped ? 'Back to ' + front.querySelector('.campaign-preview-label').textContent.toLowerCase() : originalAccessibleLabel);
    front.setAttribute('aria-hidden', String(flipped));
    front.inert = flipped;
    back.setAttribute('aria-hidden', String(!flipped));
    back.inert = !flipped;
    label.textContent = flipped ? 'Back to campaign' : originalLabel;
    toggle.querySelector('.flip-icon').textContent = flipped ? '↶' : '↗';
  }

  toggle.addEventListener('click', () => setFlipped(!card.classList.contains('is-flipped')));
  card.addEventListener('keydown', event => {
    if (event.key === 'Escape') setFlipped(false);
  });
});
