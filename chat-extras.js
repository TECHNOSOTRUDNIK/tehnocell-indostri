/* TEHNOCELL chat extras: polls + group chats */
(function(){
"use strict";
const $x=id=>document.getElementById(id);
const esc=value=>typeof escapeHtml==="function"?escapeHtml(String(value??"")):String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let activeGroupId=null,activeGroupName="",groupChannel=null,pollRealtime=null,groupMemberRealtime=null,groupLoading=false;
const pollCache=new Map();
function addStyle(){
 if($x("tcChatExtrasStyle"))return;
 const st=document.createElement("style");st.id="tcChatExtrasStyle";st.textContent=`
 .tc-chat-head-tools{display:flex;align-items:center;gap:6px;margin-left:auto}
 .tc-chat-head-tools button{border:1px solid #363636;background:#171717;color:#ddd;border-radius:9px;padding:7px 9px;font-size:10px}
 .tc-chat-head-tools button.active{background:#eee;color:#090909;border-color:#eee}
 .tc-group-list{display:flex;flex-direction:column;gap:6px;padding:8px}.chat-list-items[hidden],.tc-group-list[hidden]{display:none!important}.tc-group-contact{display:flex;align-items:center;gap:10px;width:100%;padding:11px;border:1px solid #292929;border-radius:12px;background:#111;color:#eee;text-align:left}.tc-group-contact-mark{width:38px;height:38px;display:grid;place-items:center;border-radius:12px;background:#252525;font-weight:800}.tc-group-contact-copy{min-width:0;display:flex;flex-direction:column;gap:4px}.tc-group-contact-copy strong{font-size:12px}.tc-group-contact-copy small{font-size:10px;color:#888;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .tc-extra-modal{position:fixed;inset:0;z-index:110000;display:grid;place-items:center;padding:16px;background:#000c;backdrop-filter:blur(8px)}.tc-extra-modal[hidden]{display:none!important}.tc-extra-panel{width:min(100%,440px);max-height:min(88dvh,760px);overflow:auto;border:1px solid #383838;border-radius:20px;background:linear-gradient(155deg,#1c1c1c,#090909);color:#fff;padding:18px;box-shadow:0 24px 80px #000b}.tc-extra-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}.tc-extra-head strong{font-size:17px}.tc-extra-head button{width:34px;height:34px;border:1px solid #383838;border-radius:50%;background:#222;color:#fff;font-size:21px}.tc-extra-panel label{display:block;margin:12px 0 6px;color:#aaa;font-size:10px}.tc-extra-panel input[type=text],.tc-extra-panel textarea{width:100%;box-sizing:border-box;border:1px solid #383838;border-radius:10px;background:#101010;color:#fff;padding:11px;font:inherit;font-size:12px}.tc-extra-panel textarea{min-height:65px;resize:vertical}.tc-extra-actions{display:flex;gap:8px;margin-top:16px}.tc-extra-actions button{flex:1;min-height:42px;border:1px solid #444;border-radius:10px;background:#242424;color:#fff;font-size:12px}.tc-extra-actions button.primary{background:#f2f2f2;color:#080808;border-color:#f2f2f2;font-weight:700}.tc-poll-option-edit{display:flex;gap:7px;margin:7px 0}.tc-poll-option-edit input{flex:1;min-width:0}.tc-poll-option-edit button{width:34px;border:1px solid #383838;border-radius:9px;background:#181818;color:#aaa}.tc-extra-check{display:flex!important;align-items:center;gap:8px;margin:12px 0!important}.tc-extra-check input{accent-color:#fff}
 .tc-poll-card{min-width:220px;max-width:330px;padding:12px;border:1px solid #3b3b3b;border-radius:13px;background:#111}.tc-poll-kicker{font-size:8px;letter-spacing:1.6px;color:#888;margin-bottom:7px}.tc-poll-question{font-size:13px;font-weight:700;line-height:1.4;margin-bottom:10px}.tc-poll-choice{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;overflow:hidden;margin:6px 0;padding:9px 10px;border:1px solid #333;border-radius:9px;background:#191919;color:#eee;text-align:left;font-size:11px}.tc-poll-choice:before{content:"";position:absolute;inset:0 auto 0 0;width:var(--poll-pct,0%);background:#ffffff12}.tc-poll-choice>*{position:relative}.tc-poll-choice.selected{border-color:#aaa}.tc-poll-choice small{color:#999}.tc-poll-foot{display:flex;justify-content:space-between;gap:8px;margin-top:9px;color:#777;font-size:9px}.tc-poll-vote{width:100%;margin-top:8px;padding:9px;border:1px solid #555;border-radius:9px;background:#eee;color:#090909;font-size:10px;font-weight:700}
 .tc-group-overlay{position:fixed;inset:0;z-index:120000;background:#080808;display:flex;flex-direction:column;color:#fff}.tc-group-overlay[hidden]{display:none!important}.tc-group-head{display:flex;align-items:center;gap:10px;min-height:64px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;border-bottom:1px solid #292929;background:#101010}.tc-group-head button{border:1px solid #363636;border-radius:10px;background:#1a1a1a;color:#fff;padding:8px 11px}.tc-group-head-copy{min-width:0;display:flex;flex-direction:column;gap:4px}.tc-group-head-copy strong{font-size:13px}.tc-group-head-copy small{font-size:9px;color:#888}.tc-group-thread{flex:1;min-height:0;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:9px}.tc-group-message{max-width:82%;align-self:flex-start;padding:9px 11px;border:1px solid #303030;border-radius:13px 13px 13px 3px;background:#171717;overflow-wrap:anywhere;font-size:12px;line-height:1.5}.tc-group-message.mine{align-self:flex-end;background:#292929;border-color:#454545;border-radius:13px 13px 3px 13px}.tc-group-message small{display:block;margin-bottom:4px;color:#aaa;font-size:9px}.tc-group-compose{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #292929;background:#101010}.tc-group-compose input{flex:1;min-width:0;border:1px solid #383838;border-radius:11px;background:#080808;color:#fff;padding:12px;font-size:12px}.tc-group-compose button{width:44px;border:0;border-radius:11px;background:#eee;color:#080808;font-size:18px}.tc-friend-pick{display:flex;align-items:center;gap:9px;padding:9px;border:1px solid #292929;border-radius:10px;margin:6px 0;background:#111}.tc-friend-pick input{accent-color:#fff}.tc-friend-pick span{font-size:11px}
 `;
 document.head.appendChild(st);
}
function addMarkup(){
 const head=document.querySelector("#page-messages .chat-list-head");
 if(head&&!$x("tcChatHeadTools")){
  const tools=document.createElement("div");tools.id="tcChatHeadTools";tools.className="tc-chat-head-tools";
  tools.innerHTML='<button type="button" id="tcDirectTab" class="active">Личные</button><button type="button" id="tcGroupTab">Группы</button><button type="button" id="tcCreateGroup" hidden>＋</button>';
  head.appendChild(tools);
  const contacts=$x("chatContacts");
  if(contacts){const list=document.createElement("div");list.id="tcGroupContacts";list.className="tc-group-list";list.hidden=true;list.innerHTML='<div class="chat-empty">Ваши группы появятся здесь.</div>';contacts.insertAdjacentElement("afterend",list);}
 }
 if(!$x("tcPollModal")){
  const modal=document.createElement("div");modal.className="tc-extra-modal";modal.id="tcPollModal";modal.hidden=true;
  modal.innerHTML='<section class="tc-extra-panel" role="dialog" aria-modal="true" aria-labelledby="tcPollTitle"><header class="tc-extra-head"><strong id="tcPollTitle">Новый опрос</strong><button type="button" data-close-extra="tcPollModal">×</button></header><form id="tcPollForm"><label for="tcPollQuestion">Вопрос</label><input id="tcPollQuestion" type="text" maxlength="240" required placeholder="О чём спросим?"><label>Варианты ответа</label><div id="tcPollOptions"></div><button type="button" id="tcPollAddOption" class="secondary-btn" style="width:100%;margin-top:7px">＋ Добавить вариант</button><label class="tc-extra-check"><input id="tcPollMulti" type="checkbox"> Разрешить несколько ответов</label><div id="tcPollStatus" style="font-size:10px;color:#aaa;margin-top:8px"></div><div class="tc-extra-actions"><button type="button" data-close-extra="tcPollModal">Отмена</button><button class="primary" type="submit" id="tcPollSubmit">Создать опрос</button></div></form></section>';
  document.body.appendChild(modal);
 }
 if(!$x("tcGroupCreateModal")){
  const modal=document.createElement("div");modal.className="tc-extra-modal";modal.id="tcGroupCreateModal";modal.hidden=true;
  modal.innerHTML='<section class="tc-extra-panel" role="dialog" aria-modal="true" aria-labelledby="tcGroupCreateTitle"><header class="tc-extra-head"><strong id="tcGroupCreateTitle">Новая группа</strong><button type="button" data-close-extra="tcGroupCreateModal">×</button></header><form id="tcGroupCreateForm"><label for="tcGroupName">Название группы</label><input id="tcGroupName" type="text" maxlength="64" required placeholder="Например, наша команда"><label for="tcGroupDescription">Описание</label><textarea id="tcGroupDescription" maxlength="240" placeholder="О чём эта группа?"></textarea><label>Добавить друзей</label><div id="tcGroupFriendPicker"><div class="chat-empty">Загружаем друзей…</div></div><div id="tcGroupCreateStatus" style="font-size:10px;color:#aaa;margin-top:8px"></div><div class="tc-extra-actions"><button type="button" data-close-extra="tcGroupCreateModal">Отмена</button><button class="primary" type="submit" id="tcGroupCreateSubmit">Создать группу</button></div></form></section>';
  document.body.appendChild(modal);
 }
 if(!$x("tcGroupChatOverlay")){
  const panel=document.createElement("div");panel.id="tcGroupChatOverlay";panel.className="tc-group-overlay";panel.hidden=true;
  panel.innerHTML='<header class="tc-group-head"><button type="button" id="tcGroupBack">←</button><div class="tc-group-head-copy"><strong id="tcGroupChatName">Группа</strong><small id="tcGroupChatMeta">Групповой чат TEHNOCELL</small></div></header><div id="tcGroupThread" class="tc-group-thread"></div><form id="tcGroupCompose" class="tc-group-compose"><input id="tcGroupInput" maxlength="4000" autocomplete="off" placeholder="Сообщение группе…"><button type="submit" aria-label="Отправить">↑</button></form>';
  document.body.appendChild(panel);
 }
}
function openModal(id){const el=$x(id);if(el){el.hidden=false;document.body.style.overflow="hidden";}}
function closeModal(id){const el=$x(id);if(el){el.hidden=true;if(!$x("tcPollModal")?.hidden||!$x("tcGroupCreateModal")?.hidden)return;document.body.style.overflow="";}}
function addPollOption(value=""){
 const row=document.createElement("div");row.className="tc-poll-option-edit";row.innerHTML='<input type="text" maxlength="100" required placeholder="Вариант ответа"><button type="button" aria-label="Удалить вариант">×</button>';row.querySelector("input").value=value;
 row.querySelector("button").addEventListener("click",()=>{if($x("tcPollOptions").children.length>2)row.remove();});
 $x("tcPollOptions").appendChild(row);
}
async function createPoll(event){
 event.preventDefault();const question=$x("tcPollQuestion").value.trim(),options=[...$x("tcPollOptions").querySelectorAll("input")].map(x=>x.value.trim()).filter(Boolean);
 if(!activeChatId){$x("tcPollStatus").textContent="Сначала откройте личную переписку.";return;}
 if(options.length<2||options.length>6){$x("tcPollStatus").textContent="Добавьте от 2 до 6 вариантов.";return;}
 if(new Set(options.map(x=>x.toLocaleLowerCase("ru"))).size!==options.length){$x("tcPollStatus").textContent="Варианты не должны повторяться.";return;}
 const btn=$x("tcPollSubmit");btn.disabled=true;btn.textContent="Создаём…";$x("tcPollStatus").textContent="Публикуем опрос…";
 let messageId=null;
 try{
  const {data:msg,error:msgError}=await db.from("tc_direct_messages").insert({sender_id:currentUser.id,receiver_id:activeChatId,body:"Опрос",message_type:"poll"}).select("id").single();
  if(msgError||!msg)throw msgError||new Error("Не удалось создать сообщение опроса.");messageId=msg.id;
  const {data:poll,error:pollError}=await db.from("tc_chat_polls").insert({message_id:messageId,creator_id:currentUser.id,question,multi_select:$x("tcPollMulti").checked}).select("id").single();
  if(pollError||!poll)throw pollError||new Error("Не удалось сохранить опрос.");
  const {error:optionsError}=await db.from("tc_chat_poll_options").insert(options.map((option_text,position)=>({poll_id:poll.id,option_text,position})));
  if(optionsError)throw optionsError;
  closeModal("tcPollModal");$x("tcPollForm").reset();$x("tcPollOptions").innerHTML="";addPollOption();addPollOption();
  await loadChatThread();if(typeof loadConversations==="function")await loadConversations();
 }catch(error){
  if(messageId)await db.from("tc_direct_messages").delete().eq("id",messageId).eq("sender_id",currentUser.id);
  $x("tcPollStatus").textContent=error?.message||"Не удалось создать опрос.";
 }finally{btn.disabled=false;btn.textContent="Создать опрос";}
}
async function hydratePolls(force=false){
 if(!activeChatId||!$x("chatThread"))return;
 const messages=(chatMessagesCache||[]).filter(m=>m.message_type==="poll"&&!m.deleted_at);
 if(!messages.length)return;
 const ids=messages.map(m=>m.id);
 const {data:polls,error}=await db.from("tc_chat_polls").select("id,message_id,question,multi_select").in("message_id",ids);
 if(error){console.warn("Poll loading:",error.message);return;}
 const list=polls||[];if(!list.length)return;
 const pollIds=list.map(p=>p.id);
 const [optRes,voteRes]=await Promise.all([
  db.from("tc_chat_poll_options").select("id,poll_id,option_text,position").in("poll_id",pollIds).order("position"),
  db.from("tc_chat_poll_votes").select("id,poll_id,option_id,user_id").in("poll_id",pollIds)
 ]);
 if(optRes.error||voteRes.error){console.warn("Poll options:",optRes.error?.message||voteRes.error?.message);return;}
 const options=optRes.data||[],votes=voteRes.data||[];
 list.forEach(p=>{
  const message=messages.find(m=>m.id===p.message_id),bubble=$x("chatThread").querySelector('[data-message-body="'+p.message_id+'"]');if(!message||!bubble)return;if(!force&&bubble.querySelector("[data-poll-card]"))return;
  const own=votes.filter(v=>v.poll_id===p.id&&v.user_id===currentUser.id),choices=options.filter(o=>o.poll_id===p.id),total=votes.filter(v=>v.poll_id===p.id).length;
  bubble.innerHTML='<div class="tc-poll-card" data-poll-card="'+p.id+'"><div class="tc-poll-kicker">TEHNOCELL · ОПРОС</div><div class="tc-poll-question">'+esc(p.question)+'</div>'+choices.map(o=>{const count=votes.filter(v=>v.option_id===o.id).length,pct=total?Math.round(count/total*100):0,selected=own.some(v=>v.option_id===o.id);return '<button type="button" class="tc-poll-choice '+(selected?"selected":"")+'" data-poll-vote="'+o.id+'" data-poll-id="'+p.id+'" style="--poll-pct:'+pct+'%"><span>'+esc(o.option_text)+'</span><small>'+count+' · '+pct+'%</small></button>';}).join("")+'<div class="tc-poll-foot"><span>'+total+' голосов</span><span>'+(p.multi_select?"Можно выбрать несколько":"Один вариант")+'</span></div></div>';
 });
}
async function votePoll(button){
 const pollId=button.dataset.pollId,optionId=button.dataset.pollVote;
 const {data:poll,error}=await db.from("tc_chat_polls").select("id,multi_select,message_id").eq("id",pollId).maybeSingle();
 if(error||!poll)return;
 const {data:existing,error:voteError}=await db.from("tc_chat_poll_votes").select("id,option_id").eq("poll_id",pollId).eq("user_id",currentUser.id);
 if(voteError){showNotice("Не удалось проверить голос: "+voteError.message);return;}
 const chosen=(existing||[]).find(x=>x.option_id===optionId);
 if(chosen){const {error}=await db.from("tc_chat_poll_votes").delete().eq("id",chosen.id).eq("user_id",currentUser.id);if(error){showNotice("Не удалось отменить голос: "+error.message);return;}}
 else{
  if(!poll.multi_select){const {error}=await db.from("tc_chat_poll_votes").delete().eq("poll_id",pollId).eq("user_id",currentUser.id);if(error){showNotice("Не удалось изменить голос: "+error.message);return;}}
  const {error}=await db.from("tc_chat_poll_votes").insert({poll_id:pollId,option_id:optionId,user_id:currentUser.id});
  if(error&&error.code!=="23505"){showNotice("Не удалось проголосовать: "+error.message);return;}
 }
 await hydratePolls(true);
}
async function loadGroupList(){
 if(groupLoading||!currentUser)return;groupLoading=true;
 try{
  const {data:members,error}=await db.from("tc_group_members").select("group_id,role").eq("user_id",currentUser.id);
  if(error)throw error;
  const ids=(members||[]).map(x=>x.group_id);
  if(!ids.length){$x("tcGroupContacts").innerHTML='<div class="chat-empty">Пока нет групп. Создайте первую и пригласите друзей.</div>';return;}
  const {data:groups,error:groupError}=await db.from("tc_group_chats").select("id,name,description,created_at").in("id",ids).order("created_at",{ascending:false});
  if(groupError)throw groupError;
  $x("tcGroupContacts").innerHTML=(groups||[]).map(g=>'<button type="button" class="tc-group-contact" data-open-group="'+g.id+'"><span class="tc-group-contact-mark">'+esc(g.name.slice(0,1).toUpperCase())+'</span><span class="tc-group-contact-copy"><strong>'+esc(g.name)+'</strong><small>'+esc(g.description||"Групповой чат TEHNOCELL")+'</small></span></button>').join("")||'<div class="chat-empty">Пока нет групп.</div>';
 }catch(error){$x("tcGroupContacts").innerHTML='<div class="chat-empty">Не удалось загрузить группы: '+esc(error.message)+'</div>';}
 finally{groupLoading=false;}
}
async function loadFriendPicker(){
 $x("tcGroupFriendPicker").innerHTML='<div class="chat-empty">Загружаем друзей…</div>';
 const {data:rows,error}=await db.from("tc_friend_requests").select("sender_id,receiver_id").eq("status","accepted").or("sender_id.eq."+currentUser.id+",receiver_id.eq."+currentUser.id);
 if(error){$x("tcGroupFriendPicker").textContent="Не удалось загрузить друзей: "+error.message;return;}
 const ids=[...new Set((rows||[]).map(x=>x.sender_id===currentUser.id?x.receiver_id:x.sender_id))];
 if(!ids.length){$x("tcGroupFriendPicker").innerHTML='<div class="chat-empty">Сначала добавьте друзей в TEHNOCELL ID.</div>';return;}
 const {data:profiles,error:profileError}=await db.from("profiles").select("id,display_name,avatar_path").in("id",ids);
 if(profileError){$x("tcGroupFriendPicker").textContent="Не удалось загрузить профили.";return;}
 $x("tcGroupFriendPicker").innerHTML=(profiles||[]).map(p=>'<label class="tc-friend-pick"><input type="checkbox" value="'+p.id+'"><span>'+esc(p.display_name||"Участник")+'</span></label>').join("");
}
async function createGroup(event){
 event.preventDefault();const name=$x("tcGroupName").value.trim(),description=$x("tcGroupDescription").value.trim(),friendIds=[...$x("tcGroupFriendPicker").querySelectorAll("input:checked")].map(x=>x.value);
 if(!name)return;
 const btn=$x("tcGroupCreateSubmit");btn.disabled=true;btn.textContent="Создаём…";$x("tcGroupCreateStatus").textContent="Создаём группу и добавляем участников…";
 try{
  const {data:group,error}=await db.from("tc_group_chats").insert({name,description,owner_id:currentUser.id}).select("id").single();
  if(error||!group)throw error||new Error("Не удалось создать группу.");
  const rows=[{group_id:group.id,user_id:currentUser.id,role:"owner"},...friendIds.map(user_id=>({group_id:group.id,user_id,role:"member"}))];
  const {error:memberError}=await db.from("tc_group_members").insert(rows);
  if(memberError){await db.from("tc_group_chats").delete().eq("id",group.id);throw memberError;}
  closeModal("tcGroupCreateModal");$x("tcGroupCreateForm").reset();await loadGroupList();await openGroupChat(group.id,name);
 }catch(error){$x("tcGroupCreateStatus").textContent=error?.message||"Не удалось создать группу.";}
 finally{btn.disabled=false;btn.textContent="Создать группу";}
}
async function loadGroupMessages(){
 if(!activeGroupId)return;
 const id=activeGroupId,box=$x("tcGroupThread");box.innerHTML='<div class="chat-empty">Загружаем сообщения…</div>';
 const {data:messages,error}=await db.from("tc_group_messages").select("id,group_id,sender_id,body,created_at,deleted_at").eq("group_id",id).order("created_at",{ascending:true}).limit(300);
 if(error){box.innerHTML='<div class="chat-empty">Не удалось загрузить сообщения: '+esc(error.message)+'</div>';return;}
 if(activeGroupId!==id)return;
 const ids=[...new Set((messages||[]).map(m=>m.sender_id))],{data:profiles}=ids.length?await db.from("profiles").select("id,display_name").in("id",ids):{data:[]};
 const names=new Map((profiles||[]).map(p=>[p.id,p.display_name||"Участник"]));
 box.innerHTML=(messages||[]).map(m=>'<div class="tc-group-message '+(m.sender_id===currentUser.id?"mine":"")+'"><small>'+esc(m.sender_id===currentUser.id?"Вы":names.get(m.sender_id)||"Участник")+' · '+new Date(m.created_at).toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"})+'</small>'+esc(m.deleted_at?"Сообщение удалено":m.body)+'</div>').join("")||'<div class="chat-empty">Группа создана. Напишите первое сообщение!</div>';
 box.scrollTop=box.scrollHeight;
}
async function openGroupChat(id,name){
 activeGroupId=id;activeGroupName=name;$x("tcGroupChatName").textContent=name;$x("tcGroupChatMeta").textContent="Групповой чат TEHNOCELL";
 $x("tcGroupChatOverlay").hidden=false;document.body.style.overflow="hidden";
 await loadGroupMessages();
 if(groupChannel)await db.removeChannel(groupChannel);
 groupChannel=db.channel("tc-group-chat-"+id).on("postgres_changes",{event:"INSERT",schema:"public",table:"tc_group_messages",filter:"group_id=eq."+id},payload=>{
  const m=payload.new;if(!m||m.sender_id===currentUser.id)return;
  loadGroupMessages();
 }).subscribe();
 $x("tcGroupInput").focus();
}
function closeGroupChat(){
 $x("tcGroupChatOverlay").hidden=true;activeGroupId=null;activeGroupName="";
 if(groupChannel){db.removeChannel(groupChannel);groupChannel=null;}
 document.body.style.overflow="";
}
async function sendGroupMessage(event){
 event.preventDefault();const body=$x("tcGroupInput").value.trim(),id=activeGroupId;if(!body||!id)return;
 const input=$x("tcGroupInput");input.value="";
 const {error}=await db.from("tc_group_messages").insert({group_id:id,sender_id:currentUser.id,body,message_type:"text"});
 if(error){input.value=body;showNotice("Не удалось отправить сообщение в группу: "+error.message);return;}
 await loadGroupMessages();
}
function setup(){
 addStyle();addMarkup();
 const direct=$x("tcDirectTab"),groups=$x("tcGroupTab"),create=$x("tcCreateGroup"),contacts=$x("chatContacts"),groupList=$x("tcGroupContacts");
 direct?.addEventListener("click",()=>{direct.classList.add("active");groups.classList.remove("active");contacts.hidden=false;groupList.hidden=true;create.hidden=true;});
 groups?.addEventListener("click",()=>{groups.classList.add("active");direct.classList.remove("active");contacts.hidden=true;groupList.hidden=false;create.hidden=false;loadGroupList();});
 create?.addEventListener("click",async()=>{ $x("tcGroupCreateForm").reset();$x("tcGroupCreateStatus").textContent="";openModal("tcGroupCreateModal");await loadFriendPicker();});
 $x("tcGroupCreateForm").addEventListener("submit",createGroup);
 $x("tcGroupBack").addEventListener("click",closeGroupChat);
 $x("tcGroupCompose").addEventListener("submit",sendGroupMessage);
 $x("tcPollForm").addEventListener("submit",createPoll);
 $x("tcPollAddOption").addEventListener("click",()=>{if($x("tcPollOptions").children.length<6)addPollOption();});
 $x("tcPollOptions").innerHTML="";addPollOption();addPollOption();
 document.addEventListener("click",e=>{
  const close=e.target.closest("[data-close-extra]");if(close){closeModal(close.dataset.closeExtra);return;}
  const openPoll=e.target.closest("#tcPollOpen");if(openPoll){$x("tcPollForm").reset();$x("tcPollStatus").textContent="";$x("tcPollOptions").innerHTML="";addPollOption();addPollOption();openModal("tcPollModal");return;}
  const vote=e.target.closest("[data-poll-vote]");if(vote){votePoll(vote);}
  const group=e.target.closest("[data-open-group]");if(group){const title=group.querySelector("strong")?.textContent||"Группа";openGroupChat(group.dataset.openGroup,title);}
 });
 const compose=$x("chatForm");
 if(compose&&!$x("tcPollOpen")){const btn=document.createElement("button");btn.type="button";btn.id="tcPollOpen";btn.className="secondary-btn chat-tool-btn";btn.textContent="▤";btn.title="Создать опрос";btn.setAttribute("aria-label","Создать опрос");const send=$x("chatSend");compose.insertBefore(btn,send);btn.disabled=!activeChatId;}
 const thread=$x("chatThread");
 if(thread&&typeof MutationObserver!=="undefined"){
  let timer=null;const observer=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(hydratePolls,160);});
  observer.observe(thread,{childList:true,subtree:true});
 }
 if(typeof openChat==="function"){const originalOpenChat=openChat;openChat=async function(...args){const result=await originalOpenChat(...args);const pollButton=$x("tcPollOpen");if(pollButton)pollButton.disabled=!activeChatId;return result;};}
 if(typeof loadChatThread==="function"){
  const original=loadChatThread;
  loadChatThread=async function(options){const result=await original(options);await hydratePolls();return result;};
 }
 if(typeof refreshChatMessageReactions==="function"){
  const originalRefresh=refreshChatMessageReactions;
  refreshChatMessageReactions=async function(id){await originalRefresh(id);};
 }
 if(!pollRealtime&&currentUser){
  pollRealtime=db.channel("tc-chat-polls-"+currentUser.id).on("postgres_changes",{event:"*",schema:"public",table:"tc_chat_polls"},()=>{if(activeChatId)hydratePolls(true);}).on("postgres_changes",{event:"*",schema:"public",table:"tc_chat_poll_options"},()=>{if(activeChatId)hydratePolls(true);}).on("postgres_changes",{event:"*",schema:"public",table:"tc_chat_poll_votes"},()=>{if(activeChatId)hydratePolls(true);}).subscribe();
  groupMemberRealtime=db.channel("tc-group-members-"+currentUser.id).on("postgres_changes",{event:"INSERT",schema:"public",table:"tc_group_members",filter:"user_id=eq."+currentUser.id},()=>{if(!$x("tcGroupContacts").hidden)loadGroupList();}).subscribe();
 }
 window.addEventListener("beforeunload",()=>{if(groupChannel)db.removeChannel(groupChannel);if(pollRealtime)db.removeChannel(pollRealtime);if(groupMemberRealtime)db.removeChannel(groupMemberRealtime);});
}
function waitForPlatform(){
 if(typeof db==="undefined"||typeof currentUser==="undefined"||!currentUser){setTimeout(waitForPlatform,350);return;}
 if(!$x("chatForm")){setTimeout(waitForPlatform,350);return;}
 setup();
}
waitForPlatform();
})();