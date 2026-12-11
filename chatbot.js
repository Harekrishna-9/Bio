/* ================================================================
   HK Assistant — Smart Chatbot for Harekrishna Patel's Bio
   ================================================================ */
(function(){
  const FAB   = document.getElementById('chatFab');
  const PANEL = document.getElementById('chatPanel');
  const BODY  = document.getElementById('chatBody');
  const QUICK = document.getElementById('chatQuick');
  const FORM  = document.getElementById('chatForm');
  const INPUT = document.getElementById('chatInput');
  const CLOSE = document.getElementById('chatClose');
  if(!FAB || !PANEL) return;

  const SESSION_KEY = 'hk_chat_history';
  let history = [];
  try { history = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '[]'); } catch(e){ history = []; }
  let greeted = history.length > 0;

  const saveHistory = () => {
    try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(history.slice(-40))); } catch(e){}
  };

  const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  const md = s => String(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');

  function buildKB(){
    const kb = {
      name: "Harekrishna Patel",
      tagline: "Web Creator • Tech Enthusiast • Inventory Professional",
      about: "Technology-focused learner with hands-on experience in inventory & stock management, and a strong interest in building practical digital products and web experiences.",
      email: "pharekrishna09@gmail.com",
      location: "India",
      availability: "Available for opportunities",
      education: "B.Sc. Zoology (Honours)",
      experience: "Stock & Inventory Operations",
      skills: ["HTML","CSS","JavaScript","Supabase","GitHub Pages","MS Excel","Data Handling","Inventory"],
      interests: "Tech, design & automation",
      projects: [],
      socials: []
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

  function bubble(text, who='bot'){
    const el = document.createElement('div');
    el.className = 'chat-msg ' + who;
    el.innerHTML = who === 'user' ? escapeHtml(text) : md(text);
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

  const INTENTS = [
    { k:['hi','hello','hey','namaste','hii','hlo','helo','sup','yo'], r: () => `Hey! 👋 Main **HK Assistant** hoon. Aap unke **projects**, **skills**, **experience**, ya **contact** ke baare mein puch sakte ho.` },
    { k:['about','who','intro','bio','kaun','kon','tum kaun'], r: kb => `**${kb.name}** — ${kb.tagline}.\n\n${kb.about}` },
    { k:['project','work','portfolio','kya banaya','built','kaam dikhao'], r: kb => kb.projects.length
      ? `Yeh rahe unke projects:\n\n${kb.projects.map(p => `• **${p.title}**${p.subtitle?' — '+p.subtitle:''}`).join('\n')}\n\n"Featured Projects" section mein tap karke dekh sakte ho. 🚀`
      : `Projects load ho rahe hain — page scroll karke "Featured Projects" dekh lo.` },
    { k:['skill','tech','stack','technology','expertise','kya aata'], r: kb => `Unki skills:\n\n${kb.skills.map(s => '• '+s).join('\n')}` },
    { k:['contact','email','reach','baat','milna','hire','puchna','connect','mail'], r: kb => `📧 Email: **${kb.email}**\n\nPage pe **"Email Me"** button se direct mail bhej sakte ho.\nSocial links "Connect" section mein hain.` },
    { k:['education','study','college','degree','padhai','padha'], r: kb => `🎓 **${kb.education}**` },
    { k:['experience','job','kaam kaha','work exp','career'], r: kb => `📦 **${kb.experience}**` },
    { k:['location','where','kahan','city','live','rehta'], r: kb => `📍 **${kb.location}**` },
    { k:['available','free','kaam kar sakte','open to work','vacancy'], r: kb => `✅ **${kb.availability}**\n\nContact: "Email Me" button use karo.` },
    { k:['social','instagram','github','linkedin','twitter','insta','facebook'], r: kb => kb.socials.length
      ? `Connect karo:\n\n${kb.socials.map(s => `• **${s.title}**`).join('\n')}\n\nPage ke "Connect" section mein direct links hain.`
      : `Page ke "Connect" section mein saare social links hain.` },
    { k:['music','song','gaana','playlist','audio','sunna'], r: () => `Page pe **"Now Playing"** card hai — "▶" tap karke gaana sun sakte ho 🎵` },
    { k:['thanks','thank','shukriya','dhanyavad','ty','thx'], r: () => `Koi baat nahi! 😊 Aur kuch jaanna ho toh pucho.` },
    { k:['bye','goodbye','tata','chalo','ok bye'], r: () => `Bye! 👋 Harekrishna se contact karna ho toh "Email Me" tap karo.` },
  ];

  const QUICK_PROMPTS = ['Projects?', 'Skills?', 'Contact?', 'About'];

  function renderQuick(){
    QUICK.innerHTML = '';
    QUICK_PROMPTS.forEach(q => {
      const b = document.createElement('button');
      b.textContent = q;
      b.onclick = () => send(q);
      QUICK.appendChild(b);
    });
  }

  function reply(userText){
    const q = userText.toLowerCase().trim();
    const KB = buildKB();
    // Real-AI hook (agar future mein add karo)
    if(typeof window.HK_CHATBOT_AI === 'function'){
      return window.HK_CHATBOT_AI(q, KB);
    }
    for(const intent of INTENTS){
      if(intent.k.some(k => q.includes(k))) return intent.r(KB);
    }
    return `Sorry, woh mujhe nahi pata 😅 Aap yeh try kar sakte ho:\n\n• **Projects** — kya kaam kiya\n• **Skills** — tech stack\n• **Contact** — email/baat ke liye\n• **About** — intro`;
  }

  function send(text){
    const userMsg = (text || '').trim();
    if(!userMsg) return;
    bubble(userMsg, 'user');
    history.push({ who:'user', text:userMsg }); saveHistory();
    INPUT.value = '';
    const t = typing();
    setTimeout(() => {
      t.remove();
      const answer = reply(userMsg);
      const finish = a => { bubble(a, 'bot'); history.push({ who:'bot', text:a }); saveHistory(); };
      if(answer && typeof answer.then === 'function'){
        answer.then(finish).catch(()=> finish('Connection issue 😕 Thoda retry karo.'));
      } else {
        finish(answer);
      }
    }, 400 + Math.random() * 300);
  }

  function renderAll(){
    BODY.innerHTML = '';
    history.forEach(m => bubble(m.text, m.who));
    renderQuick();
  }

  function openPanel(){
    PANEL.classList.add('open');
    PANEL.setAttribute('aria-hidden','false');
    FAB.classList.add('open');
    document.body.classList.add('chat-open');
    if(!greeted){
      const greet = `Hey! 👋 Main **HK Assistant** hoon — Harekrishna ke baare mein kuch bhi pucho.`;
      bubble(greet, 'bot');
      history.push({ who:'bot', text:greet }); saveHistory();
      greeted = true;
      renderQuick();
    } else {
      renderAll();
    }
    setTimeout(() => INPUT.focus(), 250);
  }
  function closePanel(){
    PANEL.classList.remove('open');
    PANEL.setAttribute('aria-hidden','true');
    FAB.classList.remove('open');
    document.body.classList.remove('chat-open');
  }

  FAB.addEventListener('click', () => PANEL.classList.contains('open') ? closePanel() : openPanel());
  CLOSE.addEventListener('click', closePanel);
  FORM.addEventListener('submit', e => { e.preventDefault(); send(INPUT.value); });

  // Public helpers
  window.HK_CHATBOT_OPEN = openPanel;
  window.HK_CHATBOT_ASK  = q => { openPanel(); setTimeout(() => send(q), 300); };
})();
