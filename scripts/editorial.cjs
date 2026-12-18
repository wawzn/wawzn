/* Shared studio stories. The page template supplies the navigation and footer. */
const index = number => String(number + 1).padStart(2, '0')
const arrow = '<span aria-hidden="true">↗</span>'
const principle = [
  ['Listen first', 'Show us how a real enquiry travels through your team. We map where it slows down.'],
  ['Connect the tools', 'Your ads, website and CRM share one record of each enquiry.'],
  ['Fit the team', 'We build around the way you work. Your team decides which steps need a human.'],
  ['Stay involved', 'After launch, we support your team, track what works and refine the details.']
]
// The six in-place illustrations use sample data, never live customer records.
const ticks = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('')
const label = (x, y, text, align = 'start') =>
  `<text class="ed-micro" x="${x}" y="${y}" text-anchor="${align}">${text}</text>`
const check = (x, y) => `<g transform="translate(${x} ${y})"><circle r="13" fill="#fff"/>
  <path stroke="#111" fill="none" stroke-width="2" d="M-6 0l4 4 8-9"/></g>`
const sectors = [
  ['Clinics &amp; salons', 'A booking request arrives after hours. An assistant checks availability, offers times and sends a reminder.', 'WhatsApp automation', 'whatsapp-automation',
    `<rect x="52" y="60" width="336" height="308" rx="18" fill="#161616" stroke="#555"/>
    <text x="75" y="110" font-size="33">July</text>${label(365,107,'APPOINTMENTS','end')}
    ${['M','T','W','T','F','S','S'].map((day,i)=>label(90+i*43,148,day,'middle')).join('')}
    ${ticks(3, row=>ticks(7, i=>`<text x="${90+i*43}" y="${189+row*48}" font-size="19" fill="#ddd" text-anchor="middle">${6+row*7+i}</text>`))}
    <circle cx="305" cy="230" r="20" fill="#fafafa"/><text x="305" y="237" text-anchor="middle" fill="#080808">18</text>
    <g class="ed-confirm">
      <rect x="101" y="310" width="307" height="78" fill="#292929" rx="11" stroke="#686868"/>
      ${check(133,349)}${label(161,341,'REMINDER SENT')}
      <text x="161" y="368">18 July · 10:30 AM</text>
    </g>`],
  ['Real estate', 'A viewing request goes straight to the right agent. The property, contact details and next call all stay together.', 'CRM systems', 'crm-systems',
    `<g transform="translate(218 152) scale(1 .57) rotate(45)" fill="none" stroke-linejoin="round" stroke="#f7f7f7">
      <path d="M-147 -93H147V93H-147Z" fill="#1d1d1d" stroke-width="6"/>
      <path d="M-36 -93V0M-36 25V93M-147 16H-36M31 -93V-42H-36" stroke-width="4"/>
      <path d="M-133 -79h72v70h-72zM-121 -72h20v24h-20zM-94 -72h20v24h-20zM-129 -42h63M-33 25q25 0 25-25h-25M12 60H121V20H88V36H12zM35 -21H92V14H35Z"/>
      <path d="M-147 -106H147M-147 -113V-99M147 -113V-99M159 93V-93M153 93H165M153 -93H165" opacity=".5"/>
    </g>
    <path d="M220 245V293" stroke="#ddd" stroke-dasharray="4 4"/>
    <circle cx="220" cy="245" fill="#fff" r="5"/>
    <g class="ed-confirm"><rect x="37" y="290" width="366" height="97" rx="8" fill="#121212" stroke="#666"/>
    ${label(57,321,'VIEWING  /  UNIT 12')}${label(381,321,'AGENT','end')}
    <text x="57" y="363" font-size="29">Fri, 4:00 PM</text><circle cx="358" cy="354" r="20" fill="#eee"/><text x="358" y="360" fill="#111" font-size="16" text-anchor="middle">NR</text></g>`],
  ['Retail &amp; ecommerce', 'An online order updates stock and sends a confirmation while your team prepares the delivery.', 'Online stores', 'online-stores',
    `<g transform="rotate(-6 220 220)">
      <path fill="#f4f4f4" d="M89 48H351V386${'l-10.074 -8 -10.074 8'.repeat(13)}Z"/>
      <g fill="#0e0e0e">
        ${label(111,84,'ONLINE STORE')}<text x="111" y="132" font-size="36">Order #107</text>
        <path stroke="#666" stroke-dasharray="3 3" d="M111 153H329M111 239H329"/>
        <text x="111" y="190" font-size="18">01 × Headphones</text>
        ${label(111,218,'STOCK')}${label(329,218,'12 → 11','end')}
        <text x="111" y="276">Paid</text><text x="329" y="276" text-anchor="end">Paid in full</text>
        ${ticks(42,i=>`<rect x="${112+i*5.1}" y="296" width="${[1,4,2,3,1,2][(i*3+Math.floor(i/3))%6]}" height="33"/>`)}
        ${label(220,352,'READY TO PACK','middle')}
      </g>
    </g>
    <g class="ed-confirm"><circle cx="338" cy="84" r="44" fill="#161616" stroke="#aaa"/><path stroke="white" stroke-width="4" fill="none" d="M316 84l15 14 29-32"/></g>`],
  ['Service companies', 'A customer approves a quote. The system schedules the job and prepares the invoice for review.', 'Workflow automation', 'workflow-automation',
    `<path d="M85 102V252Q85 340 185 340" stroke="#999" stroke-width="1.5" fill="none" stroke-dasharray="4 5"/>
    ${['Quote approved','Job scheduled','Invoice drafted'].map((step,i)=>`<g transform="translate(${47+i*37} ${57+i*116})">
      <rect width="271" height="89" rx="12" fill="${i===2?'#eee':'#161616'}" stroke="#555"/>
      <g fill="${i===2?'#121212':'#fff'}">
        ${label(24,30,['CUSTOMER','DISPATCH','ACCOUNTS'][i])}
        <text x="24" y="64" font-size="23">${step}</text>
      </g>
      ${i===2?'<path d="M208 54h33m-12 -12 12 12-12 12" fill="none" stroke="#111" stroke-width="2"/>':check(237,47)}
    </g>`).join('')}`],
  ['Travel &amp; tourism', 'An assistant collects travel dates, group size and preferences before handing the enquiry to your reservations team.', 'AI chatbots', 'ai-chatbots',
    `<g transform="rotate(-9 220 220)">
      <rect x="43" y="85" width="352" height="258" rx="12" fill="#d0d0d0" transform="rotate(15 220 220)"/>
      <rect x="39" y="88" width="362" height="255" rx="14" fill="#fafafa"/>
      <path d="M39 102Q39 88 53 88H387Q401 88 401 102V139H39Z" fill="#111"/>
      ${label(62,120,'TRIP REQUEST')}${label(375,120,'#0021','end')}
      <g fill="#111">
        <text x="61" y="219" font-size="51">DXB</text><text x="377" y="219" font-size="51" text-anchor="end">FCO</text>
        ${label(64,242,'PARIS')}${label(376,242,'ROME','end')}
        <path d="M165 204Q217 142 270 204" stroke="#222" stroke-dasharray="3 5" fill="none"/>
        <path d="M216 171l-13-15h5l19 15 11 1q9 3 0 6l-11 1-19 15h-5l13-15h-13l-7 5h-4l3-9-3-9h4l7 5z"/>
        <path d="M39 265H401" stroke="#777" stroke-dasharray="4 4"/>
        ${label(63,295,'DATE')}${label(174,295,'GUESTS')}${label(272,295,'CABIN')}
        <text x="63" y="321">16 Apr</text><text x="174" y="321">02</text><text x="272" y="321">Business</text>
      </g>
    </g>`],
  ['B2B teams', 'Sales, operations and accounts see the same order status, outstanding invoices and next steps in one place.', 'Dashboards', 'dashboards',
    `<rect x="34" y="57" width="372" height="325" rx="17" stroke="#555" fill="#101010"/>
    ${label(58,96,'ORDER STATUS')}${label(381,96,'THIS WEEK','end')}
    <text x="57" y="160" font-size="56">24</text><text x="135" y="158" fill="#b2b2b2">new orders</text>
    <path d="M59 208H381M59 247H381M59 286H381" stroke="#414141" stroke-dasharray="2 5"/>
    ${[2,3,2,5,4,2,6].map((count,i)=>`<rect class="ed-bar" x="${66+i*47}" y="${286-16*count}" width="26" height="${16*count}" rx="2" fill="${i===6?'white':'#888'}"/>${label(79+i*47,309,'MTWTFSS'[i],'middle')}`).join('')}
    <path d="M59 327H381" stroke="#414141"/><text x="59" y="360" font-size="19">Invoices due</text><text x="380" y="360" text-anchor="end">03</text>`]
]
function example(diagram, i) {
  return `<div class="ed-example" aria-hidden="true">
    <span class="mono">Workflow example</span><span class="mono">${index(i)} / 06</span>
    <svg viewBox="0 0 440 440" fill="#fff" focusable="false">${diagram}</svg>
  </div>`
}
const about = `
<div class="ed ed-about">
  <section class="ed-portal" aria-labelledby="ed-title">
    <div class="studio-window"><div class="studio-scene">
      <img fetchpriority="high" src="/edition/media/team-studio.webp" alt="Studio illustration of four people reviewing a website and an AI workflow">
      <svg class="studio-code" viewBox="0 0 299 257" aria-hidden="true">
        <rect width="299" height="257" fill="#161519"/>
        <g transform="matrix(.98 .065 .037 1 16 20)">
          <circle cx="6" cy="1" r="3" fill="#c896ff"/><text x="18" y="6">booking.js</text>
          <path d="M0 18H254" stroke="#535157"/>
          <text x="4" y="43" class="syntax">async function book(lead) {</text>
          <text x="20" y="68">const slot = await</text>
          <text x="36" y="92">calendar.find(lead);</text>
          <text x="20" y="117">await crm.save(lead);</text>
          <text class="typing syntax" x="20" y="142">return agent.book(slot);</text>
          <text x="4" y="166">}</text>
        </g>
      </svg>
      <svg class="studio-flow" viewBox="850 445 240 135" aria-hidden="true" fill="none" stroke-linecap="round">
        <g class="inputs">
          <path pathLength="100" d="M887 481H899C925 481 917 517 940 517H964"/>
          <path pathLength="100" d="M890 545H903C927 545 917 518 940 518H964"/>
        </g>
        <rect x="965" y="502" width="31" height="33" rx="4"/>
        <g class="outputs">
          <path pathLength="100" d="M996 517C1017 517 1002 466 1027 466L1060 467"/>
          <path pathLength="100" d="M996 518C1025 518 1012 496 1030 496L1062 497"/>
          <path pathLength="100" d="M996 520C1018 520 1012 562 1031 562H1054"/>
        </g>
      </svg>
    </div></div>
    <div class="shell ed-location mono"><span>WAWZN Studio</span><span>Worldwide</span></div>
    <h1 id="ed-title">Who we are.</h1>
  </section>
  <section class="ed-intro shell ed-ruled">
    <div><h2 class="mono ed-tag">About WAWZN</h2>
      <div class="studio-walk">
        <video muted playsinline loop preload="metadata" src="/edition/media/studio-walk.mp4" poster="/edition/media/studio-walk.jpg" aria-label="A robot jumps from a website, a mobile app and a custom SaaS dashboard"></video>
        <button class="pause" aria-label="Play animation"></button>
      </div>
    </div>
    <div>
      <p>We’re a team building <strong>websites, apps and AI agents</strong> around the way your business works.</p>
      <p>We run digital campaigns, connect the tools your team uses and help you follow each enquiry from the first click to the final invoice.</p>
      <a class="ed-link" href="/services">Explore our services ${arrow}</a>
    </div>
  </section>
  <section class="ed-values ed-white">
    <div class="shell ed-ruled">
      <p class="mono ed-tag">Our principles</p>
      <h2>People decide.<br>Software follows.</h2>
      <div class="ed-blueprint">
          <figure class="laptop-scroll"><div class="laptop-screen"><img src="/edition/media/wawzn-preview.jpg" width="1280" height="800" loading="lazy" alt="WAWZN homepage displayed on a silver laptop"></div></figure>
        ${principle.map(([title, detail], i) => `
        <div class="ed-pointer">
          <span class="mono">${index(i)}</span>
          <svg aria-hidden="true" viewBox="0 0 300 56" preserveAspectRatio="none" fill="none" stroke="currentColor">
            <path d="M0 8H151L204 46H285M293 40V52M287 46H299"/>
          </svg>
          <h3>${title}</h3><p>${detail}</p>
        </div>`).join('')}
      </div>
      <a class="ed-link" href="/how-we-work">See how we work ${arrow}</a>
    </div>
  </section>
  <section class="ed-sectors shell">
    <p class="ed-tag mono">Who we work with</p>
    <h2>Who we help.</h2>
    <div class="ed-sector-layout">
      <div class="ed-default" aria-hidden="true">
          <div class="ed-prompt">Select an industry<br>to see an example. ↗</div>
      </div>
      <div class="ed-cases">
        ${sectors.map(([name, detail, service, slug, diagram], i) => `
        <details name="ed-audiences"${i === 0 ? ' open' : ''}>
          <summary><span class="mono">${index(i)}</span>${name}</summary>
          ${example(diagram, i)}
          <p>${detail}</p>
          <a class="ed-link" href="/services/${slug}">${service} ${arrow}</a>
        </details>`).join('')}
      </div>
    </div>
  </section>
</div>`

