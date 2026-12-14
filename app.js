const $ = id => document.getElementById(id);
const KEY='billsathi_v1';
let data=loadData(), rows=[newRow()], editingId=null;
function loadData(){try{return JSON.parse(localStorage.getItem(KEY))||{profile:{},invoices:[]}}catch(e){return {profile:{},invoices:[]}}}
function persist(){localStorage.setItem(KEY,JSON.stringify(data))}
function money(n){return 'Rs. '+Number(n||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}
function newRow(){return {name:'',qty:1,rate:0}}
function today(){return new Date().toISOString().slice(0,10)}
function nextNo(){return 'BS-'+String(data.invoices.length+1).padStart(4,'0')}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function totals(){
 const subtotal=rows.reduce((s,r)=>s+Math.max(0,+r.qty||0)*Math.max(0,+r.rate||0),0);
 let discRaw=Math.max(0,+$('discountValue').value||0);
 const discount=Math.min(subtotal,$('discountType').value==='percent'?subtotal*Math.min(100,discRaw)/100:discRaw);
 const taxable=Math.max(0,subtotal-discount), rate=Math.max(0,Math.min(100,+$('vatRate').value||0));
 const mode=$('vatMode').value;
 const vat=mode==='none'?0:mode==='inclusive'?(taxable*rate/(100+rate)):taxable*rate/100;
 const grand=mode==='inclusive'?taxable:taxable+vat;
 return {subtotal,discount,taxable,vat,grand,rate,mode};
}
function renderRows(){
 $('items').innerHTML=rows.map((r,i)=>`<div class="item" data-i="${i}">
 <div class="field"><label>Item / Description</label><input data-k="name" value="${esc(r.name)}" placeholder="Item name"></div>
 <div class="field"><label>Qty</label><input data-k="qty" type="number" min="0" step="any" value="${r.qty}"></div>
 <div class="field"><label>Rate (Rs.)</label><input data-k="rate" type="number" min="0" step="any" value="${r.rate}"></div>
 <div class="field"><label>Amount</label><input value="${money((+r.qty||0)*(+r.rate||0))}" disabled></div>
 <button class="btn danger small" data-remove="${i}" aria-label="Remove item">×</button></div>`).join('');
 $('items').querySelectorAll('input[data-k]').forEach(el=>el.addEventListener('input',e=>{const wrap=e.target.closest('.item'),i=+wrap.dataset.i;rows[i][e.target.dataset.k]=e.target.dataset.k==='name'?e.target.value:(+e.target.value||0);renderRows();updateTotals()}));
 $('items').querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{if(rows.length>1){rows.splice(+b.dataset.remove,1);renderRows();updateTotals()}}));
}
function updateTotals(){
 const t=totals();$('subtotal').textContent=money(t.subtotal);$('discountTotal').textContent='− '+money(t.discount);$('taxable').textContent=money(t.taxable);$('vatLabel').textContent=t.mode==='none'?'VAT (disabled)':`VAT (${t.rate}%)`; $('vatTotal').textContent=money(t.vat);$('grandTotal').textContent=money(t.grand);
}
function applyProfile(){
 const p=data.profile||{};$('businessTitle').textContent=p.name||'Your Business Name';
 $('businessMeta').textContent=[p.address,p.phone,p.pan?'PAN: '+p.pan:'',p.vat?'VAT: '+p.vat:''].filter(Boolean).join(' • ')||'Address • Phone • PAN/VAT';
 $('printLogo').src=p.logo||'';$('printLogo').classList.toggle('hidden',!p.logo);
 $('printSignature').src=p.signature||'';$('printSignature').classList.toggle('hidden',!p.signature);
 ['Name','Address','Phone','Email','Pan','Vat'].forEach(k=>{$('shop'+k).value=p[k.toLowerCase()]||''});
 $('logoPreview').innerHTML=p.logo?`<img src="${p.logo}" alt="Logo">`:'No logo uploaded';
 $('signaturePreview').innerHTML=p.signature?`<img src="${p.signature}" alt="Signature">`:'No signature uploaded';
}
function showTab(id){document.querySelectorAll('main>section').forEach(s=>s.classList.add('hidden'));$(id).classList.remove('hidden');document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===id));if(id==='dashboard')dashboard();if(id==='history')history()}
document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.tab)));
['discountType','discountValue','vatRate','vatMode'].forEach(id=>$(id).addEventListener('input',updateTotals));
$('addItem').onclick=()=>{rows.push(newRow());renderRows();updateTotals()};
$('invoiceDate').textContent=today();$('invoiceNo').textContent=nextNo();
$('saveBill').onclick=()=>{
 const t=totals();if(!rows.some(r=>r.name.trim()&&r.qty>0)){alert('Please add at least one item with a name and quantity.');return}
 const invoice={id:editingId||('id-'+Date.now()),number:$('invoiceNo').textContent,date:$('invoiceDate').textContent,customer:$('customerName').value,phone:$('customerPhone').value,items:rows.map(r=>({...r})),discountType:$('discountType').value,discountValue:+$('discountValue').value||0,vatRate:+$('vatRate').value||0,vatMode:$('vatMode').value,totals:t};
 const idx=data.invoices.findIndex(x=>x.id===invoice.id);if(idx>=0)data.invoices[idx]=invoice;else data.invoices.unshift(invoice);
 persist();alert('Bill saved on this device.');editingId=null;dashboard();history();newBill();
};
$('printBill').onclick=()=>{const t=totals();$('printItems').innerHTML='<table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr><th align="left">Item</th><th>Qty</th><th>Rate</th><th align="right">Amount</th></tr></thead><tbody>'+rows.map(r=>`<tr><td style="padding:6px 2px;border-bottom:1px solid #ddd">${esc(r.name)}</td><td align="center">${r.qty}</td><td align="center">${money(r.rate)}</td><td align="right">${money(r.qty*r.rate)}</td></tr>`).join('')+'</tbody></table>';window.print()};
function newBill(){rows=[newRow()];editingId=null;$('customerName').value='';$('customerPhone').value='';$('discountValue').value=0;$('discountType').value='amount';$('vatRate').value=13;$('vatMode').value='exclusive';$('invoiceDate').textContent=today();$('invoiceNo').textContent=nextNo();renderRows();updateTotals()}
$('resetBill').onclick=newBill;
function dashboard(){const inv=data.invoices;const sales=inv.reduce((s,x)=>s+(x.totals?.grand||0),0);$('statBills').textContent=inv.length;$('statSales').textContent=money(sales);$('statToday').textContent=inv.filter(x=>x.date===today()).length}
function history(){const list=$('historyList');if(!data.invoices.length){list.innerHTML='<p class="muted">No saved bills yet.</p>';return}list.innerHTML=data.invoices.map(x=>`<div class="invoice-card"><div><strong>${esc(x.number)} • ${esc(x.customer||'Walk-in customer')}</strong><span class="muted">${esc(x.date)} · ${x.items.length} items</span></div><div style="text-align:right"><strong>${money(x.totals.grand)}</strong><button class="btn secondary small" data-open="${esc(x.id)}">View</button> <button class="btn danger small" data-del="${esc(x.id)}">Delete</button></div></div>`).join('');
 list.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openInvoice(b.dataset.open));list.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('Delete this bill?')){data.invoices=data.invoices.filter(x=>x.id!==b.dataset.del);persist();history();dashboard()}})
}
function openInvoice(id){const x=data.invoices.find(i=>i.id===id);if(!x)return;rows=x.items.map(r=>({...r}));editingId=x.id;$('invoiceNo').textContent=x.number;$('invoiceDate').textContent=x.date;$('customerName').value=x.customer||'';$('customerPhone').value=x.phone||'';$('discountType').value=x.discountType;$('discountValue').value=x.discountValue;$('vatRate').value=x.vatRate;$('vatMode').value=x.vatMode;renderRows();updateTotals();showTab('billPanel')}
$('saveProfile').onclick=()=>{const p=data.profile||{};Object.assign(p,{name:$('shopName').value,address:$('shopAddress').value,phone:$('shopPhone').value,email:$('shopEmail').value,pan:$('shopPan').value,vat:$('shopVat').value});data.profile=p;persist();applyProfile();alert('Business profile saved.')};
function readImage(input,key){input.addEventListener('change',()=>{const f=input.files[0];if(!f)return;if(f.size>1200000){alert('Please choose an image smaller than 1.2 MB.');input.value='';return}const reader=new FileReader();reader.onload=()=>{data.profile=data.profile||{};data.profile[key]=reader.result;persist();applyProfile()};reader.readAsDataURL(f)})}
readImage($('shopLogo'),'logo');readImage($('shopSignature'),'signature');
$('exportData').onclick=()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='billsathi-backup.json';a.click();URL.revokeObjectURL(a.href)};
$('importData').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.invoices)||!d.profile)throw Error();data=d;persist();applyProfile();history();dashboard();alert('Backup imported.')}catch(_){alert('Invalid BillSathi backup file.')}};r.readAsText(f)};
applyProfile();renderRows();updateTotals();dashboard();
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
