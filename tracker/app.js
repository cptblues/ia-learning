"use strict";
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const statuses={todo:"À faire",doing:"En cours",blocked:"Bloquée",done:"Terminée"};
let plan=[], state={tasks:{}}, token="", phase=0, queue=Promise.resolve(), next=null;
const status=id=>state.tasks[id]?.status||"todo";
function message(s,bad=false){$("message").textContent=s;$("message").className=bad?"error":""}
function save(){
  const snapshot=JSON.stringify(state);
  queue=queue.catch(()=>{}).then(async()=>{
    const r=await fetch("/api/state",{method:"POST",headers:{"Content-Type":"application/json","X-Tracker-Token":token},body:snapshot});
    if(!r.ok)throw Error("Échec de sauvegarde");
    message("Suivi enregistré sur ce PC.");
  }).catch(e=>{message(e.message+" — réessaie avant de fermer.",true)});
  return queue;
}
async function copy(s){
  try{await navigator.clipboard.writeText(s);message("Copié dans le presse-papiers.")}
  catch{message("Copie automatique indisponible : sélectionne le texte proposé.",true);window.prompt("Copier ce texte :",s)}
}
function promptFor(p,t){
 return "Tu assistes un adulte sur le projet IA Learning / Home-Agent. Lis AGENTS.md et le README de home-agent si présent. Ne lis pas de secrets ni de conversations.\nPhase : "+p[1]+"\nÉtape : "+t[1]+"\nObjectif : "+t[2]+"\nCommandes indicatives : "+(t[3]||"à déterminer après inspection")+"\nCritère de validation : "+t[4]+"\nInspecte l'environnement avant de modifier quoi que ce soit, explique les actions et demande l'accord avant les opérations sensibles. Aide-moi à vérifier le résultat ; ne marque pas l'étape terminée à ma place.";
}
function overview(){
 const all=plan.flatMap((p,i)=>p[3].map(t=>({p,i,t})));
 const done=all.filter(x=>status(x.t[0])==="done").length;
 const required=all.filter(x=>x.p[0]!=="later"), rd=required.filter(x=>status(x.t[0])==="done").length;
 $("percent").textContent=Math.round(100*done/all.length)+" %";
 $("progress").max=all.length;$("progress").value=done;
 $("count").textContent=done+" / "+all.length+" étapes · socle "+rd+"/"+required.length;
 next=all.find(x=>status(x.t[0])!=="done")||null;
 $("next").textContent=next?next.t[1]:"Toutes les étapes sont validées";
 $("jump").disabled=!next;
 $("nav").replaceChildren();
 plan.forEach((p,i)=>{
   const b=el("button",p[1]);b.type="button";b.setAttribute("aria-current",String(i===phase));
   b.append(el("small",p[3].filter(t=>status(t[0])==="done").length+"/"+p[3].length+" · "+p[2]));
   b.onclick=()=>{phase=i;render()};$("nav").append(b);
 });
}
function render(){
 overview();const p=plan[phase];$("phaseTitle").textContent=p[1];$("tasks").replaceChildren();
 const filter=$("filter").value;
 p[3].filter(t=>filter==="all"||status(t[0])===filter).forEach(t=>{
  const [id,title,desc,cmd,check]=t;
  const item=el("article",undefined,"task");item.id="task-"+id;item.dataset.status=status(id);
  const head=el("div",undefined,"taskhead");head.append(el("h3",title));
  const select=el("select");select.setAttribute("aria-label","Statut : "+title);
  Object.entries(statuses).forEach(([v,l])=>{const o=el("option",l);o.value=v;select.append(o)});select.value=status(id);head.append(select);item.append(head,el("p",desc));
  if(cmd)item.append(el("pre",cmd,"commands"));
  item.append(el("p","Validation : "+check,"validation"));
  const label=el("label","Notes locales / résultats (sans secret)");label.htmlFor="note-"+id;
  const notes=el("textarea");notes.id=label.htmlFor;notes.maxLength=4000;notes.value=state.tasks[id]?.notes||"";notes.placeholder="Mesures, erreurs, décisions…";
  item.append(label,notes);
  const actions=el("div",undefined,"actions");const codex=el("button","Copier pour Codex");codex.onclick=()=>copy(promptFor(p,t));actions.append(codex);
  if(cmd){const b=el("button","Copier les commandes","secondary");b.onclick=()=>copy(cmd);actions.append(b)}
  const b=el("button","Enregistrer les notes","secondary");b.onclick=()=>{state.tasks[id]={status:select.value,notes:notes.value};save()};actions.append(b);item.append(actions);
  notes.oninput=()=>{state.tasks[id]={status:select.value,notes:notes.value};message("Notes modifiées : clique sur Enregistrer les notes.")};
  notes.onchange=()=>save();
  select.onchange=()=>{state.tasks[id]={status:select.value,notes:notes.value};item.dataset.status=select.value;save();overview();if(filter!=="all")render()};
  $("tasks").append(item);
 });
 if(!$("tasks").children.length)$("tasks").append(el("p","Aucune étape avec ce statut."));
}
$("filter").onchange=render;
$("jump").onclick=()=>{if(next){phase=next.i;$("filter").value="all";render();document.getElementById("task-"+next.t[0])?.scrollIntoView({block:"start"})}};
$("copyAll").onclick=()=>copy("Projet IA Learning : assistant éducatif vocal local, PC + GPU NVIDIA, Home Assistant sans accès domotique pour le LLM, Android, sessions ouvertes par un parent. Lis AGENTS.md, plan.json et .local/progress.json (uniquement les statuts, pas les notes sensibles). Étape suivante : "+(next?next.t[1]:"maintenance")+". Aide-moi à vérifier et avancer sans contourner les règles de sécurité.");
(async()=>{try{const r=await fetch("/api/state");const data=await r.json();if(!r.ok)throw Error(data.error||"Chargement impossible");plan=data.plan;state=data.progress;token=data.token;$("source").textContent=data.source_present?"Sources Home-Agent V1 détectées.":"Sources V1 absentes : extraire Home-Agent_V1.zip dans ce clone (voir README).";if(!data.source_present)$("source").className="notice";render()}catch(e){message(e.message,true)}})();
