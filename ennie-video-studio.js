/* ENNIE VIDEO STUDIO — встроенная рабочая область */
(() => {
  if (window.__ennieVideoStudioLoaded) return;
  window.__ennieVideoStudioLoaded = true;
  const style = document.createElement("style");
  style.textContent = `
  #ennieVideoStudioBtn{width:39px;height:39px;flex:0 0 39px;border:1px solid #ffffff24;border-radius:12px;background:transparent;display:grid;place-items:center;color:#fff;padding:0;margin:0;box-sizing:border-box}
  #ennieVideoStudioBtn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
  #evsOverlay{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.78);backdrop-filter:blur(18px);display:none;align-items:center;justify-content:center;padding:14px}
  #evsOverlay.open{display:flex}
  #evsPanel{width:min(900px,100%);max-height:min(92dvh,900px);overflow:auto;background:#0d0d0d;border:1px solid #ffffff18;border-radius:25px;box-shadow:0 25px 100px #000;padding:20px;color:#f5f5f5;font-family:Inter,Arial,sans-serif}
  .evs-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}
  .evs-kicker{font-size:10px;letter-spacing:2px;color:#929292;font-weight:700}
  .evs-title{font-size:24px;font-weight:800;letter-spacing:-.8px;margin-top:5px}
  .evs-sub{font-size:12px;color:#8d8d8d;line-height:1.5;margin:8px 0 18px}
  .evs-close{width:38px;height:38px;border:1px solid #ffffff1b;border-radius:13px;background:#171717;color:#fff;font-size:20px}
  .evs-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .evs-drop{min-height:150px;border:1px dashed #ffffff35;border-radius:18px;background:linear-gradient(145deg,#171717,#101010);padding:17px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:9px;position:relative}
  .evs-drop strong{font-size:14px}.evs-drop span{font-size:11px;color:#898989;line-height:1.45}
  .evs-drop button,.evs-chip{border:1px solid #ffffff24;border-radius:12px;background:#202020;color:#fff;padding:9px 12px;font-size:11px;font-weight:600}
  .evs-drop input{display:none}
  .evs-section{font-size:11px;color:#aaa;font-weight:700;letter-spacing:.7px;margin:18px 0 9px}
  .evs-assets{display:flex;gap:9px;overflow-x:auto;padding:2px 1px 8px}
  #evsAnalyzeRef{margin-top:8px;border:1px solid #ffffff2b;border-radius:12px;background:#171717;color:#f2f2f2;padding:10px 13px;font-size:11px;font-weight:700}
  #evsAnalyzeRef:disabled{opacity:.45}
  #evsAnalysis{display:none;margin-top:10px;padding:12px;border:1px solid #ffffff18;border-radius:14px;background:#141414;color:#c8c8c8;font-size:11px;line-height:1.55;white-space:pre-wrap}
  #evsAnalysis.visible{display:block}
  .evs-asset{width:112px;flex:0 0 112px;border:1px solid #ffffff1b;border-radius:13px;background:#171717;overflow:hidden;position:relative}
  .evs-asset img,.evs-asset video{width:100%;height:76px;object-fit:cover;display:block;background:#080808}
  .evs-asset-name{font-size:9px;color:#bbb;padding:7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .evs-remove{position:absolute;right:5px;top:5px;width:22px;height:22px;border:0;border-radius:50%;background:#000b;color:#fff}
  .evs-empty{font-size:11px;color:#696969;padding:12px 2px}
  .evs-prompts{display:flex;flex-wrap:wrap;gap:7px}
  .evs-chip{padding:9px 11px;background:#151515;color:#cfcfcf}
  .evs-chip.active{background:#f2f2f2;color:#090909;border-color:#fff}
  #evsBrief{width:100%;min-height:76px;resize:vertical;background:#151515;border:1px solid #ffffff1c;border-radius:15px;color:#fff;padding:13px;font:12px/1.5 Inter,Arial,sans-serif;outline:none;margin-top:10px}
  #evsBrief:focus{border-color:#ffffff65}
  .evs-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:15px}
  .evs-note{font-size:10px;color:#777;line-height:1.45;max-width:55%}
  #evsCreate{border:0;border-radius:14px;background:#f3f3f3;color:#090909;padding:13px 17px;font-size:12px;font-weight:800}
  #evsCreate:disabled{opacity:.35}
  #evsStatus{font-size:11px;color:#c5c5c5;margin-top:10px;min-height:16px}
  @media(max-width:600px){#evsOverlay{padding:0;align-items:flex-end}#evsPanel{border-radius:24px 24px 0 0;max-height:94dvh;padding:17px 14px calc(18px + env(safe-area-inset-bottom))}.evs-title{font-size:21px}.evs-grid{grid-template-columns:1fr 1fr;gap:8px}.evs-drop{min-height:142px;padding:12px}.evs-drop strong{font-size:12px}.evs-drop span{font-size:10px}.evs-footer{align-items:stretch;flex-direction:column}.evs-note{max-width:none}#evsCreate{width:100%}}


  #evsStockSearch{width:100%;margin:10px 0 4px;padding:13px 15px;border:1px solid #ffffff30;border-radius:13px;background:linear-gradient(180deg,#292929,#181818);color:#fff;font-weight:800;letter-spacing:.3px}
  #evsStockSearch:disabled{opacity:.45}
  #evsStockResults{display:none;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:10px 0}
  #evsStockResults.visible{display:grid}
  .evs-stock-card{overflow:hidden;border:1px solid #ffffff20;border-radius:13px;background:#121212}
  .evs-stock-card img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#222}
  .evs-stock-meta{padding:8px;font-size:10px;color:#bbb;line-height:1.45}
  .evs-stock-meta strong{display:block;color:#fff;font-size:11px;margin-bottom:3px}
  .evs-stock-add{width:calc(100% - 16px);margin:0 8px 8px;padding:9px;border:1px solid #ffffff24;border-radius:9px;background:#eee;color:#111;font-weight:800;font-size:10px}
  @media(max-width:600px){#evsStockResults{grid-template-columns:1fr 1fr}}

  /* Unified ENNIE monochrome surface */
  #evsOverlay{background:rgba(0,0,0,.86);backdrop-filter:blur(22px);overscroll-behavior:contain}
  #evsPanel{color-scheme:dark;background:radial-gradient(ellipse at 50% -20%,#242424 0%,#0d0d0d 48%,#090909 100%);border-color:#ffffff20;box-shadow:0 28px 110px #000d,inset 0 1px #ffffff09}
  #evsPanel button,#evsPanel input,#evsPanel textarea{font:inherit;-webkit-tap-highlight-color:transparent}
  #evsPanel button{appearance:none;-webkit-appearance:none;cursor:pointer;touch-action:manipulation}
  #evsPanel button:focus-visible,#evsPanel textarea:focus-visible{outline:2px solid #eee;outline-offset:2px}
  .evs-head{padding-bottom:13px;border-bottom:1px solid #ffffff13}
  .evs-kicker{color:#aaa;letter-spacing:2.2px}.evs-title{letter-spacing:-1px}
  .evs-close{display:grid;place-items:center;background:linear-gradient(180deg,#242424,#151515);border-color:#ffffff25;transition:transform .16s ease}
  .evs-close:active,.evs-drop button:active,#evsCreate:active,.evs-chip:active{transform:scale(.97)}
  .evs-drop{background:linear-gradient(145deg,rgba(255,255,255,.075),rgba(255,255,255,.018)),#101010;border-color:#ffffff35;box-shadow:inset 0 1px #ffffff08}
  .evs-drop button{min-height:38px;background:linear-gradient(180deg,#292929,#1b1b1b);border:1px solid #ffffff27;border-radius:11px;color:#fff}
  .evs-section{color:#c4c4c4;letter-spacing:1.25px}
  .evs-chip{min-height:37px;background:#171717;border-color:#ffffff25;border-radius:11px}
  .evs-chip.active{background:#f2f2f2;color:#090909;border-color:#fff}
  #evsBrief{color-scheme:dark;background:rgba(255,255,255,.045);border-color:#ffffff25;border-radius:14px}
  #evsBrief:focus{border-color:#eee;box-shadow:0 0 0 3px #ffffff0d}
  #evsCreate{min-height:46px;background:linear-gradient(180deg,#fff,#dcdcdc);box-shadow:0 7px 22px #fff1;letter-spacing:.5px}
  #evsStatus{padding:9px 11px;border:1px solid #ffffff14;border-radius:11px;background:#ffffff06;line-height:1.5}
  .evs-asset{background:#151515;border-color:#ffffff24}.evs-asset-name{color:#ddd}
  #evsAnalysis{background:#111;border-color:#ffffff20;border-radius:14px;color:#ddd}
  @media(max-width:600px){#evsPanel{max-height:calc(100dvh - env(safe-area-inset-top));padding-top:calc(15px + env(safe-area-inset-top))}.evs-drop{border-radius:15px}}

  /* TEHNOCELL compact typography and separated controls */
  #evsPanel{font-family:Arial,Roboto,sans-serif;font-size:11px;padding:18px}
  #evsPanel .evs-kicker{font-size:9px;letter-spacing:1.8px}
  #evsPanel .evs-title{font-size:17px;letter-spacing:-.2px;font-weight:750}
  #evsPanel .evs-sub{font-size:10px;line-height:1.55;margin:8px 0 16px}
  #evsPanel .evs-section{font-size:9px;letter-spacing:1.1px}
  #evsPanel .evs-drop{gap:11px;padding:15px}
  #evsPanel .evs-drop strong{font-size:11px;line-height:1.4}
  #evsPanel .evs-drop span{font-size:9px;line-height:1.55}
  #evsPanel .evs-drop button,#evsPanel .evs-chip,#evsPanel #evsAnalyzeRef{font-size:9px;letter-spacing:.2px;padding:10px 13px;min-height:36px}
  #evsPanel .evs-grid{gap:13px}
  #evsPanel .evs-prompts{gap:10px}
  #evsPanel .evs-chip{margin:1px 2px 1px 0}
  #evsPanel #evsBrief{font:11px/1.55 Arial,Roboto,sans-serif;padding:13px;margin-top:12px}
  #evsPanel .evs-footer{gap:16px;margin-top:18px}
  #evsPanel .evs-note{font-size:9px;line-height:1.5}
  #evsPanel #evsCreate{font-size:10px;letter-spacing:.6px;padding:13px 18px;min-height:44px}
  #evsPanel #evsStatus{font-size:10px;line-height:1.55;margin-top:12px}
  #evsPanel .evs-head{margin-bottom:10px}
  @media(max-width:600px){#evsPanel{padding-left:15px;padding-right:15px}.evs-title{font-size:16px}.evs-grid{gap:10px}.evs-drop{padding:12px}.evs-footer{gap:13px}}
  `;
  document.head.appendChild(style);

  const topActions = document.querySelector(".topbar-right");
  if (!topActions) return;
  const launch = document.createElement("button");
  launch.type = "button"; launch.id = "ennieVideoStudioBtn";
  launch.title = "ENNIE VIDEO STUDIO"; launch.setAttribute("aria-label","Открыть создание видео");
  launch.innerHTML = '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="13" height="14" rx="3"/><path d="m16 10 5-3v10l-5-3z"/></svg>';
  topActions.insertAdjacentElement("afterbegin", launch);

  const overlay=document.createElement("div"); overlay.id="evsOverlay";
  overlay.innerHTML=`
    <section id="evsPanel" role="dialog" aria-modal="true" aria-label="ENNIE VIDEO STUDIO">
      <header class="evs-head"><div><div class="evs-kicker">ENNIE CREATIVE TOOLS</div><div class="evs-title">VIDEO STUDIO</div></div><button class="evs-close" id="evsClose" aria-label="Закрыть">×</button></header>
      <p class="evs-sub">Создание видео — от короткого клипа до полноценного эдита. Добавь материалы, при желании референс и опиши идею парой слов. Подробное техническое задание не требуется.</p>
      <div class="evs-grid">
        <div class="evs-drop"><strong>Материалы для видео</strong><span>Видео, фотографии и аудио, из которых Энни соберёт ролик.</span><button type="button" id="evsAddMedia">Добавить материалы</button><input id="evsMediaInput" type="file" accept="video/*,image/*,audio/*" multiple></div>
        <div class="evs-drop"><strong>Видео-референс</strong><span>Покажи пример монтажа. Энни должна будет разобрать его стиль и структуру.</span><button type="button" id="evsAddRef">Загрузить референс</button><input id="evsRefInput" type="file" accept="video/*"></div>
      </div>
      <div class="evs-section">ТВОИ МАТЕРИАЛЫ</div><div class="evs-assets" id="evsMediaList"><div class="evs-empty">Пока ничего не добавлено</div></div>
      <div class="evs-section">РЕФЕРЕНС</div><div class="evs-assets" id="evsRefList"><div class="evs-empty">Можно пропустить — Энни придумает монтаж сама</div></div><button id="evsAnalyzeRef" type="button">РАЗОБРАТЬ МОНТАЖ РЕФЕРЕНСА</button><div id="evsAnalysis" aria-live="polite"></div>
      <div class="evs-section">МАТЕРИАЛЫ ОТ ЭННИ</div><button id="evsStockSearch" type="button">ЭННИ, НАЙДИ ПОДХОДЯЩИЕ 4K-КАДРЫ</button><div id="evsStockResults" aria-live="polite"></div>
      <div class="evs-section">ЧТО СОЗДАЁМ?</div>
      <div class="evs-prompts" id="evsFormats"><button class="evs-chip active" data-format="На усмотрение Энни">Выбрать за меня</button><button class="evs-chip" data-format="Обычное видео / ролик">Обычное видео</button><button class="evs-chip" data-format="Короткий клип для соцсетей">Короткий клип</button><button class="evs-chip" data-format="Слайд-шоу из фотографий">Слайд-шоу</button><button class="evs-chip" data-format="Влог или история">Влог / история</button><button class="evs-chip" data-format="Музыкальный эдит">Эдит</button></div>
      <div class="evs-section">ВИЗУАЛЬНЫЙ СТИЛЬ</div>
      <div class="evs-prompts" id="evsStyles">
        <button class="evs-chip active" data-style="На усмотрение Энни">Удиви меня</button><button class="evs-chip" data-style="Динамичный TikTok / velocity edit">Динамичный</button><button class="evs-chip" data-style="Кинематографичный, атмосферный">Киношный</button><button class="evs-chip" data-style="Фонк, резкие акценты и бит-синхронизация">Фонк / бит</button><button class="evs-chip" data-style="Мягкий, эстетичный, плавные переходы">Эстетичный</button><button class="evs-chip" data-style="Мрачный, контрастный, драматичный">Мрачный</button>
      </div>
      <textarea id="evsBrief" placeholder="Пожелание (необязательно): «под этот трек», «главный герой — вот этот парень», «сделай как в референсе, но мощнее»..."></textarea>
      <div class="evs-footer"><div class="evs-note">Файлы остаются на устройстве. Можно разобрать референс, собрать монтажный план, настроить сцены, титры, формат кадра и экспортировать видео прямо в браузере.</div><button id="evsCreate" type="button">СОЗДАТЬ ВИДЕО</button></div>
      <div id="evsStatus" aria-live="polite"></div>
    </section>`;
  document.body.appendChild(overlay);

  const $id=id=>document.getElementById(id);
  const media=[], refs=[]; let selectedStyle="На усмотрение Энни"; let selectedFormat="На усмотрение Энни"; let referenceAnalysis=null; let referenceEditPlan=null;
  function detectAspectRatio(text){const s=String(text||"").toLowerCase();if(/(?:\b1\s*[:x×]\s*1\b|квадратн(?:ый|ое|ом)|квадратный формат)/i.test(s))return "1:1";if(/(?:\b9\s*[:x×]\s*16\b|вертикальн(?:ый|ое|ом))/i.test(s))return "9:16";if(/(?:\b16\s*[:x×]\s*9\b|горизонтальн(?:ый|ое|ом))/i.test(s))return "16:9";return "auto";}
  const open=()=>{overlay.classList.add("open");document.body.style.overflow="hidden"};
  const close=()=>{overlay.classList.remove("open");document.body.style.overflow=""};
  launch.addEventListener("click",open);$id("evsClose").addEventListener("click",close);
  overlay.addEventListener("click",e=>{if(e.target===overlay)close()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&overlay.classList.contains("open"))close()});
  $id("evsAddMedia").onclick=()=>$id("evsMediaInput").click();
  $id("evsAddRef").onclick=()=>$id("evsRefInput").click();

  function render(list,container,kind){
    container.replaceChildren();
    if(!list.length){const empty=document.createElement("div");empty.className="evs-empty";empty.textContent=kind==="ref"?"Можно пропустить — Энни придумает монтаж сама":"Пока ничего не добавлено";container.append(empty);return}
    list.forEach((file,index)=>{
      const card=document.createElement("div");card.className="evs-asset";
      const remove=document.createElement("button");remove.className="evs-remove";remove.textContent="×";remove.setAttribute("aria-label","Удалить файл");
      remove.onclick=()=>{URL.revokeObjectURL(file.url);list.splice(index,1);if(kind==="ref"){referenceAnalysis=null;referenceEditPlan=null;$id("evsAnalysis").classList.remove("visible");$id("evsAnalysis").textContent=""}render(list,container,kind)};
      if(file.type.startsWith("image/")){const img=document.createElement("img");img.src=file.url;card.append(img)}
      else if(file.type.startsWith("video/")){const v=document.createElement("video");v.src=file.url;v.muted=true;v.playsInline=true;v.preload="metadata";card.append(v)}
      else{const audio=document.createElement("div");audio.style.cssText="height:76px;display:grid;place-items:center;color:#aaa;font-size:22px";audio.textContent="♫";card.append(audio)}
      const name=document.createElement("div");name.className="evs-asset-name";name.textContent=file.name;card.append(remove,name);if(kind==="media"&&file.type.startsWith("image/")){const role=document.createElement("button");role.type="button";role.className="evs-stock-add";role.style.margin="7px 0 0";role.textContent=file.role==="character"?"ОБРАЗ ПЕРСОНАЖА ✓":"ИСПОЛЬЗОВАТЬ КАК ОБРАЗ ПЕРСОНАЖА";role.onclick=()=>{file.role=file.role==="character"?"visual_source":"character";role.textContent=file.role==="character"?"ОБРАЗ ПЕРСОНАЖА ✓":"ИСПОЛЬЗОВАТЬ КАК ОБРАЗ ПЕРСОНАЖА";};card.append(role);}container.append(card);
    });
  }
  function addFiles(input,list,container,kind){
    const incoming=[...input.files];
    if(kind==="ref"&&incoming.length){referenceAnalysis=null;referenceEditPlan=null;$id("evsAnalysis").classList.remove("visible");$id("evsAnalysis").textContent="";}
    for(const f of incoming){
      if(kind==="ref"&& !f.type.startsWith("video/"))continue;
      if(kind==="media"&& !/^(video|image|audio)\//.test(f.type))continue;
      if(list.some(x=>x.name===f.name&&x.size===f.size))continue;
      list.push({name:f.name,size:f.size,type:f.type,file:f,url:URL.createObjectURL(f)});
    }
    render(list,container,kind);input.value="";
  }
  async function waitFor(target,eventName){
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{cleanup();reject(new Error("Не удалось обработать видео."))},12000);
      const cleanup=()=>{clearTimeout(timer);target.removeEventListener(eventName,onOk);target.removeEventListener("error",onError)};
      const onOk=()=>{cleanup();resolve()};
      const onError=()=>{cleanup();reject(new Error("Не удалось прочитать видеофайл."))};
      target.addEventListener(eventName,onOk,{once:true});target.addEventListener("error",onError,{once:true});
    });
  }
  async function extractReferenceFrames(file){
    const video=document.createElement("video");
    const objectUrl=URL.createObjectURL(file);
    video.preload="auto";video.muted=true;video.playsInline=true;video.src=objectUrl;
    try{
      await waitFor(video,"loadedmetadata");
      if(!Number.isFinite(video.duration)||video.duration<=0)throw new Error("Не удалось определить длительность референса.");
      const points=[0.16,0.5,0.84].map(p=>Math.min(Math.max(video.duration*p,0.1),Math.max(0.1,video.duration-0.1)));
      const frames=[];
      for(let i=0;i<points.length;i++){
        await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{cleanup();reject(new Error("Не удалось перейти к кадру референса."))},12000);const cleanup=()=>{clearTimeout(timer);video.removeEventListener("seeked",done);video.removeEventListener("error",fail)};const done=()=>{cleanup();resolve()};const fail=()=>{cleanup();reject(new Error("Ошибка чтения кадра референса."))};video.addEventListener("seeked",done,{once:true});video.addEventListener("error",fail,{once:true});video.currentTime=points[i]});
        const scale=Math.min(1,960/Math.max(video.videoWidth,video.videoHeight));
        const canvas=document.createElement("canvas");
        canvas.width=Math.max(1,Math.round(video.videoWidth*scale));
        canvas.height=Math.max(1,Math.round(video.videoHeight*scale));
        const ctx=canvas.getContext("2d");
        if(!ctx)throw new Error("Браузер не смог подготовить кадр.");
        ctx.drawImage(video,0,0,canvas.width,canvas.height);
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",0.76));
        if(!blob)throw new Error("Не удалось подготовить кадр референса.");
        frames.push({blob,time:points[i]});
      }
      return frames;
    }finally{video.removeAttribute("src");video.load();URL.revokeObjectURL(objectUrl)}
  }
  async function analyzeReference(){
    const button=$id("evsAnalyzeRef"),panel=$id("evsAnalysis");
    const selected=refs[0];
    if(!selected||!selected.file){$id("evsStatus").textContent="Сначала загрузи видео-референс.";return}
    if(!window.supabase||typeof supabaseClient==="undefined"||!currentUser){$id("evsStatus").textContent="Сначала войди в TEHNOCELL ID.";return}
    button.disabled=true;panel.classList.add("visible");panel.textContent="Подготавливаю ключевые кадры референса…";
    $id("evsStatus").textContent="Энни изучает монтаж. Обычно это занимает немного времени.";
    const results=[];
    try{
      const frames=await extractReferenceFrames(selected.file);
      for(let i=0;i<frames.length;i++){
        panel.textContent="Анализирую кадр "+(i+1)+" из "+frames.length+"…";
        const stamp=Date.now()+"-"+i;
        const path=currentUser.id+"/evs-reference-"+stamp+".jpg";
        const imageFile=new File([frames[i].blob],"reference-"+(i+1)+".jpg",{type:"image/jpeg"});
        const {error:uploadError}=await supabaseClient.storage.from("ennie-attachments").upload(path,imageFile,{cacheControl:"300",upsert:false,contentType:"image/jpeg"});
        if(uploadError)throw uploadError;
        try{
          const {data,error}=await supabaseClient.functions.invoke("ennie-vision",{body:{path,caption:"Это ключевой кадр №"+(i+1)+" из видео-референса, время примерно "+frames[i].time.toFixed(1)+" сек. Проанализируй именно монтаж и визуальный язык: композицию, объект в кадре, крупность плана, цветокоррекцию, свет, текст и графику, визуальные эффекты, движение камеры, переходный момент. Не выдумывай движение, которого нельзя определить по одному кадру. Дай короткое техническое наблюдение для монтажного плана."}});
          if(error)throw error;
          if(!data?.success||!data?.analysis)throw new Error(data?.message||"Модуль визуального анализа не вернул результат.");
          results.push("КАДР "+(i+1)+" · "+frames[i].time.toFixed(1)+" сек.\n"+data.analysis);
        }finally{
          await supabaseClient.storage.from("ennie-attachments").remove([path]).catch(()=>{});
        }
      }
      referenceAnalysis=results.join("\n\n");
      panel.textContent="КАДРЫ ИЗУЧЕНЫ. СОБИРАЮ ЕДИНЫЙ МОНТАЖНЫЙ ПЛАН…";
      // Reuse the final keyframe as visual context while asking ENNIE VISION
      // to synthesize the three written observations into one cautious edit plan.
      const finalFrame=frames[frames.length-1];
      const planPath=currentUser.id+"/evs-plan-"+Date.now()+".jpg";
      const planFile=new File([finalFrame.blob],"reference-plan.jpg",{type:"image/jpeg"});
      const {error:planUploadError}=await supabaseClient.storage.from("ennie-attachments").upload(planPath,planFile,{cacheControl:"300",upsert:false,contentType:"image/jpeg"});
      if(planUploadError)throw planUploadError;
      try{
        const synthesisPrompt="Составь единый практический монтажный план по этим наблюдениям трёх кадров одного видео. Это текстовые наблюдения, а приложенное изображение — последний кадр для визуального контекста.\n\n"+referenceAnalysis+"\n\nВерни план на русском языке в разделах: 1) визуальная концепция; 2) последовательность сцен и примерная длительность (если точный тайминг неизвестен, пометь как оценку); 3) темп и ритм; 4) переходы и эффекты (не утверждай, что они точно есть, если это не видно); 5) цвет и свет; 6) текст/графика; 7) что повторить на материалах пользователя, а что адаптировать. Отдельно перечисли, что нельзя достоверно определить по трём стоп-кадрам. Не выдумывай точные движения камеры, бит-синхронизацию или переходы.";
        const {data:planData,error:planError}=await supabaseClient.functions.invoke("ennie-vision",{body:{path:planPath,caption:synthesisPrompt}});
        if(planError)throw planError;
        if(!planData?.success||!planData?.analysis)throw new Error(planData?.message||"Не удалось собрать монтажный план.");
        referenceEditPlan=planData.analysis;
      }finally{
        await supabaseClient.storage.from("ennie-attachments").remove([planPath]).catch(()=>{});
      }
      panel.textContent="РАЗБОР РЕФЕРЕНСА\n\n"+referenceAnalysis+"\n\nМОНТАЖНЫЙ ПЛАН\n\n"+referenceEditPlan;
      $id("evsStatus").textContent="Готово: три кадра разобраны, наблюдения собраны в единый монтажный план. План добавлен в проект.";
      return true;
    }catch(error){
      console.error("ENNIE VIDEO REFERENCE ANALYSIS:",error);
      panel.textContent="Не удалось завершить анализ: "+(error?.message||"неизвестная ошибка");
      $id("evsStatus").textContent="Проверь подключение и попробуй ещё раз.";
      return false;
    }finally{button.disabled=false}
  }

  function stockQueryFromBrief(){
    const raw=$id("evsBrief").value.trim();
    return raw.replace(/^(энни[,: ]*)/i,"").replace(/(сделай|создай|смонтируй|собери|найди|хочу|мне нужен|мне нужна|видео|ролик|эдит|клип|монтаж|пожалуйста|под музыку|в стиле)/gi," ").replace(/[.,!?;:]+/g," ").replace(/\\s+/g," ").trim().slice(0,90)||raw.slice(0,90);
  }
  async function searchStock(){
    const button=$id("evsStockSearch"),results=$id("evsStockResults");
    if(!window.supabase||typeof supabaseClient==="undefined"||!currentUser){$id("evsStatus").textContent="Войди в TEHNOCELL ID, чтобы Энни могла искать клипы.";return}
    const query=stockQueryFromBrief();
    if(query.length<2){$id("evsStatus").textContent="Сначала коротко опиши идею в поле пожеланий — например: ночной Токио, спортивные автомобили, океан.";return}
    button.disabled=true;button.textContent="ЭННИ ИЩЕТ 4K-КАДРЫ…";results.classList.add("visible");results.textContent="Ищу подходящие вертикальные и горизонтальные 4K-материалы…";
    try{
      const orientation=selectedFormat.includes("Короткий")?"portrait":undefined;
      const {data,error}=await supabaseClient.functions.invoke("ennie-stock-search",{body:{query,orientation}});
      if(error)throw error;
      if(!data?.success)throw new Error(data?.message||"Поиск не вернул результаты.");
      if(!data.videos?.length){results.textContent="В бесплатной библиотеке не нашлось подходящих 4K-кадров. Попробуй уточнить тему или использовать HD-исходники.";return}
      const chosen=data.videos.slice(0,3);
      let added=0;
      for(const item of chosen){
        if(media.some(x=>x.stockId===item.id))continue;
        media.push({name:item.name+" · "+item.id,size:item.fileSize||0,type:"video/mp4",file:null,url:item.link,remote:true,stockId:item.id,creator:item.creator,creatorUrl:item.creatorUrl,pageUrl:item.pageUrl,width:item.width,height:item.height,duration:item.duration});
        added++;
      }
      render(media,$id("evsMediaList"),"media");
      results.replaceChildren();
      const sourceCredit=document.createElement("a");sourceCredit.href="https://pixabay.com";sourceCredit.target="_blank";sourceCredit.rel="noopener";sourceCredit.textContent="Видеоматериалы предоставлены Pixabay · авторы указаны в карточках";sourceCredit.style.cssText="grid-column:1/-1;color:#bbb;font-size:10px;text-decoration:underline;padding:3px 2px";results.append(sourceCredit);
      data.videos.slice(0,8).forEach(item=>{
        const card=document.createElement("div");card.className="evs-stock-card";
        const img=document.createElement("img");img.src=item.preview;img.alt="Предпросмотр видеокадра";img.loading="lazy";
        const meta=document.createElement("div");meta.className="evs-stock-meta";
        const strong=document.createElement("strong");strong.textContent=item.creator;
        const sourceLink=document.createElement("a");sourceLink.href=item.pageUrl;sourceLink.target="_blank";sourceLink.rel="noopener";sourceLink.textContent="Открыть оригинал на Pixabay";sourceLink.style.cssText="display:block;color:#aaa;text-decoration:underline;margin:2px 0 5px";
        meta.append(strong,sourceLink,document.createTextNode(item.width+"×"+item.height+" · "+item.duration+" сек."));
        const add=document.createElement("button");add.className="evs-stock-add";add.type="button";add.textContent=media.some(x=>x.stockId===item.id)?"УЖЕ В ПРОЕКТЕ":"ДОБАВИТЬ КАДР";
        add.disabled=media.some(x=>x.stockId===item.id);
        add.onclick=()=>{if(media.some(x=>x.stockId===item.id))return;media.push({name:item.name+" · "+item.id,size:item.fileSize||0,type:"video/mp4",file:null,url:item.link,remote:true,stockId:item.id,creator:item.creator,creatorUrl:item.creatorUrl,pageUrl:item.pageUrl,width:item.width,height:item.height,duration:item.duration});render(media,$id("evsMediaList"),"media");add.textContent="ДОБАВЛЕНО";add.disabled=true};
        card.append(img,meta,add);results.append(card);
      });
      $id("evsStatus").textContent="Энни нашла "+data.videos.length+" подходящих 4K-роликов и автоматически добавила "+added+" лучших в проект. Можно заменить или дополнить их ниже.";
    }catch(error){
      console.error("ENNIE STOCK SEARCH:",error);
      results.textContent=error?.message||"Не удалось выполнить поиск.";
      $id("evsStatus").textContent=error?.message||"Поиск клипов временно недоступен.";
    }finally{button.disabled=false;button.textContent="ЭННИ, НАЙДИ ПОДХОДЯЩИЕ 4K-КАДРЫ"}
  }
  $id("evsStockSearch").addEventListener("click",searchStock);

  $id("evsAnalyzeRef").addEventListener("click",analyzeReference);
  $id("evsMediaInput").onchange=e=>addFiles(e.target,media,$id("evsMediaList"),"media");
  $id("evsRefInput").onchange=e=>addFiles(e.target,refs,$id("evsRefList"),"ref");
  $id("evsStyles").addEventListener("click",e=>{const b=e.target.closest("[data-style]");if(!b)return;selectedStyle=b.dataset.style;$id("evsStyles").querySelectorAll(".evs-chip").forEach(x=>x.classList.toggle("active",x===b))});
  $id("evsFormats").addEventListener("click",e=>{const b=e.target.closest("[data-format]");if(!b)return;selectedFormat=b.dataset.format;$id("evsFormats").querySelectorAll(".evs-chip").forEach(x=>x.classList.toggle("active",x===b))});

  async function makeDirectorContactSheet(){
    const visual=media.filter(x=>x.type.startsWith("image/")||x.type.startsWith("video/")).sort((a,b)=>Number(b.role==="character")-Number(a.role==="character")).slice(0,8);
    if(!visual.length)return null;
    const cellW=600,cellH=390,cols=2,rows=Math.ceil(visual.length/cols);
    const canvas=document.createElement("canvas");canvas.width=cellW*cols;canvas.height=cellH*rows;
    const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Не удалось подготовить материалы для режиссёра.");
    ctx.fillStyle="#111";ctx.fillRect(0,0,canvas.width,canvas.height);
    const observations=[];
    const drawFit=(source,x,y,w,h)=>{const sw=source.videoWidth||source.naturalWidth||source.width,sh=source.videoHeight||source.naturalHeight||source.height;if(!sw||!sh)return;const scale=Math.min(w/sw,h/sh),dw=sw*scale,dh=sh*scale;ctx.drawImage(source,x+(w-dw)/2,y+(h-dh)/2,dw,dh)};
    for(let i=0;i<visual.length;i++){
      const asset=visual[i],x=(i%cols)*cellW,y=Math.floor(i/cols)*cellH;
      ctx.fillStyle="#202020";ctx.fillRect(x+6,y+6,cellW-12,cellH-12);
      ctx.fillStyle="#fff";ctx.font="bold 16px Arial";ctx.fillText((i+1)+". "+asset.name.slice(0,42)+(asset.role==="character"?" · ОБРАЗ ПЕРСОНАЖА":""),x+14,y+25,cellW-28);
      if(asset.type.startsWith("image/")){
        const img=new Image();img.src=asset.url;await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error("Не удалось прочитать изображение "+asset.name))});
        drawFit(img,x+18,y+42,cellW-36,cellH-58);
        observations.push({index:i+1,name:asset.name,type:"image",role:asset.role==="character"?"character_reference":"visual_source",duration:null});
      }else{
        const video=document.createElement("video");video.preload="auto";video.muted=true;video.playsInline=true;if(asset.remote)video.crossOrigin="anonymous";video.src=asset.url;
        try{
          await waitFor(video,"loadedmetadata");if(!Number.isFinite(video.duration)||video.duration<=0)throw new Error("Не удалось прочитать видео "+asset.name);
          const duration=video.duration,times=[.12,.5,.88].map(p=>Math.min(Math.max(duration*p,.05),Math.max(.05,duration-.05))),frameW=(cellW-48)/3,frameH=260;
          for(let j=0;j<times.length;j++){
            await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{cleanup();reject(new Error("Не удалось извлечь кадр "+asset.name))},10000);const cleanup=()=>{clearTimeout(timer);video.removeEventListener("seeked",done);video.removeEventListener("error",fail)};const done=()=>{cleanup();resolve()};const fail=()=>{cleanup();reject(new Error("Ошибка чтения "+asset.name))};video.addEventListener("seeked",done,{once:true});video.addEventListener("error",fail,{once:true});video.currentTime=times[j]});
            const fx=x+12+j*(frameW+12);ctx.fillStyle="#111";ctx.fillRect(fx,y+42,frameW,frameH);drawFit(video,fx,y+42,frameW,frameH);ctx.fillStyle="#ddd";ctx.font="12px Arial";ctx.fillText(times[j].toFixed(1)+"с",fx,y+320,frameW);
          }
          observations.push({index:i+1,name:asset.name,type:"video",duration:Number(duration.toFixed(2)),sampledTimes:times.map(t=>Number(t.toFixed(2))),role:"editable_video_source"});
        }finally{video.removeAttribute("src");video.load()}
      }
    }
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.78));if(!blob)throw new Error("Не удалось собрать контактный лист.");return {blob,observations};
  }
  async function askDirector(){
    if(!window.supabase||typeof supabaseClient==="undefined"||!currentUser)throw new Error("Для работы видеорежиссёра войди в TEHNOCELL ID.");
    const sheet=await makeDirectorContactSheet();
    if(!sheet)return {summary:"В проекте нет визуальных файлов для анализа.",scenes:[]};
    const path=currentUser.id+"/evs-director-"+Date.now()+".jpg";
    const file=new File([sheet.blob],"ennie-director-contact-sheet.jpg",{type:"image/jpeg"});
    const {error:uploadError}=await supabaseClient.storage.from("ennie-attachments").upload(path,file,{cacheControl:"300",upsert:false,contentType:"image/jpeg"});
    if(uploadError)throw uploadError;
    try{
      const audioNames=media.filter(x=>x.type.startsWith("audio/")).map(x=>x.name);
      const prompt="Ты — AI-режиссёр видеомонтажа Энни. На контактном листе каждый блок подписан номером и именем файла. Для каждого видео показаны три кадра из разных частей ролика. Используй их, чтобы выбрать подходящий диапазон; trimStartRatio и trimEndRatio — доли длительности файла от 0 до 1. Формат: "+selectedFormat+". Соотношение сторон: "+detectAspectRatio($id("evsBrief").value)+". Стиль: "+selectedStyle+". Пожелание: "+($id("evsBrief").value.trim()||"пользователь доверяет режиссёрское решение тебе")+". Аудиофайлы: "+(audioNames.join(", ")||"нет")+". План адаптации референса: "+(referenceEditPlan||referenceAnalysis||"референс не задан")+". Список исходников: "+JSON.stringify(sheet.observations)+". Файлы с role=character_reference — только визуальные ориентиры внешности персонажа: НЕ добавляй их в сцены, используй для поиска подходящих моментов в видео. Сцены создавай только из видео и фотографий с ролью visual_source или editable_video_source. Если пользователь назвал персонажа (например, Бертольд), используй отмеченное изображение персонажа как эталон внешности и выбирай ТОЛЬКО те интервалы видео, где этот персонаж действительно виден; не включай кадры с другими героями и не оставляй полный исходник без проверки. Для каждого видео можешь вернуть НЕСКОЛЬКО отдельных сцен с тем же именем файла, но с разными trimStartRatio/trimEndRatio. Не создавай сцену, если по кадрам нельзя подтвердить присутствие нужного персонажа. Не придумывай содержание между просмотренными кадрами. Для каждого фрагмента выбери уместный эффект: zoom для нарастания, shake для энергичных ударов, velocity для кульминаций, flash или glitch для резких акцентов, cinematic для атмосферы, mono/warm/cold/contrast/soft для осмысленной цветовой палитры, vhs для ретро-стилизации; blur используй редко. Не перегружай монтаж и используй none, если эффект не нужен. Самостоятельно режиссируй полный монтаж: выбери музыкальный файл из списка аудиофайлов по точному имени, если он доступен; укажи точку входа и громкость. Для каждой сцены обязательно укажи конкретный эффект, кроме случаев, когда он явно неуместен; укажи effectIntensity 0.15–1, speedFrom и speedTo 0.25–3, переход и длительность. Если пользователь просит эффекты по референсу, не возвращай none для всех сцен: адаптируй узнаваемые визуальные приёмы референса к исходникам. В динамичных эдитах уместно чередуй velocity, shake, flash, glitch, RGB split, glow и motion blur; в атмосферных — cinematic и мягкие переходы. Избегай случайного набора эффектов. Верни JSON с полями musicFile (точное имя файла или пустая строка), musicStart (секунды), musicGain (0.1–1), а для сцен также speedFrom, speedTo, effectIntensity и captionPosition (top|center|bottom). Не придумывай файлы и не меняй имена. Верни ТОЛЬКО корректный JSON без markdown: {\"concept\":\"краткая режиссёрская идея\",\"pace\":\"slow|medium|fast\",\"scenes\":[{\"file\":\"точное имя исходного файла\",\"order\":1,\"duration\":3,\"trimStartRatio\":0,\"trimEndRatio\":1,\"transition\":\"cut|fade|flash|zoom|glitch|wipe\",\"effect\":\"none|zoom|shake|flash|glitch|cinematic|velocity|blur|mono|warm|cold|contrast|soft|vhs|glow|rgb|motionblur\",\"effectIntensity\":0.7,\"speedFrom\":1,\"speedTo\":1.5,\"captionPosition\":\"center\",\"caption\":\"\"}],\"musicDirection\":\"как использовать музыку\",\"notes\":\"дополнительные решения\"}. Не меняй имена файлов и не добавляй аудио в scenes.";
      const {data,error}=await supabaseClient.functions.invoke("ennie-vision",{body:{path,caption:prompt}});
      if(error)throw error;
      if(!data?.success||!data?.analysis)throw new Error(data?.message||"Режиссёр не вернул монтажный план.");
      const raw=String(data.analysis).split(String.fromCharCode(96)).join("").trim();
      const match=raw.match(/\{[\s\S]*\}/);
      let plan=null;try{plan=JSON.parse(match?match[0]:raw)}catch(_){}
      if(!plan||!Array.isArray(plan.scenes))return {summary:raw,scenes:[],raw};
      return {...plan,raw};
    }finally{await supabaseClient.storage.from("ennie-attachments").remove([path]).catch(()=>{})}
  }
  $id("evsCreate").addEventListener("click",async e=>{
    e.preventDefault();e.stopImmediatePropagation();
    const userBrief=$id("evsBrief").value.trim();
    if(refs.length&&(!referenceAnalysis||!referenceEditPlan)){ $id("evsStatus").textContent="Энни сначала изучает референс…"; await analyzeReference(); }
    const asksForStock=/найди|подбери|добавь.{0,18}(кадр|нарезк|футаж)|нарезк|b-roll|сток|футаж|дополн.{0,18}материал/i.test(userBrief);
    if(userBrief&&(!media.length||asksForStock)){await searchStock();}
    if(!media.length){$id("evsStatus").textContent="Добавь исходники или опиши тему, чтобы Энни могла найти 4K-кадры.";return}
    const button=$id("evsCreate");button.disabled=true;button.textContent="ЭННИ ДУМАЕТ…";
    try{
      $id("evsStatus").textContent="Энни изучает материалы и решает, как лучше построить ролик…";
      let aiDirectorPlan;
      try{aiDirectorPlan=await askDirector()}catch(err){console.warn("ENNIE AI DIRECTOR:",err);aiDirectorPlan={summary:"Автоматический анализ сейчас недоступен: "+(err?.message||"ошибка сервиса"),scenes:[],fallback:true}}
      const project={createdAt:new Date().toISOString(),format:selectedFormat,style:selectedStyle,brief:$id("evsBrief").value.trim(),aspectRatio:detectAspectRatio($id("evsBrief").value),media:media.map(x=>({name:x.name,size:x.size,type:x.type,role:x.role||"visual_source"})),reference:refs[0]?{name:refs[0].name,size:refs[0].size}:null,referenceAnalysis,referenceEditPlan,aiDirectorPlan};
      try{sessionStorage.setItem("ennie_video_studio_draft",JSON.stringify(project))}catch(e){}
      $id("evsStatus").textContent=aiDirectorPlan.scenes?.length?"Энни подготовила режиссёрский план. Открываю монтажную мастерскую…":"Открываю монтажную мастерскую с базовым автомонтажом…";
      let editorReady=!!window.ennieVideoEditor?.open;
      if(!editorReady){
        $id("evsStatus").textContent="Подключаю монтажную мастерскую…";
        for(let i=0;i<20&&!editorReady;i++){
          await new Promise(resolve=>setTimeout(resolve,150));
          editorReady=!!window.ennieVideoEditor?.open;
        }
      }
      if(!editorReady){
        await new Promise((resolve,reject)=>{
          const script=document.createElement("script");
          script.src="ennie-video-editor.js?v=26&retry="+Date.now();
          script.onload=()=>resolve();script.onerror=()=>reject(new Error("Не удалось загрузить файл монтажной мастерской."));
          document.body.appendChild(script);
        }).catch(error=>{window.__ennieVideoEditorLoadError=error.message});
        editorReady=!!window.ennieVideoEditor?.open;
      }
      if(editorReady)window.ennieVideoEditor.open();
      else $id("evsStatus").textContent="План сохранён, но мастерская не запустилась. "+(window.__ennieVideoEditorLastError||window.__ennieVideoEditorLoadError||"Проверь подключение и обнови страницу.");
    }catch(err){$id("evsStatus").textContent=err?.message||"Не удалось подготовить проект."}
    finally{button.disabled=false;button.textContent="СОЗДАТЬ ВИДЕО"}
  },true);

  window.ennieVideoStudio={open,close,getAssets:()=>({media:media.map(x=>({...x})),refs:refs.map(x=>({...x}))}),getDraft:()=>{try{return JSON.parse(sessionStorage.getItem("ennie_video_studio_draft")||"null")}catch(e){return null}}};
})();