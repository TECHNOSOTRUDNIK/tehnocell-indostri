/* ENNIE VIDEO STUDIO — встроенная рабочая область */
(() => {
  if (window.__ennieVideoStudioLoaded) return;
  window.__ennieVideoStudioLoaded = true;
  const style = document.createElement("style");
  style.textContent = `
  .evs-composer-tools{width:39px;flex:0 0 39px;height:39px;display:flex;align-items:stretch;overflow:hidden;border:1px solid #ffffff24;border-radius:12px}
  .evs-composer-tools #attachBtn,.evs-composer-tools #ennieVideoStudioBtn{width:19px;height:39px;min-width:0;flex:1 1 50%;border:0;border-radius:0;background:transparent;display:grid;place-items:center;color:#fff;padding:0;margin:0;box-sizing:border-box}
  .evs-composer-tools #ennieVideoStudioBtn{border-left:1px solid #ffffff20}
  .evs-composer-tools #attachBtn svg{width:16px;height:16px}
  #ennieVideoStudioBtn svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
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
  `;
  document.head.appendChild(style);

  const attachButton = document.getElementById("attachBtn");
  if (!attachButton || !attachButton.parentElement) return;
  const toolsGroup = document.createElement("div");
  toolsGroup.className = "evs-composer-tools";
  attachButton.parentElement.insertBefore(toolsGroup, attachButton);
  toolsGroup.appendChild(attachButton);
  const launch = document.createElement("button");
  launch.type = "button"; launch.id = "ennieVideoStudioBtn";
  launch.title = "ENNIE VIDEO STUDIO"; launch.setAttribute("aria-label","Открыть создание видео");
  launch.innerHTML = '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="13" height="14" rx="3"/><path d="m16 10 5-3v10l-5-3z"/></svg>';
  toolsGroup.appendChild(launch);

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
      <div class="evs-section">РЕФЕРЕНС</div><div class="evs-assets" id="evsRefList"><div class="evs-empty">Можно пропустить — Энни придумает монтаж сама</div></div>
      <div class="evs-section">ЧТО СОЗДАЁМ?</div>
      <div class="evs-prompts" id="evsFormats"><button class="evs-chip active" data-format="На усмотрение Энни">Выбрать за меня</button><button class="evs-chip" data-format="Обычное видео / ролик">Обычное видео</button><button class="evs-chip" data-format="Короткий клип для соцсетей">Короткий клип</button><button class="evs-chip" data-format="Слайд-шоу из фотографий">Слайд-шоу</button><button class="evs-chip" data-format="Влог или история">Влог / история</button><button class="evs-chip" data-format="Музыкальный эдит">Эдит</button></div>
      <div class="evs-section">ВИЗУАЛЬНЫЙ СТИЛЬ</div>
      <div class="evs-prompts" id="evsStyles">
        <button class="evs-chip active" data-style="На усмотрение Энни">Удиви меня</button><button class="evs-chip" data-style="Динамичный TikTok / velocity edit">Динамичный</button><button class="evs-chip" data-style="Кинематографичный, атмосферный">Киношный</button><button class="evs-chip" data-style="Фонк, резкие акценты и бит-синхронизация">Фонк / бит</button><button class="evs-chip" data-style="Мягкий, эстетичный, плавные переходы">Эстетичный</button><button class="evs-chip" data-style="Мрачный, контрастный, драматичный">Мрачный</button>
      </div>
      <textarea id="evsBrief" placeholder="Пожелание (необязательно): «под этот трек», «главный герой — вот этот парень», «сделай как в референсе, но мощнее»..."></textarea>
      <div class="evs-footer"><div class="evs-note">Это первая рабочая версия мастерской. Файлы пока выбираются локально в браузере; отправку на анализ, интеллектуальный разбор референса и экспорт MP4 подключим отдельными этапами.</div><button id="evsCreate" type="button">СОЗДАТЬ ВИДЕО</button></div>
      <div id="evsStatus" aria-live="polite"></div>
    </section>`;
  document.body.appendChild(overlay);

  const $id=id=>document.getElementById(id);
  const media=[], refs=[]; let selectedStyle="На усмотрение Энни"; let selectedFormat="На усмотрение Энни";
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
      remove.onclick=()=>{URL.revokeObjectURL(file.url);list.splice(index,1);render(list,container,kind)};
      if(file.type.startsWith("image/")){const img=document.createElement("img");img.src=file.url;card.append(img)}
      else if(file.type.startsWith("video/")){const v=document.createElement("video");v.src=file.url;v.muted=true;v.playsInline=true;v.preload="metadata";card.append(v)}
      else{const audio=document.createElement("div");audio.style.cssText="height:76px;display:grid;place-items:center;color:#aaa;font-size:22px";audio.textContent="♫";card.append(audio)}
      const name=document.createElement("div");name.className="evs-asset-name";name.textContent=file.name;card.append(remove,name);container.append(card);
    });
  }
  function addFiles(input,list,container,kind){
    const incoming=[...input.files];
    for(const f of incoming){
      if(kind==="ref"&& !f.type.startsWith("video/"))continue;
      if(kind==="media"&& !/^(video|image|audio)\//.test(f.type))continue;
      if(list.some(x=>x.name===f.name&&x.size===f.size))continue;
      list.push({name:f.name,size:f.size,type:f.type,url:URL.createObjectURL(f)});
    }
    render(list,container,kind);input.value="";
  }
  $id("evsMediaInput").onchange=e=>addFiles(e.target,media,$id("evsMediaList"),"media");
  $id("evsRefInput").onchange=e=>addFiles(e.target,refs,$id("evsRefList"),"ref");
  $id("evsStyles").addEventListener("click",e=>{const b=e.target.closest("[data-style]");if(!b)return;selectedStyle=b.dataset.style;$id("evsStyles").querySelectorAll(".evs-chip").forEach(x=>x.classList.toggle("active",x===b))});
  $id("evsFormats").addEventListener("click",e=>{const b=e.target.closest("[data-format]");if(!b)return;selectedFormat=b.dataset.format;$id("evsFormats").querySelectorAll(".evs-chip").forEach(x=>x.classList.toggle("active",x===b))});
  $id("evsCreate").onclick=()=>{
    if(!media.length){$id("evsStatus").textContent="Сначала добавь хотя бы одно видео или фото.";return}
    const project={createdAt:new Date().toISOString(),format:selectedFormat,style:selectedStyle,brief:$id("evsBrief").value.trim(),media:media.map(x=>({name:x.name,size:x.size,type:x.type})),reference:refs[0]?{name:refs[0].name,size:refs[0].size}:null};
    try{sessionStorage.setItem("ennie_video_studio_draft",JSON.stringify(project))}catch(e){}
    $id("evsStatus").textContent="Черновик проекта собран: "+media.length+" материалов"+(refs.length?" и референс выбран.":" выбрано.")+" Следующий этап — подключение анализа и реального рендера.";
    console.info("ENNIE VIDEO STUDIO draft:",project);
  };
  window.ennieVideoStudio={open,close,getDraft:()=>{try{return JSON.parse(sessionStorage.getItem("ennie_video_studio_draft")||"null")}catch(e){return null}}};
})();