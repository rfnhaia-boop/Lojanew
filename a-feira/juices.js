/* A Feira: fruit kits, illustrative prices and browser-local test subscriptions. */
let juicePlans=Array.isArray(saved.juicePlans)?saved.juicePlans:[];
const juiceFlavors=[
 {id:'laranja',name:'Laranja da manhã',description:'O clássico, espremido na hora.',price:3.9,tone:'orange',art:['laranjas',3,2,0,0],ingredients:{'Laranja pera':600}},
 {id:'abacaxi',name:'Abacaxi & hortelã',description:'Cítrico com um toque de frescor.',price:4.2,tone:'lime',art:['abacaxis',3,2,0,0],accent:['familias-04',3,3,2,2],ingredients:{'Abacaxi':350,'Hortelã':5}},
 {id:'manga',name:'Manga & maracujá',description:'Doce, tropical e cheio de sabor.',price:4.8,tone:'yellow',art:['mangas',3,3,1,0],accent:['familias-06',3,3,2,0],ingredients:{'Manga Palmer':250,'Maracujá':150}},
 {id:'melancia',name:'Melancia & limão',description:'Leve no sabor, intenso na cor.',price:3.5,tone:'pink',art:['familias-06',3,3,1,1],accent:['familias-05',3,3,0,2],ingredients:{'Melancia':500,'Limão':50}},
 {id:'cenoura',name:'Laranja & cenoura',description:'Uma dupla para variar o dia.',price:4.1,tone:'peach',art:['laranjas',3,2,0,0],accent:['familias-03',3,3,2,0],ingredients:{'Laranja pera':450,'Cenoura':100}},
 {id:'goiaba',name:'Goiaba da feira',description:'Rosada, perfumada e brasileira.',price:4.4,tone:'rose',art:['familias-04',3,3,1,2],ingredients:{'Goiaba':350}}
];
const juiceFrequencies={
 once:{label:'Diário',days:1,deliveries:1,interval:0,caption:'Compra avulsa'},
 weekly:{label:'Semanal',days:7,deliveries:1,interval:7,caption:'Entrega semanal'},
 monthly:{label:'Mensal',days:30,deliveries:2,interval:15,caption:'Entrega a cada 15 dias'}
};
let juiceDraft={frequency:'weekly',cups:1,flavors:['laranja','abacaxi','melancia'],date:futureDate(2)};
let editingJuicePlan=null;
function juiceAddDays(value,days){const date=new Date(value+'T12:00:00');date.setDate(date.getDate()+days);return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
function juiceWeight(g){return g>=1000?`${(g/1000).toLocaleString('pt-BR',{maximumFractionDigits:3})} kg`:`${g} g`;}
function juiceCutout(art,cls=''){const [sheet,cols,rows,x,y]=art;return `<span class="juiceCutout ${cls}" aria-hidden="true" style="background-image:url('assets/juices/${sheet}.png');background-size:${cols*100}% ${rows*100}%;background-position:${x/(cols-1)*100}% ${y/(rows-1)*100}%"></span>`;}
function juiceArt(f){return `<div class="juiceArt ${f.tone}">${juiceCutout(f.art)}${f.accent?juiceCutout(f.accent,'accent'):''}</div>`;}
function juiceHomePromo(){return `<a class="juicePromo" href="#sucos"><div><span class="juicePill">Novo na feira</span><h2>Seu suco.<br>Todo santo dia.</h2><p>A gente entrega as frutas.<br>Você prepara do seu jeito.</p><span class="juicePromoLink">Montar meu kit de sucos</span></div><div class="juicePromoArt">${juiceCutout(juiceFlavors[0].art)}${juiceCutout(juiceFlavors[1].art,'pineapple')}</div></a>`;}
function calculateJuice(draft){
 const frequency=juiceFrequencies[draft.frequency]||juiceFrequencies.weekly;
 const selected=juiceFlavors.filter(f=>draft.flavors.includes(f.id));
 const totalCups=frequency.days*draft.cups;
 const portions=selected.map((f,i)=>({...f,count:Math.floor(totalCups/selected.length)+(i<totalCups%selected.length?1:0)}));
 const deliveries=Array.from({length:frequency.deliveries},(_,i)=>({date:juiceAddDays(draft.date,i*frequency.interval),cups:totalCups/frequency.deliveries,ingredients:{},flavors:{}}));
 for(let cup=0;selected.length&&cup<totalCups;cup++){
  const f=selected[cup%selected.length],delivery=deliveries[Math.floor(cup/(totalCups/frequency.deliveries))];
  delivery.flavors[f.id]=(delivery.flavors[f.id]||0)+1;
  Object.entries(f.ingredients).forEach(([name,g])=>delivery.ingredients[name]=(delivery.ingredients[name]||0)+g);
 }
 const ingredients={};deliveries.forEach(d=>Object.entries(d.ingredients).forEach(([name,g])=>ingredients[name]=(ingredients[name]||0)+g));
 const subtotal=portions.reduce((s,f)=>s+Math.round(f.price*100)*f.count,0)/100;
 const freight=frequency.deliveries*storeDelivery.fee;
 return {frequency,totalCups,portions,deliveries,ingredients,subtotal,freight,total:subtotal+freight};
}
function showJuices(){
 app.innerHTML=`<div class="juicePage"><div class="juicePageTop"><a href="#inicio">Voltar à feira</a><a href="#assinatura">Meus planos</a></div><section class="juiceHero"><div class="juiceHeroCopy"><span class="juicePill">Frutas para preparar em casa</span><h1>Um dia.<br>Um suco.<br>Do seu jeito.</h1><p>Escolha seus sabores.<br>A gente cuida das frutas.</p><button id="startJuice" class="juiceHeroButton">Montar meu kit</button></div><div class="juiceHeroArt">${juiceCutout(juiceFlavors[1].art,'heroPineapple')}${juiceCutout(juiceFlavors[0].art,'heroOrange')}${juiceCutout(juiceFlavors[3].art,'heroMelon')}<span class="juiceSeal">Fruta de verdade<br>na sua rotina</span></div></section><div class="juiceHow"><span>Escolha os sabores</span><span>Receba as frutas</span><span>Prepare em casa</span></div><div class="juiceLayout" id="juice-builder"><div class="juiceBuilder"><section class="juiceSection"><div class="juiceSectionTitle"><h2>Como é a sua rotina?</h2><p>Escolha o kit que cabe no seu dia.</p></div><div class="juiceFrequencies" role="group" aria-label="Frequência do kit">${Object.entries(juiceFrequencies).map(([key,f])=>`<button data-juice-frequency="${key}" aria-pressed="${juiceDraft.frequency===key}" class="${juiceDraft.frequency===key?'active':''}"><strong>${f.label}</strong><span>${f.caption}</span></button>`).join('')}</div><div class="juiceServing"><div><label for="juiceCups">Copos por dia</label><span>Aproximadamente 300 ml por copo</span></div><div class="juiceStepper"><button data-juice-cups="-1" aria-label="Diminuir copos por dia">−</button><output id="juiceCups">${juiceDraft.cups}</output><button data-juice-cups="1" aria-label="Aumentar copos por dia">+</button></div></div></section><section class="juiceSection"><div class="juiceSectionTitle"><h2>O que você gosta de beber?</h2><p>Escolha um ou misture seus favoritos.</p></div><div class="juiceFlavorGrid">${juiceFlavors.map(f=>`<button class="juiceFlavor ${juiceDraft.flavors.includes(f.id)?'active':''}" data-juice-flavor="${f.id}" aria-pressed="${juiceDraft.flavors.includes(f.id)}">${juiceArt(f)}<span class="juiceCheck" aria-hidden="true">${juiceDraft.flavors.includes(f.id)?'✓':'+'}</span><span class="juiceFlavorCopy"><strong>${f.name}</strong><span>${f.description}</span><small>${money(f.price)} por preparo*</small></span></button>`).join('')}</div></section><section class="juiceSection juiceDate"><h2>Quando chega o primeiro kit?</h2><label for="juiceDate">Primeira entrega</label><input id="juiceDate" type="date" min="${futureDate(1)}" value="${juiceDraft.date}"><p>Você recebe as frutas inteiras e as combinações para preparar. Não é suco pronto.</p></section></div><aside id="juiceSummary" class="juiceSummary" aria-label="Resumo do kit"></aside></div><p class="juiceFootnote">*Preços demonstrativos. Quantidades de frutas e rendimento são estimados; variam conforme tamanho, variedade e preparo. Disponibilidade e conservação precisam ser combinadas com a banca antes da operação real.</p></div>`;
 document.querySelector('#startJuice').onclick=()=>document.querySelector('#juice-builder').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 document.querySelector('#juiceDate').onchange=e=>{juiceDraft.date=e.target.value;renderJuiceSummary();};
 renderJuiceSummary();
}
function renderJuiceSummary(){
 const validDate=/^\d{4}-\d{2}-\d{2}$/.test(juiceDraft.date)&&juiceDraft.date>=futureDate(1);
 const r=calculateJuice({...juiceDraft,date:validDate?juiceDraft.date:futureDate(2)});
 const {frequency,totalCups,portions,ingredients,deliveries,subtotal,freight,total}=r;
 const valid=validDate&&juiceDraft.flavors.length>0&&juiceDraft.flavors.length<=totalCups;
 document.querySelector('#juiceSummary').innerHTML=`<div class="juiceReceipt"><span class="juicePill">Feito para a sua rotina</span><h2>Seu kit de sucos</h2><p class="juiceReceiptLead">${totalCups} ${totalCups===1?'preparo':'preparos'} em ${frequency.days} ${frequency.days===1?'dia':'dias'}</p><div class="juiceDistribution">${portions.length?portions.map(f=>`<div><span>${f.name}</span><strong>${f.count} ${f.count===1?'copo':'copos'}</strong></div>`).join(''):'<p>Selecione pelo menos um sabor para montar o kit.</p>'}</div><details class="juiceIngredients"><summary>Frutas incluídas no ciclo</summary>${Object.entries(ingredients).map(([name,g])=>`<div><span>${name}</span><strong>${juiceWeight(g)}</strong></div>`).join('')}</details><div class="juiceSchedule"><h3>${frequency.deliveries===2?'Duas entregas, um plano':'Sua entrega'}</h3>${deliveries.map((d,i)=>`<details><summary><span>${i===0?'Primeira entrega':'Segunda entrega'}<strong>${validDate?formattedDate(d.date):'Escolha uma data'}</strong></span><span>${d.cups} ${d.cups===1?'preparo':'preparos'}</span></summary><div>${Object.entries(d.ingredients).map(([name,g])=>`<p>${name}<strong>${juiceWeight(g)}</strong></p>`).join('')}</div></details>`).join('')}</div>${juiceDraft.flavors.length>totalCups?`<p class="juiceError" role="alert">Para ${totalCups} ${totalCups===1?'copo':'copos'}, escolha até ${totalCups} ${totalCups===1?'sabor':'sabores'} ou aumente a quantidade de copos.</p>`:''}<div class="juiceTotals"><div><span>Frutas do ${frequency.days===1?'dia':'ciclo'}</span><strong>${money(subtotal)}</strong></div><div><span>Frete${frequency.deliveries===2?' · 2 entregas':''}</span><strong>${money(freight)}</strong></div><div class="juiceGrandTotal"><span>Total${juiceDraft.frequency==='monthly'?' mensal':''}</span><strong>${money(total)}</strong></div></div><p class="juiceRenewal">${frequency.interval===0?'Compra única, sem renovação.':juiceDraft.frequency==='weekly'?'Renovação semanal. Uma entrega por ciclo.':'Ciclo de 30 dias. Entregas no início e 15 dias depois.'} ${frequency.interval?'Você pode pausar ou cancelar o plano de teste.':''}</p><button class="primary coral wide" data-juice-add ${valid?'':'disabled'}>${editingJuicePlan?'Salvar alterações do plano':'Adicionar kit à sacola'}</button>${!validDate?'<p class="juiceError" role="alert">Escolha uma data futura para a primeira entrega.</p>':''}<small class="juiceDemo">Protótipo: nenhuma cobrança ou entrega real.</small></div>`;
 document.querySelector('[data-juice-cups="-1"]').disabled=juiceDraft.cups===1;
 document.querySelector('[data-juice-cups="1"]').disabled=juiceDraft.cups===4;
}
function addJuiceKit(){
 if(!juiceDraft.flavors.length||juiceDraft.flavors.length>juiceFrequencies[juiceDraft.frequency].days*juiceDraft.cups||!juiceDraft.date||juiceDraft.date<futureDate(1)){toast('Escolha os sabores e uma data futura.');return;}
 const {frequency,ingredients,subtotal,totalCups}=calculateJuice(juiceDraft);
 const item={id:crypto.randomUUID(),name:`Kit de sucos · ${frequency.label.toLowerCase()}`,price:subtotal,qty:1,unit:'kit',vendor:0,date:juiceDraft.date,monthly:false,items:Object.entries(ingredients).map(([name,g])=>`${name} · ${juiceWeight(g)}`),juice:{...structuredClone(juiceDraft),recurring:juiceDraft.frequency!=='once',deliveries:frequency.deliveries,totalCups}};
 if(editingJuicePlan){const index=juicePlans.findIndex(p=>p.id===editingJuicePlan);if(index>=0)juicePlans[index]={...item,id:editingJuicePlan,status:juicePlans[index].status};editingJuicePlan=null;persist();location.hash='assinatura';toast('Plano de teste atualizado');return;}
 cart.push(item);persist();location.hash='sacola';toast('Kit de frutas adicionado à sacola');
}
function juiceCartShipping(){return storeDelivery.fee*((cart.some(i=>!i.juice)?1:0)+cart.reduce((s,i)=>s+(i.juice?i.juice.deliveries:0),0));}
function juiceShippingDetails(){if(!cart.some(i=>i.juice))return '';return `<div class="juiceShippingDetails">${cart.some(i=>!i.juice)?`<p>Feira avulsa <span>${money(storeDelivery.fee)}</span></p>`:''}${cart.filter(i=>i.juice).map(i=>`<p>${escapeHtml(i.name)} · ${i.juice.deliveries} ${i.juice.deliveries===1?'entrega':'entregas'} <span>${money(i.juice.deliveries*storeDelivery.fee)}</span></p>`).join('')}</div>`;}
function juiceCartCaption(item){const c=item.juice;return `${c.totalCups} ${c.totalCups===1?'preparo':'preparos'} · ${c.deliveries} ${c.deliveries===1?'entrega':'entregas'} · ${c.recurring?juiceFrequencies[c.frequency].label:'Compra única'}${c.deliveries===2?' · segunda em '+formattedDate(juiceAddDays(item.date,15)):''}`;}
function juicePlanCards(){
 if(!juicePlans.length)return '';
 return `<section class="juicePlans"><div class="sectionHead"><h2>Meus kits de sucos</h2><a href="#sucos">Montar outro kit</a></div>${juicePlans.map(p=>{
 const dates=p.status==='Ativa'?`<strong>Próxima entrega: ${formattedDate(p.date)}</strong>${p.juice.deliveries===2?`<span>Outra entrega em ${formattedDate(juiceAddDays(p.date,15))}</span>`:''}`:p.status==='Pausada'?'Plano pausado. Entregas de teste suspensas.':'Plano cancelado. Sem novas entregas de teste.';
 const actions=p.status!=='Cancelada'?`<button class="secondary" data-juice-edit="${p.id}">Editar kit</button><button class="secondary" data-juice-pause="${p.id}">${p.status==='Ativa'?'Pausar':'Reativar'}</button>${p.status==='Ativa'?`<button class="secondary" data-juice-skip="${p.id}">Adiar ${juiceFrequencies[p.juice.frequency].interval} dias</button>`:''}<button class="mini" data-juice-cancel="${p.id}">Cancelar plano</button>`:'<a class="primary" href="#sucos">Montar novo plano</a>';
 return `<article class="panel juicePlan"><span class="tag">${p.status} · demonstração</span><h3>${escapeHtml(p.name)}</h3><p>${p.juice.totalCups} preparos por ciclo · ${p.juice.deliveries} ${p.juice.deliveries===1?'entrega':'entregas'}</p><p>${money(p.price+p.juice.deliveries*storeDelivery.fee)} por ciclo, com frete</p><div class="juicePlanDates">${dates}</div><div class="choices">${actions}</div></article>`;
 }).join('')}<p class="notice">Planos de teste salvos neste navegador. Nenhuma assinatura é cobrada automaticamente.</p></section>`;
}
app.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 if(b.dataset.juiceFrequency){juiceDraft.frequency=b.dataset.juiceFrequency;document.querySelectorAll('[data-juice-frequency]').forEach(el=>{const active=el.dataset.juiceFrequency===juiceDraft.frequency;el.classList.toggle('active',active);el.setAttribute('aria-pressed',active);});renderJuiceSummary();}
 if(b.dataset.juiceCups){juiceDraft.cups=Math.max(1,Math.min(4,juiceDraft.cups+Number(b.dataset.juiceCups)));document.querySelector('#juiceCups').textContent=juiceDraft.cups;renderJuiceSummary();}
 if(b.dataset.juiceFlavor){const id=b.dataset.juiceFlavor;juiceDraft.flavors=juiceDraft.flavors.includes(id)?juiceDraft.flavors.filter(v=>v!==id):[...juiceDraft.flavors,id];const active=juiceDraft.flavors.includes(id);b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);b.querySelector('.juiceCheck').textContent=active?'✓':'+';renderJuiceSummary();}
 if(b.hasAttribute('data-juice-add'))addJuiceKit();
 const id=b.dataset.juiceEdit||b.dataset.juicePause||b.dataset.juiceSkip||b.dataset.juiceCancel;
 if(!id)return;const p=juicePlans.find(plan=>plan.id===id);if(!p)return;
 if(b.dataset.juiceEdit){editingJuicePlan=p.id;juiceDraft={frequency:p.juice.frequency,cups:p.juice.cups,flavors:[...p.juice.flavors],date:p.date<futureDate(1)?futureDate(2):p.date};location.hash='sucos';}
 if(b.dataset.juicePause){p.status=p.status==='Ativa'?'Pausada':'Ativa';if(p.status==='Ativa'&&p.date<futureDate(1))p.date=futureDate(2);p.juice.date=p.date;persist();showSubscription();}
 if(b.dataset.juiceSkip){p.date=juiceAddDays(p.date,juiceFrequencies[p.juice.frequency].interval);p.juice.date=p.date;persist();showSubscription();toast('Calendário de entregas de teste adiado');}
 if(b.dataset.juiceCancel){openModal('<h2>Cancelar este plano?</h2><p>As próximas entregas de teste deste kit serão canceladas.</p><button class="primary wide" id="cancelJuicePlan">Confirmar cancelamento</button>');document.querySelector('#cancelJuicePlan').onclick=()=>{p.status='Cancelada';persist();modal.close();showSubscription();};}
});
