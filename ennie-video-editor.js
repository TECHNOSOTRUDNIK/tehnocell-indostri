/* ENNIE VIDEO STUDIO — local timeline, preview and browser render */
(() => {
  if (window.__ennieVideoEditorLoaded) return;
  try {
  window.addEventListener("error",event=>{
    if(String(event.filename||"").includes("ennie-video-editor.js")){
      window.__ennieVideoEditorLastError=(event.message||"Ошибка инициализации")+(event.lineno?(" · строка "+event.lineno):"");
    }
  });
  const css = document.createElement("style");
  css.textContent = `
  #evEditor{position:fixed;inset:0;z-index:10001;background:#080808;color:#f4f4f4;display:none;overflow:auto;font-family:Inter,Arial,sans-serif}
  #evEditor.open{display:block}
  #evEditor *{box-sizing:border-box}
  .eve-wrap{width:min(1100px,100%);margin:auto;padding:18px 18px 34px}
  .eve-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 0 16px;border-bottom:1px solid #ffffff16}
  .eve-brand{font-size:10px;letter-spacing:2px;color:#8d8d8d;font-weight:800}
  .eve-name{font-size:22px;font-weight:850;letter-spacing:-.7px;margin-top:4px}
  .eve-actions{display:flex;gap:8px;align-items:center}
  .eve-btn{border:1px solid #ffffff24;background:#171717;color:#f5f5f5;border-radius:12px;padding:10px 13px;font-size:11px;font-weight:750}
  .eve-btn.primary{background:#f2f2f2;color:#080808;border-color:#f2f2f2}
  .eve-btn:disabled{opacity:.35}
  .eve-layout{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(260px,.8fr);gap:14px;margin-top:15px}
  .eve-card{background:#111;border:1px solid #ffffff17;border-radius:18px;padding:13px;min-width:0}
  .eve-label{font-size:10px;color:#929292;font-weight:800;letter-spacing:1.2px;margin-bottom:10px}
  .eve-preview{width:100%;aspect-ratio:16/9;background:#050505;border-radius:13px;overflow:hidden;display:grid;place-items:center;position:relative}
  #eveCanvas{width:100%;height:100%;object-fit:contain;display:block}
  .eve-preview-empty{position:absolute;color:#777;font-size:12px;text-align:center;padding:20px}
  .eve-controls{display:flex;align-items:center;gap:8px;margin-top:10px}
  .eve-time{font-size:10px;color:#9b9b9b;margin-left:auto;font-variant-numeric:tabular-nums}

  .eve-scrub{display:grid;grid-template-columns:1fr;gap:6px;margin-top:12px;padding:10px 11px;border:1px solid #ffffff14;border-radius:13px;background:#ffffff05}
  .eve-scrub-head{display:flex;align-items:center;justify-content:space-between;color:#aaa;font-size:9px;letter-spacing:1.2px;font-weight:800}
  #eveSeek{width:100%;height:20px;margin:0;appearance:none;-webkit-appearance:none;background:transparent;cursor:pointer;touch-action:pan-y}
  #eveSeek::-webkit-slider-runnable-track{height:4px;border-radius:8px;background:linear-gradient(90deg,#fff var(--seek-fill,0%),#383838 var(--seek-fill,0%))}
  #eveSeek::-moz-range-track{height:4px;border-radius:8px;background:#383838}
  #eveSeek::-moz-range-progress{height:4px;border-radius:8px;background:#fff}
  #eveSeek::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:14px;height:14px;margin-top:-5px;border-radius:50%;background:#fff;border:2px solid #111;box-shadow:0 0 0 2px #ffffff35}
  #eveSeek::-moz-range-thumb{width:11px;height:11px;border-radius:50%;background:#fff;border:2px solid #111;box-shadow:0 0 0 2px #ffffff35}
  .eve-clip{position:relative;user-select:none;-webkit-user-select:none;touch-action:pan-y}
  .eve-clip.dragging{opacity:.42;transform:scale(.97)}
  .eve-clip.drop-before:before,.eve-clip.drop-after:after{content:"";position:absolute;top:5px;bottom:5px;width:3px;background:#fff;border-radius:5px;z-index:5;box-shadow:0 0 12px #fff}
  .eve-clip.drop-before:before{left:-5px}.eve-clip.drop-after:after{right:-5px}
  .eve-timeline-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
  #eveAutoEdit{border:1px solid #ffffff35;background:linear-gradient(180deg,#292929,#171717);color:#fff;border-radius:11px;padding:9px 12px;font-size:10px;font-weight:800;white-space:nowrap}

  .eve-timeline{margin-top:14px}
  .eve-track{display:flex;gap:8px;overflow-x:auto;padding:3px 1px 9px;scrollbar-width:thin}
  .eve-clip{flex:0 0 145px;min-width:0;background:#171717;border:1px solid #ffffff1b;border-radius:13px;overflow:hidden}
  .eve-clip.selected{border-color:#f1f1f1;box-shadow:0 0 0 1px #f1f1f1}
  .eve-thumb{height:72px;background:#090909;display:grid;place-items:center;overflow:hidden;color:#aaa;font-size:22px}
  .eve-thumb img,.eve-thumb video{width:100%;height:100%;object-fit:cover}
  .eve-clip-info{padding:8px}
  .eve-clip-name{font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#ddd}
  .eve-clip-meta{font-size:9px;color:#777;margin-top:4px}
  .eve-clip-actions{display:flex;gap:5px;margin-top:7px}
  .eve-mini{border:1px solid #ffffff1b;background:#222;color:#ddd;border-radius:7px;padding:5px 7px;font-size:9px}
  .eve-inspector{display:grid;gap:10px}
  .eve-field{display:grid;gap:5px}
  .eve-field label{font-size:10px;color:#999}
  .eve-field input,.eve-field select{width:100%;min-width:0;background:#191919;color:#fff;border:1px solid #ffffff20;border-radius:10px;padding:10px;font-size:12px}
  .eve-help{font-size:10px;color:#777;line-height:1.5}
  .eve-motion{display:grid;gap:9px;padding:11px;border:1px solid #ffffff18;border-radius:13px;background:linear-gradient(145deg,#1c1c1c,#111)}
  .eve-motion-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.eve-motion-grid .eve-field input{min-height:38px;padding:8px}
  .eve-key-actions{display:flex;gap:7px;flex-wrap:wrap}.eve-key-actions button{flex:1;min-width:110px}
  .eve-key-list{display:flex;gap:6px;overflow:auto;padding:2px 0}.eve-key-chip{flex:0 0 auto;border:1px solid #ffffff25;border-radius:8px;background:#252525;color:#ddd;padding:6px 8px;font-size:9px}
  .eve-motion-title{font-size:10px;color:#eee;font-weight:800;letter-spacing:1px}.eve-motion-sub{font-size:9px;color:#888;line-height:1.45}
  .eve-lab{display:grid;gap:10px;padding:11px;border:1px solid #ffffff18;border-radius:13px;background:#141414}.eve-lab-head{font-size:10px;font-weight:800;letter-spacing:1px;color:#eee}
  .eve-range-row{display:grid;grid-template-columns:1fr 48px;gap:8px;align-items:center}.eve-range-row input[type=range]{width:100%;accent-color:#fff}.eve-range-row output{font-size:10px;color:#aaa;text-align:right}
  .eve-layer-list{display:grid;gap:6px}.eve-layer-item{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:8px;border:1px solid #ffffff18;border-radius:9px;font-size:10px;color:#ddd}.eve-layer-item button{border:0;border-radius:7px;background:#292929;color:#fff;padding:5px 8px}
  .eve-audio{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .eve-audio select{flex:1;min-width:150px}
  .eve-progress{height:5px;background:#292929;border-radius:9px;overflow:hidden;margin-top:9px;display:none}
  .eve-progress>i{display:block;width:0;height:100%;background:#eee;transition:width .12s}
  #eveStatus{font-size:10px;color:#bcbcbc;line-height:1.5;min-height:16px;margin-top:9px}
  .eve-footer{font-size:9px;color:#696969;line-height:1.5;margin-top:12px}
  @media(max-width:720px){.eve-wrap{padding:12px 12px 28px}.eve-layout{grid-template-columns:1fr}.eve-name{font-size:19px}.eve-top{align-items:flex-start}.eve-actions{flex-wrap:wrap;justify-content:flex-end}.eve-btn{padding:9px 10px}.eve-clip{flex-basis:128px}}

  /* ENNIE monochrome visual system; native Android select popups are replaced below */
  #evEditor{color-scheme:dark;background:radial-gradient(ellipse at 50% -18%,#242424 0%,#0b0b0b 42%,#070707 100%);overscroll-behavior:contain}
  #evEditor button,#evEditor input,#evEditor textarea,#evEditor select{font:inherit;-webkit-tap-highlight-color:transparent}
  #evEditor button{appearance:none;-webkit-appearance:none;cursor:pointer;touch-action:manipulation}
  #evEditor button:focus-visible,#evEditor input:focus-visible,#evEditor textarea:focus-visible{outline:2px solid #eee;outline-offset:2px}
  .eve-card{background:linear-gradient(155deg,rgba(255,255,255,.065),rgba(255,255,255,.018)),#101010;border-color:rgba(255,255,255,.13);box-shadow:0 14px 38px rgba(0,0,0,.2),inset 0 1px rgba(255,255,255,.035)}
  .eve-btn{min-height:40px;border-radius:13px;background:linear-gradient(180deg,#222,#171717);border-color:#ffffff26;letter-spacing:.35px;transition:transform .16s ease,background .16s ease,border-color .16s ease}
  .eve-btn:active,.eve-mini:active{transform:scale(.97)}
  .eve-btn.primary{background:linear-gradient(180deg,#fff,#dcdcdc);color:#090909;box-shadow:0 5px 18px #fff1}
  .eve-label{color:#b9b9b9;letter-spacing:1.5px}
  .eve-field input,.eve-field textarea,.eve-field select,.eve-audio select{appearance:none;-webkit-appearance:none;color-scheme:dark;background-color:#171717;border:1px solid #ffffff24;border-radius:12px;min-height:42px}
  .eve-field textarea{resize:vertical}
  .eve-mini{appearance:none;-webkit-appearance:none;min-width:34px;min-height:32px;border-radius:9px;background:#242424;border:1px solid #ffffff20}
  .eve-clip{background:linear-gradient(160deg,#1d1d1d,#111);border-color:#ffffff20}
  .eve-clip.selected{border-color:#fff;box-shadow:0 0 0 1px #fff,0 8px 24px #fff1}
  .eve-track{scrollbar-width:none}.eve-track::-webkit-scrollbar{display:none}
  .eve-preview{border:1px solid #ffffff19;box-shadow:inset 0 0 35px #000}
  .eve-progress{height:4px;background:#303030}.eve-progress>i{background:linear-gradient(90deg,#aaa,#fff)}
  #eveStatus{padding:9px 11px;border:1px solid #ffffff12;border-radius:11px;background:#ffffff06}
  .eve-native-select{position:absolute!important;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none!important;clip-path:inset(50%)!important}
  .eve-audio .eve-select-wrap{flex:1}.eve-controls .eve-select-wrap{margin-left:auto}
  .eve-select-wrap{position:relative;display:inline-flex;min-width:0;max-width:100%;z-index:2}
  .eve-select-wrap.open{z-index:30}
  .eve-select-trigger{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:40px;width:100%;padding:9px 12px;border:1px solid #ffffff25;border-radius:12px;background:linear-gradient(180deg,#222,#171717);color:#f5f5f5;text-align:left;font-size:12px;font-weight:650}
  .eve-select-trigger:after{content:"";width:7px;height:7px;flex:0 0 7px;border-right:1.5px solid #bbb;border-bottom:1.5px solid #bbb;transform:rotate(45deg) translateY(-2px)}
  .eve-select-menu{position:absolute;top:calc(100% + 7px);left:0;right:0;min-width:100%;max-height:230px;overflow:auto;padding:5px;border:1px solid #ffffff25;border-radius:13px;background:rgba(20,20,20,.98);box-shadow:0 18px 45px #000b;backdrop-filter:blur(18px);display:none}
  .eve-select-wrap.open .eve-select-menu{display:grid;gap:3px}
  .eve-select-option{width:100%;min-height:38px;padding:9px 10px;border:0;border-radius:9px;background:transparent;color:#ddd;text-align:left;font-size:12px}
  .eve-select-option.active{background:#f1f1f1;color:#090909}
  @media(max-width:720px){.eve-wrap{padding:calc(10px + env(safe-area-inset-top)) 11px calc(24px + env(safe-area-inset-bottom))}.eve-top{position:sticky;top:0;z-index:20;padding:9px 0 13px;background:rgba(9,9,9,.94);backdrop-filter:blur(16px)}.eve-name{font-size:18px}.eve-card{border-radius:17px;padding:12px}.eve-select-menu{max-height:190px}}

  /* TEHNOCELL compact typography + deliberate control spacing */
  #evEditor{font-family:Arial,Roboto,sans-serif;font-size:11px;letter-spacing:.05px}
  #evEditor .eve-brand{font-size:9px;letter-spacing:1.7px}
  #evEditor .eve-name{font-size:16px;letter-spacing:-.25px;font-weight:750}
  #evEditor .eve-label{font-size:9px;letter-spacing:1.25px}
  #evEditor .eve-help,#evEditor .eve-footer{font-size:9px;line-height:1.55}
  #evEditor .eve-btn,#evEditor .eve-select-trigger{font-size:10px;letter-spacing:.25px}
  #evEditor .eve-field label,.eve-clip-meta{font-size:9px}
  #evEditor .eve-field input,#evEditor .eve-field select,#evEditor .eve-field textarea{font-size:11px}
  #evEditor .eve-actions{gap:11px}
  #evEditor .eve-btn{padding:10px 15px;min-width:76px}
  #evEditor .eve-controls{gap:11px}
  #evEditor .eve-timeline-head{gap:14px}
  #evEditor #eveAutoEdit{font-size:9px;padding:10px 14px;margin-left:8px}
  #evEditor .eve-mini{margin-right:3px;min-width:36px}
  #evEditor .eve-clip-actions{gap:8px}
  #evEditor .eve-inspector{gap:13px}
  #evEditor .eve-card{padding:15px}
  @media(max-width:720px){#evEditor .eve-name{font-size:15px}#evEditor .eve-actions{gap:8px}#evEditor .eve-btn{padding:9px 12px;min-width:68px}#evEditor .eve-card{padding:12px}}
  `;
  document.head.appendChild(css);
  const root=document.createElement("div");root.id="evEditor";
  root.innerHTML=`
    <div class="eve-wrap">
      <header class="eve-top">
        <div><div class="eve-brand">ENNIE CREATIVE TOOLS</div><div class="eve-name">МОНТАЖНЫЙ СТОЛ</div></div>
        <div class="eve-actions"><button class="eve-btn" id="eveBack">НАЗАД</button><button class="eve-btn primary" id="eveExport">ЭКСПОРТ</button></div>
      </header>
      <div class="eve-layout">
        <section class="eve-card">
          <div class="eve-label">ПРЕДПРОСМОТР</div>
          <div class="eve-preview"><canvas id="eveCanvas" width="1280" height="720"></canvas><div class="eve-preview-empty" id="eveEmpty">Добавь фото или видео — здесь появится предпросмотр</div></div><div class="eve-controls" style="margin-top:8px;flex-wrap:wrap"><span class="eve-help">ФОРМАТ</span><select id="eveRatio" class="eve-btn"><option value="auto">Авто</option><option value="landscape">16:9</option><option value="portrait">9:16</option><option value="square">1:1</option></select><span class="eve-help">КАЧЕСТВО</span><select id="eveQuality" class="eve-btn"><option value="1080">1080p</option><option value="720">720p · быстрее</option></select></div>
          <div class="eve-controls"><button class="eve-btn primary" id="evePlay">ВОСПРОИЗВЕСТИ</button><button class="eve-btn" id="eveStop">СТОП</button><span class="eve-time" id="eveClock">00:00 / 00:00</span></div>
          <div class="eve-scrub"><div class="eve-scrub-head"><span>ПОЗИЦИЯ В РОЛИКЕ</span><span id="eveSeekTime">00:00</span></div><input id="eveSeek" type="range" min="0" max="1000" step="1" value="0" aria-label="Позиция воспроизведения"></div>
          <div class="eve-progress" id="eveProgress"><i id="eveProgressBar"></i></div>
          <div id="eveStatus" aria-live="polite">Материалы остаются на устройстве. Проект пока не отправляется на сервер.</div>
          <div class="eve-footer">Предпросмотр и сборка выполняются прямо в браузере. Не закрывай страницу во время экспорта. Для длинных роликов лучше использовать короткие исходники и не сворачивать браузер.</div>
        </section>
        <aside class="eve-card">
          <div class="eve-label">ПАРАМЕТРЫ ФРАГМЕНТА</div>
          <div class="eve-inspector" id="eveInspector"><div class="eve-help">Выбери фрагмент на монтажной дорожке.</div></div>
          <div class="eve-label" style="margin-top:18px">ЗВУКОВАЯ ДОРОЖКА</div>
          <div class="eve-audio"><select id="eveAudio"><option value="">Без отдельной музыки</option></select></div><button class="eve-btn" id="eveBeatSync" type="button" style="width:100%;margin-top:9px">СИНХРОНИЗИРОВАТЬ С БИТОМ</button><div class="eve-help" id="eveBeatInfo" style="margin-top:7px">Энни определит примерный темп и подгонит длину сцен под ритм.</div>
          <div class="eve-help" style="margin-top:8px">Выбери аудиофайл из добавленных материалов. Во время экспорта он будет наложен на ролик.</div>
        </aside>
      </div>
      <section class="eve-card eve-timeline">
        <div class="eve-timeline-head"><div class="eve-label">МОНТАЖНАЯ ДОРОЖКА</div><button id="eveAutoEdit" type="button">АВТОМОНТАЖ ЭННИ</button></div>
        <div class="eve-track" id="eveTrack"></div>
        <div class="eve-help">Перетаскивай сцены пальцем, чтобы менять порядок, или используй стрелки. Автомонтаж расставляет длительность, темп и плавность по всей последовательности.</div>
      </section>
    </div>`;
  document.body.append(root);

  const $=id=>document.getElementById(id);
  function skinSelect(select){
    if(!select || select.dataset.eveSkinned==="1")return;
    select.dataset.eveSkinned="1";select.classList.add("eve-native-select");
    const wrap=document.createElement("div");wrap.className="eve-select-wrap";
    const trigger=document.createElement("button");trigger.type="button";trigger.className="eve-select-trigger";
    const menu=document.createElement("div");menu.className="eve-select-menu";menu.setAttribute("role","listbox");
    select.parentNode.insertBefore(wrap,select);wrap.append(select,trigger,menu);
    const refresh=()=>{
      const current=select.options[select.selectedIndex];trigger.textContent=current?current.textContent:"Выбрать";menu.replaceChildren();
      Array.from(select.options).forEach((option,index)=>{
        const item=document.createElement("button");item.type="button";item.className="eve-select-option"+(option.value===select.value?" active":"");
        item.textContent=option.textContent;item.setAttribute("role","option");item.setAttribute("aria-selected",option.value===select.value?"true":"false");
        item.onclick=()=>{select.selectedIndex=index;select.dispatchEvent(new Event("input",{bubbles:true}));select.dispatchEvent(new Event("change",{bubbles:true}));refresh();wrap.classList.remove("open")};menu.append(item);
      });
    };
    trigger.onclick=()=>{document.querySelectorAll("#evEditor .eve-select-wrap.open").forEach(x=>{if(x!==wrap)x.classList.remove("open")});wrap.classList.toggle("open")};
    select.addEventListener("change",refresh);refresh();select._eveRefresh=refresh;
  }
  const selectObserver=new MutationObserver(records=>records.forEach(record=>{
    record.addedNodes.forEach(node=>{if(node.nodeType!==1)return;if(node.matches?.("select"))skinSelect(node);node.querySelectorAll?.("select").forEach(skinSelect)});
    if(record.target instanceof HTMLSelectElement && record.target._eveRefresh)record.target._eveRefresh();
  }));
  selectObserver.observe(root,{childList:true,subtree:true});root.querySelectorAll("select").forEach(skinSelect);
  document.addEventListener("pointerdown",event=>{if(!event.target.closest?.("#evEditor .eve-select-wrap"))root.querySelectorAll(".eve-select-wrap.open").forEach(x=>x.classList.remove("open"))});

  const canvas=$("eveCanvas"),ctx=canvas.getContext("2d");
  let clips=[],audioFiles=[],overlayAssets=[],selected=-1,playing=false,rendering=false,stopRequested=false,previewToken=0,previewMedia=[];
  let audioChoice="",audioGain=.85,audioOffset=0,lastBlobUrl=null,beatTimes=[],beatInterval=0,beatPhase=0;
  const fmt=t=>{t=Math.max(0,Number(t)||0);const m=Math.floor(t/60),s=Math.floor(t%60);return String(m).padStart(2,"0")+":"+String(s).padStart(2,"0")};
  const clipSpeed=c=>Math.max(.25,Math.min(3,((Number(c.speedFrom)||1)+(Number(c.speedTo)||1))/2));
  const clipDuration=c=>Math.max(.1,c.end-c.start)/(c.kind==="video"?clipSpeed(c):1);
  const clipSourceOffset=(c,t)=>{const len=clipDuration(c),p=Math.max(0,Math.min(1,(Number(t)||0)/len)),a=Number(c.speedFrom)||1,b=Number(c.speedTo)||a;return len*(a*p+(b-a)*p*p/2)};
  const duration=()=>clips.reduce((n,c)=>n+clipDuration(c),0);
  const active=()=>clips[selected]||null;
  function status(s){$("eveStatus").textContent=s}

  let seekDragging=false;
  function updateSeek(time){
    const total=duration(),safe=Math.max(0,Math.min(total,time||0));
    const slider=$("eveSeek");if(!slider)return;
    slider.value=String(total?Math.round(safe/total*1000):0);
    slider.style.setProperty("--seek-fill",(total?safe/total*100:0)+"%");
    $("eveSeekTime").textContent=fmt(safe);
  }
  function seekGlobal(time){
    if(!clips.length)return;
    let target=Math.max(0,Math.min(duration(),Number(time)||0)),offset=0,index=0;
    for(let i=0;i<clips.length;i++){const len=clipDuration(clips[i]);if(target<=offset+len||i===clips.length-1){index=i;break}offset+=len}
    selected=index;const clip=clips[index],local=Math.max(0,Math.min(clipDuration(clip),target-offset));
    if(clip.kind==="video"){try{clip.element.pause();clip.element.playbackRate=clipSpeed(clip);clip.element.currentTime=clip.start+clipSourceOffset(clip,local)}catch(_){}}
    renderTrack();renderInspector();drawClip(clip,clip.kind==="video"?clip.start+clipSourceOffset(clip,local):clip.start,local);$("eveClock").textContent=fmt(target)+" / "+fmt(duration());updateSeek(target);
  }

  function fitCanvas(){
    const ratio=$("eveRatio")?.value||"auto",quality=$("eveQuality")?.value||"1080";const first=clips.find(c=>c.kind!=="audio");
    let portrait=false,square=false;
    if(ratio==="portrait")portrait=true;else if(ratio==="square")square=true;else if(ratio==="auto"&&first&&first.element&&first.element.videoWidth)portrait=first.element.videoHeight>first.element.videoWidth;else if(ratio==="auto"&&first&&first.element&&first.element.naturalWidth)portrait=first.element.naturalHeight>first.element.naturalWidth;
    const dimensions=quality==="720"?{landscape:[1280,720],portrait:[720,1280],square:[720,720]}:{landscape:[1920,1080],portrait:[1080,1920],square:[1080,1080]};const size=square?dimensions.square:portrait?dimensions.portrait:dimensions.landscape;canvas.width=size[0];canvas.height=size[1];drawPlaceholder();
  }
  function drawPlaceholder(){ctx.fillStyle="#050505";ctx.fillRect(0,0,canvas.width,canvas.height)}
  function drawOverlayLayers(c,local,alpha=1){(c.layers||[]).forEach(layer=>{if(local<layer.start||local>layer.end)return;const fade=Math.min(1,(local-layer.start)/.12,(layer.end-local)/.12);ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,alpha*(layer.opacity??1)*Math.max(.12,fade)));ctx.translate(canvas.width/2+(Number(layer.x)||0)/100*canvas.width,canvas.height/2+(Number(layer.y)||0)/100*canvas.height);ctx.rotate((Number(layer.rotation)||0)*Math.PI/180);const sc=Math.max(.1,Math.min(4,Number(layer.scale)||1));ctx.scale(sc,sc);if(layer.type==="image"&&layer.element){const el=layer.element,w=el.naturalWidth||el.videoWidth||0,h=el.naturalHeight||el.videoHeight||0;if(w&&h){const fit=Math.min(canvas.width*.42/w,canvas.height*.42/h);ctx.drawImage(el,-w*fit/2,-h*fit/2,w*fit,h*fit)}}else if(layer.text){const size=Math.max(18,Number(layer.fontSize)||56)*canvas.width/1280;ctx.font="800 "+size+"px Inter,Arial,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=Math.max(2,size*.09);ctx.strokeStyle="rgba(0,0,0,.72)";ctx.strokeText(layer.text,0,0,canvas.width*.86);ctx.fillStyle=layer.color||"#fff";ctx.fillText(layer.text,0,0,canvas.width*.86)}ctx.restore()})}
  const motionDefaults=()=>({scale:1,x:0,y:0,rotation:0,opacity:1});
  function motionAt(c,time){const keys=Array.isArray(c?.keyframes)?c.keyframes.slice().sort((a,b)=>a.time-b.time):[];if(!keys.length)return motionDefaults();const t=Math.max(0,Number(time)||0);if(t<=keys[0].time)return {...motionDefaults(),...keys[0]};if(t>=keys[keys.length-1].time)return {...motionDefaults(),...keys[keys.length-1]};let a=keys[0],b=keys[keys.length-1];for(let i=1;i<keys.length;i++){if(t<=keys[i].time){a=keys[i-1];b=keys[i];break}}let p=Math.max(0,Math.min(1,(t-a.time)/Math.max(.0001,b.time-a.time)));p=p*p*(3-2*p);const out={};["scale","x","y","rotation","opacity"].forEach(k=>out[k]=Number(a[k]??motionDefaults()[k])+(Number(b[k]??motionDefaults()[k])-Number(a[k]??motionDefaults()[k]))*p);return out}
  function drawMediaLayer(el,alpha=1,effect="none",local=0,clip=null){
    if(!el)return;
    const w=el.videoWidth||el.naturalWidth||0,h=el.videoHeight||el.naturalHeight||0;
    if(!w||!h)return;
    const scale=Math.min(canvas.width/w,canvas.height/h),dw=w*scale,dh=h*scale;
    const zoom=(effect==="zoom"||effect==="velocity")?1+Math.min(effect==="velocity"?.24:.16,local*(effect==="velocity"?.055:.025)):1;let ox=0,oy=0;if(effect==="shake"||effect==="velocity"){const power=effect==="velocity"?.014:.008;ox=Math.sin(local*(effect==="velocity"?79:43))*canvas.width*power;oy=Math.cos(local*(effect==="velocity"?67:37))*canvas.height*power}ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,alpha));const filters={cinematic:"contrast(1.18) saturate(.78) brightness(.94)",mono:"grayscale(1) contrast(1.12)",warm:"sepia(.28) saturate(1.28) contrast(1.06)",cold:"hue-rotate(165deg) saturate(.82) contrast(1.08)",contrast:"contrast(1.35) saturate(1.12)",soft:"saturate(.82) brightness(1.06)"};const col=clip?.color||{};const temp=Number(col.temperature)||0,tint=Number(col.tint)||0,sat=Number(col.saturation??100);const colorFilter="brightness("+((Number(col.brightness??100))/100)+") contrast("+((Number(col.contrast??100))/100)+") saturate("+(sat/100)+") "+(temp>=0?"sepia("+(temp/400)+")":"hue-rotate("+(-temp*.65)+"deg)")+" hue-rotate("+(tint*.45)+"deg) "+(filters[effect]||"");const m=clip?motionAt(clip,local):motionDefaults();ctx.globalAlpha*=m.opacity;ctx.translate(canvas.width/2+ox+(m.x/100)*canvas.width,canvas.height/2+oy+(m.y/100)*canvas.height);ctx.rotate(m.rotation*Math.PI/180);ctx.scale(zoom*m.scale,zoom*m.scale);const intensity=Math.max(0,Math.min(1,Number(clip?.effectIntensity??.65)));ctx.filter=colorFilter;if(effect==="glow"&&intensity>.01){ctx.shadowColor="rgba(255,255,255,"+(.35*intensity)+")";ctx.shadowBlur=34*intensity}ctx.drawImage(el,-dw/2,-dh/2,dw,dh);ctx.shadowBlur=0;if(effect==="motionblur"&&intensity>.01){ctx.save();ctx.globalAlpha=.12*intensity;ctx.filter=colorFilter+" blur("+(2+5*intensity)+"px)";ctx.drawImage(el,-dw/2-10*intensity,-dh/2,dw,dh);ctx.drawImage(el,-dw/2-5*intensity,-dh/2,dw,dh);ctx.restore()}if(effect==="rgb"&&intensity>.01){ctx.save();ctx.globalCompositeOperation="screen";ctx.globalAlpha=.28*intensity;ctx.filter=colorFilter+" sepia(1) saturate(8) hue-rotate(300deg)";ctx.drawImage(el,-dw/2-5*intensity,-dh/2,dw,dh);ctx.filter=colorFilter+" sepia(1) saturate(8) hue-rotate(150deg)";ctx.drawImage(el,-dw/2+5*intensity,-dh/2,dw,dh);ctx.restore()}ctx.restore();
  }
  function drawMedia(el,alpha=1,effect="none",local=0,clip=null){drawPlaceholder();drawMediaLayer(el,alpha,effect,local,clip)}
  function drawTransitionFrame(current,next,progress,local=0){
    drawPlaceholder();
    const kind=current.transition||"fade";
    if(kind==="wipe"&&next){
      drawMediaLayer(current.element,1,current.effect||"none",local,current);drawCaption(current,1);
      ctx.save();ctx.beginPath();ctx.rect(0,0,canvas.width*progress,canvas.height);ctx.clip();drawMediaLayer(next.element,1,next.effect||"none",0,next);drawCaption(next,1);drawOverlayLayers(next,0,1);ctx.restore();
    }else{
      const zoom=kind==="zoom"&&next?1+progress*.14:1;
      drawMediaLayer(current.element,1,current.effect||"none",local,current);drawCaption(current,1);
      if(next&&progress>0){ctx.save();if(kind==="zoom"){ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(zoom,zoom);ctx.translate(-canvas.width/2,-canvas.height/2)}drawMediaLayer(next.element,progress,next.effect||"none",0,next);drawCaption(next,progress);drawOverlayLayers(next,0,progress);ctx.restore()}
      if(kind==="flash"){ctx.save();ctx.globalAlpha=Math.max(0,1-Math.abs(progress-.5)*2)*.9;ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore()}
      if(kind==="glitch"){ctx.save();ctx.globalAlpha=.5;ctx.fillStyle="#fff";for(let i=0;i<9;i++){const y=(i*83+Math.floor(progress*1000))%canvas.height;ctx.fillRect(0,y,canvas.width,Math.max(2,canvas.height*.004))}ctx.restore()}
    }
    drawEffectOverlay(current,local);drawOverlayLayers(current,local,1);
  }
  function prepareNextFrame(next){
    if(next&&next.kind==="video"){
      try{next.element.pause();if(Math.abs(next.element.currentTime-next.start)>.05)next.element.currentTime=next.start}catch(_){}
    }
  }
  function drawCaption(c,alpha=1){
    if(!c.caption||!c.caption.trim())return;
    const scale=canvas.width/1280,fs=Math.max(18,42*scale),maxW=canvas.width*.82,lineH=fs*1.2;
    ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,alpha));ctx.font="700 "+fs+"px Inter, Arial, sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
    const words=c.caption.trim().split(/\\s+/),lines=[];let line="";
    words.forEach(word=>{const test=line?line+" "+word:word;if(ctx.measureText(test).width>maxW&&line){lines.push(line);line=word}else line=test});if(line)lines.push(line);
    const height=lines.length*lineH,pad=18*scale;let centerY=c.captionPosition==="top"?canvas.height*.16+height/2:c.captionPosition==="center"?canvas.height*.5:canvas.height*.84-height/2;
    const widest=Math.min(maxW,Math.max(...lines.map(x=>ctx.measureText(x).width)))+pad*2;
    ctx.fillStyle="rgba(0,0,0,.48)";ctx.beginPath();const x=(canvas.width-widest)/2,y=centerY-height/2-pad,w=widest,h=height+pad*2,r=12*scale;ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h);ctx.fill();
    ctx.fillStyle="#fff";lines.forEach((txt,i)=>ctx.fillText(txt,canvas.width/2,centerY+(i-(lines.length-1)/2)*lineH,maxW));ctx.restore();
  }
  function drawBeatAccent(globalTime){
    if(!beatInterval||!Number.isFinite(globalTime))return;
    const beat=beatPhase+Math.round((globalTime-beatPhase)/beatInterval)*beatInterval;
    const delta=globalTime-beat;
    if(delta>=0&&delta<.065){ctx.save();ctx.globalAlpha=(1-delta/.065)*.16;ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore()}
  }
  function drawEffectOverlay(c,local=0){
     const effect=c.effect||"none",w=canvas.width,h=canvas.height,intensity=Math.max(0,Math.min(1,Number(c.effectIntensity??.65)));
     ctx.save();
     if(effect==="flash"&&local<.22){ctx.globalAlpha=(1-local/.22)*.78;ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h)}
     if(effect==="glitch"){const strength=Math.max(0,1-local/.34);if(strength>0){ctx.globalAlpha=.34*strength*intensity;ctx.fillStyle="#fff";for(let i=0;i<7;i++){const y=((i*137+Math.floor(local*900))%h);ctx.fillRect(0,y,w,Math.max(2,h*.003))}ctx.globalAlpha=.22*strength*intensity;ctx.fillStyle="#ff3158";ctx.fillRect(w*.04,h*.2,w*.92,2);ctx.fillStyle="#39d8ff";ctx.fillRect(w*.02,h*.72,w*.96,2)}}
     if(effect==="cinematic"){ctx.globalAlpha=.16*intensity;ctx.fillStyle="#000";ctx.fillRect(0,0,w,h*.08);ctx.fillRect(0,h*.92,w,h*.08)}
     if(effect==="velocity"){ctx.globalAlpha=.16*intensity;ctx.strokeStyle="#fff";ctx.lineWidth=Math.max(1,w*.0015);for(let i=0;i<8;i++){const y=(h*.18+i*h*.09+Math.sin(local*18+i)*h*.012);ctx.beginPath();ctx.moveTo(w*.08,y);ctx.lineTo(w*.92,y);ctx.stroke()}}
     if(effect==="vhs"){ctx.globalAlpha=.12*intensity;ctx.fillStyle="#fff";for(let y=0;y<h;y+=Math.max(4,Math.floor(h/90)))ctx.fillRect(0,y,w,1);ctx.globalAlpha=.12*intensity;ctx.fillStyle="#ff3158";ctx.fillRect(w*.02,h*.08,w*.96,2);ctx.fillStyle="#39d8ff";ctx.fillRect(w*.02,h*.92,w*.96,2)}
     if(effect==="blur"){ctx.globalAlpha=.12;ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h)}
     ctx.restore();
   }
   function drawFrame(c,alpha=1,local=0){drawMedia(c.element,alpha,c.effect||"none",local,c);drawCaption(c,alpha);drawEffectOverlay(c,local);drawOverlayLayers(c,local,alpha)}
  function getAssetElement(asset){
    if(asset.type.startsWith("video/")){const v=document.createElement("video");v.preload="auto";v.playsInline=true;v.muted=true;if(asset.remote)v.crossOrigin="anonymous";const ready=new Promise((res,rej)=>{v.onloadedmetadata=()=>res();v.onerror=()=>rej(new Error("Не удалось открыть видео: "+asset.name))});v.src=asset.url;return {kind:"video",element:v,ready}}
    if(asset.type.startsWith("image/")){const im=new Image();const ready=new Promise((res,rej)=>{im.onload=()=>res();im.onerror=()=>rej(new Error("Не удалось открыть изображение: "+asset.name))});im.src=asset.url;return {kind:"image",element:im,ready}}
    return null;
  }
  function buildTimeline(){
    const api=window.ennieVideoStudio,assets=api&&api.getAssets?api.getAssets():null;
    if(!assets||!assets.media.length){status("Сначала добавь фото или видео в мастерской.");return false}
    clips=[];audioFiles=[];overlayAssets=[];selected=-1;audioChoice="";
    assets.media.forEach((a)=>{
      if(a.type.startsWith("audio/")){audioFiles.push(a);return}
      if(a.role==="character")return;
      if(a.type.startsWith("image/"))overlayAssets.push(a);
      const item=getAssetElement(a);if(!item)return;
      clips.push({name:a.name,url:a.url,file:a.file,kind:item.kind,element:item.element,ready:item.ready,start:0,end:item.kind==="image"?3:0,stillDuration:3,speedFrom:1,speedTo:1,keyframes:[{time:0,...motionDefaults()}],color:{brightness:100,contrast:100,saturation:100,temperature:0,tint:0},effectIntensity:.65,layers:[],transition:"cut",effect:"none",caption:"",captionPosition:"bottom",source:a});
    });
    (assets.refs||[]).forEach(ref=>{if(ref.file&&ref.type.startsWith("video/"))audioFiles.push({...ref,name:"Аудио из референса · "+ref.name,referenceAudio:true,role:"reference_audio"})});
    if(!clips.length){status("Добавь хотя бы одно фото или видео. Аудио само по себе не создаёт видеоряд.");return false}
    return true;
  }
  async function prepare(){
    try{
      await Promise.all(clips.map(c=>c.ready));
      clips.forEach(c=>{if(c.kind==="video"){c.end=c.element.duration;if(!Number.isFinite(c.end)||c.end<=0)c.end=1;}});
      const draft=window.ennieVideoStudio?.getDraft?.()||{};
      const aspect=draft.aspectRatio||(/(?:\b1\s*[:x×]\s*1\b|квадратн)/i.test(draft.brief||"")?"1:1":/(?:\b9\s*[:x×]\s*16\b)/i.test(draft.brief||"")?"9:16":"auto");
      $("eveRatio").value=aspect==="1:1"?"square":aspect==="9:16"?"portrait":aspect==="16:9"?"landscape":"auto";
      $("eveRatio")._eveRefresh?.();
      $("eveEmpty").style.display="none";fitCanvas();renderTrack();renderInspector();renderAudioOptions();
      if(clips[0]){selected=0;renderTrack();renderInspector();drawClip(clips[0],0)}
      updateSeek(0);
      await autoEdit();
    }catch(e){console.error("ENNIE VIDEO PREPARE",e);status(e.message||"Не удалось подготовить материалы.")}
  }
  function renderAudioOptions(){
    const sel=$("eveAudio");sel.innerHTML='<option value="">Без отдельной музыки</option>';
    audioFiles.forEach((a,i)=>{const op=document.createElement("option");op.value=String(i);op.textContent=a.referenceAudio?a.name+" (если в референсе есть звук)":a.name;sel.append(op)});
    sel.value=audioChoice;
  }
  function renderTrack(){
    try{sessionStorage.setItem("ennie_video_studio_timeline",JSON.stringify({clips:clips.map(c=>({name:c.name,kind:c.kind,start:c.start,end:c.end,stillDuration:c.stillDuration,speedFrom:c.speedFrom,speedTo:c.speedTo,keyframes:c.keyframes||[],color:c.color||{},effectIntensity:c.effectIntensity??.65,layers:(c.layers||[]).map(l=>({type:l.type,name:l.name,text:l.text,url:l.url,start:l.start,end:l.end,x:l.x,y:l.y,scale:l.scale,rotation:l.rotation,opacity:l.opacity,color:l.color,fontSize:l.fontSize})),transition:c.transition,effect:c.effect||"none",caption:c.caption,captionPosition:c.captionPosition})),audio:audioChoice}))}catch(_){}
    const track=$("eveTrack");track.replaceChildren();
    if(!clips.length){track.textContent="Нет видеофрагментов";return}
    clips.forEach((c,i)=>{
      const card=document.createElement("div");card.className="eve-clip"+(i===selected?" selected":"");
      const thumb=document.createElement("div");thumb.className="eve-thumb";
      if(c.kind==="image"){const im=document.createElement("img");im.src=c.url;thumb.append(im)}
      else{const v=document.createElement("video");v.src=c.url;v.muted=true;v.preload="metadata";thumb.append(v)}
      const info=document.createElement("div");info.className="eve-clip-info";
      const name=document.createElement("div");name.className="eve-clip-name";name.textContent=(i+1)+". "+c.name;
      const meta=document.createElement("div");meta.className="eve-clip-meta";meta.textContent=fmt(clipDuration(c))+" · "+(c.speedFrom!==c.speedTo?"RAMP":(clipSpeed(c)!==1?clipSpeed(c).toFixed(2)+"×":"1×"))+" · "+(c.transition||"cut").toUpperCase()+(c.caption?" · ТИТР":"")+((c.layers||[]).length?" · СЛОИ "+c.layers.length:"");
      const actions=document.createElement("div");actions.className="eve-clip-actions";
      [["↑","up"],["↓","down"],["×","remove"]].forEach(([label,act])=>{const b=document.createElement("button");b.className="eve-mini";b.textContent=label;b.disabled=(act==="up"&&i===0)||(act==="down"&&i===clips.length-1);b.onclick=e=>{e.stopPropagation();if(act==="remove"){clips.splice(i,1);selected=Math.min(selected,clips.length-1)}else{const to=act==="up"?i-1:i+1;[clips[i],clips[to]]=[clips[to],clips[i]];selected=to}renderTrack();renderInspector();fitCanvas()};actions.append(b)});
      info.append(name,meta,actions);card.append(thumb,info);
      let holdTimer=null,dragging=false,dragTarget=-1,startX=0,startY=0;
      card.addEventListener("pointerdown",e=>{
        if(e.target.closest("button"))return;
        startX=e.clientX;startY=e.clientY;dragging=false;dragTarget=-1;
        holdTimer=setTimeout(()=>{dragging=true;card.classList.add("dragging");card.setPointerCapture?.(e.pointerId);status("Перемещай сцену и отпусти в нужной позиции.");},260);
      });
      card.addEventListener("pointermove",e=>{
        if(!holdTimer&&!dragging)return;
        if(!dragging&&Math.hypot(e.clientX-startX,e.clientY-startY)>12){clearTimeout(holdTimer);holdTimer=null;return}
        if(!dragging)return;
        e.preventDefault();
        const target=document.elementFromPoint(e.clientX,e.clientY)?.closest(".eve-clip");
        track.querySelectorAll(".eve-clip").forEach(x=>x.classList.remove("drop-before","drop-after"));
        if(target&&target!==card){dragTarget=Array.from(track.children).indexOf(target);const r=target.getBoundingClientRect();target.classList.add(e.clientX<r.left+r.width/2?"drop-before":"drop-after")}
      });
      const finishDrag=()=>{
        if(holdTimer){clearTimeout(holdTimer);holdTimer=null}
        if(dragging){
          const from=i,to=dragTarget;card.classList.remove("dragging");
          track.querySelectorAll(".eve-clip").forEach(x=>x.classList.remove("drop-before","drop-after"));
          if(to>=0&&to!==from){const [moved]=clips.splice(from,1);clips.splice(Math.min(to,clips.length),0,moved);selected=Math.min(to,clips.length-1);renderTrack();renderInspector();fitCanvas();updateSeek(0)}
          dragging=false;dragTarget=-1;
        }
      };
      card.addEventListener("pointerup",finishDrag);card.addEventListener("pointercancel",finishDrag);
      card.onclick=()=>{if(dragging)return;selected=i;renderTrack();renderInspector();drawClip(c,c.start)};track.append(card);
    });
  }
  function renderInspector(){
    const box=$("eveInspector"),c=active();box.replaceChildren();
    if(!c){const p=document.createElement("div");p.className="eve-help";p.textContent="Выбери фрагмент на монтажной дорожке.";box.append(p);return}
    const field=(label,id,value,step,min,max)=>{const wrap=document.createElement("div");wrap.className="eve-field";const l=document.createElement("label");l.textContent=label;const input=document.createElement("input");input.type="number";input.id=id;input.step=step;input.min=min;input.max=max;input.value=Number(value).toFixed(2);input.addEventListener("change",()=>{let n=Number(input.value);if(!Number.isFinite(n))n=0;if(id==="eveStart")c.start=Math.max(0,Math.min(n,c.end-.1));else if(id==="eveEnd")c.end=Math.max(c.start+.1,Math.min(n,c.kind==="video"?c.element.duration:60));else c.stillDuration=Math.max(.5,Math.min(60,n));if(c.kind==="image")c.end=c.start+c.stillDuration;renderTrack();renderInspector();$("eveClock").textContent="00:00 / "+fmt(duration());drawClip(c,c.start)});wrap.append(l,input);return wrap};
    const title=document.createElement("div");title.className="eve-help";title.textContent=c.name;box.append(title);
    if(c.kind==="video"){box.append(field("НАЧАЛО, СЕК.","eveStart",c.start,.1,0,c.end-.1),field("КОНЕЦ, СЕК.","eveEnd",c.end,.1,c.start+.1,c.element.duration))}
    else box.append(field("ДЛИТЕЛЬНОСТЬ ФОТО, СЕК.","eveStill",c.stillDuration,.5,.5,60));
    const motionPanel=document.createElement("div");motionPanel.className="eve-motion";const mt=document.createElement("div");mt.className="eve-motion-title";mt.textContent="MOTION ENGINE · KEYFRAMES";motionPanel.append(mt);const ms=document.createElement("div");ms.className="eve-motion-sub";ms.textContent="Масштаб, позиция, поворот и прозрачность с плавной интерполяцией между ключами.";motionPanel.append(ms);
    const tw=document.createElement("div");tw.className="eve-field";const tl=document.createElement("label");tl.textContent="ВРЕМЯ КЛЮЧА, СЕК.";const ti=document.createElement("input");ti.type="number";ti.min="0";ti.max=String(clipDuration(c));ti.step=".05";ti.value="0";tw.append(tl,ti);motionPanel.append(tw);
    const grid=document.createElement("div");grid.className="eve-motion-grid";const mi={};const mv=motionAt(c,0);[["scale","МАСШТАБ",.05,.1,4],["x","СМЕЩЕНИЕ X, %",1,-100,100],["y","СМЕЩЕНИЕ Y, %",1,-100,100],["rotation","ПОВОРОТ, °",1,-180,180],["opacity","НЕПРОЗРАЧНОСТЬ",.05,0,1]].forEach(([k,l,st,min,max])=>{const w=document.createElement("div");w.className="eve-field";const lab=document.createElement("label");lab.textContent=l;const inp=document.createElement("input");inp.type="number";inp.step=st;inp.min=min;inp.max=max;inp.value=mv[k];mi[k]=inp;w.append(lab,inp);grid.append(w)});motionPanel.append(grid);
    const acts=document.createElement("div");acts.className="eve-key-actions";const add=document.createElement("button");add.className="eve-btn primary";add.textContent="ДОБАВИТЬ КЛЮЧ";const del=document.createElement("button");del.className="eve-btn";del.textContent="УДАЛИТЬ БЛИЖАЙШИЙ";acts.append(add,del);motionPanel.append(acts);const list=document.createElement("div");list.className="eve-key-list";motionPanel.append(list);
    const vals=()=>Object.fromEntries(Object.entries(mi).map(([k,v])=>[k,Math.max(Number(v.min),Math.min(Number(v.max),Number(v.value)||0))]));const nearest=()=>{const t=Number(ti.value)||0;return (c.keyframes||[]).reduce((a,k)=>!a||Math.abs(k.time-t)<Math.abs(a.time-t)?k:a,null)};
    const refresh=()=>{list.replaceChildren();(c.keyframes||[]).slice().sort((a,b)=>a.time-b.time).forEach(k=>{const b=document.createElement("button");b.className="eve-key-chip";b.textContent=k.time.toFixed(2)+"с";b.onclick=()=>{ti.value=k.time;Object.keys(mi).forEach(x=>mi[x].value=k[x]??motionDefaults()[x]);drawClip(c,c.kind==="video"?c.start+clipSourceOffset(c,k.time):c.start,k.time)};list.append(b)})};
    add.onclick=()=>{const t=Math.max(0,Math.min(clipDuration(c),Number(ti.value)||0)),v=vals();c.keyframes=c.keyframes||[];const old=c.keyframes.find(k=>Math.abs(k.time-t)<.025);if(old)Object.assign(old,v,{time:t});else c.keyframes.push({time:t,...v});c.keyframes.sort((a,b)=>a.time-b.time);refresh();renderTrack();drawClip(c,c.kind==="video"?c.start+clipSourceOffset(c,t):c.start,t);status("Ключевая точка добавлена: "+t.toFixed(2)+" сек.")};
    del.onclick=()=>{const k=nearest();if(k){c.keyframes=c.keyframes.filter(x=>x!==k);if(!c.keyframes.length)c.keyframes=[{time:0,...motionDefaults()}];refresh();renderTrack();drawClip(c,c.kind==="video"?c.start+clipSourceOffset(c,Number(ti.value)||0):c.start,Number(ti.value)||0)}};
    Object.values(mi).forEach(inp=>inp.onchange=()=>{const t=Math.max(0,Math.min(clipDuration(c),Number(ti.value)||0)),k=nearest();if(k&&Math.abs(k.time-t)<.08)Object.assign(k,vals());else c.keyframes.push({time:t,...vals()});c.keyframes.sort((a,b)=>a.time-b.time);refresh();drawClip(c,c.kind==="video"?c.start+clipSourceOffset(c,t):c.start,t);renderTrack()});
    ti.onchange=()=>{const v=motionAt(c,Number(ti.value)||0);Object.keys(mi).forEach(k=>mi[k].value=v[k]);drawClip(c,c.kind==="video"?c.start+clipSourceOffset(c,Number(ti.value)||0):c.start,Number(ti.value)||0)};refresh();box.append(motionPanel);
    const speedWrap=document.createElement("div");speedWrap.className="eve-field";const speedLabel=document.createElement("label");speedLabel.textContent="СКОРОСТЬ: НАЧАЛО → КОНЕЦ";const speedRow=document.createElement("div");speedRow.style.cssText="display:grid;grid-template-columns:1fr 1fr;gap:8px";const speedA=document.createElement("input"),speedB=document.createElement("input");[speedA,speedB].forEach(input=>{input.type="number";input.min=".25";input.max="3";input.step=".05";input.style.cssText="width:100%;background:#191919;color:#fff;border:1px solid #ffffff20;border-radius:10px;padding:10px"});speedA.value=Number(c.speedFrom||1).toFixed(2);speedB.value=Number(c.speedTo||1).toFixed(2);const updateSpeed=()=>{c.speedFrom=Math.max(.25,Math.min(3,Number(speedA.value)||1));c.speedTo=Math.max(.25,Math.min(3,Number(speedB.value)||1));renderTrack();status(c.speedFrom===c.speedTo?"Скорость фрагмента: "+c.speedFrom.toFixed(2)+"×":"Velocity ramp: "+c.speedFrom.toFixed(2)+"× → "+c.speedTo.toFixed(2)+"×");};speedA.onchange=updateSpeed;speedB.onchange=updateSpeed;speedRow.append(speedA,speedB);speedWrap.append(speedLabel,speedRow);speedWrap.style.display=c.kind==="video"?"grid":"none";box.append(speedWrap);const captionWrap=document.createElement("div");captionWrap.className="eve-field";const captionLabel=document.createElement("label");captionLabel.textContent="ТЕКСТ НА ЭКРАНЕ";const captionInput=document.createElement("textarea");captionInput.value=c.caption||"";captionInput.placeholder="Добавить титр или короткую подпись";captionInput.rows=2;captionInput.style.cssText="width:100%;resize:vertical;background:#191919;color:#fff;border:1px solid #ffffff20;border-radius:10px;padding:10px;font:12px/1.4 Inter,Arial,sans-serif";captionInput.oninput=()=>{c.caption=captionInput.value;renderTrack();drawClip(c,c.kind==="video"?c.element.currentTime:c.start)};captionWrap.append(captionLabel,captionInput);box.append(captionWrap);
    const positionWrap=document.createElement("div");positionWrap.className="eve-field";const positionLabel=document.createElement("label");positionLabel.textContent="РАСПОЛОЖЕНИЕ ТИТРА";const positionSelect=document.createElement("select");positionSelect.innerHTML='<option value="top">Сверху</option><option value="center">По центру</option><option value="bottom">Снизу</option>';positionSelect.value=c.captionPosition||"bottom";positionSelect.onchange=()=>{c.captionPosition=positionSelect.value;drawClip(c,c.kind==="video"?c.element.currentTime:c.start)};positionWrap.append(positionLabel,positionSelect);box.append(positionWrap);
    const effectWrap=document.createElement("div");effectWrap.className="eve-field";const effectLabel=document.createElement("label");effectLabel.textContent="ЭФФЕКТ ФРАГМЕНТА";const effectSelect=document.createElement("select");effectSelect.innerHTML='<option value="none">Без эффекта</option><option value="zoom">Динамическое приближение</option><option value="shake">Тряска камеры</option><option value="flash">Белая вспышка</option><option value="glitch">Glitch / цифровой сбой</option><option value="cinematic">Киношная обработка</option><option value="velocity">Velocity / энергичный акцент</option><option value="blur">Мягкий световой шлейф</option><option value="mono">Чёрно-белый контраст</option><option value="warm">Тёплая цветокоррекция</option><option value="cold">Холодная цветокоррекция</option><option value="contrast">Высокий контраст</option><option value="soft">Мягкая цветокоррекция</option><option value="vhs">VHS / аналоговый шум</option><option value="glow">Glow / свечение</option><option value="rgb">RGB Split / цветовое разделение</option><option value="motionblur">Motion Blur / шлейф движения</option>';effectSelect.value=c.effect||"none";effectSelect.onchange=()=>{c.effect=effectSelect.value;drawClip(c,c.kind==="video"?c.element.currentTime:c.start)};effectWrap.append(effectLabel,effectSelect);box.append(effectWrap);
    const intensityWrap=document.createElement("div");intensityWrap.className="eve-field";const intensityLabel=document.createElement("label");intensityLabel.textContent="ИНТЕНСИВНОСТЬ ЭФФЕКТА";const intensity=document.createElement("input");intensity.type="range";intensity.min="0";intensity.max="100";intensity.value=Math.round((c.effectIntensity??.65)*100);intensity.oninput=()=>{c.effectIntensity=Number(intensity.value)/100;drawClip(c,c.kind==="video"?c.element.currentTime:c.start)};intensityWrap.append(intensityLabel,intensity);box.append(intensityWrap);
    const colorPanel=document.createElement("div");colorPanel.className="eve-lab";const colorHead=document.createElement("div");colorHead.className="eve-lab-head";colorHead.textContent="COLOR LAB · ЦВЕТОКОРРЕКЦИЯ";colorPanel.append(colorHead);const colorDefaults={brightness:100,contrast:100,saturation:100,temperature:0,tint:0};c.color={...colorDefaults,...(c.color||{})};
    [["brightness","ЯРКОСТЬ",0,200,100],["contrast","КОНТРАСТ",0,200,100],["saturation","НАСЫЩЕННОСТЬ",0,200,100],["temperature","ТЕМПЕРАТУРА",-100,100,0],["tint","ОТТЕНОК",-100,100,0]].forEach(([key,label,min,max,def])=>{const row=document.createElement("div");const lab=document.createElement("label");lab.textContent=label;const line=document.createElement("div");line.className="eve-range-row";const input=document.createElement("input");input.type="range";input.min=min;input.max=max;input.value=c.color[key]??def;const output=document.createElement("output");output.textContent=input.value;input.oninput=()=>{c.color[key]=Number(input.value);output.textContent=input.value;drawClip(c,c.kind==="video"?c.element.currentTime:c.start)};line.append(input,output);row.append(lab,line);colorPanel.append(row)});
    const resetColor=document.createElement("button");resetColor.type="button";resetColor.className="eve-btn";resetColor.textContent="СБРОСИТЬ ЦВЕТОКОРРЕКЦИЮ";resetColor.onclick=()=>{c.color={...colorDefaults};renderInspector();drawClip(c,c.start)};colorPanel.append(resetColor);box.append(colorPanel);
    const layerPanel=document.createElement("div");layerPanel.className="eve-lab";const layerHead=document.createElement("div");layerHead.className="eve-lab-head";layerHead.textContent="LAYER ENGINE · СЛОИ";layerPanel.append(layerHead);const layerHelp=document.createElement("div");layerHelp.className="eve-motion-sub";layerHelp.textContent="Отдельные текстовые и графические элементы поверх выбранного фрагмента.";layerPanel.append(layerHelp);
    const layerActions=document.createElement("div");layerActions.className="eve-key-actions";const addText=document.createElement("button");addText.type="button";addText.className="eve-btn primary";addText.textContent="+ ТЕКСТ";const addImage=document.createElement("button");addImage.type="button";addImage.className="eve-btn";addImage.textContent="+ ИЗОБРАЖЕНИЕ";layerActions.append(addText,addImage);layerPanel.append(layerActions);const layerList=document.createElement("div");layerList.className="eve-layer-list";layerPanel.append(layerList);
    const drawLayerList=()=>{layerList.replaceChildren();(c.layers||[]).forEach((layer,index)=>{const row=document.createElement("div");row.className="eve-layer-item";const name=document.createElement("span");name.textContent=(layer.type==="text"?"ТЕКСТ · ":"ИЗОБРАЖЕНИЕ · ")+(layer.name||layer.text||"Слой "+(index+1));const del=document.createElement("button");del.type="button";del.textContent="УДАЛИТЬ";del.onclick=()=>{c.layers.splice(index,1);drawLayerList();renderTrack();drawClip(c,c.start)};row.append(name,del);layerList.append(row)})};
    const layerFields=(layer)=>{const fields=document.createElement("div");fields.className="eve-motion-grid";const addField=(label,key,min,max,step)=>{const w=document.createElement("div");w.className="eve-field";const l=document.createElement("label");l.textContent=label;const input=document.createElement("input");input.type="number";input.min=min;input.max=max;input.step=step;input.value=layer[key];input.onchange=()=>{layer[key]=Number(input.value);drawClip(c,c.start)};w.append(l,input);fields.append(w)};addField("НАЧАЛО, СЕК.","start",0,clipDuration(c),.1);addField("КОНЕЦ, СЕК.","end",.1,clipDuration(c),.1);addField("X, %","x",-100,100,1);addField("Y, %","y",-100,100,1);addField("МАСШТАБ","scale",.1,4,.05);addField("ПРОЗРАЧНОСТЬ","opacity",0,1,.05);return fields};
    addText.onclick=()=>{const layer={type:"text",name:"Новый титр",text:"ТВОЙ ТЕКСТ",start:0,end:clipDuration(c),x:0,y:0,scale:1,opacity:1,rotation:0,color:"#fff",fontSize:56};c.layers=c.layers||[];c.layers.push(layer);drawLayerList();const edit=document.createElement("input");edit.value=layer.text;edit.placeholder="Текст слоя";edit.oninput=()=>{layer.text=edit.value;drawClip(c,c.start)};layerPanel.insertBefore(edit,layerList);layerPanel.insertBefore(layerFields(layer),layerList);renderTrack();drawClip(c,c.start)};
    addImage.onclick=()=>{const available=overlayAssets.filter(a=>a.url);if(!available.length){status("В мастерской нет загруженных изображений для слоя.");return}const select=document.createElement("select");available.forEach((a,i)=>{const op=document.createElement("option");op.value=i;op.textContent=a.name;select.append(op)});const confirm=document.createElement("button");confirm.type="button";confirm.className="eve-btn";confirm.textContent="ДОБАВИТЬ";confirm.onclick=()=>{const a=available[Number(select.value)],im=new Image();im.onload=()=>{const layer={type:"image",name:a.name,url:a.url,element:im,start:0,end:clipDuration(c),x:0,y:0,scale:1,opacity:1,rotation:0};c.layers=c.layers||[];c.layers.push(layer);drawLayerList();layerPanel.insertBefore(layerFields(layer),layerList);renderTrack();drawClip(c,c.start)};im.src=a.url};layerPanel.insertBefore(select,layerList);layerPanel.insertBefore(confirm,layerList)};
    drawLayerList();box.append(layerPanel);
    const wrap=document.createElement("div");wrap.className="eve-field";const label=document.createElement("label");label.textContent="ПЕРЕХОД ФРАГМЕНТА";const select=document.createElement("select");select.innerHTML='<option value="cut">Резкая склейка</option><option value="fade">Плавное смешивание</option><option value="flash">Вспышка</option><option value="zoom">Приближение</option><option value="glitch">Glitch-переход</option><option value="wipe">Сдвиг кадра</option>';select.value=c.transition;select.onchange=()=>{c.transition=select.value;renderTrack()};wrap.append(label,select);box.append(wrap);
  }
  function drawClip(c,time,localOverride){
    const local=Number.isFinite(localOverride)?localOverride:(c.kind==="video"?Math.max(0,time-c.start):0);
    if(c.kind==="video"){try{if(Math.abs(c.element.currentTime-time)>.12)c.element.currentTime=time;drawFrame(c,1,local)}catch(e){drawPlaceholder()}}else drawFrame(c,1,local);
  }
  async function wait(ms){return new Promise(r=>setTimeout(r,ms))}
  async function playPreview(){
    if(playing||rendering)return;playing=true;const token=++previewToken;$("evePlay").disabled=true;
    const aud=audioChoice!==""?audioFiles[Number(audioChoice)]:null;
    let sound=null;
    if(aud){sound=new Audio(aud.url);sound.volume=audioGain;sound.loop=true;sound.addEventListener("loadedmetadata",()=>{try{sound.currentTime=Math.min(audioOffset,Math.max(0,sound.duration-.1))}catch(_){}} ,{once:true});sound.play().catch(()=>{});}
    let elapsed=0;
    try{
      for(let i=0;i<clips.length&&token===previewToken;i++){
        const c=clips[i],len=clipDuration(c);if(len<=0)continue;
        if(c.kind==="video"){c.element.playbackRate=Number(c.speedFrom)||1;c.element.pause();c.element.currentTime=c.start;await new Promise(r=>{const done=()=>{c.element.removeEventListener("seeked",done);r()};c.element.addEventListener("seeked",done,{once:true});setTimeout(r,500) });await c.element.play().catch(()=>{});}
        const started=performance.now();
        while(token===previewToken&&(performance.now()-started)/1000<len){
          const t=(performance.now()-started)/1000;
          if(c.kind==="video"){const p=Math.min(1,t/len);c.element.playbackRate=(Number(c.speedFrom)||1)+((Number(c.speedTo)||1)-(Number(c.speedFrom)||1))*p;}
          const next=clips[i+1]||null,blend=.45;
          if(c.transition!=="cut"&&next&&t>len-blend){
            prepareNextFrame(next);
            const progress=Math.min(1,Math.max(0,(t-(len-blend))/blend));
            drawTransitionFrame(c,next,progress,t);
          }else drawFrame(c,1,t);
          drawBeatAccent(elapsed+t);
          $("eveClock").textContent=fmt(elapsed+t)+" / "+fmt(duration());
          if(!seekDragging)updateSeek(elapsed+t);
          await new Promise(requestAnimationFrame);
        }
        if(c.kind==="video")c.element.pause();elapsed+=len;
      }
    }catch(e){status("Ошибка предпросмотра: "+(e.message||e))}
    if(sound){sound.pause();sound.currentTime=0}
    playing=false;$("evePlay").disabled=false;$("eveClock").textContent=fmt(duration())+" / "+fmt(duration());
  }
  function stopPreview(){previewToken++;clips.forEach(c=>{if(c.kind==="video")c.element.pause()});playing=false;$("evePlay").disabled=false;$("eveClock").textContent="00:00 / "+fmt(duration());if(clips[0]){selected=0;drawClip(clips[0],clips[0].start)}updateSeek(0)}
  async function exportVideo(){
    if(rendering||playing)return;
    if(!window.MediaRecorder||!canvas.captureStream){status("Этот браузер не поддерживает видеозапись. Открой ENNIE в актуальном Chrome.");return}
    const mime=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(t=>MediaRecorder.isTypeSupported(t));
    if(!mime){status("В браузере не найден поддерживаемый формат видеозаписи.");return}
    rendering=true;stopRequested=false;$("eveExport").disabled=true;$("evePlay").disabled=true;
    $("eveProgress").style.display="block";$("eveProgressBar").style.width="0%";
    const stream=canvas.captureStream(30),chunks=[];let recorder;
    let audioCtx=null,audioEl=null;
    try{
      const audioTrack=audioChoice!==""?audioFiles[Number(audioChoice)]:null;
      // Use source-video audio only when no dedicated soundtrack is selected.
      if(!audioTrack){
        clips.forEach(c=>{if(c.kind==="video"){c.element.muted=false;const capture=c.element.captureStream||c.element.mozCaptureStream;if(capture){try{capture.call(c.element).getAudioTracks().forEach(t=>stream.addTrack(t))}catch(_){}}}});
      }
      if(audioTrack&&window.AudioContext){
        audioCtx=new AudioContext();const dest=audioCtx.createMediaStreamDestination();
        audioEl=new Audio(audioTrack.url);audioEl.loop=true;audioEl.volume=1;audioEl.addEventListener("loadedmetadata",()=>{try{audioEl.currentTime=Math.min(audioOffset,Math.max(0,audioEl.duration-.1))}catch(_){ }},{once:true});
        const source=audioCtx.createMediaElementSource(audioEl),gain=audioCtx.createGain();gain.gain.value=audioGain;source.connect(gain);gain.connect(dest);
        dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
        await audioCtx.resume();
      }
      const targetBitrate=Math.max(3500000,Math.min(18000000,Math.round(canvas.width*canvas.height*30*.12)));
      recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:targetBitrate});
      recorder.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
      const stopped=new Promise((resolve,reject)=>{recorder.onstop=resolve;recorder.onerror=e=>reject(e.error||new Error("Ошибка записи"))});
      recorder.start(1000);
      if(audioEl)audioEl.play().catch(()=>{});
      const total=duration();let elapsed=0;
      for(let i=0;i<clips.length&&!stopRequested;i++){
        const c=clips[i],len=clipDuration(c);if(len<=0)continue;
        if(c.kind==="video"){
          c.element.playbackRate=Number(c.speedFrom)||1;c.element.pause();c.element.currentTime=c.start;
          await new Promise(resolve=>{let settled=false;const done=()=>{if(settled)return;settled=true;c.element.removeEventListener("seeked",done);resolve()};c.element.addEventListener("seeked",done,{once:true});setTimeout(done,800)});
          await c.element.play();
        }
        const started=performance.now();
        while(!stopRequested&&(performance.now()-started)/1000<len){
          const t=(performance.now()-started)/1000;
          if(c.kind==="video"){const p=Math.min(1,t/len);c.element.playbackRate=(Number(c.speedFrom)||1)+((Number(c.speedTo)||1)-(Number(c.speedFrom)||1))*p;}
          const next=clips[i+1]||null,blend=.45;
          if(c.transition!=="cut"&&next&&t>len-blend){
            prepareNextFrame(next);
            const progress=Math.min(1,Math.max(0,(t-(len-blend))/blend));
            drawTransitionFrame(c,next,progress,t);
          }else drawFrame(c,1,t);
          drawBeatAccent(elapsed+t);
          $("eveProgressBar").style.width=Math.min(100,((elapsed+t)/total)*100)+"%";
          status("Собираю фрагмент "+(i+1)+" из "+clips.length+"… "+Math.round(((elapsed+t)/total)*100)+"%");
          await wait(33);
        }
        if(c.kind==="video")c.element.pause();elapsed+=len;
      }
      if(recorder.state!=="inactive")recorder.stop();
      await stopped;
      if(stopRequested)throw new Error("Экспорт остановлен.");
      const blob=new Blob(chunks,{type:mime.split(";")[0]});
      if(!blob.size)throw new Error("Браузер не создал видеофайл.");
      if(lastBlobUrl)URL.revokeObjectURL(lastBlobUrl);
      lastBlobUrl=URL.createObjectURL(blob);
      const ext=mime.includes("mp4")?"mp4":"webm";
      const a=document.createElement("a");a.href=lastBlobUrl;a.download="ennie-video-"+Date.now()+"."+ext;document.body.append(a);a.click();a.remove();
      status("Готово. Видео сохранено в формате "+ext.toUpperCase()+" · "+(blob.size/1024/1024).toFixed(1)+" МБ. Формат зависит от поддержки браузера.");
      $("eveProgressBar").style.width="100%";
    }catch(e){
      try{if(recorder&&recorder.state!=="inactive")recorder.stop()}catch(_){}
      status(e.message||"Не удалось экспортировать видео. Попробуй сократить ролик.");
    }finally{
      if(audioEl){audioEl.pause();audioEl.src=""}
      clips.forEach(c=>{if(c.kind==="video"){c.element.muted=true;c.element.pause()}});
      if(audioCtx)await audioCtx.close().catch(()=>{});
      stream.getTracks().forEach(t=>t.stop());
      rendering=false;$("eveExport").disabled=false;$("evePlay").disabled=false;
    }
  }
  const originalClick=()=>{
    const btn=$("evsCreate");
    if(!btn||!window.ennieVideoStudio)return;
    btn.addEventListener("click",e=>{
      e.preventDefault();e.stopPropagation();
      if(!buildTimeline())return;
      root.classList.add("open");document.body.style.overflow="hidden";
      prepare();
    },true);
  };
  // The studio now creates the AI director draft before opening the editor.
  $("eveBack").onclick=()=>{stopPreview();if(rendering){stopRequested=true;status("Останавливаю экспорт…");return}root.classList.remove("open");document.body.style.overflow="hidden"};
  async function synchronizeToBeat(){
    if(rendering||playing)return;
    if(!audioFiles.length){status("Добавь аудиофайл в мастерскую — анализ ритма выполняется локально, без AI-запросов.");return}
    let index=audioChoice!==""?Number(audioChoice):0;
    if(!audioFiles[index])index=0;
    const track=audioFiles[index];
    if(!track.file?.arrayBuffer){status("Для локального анализа ритма нужен аудиофайл, загруженный с устройства.");return}
    const button=$("eveBeatSync"),info=$("eveBeatInfo"),AudioCtx=window.AudioContext||window.webkitAudioContext;
    if(!AudioCtx){status("Этот браузер не поддерживает локальный анализ аудио.");return}
    button.disabled=true;
    if(info)info.textContent="Энни анализирует ритм локально. AI-запросы не расходуются…";
    status("Анализирую музыкальный ритм на устройстве…");
    let audioCtx=null;
    try{
      const bytes=await track.file.arrayBuffer();
      audioCtx=new AudioCtx();
      const decoded=await audioCtx.decodeAudioData(bytes.slice(0));
      const hop=1024,envRate=decoded.sampleRate/hop,frames=Math.floor(decoded.length/hop);
      if(frames<envRate*8)throw new Error("Трек слишком короткий для надёжного определения темпа.");
      const channels=Array.from({length:decoded.numberOfChannels},(_,i)=>decoded.getChannelData(i));
      const energy=new Float32Array(frames);
      for(let frame=0;frame<frames;frame++){
        const from=frame*hop,to=Math.min(decoded.length,from+hop);
        let sum=0,count=0;
        for(const channel of channels){
          for(let i=from;i<to;i+=4){const v=channel[i]||0;sum+=v*v;count++}
        }
        energy[frame]=Math.sqrt(sum/Math.max(1,count));
      }
      const onset=new Float32Array(frames);
      for(let i=1;i<frames;i++)onset[i]=Math.max(0,energy[i]-energy[i-1]);
      let bestLag=0,bestScore=-1;
      for(let bpm=65;bpm<=180;bpm++){
        const lag=Math.round(envRate*60/bpm);
        let dot=0,a=0,b=0;
        for(let i=lag;i<frames;i++){
          const x=onset[i],y=onset[i-lag];
          dot+=x*y;a+=x*x;b+=y*y;
        }
        const score=dot/Math.sqrt(Math.max(1e-12,a*b));
        if(score>bestScore){bestScore=score;bestLag=lag}
      }
      if(!bestLag||bestScore<.035)throw new Error("Не удалось уверенно определить ритм. Попробуй другой музыкальный файл.");
      beatInterval=bestLag/envRate;
      const bpm=Math.round(60/beatInterval);
      beatPhase=0;
      const totalBefore=duration();
      clips.forEach(c=>{
        const current=clipDuration(c);
        const beats=Math.max(1,Math.min(16,Math.round(current/beatInterval)));
        const target=beats*beatInterval;
        if(c.kind==="image"){
          c.stillDuration=target;c.end=target;
        }else{
          const speed=clipSpeed(c),full=Math.max(.2,c.element.duration||c.end);
          c.end=Math.min(full,c.start+target*speed);
        }
      });
      beatTimes=Array.from({length:Math.ceil(Math.max(totalBefore,duration())/beatInterval)+1},(_,i)=>i*beatInterval);
      audioChoice=String(index);$("eveAudio").value=audioChoice;
      selected=0;renderTrack();renderInspector();fitCanvas();drawClip(clips[0],clips[0].start);updateSeek(0);
      const message="Определён темп примерно "+bpm+" BPM. Длительности сцен подогнаны к музыкальным долям.";
      if(info)info.textContent=message+" Анализ выполнен на устройстве — 0 AI-запросов.";
      status(message+" AI-запросов: 0.");
    }catch(error){
      console.error("ENNIE BEAT ANALYSIS:",error);
      if(info)info.textContent=error?.message||"Не удалось определить музыкальный ритм.";
      status(error?.message||"Не удалось определить музыкальный ритм.");
    }finally{
      if(audioCtx)await audioCtx.close().catch(()=>{});
      button.disabled=false;
    }
  }
  async function autoEdit(){
    if(!clips.length)return;
    const draft=window.ennieVideoStudio?.getDraft?.()||{};
    const plan=draft.aiDirectorPlan;
    const scenePlan=Array.isArray(plan?.scenes)?plan.scenes:[];
    const fileKey=value=>String(value||"").replace(/\\/g,"/").split("/").pop().trim().toLowerCase();
    const finite=(value,fallback)=>Number.isFinite(Number(value))?Number(value):fallback;
    if(scenePlan.length){
      const sourceByName=new Map(clips.map(c=>[fileKey(c.name),c]));
      const planned=scenePlan.map((scene,index)=>({scene,index,key:fileKey(scene.file||scene.fileName||scene.name||scene.source)}))
        .filter(x=>x.key&&sourceByName.has(x.key))
        .sort((a,b)=>finite(a.scene.order,a.index+1)-finite(b.scene.order,b.index+1));
      if(planned.length){
        const nextClips=[];
        for(const item of planned){
          const base=sourceByName.get(item.key),asset=base.source||{name:base.name,type:base.kind==="video"?"video/mp4":"image/*",url:base.url,file:base.file};
          const media=getAssetElement(asset);
          await media.ready;
          const scene=item.scene,c={...base,element:media.element,ready:media.ready,layers:[],keyframes:[{time:0,...motionDefaults()}]};
          if(c.kind==="video"){
            const full=Math.max(.2,media.element.duration||base.end||1);
            const startRatio=Math.max(0,Math.min(.95,finite(scene.trimStartRatio,0)));
            const endRatio=Math.max(startRatio+.05,Math.min(1,finite(scene.trimEndRatio,1)));
            const requested=Math.max(.5,Math.min(20,finite(scene.duration,Math.min(full,plan.pace==="fast"?3.5:plan.pace==="slow"?7:5))));
            c.start=full*startRatio;c.end=Math.min(full,c.start+Math.min(full*(endRatio-startRatio),requested));
          }else{
            c.start=0;c.stillDuration=Math.max(1,Math.min(12,finite(scene.duration,plan.pace==="fast"?2.2:plan.pace==="slow"?5:3.2)));c.end=c.stillDuration;
          }
          c.transition=["cut","fade","flash","zoom","glitch","wipe"].includes(scene.transition)?scene.transition:(nextClips.length>0?(plan.pace==="fast"?"flash":"fade"):"cut");
          c.speedFrom=Math.max(.25,Math.min(3,finite(scene.speedFrom,1)));
          c.speedTo=Math.max(.25,Math.min(3,finite(scene.speedTo,c.speedFrom)));
          c.effect=["none","zoom","shake","flash","glitch","cinematic","velocity","blur","mono","warm","cold","contrast","soft","vhs","glow","rgb","motionblur"].includes(scene.effect)?scene.effect:(plan.pace==="fast"?(["glitch","zoom","flash","shake"][nextClips.length%4]):(["cinematic","zoom","rgb"][nextClips.length%3]));
          c.effectIntensity=Math.max(.15,Math.min(1,finite(scene.effectIntensity,.72)));
          c.caption=typeof scene.caption==="string"?scene.caption.slice(0,90):"";
          c.captionPosition=["top","center","bottom"].includes(scene.captionPosition)?scene.captionPosition:"center";
          nextClips.push(c);
        }
        if(nextClips.length){
          clips=nextClips;
          if(audioFiles.length){
            const wanted=String(plan.musicFile||"").trim().toLowerCase();
            let chosen=audioFiles.findIndex(a=>a.name.toLowerCase()===wanted);
            if(chosen<0)chosen=audioFiles.findIndex(a=>a.referenceAudio);if(chosen<0)chosen=0;
            audioChoice=String(chosen);$("eveAudio").value=audioChoice;
            audioGain=Math.max(.1,Math.min(1,finite(plan.musicGain,.85)));audioOffset=Math.max(0,finite(plan.musicStart,0));
          }
          selected=0;renderTrack();renderInspector();fitCanvas();drawClip(clips[0],clips[0].start);updateSeek(0);
          status("Энни собрала "+clips.length+" отдельных сцен из "+new Set(planned.map(x=>x.key)).size+" исходников. "+(plan.concept||"AI-монтаж")+" · "+(plan.musicDirection||""));
          return;
        }
      }
      console.warn("ENNIE EDITOR: AI-план не совпал с именами файлов.",scenePlan.map(x=>x.file||x.fileName||x.name||x.source));\n      if(draft.reference){status("Энни подготовила план, но не смогла сопоставить сцены с исходными файлами. Случайный монтаж не запускаю. Проверь названия файлов и повтори анализ.");return;}
    }
    const brief=String(draft.brief||"").toLowerCase();
    const editMode=/эдит|эффект|референс|под этот трек|под музыку|бертольд|переход/.test(brief);
    const fast=editMode||/динами|фонк|velocity|экшен|быстр|энерг/.test(brief);
    const cinematic=/кино|атмосфер|драм|cinema|slow/.test(brief);
    clips.forEach((c,i)=>{
      if(c.kind==="image"){c.stillDuration=fast?1.8:cinematic?4.8:3.2;c.start=0;c.end=c.stillDuration}
      else{
        const full=Math.max(.2,c.element.duration||c.end);
        const target=fast?Math.min(full,3.2):cinematic?Math.min(full,9):Math.min(full,6.5);
        c.start=full>target?Math.min(Math.max(0,(full-target)*.22),full-target):0;
        c.end=c.start+target;
      }
      c.speedFrom=fast?(i%3===0?.7:i%3===1?1.35:1):1;
      c.speedTo=fast?(i%3===0?1.65:i%3===1?.8:1.15):1;
      c.transition=i===0?"cut":(fast?["flash","zoom","glitch","fade"][i%4]:"fade");
      c.effect=fast?["glitch","zoom","flash","shake","rgb","velocity"][i%6]:(cinematic?"cinematic":"none");
      c.effectIntensity=fast?.72:.55;
    });
    if(audioFiles.length){let preferred=audioFiles.findIndex(a=>a.referenceAudio);if(preferred<0)preferred=0;audioChoice=String(preferred);$("eveAudio").value=audioChoice}
    selected=0;renderTrack();renderInspector();fitCanvas();drawClip(clips[0],clips[0].start);updateSeek(0);
    const needsCharacter=/бертольд|персонаж|геро(?:й|я)/i.test(brief);
    status("Резервный монтаж выполнен: "+clips.length+" сцен · "+fmt(duration())+". "+(needsCharacter?"Внимание: AI не подтвердил кадры с нужным персонажем, поэтому отбор только Бертольда пока не гарантирован. ":"")+(draft.aspectRatio==="1:1"?"Формат 1:1 применён. ":"")+"AI-план не удалось применить полностью.");
  }
  $("eveAutoEdit").onclick=autoEdit;
  $("eveBeatSync").onclick=synchronizeToBeat;
  $("evePlay").onclick=playPreview;$("eveStop").onclick=stopPreview;$("eveExport").onclick=exportVideo;
  $("eveSeek").addEventListener("pointerdown",()=>{seekDragging=true});
  $("eveSeek").addEventListener("pointerup",()=>{seekDragging=false});
  $("eveSeek").addEventListener("input",e=>{const t=Number(e.target.value)/1000*duration();if(playing)stopPreview();seekGlobal(t)});

  $("eveAudio").onchange=e=>{audioChoice=e.target.value};$("eveRatio").onchange=()=>{fitCanvas();if(active())drawClip(active(),active().kind==="video"?active().element.currentTime:active().start)};$("eveQuality").onchange=()=>{fitCanvas();if(active())drawClip(active(),active().kind==="video"?active().element.currentTime:active().start)};
  window.ennieVideoEditor={open:()=>{if(buildTimeline()){root.classList.add("open");prepare()}},close:()=>{stopPreview();root.classList.remove("open")}};
  window.__ennieVideoEditorLoaded = true;
  } catch(error) {
    window.__ennieVideoEditorLastError=(error&&error.name?error.name+": ":"")+(error&&error.message?error.message:String(error));
    console.error("ENNIE EDITOR STARTUP FAILED",error);
  }
})();