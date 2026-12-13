
/* NOVA PARFUM V2 — əlavə hesab, təsdiq və ətir seçimi */
(() => {
  const $v = s => document.querySelector(s);
  const PKEY = "nova_partner_accounts_v2";
  const VKEY = "nova_visit_stats_v2";
  const safe = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const read = (k,d=[]) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k,v) => localStorage.setItem(k, JSON.stringify(v));
  const wa = "https://wa.me/994771756163";
  const hash = async value => {
    const bytes = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
  };

  // Brauzer demo statistikasI: yalnız bu cihazda görünür, real ümumi trafik deyil.
  const visits = read(VKEY,{sessions:0,lastSeen:0});
  const sessionKey = "nova_session_v2";
  if (!sessionStorage.getItem(sessionKey)) {
    visits.sessions = Number(visits.sessions||0) + 1;
    sessionStorage.setItem(sessionKey,"1");
  }
  visits.lastSeen = Date.now();
  write(VKEY,visits);

  let activePartner = null;
  const showMessage = (message, color="") => {
    const panel = $v("#partnerPanel");
    if (panel) panel.innerHTML = `<div class="partner-status" ${color?`style="color:${color}"`:""}>${safe(message)}</div>`;
  };

  // Tərəfdaş qeydiyyatı: hesab admin təsdiq kodu daxil edilənədək aktiv olmur.
  const partnerForm = $v("#partnerForm");
  if (partnerForm) partnerForm.onsubmit = async event => {
    event.preventDefault();
    const name = $v("#partnerName").value.trim();
    const password = $v("#partnerPassword").value;
    const activationCode = $v("#partnerCode").value.trim().toUpperCase();
    if (name.length < 2 || password.length < 6) return showMessage("Adı və ən azı 6 simvolluq şifrəni düzgün daxil et.");
    const accounts = read(PKEY,[]);
    const existing = accounts.find(x=>x.name.toLowerCase()===name.toLowerCase());
    const passwordHash = await hash(password);
    if (!existing) {
      const promo = "NOVA" + Math.random().toString(36).slice(2,7).toUpperCase();
      accounts.push({id:"PA-"+Date.now(),name,passwordHash,promo,status:"pending",activationCode:"",balance:0,sales:0,created:new Date().toISOString()});
      write(PKEY,accounts);
      const legacyPartners=read("nova_partners",[]);
      if(!legacyPartners.some(x=>x.code===promo)){legacyPartners.push({name,code:promo,balance:0,sales:0,created:new Date().toISOString()});write("nova_partners",legacyPartners);}
      showMessage("Qeydiyyat qəbul edildi. Hesabın hələ aktiv deyil. Adminlə WhatsApp-da əlaqə saxla və təsdiq kodunu al.");
      window.open(wa+"?text="+encodeURIComponent("NOVA PARFUM tərəfdaş qeydiyyatı\nAd: "+name+"\nSaytda qeydiyyatdan keçdim. Təsdiq kodu almaq istəyirəm."),"_blank");
      return;
    }
    if (existing.passwordHash !== passwordHash) return showMessage("Şifrə yanlışdır.");
    if (existing.status !== "approved") {
      if (!activationCode) return showMessage("Hesabın admin təsdiqini gözləyir. Adminin verdiyi kodu daxil et.");
      if (!existing.activationCode || activationCode !== existing.activationCode) return showMessage("Təsdiq kodu yanlışdır. Adminlə əlaqə saxla.");
      existing.status = "approved";
      existing.activationCode = "";
      existing.approvedAt = new Date().toISOString();
      write(PKEY,accounts);
    }
    activePartner = existing.id;
    renderPartnerAccount();
  };

  function renderPartnerAccount(){
    const accounts=read(PKEY,[]);
    const p=accounts.find(x=>x.id===activePartner);
    if(!p) return;
    const legacy=read("nova_partners",[]);
    let old=legacy.find(x=>x.code===p.promo);
    const balance=Number(old?.balance ?? p.balance ?? 0);
    const sales=Number(old?.sales ?? p.sales ?? 0);
    const left=Math.max(0,10-balance);
    $v("#partnerPanel").innerHTML=`
      <div class="partner-status">
        <div class="gold">TƏRƏFDAŞ KABİNETİ · AKTİV</div>
        <h3>${safe(p.name)}</h3>
        <div class="balance">${balance.toFixed(2)} AZN</div>
        <small class="muted">Təsdiqlənmiş satış vahidi: ${sales}</small>
        <p>Promo kodun: <b>${safe(p.promo)}</b></p>
        <div class="bar"><span style="width:${Math.min(100,balance/10*100)}%"></span></div>
        <small class="muted">Pul çıxarışı üçün ${left.toFixed(2)} AZN qalıb. Minimum: 10 AZN.</small>
        <p><button class="btn goldbtn wide" id="v2Withdraw" ${balance<10?"disabled":""}>WhatsApp-la çıxarış istə</button></p>
        <button type="button" id="v2Logout" class="ghost wide">Kabinetdən çıx</button>
      </div>`;
    $v("#v2Withdraw")?.addEventListener("click",()=>{
      window.open(wa+"?text="+encodeURIComponent("NOVA PARFUM çıxarış sorğusu\nAd: "+p.name+"\nPromo kod: "+p.promo+"\nBalans: "+balance.toFixed(2)+" AZN\nÖdəniş məlumatlarını adminə təqdim edəcəyəm."),"_blank");
    });
    $v("#v2Logout")?.addEventListener("click",()=>{activePartner=null;showMessage("Kabinetdən çıxış edildi.");});
  }

  // Admin panelinə təsdiq kodları və brauzer-demo statistikası əlavə edilir.
  const adminContent = $v("#adminContent");
  if (adminContent) {
    const observer = new MutationObserver(() => {
      if (!$v("#v2AdminTools") && adminContent.innerHTML.trim()) {
        const accounts=read(PKEY,[]);
        const box=document.createElement("section");
        box.id="v2AdminTools";
        box.className="admin-extra";
        box.innerHTML=`
          <h3>Tərəfdaş hesablarının təsdiqi</h3>
          <p class="muted">Gözləyən hesab üçün kod yarat. Kodu həmin tərəfdaşa WhatsApp-la göndər. Kod bir dəfə istifadə olunur.</p>
          <div id="v2PendingList"></div>
          <h3>Sayt statistikası — bu cihazın demo göstəricisi</h3>
          <p>Bu brauzerdə açılmış sessiyalar: <b>${Number(read(VKEY,{sessions:0}).sessions||0)}</b></p>
          <p class="muted">Bu rəqəm bütün internet istifadəçilərini göstərmir. Real ümumi və aktiv istifadəçi statistikası üçün server analitikası lazımdır.</p>`;
        adminContent.prepend(box);
        renderPending();
      }
    });
    observer.observe(adminContent,{childList:true,subtree:true});
    function renderPending(){
      const target=$v("#v2PendingList");
      if(!target)return;
      const list=read(PKEY,[]);
      const pending=list.filter(p=>p.status!=="approved");
      target.innerHTML=pending.length?pending.map(p=>`
        <div class="pending-row">
          <span><b>${safe(p.name)}</b><br><small class="muted">${safe(p.status==="pending"?"Təsdiq gözləyir":"Kod verilib")}</small></span>
          <button type="button" data-make-code="${safe(p.id)}">Təsdiq kodu yarat</button>
        </div>`).join(""):"<p class='muted'>Gözləyən tərəfdaş yoxdur.</p>";
      target.querySelectorAll("[data-make-code]").forEach(btn=>btn.onclick=()=>{
        const all=read(PKEY,[]);
        const p=all.find(x=>x.id===btn.dataset.makeCode);
        if(!p)return;
        const code=String(Math.floor(100000+Math.random()*900000));
        p.activationCode=code;p.status="code-issued";write(PKEY,all);
        const message=`NOVA PARFUM təsdiq kodun: ${code}\nSaytda tərəfdaş kabinetinə daxil ol, eyni ad və şifrəni yaz, kodu daxil et.`;
        const row=btn.closest(".pending-row");
        row.insertAdjacentHTML("beforeend",`<div class="partner-status">Kod: <b>${code}</b><br><small>Bu kodu yalnız həmin istifadəçiyə göndər.</small><br><button type="button" data-copy-code="${code}">Kodu kopyala</button><button type="button" data-wa-code="${safe(p.name)}">WhatsApp-la göndər</button></div>`);
        row.querySelector("[data-copy-code]")?.addEventListener("click",()=>navigator.clipboard?.writeText(code));
        row.querySelector("[data-wa-code]")?.addEventListener("click",()=>window.open(wa+"?text="+encodeURIComponent("Salam "+p.name+"!\n"+message),"_blank"));
      });
    }
  }

  // 4 mərhələli ətir seçimi: cins, ay/fəsil, qoxu və istifadə vaxtı.
  const quizQuestions=[
    {key:"gender",q:"Kim üçün ətir axtarırsan?",a:["Kişi","Qadın","Uniseks"]},
    {key:"season",q:"Hansı ay və ya fəsil üçün?",a:["Yaz","Yay","Payız","Qış","Bütün il"]},
    {key:"scent",q:"Hansı qoxu tərzini sevirsən?",a:["Şirin","Təravətli / sitrus","Ağaclı / odunsu","Ağır / ədviyyatlı","Yumşaq / çiçəkli"]},
    {key:"time",q:"Ətri əsasən nə vaxt istifadə edəcəksən?",a:["Gündəlik / gündüz","Axşam / xüsusi gün","Hər vaxt"]}
  ];
  let qIndex=0, answers={};
  function startV2Quiz(){qIndex=0;answers={};$v("#quizModal").classList.add("show");drawV2Quiz();}
  function drawV2Quiz(){
    const q=quizQuestions[qIndex];
    $v("#quizProgress").style.width=((qIndex+1)/quizQuestions.length*100)+"%";
    $v("#quizContent").innerHTML=`<div class="qtitle">${qIndex+1}/${quizQuestions.length} · ${q.q}</div><div class="qopts">${q.a.map(a=>`<button type="button" data-v2-answer="${safe(a)}">${safe(a)}</button>`).join("")}</div>`;
  }
  function recommend(){
    let list=read("nova_products",null);
    if(!Array.isArray(list)||!list.length) list=window.NOVA_PRODUCTS||[];
    if(!Array.isArray(list)||!list.length) {
      // Əsas tətbiqin kataloqu ilə uyğunlaşmaq üçün kart adlarından oxu.
      list=[...document.querySelectorAll(".product h3")].map((el,i)=>({id:"",name:el.textContent,category:el.closest(".product")?.querySelector(".tag")?.textContent||"Unisex",price:13}));
    }
    const gender=answers.gender, scent=answers.scent, season=answers.season;
    const categoryMatch=p=>{
      const c=String(p.category||"").toLowerCase();
      if(gender==="Kişi")return c.includes("kişi")||c.includes("unisex")||c.includes("digər");
      if(gender==="Qadın")return c.includes("qadın")||c.includes("unisex")||c.includes("digər");
      return c.includes("unisex")||c.includes("digər");
    };
    const words={
      "Şirin":["sweet","vanilla","tonka","caramel","amber","gourmand","rose","pink","gold","love","candy"],
      "Təravətli / sitrus":["fresh","blue","sport","aqua","citrus","green","light","ocean","horizon"],
      "Ağaclı / odunsu":["oud","wood","sandal","cedar","vetiver","leather","musk","dark"],
      "Ağır / ədviyyatlı":["spice","pepper","intense","noir","oud","tobacco","amber","elixir"],
      "Yumşaq / çiçəkli":["floral","flower","jasmine","rose","blossom","bloom","lilac","peony"]
    }[scent]||[];
    let ranked=list.filter(categoryMatch).map(p=>{
      const text=(p.name+" "+p.brand+" "+(p.top||[]).join(" ")+" "+(p.heart||[]).join(" ")+" "+(p.base||[]).join(" ")).toLowerCase();
      let score=words.reduce((n,w)=>n+(text.includes(w)?2:0),0);
      if(season==="Yay"||season==="Yaz") if(/fresh|blue|aqua|citrus|light|green/.test(text))score+=2;
      if(season==="Qış"||season==="Payız") if(/amber|oud|vanilla|spice|dark|intense/.test(text))score+=2;
      return {p,score};
    }).sort((a,b)=>b.score-a.score).slice(0,8);
    if(!ranked.length) ranked=list.slice(0,8).map(p=>({p,score:0}));
    $v("#quizProgress").style.width="100%";
    $v("#quizContent").innerHTML=`<div class="qtitle">Sənə uyğun seçimlər</div><p class="muted">${safe(gender)} · ${safe(season)} · ${safe(scent)} · ${safe(answers.time)}</p><div class="qopts">${ranked.map(({p})=>`<div class="partner-status"><b>${safe(p.name)}</b><br><small>${safe(p.brand||"NOVA PARFUM")} · ${Number(p.price||13).toFixed(2)} AZN</small>${p.id?`<br><button class="add" data-v2-add="${safe(p.id)}">Səbətə əlavə et</button>`:""}</div>`).join("")}</div><button type="button" class="btn ghost wide" id="v2QuizAgain">Yenidən seç</button>`;
    $v("#v2QuizAgain").onclick=startV2Quiz;
    $v("#quizContent").querySelectorAll("[data-v2-add]").forEach(b=>b.onclick=()=>{
      const id=b.dataset.v2Add;
      const oldAdd=window.add;
      if(typeof oldAdd==="function")oldAdd(id);
      else { const productBtn=document.querySelector(`[data-add="${CSS.escape(id)}"]`);productBtn?.click(); }
      $v("#quizModal").classList.remove("show");
    });
  }
  $v("#quizContent")?.addEventListener("click",e=>{
    const b=e.target.closest("[data-v2-answer]");
    if(!b)return;
    answers[quizQuestions[qIndex].key]=b.dataset.v2Answer;
    qIndex++;
    if(qIndex<quizQuestions.length)drawV2Quiz();else recommend();
  });
  $v("#quizOpen")?.addEventListener("click",startV2Quiz);
  $v("#quizOpen2")?.addEventListener("click",startV2Quiz);
})();
