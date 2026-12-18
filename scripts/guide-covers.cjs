module.exports = function cover(i){
  const art={
    3:`<g fill="none" stroke="#888" stroke-width="2">
      <path d="M87 125H137C175 125 157 66 197 66H334M137 125C175 125 157 184 197 184H334"/>
      <circle cx="83" cy="125" r="33" fill="#202020"/>
      <path d="M67 125h30m-10-10 10 10-10 10" stroke="#eee"/>
      <rect x="199" y="39" width="130" height="54" rx="12" fill="#2a2a2a"/>
      <rect x="199" y="157" width="130" height="54" rx="12" fill="#ddd"/>
      <circle cx="349" cy="66" r="6" fill="#acd3cf"/><circle cx="349" cy="184" r="6" fill="#e7c49f"/>
    </g><g text-anchor="middle"><text x="264" y="75">n8n</text><text x="264" y="193" fill="#161616">Zapier</text></g>`,
    6:`<g transform="rotate(-5 210 126)">
      <rect x="32" y="40" width="247" height="68" rx="22" fill="#303335" stroke="#555"/>
      <text x="51" y="81">Can I book Friday?</text>
      <rect x="99" y="119" width="286" height="78" rx="23" fill="#e2e6e5"/>
      <text x="118" y="154" fill="#151617">Friday at 10 works.</text>
      <text x="120" y="180" font-size="15" fill="#515858">Booking confirmed</text>
      <path d="M328 172l6 6 13-14m-9 9 5 5 13-14" fill="none" stroke="#37716d" stroke-width="2.5"/>
    </g>`,
    1:`<path d="M64 29V204H369 M64 116H369M214 30V204" fill="none" stroke="#555" stroke-dasharray="4 5"/>
      <rect x="217" y="29" width="152" height="84" rx="9" fill="#afdfda15"/>
      <g fill="#888"><circle cx="105" cy="158" r="10"/><circle cx="168" cy="69" r="8"/><circle cx="246" cy="177" r="13"/><circle cx="133" cy="131" r="5"/></g>
      <circle cx="290" cy="60" r="18" fill="#b3d2ce33"/><circle cx="290" cy="60" r="8" fill="#c7f1ec"/>
      <text x="236" y="99" font-size="20">Start here</text>
      <g fill="#bbb" font-size="15"><text x="245" y="228">Time saved →</text><text transform="translate(47 155) rotate(-90)">Frequency ↑</text></g>`,
    0:`<g transform="rotate(6 210 125)"><rect x="109" y="21" width="196" height="210" fill="#e3e3e3" rx="8"/><text x="130" y="67" fill="#111">Invoice</text><path d="M130 90h151M130 106h118M130 122h151" stroke="#999" stroke-width="4"/><rect x="173" y="143" width="164" height="60" rx="30" fill="#243632" stroke="#b4ceca"/><text x="206" y="182">✓ Paid</text></g>`,
    5:`<path d="M64 123H358" stroke="#777" stroke-width="2"/>
      ${['Lead','Demo','Won'].map((label,j)=>`<circle cx="${74+136*j}" cy="123" r="36" fill="${j===2?'#dcece9':'#222'}" stroke="#999"/><text x="${74+136*j}" y="132" fill="${j===2?'#111':'#ddd'}" text-anchor="middle">${j===2?'✓':'0'+(j+1)}</text><text x="${74+136*j}" y="195" text-anchor="middle" font-size="20">${label}</text>`).join('')}`
  }
  return art[i] ? `<svg class="guide-cover" viewBox="0 0 420 250" width="100%" fill="#eee" font-family="Geist,Arial,sans-serif" font-size="25">${art[i]}</svg>` : ''
}
