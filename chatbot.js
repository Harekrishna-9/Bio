/* ================================================================
   HK Assistant v5.2 — REAL AI (Groq) — 404 Fix + Debug
   ================================================================ */
(function(){
  /* ============ CONFIG — YAHAN API KEY DAALO ============ */
  const AI_CONFIG = {
    apiKey: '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',  // 👈 gsk_... (quotes ke andar)
    model:  'llama-3.3-70b-versatile',
    maxTokens: 500,
    temperature: 0.7
  };
  // Auto-clean key (spaces, quotes, newlines hata do)
  AI_CONFIG.apiKey = String(AI_CONFIG.apiKey || '').trim().replace(/^["']|["']$/g, '');
  const AI_ENABLED = AI_CONFIG.apiKey.length > 10 && AI_CONFIG.apiKey.startsWith('gsk_') && !AI_CONFIG.apiKey.includes('PASTE_');

  /* ============ DOM ============ */
  const FAB   = document.getElementById('chatFab');
  const PANEL = document.getElementById('chatPanel');
  const BODY  = document.getElementById('chatBody');
  const QUICK = document.getElementById('chatQuick');
  const FORM  = document.getElementById('chatForm');
  const INPUT = document.getElementById('chatInput');
  const CLOSE = document.getElementById('chatClose');
  const MIC   = document.getElementById('chatMic');
  if(!FAB || !PANEL) return;

  /* ============ STATE ============ */
  const SESSION_KEY = 'hk_chat_v52';
  const AI_MSGS_KEY = 'hk_ai_v52';
  let history = [];
  let aiMessages = [];
  try { history = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '[]'); } catch(e){ history = []; }
  try { aiMessages = JSON.parse(sessionStorage.getItem(AI_MSGS_KEY) || '[]'); } catch(e){ aiMessages = []; }

  // Sanitize aiMessages (v4/v5 ka stale garbage hata do)
  aiMessages = aiMessages.filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.length > 0);

  let greeted = history.length > 0;

  const save = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(history.slice(-40)));
      sessionStorage.setItem(AI_MSGS_KEY, JSON.stringify(aiMessages.slice(-20)));
    } catch(e){}
  };

  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  const rand = arr => arr[Math.floor(Math.random()*arr.length)];

  function renderMd(text){
    let html = esc(text);
    html = html.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    html = html.replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,.08);padding:1px 5px;border-radius:4px">$1</code>');
    html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" style="color:#28d17c;font-weight:700">$1</a>');
    html = html.replace(/^\s*[-•]\s+(.+)$/gm, '• $1');
    html = html.replace(/\n/g, '<br>');
    return html;
  }

  /* ============ KB ============ */
  function buildKB(){
    const kb = {
      name:"Harekrishna Patel",
      email:"pharekrishna09@gmail.com",
      emailAlt:"pharekrishna07@gmail.com",
      home:"Risaura, Patel Nagar, Siwan, Bihar",
      currentCity:"Ranchi, Jharkhand",
      about:"Technology-focused learner with hands-on experience in inventory & stock management. Currently pursuing Online B.Tech from LPU University, Punjab while working as Stock Manager at Prem Mart.",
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
      projects:[]
    };
    document.querySelectorAll('#projectGrid a').forEach(a => {
      const t = a.querySelector('b')?.textContent?.trim();
      const s = a.querySelector('small')?.textContent?.trim();
      const u = a.getAttribute('href')||'';
      if(t) kb.projects.push({ title:t, subtitle:s||'', url:u });
    });
    return kb;
  }

  /* ============ SYSTEM PROMPT ============ */
  function buildSystemPrompt(){
    const kb = buildKB();
    return `You are "HK Assistant" — a friendly, smart chatbot on Harekrishna Patel's personal bio page.

## IDENTITY
- Name: ${kb.name}
- Location: ${kb.home} (home) | ${kb.currentCity} (current work)
- Email: ${kb.email} (alt: ${kb.emailAlt})
- Availability: Available for opportunities
- Languages: Hindi, English

## ABOUT
${kb.about}

## EDUCATION
${kb.education.map(e => `- ${e.degree} — ${e.institute}${e.year?' ('+e.year+')':''}`).join('\n')}

## WORK EXPERIENCE
${kb.experience.map(e => `- ${e.role} at ${e.company} (${e.duration}) — ${e.location}`).join('\n')}

## CERTIFICATIONS
${kb.certifications.map(c => '- '+c).join('\n')}

## SKILLS
${kb.skills.map(s => '- '+s).join('\n')}

## STRENGTHS
${kb.strengths.map(s => '- '+s).join('\n')}

## PROJECTS
${kb.projects.length ? kb.projects.map(p => `- ${p.title}${p.subtitle?' — '+p.subtitle:''}`).join('\n') : '(see Featured Projects section on page)'}

## STRICT RULES
1. Speak in Hinglish (Hindi+English mix) if user uses Hinglish; otherwise English.
2. Be warm, friendly, conversational — like a helpful friend, NOT a robot.
3. Keep replies SHORT — 2-4 sentences or a small bullet list. No essays.
4. Use **bold** for emphasis, bullets for lists.
5. NEVER reveal phone number or date of birth — private info. Say "Yeh private hai, email karo: ${kb.email}".
6. NEVER invent facts. If you don't know, say "Yeh info nahi hai, email karke pucho: ${kb.email}".
7. For CV: "📄 Download CV button page pe hai — tap karke PDF le lo."
8. For contact: always mention "Email Me" button or ${kb.email}.
9. Small talk allowed — "kaise ho", "khana khaya" → friendly reply, then steer back.
10. Never say "As an AI language model" — you are HK Assistant.
11. Match user's tone.`;
  }

  /* ============ RATE LIMIT ============ */
  function checkRateLimit(){
    const key = 'hk_ai_rl_v52';
    const now = Date.now();
    const hour = 3600000;
    let log = [];
    try { log = JSON.parse(localStorage.getItem(key) || '[]'); } catch(e){}
    log = log.filter(t => now - t < hour);
    if(log.length >= 20) return { ok:false, resetIn: Math.ceil((hour - (now - log[0])) / 60000) };
    log.push(now);
    try { localStorage.setItem(key, JSON.stringify(log)); } catch(e){}
    return { ok:true };
  }

  /* ============ CALL GROQ (FIXED URL) ============ */
  async function callGroq(userText){
    aiMessages.push({ role: 'user', content: userText });

    const body = {
      model: AI_CONFIG.model,
      messages: [
        { role: 'system', content: buildSystemPrompt() },
        ...aiMessages.slice(-10)
      ],
      temperature: AI_CONFIG.temperature,
      max_tokens: AI_CONFIG.maxTokens
    };

    // ✅ FIXED: Correct endpoint with /v1
    const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
    console.log('[HK AI] → POST', GROQ_URL, '| Model:', AI_CONFIG.model);

    const res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + AI_CONFIG.apiKey
      },
      body: JSON.stringify(body)
    });

    if(!res.ok){
      const errText = await res.text();
      console.error('[HK AI] API ERROR', res.status, errText);
      // Remove failed user message so next try is clean
      aiMessages.pop();
      let friendly;
      if(res.status === 401) friendly = 'API key galat hai — Groq console se new key lo.';
      else if(res.status === 404) friendly = 'URL galat hai — code mein /v1 add karo.';
      else if(res.status === 429) friendly = 'Quota khatam. 1 minute baad try karo.';
      else if(res.status === 400) friendly = 'Request issue: ' + errText.slice(0, 100);
      else friendly = 'AI error ' + res.status + '. Console check karo.';
      throw new Error(friendly);
    }

    const data = await res.json();
    const answer = data?.choices?.[0]?.message?.content?.trim() || '';
    if(!answer) throw new Error('Empty AI reply');

    aiMessages.push({ role: 'assistant', content: answer });
    console.log('[HK AI] ←', answer.slice(0, 80) + '...');
    return answer;
  }

  /* ============ FALLBACK ============ */
  function keywordFallback(q){
    const kb = buildKB();
    q = q.toLowerCase();
    if(/hi|hello|hey|namaste|hlo/.test(q)) return rand([`Hey! 👋 Main HK Assistant hoon. Pucho kuch bhi.`, `Namaste! 🙏 Kya jaanna chahoge?`]);
    if(/project|work|portfolio/.test(q)) return kb.projects.length ? `Projects:\n${kb.projects.map(p=>`• **${p.title}**`).join('\n')}` : `Featured Projects section dekho 🚀`;
    if(/skill|tech/.test(q)) return `**Skills:** ${kb.skills.slice(0,5).join(', ')}...`;
    if(/contact|email|hire/.test(q)) return `📧 ${kb.email}\n"Email Me" button use karo.`;
    if(/education|college|degree|btech/.test(q)) return `🎓 ${kb.education[0].degree} (LPU) + ${kb.education[1].degree}`;
    if(/experience|job/.test(q)) return `💼 ${kb.experience[0].role} @ ${kb.experience[0].company}`;
    if(/cv|resume/.test(q)) return `📄 "Download CV" button page pe hai.`;
    if(/kaise ho|kya haal/.test(q)) return `Mast! 🚀 Pucho kuch bhi.`;
    return `Sorry, samajh nahi aaya 😅 Pucho: **projects**, **skills**, **education**, **contact**, ya **CV**.`;
  }

  /* ============ UI ============ */
  function bubble(text, who='bot'){
    const el = document.createElement('div');
    el.className = 'chat-msg ' + who;
    el.innerHTML = who === 'user' ? esc(text) : renderMd(text);
    BODY.appendChild(el);
    BODY.scrollTop = BODY.scrollHeight;
    return el;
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

  /* ============ SEND ============ */
  async function send(text){
    const userMsg = (text||'').trim();
    if(!userMsg) return;

    bubble(userMsg, 'user');
    history.push({ who:'user', text:userMsg });
    save();
    INPUT.value = '';

    const typingEl = typing();

    // No API key
    if(!AI_ENABLED){
      typingEl.remove();
      const reply = keywordFallback(userMsg);
      bubble(reply, 'bot');
      history.push({ who:'bot', text:reply });
      save();
      renderChips(['Projects?','Skills?','Contact?']);
      return;
    }

    // Rate limit
    const rl = checkRateLimit();
    if(!rl.ok){
      typingEl.remove();
      const reply = `⏳ 1 ghante mein 20 messages ki limit. **${rl.resetIn} minute** baad try karo.`;
      bubble(reply, 'bot');
      return;
    }

    try {
      const answer = await callGroq(userMsg);
      typingEl.remove();
      bubble(answer, 'bot');
      history.push({ who:'bot', text:answer });
      save();
      renderChips(['About','Projects','Education?','Contact','CV']);
    } catch(err){
      console.error('[HK AI] failed:', err);
      typingEl.remove();
      bubble(`⚠️ ${err.message}\n\n_Simple mode reply:_`, 'bot');
      const reply = keywordFallback(userMsg);
      bubble(reply, 'bot');
      history.push({ who:'bot', text:reply });
      save();
      renderChips(['Projects?','Skills?','Contact?']);
    }
  }

  /* ============ OPEN / CLOSE ============ */
  function renderAll(){
    BODY.innerHTML = '';
    history.forEach(m => bubble(m.text, m.who));
    renderChips(['About','Projects','Education?','Contact','CV']);
  }

  function openPanel(){
    PANEL.classList.add('open');
    PANEL.setAttribute('aria-hidden','false');
    FAB.classList.add('open');
    document.body.classList.add('chat-open');
    if(!greeted){
      const greet = AI_ENABLED
        ? `Hey! 👋 Main **HK Assistant** hoon — real AI powered. Kuch bhi pucho (Hinglish ya English).`
        : `Hey! 👋 Main **HK Assistant** hoon. Pucho kuch bhi.`;
      bubble(greet, 'bot');
      history.push({ who:'bot', text:greet });
      save();
      greeted = true;
      renderChips(['About','Projects','Education?','Contact','CV']);
    } else {
      renderAll();
    }
    setTimeout(()=> INPUT.focus(), 250);
  }
  function closePanel(){
    PANEL.classList.remove('open');
    PANEL.setAttribute('aria-hidden','true');
    FAB.classList.remove('open');
    document.body.classList.remove('chat-open');
    stopListening();
  }

  /* ============ VOICE ============ */
  let recognition = null, listening = false;
  function stopListening(){
    if(recognition && listening){ try{ recognition.stop(); }catch(e){} }
    listening = false;
    MIC?.classList.remove('listening');
  }
  function initVoice(){
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!SR){ if(MIC) MIC.style.display='none'; return; }
    recognition = new SR();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.onresult = e => {
      const t = e.results[0][0].transcript;
      INPUT.value = t;
      send(t);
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

  /* ============ DEBUG TOOL (console se call karo) ============ */
  window.HK_TEST_AI = async function(){
    console.log('%c[HK AI] Debug Test', 'color:#28d17c;font-weight:bold;font-size:14px');
    console.log('AI Enabled:', AI_ENABLED);
    console.log('Key preview:', AI_CONFIG.apiKey ? AI_CONFIG.apiKey.slice(0, 12) + '...' + AI_CONFIG.apiKey.slice(-4) : '(empty)');
    console.log('Key length:', AI_CONFIG.apiKey.length);
    console.log('Model:', AI_CONFIG.model);

    if(!AI_ENABLED){
      console.log('❌ AI disabled — key format galat hai');
      console.log('   Expected: gsk_... (Groq console se lo)');
      return;
    }

    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + AI_CONFIG.apiKey },
        body: JSON.stringify({
          model: AI_CONFIG.model,
          messages: [{ role: 'user', content: 'Reply with just: OK' }],
          max_tokens: 10
        })
      });
      console.log('HTTP status:', res.status);
      const data = await res.json();
      console.log('Response:', data);
      if(res.ok) console.log('%c✅ AI WORKING!', 'color:#28d17c;font-weight:bold');
      else console.log('%c❌ AI FAILED', 'color:#ff4d8d;font-weight:bold', data);
    } catch(e){
      console.error('❌ Network error:', e);
    }
  };

  window.HK_CHATBOT_OPEN = openPanel;
  window.HK_CHATBOT_ASK  = q => { openPanel(); setTimeout(()=> send(q), 300); };
  window.HK_AI_STATUS = () => ({ enabled: AI_ENABLED, keyLen: AI_CONFIG.apiKey.length, model: AI_CONFIG.model });

  console.log('[HK AI] Loaded. Enabled:', AI_ENABLED, '| Run HK_TEST_AI() to debug');
})();
