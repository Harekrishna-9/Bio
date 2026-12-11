/* ================================================================
   HK Assistant v5 — REAL AI (Groq + Llama 3.3 70B)
   Streaming • Context memory • Full CV in system prompt
   Fallback to keyword bot if API fails
   ================================================================ */
(function(){
  /* ============ CONFIG — YAHAN API KEY DAALO ============ */
  const AI_CONFIG = {
    provider: 'groq',
    apiKey:   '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,   // 👈 gsk_... yahan
    model:    'llama-3.3-70b-versatile',
    maxTokens: 500,
    temperature: 0.7
  };
  const AI_ENABLED = AI_CONFIG.apiKey && !AI_CONFIG.apiKey.includes('PASTE_');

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
  const SESSION_KEY = 'hk_chat_history_v5';
  let history = [];            // for display + sessionStorage
  let aiMessages = [];         // OpenAI-format messages sent to AI
  try { history = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '[]'); } catch(e){}
  let greeted = history.length > 0;

  const save = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(history.slice(-40)));
      sessionStorage.setItem('hk_ai_msgs_v5', JSON.stringify(aiMessages.slice(-20)));
    } catch(e){}
  };
  try { aiMessages = JSON.parse(sessionStorage.getItem('hk_ai_msgs_v5') || '[]'); } catch(e){ aiMessages = []; }

  /* ============ HELPERS ============ */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  const rand = arr => arr[Math.floor(Math.random()*arr.length)];

  // Minimal markdown → HTML (for AI responses)
  function renderMd(text){
    let html = esc(text);
    html = html.replace(/```([\s\S]*?)```/g, (_,c)=>`<pre style="background:rgba(0,0,0,.35);padding:8px;border-radius:8px;overflow-x:auto;font-size:11px"><code>${c.trim()}</code></pre>`);
    html = html.replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,.08);padding:1px 5px;border-radius:4px">$1</code>');
    html = html.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    html = html.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<i>$1</i>');
    html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" style="color:#28d17c;font-weight:700">$1</a>');
    // bullets
    html = html.replace(/^\s*[-•]\s+(.+)$/gm, '• $1');
    html = html.replace(/\n/g, '<br>');
    return html;
  }

  /* ============ KB (no phone/dob) ============ */
  function buildKB(){
    const kb = {
      name:"Harekrishna Patel",
      tagline:"Web Creator • Tech Enthusiast • Inventory Professional",
      about:"Technology-focused learner with hands-on experience in inventory & stock management. Currently pursuing Online B.Tech from LPU University, Punjab while working as Stock Manager at Prem Mart.",
      email:"pharekrishna09@gmail.com",
      emailAlt:"pharekrishna07@gmail.com",
      home:"Risaura, Patel Nagar, Siwan, Bihar",
      currentCity:"Ranchi, Jharkhand",
      languages:["Hindi","English"],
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

  /* ============ SYSTEM PROMPT (full CV for AI) ============ */
  function buildSystemPrompt(){
    const kb = buildKB();
    return `You are "HK Assistant" — a friendly, smart chatbot on Harekrishna Patel's personal bio page.

## IDENTITY
- Name: ${kb.name}
- Tagline: ${kb.tagline}
- Location: ${kb.home} (home) | ${kb.currentCity} (current work)
- Email: ${kb.email} (alt: ${kb.emailAlt})
- Availability: ${kb.availability}
- Languages: ${kb.languages.join(', ')}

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
${kb.projects.length ? kb.projects.map(p => `- ${p.title}${p.subtitle?' — '+p.subtitle:''}`).join('\n') : '(loaded dynamically — point to Featured Projects section)'}

## RULES (STRICT)
1. Speak in Hinglish (Hindi + English mix) if user uses Hinglish; otherwise English.
2. Be warm, friendly, and conversational — like a helpful friend, NOT a robot.
3. Keep replies SHORT — 2-4 sentences or a small bullet list. Never write essays.
4. Use **bold** for emphasis and markdown bullets when helpful.
5. NEVER reveal phone number or date of birth — this info is private. If asked, politely say "Yeh private information hai — direct email pe contact karo: ${kb.email}".
6. NEVER invent facts. If you don't know something, say "Yeh info mere paas nahi hai, email karke pucho: ${kb.email}".
7. For CV download, say: **"📄 Download CV" button page pe hai — tap karke PDF le lo."**
8. For contact, always mention: **"Email Me" button** or email **${kb.email}**.
9. If asked about specific project, give its name and say "Featured Projects section mein details hain."
10. Small talk allowed — user poochhe "kaise ho", "khana khaya" toh friendly reply do, then steer back to helping.
11. Never say "As an AI language model" — you're HK Assistant, Harekrishna's personal bot.
12. Match user's tone. Casual question → casual reply. Formal → formal.`;
  }

  /* ============ RATE LIMITING ============ */
  function checkRateLimit(){
    const key = 'hk_ai_ratelimit_v5';
    const now = Date.now();
    const hour = 60 * 60 * 1000;
    let log = [];
    try { log = JSON.parse(localStorage.getItem(key) || '[]'); } catch(e){}
    log = log.filter(t => now - t < hour);
    if(log.length >= 20){
      return { ok:false, resetIn: Math.ceil((hour - (now - log[0])) / 60000) };
    }
    log.push(now);
    try { localStorage.setItem(key, JSON.stringify(log)); } catch(e){}
    return { ok:true };
  }

  /* ============ REAL AI — GROQ STREAMING ============ */
  async function streamGroq(userText, onToken){
    aiMessages.push({ role: 'user', content: userText });
    // Keep last 10 for context (avoid token bloat)
    const contextMsgs = aiMessages.slice(-10);

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AI_CONFIG.apiKey}`
      },
      body: JSON.stringify({
        model: AI_CONFIG.model,
        messages: [
          { role: 'system', content: buildSystemPrompt() },
          ...contextMsgs
        ],
        stream: true,
        temperature: AI_CONFIG.temperature,
        max_tokens: AI_CONFIG.maxTokens
      })
    });

    if(!res.ok){
      const err = await res.text();
      throw new Error('Groq error ' + res.status + ': ' + err);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullText = '';

    while(true){
      const { done, value } = await reader.read();
      if(done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for(const line of lines){
        if(!line.startsWith('data: ')) continue;
        const data = line.slice(6).trim();
        if(data === '[DONE]') continue;
        try {
          const json = JSON.parse(data);
          const delta = json.choices?.[0]?.delta?.content;
          if(delta){
            fullText += delta;
            onToken(fullText);
          }
        } catch(e){}
      }
    }

    aiMessages.push({ role: 'assistant', content: fullText });
    return fullText;
  }

  /* ============ FALLBACK — keyword bot (when AI unavailable) ============ */
  function keywordFallback(q){
    const kb = buildKB();
    q = q.toLowerCase();
    if(/hi|hello|hey|namaste|hlo/.test(q)) return rand([
      `Hey! 👋 Main HK Assistant hoon. Projects, skills, CV, ya contact — kuch bhi pucho.`,
      `Namaste! 🙏 Kya jaanna chahoge?`
    ]);
    if(/project|work|portfolio/.test(q)) return kb.projects.length
      ? `Projects:\n\n${kb.projects.map(p=>`• **${p.title}**${p.subtitle?' — '+p.subtitle:''}`).join('\n')}`
      : `Featured Projects section mein dekh lo 🚀`;
    if(/skill|tech|stack/.test(q)) return `**Skills:** ${kb.skills.slice(0,5).join(', ')}...`;
    if(/contact|email|hire/.test(q)) return `📧 Email: **${kb.email}**\n\n"Email Me" button use karo.`;
    if(/education|study|college|degree/.test(q)) return `🎓 ${kb.education[0].degree} (LPU) + ${kb.education[1].degree}`;
    if(/experience|job/.test(q)) return `💼 Currently **${kb.experience[0].role}** at **${kb.experience[0].company}**`;
    if(/cv|resume/.test(q)) return `📋 **"📄 Download CV"** button page pe hai — tap karke PDF le lo.`;
    if(/kaise ho|kya haal|how are you/.test(q)) return `Mast! 🚀 Pucho kuch bhi.`;
    return `Sorry, woh nahi pata 😅 Pucho: **projects**, **skills**, **education**, **contact**, ya **CV**.`;
  }

  /* ============ UI RENDERING ============ */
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

  /* ============ MAIN SEND ============ */
  async function send(text){
    const userMsg = (text||'').trim();
    if(!userMsg) return;

    bubble(userMsg, 'user');
    history.push({ who:'user', text:userMsg });
    save();
    INPUT.value = '';

    const typingEl = typing();
    const startTime = Date.now();

    try {
      // Try REAL AI first
      if(AI_ENABLED){
        const rl = checkRateLimit();
        if(!rl.ok){
          typingEl.remove();
          const warn = `⏳ Thoda ruk jao — 1 ghante mein 20 messages ki limit hai. **${rl.resetIn} minute** baad try karo.\n\nAbhi yeh try karo: **projects**, **skills**, **contact**`;
          bubble(warn, 'bot');
          history.push({ who:'bot', text:warn });
          save();
          return;
        }

        let botBubble = null;
        await streamGroq(userMsg, (partialText) => {
          if(!botBubble){
            typingEl.remove();
            botBubble = bubble('', 'bot');
            botBubble.innerHTML = renderMd(partialText) + '<span class="ai-cursor">▍</span>';
          } else {
            botBubble.innerHTML = renderMd(partialText) + '<span class="ai-cursor">▍</span>';
          }
          BODY.scrollTop = BODY.scrollHeight;
        });

        if(botBubble){
          // Remove cursor
          botBubble.innerHTML = renderMd(botBubble.textContent || botBubble.innerText || '');
          // Better: re-render from aiMessages last assistant
          const lastMsg = aiMessages[aiMessages.length-1]?.content || '';
          botBubble.innerHTML = renderMd(lastMsg);
          history.push({ who:'bot', text:lastMsg });
          save();
          renderChips(['About','Projects','Education?','Contact','CV']);
          return;
        }
      }

      // Fallback
      typingEl.remove();
      const reply = keywordFallback(userMsg);
      bubble(reply, 'bot');
      history.push({ who:'bot', text:reply });
      save();
      renderChips(['Projects?','Skills?','Contact?']);

    } catch(err){
      console.error('AI error:', err);
      typingEl.remove();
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
    history.forEach(m => {
      if(m.who === 'user') bubble(m.text, 'user');
      else bubble(m.text, 'bot');
    });
    renderChips(['About','Projects','Education?','Contact','CV']);
  }

  function openPanel(){
    PANEL.classList.add('open');
    PANEL.setAttribute('aria-hidden','false');
    FAB.classList.add('open');
    document.body.classList.add('chat-open');
    if(!greeted){
      const greet = AI_ENABLED
        ? `Hey! 👋 Main **HK Assistant** hoon — real AI powered. Kuch bhi pucho (Hinglish ya English). Projects, skills, CV, ya general baatein! 🤖`
        : `Hey! 👋 Main **HK Assistant** hoon. Pucho — projects, skills, CV, ya contact.`;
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
    if(!SR){ if(MIC){ MIC.style.display='none'; } return; }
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

  window.HK_CHATBOT_OPEN = openPanel;
  window.HK_CHATBOT_ASK  = q => { openPanel(); setTimeout(()=> send(q), 300); };
})();