const stages = [
  ['Understand', 'We follow one real task through your business. Who picks it up? Where do you wait? Which steps need a decision?', 'A map of the work and a clear first priority.'],
  ['Build', 'We design the screens, build the connections and show you a working version. Your team tries it with familiar tasks.', 'A working system you can test and refine.'],
  ['Launch', 'Together we test the handovers, access and edge cases. Once you approve, we switch it on and walk your team through it.', 'A live system your team knows how to run.'],
  ['Grow', 'We review enquiries, response times and hours spent on routine work. We support your team and use those results to plan the next change.', 'A record of what changed and what to improve next.']
]

// Four line drawings share a baseline and a single signal travelling left to right.
const drawings = [
  '<path d="M1 20H47V5H83 M47 20V35H83 M92 5H123V20H190 M92 35H123V20"/><circle cx="87.5" cy="5" r="4"/><circle cx="87.5" cy="35" r="4"/>',
  '<path d="M1 20H49 M79 20H111 M141 20H190"/><rect x="49" y="5" width="30" height="30" rx="3"/><rect x="111" y="5" width="30" height="30" rx="3"/><path d="M55 12H73 M55 18H68 M117 12H135 M117 18H130"/>',
  '<path d="M1 20H77 M113 20H190"/><circle cx="95" cy="20" r="18"/><path d="M86 19L93 26L104 14" stroke="white" stroke-width="2"/>',
  '<path d="M1 32H44L74 14L97 25L140 4H190 M48 32H190" /><path d="M185 0L190 4L185 8"/><circle cx="74" cy="14" r="3" fill="white"/><circle cx="97" cy="25" r="3" fill="white"/>'
]
const change = [
  ['Customers wait for replies', 'WhatsApp answers routine questions instantly.', 'whatsapp-automation'],
  ['Visitors struggle to book', 'Customers book directly on your website.', 'websites'],
  ['Leads sit in a spreadsheet', 'Your CRM assigns each lead to a sales rep.', 'crm-systems'],
  ['Reports take hours to compile', 'A live dashboard brings the numbers together.', 'dashboards'],
  ['Follow-ups slip through', 'An AI agent sends reminders on schedule.', 'ai-agents'],
  ['Posts go out sporadically', 'Your team approves a month of posts at once.', 'social-media'],
  ['Backups go unchecked', 'We monitor backups and investigate failures.', null]
]
const examples = [
  'We find that evening enquiries sit unanswered until the next morning.',
  'We connect the booking calendar to the website and let the customer pick an available time.',
  'Your team tests a double booking and a cancellation before turning on automatic confirmations.',
  'We compare the number of enquiries with confirmed visits and check where customers drop out.'
]
const processPage = `
<div class="ed ed-process">
  <section class="process-film" aria-label="Example booking workflow">
    <video muted playsinline loop preload="metadata" src="/edition/media/turn.mp4" poster="/edition/media/turn.jpg" aria-label="A customer asks for a visit, chooses 11 AM and appears in the sales pipeline"></video>
    <div class="shell">
      <p class="mono ed-tag">How we work</p>
      <h1>From enquiry<br>to booking.</h1>
      <p>See how we connect a website, an AI agent and a sales team around one customer request.</p>
      <a class="pill" href="#steps">Explore the process <span aria-hidden="true">↓</span></a>
    </div>
    <button class="pause" aria-label="Play animation"></button>
  </section>
  <section id="steps" class="shell ed-plan ed-ruled">
    <div class="ed-plan-title">
      <p class="mono ed-tag">The project plan</p>
      <h2>From idea<br>to launch<br><span>&amp; beyond.</span></h2>
      <p>Four stages, with your team involved at every step. You approve the launch.</p>
      <a class="pill" href="/contact">Start a project ${arrow}</a>
    </div>
    <ol class="ed-route">
      ${stages.map(([title, text, result], i) => `
      <li>
        <div class="ed-route-marker" aria-hidden="true"></div>
        <div class="ed-stage">
          <span class="mono">${index(i)} / 04</span>
          <svg aria-hidden="true" viewBox="0 0 192 40" fill="none" stroke="currentColor">${drawings[i]}</svg>
        </div>
        <h2>${title}</h2><p>${text}</p>
        <p class="ed-example-copy"><span class="mono">Booking example</span>${examples[i]}</p>
        <div class="ed-result"><span class="mono">Outcome</span><p>${result}</p></div>
      </li>`).join('')}
    </ol>
  </section>
  <section class="ed-change">
    <div class="shell">
      <div class="ed-change-intro">
        <div><p class="mono ed-tag">Before &amp; after</p><h2>What changes<br>for your team?</h2></div>
        <svg class="ed-converge" viewBox="0 0 390 210" fill="none" aria-hidden="true">
          ${ticks(21, i => `<path d="M10 ${5+i*10} C140 ${5+i*10} 160 105 230 105 H350"/>`)}
          <path d="M328 83L350 105 328 127" stroke-width="2"/>
          <circle cx="371" cy="105" r="9" fill="currentColor"/>
        </svg>
      </div>
      <div class="ed-compare">
        <div class="ed-columns mono"><span>Today</span><span>With WAWZN</span></div>
        ${change.map(([before, after, slug]) => `
          <a href="${slug ? '/services/'+slug : '/contact?service=IT%20support'}"><span>${before}</span><span aria-hidden="true" class="ed-bridge"></span><span>${after}</span>${arrow}</a>`).join('')}
      </div>
    </div>
  </section>
</div>`
module.exports = { about, processPage }
