/* TEHNOCELL ID auth safety guard.
   Independent of the large account-page script so logout still works if
   an unrelated profile widget throws during startup. */
(function(){
  "use strict";
  const PROJECT_REF="jvagiuiregvlrfooxdao";
  const SUPABASE_URL="https://"+PROJECT_REF+".supabase.co";
  const SUPABASE_KEY="sb_publishable_BIv_yX4jprXgeEpauZyjtA_lr0Weo8X";
  let client=null,busy=false;
  function loadSupabase(){
    if(window.supabase&&window.supabase.createClient)return Promise.resolve();
    return new Promise((resolve,reject)=>{
      let fallbackStarted=false;
      const fallback=setTimeout(()=>{
        if(window.supabase&&window.supabase.createClient)return;
        fallbackStarted=true;
        const script=document.createElement("script");
        script.src="https://unpkg.com/@supabase/supabase-js@2";
        script.async=true;
        document.head.appendChild(script);
      },1800);
      const started=Date.now();
      const timer=setInterval(()=>{
        if(window.supabase&&window.supabase.createClient){clearInterval(timer);clearTimeout(fallback);resolve();}
        else if(Date.now()-started>14000){clearInterval(timer);clearTimeout(fallback);reject(new Error("Не удалось загрузить модуль авторизации."));}
      },100);
    });
  }
  async function getClient(){
    await loadSupabase();
    if(!client)client=window.__tcAccountDb||window.__tcPlatformDb||window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{
      auth:{autoRefreshToken:true,persistSession:true,detectSessionInUrl:false}
    });
    return client;
  }
  function clearLocalAuth(){
    const prefix="sb-"+PROJECT_REF+"-auth-token";
    for(const storage of [window.localStorage,window.sessionStorage]){
      try{
        for(let i=storage.length-1;i>=0;i--){
          const key=storage.key(i);
          if(key&&key.startsWith(prefix))storage.removeItem(key);
        }
      }catch(error){console.warn("[TEHNOCELL ID] Не удалось очистить локальную сессию:",error);}
    }
  }
  async function logout(event){
    event.preventDefault();
    event.stopPropagation();
    if(event.stopImmediatePropagation)event.stopImmediatePropagation();
    if(busy)return;
    busy=true;
    document.querySelectorAll("#logoutButton,#settingsLogout").forEach(button=>{
      button.disabled=true;button.setAttribute("aria-busy","true");button.textContent="Выходим…";
    });
    try{
      const db=await getClient();
      await Promise.race([
        db.auth.signOut({scope:"local"}),
        new Promise(resolve=>setTimeout(resolve,3500))
      ]);
    }catch(error){
      console.warn("[TEHNOCELL ID] Завершение сессии:",error);
    }finally{
      clearLocalAuth();
      window.location.replace("login.html?logged_out=1&v=20261228");
    }
  }
  document.addEventListener("click",event=>{
    const button=event.target&&event.target.closest?event.target.closest("#logoutButton,#settingsLogout"):null;
    if(button)logout(event);
  },true);
  window.__tcAuthGuardReady=true;
})();