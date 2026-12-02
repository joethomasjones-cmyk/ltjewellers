var BRANDS=["Rolex","Patek Philippe","Audemars Piguet","Omega","Cartier","Richard Mille","Vacheron Constantin","IWC","Breitling","Tudor","Hublot","Panerai","A. Lange &amp; Söhne","Jaeger-LeCoultre","Other (please specify)"];
var BOX=["Full set (box and papers)","Box only","Papers only","Watch only"];
var CFG={
 sourcing:{btn:"Submit Sourcing Request",subj:"Watch Sourcing Request",money:"Budget",ex:""},
 selling:{btn:"Submit Watch for Valuation",subj:"Watch Sale / Part Exchange Enquiry",money:"Budget (Desired Price)",ex:'<div class="f full"><label>Service Required</label><select name="Service"><option>Sell outright</option><option>Part exchange</option></select></div><div class="f full"><label>Condition</label><select name="Condition"><option>Unworn</option><option>Excellent</option><option>Good</option><option>Fair</option></select></div>'}
};
function build(k){
 var el=document.getElementById("f-"+k);if(!el)return;
 var c=CFG[k],o=BRANDS.map(function(b){return "<option>"+b+"</option>"}).join(""),bx=BOX.map(function(b){return "<option>"+b+"</option>"}).join("");
 el.innerHTML='<form data-k="'+k+'" novalidate>'+
 '<div class="f"><label>Full Name</label><input name="Name" required autocomplete="name"></div>'+
 '<div class="f"><label>Telephone</label><input name="Telephone" type="tel" autocomplete="tel"></div>'+
 '<div class="f full"><label>Email Address</label><input name="Email" type="email" required autocomplete="email"></div>'+c.ex+
 '<div class="f"><label>Brand</label><select name="Brand" class="brand-sel" required><option value="">Select a brand</option>'+o+'</select></div>'+
 '<div class="f hide other"><label>Please Specify Brand</label><input name="Other Brand"></div>'+
 '<div class="f"><label>Model</label><input name="Model" required placeholder="e.g. Submariner Date"></div>'+
 '<div class="f"><label>Box and Papers</label><select name="Box and Papers">'+bx+'</select></div>'+
 '<div class="f"><label>Year</label><input name="Year" inputmode="numeric" maxlength="4" placeholder="e.g. 2019"></div>'+
 '<div class="f"><label>'+c.money+'</label><input name="Budget" placeholder="e.g. £10,000"></div>'+
 '<div class="f full"><label>Additional Details (optional)</label><textarea name="Notes" rows="3"></textarea></div>'+
 '<input type="text" name="website" autocomplete="off" tabindex="-1" aria-hidden="true" style="position:absolute;left:-9999px"><input type="hidden" name="_timestamp"><div class="f full"><div class="cf-turnstile"></div></div><div class="f full"><button class="btn solid" type="submit">'+c.btn+'</button><p class="note" style="margin-top:14px">Your enquiry goes straight to our team and we will reply as soon as we can.</p></div></form>';
}
function buildAppt(){var el=document.getElementById("f-appt");if(!el)return;el.innerHTML='<form data-k="appt" novalidate>'+
 '<div class="f"><label>Full Name</label><input name="Name" required autocomplete="name"></div>'+
 '<div class="f"><label>Telephone</label><input name="Telephone" type="tel" autocomplete="tel"></div>'+
 '<div class="f full"><label>Email Address</label><input name="Email" type="email" required autocomplete="email"></div>'+
 '<div class="f"><label>Preferred Date</label><input name="Preferred Date" type="date"></div>'+
 '<div class="f"><label>Preferred Time</label><select name="Preferred Time"><option>Morning</option><option>Afternoon</option><option>Early evening</option></select></div>'+
 '<div class="f full"><label>Purpose of Visit</label><select name="Purpose"><option>Buying a watch</option><option>Selling a watch</option><option>Part exchange</option><option>General enquiry</option></select></div>'+
 '<div class="f full"><label>Additional Details (optional)</label><textarea name="Notes" rows="3"></textarea></div>'+
 '<input type="text" name="website" autocomplete="off" tabindex="-1" aria-hidden="true" style="position:absolute;left:-9999px"><input type="hidden" name="_timestamp"><div class="f full"><div class="cf-turnstile"></div></div><div class="f full"><button class="btn solid" type="submit">Request Appointment</button><p class="note" style="margin-top:14px">Your request goes straight to our team and we will confirm your visit shortly.</p></div></form>'}
