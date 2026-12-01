const app = document.querySelector('#app');
const modal = document.querySelector('#modal');
const money = value => value.toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
let saved = {};
try { saved = JSON.parse(localStorage.getItem('a-feira-demo') || '{}'); } catch {}
let cart = saved.cart || [];
let orders = saved.orders || [];
let subscription = saved.subscription || null;
let address = saved.address || 'Jundiaí, SP';
let products = [];
let category = 'Todos';
let search = '';
const storeDelivery = {name:'A Feira', time:'Hoje, 14h–16h', fee:6.9};
const baskets = [
 {name:'Cesta de Frutas',description:'Uma seleção colorida para a sua semana.',price:49.9,items:['Banana prata · 1 kg','Maçã · 4 unidades','Mamão · 1 unidade','Laranja · 4 unidades','Uva · 500 g']},
 {name:'Cesta Café da Manhã',description:'Para começar o dia com tempo e sabor.',price:79.9,items:['Pães · 4 unidades','Café moído · 250 g','Suco de laranja · 1 litro','Banana · 4 unidades','Mamão · 1 unidade']},
 {name:'Cesta do Dia',description:'Frutas, folhas e legumes para sua rotina.',price:59.9,items:['Tomate · 1 kg','Alface · 1 unidade','Cenoura · 500 g','Banana · 1 kg','Laranja · 1 kg']}
];
function persist() {
 localStorage.setItem('a-feira-demo', JSON.stringify({cart,orders,subscription,address,juicePlans}));
 document.querySelector('#count').textContent = cart.length;
 document.querySelector('#addressButton strong').textContent = address;
}
function toast(message) {
 const box = document.querySelector('#toast'); box.textContent = message; box.style.display = 'block';
 clearTimeout(toast.timer); toast.timer = setTimeout(() => box.style.display='none',3200);
}
function photo(product) {
 const image = product.image;
 return `<div class="photo" role="img" aria-label="${escapeHtml(product.name)}" style="background-image:url('${image.url}');background-size:${image.cols*100}% ${image.rows*100}%;background-position:${image.x/(image.cols-1)*100}% ${image.y/(image.rows-1)*100}%"></div>`;
}
function productQuantity(index) {
 return cart.filter(item => item.product === index).reduce((sum,item) => sum + item.qty,0);
}
function quantityControl(index) {
 const product = products[index];
 const quantity = productQuantity(index);
 const name = escapeHtml(product.name);
 if (!quantity) return `<button class="addProductButton" data-quick-add="${index}" aria-label="Adicionar ${name}"><span aria-hidden="true">+</span> Adicionar</button>`;
 return `<div class="cardStepper"><button data-quick-minus="${index}" aria-label="Diminuir ${name}">−</button><output aria-live="polite">${quantity.toLocaleString('pt-BR')} <small>${product.unit==='kg'?'kg':product.unit.startsWith('bandeja')?'bdj':'un.'}</small></output><button data-quick-add="${index}" aria-label="Aumentar ${name}">+</button></div>`;
}
function refreshQuantityControls(index, focusAction) {
 document.querySelectorAll(`[data-controls="${index}"]`).forEach(control => control.innerHTML = quantityControl(index));
 const selector = productQuantity(index) ? `[data-quick-${focusAction}="${index}"]` : `[data-quick-add="${index}"]`;
 document.querySelector(selector)?.focus({preventScroll:true});
}
function quickQuantity(index, direction) {
 const product = products[index];
 const step = product.unit === 'kg' ? 0.5 : 1;
 const matching = cart.filter(item => item.product === index);
 const item = matching.at(-1);
 if (direction > 0 && !item) {
 cart.push({id:crypto.randomUUID(),product:index,name:product.name,price:product.price,qty:1,unit:product.unit,vendor:0,ripeness:'No ponto',replacement:'Me consultar antes de trocar'});
 toast(`${product.name} adicionado à sacola`);
 } else if (item) {
 item.qty = Math.max(0, item.qty + direction * step);
 if (!item.qty) cart = cart.filter(entry => entry.id !== item.id);
 }
 persist();
 refreshQuantityControls(index, direction > 0 ? 'add' : 'minus');
}
function productCard(product,index) {
 return `<article class="product"><button class="productDetails" data-product="${index}" aria-label="Ver detalhes de ${escapeHtml(product.name)}">${photo(product)}<h3>${product.name}</h3></button><div class="productInfo"><small>${product.unit}</small><span class="price">${money(product.price)}</span><div data-controls="${index}">${quantityControl(index)}</div></div></article>`;
}
function seasonalSelection() {
 return `<div class="sectionHead"><h2>Seleção A Feira</h2><a href="#produtos">Ver produtos</a></div><div class="selectionCard"><div class="editorial tile3"></div><div><h3>Mais cor para a sua semana.</h3><p>Frutas, folhas e legumes para montar sua feira.</p><a class="primary" href="#produtos">Escolher produtos</a></div></div>`;
}
function showProducts() {
 app.innerHTML = `<div class="intro"><h1>Escolha seus fresquinhos.</h1><p>Monte sua sacola com A Feira.</p></div><div class="search"><span>⌕</span><input id="catalogSearch" aria-label="Buscar produtos" placeholder="Qual produto você procura?" value="${escapeHtml(search)}"></div><div class="categories">${['Todos','Frutas','Legumes','Folhas'].map(name=>`<button class="chip ${category===name?'active':''}" data-category="${name}">${name}</button>`).join('')}</div><div id="products">${productGrid()}</div>`;
 document.querySelector('#catalogSearch').oninput = event => {search=event.target.value;document.querySelector('#products').innerHTML=productGrid();};
}
function productGrid() {
 const filtered = products.map((product,index)=>({product,index})).filter(({product}) => (!search || product.name.toLowerCase().includes(search.toLowerCase())) && (category==='Todos' || product.category===category));
 return filtered.length ? `<div class="grid">${filtered.map(({product,index})=>productCard(product,index)).join('')}</div>` : '<div class="empty">Nenhum produto encontrado. Experimente outro nome.</div>';
}
function home() {
 app.innerHTML = `<div class="deliveryRow"><button id="homeAddress">⌖ <strong>${escapeHtml(address)}</strong>⌄</button><span>Entrega agendada</span></div><div class="search"><span>⌕</span><input id="search" aria-label="Buscar produtos" placeholder="O que vai na sua feira?" value="${escapeHtml(search)}"></div><section class="seasonHero"><div class="heroPhoto editorial tile0"></div><div class="shade"></div><div class="canopy"><i></i><i></i><i></i></div><div class="seasonText"><span>Direto de quem cultiva</span><h1>Da estação,<br>mais fresquinho<br>e saboroso.</h1><a href="#produtos" class="sunButton">Escolher produtos</a></div><div class="heroDots"><b></b><i></i><i></i></div></section><div class="sectionHead"><h2>O que vai na sua feira?</h2></div><div class="visualCategories">${[['Frutas',0],['Folhas',4],['Legumes',2],['Todos',5]].map(([name,index])=>`<button data-category="${name}" class="visualCategory ${category===name?'active':''}">${photo(products[index])}<span>${name==='Todos'?'Ver tudo':name}</span></button>`).join('')}</div><div class="sectionHead"><h2>Destaques da feira</h2><a href="#cestas">Ver cestas</a></div><div class="featureTiles"><button data-category="Folhas" class="featureTile leaves"><div><small>Para o seu dia</small><h3>Verde que<br>faz bem.</h3><span>Explorar folhas</span></div>${photo(products[4])}</button><button data-basket="0" class="featureTile fruit"><div><small>Do seu jeito</small><h3>Sua cesta,<br>todo mês.</h3><span>Escolher cesta</span></div>${photo(products[1])}</button></div><div class="sectionHead"><h2>${category==='Todos'?'Fresquinhos para você':category}</h2><small>Selecionados para você</small></div><div id="products">${productGrid()}</div>${juiceHomePromo()}${seasonalSelection()}<div class="basketInvite"><div class="editorial tile1"></div><div><small>Um bom começo de dia</small><h3>Café da manhã<br>com gosto de cuidado.</h3><button data-basket="1" class="primary">Conhecer a cesta</button></div></div>`;
 document.querySelector('#homeAddress').onclick=editAddress;
 document.querySelector('#search').oninput = event => {search=event.target.value;document.querySelector('#products').innerHTML=productGrid();if(search)document.querySelector('#products').scrollIntoView({block:'nearest',behavior:'smooth'});};
}
function showProduct(index) {
 const product = products[index];
 openModal(`${photo(product)}<h2>${product.name}</h2><p class="muted">A Feira · ${money(product.price)} / ${product.unit}</p><label>Como você prefere?</label><div class="choices" id="ripeness"><button class="choice active">Para comer hoje</button><button class="choice">Para a semana</button><button class="choice">Metade de cada</button></div><label for="quantity">Quantidade (${product.unit})</label><input id="quantity" type="number" min="${product.unit==='kg'?0.5:1}" step="${product.unit==='kg'?0.5:1}" value="1"><label for="replacement">Se faltar este produto</label><select id="replacement"><option>Me consultar antes de trocar</option><option>Aceito similar no mesmo valor</option><option>Retirar e reembolsar o item</option></select><button class="primary coral wide" id="addProduct">Adicionar à sacola · ${money(product.price)}</button>`);
 document.querySelector('#ripeness').onclick = event => {if(event.target.tagName==='BUTTON'){document.querySelectorAll('#ripeness button').forEach(button=>button.classList.remove('active'));event.target.classList.add('active');}};
 const update = () => {document.querySelector('#addProduct').textContent='Adicionar à sacola · '+money(product.price*Number(document.querySelector('#quantity').value));};
 document.querySelector('#quantity').oninput=update;
 document.querySelector('#addProduct').onclick = () => {
 const qty=Number(document.querySelector('#quantity').value);if(!Number.isFinite(qty)||qty<=0||!document.querySelector('#quantity').checkValidity()){toast('Informe uma quantidade maior que zero.');return;}
 
 cart.push({id:crypto.randomUUID(),product:index,name:product.name,price:product.price,qty,unit:product.unit,vendor:0,ripeness:document.querySelector('#ripeness .active').textContent,replacement:document.querySelector('#replacement').value});persist();modal.close();refreshQuantityControls(index,'add');toast('Adicionado à sua sacola');
 };
}
function showBaskets() {
 app.innerHTML=`<div class="intro"><span class="eyebrow">Cuidado que chega em casa</span><h1>Cestas para cada momento.</h1><p>Compre uma vez ou receba todo mês. Você escolhe o que combina com a sua rotina.</p></div><div class="basketGrid">${baskets.map((basket,index)=>`<article class="basket"><div class="basketImage editorial tile${[2,1,3][index]}"></div><div class="basketContent"><small>A Feira</small><h2>${basket.name}</h2><p>${basket.description}</p><span class="price">${money(basket.price)}</span><small> / cesta</small><button class="primary" data-basket="${index}">Escolher esta cesta</button></div></article>`).join('')}</div><p class="notice">As imagens ilustram o estilo das cestas. Confira os itens e quantidades ao escolher.</p><div class="banner"><div><h2>Já tem uma cesta mensal?</h2><p>Cuide da próxima entrega e dos seus favoritos.</p></div><a class="primary" href="#assinatura">Minha cesta</a></div>`;
}
function showBasket(index) {
 const basket=baskets[index];
 openModal(`<div class="basketImage editorial tile${[2,1,3][index]}"></div><h2>${basket.name}</h2><p>${basket.description}</p><strong>O que vem na cesta</strong><div class="stack" style="margin-top:12px">${basket.items.map((item,i)=>`<label style="margin:0;font-weight:400"><input type="checkbox" data-item="${i}" checked> ${item}</label>`).join('')}</div><p class="muted">Desmarque itens que prefere não receber. O valor desta cesta é fixo.</p><label>Como quer receber?</label><div class="choices" id="frequency"><button class="choice active" data-monthly="false">Comprar uma vez</button><button class="choice" data-monthly="true">Todo mês</button></div><label for="deliveryDate">Data da primeira entrega</label><input type="date" id="deliveryDate" value="${futureDate(2)}" min="${futureDate(1)}"><p class="notice">${money(basket.price)} por cesta + ${money(storeDelivery.fee)} de frete por entrega. Recorrência no mesmo dia de cada mês. Você pode pular, pausar ou cancelar.</p><button class="primary coral wide" id="addBasket">Adicionar cesta à sacola</button>`);
 document.querySelector('#frequency').onclick=event=>{if(event.target.tagName==='BUTTON'){document.querySelectorAll('#frequency button').forEach(button=>button.classList.remove('active'));event.target.classList.add('active');}};
 document.querySelector('#addBasket').onclick=()=>{
 const selected=[...document.querySelectorAll('[data-item]:checked')].map(box=>basket.items[Number(box.dataset.item)]);
 const date=document.querySelector('#deliveryDate').value;if(!selected.length||!date||date<futureDate(1)){toast('Escolha pelo menos um item e uma data futura.');return;}
 const monthly=document.querySelector('#frequency .active').dataset.monthly==='true';
 cart.push({id:crypto.randomUUID(),name:basket.name,price:basket.price,qty:1,unit:'cesta',vendor:0,basket:index,items:selected,monthly,date});persist();modal.close();location.hash='sacola';
 };
}
function futureDate(days){const date=new Date();date.setDate(date.getDate()+days);return date.toISOString().slice(0,10);}
function formattedDate(date){return new Date(date+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long'});}
function nextMonth(date){const source=new Date(date+'T12:00:00');const day=source.getDate();source.setDate(1);source.setMonth(source.getMonth()+1);source.setDate(Math.min(day,new Date(source.getFullYear(),source.getMonth()+1,0).getDate()));return source.toISOString().slice(0,10);}
function showCart(){
 if(!cart.length){app.innerHTML='<div class="empty"><h1>Sua feira começa aqui.</h1><p>Escolha os produtos ou uma cesta para preencher sua sacola.</p><a class="primary" href="#inicio">Explorar a feira</a></div>';return;}
 const subtotal=cart.reduce((sum,item)=>sum+item.price*item.qty,0);const shipping=juiceCartShipping();
 app.innerHTML=`<div class="sectionHead"><h1>Sua sacola</h1><a href="#inicio">Continuar comprando</a></div><div class="split"><div><section class="panel"><h2>${storeDelivery.name}</h2><p class="muted">${cart.some(item=>item.juice)?'Kits nas datas escolhidas · fretes discriminados no resumo':storeDelivery.time+' · Frete '+money(storeDelivery.fee)}</p>${cart.map(item=>`<div class="line"><div class="row">${item.product!==undefined?photo(products[item.product]):''}<div class="details"><h3>${item.name}</h3><small>${item.ripeness||item.items.join(', ')}</small><p>${money(item.price*item.qty)} · ${item.qty} ${item.unit}</p>${item.date?`<small>${formattedDate(item.date)} · ${item.juice?juiceCartCaption(item):item.monthly?'Todo mês':'Compra única'}</small>`:''}</div><button class="mini" data-remove="${item.id}">Remover</button></div>${item.replacement?`<small>${item.replacement}</small>`:''}</div>`).join('')}</section></div><aside class="panel summary"><h2>Resumo da feira</h2><p>Produtos <strong>${money(subtotal)}</strong></p>${juiceShippingDetails()}<p>Fretes <strong>${money(shipping)}</strong></p><hr><p>Total <strong>${money(subtotal+shipping)}</strong></p><label>Entregar em</label><button class="secondary" id="changeAddress">${escapeHtml(address)}</button><p class="notice">Simulação de pedido. Os itens por kg têm valor estimado. Na operação real, o peso final será informado antes do ajuste.</p><button class="primary coral" id="checkout">Confirmar pedido de teste</button></aside></div>`;
 document.querySelector('#changeAddress').onclick=editAddress;
 document.querySelector('#checkout').onclick=()=>{
 cart.filter(item=>item.juice?.recurring).forEach(item=>juicePlans.push({...structuredClone(item),status:'Ativa'}));
 const recurring=cart.find(item=>item.monthly&&!item.juice);if(recurring){subscription={...recurring,status:'Ativa'};}
 orders.unshift({id:Date.now(),items:structuredClone(cart),total:subtotal+shipping,status:'Recebido',address});cart=[];persist();location.hash='pedidos';toast('Pedido de teste recebido!');
 };
}
function showOrders(){
 app.innerHTML=`<div class="intro"><h1>Meus pedidos</h1><p>Acompanhe sua feira e repita seus favoritos.</p></div>${orders.length?orders.map((order,index)=>`<section class="panel"><div class="row"><div><small>Pedido de teste #${String(order.id).slice(-5)}</small><h2>${order.status}</h2></div><strong>${money(order.total)}</strong></div><p>${order.items.map(item=>escapeHtml(item.name)).join(' · ')}</p><p class="muted">${escapeHtml(order.address)}</p><div class="choices"><button class="secondary" data-repeat="${index}">Repetir feira</button><button class="secondary" data-progress="${index}">Simular separação</button><button class="secondary" data-substitute="${index}">Testar item em falta</button></div></section>`).join(''):'<div class="empty"><h2>Sua primeira feira está esperando.</h2><p>Os pedidos que você testar aparecerão aqui.</p><a class="primary" href="#inicio">Começar minha feira</a></div>'}`;
}
function showSubscription(){
 const kits=juicePlanCards();
 if(!subscription){app.innerHTML=kits||'<div class="empty"><h1>Seus planos da feira.</h1><p>Escolha uma cesta mensal ou monte seu kit de sucos.</p><a class="primary" href="#sucos">Montar kit de sucos</a> <a class="secondary" href="#cestas">Ver cestas</a></div>';return;}
 app.innerHTML=`${kits}<div class="subscription"><div class="intro"><span class="eyebrow">Sua rotina mais fresca</span><h1>Minha cesta mensal</h1></div><section class="panel"><span class="tag">${subscription.status}</span><h2 style="margin-top:15px">${subscription.name}</h2><p>${money(subscription.price)} + ${money(storeDelivery.fee)} de frete por entrega</p><div class="notice">${subscription.status==='Ativa'?'Próxima entrega em '+formattedDate(subscription.date):'As próximas entregas estão '+subscription.status.toLowerCase()+'.'}</div><h3>Itens da cesta</h3><button class="mini" id="editItems">Editar itens da próxima cesta</button>${subscription.items.map(item=>`<p class="line">${item}</p>`).join('')}<label for="nextDelivery">Data da próxima entrega</label><input id="nextDelivery" type="date" min="${futureDate(1)}" value="${subscription.date}"><button class="secondary wide" id="saveDate">Salvar data</button><div class="choices" style="margin-top:20px"><button class="secondary" id="skip">Pular um mês</button><button class="secondary" id="pause">${subscription.status==='Ativa'?'Pausar':'Reativar'}</button><button class="secondary" id="cancel">Cancelar recorrência</button></div><p class="muted">Recorrência demonstrativa, salva neste navegador. Nenhuma cobrança é realizada.</p></section></div>`;
 document.querySelector('#editItems').onclick=()=>{
 const options=baskets[subscription.basket].items;
 openModal('<h2>Itens da próxima cesta</h2><p>Escolha os itens que deseja receber. O preço da cesta permanece fixo.</p>'+options.map((item,index)=>`<label><input type="checkbox" data-edit-item="${index}" ${subscription.items.includes(item)?'checked':''}> ${item}</label>`).join('')+'<button class="primary wide" id="saveItems">Salvar seleção</button>');
 document.querySelector('#saveItems').onclick=()=>{const selected=[...document.querySelectorAll('[data-edit-item]:checked')].map(input=>options[Number(input.dataset.editItem)]);if(!selected.length){toast('Escolha pelo menos um item');return;}subscription.items=selected;persist();modal.close();showSubscription();};
 };
 document.querySelector('#saveDate').onclick=()=>{const date=document.querySelector('#nextDelivery').value;if(!date||date<futureDate(1)){toast('Escolha uma data futura.');return;}subscription.date=date;persist();showSubscription();toast('Data atualizada');};
 document.querySelector('#skip').onclick=()=>{subscription.date=nextMonth(subscription.date);persist();showSubscription();toast('Entrega adiada por um mês');};
 document.querySelector('#pause').onclick=()=>{subscription.status=subscription.status==='Ativa'?'Pausada':'Ativa';persist();showSubscription();};
 document.querySelector('#cancel').onclick=()=>{openModal('<h2>Cancelar sua cesta mensal?</h2><p>As próximas entregas desta simulação serão canceladas.</p><button id="confirmCancel" class="primary wide">Confirmar cancelamento</button>');document.querySelector('#confirmCancel').onclick=()=>{subscription.status='Cancelada';persist();modal.close();showSubscription();};};
}
function openModal(html){document.querySelector('#modalBody').innerHTML=html;modal.showModal();}
function editAddress(){openModal(`<h2>Onde sua feira vai chegar?</h2><label for="address">Endereço em Jundiaí</label><input id="address" type="text" value="${escapeHtml(address)}" placeholder="Rua, número e bairro"><button class="primary wide" id="saveAddress">Usar este endereço</button>`);document.querySelector('#saveAddress').onclick=()=>{const value=document.querySelector('#address').value.trim();if(!value){toast('Informe seu endereço.');return;}address=value;persist();modal.close();if(location.hash==='#sacola')showCart();};}
function render(){
 const page=location.hash.slice(1)||'inicio';
 if(page!=='sucos')editingJuicePlan=null;
 if(page==='sucos')showJuices();else if(page==='cestas')showBaskets();else if(page==='sacola')showCart();else if(page==='pedidos')showOrders();else if(page==='assinatura')showSubscription();else if(page==='produtos'||page==='bancas')showProducts();else home();
 document.querySelectorAll('.mobileNav a').forEach(link=>link.classList.toggle('selected',link.hash==='#'+page));
 window.scrollTo(0,0);
}
app.addEventListener('click',event=>{
 const button=event.target.closest('button');if(!button)return;
 if(button.dataset.quickAdd!==undefined){quickQuantity(Number(button.dataset.quickAdd),1);return;}
 if(button.dataset.quickMinus!==undefined){quickQuantity(Number(button.dataset.quickMinus),-1);return;}
 if(button.dataset.product!==undefined)showProduct(Number(button.dataset.product));
 if(button.dataset.basket!==undefined)showBasket(Number(button.dataset.basket));
 if(button.dataset.category){category=button.dataset.category;if(location.hash==='#produtos')showProducts();else home();}
 if(button.dataset.remove){cart=cart.filter(item=>item.id!==button.dataset.remove);persist();showCart();}
 if(button.dataset.repeat!==undefined){cart=structuredClone(orders[Number(button.dataset.repeat)].items).map(item=>({...item,id:crypto.randomUUID(),vendor:0,price:item.product!==undefined?products[item.product].price:item.price,monthly:false,...(item.juice?{juice:{...item.juice,recurring:false,date:futureDate(2)}}:{}),...(item.date?{date:futureDate(2)}:{})}));persist();location.hash='sacola';}
 if(button.dataset.progress!==undefined){orders[Number(button.dataset.progress)].status='Em separação';persist();showOrders();}
 if(button.dataset.substitute!==undefined){const order=orders[Number(button.dataset.substitute)];openModal(`<h2>Um item ficou indisponível</h2><p>Para testar a conversa de substituição, A Feira propõe trocar <strong>${escapeHtml(order.items[0].name)}</strong> por uma alternativa da estação, mantendo o valor.</p><button class="primary wide" id="acceptSwap">Aceitar proposta de teste</button><button class="secondary wide" id="rejectSwap">Pedir retirada do item</button>`);document.querySelector('#acceptSwap').onclick=()=>{order.status='Troca autorizada';persist();modal.close();showOrders();};document.querySelector('#rejectSwap').onclick=()=>{order.status='Retirada solicitada';persist();modal.close();showOrders();};}
});
document.querySelector('.close').onclick=()=>modal.close();
document.querySelector('#bagButton').onclick=()=>location.hash='sacola';
document.querySelector('#addressButton').onclick=editAddress;
window.addEventListener('hashchange',()=>{modal.close();render();});
fetch('products.json').then(response=>{if(!response.ok)throw Error();return response.json();}).then(items=>{
 const prices=[7.99,8.9,6.99,9.9,4.5,4.9,8.9,9.9];
 products=items.map((item,index)=>({...item,price:prices[index],unit:index===3?'bandeja 250 g':index===4||index===7?'un.':'kg',category:index===2?'Legumes':index===4?'Folhas':'Frutas'}));
 cart = cart.map(item=>({...item,vendor:0,...(item.product!==undefined && products[item.product]?{price:products[item.product].price}:{})}));
 persist();render();
}).catch(()=>{app.innerHTML='<div class="empty">Não foi possível carregar a feira. Atualize a página para tentar novamente.</div>';});
