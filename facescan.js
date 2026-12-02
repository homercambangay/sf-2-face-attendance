(function(){
var FK='sf2_faces',SK='sf2_scan',MAXF=5,MINF=3,TH=.5,cam=null,run=false,ready=false,fm=null,last=[],pend=[],front=true,hits={},st,F;
function $q(id){return document.getElementById(id)}
function lf(){try{return JSON.parse(localStorage.getItem(FK)||'{}')}catch(e){return {}}}
function sf(){try{localStorage.setItem(FK,JSON.stringify(F))}catch(e){alert('Storage is full. Save a backup and delete unused data.')}}
function ls(){try{st=JSON.parse(localStorage.getItem(SK))}catch(e){st=null}}
function ss(){try{localStorage.setItem(SK,JSON.stringify(st))}catch(e){}}
function td(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function named(){return S.p.filter(function(p){return p.name.trim()})}
function actv(p,ds){if(!p.dt)return true;if(p.rm==='TO'||p.rm.slice(0,3)==='DO:')return ds<p.dt;if(p.rm==='TI'||p.rm==='LE')return ds>=p.dt;return true}
function roster(){return named().filter(function(p){return actv(p,st.date)})}
function pnm(id){var p=S.p.filter(function(x){return x.id==id})[0];return p?p.name.trim():''}
// ---------- UI ----------
var css='#fs{display:none;position:fixed;inset:0;z-index:90;background:#0b1730;color:#e8f0ff;overflow:auto;padding:10px;font-family:system-ui,sans-serif}#fs.show{display:block}#fs *{box-sizing:border-box}'
+'#fs .w{max-width:560px;margin:auto}#fs h2{margin:0;font-size:18px}#fs .hd{display:flex;align-items:center;gap:8px;margin-bottom:8px}#fs .hd h2{flex:1}'
+'#fs button,#fs select,#fs input{font:inherit;border:0;border-radius:9px;padding:9px 12px;color:#fff}#fs select,#fs input{background:#14305f;width:100%}'
+'#fs .r{display:flex;gap:7px;margin:7px 0}#fs .r>*{flex:1}.fb1{background:#1f6bff}.fb2{background:#7c3aed}.fb3{background:#1f9d55}.fb4{background:#475569}.fb5{background:#d6264a}'
+'#fs .cam{position:relative;border:3px solid #2be66b;border-radius:14px;overflow:hidden;background:#000;aspect-ratio:4/3}#fs video{width:100%;height:100%;object-fit:cover}'
+'#fs .tag{position:absolute;top:8px;left:50%;transform:translateX(-50%);padding:4px 12px;border-radius:8px;background:#b45309;font-size:14px;white-space:nowrap}'
+'#fs .lb{position:absolute;left:8px;right:8px;bottom:8px;background:rgba(8,60,30,.88);border:2px solid #2be66b;border-radius:10px;padding:6px;text-align:center}'
+'#fs .tb{display:flex;gap:6px;margin:8px 0}#fs .tb button{flex:1;background:#14305f}#fs .tb .on{background:#1f6bff}'
+'#fs .cd{background:#10254d;border-radius:12px;padding:10px;margin:8px 0}#fs .ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}'
+'#fs .ch span{padding:5px 9px;border-radius:14px;font-size:13px;background:#14305f}#fs .ch .p{background:#16803c}#fs .ch .u{border:1px dashed #64748b}'
+'#fs small{color:#9db4d8}#fs .bad{color:#ff8aa0}';
var h='<div class="w"><div class="hd"><h2>&#128247; Face Scan Attendance</h2><button class="fb4" id="fsx">Close</button></div>'
+'<div class="r"><div><small>Date</small><input type="date" id="fsd"></div><div><small>Session</small><select id="fss"><option value="am">Morning (AM)</option><option value="pm">Afternoon (PM)</option></select></div></div>'
+'<div class="cam"><video id="fsv" autoplay playsinline muted></video><div class="tag" id="fst">Camera off</div><div class="lb" id="fsl">Press Start Camera</div></div>'
+'<div class="r"><button class="fb1" id="fsgo">Start Camera</button><button class="fb4" id="fsfl">Flip</button><button class="fb2" id="fsno">Stop</button></div>'
+'<div class="tb"><button class="on" data-m="s">Scan</button><button data-m="e">Enroll Faces</button></div>'
+'<div id="fsS"><div class="cd"><b>Present (<span id="fsn">0</span>)</b><div class="ch" id="fsp"></div></div>'
+'<div class="cd"><b>Not yet scanned (<span id="fsm">0</span>)</b> <small>tap a name to mark present by hand</small><div class="ch" id="fsu"></div></div>'
+'<div class="r"><button class="fb3" id="fsfin">Finish &amp; mark absent (&#10007;)</button></div><div class="r"><button class="fb5" id="fsrs">Clear this scan</button></div>'
+'<small>Scanned pupils stay blank (present). Everyone left in the not-scanned list gets &#10007; in the chosen AM/PM box of the SF2 form.</small></div>'
+'<div id="fsE" style="display:none"><div class="cd"><b>Enroll a pupil&#39;s face</b><select id="fsw" style="margin-top:6px"></select>'
+'<div class="r"><button class="fb1" id="fscap">Capture (0/'+MINF+')</button><button class="fb3" id="fssv">Save face</button></div>'
+'<small>Pupil faces the camera; capture '+MINF+'&ndash;'+MAXF+' photos with slight head turns, good light.</small></div>'
+'<div class="cd"><b>Enrolled: <span id="fse">0</span> / <span id="fst2">0</span></b><div class="ch" id="fsc"></div><small>Tap an enrolled name to delete its face data.</small></div></div></div>';
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function build(){
 var s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
 var d=document.createElement('div');d.id='fs';d.className='noprint';d.innerHTML=h;document.body.appendChild(d);
 var g=document.createElement('div');g.className='grp';g.innerHTML='<span class="gl">Face Scan</span><div class="gb"><button class="b-green" id="fsopen">&#128247; Scan Attendance</button></div>';
 var gs=document.querySelector('.bar.main .groups');gs.insertBefore(g,gs.firstChild);
 $q('fsopen').onclick=open;$q('fsx').onclick=close;$q('fsgo').onclick=start;$q('fsno').onclick=stop;
 $q('fsfl').onclick=function(){front=!front;if(run){stop();start()}};
 $q('fsd').onchange=$q('fss').onchange=function(){sess(true)};
 [].forEach.call(d.querySelectorAll('.tb button'),function(b){b.onclick=function(){[].forEach.call(d.querySelectorAll('.tb button'),function(x){x.classList.toggle('on',x==b)});mode=b.dataset.m;$q('fsS').style.display=mode=='s'?'':'none';$q('fsE').style.display=mode=='e'?'':'none';draw()}});
 $q('fsu').onclick=function(e){var id=e.target.dataset.id;if(id){add(+id);draw()}};
 $q('fsp').onclick=function(e){var id=e.target.dataset.id;if(id){st.ids=st.ids.filter(function(x){return x!=id});ss();draw()}};
 $q('fscap').onclick=capture;$q('fssv').onclick=saveFace;$q('fsfin').onclick=finish;
 $q('fsrs').onclick=function(){if(confirm('Clear all scanned names for this date and session? (SF2 form is not changed.)')){st.ids=[];ss();draw()}};
 $q('fsc').onclick=function(e){var id=e.target.dataset.id;if(id&&confirm('Delete face data of '+pnm(id)+'?')){delete F[id];sf();draw()}};
}
var mode='s';
function sess(chg){var d=$q('fsd').value||td(),sv=$q('fss').value;
 if(chg||!st||st.date!==d||st.ses!==sv){if(chg||!st)st={date:d,ses:sv,ids:(st&&st.date===d&&st.ses===sv)?st.ids:[]};ss()}}
function open(){F=lf();ls();var n=new Date();
 if(!st)st={date:td(),ses:n.getHours()<12?'am':'pm',ids:[]};
 $q('fsd').value=st.date;$q('fss').value=st.ses;$q('fs').classList.add('show');draw();rebuild()}
function close(){stop();$q('fs').classList.remove('show')}
function rebuild(){var L=[];Object.keys(F).forEach(function(id){if(pnm(id)&&F[id].length)L.push(new faceapi.LabeledFaceDescriptors(String(id),F[id].map(function(a){return new Float32Array(a)})))});fm=L.length?new faceapi.FaceMatcher(L,TH):null}
function draw(){
 if(!st)return;var R=roster(),ok={};st.ids=st.ids.filter(function(id){return R.some(function(p){return p.id==id})});st.ids.forEach(function(i){ok[i]=1});
 $q('fsn').textContent=st.ids.length;$q('fsm').textContent=R.length-st.ids.length;
 $q('fsp').innerHTML=st.ids.map(function(i){return '<span class="p" data-id="'+i+'">'+esc(pnm(i))+'</span>'}).join('')||'<small>None yet</small>';
 $q('fsu').innerHTML=R.filter(function(p){return !ok[p.id]}).map(function(p){return '<span class="u" data-id="'+p.id+'">'+esc(p.name.trim())+(F[p.id]?'':' &middot; no face')+'</span>'}).join('')||'<small>Everyone scanned</small>';
 var N=named();$q('fsw').innerHTML=N.map(function(p){return '<option value="'+p.id+'">'+(F[p.id]?'\u2713 ':'')+esc(p.name.trim())+'</option>'}).join('');
 var en=N.filter(function(p){return F[p.id]&&F[p.id].length});$q('fse').textContent=en.length;$q('fst2').textContent=N.length;
 $q('fsc').innerHTML=en.map(function(p){return '<span class="p" data-id="'+p.id+'">'+esc(p.name.trim())+'</span>'}).join('')||'<small>No faces enrolled yet</small>';}
function add(id){if(st.ids.indexOf(id)<0){st.ids.push(id);ss()}}
function tag(t,l,g){$q('fst').textContent=t;$q('fsl').textContent=l;$q('fst').style.background=g?'#16a34a':'#b45309'}
async function start(){
 try{if(!ready){tag('Loading…','Loading face models…');var u='models';await Promise.all([faceapi.nets.tinyFaceDetector.loadFromUri(u),faceapi.nets.faceLandmark68Net.loadFromUri(u),faceapi.nets.faceRecognitionNet.loadFromUri(u)]);ready=true}
  if(cam)cam.getTracks().forEach(function(t){t.stop()});
  cam=await navigator.mediaDevices.getUserMedia({video:{facingMode:front?'user':'environment',width:640,height:480}});
  var v=$q('fsv');v.srcObject=cam;v.style.transform=front?'scaleX(-1)':'none';run=true;hits={};loop()}
 catch(e){tag('Error',e.message||'Camera or models could not start')}}
function stop(){run=false;if(cam)cam.getTracks().forEach(function(t){t.stop()});cam=null;$q('fsv').srcObject=null;tag('Camera off','Press Start Camera')}
async function loop(){
 if(!run)return;var v=$q('fsv');
 if(v.readyState>=2){
  last=await faceapi.detectAllFaces(v,new faceapi.TinyFaceDetectorOptions({inputSize:224,scoreThreshold:.5})).withFaceLandmarks().withFaceDescriptors();
  if(mode=='s'){var t='No face found',l='Looking for a face…',g=false;
   if(!fm&&last.length){t='No faces enrolled';l='Enroll pupil faces first'}
   else last.forEach(function(f){var m=fm.findBestMatch(f.descriptor);
    if(m.label!=='unknown'){var id=+m.label;hits[id]=(hits[id]||0)+1;if(hits[id]>=2){add(id);draw()}t='Face Recognized \u2714';l=pnm(id)+' \u00b7 Present';g=true}
    else{t='Face not recognized';l='Unknown face'}});
   tag(t,l,g)}
  else tag(last.length==1?'Ready to capture':last.length?'One face only':'No face found',pnm($q('fsw').value),last.length==1)}
 setTimeout(loop,350)}
function capture(){if(!run)return tag('Start camera','Press Start Camera first');
 if(last.length!=1)return tag('Need one face','Only one face should be in view');
 if(pend.length>=MAXF)return;pend.push(Array.prototype.map.call(last[0].descriptor,function(x){return Math.round(x*1000)/1000}));
 $q('fscap').textContent='Capture ('+pend.length+'/'+MINF+')'}
function saveFace(){var id=$q('fsw').value;if(!id)return alert('Add learner names in the SF2 form first.');
 if(pend.length<MINF)return alert('Capture at least '+MINF+' photos.');
 F[id]=pend;pend=[];sf();$q('fscap').textContent='Capture (0/'+MINF+')';rebuild();draw();alert('Face saved for '+pnm(id)+'.')}
function finish(){
 var d=st.date,dt=new Date(d+'T00:00:00'),dow=dt.getDay(),R=roster();
 if(!R.length)return alert('No learners to mark.');
 if(dow===0||dow===6)return alert('That date is a weekend. SF2 has no column for it.');
 if(!st.ids.length&&!confirm('Nobody was scanned. This will mark ALL learners absent. Continue?'))return;
 var y=dt.getFullYear(),mo=dt.getMonth(),day=dt.getDate(),k=y+'-'+pad(mo+1);
 if(k!==ym()){if(!confirm('The SF2 form is showing '+MONTHS[S.mo]+' '+S.y+'. Switch it to '+MONTHS[mo]+' '+y+'?'))return;
  S.y=y;S.mo=mo;if($q('lM')){$q('lM').value=mo;$q('lY').value=y}}
 if(isNC(day))return alert('That day is ticked as NO CLASS on the form. Untick it first.');
 var ab=0,pr=0;
 R.forEach(function(p){var key=k+'|'+p.id+'|'+day+'|'+st.ses;
  if(st.ids.indexOf(p.id)>=0){delete S.att[key];pr++}else{S.att[key]='A';ab++}});
 save();render();st.ids=[];ss();draw();
 alert('Saved to SF2 for '+d+' ('+st.ses.toUpperCase()+').\nPresent (blank): '+pr+'\nAbsent (\u2717): '+ab);close()}
// help text
try{HELP+='<div class="hs c2">FACE SCAN (camera)</div><ol><li>Tap <b>Scan Attendance</b> &gt; <b>Enroll Faces</b>. Pick a learner, capture 3\u20135 photos, tap <b>Save face</b>.</li><li>Each morning (and afternoon) choose the date and AM/PM, then tap <b>Start Camera</b>. Each learner shows to the camera.</li><li>Tap <b>Finish &amp; mark absent</b>. Scanned learners stay blank; everyone else gets \u2717.</li></ol>'}catch(e){}
build();})();
