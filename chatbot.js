/* ================================================================
   HK Assistant v4.1 — Voice + Project-by-name + CV shortcut
   (Privacy: phone & DOB removed from public KB)
   ================================================================ */
(function(){
  const FAB   = document.getElementById('chatFab');
  const PANEL = document.getElementById('chatPanel');
  const BODY  = document.getElementById('chatBody');
  const QUICK = document.getElementById('chatQuick');
  const FORM  = document.getElementById('chatForm');
  const INPUT = document.getElementById('chatInput');
  const CLOSE = document.getElementById('chatClose');
  const MIC   = document.getElementById('chatMic');
  if(!FAB || !PANEL) return;

  const SESSION_KEY = 'hk_chat_history_v4';
  const CONTEXT_KEY = 'hk_chat_context_v4';
  let history = [], context = { lastIntent:null, lastTopic:null };
  try { history = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '[]'); } catch(e){}
  try { context = Object.assign(context, JSON.parse(sessionStorage.getItem(CONTEXT_KEY) || '{}')); } catch(e){}
  let greeted = history.length > 0;

  const save = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(history.slice(-50)));
      sessionStorage.setItem(CONTEXT_KEY, JSON.stringify(context));
    } catch(e){}
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  const rand = arr => arr[Math.floor(Math.random()*arr.length)];

  function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m)return n;if(!n)return m;const row=new Array(n+1).fill(0).map((_,i)=>i);for(let i=1;i<=m;i++){let prev=i;for(let j=1;j<=n;j++){const t=row[j];row[j]=a[i-1]===b[j-1]?row[j-1]:Math.min(row[j-1],row[j],prev)+1;prev=t}}return row[n]}
  function fuzzyMatch(w,t){if(!w||!t)return 0;if(w===t)return 1;if(t.includes(w)||w.includes(t))return 0.85;const d=lev(w,t);const m=Math.max(w.length,t.length);return Math.max(0,1-d/m)}

  function buildKB(){
    const kb = {
      name:"Harekrishna Patel",
      tagline:"Web Creator • Tech Enthusiast • Inventory Professional",
      about:"Technology-focused learner with hands-on experience in inventory & stock management. Currently pursuing Online B.Tech from LPU University, Punjab while working as Stock Manager at Prem Mart.",
      email:"pharekrishna09@gmail.com",
      emailAlt:"pharekrishna07@gmail.com",
      home:"Risaura, Patel Nagar, Siwan, Bihar",
      currentCity:"Ranchi, Jharkhand",
      location:"Siwan, Bihar (home) • Ranchi, Jharkhand (work)",
      languages:["Hindi","English"],
      nationality:"Indian",
      availability:"Available for opportunities",
      education:[
        {degree:"Online B.Tech", institute:"LPU University, Punjab", year:"Ongoing"},
        {degree:"B.Sc Zoology (Hons)", institute:"Radha Govind University, Ramgarh", year:""},
        {degree:"Intermediate", institute:"High School Mahamda, Siwan", year:"2022 • 64.8%"},
        {degree:"Matriculation", institute:"High School Mahamda, Siwan", year:"2020 • 71.2%"}
      ],
      experience:[
        {role:"Stock Manager", company:"Prem Mart", duration:"Apr 2023 – Present", location:"Booty, Ranchi, Jharkhand"},
        {role:"Stock Handler / Inventory Assistant", company:"Hindustan Distributors", duration:"Aug 2022 – Dec 2022", location:"Gurugram, Haryana"},
        {role:"Checker", company:"Kapoor Costyn Exports", duration:"May 2022 – Aug 2022", location:"Sahnewal, Ludhiana, Punjab"}
      ],
      certifications:[
        "ADCA – Advance Diploma in Computer Application",
        "Solar Panel Installation Technician (ELE/Q5901, V3.0) – Skill India / NSDC (2025)"
      ],
      skills:["HTML","CSS","JavaScript","Supabase","GitHub Pages","MS Word","MS Excel","MS PowerPoint","Data Entry","Inventory Management"],
      strengths:["Self-motivated & disciplined","Good communication & teamwork","Strong organizing","Willingness to learn","Positive attitude & leadership"],
      interests:"Tech, design & automation",
      projects:[], socials:[]
    };
    document.querySelectorAll('#projectGrid a').forEach(a => {
      const t = a.querySelector('b')?.textContent?.trim();
      const s = a.querySelector('small')?.textContent?.trim();
      if(t) kb.projects.push({ title:t, subtitle:s||'', url:a.getAttribute('href')||'' });
    });
    document.querySelectorAll('#socialGrid a').forEach(a => {
      const t = a.querySelector('b')?.textContent?.trim();
      if(t) kb.socials.push({ title:t, url:a.getAttribute('href')||'' });
    });
    return kb;
  }

  const INTENTS = {
    greet:{words:['hi','hello','hey','namaste','hii','hlo','helo','sup','yo','namaskar','salaam','hola','gm'],
      reply:()=>rand([
        `Hey! 👋 Main **HK Assistant** hoon. Kuch bhi pucho — projects, skills, CV, ya contact.`,
        `Namaste! 🙏 Kya jaanna chahoge?`,
        `Hello! 😊 Pucho kuch bhi.`
      ]),
      chips:['About','Projects','Skills','CV']},

    smalltalk:{words:['kaise ho','kya haal','kya hal','kaisa hai','kya kar rahe','how are you','whats up','thik ho','theek ho','khana','khaya','kha liya','khana khaya','aap kaise','tum kaise','kya chal raha'],
      reply:()=>{
        const q=(context._lastQ||'').toLowerCase();
        if(q.includes('khana')||q.includes('khaya')) return rand([
          `Main AI hoon, khana nahi khata 😄 Tumne khaya? Ab batao kya jaanna hai?`,
          `Khana? Main toh code pe chalta hoon 😎 Tum batao — kya puchna hai?`
        ]);
        return rand([
          `Ekdum badhiya! 😄 Tum batao, kya jaanna chahoge?`,
          `Mast! 🚀 Pucho kuch bhi.`,
          `AI hoon, kabhi thakta nahi 😎 Help chahiye?`,
          `All good! 🙌 Kya dekhna hai?`
        ]);
      },
      chips:['About','Projects','CV','Contact']},

    about:{words:['about','who','intro','bio','kaun','kon','tum kaun','harekrishna kaun','parichay','introduce','yourself'],
      reply:kb=>rand([
        `**${kb.name}** — ${kb.tagline}.\n\n${kb.about}`,
        `**${kb.name}** — Stock Manager at Prem Mart, tech enthusiast, Online B.Tech at LPU. 🎯`
      ]),
      chips:['Education?','Experience?','Skills?','CV']},

    cv:{words:['cv','resume','biodata','download','pdf','full detail','sab batao','pura batao','summary'],
      reply:kb=>`📋 **CV Summary:**\n\n📍 ${kb.home}\n📧 ${kb.email}\n\n🎓 ${kb.education[0].degree} (LPU) + ${kb.education[1].degree}\n💼 ${kb.experience[0].role} @ ${kb.experience[0].company}\n\n📄 **Download PDF:** Page pe **"📄 Download CV"** button tap karo, ya direct: <a href="cv.pdf" download style="color:#28d17c;font-weight:800">cv.pdf</a>`,
      chips:['Education?','Experience?','Contact?']},

    projects:{words:['project','work','portfolio','kya banaya','built','kaam dikhao','websites','apps'],
      reply:kb=>{
        if(!kb.projects.length) return `Projects load ho rahe hain — thoda scroll karo. 🚀`;
        return `Yeh rahe unke projects 👇\n\n${kb.projects.map(p=>`• **${p.title}**${p.subtitle?' — '+p.subtitle:''}`).join('\n')}\n\nKisi specific project ka naam bolo toh aur detail dunga.`;
      },
      chips:['Skills?','Contact?','About']},

    skills:{words:['skill','tech','stack','technology','expertise','kya aata','knowledge','tool'],
      reply:kb=>`**Tech skills:**\n\n${kb.skills.slice(0,5).map(s=>'• '+s).join('\n')}\n\n**Business/ops:**\n\n${kb.skills.slice(5).map(s=>'• '+s).join('\n')}`,
      chips:['Projects?','Experience?','Contact?']},

    contact:{words:['contact','email','reach','baat','milna','hire','connect','mail','message','linkedin','instagram','social'],
      reply:kb=>`📧 **Email:** ${kb.email}\n\nPage pe **"Email Me"** button se direct mail bhej sakte ho. Social links "Connect" section mein hain. 🔗`,
      chips:['Projects?','Skills?','About']},

    education:{words:['education','study','college','degree','padhai','school','university','graduation','bsc','btech','b.tech','zoology','lpu','qualification'],
      reply:kb=>`🎓 **Education:**\n\n${kb.education.map(e=>`• **${e.degree}** — ${e.institute}${e.year?' ('+e.year+')':''}`).join('\n')}`,
      chips:['Certifications?','Experience?','Skills?']},

    experience:{words:['experience','job','kaam kaha','work exp','career','company','professional','employment'],
      reply:kb=>`💼 **Work experience:**\n\n${kb.experience.map(e=>`• **${e.role}** at **${e.company}**\n  ${e.duration} • ${e.location}`).join('\n\n')}`,
      chips:['Skills?','Education?','About']},

    certifications:{words:['certificate','certification','course','adca','solar','nsdc','diploma','training'],
      reply:kb=>`🏆 **Certifications:**\n\n${kb.certifications.map(c=>'• '+c).join('\n')}`,
      chips:['Education?','Skills?']},

    strengths:{words:['strength','quality','speciality','unique','talent','kya achha'],
      reply:kb=>`💪 **Key strengths:**\n\n${kb.strengths.map(s=>'• '+s).join('\n')}`,
      chips:['Skills?','Experience?','About']},

    location:{words:['location','where','kahan','city','live','rehta','based','address','ghar','home','gaon'],
      reply:kb=>`📍 **Home:** ${kb.home}\n📍 **Work:** ${kb.currentCity}`,
      chips:['Contact?','Experience?','About']},

    available:{words:['available','free','open to work','hiring','opportunity','join','collab','freelance'],
      reply:kb=>`✅ **${kb.availability}**\n\nContact: **${kb.email}**`,
      chips:['Contact?','Projects?']},

    thanks:{words:['thanks','thank','shukriya','dhanyavad','thx'],
      reply:()=>rand([`Koi baat nahi! 😊`,`Anytime! 🙌`]),
      chips:['Projects?','Contact?']},

    bye:{words:['bye','goodbye','tata','chalo','see ya','later','exit'],
      reply:()=>`Bye! 👋 Contact ke liye "Email Me" tap karo.`,
      chips:['Contact?']},

    followup:{words:['aur','more','aage','detail','explain','batao','aur batao','tell me more'],
      reply:kb=>{
        const last=context.lastIntent;
        if(!last||last==='followup') return `Kaunsa topic? **Projects**, **Skills**, **Education**, ya **Contact** pucho.`;
        const f={
          about:`**${kb.name}** ke baare mein aur:\n\n• 🎓 ${kb.education[0].degree} (LPU)\n• 💼 ${kb.experience[0].role} @ ${kb.experience[0].company}\n• 📍 ${kb.home}`,
          education:`Education detail:\n\n${kb.education.map(e=>`• **${e.degree}** — ${e.institute}${e.year?' ('+e.year+')':''}`).join('\n')}`,
          experience:`Experience detail:\n\n${kb.experience.map(e=>`• **${e.role}** @ **${e.company}** (${e.duration})`).join('\n\n')}`,
          skills:`Skills breakdown:\n\n• Frontend: HTML, CSS, JS\n• Backend: Supabase\n• Office: Word, Excel, PowerPoint\n• Ops: Inventory, Data Entry`,
          contact:`Contact:\n\n• 📧 **Email:** ${kb.email}\n• 📧 **Alternate:** ${kb.emailAlt}\n• 🔗 Social: "Connect" section`,
          projects:kb.projects.length?`Projects:\n\n${kb.projects.map(p=>`• **${p.title}**`).join('\n')}`:`Page pe dekh lo.`,
        };
        return f[last]||`Kaunsa topic?`;
      },
      chips:['Projects?','Skills?','Contact?']},
  };

  function findProjectMatch(q, kb){
    if(!kb.projects.length) return null;
    let best=null, bestScore=0.65;
    for(const p of kb.projects){
      const words = p.title.toLowerCase().split(/\s+/);
      for(const w of words){
        if(w.length < 3) continue;
        const score = q.includes(w) ? 1 : fuzzyMatch(q, w);
        if(score > bestScore){ bestScore = score; best = p; }
      }
    }
    return best;
  }

  function detectIntent(text){
    const q = text.toLowerCase().trim();
    const tokens = q.split(/\s+/).filter(Boolean);
    const hits = [];
    for(const [name, intent] of Object.entries(INTENTS)){
      let score = 0;
      for(const w of intent.words){
        if(q.includes(w)) score += w.split(/\s+/).length * 2;
        for(const t of tokens){
          if(t.length < 3) continue;
          const fm = fuzzyMatch(t, w);
          if(fm >= 0.8) score += fm;
        }
      }
      if(score > 0) hits.push({ name, score });
    }
    if(!hits.length) return null;
    hits.sort((a,b)=>b.score-a.score);
    if(hits.length >= 2 && hits[1].score >= hits[0].score * 0.85){
      return { primary:hits[0].name, secondary:hits[1].name };
    }
    return { primary:hits[0].name, secondary:null };
  }

  function bubble(text, who='bot'){
    const el = document.createElement('div');
    el.className = 'chat-msg ' + who;
    el.innerHTML = who === 'user'
      ? esc(text)
      : text.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
    BODY.appendChild(el);
    BODY.scrollTop = BODY.scrollHeight;
  }
  function typing(){
    const el = document.createElement('div');
    el.className = 'chat-typing';
    el.innerHTML = '<span></span><span></span><span></span>';
    BODY.appendChild(el);
    BODY.scrollTop = BODY.scrollHeight;
    return el;
  }
  function renderChips(list){
    QUICK.innerHTML = '';
    (list||[]).forEach(q=>{
      const b = document.createElement('button');
      b.textContent = q;
      b.onclick = () => send(q);
      QUICK.appendChild(b);
    });
  }

  function reply(userText){
    const q = userText.toLowerCase().trim();
    const KB = buildKB();
    context._lastQ = q;

    if(typeof window.HK_CHATBOT_AI === 'function') return { text: window.HK_CHATBOT_AI(q, KB), chips:null };

    const pm = findProjectMatch(q, KB);
    if(pm){
      return {
        text: `📁 **${pm.title}**\n\n${pm.subtitle?pm.subtitle+'\n\n':''}${pm.url?`<a href="${esc(pm.url)}" target="_blank" rel="noopener" style="color:#28d17c;font-weight:800">Open project ↗</a>`:'Details page pe available hain.'}`,
        chips: ['Projects?','Skills?','Contact?']
      };
    }

    const det = detectIntent(q);
    if(!det){
      return {
        text: rand([
          `Sorry, woh mujhe nahi pata 😅 Ye try karo:\n\n• **Projects**\n• **Skills**\n• **Education**\n• **Experience**\n• **Contact**\n• **CV**`,
          `Hmm, samajh nahi aaya 🤔 Pucho: **projects**, **skills**, **education**, ya **contact**.`
        ]),
        chips: ['About','Projects','CV','Contact']
      };
    }
    const primary = INTENTS[det.primary];
    let text = primary.reply(KB);
    let chips = primary.chips;
    if(det.secondary) text += '\n\n—\n\n' + INTENTS[det.secondary].reply(KB);

    context.lastIntent = det.primary;
    save();
    return { text, chips };
  }

  function send(text){
    const userMsg = (text||'').trim();
    if(!userMsg) return;
    bubble(userMsg, 'user');
    history.push({ who:'user', text:userMsg });
    save();
    INPUT.value = '';
    const t = typing();
    const delay = Math.min(900, 300 + userMsg.length * 8);
    setTimeout(()=>{
      t.remove();
      let answer;
      try{ answer = reply(userMsg); }catch(e){ answer = { text:'Oops, error 😅 Retry karo.', chips:null }; }
      const finish = a => {
        if(typeof a === 'string') a = { text:a, chips:null };
        bubble(a.text, 'bot');
        history.push({ who:'bot', text:a.text });
        save();
        if(a.chips) renderChips(a.chips);
      };
      if(answer && typeof answer.then === 'function'){
        answer.then(finish).catch(()=> finish({text:'Connection issue 😕', chips:null}));
      } else if(answer && answer.text !== undefined){
        finish(answer);
      } else { finish('Kuch samajh nahi aaya.'); }
    }, delay);
  }

  function renderAll(){
    BODY.innerHTML = '';
    history.forEach(m => bubble(m.text, m.who));
    renderChips(['About','Projects','Skills','CV','Contact']);
  }

  function openPanel(){
    PANEL.classList.add('open');
    PANEL.setAttribute('aria-hidden','false');
    FAB.classList.add('open');
    document.body.classList.add('chat-open');
    if(!greeted){
      const greet = rand([
        `Hey! 👋 Main **HK Assistant** hoon — kuch bhi pucho. Voice input 🎤 bhi available hai!`,
        `Namaste! 🙏 Pucho kuch bhi — CV summary bhi de sakta hoon.`,
        `Hi! 😊 Kya jaanna chahoge?`
      ]);
      bubble(greet, 'bot');
      history.push({ who:'bot', text:greet });
      save();
      greeted = true;
      renderChips(['About','Projects','Education?','Experience?','CV','Contact']);
    } else { renderAll(); }
    setTimeout(()=> INPUT.focus(), 250);
  }
  function closePanel(){
    PANEL.classList.remove('open');
    PANEL.setAttribute('aria-hidden','true');
    FAB.classList.remove('open');
    document.body.classList.remove('chat-open');
    stopListening();
  }

  /* -------- Voice input -------- */
  let recognition = null, listening = false;
  function stopListening(){
    if(recognition && listening){ try{ recognition.stop(); }catch(e){} }
    listening = false;
    MIC?.classList.remove('listening');
  }
  function initVoice(){
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!SR){ if(MIC){ MIC.style.display='none'; } return; }
    recognition = new SR();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = e => {
      const text = e.results[0][0].transcript;
      INPUT.value = text;
      send(text);
    };
    recognition.onend = () => { listening = false; MIC?.classList.remove('listening'); };
    recognition.onerror = () => { listening = false; MIC?.classList.remove('listening'); };
  }
  MIC?.addEventListener('click', ()=>{
    if(!recognition) initVoice();
    if(!recognition) return;
    if(listening){ stopListening(); return; }
    listening = true;
    MIC.classList.add('listening');
    try{ recognition.start(); }catch(e){ stopListening(); }
  });
  initVoice();

  FAB.addEventListener('click', ()=> PANEL.classList.contains('open') ? closePanel() : openPanel());
  CLOSE.addEventListener('click', closePanel);
  FORM.addEventListener('submit', e => { e.preventDefault(); send(INPUT.value); });

  window.HK_CHATBOT_OPEN = openPanel;
  window.HK_CHATBOT_ASK  = q => { openPanel(); setTimeout(()=> send(q), 300); };
})();
