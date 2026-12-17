// The service selector follows the same names and order as the services page.
module.exports = function contact(groups) {
  const options = groups.map(({ title, items }) => {
    const label = title.replace(/"/g, '&quot;');
    return `<optgroup label="${label}">${items.map(item =>
      `<option>${item.name}</option>`
    ).join('')}</optgroup>`;
  }).join('\n');

  const arrow = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 16 16 4M4 4h12v12"/></svg>';
  return `<section class="enquiry" aria-labelledby="enquiry-title">
    <div class="shell enquiry-layout">
      <div class="enquiry-intro">
        <p class="enquiry-caption">WAWZN <span aria-hidden="true">/</span> Project enquiries</p>
        <h1 id="enquiry-title">Start a<br>project.</h1>
        <p class="enquiry-copy">Tell us what slows your team down. Your first consultation is free, and we’ll agree on the scope, timeline and price before work starts.</p>
        <address class="enquiry-links">
          <a data-chat href="https://wa.me/971565919456" target="_blank" rel="noopener noreferrer"><span>WhatsApp</span>Chat with us ${arrow}</a>
          <a href="tel:+971565919456"><span>Call</span>+971 56 591 9456 ${arrow}</a>
          <a data-mail href="mailto:info@wawzn.com"><span>Email</span>info@wawzn.com ${arrow}</a>
        </address>
      </div>

      <form id="form" class="enquiry-form" aria-labelledby="form-title" novalidate>
        <div class="enquiry-heading">
          <h2 id="form-title">Project enquiry</h2>
          <small>* Required fields</small>
        </div>
        <div class="enquiry-grid">
          <label>Full name *
            <input name="name" placeholder="Your name" autocomplete="name" maxlength="100" required>
          </label>
          <label>Company
            <input name="company" placeholder="Business name" autocomplete="organization" maxlength="120">
          </label>
          <label>Email *
            <input name="email" type="email" placeholder="you@company.com" autocomplete="email" maxlength="200" required>
          </label>
          <label>Phone or WhatsApp *
            <input name="phone" type="tel" placeholder="+971" autocomplete="tel" maxlength="30" required>
          </label>
          <label>Service *
            <select name="need" required>
              <option value="">Select a service</option>
              <option>Not sure yet</option>
              ${options}
            </select>
          </label>
          <label>Team size
            <select name="size">
              <option value="">Select team size</option>
              <option>1 to 5</option><option>6 to 20</option><option>21 to 50</option><option>51 to 200</option><option>200+</option>
            </select>
          </label>
          <label class="enquiry-message">Project details
            <textarea name="msg" rows="2" maxlength="1000" placeholder="What would you like to change or build?"></textarea>
          </label>
        </div>
        <p id="enquiry-error" role="alert"></p>
        <div class="enquiry-actions">
          <button type="submit" value="wa" disabled>Send on WhatsApp ${arrow}</button>
          <button type="submit" value="mail" disabled>Send by email ${arrow}</button>
        </div>
        <p class="enquiry-note">You’ll review your message in WhatsApp or your email app before sending it.</p>
        <noscript>Use the direct WhatsApp or email link to reach us without JavaScript.</noscript>
      </form>
    </div>
  </section>`;
};