build("sourcing");build("selling");buildAppt();
document.addEventListener("change",function(e){
 if(e.target.classList.contains("brand-sel")){var f=e.target.closest("form"),on=e.target.value.indexOf("Other")===0;f.querySelector(".other").classList.toggle("hide",!on)}
});

/* ====== FORM SETTINGS ====== */
var TS_SITEKEY="YOUR_TURNSTILE_SITE_KEY"; /* Cloudflare Turnstile site key (public) */
var EMAIL="Info@ltjewellers.com";         /* only used if automatic sending fails */
/* =========================== */
window.lxTs=function(){document.querySelectorAll(".cf-turnstile").forEach(function(el){if(!el.dataset.r&&TS_SITEKEY.indexOf("YOUR_")!==0){el.dataset.r=1;turnstile.render(el,{sitekey:TS_SITEKEY,theme:"dark"})}})};
document.querySelectorAll("input[name=_timestamp]").forEach(function(i){i.value=Date.now()});
document.addEventListener("submit",function(e){
 e.preventDefault();var f=e.target,k=f.dataset.k,note=f.querySelector(".note"),btn=f.querySelector("button");
 if(!f.Name.value||!f.Email.value||(k!=="appt"&&(!f.Brand.value||!f.Model.value))){alert("Please complete the required fields: name, email"+(k==="appt"?"":", brand and model")+".");return}
 var d=new FormData(f),body="";
 d.forEach(function(v,n){if(["website","_timestamp","cf-turnstile-response"].indexOf(n)<0&&String(v).trim())body+=n+": "+v+"\n"});
 var subj=k==="appt"?"Showroom Appointment Request":CFG[k].subj+" - "+f.Brand.value+" "+f.Model.value;
 d.set("_subject",subj);btn.dataset.t=btn.dataset.t||btn.textContent;
 function reset(){btn.disabled=false;btn.textContent=btn.dataset.t;if(window.turnstile&&f.querySelector(".cf-turnstile").dataset.r)turnstile.reset()}
 function fallback(){location.href="mailto:"+EMAIL+"?subject="+encodeURIComponent(subj)+"&body="+encodeURIComponent(body);if(note)note.textContent="We could not send this automatically, so your email app should now open. If it does not, please email "+EMAIL+" or call 07834 641221.";reset()}
 if(TS_SITEKEY.indexOf("YOUR_")===0){fallback();return}
 btn.disabled=true;btn.textContent="Sending…";
 fetch("/api/enquiry",{method:"POST",body:d}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {s:r.status,j:j}})}).then(function(x){
  if(x.s===200&&x.j.success){f.reset();document.querySelectorAll("input[name=_timestamp]").forEach(function(i){i.value=Date.now()});reset();if(note)note.textContent="Thank you. Your enquiry has been sent and a member of our team will be in touch shortly.";return}
  if(x.s>=400&&x.s<500&&x.j.error){if(note)note.textContent=x.j.error;reset();return}
  throw 0;
 }).catch(fallback);
});

/* Old single-page links (#sourcing etc.) forward to the new pages */
(function(){var m={"#sourcing":"/sourcing/","#selling":"/selling/","#faq":"/faqs/","#contact":"/contact/"};if(m[location.hash])location.replace(m[location.hash]);})();
