(() => {
  const form = document.querySelector('.enquiry-form');
  if (!form) return;

  const need = form.elements.namedItem('need');
  const chat = document.querySelector('.enquiry-links [data-chat]');
  const mail = document.querySelector('.enquiry-links [data-mail]');
  const chatUrl = chat.href;
  const emailUrl = mail.href;
  const error = form.querySelector('#enquiry-error');
  const requested = new URLSearchParams(location.search).get('service')?.replace(/\s+/g, ' ').trim().slice(0, 100);

  if (requested) {
    const option = Array.from(need.options).find(item =>
      item.value.toLowerCase() === requested.toLowerCase()
    );
    if (option) option.selected = true;
    else need.add(new Option(requested, requested, true, true));
  }

  function refreshLinks() {
    const service = need.value;
    chat.href = service
      ? chatUrl + '?text=' + encodeURIComponent(`Hi WAWZN, I’m interested in ${service}.`)
      : chatUrl;
    mail.href = service
      ? emailUrl + '?subject=' + encodeURIComponent('Enquiry about ' + service)
      : emailUrl;
  }
  need.addEventListener('change', refreshLinks);
  refreshLinks();

  const messages = {
    name: 'Enter your full name.',
    email: 'Enter a valid email address.',
    phone: 'Enter a phone number with at least seven digits.',
    need: 'Select a service or choose “Not sure yet”.'
  };
  function valid(field) {
    const text = field.value.trim();
    if (!text) return false;
    if (field.name === 'phone') return /^[+\d() .-]+$/.test(text) && text.replace(/\D/g, '').length >= 7;
    if (field.name === 'email') return field.validity.valid && /^\S+@\S+\.\S+$/.test(text);
    return true;
  }
  function validate() {
    let first;
    for (const field of form.querySelectorAll('[required]')) {
      if (valid(field)) {
        field.removeAttribute('aria-invalid');
        field.removeAttribute('aria-describedby');
      } else {
        field.setAttribute('aria-invalid', 'true');
        first ||= field;
      }
    }
    error.textContent = first ? messages[first.name] : '';
    if (first) first.setAttribute('aria-describedby', error.id);
    return first;
  }
  form.addEventListener('input', () => {
    if (error.textContent) validate();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = validate();
    if (invalid) {
      invalid.focus();
      return;
    }
    const data = new FormData(form);
    const lines = ['Hi WAWZN, I’d like to start a project.', ''];
    for (const [key, label] of Object.entries({
      name: 'Name', company: 'Company', email: 'Email', phone: 'Phone', need: 'Service', size: 'Team size'
    })) {
      const value = data.get(key).trim();
      if (value) lines.push(label + ': ' + value);
    }
    const details = data.get('msg').trim();
    if (details) lines.push('', details);
    const body = encodeURIComponent(lines.join('\n'));
    if (event.submitter?.value === 'mail') {
      const subject = encodeURIComponent('Project enquiry about ' + need.value);
      location.href = emailUrl + '?subject=' + subject + '&body=' + body;
    } else {
      window.open(chatUrl + '?text=' + body, '_blank', 'noopener,noreferrer');
    }
  });
  form.querySelectorAll('button[type="submit"]').forEach(button => { button.disabled = false; });
})();
