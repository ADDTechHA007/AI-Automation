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

document.querySelectorAll('[data-services-nav]').forEach(group => {
  const toggle = group.querySelector('.services-toggle');
  const dropdown = group.querySelector('.services-dropdown');
  function openServices(open) {
    toggle.setAttribute('aria-expanded', String(open));
    dropdown.hidden = !open;
  }
  toggle.addEventListener('click', () => openServices(toggle.getAttribute('aria-expanded') !== 'true'));
  group.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && matchMedia('(min-width: 801px)').matches) openServices(true);
  });
  group.addEventListener('pointerleave', () => {
    if (!group.contains(document.activeElement)) openServices(false);
  });
  group.addEventListener('focusout', event => {
    if (!group.contains(event.relatedTarget)) openServices(false);
  });
  group.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      openServices(false);
      toggle.focus();
    }
    if (event.key === 'ArrowDown' && event.target === toggle) {
      event.preventDefault();
      openServices(true);
      dropdown.querySelector('a').focus();
    }
  });
  document.addEventListener('click', event => {
    if (!group.contains(event.target)) openServices(false);
  });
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
  const submitButton = form.querySelector('button[type="submit"]');
  const idleButton = submitButton.innerHTML;
  let sending = false;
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
      if (!sending) result.hidden = true;
    });
  });

  form.addEventListener('input', () => { if (!sending) result.hidden = true; });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    const payload = {};
    ['name', 'email', 'service', 'option', 'message', 'website'].forEach(key => {
      payload[key] = form.elements.namedItem(key).value;
    });
    sending = true;
    submitButton.disabled = true;
    submitButton.textContent = 'Sending…';
    form.setAttribute('aria-busy', 'true');
    result.hidden = false;
    result.dataset.state = 'pending';
    result.textContent = 'Sending your inquiry…';
    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload)
      });
      let reply;
      try { reply = await response.json(); } catch { reply = null; }
      if (!response.ok || reply?.ok !== true) {
        result.dataset.state = 'error';
        result.textContent = reply?.message || 'We could not send your inquiry. Your details are still here. Please email info@vzora.com or try again.';
        return;
      }
      result.dataset.state = 'success';
      result.textContent = 'Thank you. Your inquiry has been sent to our team.' + (reply.reference ? ' Reference: ' + reply.reference + '.' : '');
      form.reset();
    } catch {
      result.dataset.state = 'error';
      result.textContent = 'We could not confirm delivery. Your details are still here. Please email info@vzora.com if you need help.';
    } finally {
      sending = false;
      submitButton.disabled = false;
      submitButton.innerHTML = idleButton;
      form.removeAttribute('aria-busy');
    }
  });
}

document.querySelectorAll('[data-assistant-showcase]').forEach(showcase => {
  const choices = showcase.querySelectorAll('[data-assistant-select]');
  const shots = showcase.querySelectorAll('[data-assistant-shot]');
  const caption = showcase.querySelector('[data-assistant-caption]');
  const title = showcase.querySelector('[data-assistant-title]');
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
    if (title) {
      title.textContent = selected === 'insights' ? 'Know who’s behind the inquiry.' : 'Turn inquiries into replies your team can review.';
      caption.textContent = selected === 'insights' ? 'Customer history, orders and payment context — right beside the inquiry.' : 'Relevant templates and AI-assisted drafts. Your team reviews before sending.';
    } else {
      caption.textContent = captions[selected];
    }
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
  const front = card.querySelector('[data-campaign-front]');
  const back = card.querySelector('[data-campaign-back]');
  let pointerType = 'mouse';

  function setFlipped(flipped) {
    card.classList.toggle('is-flipped', flipped);
    front.setAttribute('aria-hidden', String(flipped));
    front.inert = flipped;
    back.setAttribute('aria-hidden', String(!flipped));
    back.inert = !flipped;
  }

  card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') setFlipped(true);
  });
  card.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') setFlipped(false);
  });
  card.addEventListener('pointerdown', event => {
    pointerType = event.pointerType;
  });
  card.addEventListener('focus', () => {
    if (card.matches(':focus-visible')) setFlipped(true);
  });
  card.addEventListener('blur', () => setFlipped(false));
  card.addEventListener('click', event => {
    if (pointerType !== 'mouse' || event.detail === 0) {
      setFlipped(!card.classList.contains('is-flipped'));
    }
  });
  card.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setFlipped(!card.classList.contains('is-flipped'));
    } else if (event.key === 'Escape') {
      setFlipped(false);
    }
  });
});

// Static examples only: no requests or customer information are sent.
document.querySelectorAll('[data-chatbot-preview]').forEach(preview => {
  const choices = preview.querySelectorAll('[data-chatbot-scenario]');
  const conversations = preview.querySelectorAll('[data-chatbot-conversation]');
  function selectScenario(choice) {
    choices.forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
    conversations.forEach(conversation => {
      conversation.hidden = conversation.dataset.chatbotConversation !== choice.dataset.chatbotScenario;
    });
  }
  choices.forEach(choice => {
    choice.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') selectScenario(choice);
    });
    choice.addEventListener('focus', () => selectScenario(choice));
    choice.addEventListener('click', () => selectScenario(choice));
  });
});
