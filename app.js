const $ = selector => document.querySelector(selector);
const mode = $('#theme');
function setMode(light) {
  document.documentElement.classList.toggle('light',light);
  mode.textContent = light ? '☾' : '☼';
  mode.setAttribute('aria-label',light ? 'Switch to dark mode' : 'Switch to light mode');
}
try {setMode(localStorage.getItem('mode')==='light')} catch {}
mode.onclick=()=>{
  const light=!document.documentElement.classList.contains('light');
  setMode(light);
  try {localStorage.setItem('mode',light?'light':'dark')} catch {}
};

function selection(selector, change){
  const buttons = [...document.querySelectorAll(selector+' button')];
  buttons.forEach((b,i)=>b.onclick=()=>{
    buttons.forEach(other=>other.setAttribute('aria-pressed',String(other===b)));
    change(i);
  });
  buttons[0].click();
}

// Square board in local coordinates, projected onto the four isometric axes.
const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function pcb(level,active){
  const accent=active?'#70ffe3':'#568ca0';
  const y=110+82*level;
  const title=['ANDROID','LINUX','ARM'][level];
  const trace=repeat(4,k=>`<g transform="rotate(${90*k})">`+
    repeat(13,i=>{
      const d=i*8-48, bend=(i%3)*7;
      return `<path d="M${d} -49 v-${10+bend} l${d/4} -12 V-104" fill="none" stroke="${accent}" stroke-width="${i%3?1:2}" opacity=".7"/>
      <rect x="${d*1.25-2}" y="-115" width="4" height="10" fill="${i%4?accent:'#ffce82'}" rx="1"/>`
    })+
    `<circle cx="101" cy="-101" r="5" stroke="${accent}" fill="#13242e"/>
    <path d="M65 -52h13v-14h24v-15H80M53 -43h36l20 -20M86 -92h-9l-10 10" fill="none" stroke="${accent}"/>
    <rect x="58" y="-30" width="22" height="60" fill="#061923" stroke="${accent}" rx="3"/>
    </g>`);
  return `<g transform="translate(265 ${y})">
    <path d="M-217 0L0 105 217 0v15L0 120 -217 15Z" fill="#0b2837" stroke="${accent}"/>
    <path d="M0 105v15L217 15V0" fill="#11565c" opacity=".62"/>
    <g transform="matrix(.9 .435 -.9 .435 0 0)">
    <rect x="-120" y="-120" width="240" height="240" fill="url(#board)" rx="5" stroke="${accent}" stroke-width="${active?3:1.3}"/>
    ${trace}
    <rect x="-54" y="-54" width="108" height="108" fill="#07161c" rx="7" stroke="${accent}" stroke-width="2"/>
    <rect x="-47" y="-47" width="94" height="94" fill="url(#die)" rx="5" stroke="${accent}"/>
    <path d="M-38 -24v-14h14m48 0h14v14m0 48v14H24m-48 0h-14V24" fill="none" stroke="${accent}" stroke-width="2"/>
    </g>
    <text y="5" font-family="monospace" font-size="16" letter-spacing="2" font-weight="bold" text-anchor="middle" fill="${active?'#a0ffe9':'#c0d8e2'}">${title}</text>
    <path d="M-214 7L-1 110 214 7" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="3 6"/>
    </g>`;
}
selection('.switches', i=>{
  $('#drawing').innerHTML=pcb(2,i===2)+pcb(1,i===1)+pcb(0,i===0);
  $('#layer').textContent=['SurfaceFlinger → Hardware Composer','DRM/KMS → Display driver','DSI → GMSL link → Panel'][i];
});
const cases=[
  ['Where did 17 ms go?', [4,3,9],[4,3,26], 'ms',
   'Input to submit (teal) stays at 4 ms and submit to commit (blue) at 3 ms. Commit to present (gold) rises from 9 to 26 ms. I’d check fence timing and vblank alignment next.','automotive-display-stack'],
  ['Five slots, three valid IDs', [3],[3,2], 'IDs',
   'The producer writes three IDs (teal). Sending all five slots exposes two untouched entries (blue). Returning the written length avoids both zero and stale IDs.','automotive-display-stack'],
  ['The last step stayed at 16 ms', [8,6,16],[8,47,16], 'ms',
   'Power takes 8 ms (teal). The bridge lock interval (blue) grows from 6 to 47 ms. Presentation (gold) still takes 16 ms, so the first useful measurement is the link lock signal.','kernel-debugging-lab']
];
selection('#choices', i=>{
  const [title,a,b,unit,description,repo]=cases[i];
  $('#finding').textContent=title;
  $('#explain').textContent=description;
  $('#source').href='https://github.com/nilprajapati97/'+repo;
  const total=values=>values.reduce((sum,x)=>sum+x,0);
  $('#chart').innerHTML=[a,b].map((values,j)=>{
    const label=i===1?['Written','Capacity'][j]:['Reference','Observed'][j];
    const parts=values.map(x=>`<b style="width:${100*x/total(b)}%" title="${x} ${unit}"></b>`).join('');
    return `<div class="bar">${label}<div>${parts}</div><em>${total(values)} ${unit}</em></div>`;
  }).join('');
});
