/* Lifocuz Smart FAQ — local, deterministic answers. No API, cookies or message transmission. */
(() => {
  'use strict';
  const script = document.currentScript;
  if (!script || document.getElementById('lf-faq-widget') || document.body.classList.contains('planner') || /\/(?:build-your-package\.html|fit-my-budget\/?)(?:$)/.test(location.pathname)) return;
  const root = new URL('../../', script.src);
  const page = path => new URL(path, root).href;
  const whatsapp = message => 'https://wa.me/917695831470?text=' + encodeURIComponent(message);
  const talk = (topic = 'our wedding photography') => ['Chat on WhatsApp', whatsapp("Hi Lifocuz! I'd like to discuss " + topic + ".")];
  const packages = [
    {id:'essential',name:'Essential',price:'₹86,000',description:'Candid photography, traditional photography and video, and two premium albums for wedding and reception. It does not include cinematic video.'},
    {id:'signature',name:'Signature',price:'₹1,26,000',description:'Everything in Essential, plus cinematic video for both events, a 3–5 minute highlights film and 30–60 second teaser.'},
    {id:'complete',name:'Complete',price:'₹1,98,000',description:'Signature coverage, plus pre-wedding photo and cinematic sessions, reception drone, wedding live streaming and LED walls for both events. Additional LED wall transport applies.'}
  ];
  const pkgLink = p => ['Enquire about ' + p.name, whatsapp("Hi Lifocuz! We're interested in the " + p.name + " package (" + p.price + ") for our wedding. Can we discuss it?")];
  const compare = ['Compare packages', page('wedding-photography-packages-chennai/#packages')];
  const builder = ['Build your package', page('build-your-package.html')];
  const trial = ['View photography trial', page('wedding-photography-trial-chennai/')];
  const delivery = ['View delivery process', page('delivery-process/')];
  const answers = {
    packages:{text:'Our wedding + reception estimates are Essential ₹86,000, Signature ₹1,26,000 and Complete ₹1,98,000. All three include traditional photo and video, candid photography and two albums. Signature adds cinematic films; Complete adds more coverage. Final scope is confirmed with our team.',links:[compare,...packages.map(pkgLink)]},
    budget:{text:'You can build a package around your budget and priorities. One traditional photographer and one traditional videographer for one event total ₹19,000 before extras. Use the live calculator for a personalised estimate, or discuss your budget with us.',links:[builder,talk('a package within our budget')]},
    custom:{text:'Yes! Choose wedding, reception or pre-wedding separately, then select photographers, video, albums and extras. Your estimated price updates automatically. You can also cover just the muhurtham or reception.',links:[builder,talk('a customised wedding package')]},
    trial:{text:'Try a 30-minute at-home photography session with 10 edited photos. The introductory price is ₹2,000 (regular ₹5,000), payable after your trial slot is confirmed. Confirm your wedding booking with Lifocuz and the full ₹2,000 is credited towards your wedding package. Slots and areas are limited.',links:[trial,talk('the ₹2,000 wedding photography trial')]},
    delivery:{text:'Delivery timelines depend on the coverage and deliverables. Before you book, our team confirms separate dates for edited photos, traditional films, cinematic highlights, teasers and albums as applicable. You will know the agreed schedule in writing.',links:[delivery,talk('photo, film and album delivery')]},
    editing:{text:'Culling and colour correction are included in traditional and candid photography. Editing is included with traditional video, and cinematic video includes highlights and teaser editing. Standard packages include all usable original JPEG photographs; RAW files are not automatically promised.',links:[compare,delivery]},
    albums:{text:'Every standard wedding + reception package includes two albums. The package page lists album sizes, pages, finishes and cover details. You can set album quantity to zero in a custom package.',links:[compare,builder]},
    drone:{text:'Drone coverage is a reception-only option and depends on venue permissions, weather and feasibility. Live streaming is a wedding-only option. Confirm the details with our team.',links:[builder,talk('drone or live streaming coverage')]},
    booking:{text:'Ready to talk? Message our team directly on WhatsApp. We can discuss your preferred package, dates and venues personally. An online estimate does not reserve a date.',links:[talk(),compare]},
    quote:{text:'The website shows planning estimates, not final confirmed quotations. Event duration, location, availability, extra hours and specific requirements may affect the quote. Transport is additional wherever applicable; LED wall transport is separate.',links:[builder,talk('our wedding photography quotation')]},
    services:{text:'Traditional photography focuses on rituals, portraits and family groups. Candid photography captures spontaneous emotions. Traditional video documents the event, while cinematic video creates a story-driven highlights film and teaser. Explore the services and choose what matters to you.',links:[compare,builder]},
    cancellation:{text:'Please contact Lifocuz to confirm the applicable cancellation or rescheduling terms for your booking. We will explain the agreed conditions before you confirm.',links:[['Read cancellation policy',page('cancellation-rescheduling/')],talk('rescheduling or cancellation')]},
    fallback:{text:'I can help with Lifocuz packages, pricing, custom coverage, editing, albums, trials and delivery. For anything specific to your wedding, our team will be happy to help personally.',links:[talk(),compare]}
  };
  function identify(question) {
    const q = question.toLowerCase().replace(/[^\p{L}\p{N}₹]+/gu,' ').trim();
    if (!q) return answers.fallback;
    if (/\b(trial|test shoot|sample shoot|photo trial|try a shoot|try before|demo|2000|2k)\b/.test(q)) return answers.trial;
    const p=packages.find(p=>new RegExp('\\b'+p.id+'\\b').test(q));
    if(p) return {text:p.name+' is '+p.price+' for wedding and reception. '+p.description+' Final scope is confirmed with our team.',links:[pkgLink(p),compare,builder]};
    if (/\b(cancel|cancellation|refund|reschedule|rescheduling|postpone|postponed)\b/.test(q)) return answers.cancellation;
    if (/\b(deliver|delivery|deliverables|receive|ready|turnaround|how long|when.*photos|when.*video|timeline|when.*album|days|weeks|months)\b/.test(q)) return answers.delivery;
    if (/\b(edit|editing|edited|retouch|retouching|retouched|cull|culling|colour correction|color correction|raw|jpeg|originals|original files|all photos)\b/.test(q)) return answers.editing;
    if (/\b(album|albums|photobook|photo book|prints|printing)\b/.test(q)) return answers.albums;
    if (/\b(drone|live ?stream|live ?streaming|aerial|led wall)\b/.test(q)) return answers.drone;
    if (/\b(difference|meaning|what is candid|what is traditional|what is cinematic|candid vs|cinematic vs|traditional vs)\b/.test(q)) return answers.services;
    if (/\b(budget|cheap|afford|affordable|under|within|lakh|lakhs|50000|50k|100000|1l|1 lakh)\b/.test(q)) return answers.budget;
    if (/\b(custom|customize|customise|customization|customisation|calculator|build|one event|single event|only reception|reception only|only wedding|wedding only|only the reception|only the wedding|muhurtham|engagement|pre wedding)\b/.test(q)) return answers.custom;
    if (/\b(date|dates|available|availability|reserve|booking|book|contact|phone|whatsapp|talk|team|call|venue|location|where)\b/.test(q)) return answers.booking;
    if (/\b(final|quote|quotation|transport|travel|charges|extra|tax|gst|hours|discount|payment|advance)\b/.test(q)) return answers.quote;
    if (/\b(price|prices|pricing|cost|costs|rate|rates|package|packages|how much|compare|charges|amount)\b/.test(q)) return answers.packages;
    if (/\b(candid|traditional|cinematic|cinematography|videography|photographer|photography)\b/.test(q)) return answers.services;
    return answers.fallback;
  }
  function element(tag, cls, text) {
    const e=document.createElement(tag);
    if(cls)e.className=cls;
    if(text)e.textContent=text;
    return e;
  }
  const styles=element('style');
  styles.textContent = [
    '#lf-faq-widget{--fq-ink:#18372e;--fq-paper:#faf8f3;--fq-gold:#a48143;position:fixed;left:calc(20px + env(safe-area-inset-left,0px));bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:60;font:15px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--fq-ink);isolation:isolate}',
    '#lf-faq-widget *,#lf-faq-widget *::before,#lf-faq-widget *::after{box-sizing:border-box}',
    '#lf-faq-widget [hidden]{display:none!important}',
    '#lf-faq-widget button,#lf-faq-widget input,#lf-faq-widget a{font:inherit}',
    '#lf-faq-widget button{cursor:pointer}',
    '#lf-faq-widget button:focus-visible,#lf-faq-widget a:focus-visible,#lf-faq-widget input:focus-visible{outline:3px solid #a48143;outline-offset:3px}',
    '#lf-faq-launch{display:flex;align-items:center;gap:9px;min-height:48px;border:1px solid #d7c8a8;border-radius:28px;padding:10px 17px;color:#fff;background:#18372e;box-shadow:0 4px 16px #18372e30;font-weight:650;white-space:nowrap}',
    '#lf-faq-launch svg{flex-shrink:0}',
    '#lf-faq-panel{position:absolute;left:0;bottom:64px;width:min(390px,calc(100vw - 40px));height:min(620px,calc(100vh - 106px));height:min(620px,calc(100dvh - 106px));min-height:0;display:flex;flex-direction:column;border:1px solid #e4d9c4;border-radius:20px;background:var(--fq-paper);overflow:hidden;box-shadow:0 14px 45px #132d2440}',
    '#lf-faq-panel header{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:15px 18px;background:#18372e;color:#fff;flex-shrink:0}',
    '#lf-faq-title{font-family:Georgia,serif;font-weight:500;font-size:22px;line-height:1.15;margin:0;color:#fff}',
    '#lf-faq-panel .fq-sub{margin:5px 0 0;font-size:12px;color:#e8d9ba}',
    '#lf-faq-close{width:42px;height:42px;display:grid;place-items:center;font-size:25px;line-height:1;border:1px solid #ffffff55;border-radius:50%;background:transparent;color:#fff;flex-shrink:0}',
    '#lf-faq-log{flex:1;min-height:0;overscroll-behavior:contain;overflow-y:auto;padding:15px 14px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin}',
    '#lf-faq-log .fq-msg{margin:0;max-width:100%;overflow-wrap:anywhere;border-radius:13px;border:1px solid #e4d9c4;background:#fff;padding:10px 12px;font-size:14px;line-height:1.48}',
    '#lf-faq-log .fq-user{align-self:flex-end;background:#e2ebdf;border:0;max-width:90%}',
    '#lf-faq-log .fq-bot{align-self:flex-start}',
    '#lf-faq-log .fq-links{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}',
    '#lf-faq-widget a.fq-action{display:inline-flex;align-items:center;min-height:40px;text-decoration:none;color:#18372e;border:1px solid #d4c5aa;background:#f7f2e7;border-radius:10px;padding:7px 10px;font-size:13px;font-weight:650;line-height:1.3}',
    '#lf-faq-widget a.fq-action:hover{background:#eaddc4}',
    '#lf-faq-widget a.fq-wa{background:#18372e;border-color:#18372e;color:#fff}',
    '#lf-faq-widget a.fq-wa:hover{background:#31584a}',
    '#lf-faq-widget .fq-quick{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px;flex-shrink:0}',
    '#lf-faq-widget .fq-chip{min-height:34px;padding:6px 10px;border:1px solid #d7c8a8;border-radius:16px;background:#fff;color:#18372e;font-size:12px;font-weight:600;line-height:1.25}',
    '#lf-faq-widget .fq-chip:hover{background:#eee2cc}',
    '#lf-faq-form{display:flex;gap:7px;padding:11px 14px;border-top:1px solid #e8e0d2;background:#fff;flex-shrink:0}',
    '#lf-faq-input{flex:1;min-width:0;border:1px solid #d7c8a8;border-radius:12px;padding:10px 11px;font-size:16px;color:#18372e;background:#fff}',
    '#lf-faq-send{min-width:48px;border:0;border-radius:12px;background:#18372e;color:#fff;font-weight:650;padding:8px 12px}',
    '#lf-faq-widget .fq-footer{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0 14px 12px;background:#fff;font-size:11px;color:#58665f;flex-shrink:0}',
    '#lf-faq-widget .fq-footer a{color:#18372e;text-decoration:underline;font-size:12px;font-weight:650}',
    '@media(max-width:560px){#lf-faq-widget{left:calc(12px + env(safe-area-inset-left,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px))}#lf-faq-panel{width:min(390px,calc(100vw - 24px));bottom:58px;height:min(600px,calc(100vh - 86px));height:min(600px,calc(100dvh - 86px));border-radius:16px}#lf-faq-launch{min-height:46px;padding:9px 14px}#lf-faq-widget .fq-quick{padding-bottom:8px}#lf-faq-log{padding:11px}}',
    '@media(max-height:480px){#lf-faq-panel{height:calc(100dvh - 82px)}#lf-faq-panel header{padding:8px 12px}#lf-faq-widget .fq-sub,#lf-faq-widget .fq-quick{display:none}}'
  ].join('\n');
  document.head.append(styles);
  const widget=element('div');widget.id='lf-faq-widget';
  const launch=element('button',null);launch.id='lf-faq-launch';launch.type='button';
  launch.setAttribute('aria-expanded','false');launch.setAttribute('aria-controls','lf-faq-panel');
  launch.innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.5 11.5a8 8 0 0 1-8 8H6l-3 2 1.4-5A8 8 0 1 1 20.5 11.5Z"/><path d="M8 10h8M8 14h5" stroke-linecap="round"/></svg><span>Ask Lifocuz</span>';
  const panel=element('section');panel.id='lf-faq-panel';panel.hidden=true;
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','false');panel.setAttribute('aria-labelledby','lf-faq-title');
  const header=element('header');const titleWrap=element('div');
  const title=element('h2',null,'Ask Lifocuz');title.id='lf-faq-title';
  titleWrap.append(title,element('p','fq-sub','Wedding photography • Quick answers'));
  const close=element('button',null,'×');close.id='lf-faq-close';close.type='button';close.setAttribute('aria-label','Close chatbot');
  header.append(titleWrap,close);
  const log=element('div');log.id='lf-faq-log';log.setAttribute('role','log');log.setAttribute('aria-live','polite');log.setAttribute('aria-relevant','additions');log.setAttribute('aria-label','Conversation');
  function addMessage(kind,text,links=[]){
    const msg=element('div','fq-msg '+(kind==='user'?'fq-user':'fq-bot'));
    const speaker=element('span');speaker.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';speaker.textContent=kind==='user'?'You: ':'Lifocuz: ';
    msg.append(speaker,document.createTextNode(text));
    if(links.length){
      const group=element('div','fq-links');
      links.forEach(([label,url])=>{
        const a=element('a','fq-action',label);a.href=url;
        if(url.startsWith('https://wa.me/')){a.classList.add('fq-wa');a.target='_blank';a.rel='noopener noreferrer'}
        group.append(a);
      });msg.append(group);
    }
    log.append(msg);
    requestAnimationFrame(()=>{log.scrollTop=log.scrollHeight});
  }
  const quick=element('div','fq-quick');quick.setAttribute('aria-label','Suggested questions');
  const prompts=[['Packages & pricing','packages'],['Fit my budget','budget'],['Customise','custom'],['₹2,000 trial','trial'],['Delivery','delivery'],['Editing','editing']];
  for(const [label,key] of prompts){
    const b=element('button','fq-chip',label);b.type='button';
    b.addEventListener('click',()=>{addMessage('user',label);const a=answers[key];addMessage('bot',a.text,a.links)});
    quick.append(b);
  }
  const form=element('form');form.id='lf-faq-form';
  const input=element('input');input.id='lf-faq-input';input.type='text';input.placeholder='Ask a question…';input.maxLength=200;input.autocomplete='off';input.setAttribute('aria-label','Ask a question about Lifocuz');input.required=true;
  const send=element('button',null,'Send');send.id='lf-faq-send';send.type='submit';
  form.append(input,send);
  form.addEventListener('submit',e=>{e.preventDefault();const q=input.value.trim();if(!q)return;addMessage('user',q);const a=identify(q);addMessage('bot',a.text,a.links);input.value='';input.focus()});
  const footer=element('div','fq-footer');footer.append(element('span',null,'Smart FAQ • Not a live agent'));
  const human=element('a',null,'Talk to our team ↗');human.href=talk()[1];human.target='_blank';human.rel='noopener noreferrer';footer.append(human);
  panel.append(header,log,quick,form,footer);
  widget.append(launch,panel);document.body.append(widget);
  let started=false;
  function setOpen(open,focus=true){
    panel.hidden=!open;launch.setAttribute('aria-expanded',String(open));
    if(open){if(!started){started=true;addMessage('bot','Hi! Planning your wedding? I can help you compare packages, explore your budget or get to know our photography experience. What would you like to know?')}if(focus)close.focus()}
    else if(focus)launch.focus();
  }
  launch.addEventListener('click',()=>setOpen(panel.hidden));
  close.addEventListener('click',()=>setOpen(false));
  widget.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();setOpen(false)}});
})();
