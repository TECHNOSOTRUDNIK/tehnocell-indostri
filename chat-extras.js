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

 /* TEHNOCELL premium chat surfaces */
 .tc-extra-modal{padding:20px;background:rgba(0,0,0,.76);backdrop-filter:blur(16px) saturate(115%);-webkit-backdrop-filter:blur(16px) saturate(115%);animation:tcSurfaceFade .2s ease both}
 .tc-extra-panel{position:relative;width:min(100%,460px);max-height:min(86dvh,780px);padding:24px;border:1px solid rgba(255,255,255,.13);border-radius:26px;background:radial-gradient(ellipse at 12% 0%,rgba(255,255,255,.085),transparent 42%),linear-gradient(155deg,#202020 0%,#111 48%,#090909 100%);box-shadow:0 32px 100px #000c,inset 0 1px 0 #ffffff0d;animation:tcSurfaceRise .24s cubic-bezier(.2,.8,.2,1) both}
 .tc-extra-head{position:relative;align-items:flex-start;margin:0 0 23px;padding:0 0 17px;border-bottom:1px solid rgba(255,255,255,.09)}
 .tc-extra-head:before{content:"TEHNOCELL  /  CHAT";display:block;position:absolute;left:0;top:-7px;transform:translateY(-100%);font-size:8px;font-weight:800;letter-spacing:2px;color:#777}
 .tc-extra-head strong{font-size:20px;letter-spacing:-.45px}
 .tc-extra-head button{width:36px;height:36px;border:1px solid #ffffff19;border-radius:12px;background:linear-gradient(145deg,#292929,#171717);color:#aaa;font-size:22px;transition:background .18s,color .18s,transform .18s}
 .tc-extra-head button:active{transform:scale(.94);background:#333;color:#fff}
 .tc-extra-panel label{margin:17px 0 8px;color:#a5a5a5;font-size:9px;font-weight:800;letter-spacing:1.15px;text-transform:uppercase}
 .tc-extra-panel input[type=text],.tc-extra-panel textarea{min-height:46px;padding:13px 14px;border:1px solid #ffffff16;border-radius:13px;background:linear-gradient(180deg,#0d0d0d,#131313);color:#f5f5f5;font-size:13px;outline:none;box-shadow:inset 0 1px 2px #0008;transition:border-color .18s,box-shadow .18s}
 .tc-extra-panel input[type=text]:focus,.tc-extra-panel textarea:focus{border-color:#ffffff60;box-shadow:0 0 0 3px #ffffff0c,inset 0 1px 2px #0008}
 .tc-extra-panel input::placeholder,.tc-extra-panel textarea::placeholder{color:#626262}
 .tc-extra-panel textarea{min-height:82px}
 #tcPollAddOption{height:42px;margin-top:10px!important;border:1px dashed #ffffff2b!important;border-radius:12px!important;background:#ffffff06!important;color:#cfcfcf!important;font-size:11px!important;transition:background .18s,border-color .18s}
 #tcPollAddOption:active{background:#ffffff12!important;border-color:#ffffff65!important}
 .tc-poll-option-edit{align-items:center;gap:8px;margin:8px 0}
 .tc-poll-option-edit input{min-height:44px!important}
 .tc-poll-option-edit button{flex:0 0 38px;width:38px;height:42px;border:1px solid #ffffff12;border-radius:11px;background:#1a1a1a;color:#888;font-size:19px}
 .tc-extra-check{padding:12px 13px;border:1px solid #ffffff12;border-radius:12px;background:#ffffff05;color:#ccc!important;font-size:10px!important;letter-spacing:0!important;text-transform:none!important}
 .tc-extra-check input{width:16px;height:16px;accent-color:#fff}
 .tc-extra-actions{gap:9px;margin-top:22px;padding-top:16px;border-top:1px solid #ffffff0d}
 .tc-extra-actions button{min-height:46px;border:1px solid #ffffff18;border-radius:13px;background:linear-gradient(145deg,#242424,#171717);color:#ccc;font-size:11px;font-weight:700;transition:transform .16s,filter .16s}
 .tc-extra-actions button:active{transform:scale(.98)}
 .tc-extra-actions button.primary{border-color:#fff;background:linear-gradient(135deg,#fff,#dcdcdc);color:#080808;box-shadow:0 5px 18px #fff1}
 .tc-extra-actions button:disabled{opacity:.5;filter:grayscale(1)}
 #tcPollStatus,#tcGroupCreateStatus{min-height:15px;line-height:1.45;color:#888!important}
 #tcGroupFriendPicker{max-height:210px;overflow:auto;padding:3px;margin:4px -3px 0;overscroll-behavior:contain}
 .tc-friend-pick{min-height:48px;gap:11px;padding:10px 12px;border:1px solid #ffffff0e;border-radius:13px;background:linear-gradient(145deg,#191919,#111);transition:border-color .18s,background .18s}
 .tc-friend-pick:has(input:checked){border-color:#ffffff55;background:#ffffff0b}
 .tc-friend-pick input{width:16px;height:16px;accent-color:#fff}
 .tc-friend-pick span{color:#e4e4e4;font-size:11px;font-weight:600}
 .tc-chat-head-tools button{min-height:34px;border:1px solid #ffffff14;border-radius:11px;background:linear-gradient(145deg,#202020,#131313);color:#999;font-size:10px;font-weight:700;transition:all .18s}
 .tc-chat-head-tools button.active{border-color:#eee;background:linear-gradient(135deg,#fff,#d9d9d9);color:#080808;box-shadow:0 4px 14px #fff1}
 .tc-chat-head-tools #tcCreateGroup{width:34px;padding:0;font-size:19px}
 .tc-group-contact{border:1px solid #ffffff12;border-radius:15px;background:linear-gradient(145deg,#1b1b1b,#101010);padding:12px;transition:border-color .18s,transform .18s}
 .tc-group-contact:active{transform:scale(.99);border-color:#ffffff44}
 .tc-group-contact-mark{border:1px solid #ffffff12;background:linear-gradient(145deg,#333,#171717);color:#fff}
 .tc-group-overlay{background:radial-gradient(ellipse at 50% 0%,#1a1a1a 0%,#080808 48%);animation:tcSurfaceFade .2s ease both}
 .tc-group-head{min-height:72px;border-bottom:1px solid #ffffff12;background:rgba(13,13,13,.9);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
 .tc-group-head button{width:40px;height:40px;border:1px solid #ffffff18;border-radius:13px;background:linear-gradient(145deg,#242424,#141414);font-size:18px}
 .tc-group-head-copy strong{font-size:15px;letter-spacing:-.2px}
 .tc-group-thread{gap:11px;padding:18px}
 .tc-group-message{padding:11px 13px;border:1px solid #ffffff12;border-radius:16px 16px 16px 5px;background:linear-gradient(145deg,#1d1d1d,#121212);box-shadow:0 5px 18px #0003;font-size:12px}
 .tc-group-message.mine{border-color:#ffffff24;background:linear-gradient(145deg,#303030,#202020);border-radius:16px 16px 5px 16px}
 .tc-group-compose{gap:9px;padding:12px 14px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #ffffff12;background:rgba(12,12,12,.94);backdrop-filter:blur(18px)}
 .tc-group-compose input{min-height:46px;border:1px solid #ffffff18;border-radius:14px;background:#101010;padding:12px 14px;font-size:13px;outline:none}
 .tc-group-compose input:focus{border-color:#ffffff55;box-shadow:0 0 0 3px #ffffff0b}
 .tc-group-compose button{width:46px;height:46px;border-radius:14px;background:linear-gradient(135deg,#fff,#d8d8d8);font-size:20px;box-shadow:0 5px 18px #fff1}
 .tc-attach-menu{padding:7px;border:1px solid #ffffff18;border-radius:18px;background:linear-gradient(155deg,#202020,#0c0c0c);box-shadow:0 22px 65px #000d;backdrop-filter:blur(18px)}
 .tc-attach-menu button{min-height:57px;gap:13px;padding:9px 11px;border:0!important;border-radius:12px;background:transparent!important}
 .tc-attach-menu button:active,.tc-attach-menu button:hover{background:#ffffff0d!important}
 .tc-attach-menu button[data-attach-action="poll"]{margin:0;padding-top:9px;border:0!important}
 .tc-attach-menu button svg{width:21px;height:21px;padding:8px;box-sizing:content-box;border:1px solid #ffffff12;border-radius:11px;background:#ffffff08;color:#eee}
 .tc-attach-menu button strong{font-size:11px;letter-spacing:.1px}
 .tc-attach-menu button small{font-size:9px;color:#858585}
 .tc-video-note-modal{padding:16px}
 .tc-video-note-backdrop{background:#000e;backdrop-filter:blur(16px) saturate(120%);-webkit-backdrop-filter:blur(16px) saturate(120%)}
 .tc-video-note-panel{width:min(100%,410px);padding:22px;border:1px solid #ffffff1a;border-radius:28px;background:radial-gradient(ellipse at 15% 0%,#ffffff12,transparent 42%),linear-gradient(155deg,#202020,#101010 55%,#080808);box-shadow:0 32px 100px #000d,inset 0 1px 0 #ffffff0b}
 .tc-video-note-panel header{margin-bottom:20px;padding-bottom:16px;border-bottom:1px solid #ffffff10}
 .tc-video-note-panel header small{font-size:8px;letter-spacing:2px;color:#777}
 .tc-video-note-panel header strong{font-size:20px;letter-spacing:-.4px}
 .tc-video-note-panel header button{width:36px;height:36px;border:1px solid #ffffff18;border-radius:12px;background:linear-gradient(145deg,#292929,#171717);color:#aaa}
 .tc-video-note-stage{width:min(70vw,276px);border:1px solid #ffffff30;box-shadow:0 0 0 8px #ffffff08,0 16px 40px #0009}
 .tc-video-note-hint{margin:18px 0 12px;color:#999;font-size:10px;letter-spacing:.1px}
 #tcVideoNoteFlip,#tcVideoNoteTorch{width:48px;height:48px;border:1px solid #ffffff20;border-radius:15px;background:linear-gradient(145deg,#292929,#171717)}
 .tc-video-note-record{width:70px!important;height:70px!important;border:1px solid #ffffff75!important;background:#ffffff0b!important;box-shadow:0 0 0 7px #ffffff08,0 10px 28px #0008;transition:transform .16s,background .16s}
 .tc-video-note-record:active{transform:scale(.95)}
 .tc-video-note-review{gap:9px}
 .tc-video-note-review button{min-height:46px;border-radius:13px;font-size:11px;font-weight:700}
 .tc-video-note-retake{border:1px solid #ffffff20!important;background:#202020!important;color:#ccc!important}
 .tc-video-note-send{border:1px solid #fff!important;background:linear-gradient(135deg,#fff,#d9d9d9)!important;color:#080808!important;box-shadow:0 5px 18px #fff1}
 @keyframes tcSurfaceFade{from{opacity:0}to{opacity:1}}
 @keyframes tcSurfaceRise{from{opacity:0;transform:translateY(12px) scale(.985)}to{opacity:1;transform:none}}
 @media(max-width:520px){.tc-extra-modal{padding:12px}.tc-extra-panel{padding:20px;border-radius:23px}.tc-extra-head{margin-bottom:18px}.tc-video-note-panel{padding:19px;border-radius:25px}.tc-group-head{padding-left:12px;padding-right:12px}}
 @media(prefers-reduced-motion:reduce){.tc-extra-modal,.tc-extra-panel,.tc-group-overlay{animation:none!important;transition:none!important}}
 .tc-group-overlay{position:fixed;inset:0;z-index:120000;background:#080808;display:flex;flex-direction:column;color:#fff}.tc-group-overlay[hidden]{display:none!important}.tc-group-head{display:flex;align-items:center;gap:10px;min-height:64px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;border-bottom:1px solid #292929;background:#101010}.tc-group-head button{border:1px solid #363636;border-radius:10px;background:#1a1a1a;color:#fff;padding:8px 11px}.tc-group-head-copy{min-width:0;display:flex;flex-direction:column;gap:4px}.tc-group-head-copy strong{font-size:13px}.tc-group-head-copy small{font-size:9px;color:#888}.tc-group-thread{flex:1;min-height:0;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:9px}.tc-group-message{max-width:82%;align-self:flex-start;padding:9px 11px;border:1px solid #303030;border-radius:13px 13px 13px 3px;background:#171717;overflow-wrap:anywhere;font-size:12px;line-height:1.5}.tc-group-message.mine{align-self:flex-end;background:#292929;border-color:#454545;border-radius:13px 13px 3px 13px}.tc-group-message small{display:block;margin-bottom:4px;color:#aaa;font-size:9px}.tc-group-compose{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #292929;background:#101010}.tc-group-compose input{flex:1;min-width:0;border:1px solid #383838;border-radius:11px;background:#080808;color:#fff;padding:12px;font-size:12px}.tc-group-compose button{width:44px;border:0;border-radius:11px;background:#eee;color:#080808;font-size:18px}.tc-friend-pick{display:flex;align-items:center;gap:9px;padding:9px;border:1px solid #292929;border-radius:10px;margin:6px 0;background:#111}.tc-friend-pick input{accent-color:#fff}.tc-friend-pick span{font-size:11px}
 
 .tc-group-create-page{position:fixed;inset:0;z-index:110100;overflow:auto;background:radial-gradient(ellipse at 50% -10%,#252525 0%,#101010 38%,#080808 78%);color:#f5f5f5;padding:0 18px env(safe-area-inset-bottom);animation:tcSurfaceFade .2s ease both}
 .tc-group-create-page[hidden]{display:none!important}.tc-group-create-shell{width:min(100%,760px);min-height:100%;margin:0 auto;padding:0 0 28px}
 .tc-group-create-head{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:14px;min-height:76px;margin:0 -18px;padding:12px 18px;border-bottom:1px solid #ffffff12;background:#0b0b0beF;backdrop-filter:blur(20px)}
 .tc-group-back{width:42px;height:42px;border:1px solid #ffffff18;border-radius:14px;background:linear-gradient(145deg,#292929,#151515);color:#eee;font-size:21px}
 .tc-group-create-head>div{display:flex;flex-direction:column;gap:5px}.tc-group-create-head small{font-size:8px;letter-spacing:2px;color:#777;font-weight:800}.tc-group-create-head strong{font-size:18px;letter-spacing:-.4px}.tc-group-step{margin-left:auto;color:#eee;font-size:13px;font-weight:800}.tc-group-step i{color:#666;font-style:normal;font-weight:500}
 .tc-group-create-form{padding:22px 0 0}.tc-group-identity{display:grid;grid-template-columns:104px minmax(0,1fr);gap:18px;align-items:center;padding:8px 0 24px}
 .tc-group-avatar-pick{width:104px;height:104px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:1px dashed #ffffff3b;border-radius:28px;background:radial-gradient(circle at 50% 25%,#333,#171717 70%);color:#ddd;overflow:hidden}
 .tc-group-avatar-pick>span{font-size:30px;font-weight:300}.tc-group-avatar-pick>span img{width:100%;height:100%;object-fit:cover}.tc-group-avatar-pick small{font-size:9px;line-height:1.35;color:#aaa}
 .tc-group-identity>div{min-width:0}.tc-group-identity label,.tc-group-field-label{display:block;margin:0 0 9px;color:#a7a7a7;font-size:9px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase}
 .tc-group-identity input{width:100%;height:50px;border:1px solid #ffffff20;border-radius:14px;background:#101010;color:#fff;padding:0 14px;font-size:14px;outline:none}
 .tc-group-identity input:focus,#tcGroupDescription:focus{border-color:#ffffff65;box-shadow:0 0 0 3px #ffffff0d}.tc-group-identity p{margin:8px 0 0;color:#666;font-size:10px}
 .tc-group-create-section{margin:0 0 16px;padding:20px;border:1px solid #ffffff12;border-radius:22px;background:linear-gradient(145deg,#1b1b1bdb,#101010e8);box-shadow:0 12px 30px #0003}
 .tc-group-section-title{display:flex;align-items:center;gap:12px;margin-bottom:17px}.tc-group-section-title>span{width:32px;height:32px;display:grid;place-items:center;border:1px solid #ffffff18;border-radius:11px;background:#ffffff08;color:#aaa;font-size:10px;font-weight:800}
 .tc-group-section-title>div{display:flex;flex-direction:column;gap:4px;min-width:0}.tc-group-section-title strong{font-size:14px}.tc-group-section-title small{font-size:10px;color:#777}.tc-group-section-title>b{margin-left:auto;color:#aaa;font-size:10px;white-space:nowrap}
 #tcGroupDescription{width:100%;min-height:88px;resize:vertical;border:1px solid #ffffff18;border-radius:14px;background:#0d0d0d;color:#eee;padding:13px;font-size:12px;outline:none}
 .tc-group-counter{text-align:right;margin-top:6px;color:#666;font-size:9px}
 .tc-group-friend-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-height:300px;overflow:auto;overscroll-behavior:contain}
 .tc-friend-pick{position:relative;display:flex;align-items:center;gap:10px;min-width:0;min-height:62px;padding:9px 10px;border:1px solid #ffffff12;border-radius:15px;background:#ffffff05;cursor:pointer}
 .tc-friend-pick:has(input:checked){border-color:#ffffff65;background:#ffffff0d;box-shadow:inset 0 0 0 1px #ffffff0b}
 .tc-friend-pick input{position:absolute;right:10px;top:10px;width:16px;height:16px;accent-color:#fff}
 .tc-friend-pick .tc-friend-avatar{width:40px;height:40px;flex:0 0 40px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#292929;color:#ddd;font-size:13px;font-weight:800}
 .tc-friend-pick .tc-friend-avatar img{width:100%;height:100%;object-fit:cover}.tc-friend-pick .tc-friend-copy{display:flex;flex-direction:column;gap:4px;min-width:0;padding-right:18px}.tc-friend-pick .tc-friend-copy strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#eee;font-size:11px}.tc-friend-pick .tc-friend-copy small{color:#777;font-size:9px}
 .tc-group-permission{display:flex!important;align-items:center;justify-content:space-between;gap:14px;margin:0!important;padding:14px 0;border-top:1px solid #ffffff0d;color:#eee!important;text-transform:none!important;letter-spacing:0!important}
 .tc-group-permission>span{display:flex;flex-direction:column;gap:5px}.tc-group-permission strong{font-size:11px;color:#e5e5e5}.tc-group-permission small{font-size:9px;color:#777;line-height:1.4}.tc-group-permission input{appearance:none;position:relative;flex:0 0 42px;width:42px;height:24px;border:1px solid #ffffff20;border-radius:20px;background:#303030;transition:.2s}
 .tc-group-permission input:after{content:"";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#999;transition:.2s}.tc-group-permission input:checked{background:#eee;border-color:#eee}.tc-group-permission input:checked:after{left:21px;background:#111}
 .tc-group-create-status{min-height:18px;margin:8px 2px;color:#aaa;font-size:11px;line-height:1.45}
 .tc-group-create-footer{position:sticky;bottom:0;display:flex;gap:10px;padding:14px 0 calc(12px + env(safe-area-inset-bottom));background:linear-gradient(180deg,transparent,#090909 24%)}
 .tc-group-create-footer>button{min-height:52px;border:1px solid #ffffff1a;border-radius:15px;background:#1a1a1a;color:#aaa;font-size:12px;font-weight:700}.tc-group-create-footer>button:first-child{flex:0 0 32%}
 .tc-group-create-footer>button:last-child{flex:1;display:flex;align-items:center;justify-content:space-between;padding:0 18px;border-color:#fff;background:linear-gradient(135deg,#fff,#dcdcdc);color:#080808;box-shadow:0 8px 24px #fff1}
 .tc-group-create-footer>button:last-child span{font-size:12px;font-weight:800}.tc-group-create-footer>button:last-child b{font-size:20px}
 @media(max-width:480px){.tc-group-create-page{padding-left:14px;padding-right:14px}.tc-group-create-head{margin-left:-14px;margin-right:-14px;padding-left:14px;padding-right:14px}.tc-group-create-section{padding:16px;border-radius:19px}.tc-group-identity{grid-template-columns:86px minmax(0,1fr);gap:13px}.tc-group-avatar-pick{width:86px;height:86px;border-radius:23px}.tc-group-friend-grid{grid-template-columns:1fr}}
 @media(prefers-reduced-motion:reduce){.tc-group-create-page,.tc-group-create-page *{animation:none!important;transition:none!important}}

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
  const modal=document.createElement("div");modal.className="tc-group-create-page";modal.id="tcGroupCreateModal";modal.hidden=true;
  modal.innerHTML='<div class="tc-group-create-shell"><header class="tc-group-create-head"><button type="button" class="tc-group-back" data-close-extra="tcGroupCreateModal" aria-label="Назад">←</button><div><small>TEHNOCELL  /  GROUPS</small><strong id="tcGroupCreateTitle">Создание группы</strong></div><span class="tc-group-step">01 <i>/ 01</i></span></header><form id="tcGroupCreateForm" class="tc-group-create-form"><section class="tc-group-identity"><input id="tcGroupAvatarInput" type="file" accept="image/png,image/jpeg,image/webp" hidden><button type="button" id="tcGroupAvatarPick" class="tc-group-avatar-pick"><span id="tcGroupAvatarPreview">＋</span><small>Добавить<br>фото</small></button><div><label for="tcGroupName">Название группы</label><input id="tcGroupName" type="text" maxlength="64" required placeholder="Например, наша команда"><p>Название можно будет изменить позже.</p></div></section><section class="tc-group-create-section"><div class="tc-group-section-title"><span>01</span><div><strong>О группе</strong><small>Расскажите участникам, для чего создан чат</small></div></div><label class="tc-group-field-label" for="tcGroupDescription">Описание</label><textarea id="tcGroupDescription" maxlength="240" placeholder="Добавьте описание группы…"></textarea><div class="tc-group-counter" id="tcGroupDescriptionCount">0 / 240</div></section><section class="tc-group-create-section"><div class="tc-group-section-title"><span>02</span><div><strong>Участники</strong><small>Выберите друзей, которых хотите пригласить</small></div><b id="tcGroupSelectedCount">0 выбрано</b></div><div id="tcGroupFriendPicker" class="tc-group-friend-grid"><div class="chat-empty">Загружаем друзей…</div></div></section><section class="tc-group-create-section"><div class="tc-group-section-title"><span>03</span><div><strong>Разрешения</strong><small>Настройте правила общения в группе</small></div></div><label class="tc-group-permission"><span><strong>Участники могут приглашать друзей</strong><small>Разрешить участникам добавлять новых людей</small></span><input id="tcGroupCanInvite" type="checkbox"></label><label class="tc-group-permission"><span><strong>Сообщения доступны всем</strong><small>Если выключить — писать смогут только администраторы</small></span><input id="tcGroupCanSend" type="checkbox" checked></label><label class="tc-group-permission"><span><strong>Подтверждать новых участников</strong><small>Владелец одобряет вступление в группу</small></span><input id="tcGroupApproval" type="checkbox"></label></section><div id="tcGroupCreateStatus" class="tc-group-create-status" aria-live="polite"></div><footer class="tc-group-create-footer"><button type="button" data-close-extra="tcGroupCreateModal">Отмена</button><button type="submit" id="tcGroupCreateSubmit"><span>Создать группу</span><b>→</b></button></footer></form></div>';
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
  const {data:groups,error:groupError}=await db.from("tc_group_chats").select("id,name,description,avatar_path,created_at").in("id",ids).order("created_at",{ascending:false});
  if(groupError)throw groupError;
  $x("tcGroupContacts").innerHTML=(groups||[]).map(g=>{const p=g.avatar_path||"",url=p.startsWith("http")?p:(p?db.storage.from("profile-avatars").getPublicUrl(p).data.publicUrl:"");return '<button type="button" class="tc-group-contact" data-open-group="'+g.id+'"><span class="tc-group-contact-mark">'+(url?'<img src="'+esc(url)+'" alt="">':esc(g.name.slice(0,1).toUpperCase()))+'</span><span class="tc-group-contact-copy"><strong>'+esc(g.name)+'</strong><small>'+esc(g.description||"Групповой чат TEHNOCELL")+'</small></span></button>';}).join("")||'<div class="chat-empty">Пока нет групп.</div>';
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
 $x("tcGroupFriendPicker").innerHTML=(profiles||[]).map(p=>{const path=p.avatar_path||"",url=path.startsWith("http")?path:(path?db.storage.from("profile-avatars").getPublicUrl(path).data.publicUrl:"");return '<label class="tc-friend-pick"><input type="checkbox" value="'+p.id+'"><span class="tc-friend-avatar">'+(url?'<img src="'+esc(url)+'" alt="">':esc((p.display_name||"У").slice(0,1).toUpperCase()))+'</span><span class="tc-friend-copy"><strong>'+esc(p.display_name||"Участник")+'</strong><small>TEHNOCELL ID</small></span></label>';}).join("");
}
async function createGroup(event){
 event.preventDefault();const name=$x("tcGroupName").value.trim(),description=$x("tcGroupDescription").value.trim(),friendIds=[...$x("tcGroupFriendPicker").querySelectorAll("input:checked")].map(x=>x.value);
 if(!name)return;
 const btn=$x("tcGroupCreateSubmit");btn.disabled=true;btn.textContent="Создаём…";$x("tcGroupCreateStatus").textContent="Создаём группу и добавляем участников…";
 try{
  const {data:group,error}=await db.from("tc_group_chats").insert({name,description,owner_id:currentUser.id,members_can_invite:$x("tcGroupCanInvite").checked,members_can_send:$x("tcGroupCanSend").checked,require_approval:$x("tcGroupApproval").checked}).select("id").single();
  if(error||!group)throw error||new Error("Не удалось создать группу.");
  const avatarFile=$x("tcGroupAvatarInput").files?.[0];
  if(avatarFile){const ext=(avatarFile.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"")||"jpg";const path=currentUser.id+"/groups/"+group.id+"."+ext;const {error:uploadError}=await db.storage.from("profile-avatars").upload(path,avatarFile,{upsert:true,contentType:avatarFile.type||"image/jpeg",cacheControl:"3600"});if(uploadError)throw uploadError;const {error:updateError}=await db.from("tc_group_chats").update({avatar_path:path}).eq("id",group.id);if(updateError)throw updateError;}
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
 create?.addEventListener("click",async()=>{ $x("tcGroupCreateForm").reset();$x("tcGroupCreateStatus").textContent="";$x("tcGroupAvatarPreview").textContent="＋";$x("tcGroupSelectedCount").textContent="0 выбрано";$x("tcGroupDescriptionCount").textContent="0 / 240";openModal("tcGroupCreateModal");await loadFriendPicker();});
 $x("tcGroupCreateForm").addEventListener("submit",createGroup);
 $x("tcGroupAvatarPick").addEventListener("click",()=>$x("tcGroupAvatarInput").click());
 $x("tcGroupAvatarInput").addEventListener("change",()=>{const file=$x("tcGroupAvatarInput").files?.[0];if(!file)return;if(!/^image\\/(png|jpeg|webp)$/.test(file.type)||file.size>5*1024*1024){$x("tcGroupCreateStatus").textContent="Выберите PNG, JPG или WebP до 5 МБ.";return;}const url=URL.createObjectURL(file);$x("tcGroupAvatarPreview").innerHTML='<img src="'+url+'" alt="">';});
 $x("tcGroupFriendPicker").addEventListener("change",()=>{$x("tcGroupSelectedCount").textContent=$x("tcGroupFriendPicker").querySelectorAll("input:checked").length+" выбрано";});
 $x("tcGroupDescription").addEventListener("input",()=>{$x("tcGroupDescriptionCount").textContent=$x("tcGroupDescription").value.length+" / 240";});
 $x("tcGroupBack").addEventListener("click",closeGroupChat);
 $x("tcGroupCompose").addEventListener("submit",sendGroupMessage);
 $x("tcPollForm").addEventListener("submit",createPoll);
 document.addEventListener("tc:open-poll",()=>{if(!activeChatId)return;$x("tcPollForm").reset();$x("tcPollStatus").textContent="";$x("tcPollOptions").innerHTML="";addPollOption();addPollOption();openModal("tcPollModal");});
 $x("tcPollAddOption").addEventListener("click",()=>{if($x("tcPollOptions").children.length<6)addPollOption();});
 $x("tcPollOptions").innerHTML="";addPollOption();addPollOption();
 document.addEventListener("click",e=>{
  const close=e.target.closest("[data-close-extra]");if(close){closeModal(close.dataset.closeExtra);return;}
  const vote=e.target.closest("[data-poll-vote]");if(vote){votePoll(vote);}
  const group=e.target.closest("[data-open-group]");if(group){const title=group.querySelector("strong")?.textContent||"Группа";openGroupChat(group.dataset.openGroup,title);}
 });

 const thread=$x("chatThread");
 if(thread&&typeof MutationObserver!=="undefined"){
  let timer=null;const observer=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(hydratePolls,160);});
  observer.observe(thread,{childList:true,subtree:true});
 }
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