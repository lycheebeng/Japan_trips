/* Japan reels trip map: map, panel, trip playback, booklet, seasonal and night effects.
   The content lives in data.js; this file only draws it. */
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone=matchMedia('(max-width:900px)');
const live=$('live');
const say=t=>{live.textContent='';setTimeout(()=>{live.textContent=t},30)};

/* ---------- Icons ---------- */
const ICON={
eat:c=>`<path d="M3.5 11.5h17a8.5 7.8 0 0 1-17 0z" fill="#fff"/><path d="M8 3.5l3 6.5M13.5 3l1 7" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>`,
see:c=>`<g stroke="#fff" stroke-width="2.3" stroke-linecap="round" fill="none"><path d="M3 6.5q9 2.6 18 0"/><path d="M5.5 10.5h13"/><path d="M7.5 7.6v12M16.5 7.6v12"/></g>`,
fun:c=>`<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" fill="#fff"/>`,
season:c=>`<g fill="#fff">${[0,1,2,3,4].map(k=>{const a=(k*72-90)*Math.PI/180;return`<circle cx="${(12+4.7*Math.cos(a)).toFixed(2)}" cy="${(12+4.7*Math.sin(a)).toFixed(2)}" r="3.5"/>`}).join('')}</g><circle cx="12" cy="12" r="1.8" fill="${c}"/>`,
snow:c=>`<g stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.6 4.6L12 7l2.4-2.4M9.6 19.4L12 17l2.4 2.4"/></g>`,
stay:c=>`<path d="M3.5 11.8L12 5l8.5 6.8V20h-17z" fill="#fff"/><rect x="10" y="14" width="4" height="6" rx=".6" fill="${c}"/>`
};
const badgeSVG=(cat,c)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="21" r="17" fill="rgba(0,0,0,.22)"/><circle cx="20" cy="19.5" r="17" fill="${c}" stroke="#fff" stroke-width="2.6"/><g transform="translate(8 7.5)">${ICON[cat](c)}</g></svg>`;
const badge=(cat,extra='')=>`<svg class="badge${extra}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="var(--${cat})"/><g transform="translate(8 8)">${ICON[cat]('var(--'+cat+')')}</g></svg>`;
const uriCache=new Map();
const badgeURI=(cat,c)=>{const k=cat+c;if(!uriCache.has(k))uriCache.set(k,'image://data:image/svg+xml;charset=utf-8,'+encodeURIComponent(badgeSVG(cat,c)));return uriCache.get(k)};
const TRAIN='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z" fill="currentColor"/><rect x="5.5" y="6" width="13" height="5" rx="1" fill="var(--bg)"/><circle cx="8" cy="14.5" r="1.3" fill="var(--bg)"/><circle cx="16" cy="14.5" r="1.3" fill="var(--bg)"/><path d="M7 18l-2 3M17 18l2 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

/* ---------- Seasons ---------- */
const SEASONS={winter:{m:[12,1,2],name:'winter',tint:'#e2ecf7',sea:'#97c1e4'},spring:{m:[3,4,5],name:'spring',tint:'#f7d9e3',sea:'#a6d0ee'},summer:{m:[6,7,8],name:'summer',tint:'#c9e7bd',sea:'#8fcdea'},autumn:{m:[9,10,11],name:'autumn',tint:'#f4d2ac',sea:'#a3c8e2'}};
const seasonOf=m=>Object.values(SEASONS).find(s=>s.m.includes(m));
const FX={1:'snow',2:'snow',12:'snow',3:'petals',4:'petals',6:'fireflies',7:'fireflies',8:'fireworks',10:'leaves',11:'leaves'};

/* ---------- Colours ---------- */
let col={};
const probe=document.createElement('span');probe.style.display='none';document.body.appendChild(probe);
const readCols=()=>{for(const k of ['ink','bg','muted','eat','see','fun','season','snow','stay','ocean','ground','ground2','coast','label','relief','peak','line']){probe.style.color='var(--'+k+')';col[k]=getComputedStyle(probe).color}};
const rgb=s=>{const m=String(s).match(/[\d.]+/g)||[0,0,0];if(String(s)[0]==='#'){const h=s.slice(1);return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}return m.slice(0,3).map(Number)};
const mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return`rgb(${x.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(y[i]-v)*t)))).join(',')})`};
// alpha of a colour string (1 for hex or rgb() without alpha), and the same colour with its alpha scaled by k
const alphaOf=s=>{const m=String(s).match(/[\d.]+%?/g)||[];if(String(s)[0]==='#'||m.length<4)return 1;const a=m[3];return a.endsWith('%')?parseFloat(a)/100:parseFloat(a)};
const fade=(s,k)=>{const[r,g,b]=rgb(s);return`rgba(${r},${g},${b},${+(alphaOf(s)*k).toFixed(3)})`};
const isDark=()=>{const[r,g,b]=rgb(col.bg);return(r*.3+g*.59+b*.11)<110};
const NIGHT={ocean:'#071226',ground:'#1b2639',ground2:'#101827',coast:'#3b5888',label:'#a9bbd9',relief:'rgba(170,190,235,.12)',peak:'#8ea2c7'};
const pal=()=>{const base=S.night?{...NIGHT}:{ocean:col.ocean,ground:col.ground,ground2:col.ground2,coast:col.coast,label:col.label,relief:col.relief,peak:col.peak};
const s=S.month&&seasonOf(S.month);if(s){const dark=S.night||isDark();base.ground=mix(base.ground,s.tint,dark?.16:.62);base.ocean=mix(base.ocean,s.sea,dark?.1:.5)}return base};

/* ---------- State ---------- */
const S={month:0,cats:new Set(Object.keys(CATS)),trip:null,sel:null,tab:'trips',q:'',night:false,fx:!reduce,play:null,zoom:1};
$('sPlaces').textContent=D.length;
const inSeason=d=>!S.month||!d.m.length||d.m.includes(S.month);
const visible=d=>S.cats.has(d.c);
const tripOf=id=>TRIPS.find(t=>t.id===id);

/* ---------- Filter strips ---------- */
const monthRow=$('monthRow'),catRow=$('catRow');
// redraws replace innerHTML; put focus back on the matching control so keyboard users keep their place
const keepFocus=(box,draw)=>{const a=document.activeElement;let sel=null;if(a&&a!==box&&box.contains(a)&&a.attributes){for(const at of a.attributes)if(at.name.startsWith('data-')){sel=`[${at.name}="${CSS.escape(at.value)}"]`;break}}draw();if(sel&&!box.contains(document.activeElement)){const n=box.querySelector(sel);if(n)n.focus({preventScroll:true})}};
const drawControls=()=>keepFocus(monthRow.parentNode,()=>{
monthRow.innerHTML=['Any month',...MN].map((m,i)=>{const s=i&&seasonOf(i);return`<button class="chip" data-m="${i}" aria-pressed="${S.month===i}">${s?`<span class="sw" style="background:${s.tint}"></span>`:''}${m}</button>`}).join('');
catRow.innerHTML=Object.entries(CATS).map(([k,v])=>`<button class="chip" data-c="${k}" aria-pressed="${S.cats.has(k)}">${badge(k)}${v}</button>`).join('');
});
monthRow.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;S.month=+b.dataset.m;update(true);const n=D.filter(d=>visible(d)&&inSeason(d)).length;say(S.month?`${MN[S.month-1]}: ${n} places in season`:'All months shown')});
catRow.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const k=b.dataset.c;if(S.cats.has(k)&&S.cats.size===1){S.cats=new Set(Object.keys(CATS))}else if(S.cats.size===Object.keys(CATS).length){S.cats=new Set([k])}else{S.cats.has(k)?S.cats.delete(k):S.cats.add(k)}update();say(`${D.filter(visible).length} places shown`)});

/* ---------- Map data ---------- */
let chart=null;
const BOX=[[127.8,46.2],[146.4,30.6]];
const OTHER=['South Korea','North Korea','China','Russia','Taiwan'];
const CITY=[['Tokyo',35.68,139.69],['Osaka',34.69,135.5],['Kyoto',35.01,135.77],['Nagoya',35.18,136.91],['Sapporo',43.06,141.35],['Sendai',38.27,140.87],['Hiroshima',34.39,132.46],['Fukuoka',33.59,130.4],['Kagoshima',31.6,130.56],['Niigata',37.92,139.04],['Kanazawa',36.56,136.66],['Aomori',40.82,140.74],['Morioka',39.7,141.15],['Hakodate',41.77,140.73],['Asahikawa',43.77,142.37],['Kushiro',42.98,144.38],['Nagano',36.65,138.18],['Okayama',34.66,133.93],['Takamatsu',34.34,134.05],['Matsuyama',33.84,132.77],['Kumamoto',32.8,130.71],['Naha',26.21,127.68]];
const SEA=[['Sea of Japan',40.2,135.2],['Pacific Ocean',33.2,142.6],['Sea of Okhotsk',45.4,147.2],['East China Sea',30.4,126.8],['South Korea',36.4,127.9],['Russia',45.2,134.6]];
// mountain shading: lon, lat, half-width and half-height in degrees, strength
const RELIEF=[[137.62,36.2,.42,.62,1],[138.2,35.6,.28,.42,.9],[138.73,35.36,.2,.17,.8],[137.55,35.7,.3,.34,.7],[136.75,36.1,.22,.28,.7],[138.95,36.9,.5,.42,.8],[139.55,36.8,.35,.28,.6],[140.85,39.5,.28,1.3,.75],[140.2,38.7,.24,.65,.6],[140.62,37.35,.24,.42,.5],[140.88,40.62,.24,.2,.6],[140.05,39.1,.16,.16,.6],[142.85,43.62,.5,.4,.95],[142.78,42.75,.24,.55,.75],[140.78,42.86,.2,.17,.65],[143.3,43.9,.35,.28,.5],[135.85,34.08,.5,.38,.7],[133.4,33.75,.9,.24,.7],[132.75,35.0,.85,.22,.45],[131.15,32.85,.42,.5,.75],[130.88,31.93,.2,.18,.6],[131.25,33.1,.2,.16,.6]];
const PEAK=[['Mt Fuji, 3,776 m',35.361,138.727,1],['Kita-dake, 3,193 m',35.674,138.239],['Hotaka-dake, 3,190 m',36.289,137.648],['Ontake, 3,067 m',35.893,137.48],['Tateyama, 3,015 m',36.574,137.619],['Hakusan, 2,702 m',36.155,136.771],['Asahi-dake, 2,291 m',43.663,142.854],['Yotei-zan, 1,898 m',42.827,140.811],['Iwate-san, 2,038 m',39.852,141.001],['Chokai-san, 2,236 m',39.099,140.049],['Bandai-san, 1,816 m',37.601,140.072],['Aso, 1,592 m',32.884,131.104],['Sakurajima, 1,117 m',31.585,130.657],['Ishizuchi, 1,982 m',33.768,133.115],['Daisen, 1,729 m',35.371,133.546]];
const tripIds=()=>S.trip?new Set(tripOf(S.trip).days.flatMap(d=>d[2])):null;
const dayIds=()=>S.play?new Set(tripOf(S.trip).days[S.play.i][2]):null;
const pinData=()=>{const tids=tripIds(),now=dayIds(),big=S.zoom>=2.4;return D.filter(visible).map(d=>{const on=inSeason(d)&&(!tids||tids.has(d.id));const sel=S.sel===d.id,cur=now&&now.has(d.id);const c=col[d.c];
return{name:d.n,id:d.id,value:[d.lon,d.lat],symbol:badgeURI(d.c,c),symbolSize:sel||cur?36:(tids&&tids.has(d.id)?29:23),symbolOffset:[0,0],z:sel||cur?9:(on?5:1),
itemStyle:{opacity:on?1:.22,shadowBlur:S.night&&on?16:0,shadowColor:c},label:{show:on&&(big||sel||cur||(tids&&tids.has(d.id)&&!now))}}})};
const dayPts=t=>t.days.map(d=>{const pts=[];for(const id of d[2]){const p=byId[id];const l=pts[pts.length-1];if(!l||l[0]!==p.lon||l[1]!==p.lat)pts.push([p.lon,p.lat])}return pts});
const chain=(arr)=>{const out=[];for(const pts of arr)for(const p of pts){const l=out[out.length-1];if(!l||l[0]!==p[0]||l[1]!==p[1])out.push(p)}return out};
const routes=()=>{if(!S.trip)return{all:[],done:[],now:[]};const t=tripOf(S.trip),dp=dayPts(t),all=chain(dp);if(!S.play)return{all:[{coords:all}],done:[],now:[]};
const i=S.play.i,done=chain(dp.slice(0,i+1)),prev=chain(dp.slice(0,i)),seg=chain([prev.slice(-1),dp[i]]);return{all:[{coords:all}],done:done.length>1?[{coords:done}]:[],now:seg.length>1?[{coords:seg}]:[]}};
const TRAINPATH='path://M3 7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z';
const font='Zen Kaku Gothic New, sans-serif';
const fullOpt=()=>{const p=pal(),r=routes(),big=S.zoom>=2.4;return{backgroundColor:p.ocean,animation:false,
tooltip:{trigger:'item',confine:true,formatter:x=>x.seriesId==='pins'?esc(x.name):'',backgroundColor:col.bg,borderColor:col.line,textStyle:{color:col.ink,fontFamily:font}},
geo:{map:'jp',roam:true,boundingCoords:BOX,aspectScale:.82,scaleLimit:{min:.7,max:60},silent:true,itemStyle:{areaColor:p.ground,borderColor:mix(p.coast,p.ground,.35),borderWidth:.55},emphasis:{disabled:true},select:{disabled:true},selectedMode:false,regions:OTHER.map(n=>({name:n,itemStyle:{areaColor:p.ground2,borderColor:p.coast,borderWidth:.6}})),tooltip:{show:false}},
series:[
{id:'relief',type:'custom',coordinateSystem:'geo',silent:true,z:1,data:RELIEF,renderItem:(prm,api)=>{const c=api.coord([api.value(0),api.value(1)]);const s=api.size([api.value(2),api.value(3)],[api.value(0),api.value(1)]);const a=api.value(4)*Math.min(1,2.8/Math.max(1,S.zoom));const rx=Math.max(2,s[0]),ry=Math.max(2,s[1]);
return{type:'circle',x:c[0],y:c[1],scaleY:ry/rx,shape:{cx:0,cy:0,r:rx},style:{opacity:a,fill:new echarts.graphic.RadialGradient(.5,.5,.5,[{offset:0,color:fade(p.relief,1)},{offset:.55,color:fade(p.relief,.45)},{offset:1,color:fade(p.relief,0)}])}}}},
{id:'peaks',type:'scatter',coordinateSystem:'geo',silent:true,z:11,symbol:'triangle',symbolSize:9,itemStyle:{color:p.peak,opacity:.85},data:PEAK.map(k=>({name:k[0],value:[k[2],k[1]],label:{show:big||!!k[3]}})),label:{position:'right',distance:4,formatter:'{b}',fontSize:11,color:p.peak,textBorderColor:p.ground,textBorderWidth:2,fontFamily:font},labelLayout:{hideOverlap:true}},
{id:'cities',type:'scatter',coordinateSystem:'geo',silent:true,z:11,symbol:'circle',symbolSize:S.night?5:4,itemStyle:S.night?{color:'#ffd479',opacity:1,shadowBlur:10,shadowColor:'#ffb347'}:{color:p.label,opacity:.75,shadowBlur:0,shadowColor:'transparent'},data:CITY.map(c=>({name:c[0],value:[c[2],c[1]]})),label:{show:true,position:'bottom',distance:3,formatter:'{b}',fontSize:11,color:p.label,textBorderColor:p.ground,textBorderWidth:2,fontFamily:font},labelLayout:{hideOverlap:true}},
{id:'seas',type:'scatter',coordinateSystem:'geo',silent:true,z:0,symbolSize:0,data:SEA.map(c=>({name:c[0],value:[c[2],c[1]]})),label:{show:true,position:'inside',formatter:'{b}',fontSize:13,fontStyle:'italic',color:mix(p.coast,p.ocean,-.15),fontFamily:font}},
{id:'routeAll',type:'lines',coordinateSystem:'geo',polyline:true,silent:true,z:6,data:r.all,lineStyle:{color:col.eat,width:2.5,type:'dashed',opacity:S.play?.35:.9},effect:{show:!reduce&&!!S.trip&&!S.play,period:8,trailLength:0,symbol:'circle',symbolSize:7,color:col.eat}},
{id:'routeDone',type:'lines',coordinateSystem:'geo',polyline:true,silent:true,z:7,data:r.done,lineStyle:{color:col.eat,width:4,opacity:.95,cap:'round'}},
{id:'routeNow',type:'lines',coordinateSystem:'geo',polyline:true,silent:true,z:8,data:r.now,lineStyle:{color:col.eat,width:5,opacity:1,cap:'round',shadowBlur:S.night?12:0,shadowColor:col.eat},effect:{show:!reduce&&!!r.now.length,period:2.4,trailLength:.25,symbol:TRAINPATH,symbolSize:13,color:'#fff'}},
{id:'pins',type:'scatter',coordinateSystem:'geo',z:10,data:pinData(),cursor:'pointer',label:{position:'right',distance:6,formatter:'{b}',fontSize:12,fontWeight:700,color:S.night?'#eef3ff':col.ink,textBorderColor:S.night?'#0b1426':p.ground,textBorderWidth:3,fontFamily:font},labelLayout:{hideOverlap:true},emphasis:{scale:1.25,label:{show:true}}}
]}};
const refreshMap=()=>{writeHash();if(!chart)return;chart.setOption(fullOpt(),{lazyUpdate:true});$('mapbox').classList.toggle('night',S.night);seasonTag();fxMode()};

// month, trip and open place live in the URL so a view can be shared or reloaded
const writeHash=()=>{const h=new URLSearchParams();if(S.month)h.set('month',S.month);if(S.trip)h.set('trip',S.trip);if(S.sel)h.set('place',S.sel);const q=h.toString();history.replaceState(null,'',q?'#'+q:location.pathname+location.search)};

/* ---------- Map setup and camera ---------- */
const initMap=async()=>{const fail=()=>{$('nomap').style.display='grid';$('loading').classList.add('done')};if(!window.echarts)return fail();
try{if(!echarts.getMap('jp')){const res=await fetch('japan-geo.json');if(!res.ok)throw 0;let json;
if(res.body&&res.body.getReader){const rd=res.body.getReader(),parts=[];let got=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;$('loadTxt').textContent=`Drawing the map… ${Math.round(got/1024)} KB`}
const all=new Uint8Array(got);let o=0;for(const p of parts){all.set(p,o);o+=p.length}json=JSON.parse(new TextDecoder().decode(all))}else json=await res.json();
GEOJSON=json;AREAS=null;echarts.registerMap('jp',json)}}catch(e){return fail()}
chart=echarts.init($('map'),null,{renderer:'canvas'});chart.setOption(fullOpt());
$('loading').classList.add('done');
chart.on('click',p=>{if(p.seriesId==='pins'&&p.data)select(p.data.id,false)});
let raf=0;chart.on('georoam',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;readView()})});
new ResizeObserver(()=>{chart.resize();sizeFx()}).observe($('mapbox'));sizeFx();fxMode()};
const view=()=>{const g=chart.getOption().geo[0];return{c:g.center||[137.1,38.4],z:g.zoom||1}};
const readView=()=>{if(!chart)return;const was=S.zoom>=2.4;S.zoom=view().z;if((S.zoom>=2.4)!==was)chart.setOption({series:[{id:'pins',data:pinData()},{id:'peaks',data:PEAK.map(k=>({name:k[0],value:[k[2],k[1]],label:{show:S.zoom>=2.4||!!k[3]}}))}]},{lazyUpdate:true})};
let fly=0;
const flyTo=(c,z,ms=750)=>{if(!chart)return;cancelAnimationFrame(fly);const v=view();const c0=v.c.map(Number),z0=v.z;if(!c0[0]){chart.setOption({geo:{center:c,zoom:z}});readView();return}
if(reduce||ms===0){chart.setOption({geo:{center:c,zoom:z}});readView();return}
const t0=performance.now(),lz0=Math.log(z0),lz1=Math.log(z);const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const step=now=>{const t=Math.min(1,(now-t0)/ms),e=ease(t);chart.setOption({geo:{center:[c0[0]+(c[0]-c0[0])*e,c0[1]+(c[1]-c0[1])*e],zoom:Math.exp(lz0+(lz1-lz0)*e)}},{lazyUpdate:true,silent:true});if(t<1)fly=requestAnimationFrame(step);else readView()};fly=requestAnimationFrame(step)};
const fitZoom=(pts,minZ)=>{let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity;for(const p of pts){a=Math.min(a,p.lon);b=Math.max(b,p.lon);c=Math.min(c,p.lat);d=Math.max(d,p.lat)}return{c:[(a+b)/2,(c+d)/2],z:Math.max(minZ||1,Math.min(18.6/(b-a+.8),15.6/(d-c+.7),40))}};
const focus=(pts,minZ)=>{if(!pts.length)return;const f=fitZoom(pts,minZ);flyTo(f.c,f.z)};
const zoomBy=f=>{if(!chart)return;const v=view();const c=v.z<1.3&&f>1?[138.4,36.4]:v.c;flyTo(c,Math.max(.7,Math.min(60,v.z*f)),380)};
$('zin').onclick=()=>zoomBy(1.7);$('zout').onclick=()=>zoomBy(1/1.7);$('zall').onclick=()=>flyTo([137.1,38.4],1);
$('night').onclick=()=>{S.night=!S.night;$('night').setAttribute('aria-pressed',S.night);refreshMap();say(S.night?'Night map on':'Night map off')};
$('effects').setAttribute('aria-pressed',S.fx);
$('effects').onclick=()=>{S.fx=!S.fx;$('effects').setAttribute('aria-pressed',S.fx);fxMode();say(S.fx?'Moving effects on':'Moving effects off')};
const seasonTag=()=>{const t=$('seasonTag'),s=S.month&&seasonOf(S.month);t.classList.toggle('on',!!s);if(s)t.innerHTML=`<i style="background:${s.tint}"></i>${MN[S.month-1]}, ${s.name} colours`};

/* ---------- Place card ---------- */
const monthBar=m=>'<div class="months" aria-label="Best months">'+MN.map((x,i)=>`<i class="${!m.length||m.includes(i+1)?'y':''}" title="${x}">${x[0]}</i>`).join('')+'</div>';
const reelLinks=(arr,lbl)=>arr.map((c,i)=>`<a class="reel" href="https://www.instagram.com/${c}/" target="_blank" rel="noopener noreferrer">▶ ${lbl}${arr.length>1?' '+(i+1):''}</a>`).join('');
const placeMeta=d=>`<span class="cat">${badge(d.c)}${CATS[d.c]}</span><span>${REG[d.r]}</span><span>${d.m.length?'Best: '+d.m.map(i=>MN[i-1]).join(', '):'Good any time of year'}</span>`;
const reelsOf=d=>REEL[d.id]?reelLinks(REEL[d.id],'Watch saved reel'):'<span class="note">Added for the fireworks plan, not from a saved reel.</span>';
const card=$('card');let lastFocus=null;
const select=(id,zoom)=>{S.sel=id;const d=byId[id];if(!d){card.classList.remove('on');refreshMap();if(lastFocus&&document.contains(lastFocus))lastFocus.focus();return}
lastFocus=document.activeElement;
card.innerHTML=`<button class="x" aria-label="Close">×</button><h3>${esc(d.n)}</h3><div class="meta">${placeMeta(d)}</div><p>${esc(d.t)}</p>${monthBar(d.m)}<div class="reels">${reelsOf(d)}</div>`;
card.classList.add('on');card.querySelector('.x').onclick=()=>select(null);
if(zoom&&chart){const v=view();flyTo([d.lon,d.lat],Math.max(v.z,d.r==='tokyo'?14:7))}
refreshMap();if(zoom){sheet('peek');$('mapbox').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}
if(zoom)setTimeout(()=>card.querySelector('.x').focus({preventScroll:true}),50)};

/* ---------- Is it on the map? search ---------- */
const norm=s=>String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff]+/g,' ').trim();
const lev1=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1};
const tripsWith=id=>TRIPS.filter(t=>t.days.some(d=>d[2].includes(id))).map(t=>t.name);
const words=s=>s.split(' ').filter(Boolean);
const IDX=D.map(d=>{const name=norm(d.n);return{d,name,nw:words(name),tw:words(norm(d.t)),rw:words(norm(REG[d.r]+' '+CATS[d.c]))}});
let GEOJSON=null,AREAS=null;
const areas=()=>{if(AREAS)return AREAS;AREAS=CITY.map(c=>({n:c[0],lon:c[2],lat:c[1]}));
if(GEOJSON)for(const f of GEOJSON.features){if(f.properties.kind!=='pref')continue;let best=null,size=-1;for(const poly of f.geometry.coordinates){const r=poly[0];let a=180,b=-180,c=90,e=-90;for(const p of r){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);e=Math.max(e,p[1])}const s=(b-a)*(e-c);if(s>size){size=s;best=[(a+b)/2,(c+e)/2]}}
AREAS.push({n:f.properties.name,ja:f.properties.ja,lon:best[0],lat:best[1],pref:true})}return AREAS};
// returns {list, fuzzy}: exact word matches first; typo-tolerant matches only when nothing matches exactly
const findPlaces=q=>{const toks=words(norm(q));if(!toks.length)return{list:[],fuzzy:false};
const run=fz=>{const out=[];for(const x of IDX){let score=0,ok=true;for(const t of toks){let s=0;
if(x.name.startsWith(t)||x.nw.some(w=>w.startsWith(t)))s=6;else if(t.length>=3&&x.name.includes(t))s=4;
else if(x.tw.some(w=>w.startsWith(t)))s=2;else if(x.rw.some(w=>w.startsWith(t)))s=1;
else if(fz&&t.length>=4&&[...x.nw,...x.tw].some(w=>w.length>=4&&lev1(w,t)))s=.5;
if(!s){ok=false;break}score+=s}if(ok)out.push({d:x.d,score})}
return out.sort((a,b)=>b.score-a.score||a.d.n.localeCompare(b.d.n)).map(o=>o.d)};
const exact=run(false);return exact.length?{list:exact,fuzzy:false}:{list:run(true),fuzzy:true}};
const findArea=q=>{const raw=q.trim(),n=norm(raw);if(n.length<3&&!/[\u3400-\u9fff]/.test(raw))return null;return areas().find(a=>{const an=norm(a.n);return(n.length>=3&&(an===n||an.startsWith(n)))||(a.ja&&raw.length>=2&&a.ja.startsWith(raw))})||null};
const near=(lon,lat,k=3)=>D.map(d=>({d,km:Math.round(Math.hypot((d.lon-lon)*Math.cos(lat*Math.PI/180),d.lat-lat)*111)})).sort((a,b)=>a.km-b.km).slice(0,k);
const fInput=$('find'),fList=$('findList');let fRes=[],fAct=-1;
const fOpt=(d,i)=>{const tr=tripsWith(d.id);return`<li role="option" id="fo${i}" data-fid="${d.id}" aria-selected="${i===fAct}">${badge(d.c)}<span><strong>${esc(d.n)}</strong><small>${CATS[d.c]} · ${REG[d.r]}${tr.length?' · in '+tr.map(esc).join(', '):''}</small></span></li>`};
const drawFind=()=>{const q=fInput.value.trim();if(!q){fList.hidden=true;fInput.setAttribute('aria-expanded','false');fInput.removeAttribute('aria-activedescendant');return}
const r=findPlaces(q);fRes=r.list.slice(0,8);let h='';const more=r.list.length>8?` (showing 8 of ${r.list.length}, type more to narrow)`:'';
if(fRes.length&&!r.fuzzy){h=`<li class="fhead" role="presentation">${r.list.length===1?'Yes, it is on the map':`Yes, ${r.list.length} places match`}${more}</li>`+fRes.map(fOpt).join('')}
else if(fRes.length){h=`<li class="fhead" role="presentation">Nothing matches “${esc(q)}” exactly. Did you mean:</li>`+fRes.map(fOpt).join('')}
else{const a=findArea(q),ns=a&&near(a.lon,a.lat),inside=ns&&ns[0].km<60;h=inside?`<li class="fhead" role="presentation">No saved place is named “${esc(q)}”, but you have places in or near ${esc(a.n)}:</li>`:`<li class="fhead no" role="presentation">Not on the map yet. None of your saved reels mention “${esc(q)}”.</li>`;
if(a){fRes=ns.map(x=>x.d);h+=(inside?'':`<li class="fsub" role="presentation">${ns[0].km>150?`Nothing saved near ${esc(a.n)}. The closest saved places`:`Closest saved places to ${esc(a.n)}`}:</li>`)+ns.map((x,i)=>fOpt(x.d,i).replace('</small>',` · about ${x.km.toLocaleString('en')} km away</small>`)).join('')}}
fList.innerHTML=h;fList.hidden=false;fInput.setAttribute('aria-expanded','true');
if(fAct>=0&&fRes[fAct])fInput.setAttribute('aria-activedescendant','fo'+fAct);else fInput.removeAttribute('aria-activedescendant')};
const pickFind=id=>{const d=byId[id];if(!d)return;if(!S.cats.has(d.c))S.cats.add(d.c);if(!inSeason(d))S.month=0;if(S.trip&&!tripsWith(id).includes(tripOf(S.trip).name)){if(S.play)stopPlay(true);S.trip=null}
fList.hidden=true;fInput.setAttribute('aria-expanded','false');update(false);select(id,true);say(`${d.n} is on the map`)};
let fTm=0;
fInput.addEventListener('input',()=>{fAct=-1;clearTimeout(fTm);fTm=setTimeout(()=>{drawFind();const q=fInput.value.trim();if(q)say(fRes.length&&!fList.querySelector('.no')?`${fRes.length} match${fRes.length>1?'es':''}`:'Not on the map yet')},120)});
fInput.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(fList.hidden)drawFind();if(!fRes.length)return;e.preventDefault();fAct=(fAct+(e.key==='ArrowDown'?1:-1)+fRes.length)%fRes.length;drawFind();const li=$('fo'+fAct);if(li)li.scrollIntoView({block:'nearest'})}
else if(e.key==='Enter'){if(fRes.length){e.preventDefault();pickFind(fRes[Math.max(0,fAct)].id)}}
else if(e.key==='Escape'){if(!fList.hidden){e.stopPropagation();fList.hidden=true;fInput.setAttribute('aria-expanded','false')}else if(fInput.value){fInput.value='';drawFind()}}});
fInput.addEventListener('focus',()=>{if(fInput.value.trim())drawFind()});
fList.addEventListener('mousedown',e=>e.preventDefault());
fList.addEventListener('click',e=>{const li=e.target.closest('[data-fid]');if(li)pickFind(li.dataset.fid)});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.find')){fList.hidden=true;fInput.setAttribute('aria-expanded','false')}});

/* ---------- Trip covers ---------- */
const COVER={
first:`<defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26407c"/><stop offset="1" stop-color="#e98a7a"/></linearGradient></defs><rect width="400" height="120" fill="url(#g1)"/><circle cx="300" cy="46" r="22" fill="#ffe0a3"/><path d="M120 120l70-62q10-8 20 0l80 62z" fill="#3b5a9a"/><path d="M174 72l16-14q10-8 20 0l16 14-8 6-8-7-8 8-8-8-8 7z" fill="#fff"/><g fill="#1b2a4f">${[[10,70],[30,52],[52,78],[70,60],[300,66],[322,48],[344,74],[366,58]].map(([x,y])=>`<rect x="${x}" y="${y}" width="18" height="${120-y}"/>`).join('')}</g><path d="M0 112q25-10 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`,
hokkaido:`<defs><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0f0"/><stop offset="1" stop-color="#e8f4fb"/></linearGradient></defs><rect width="400" height="120" fill="url(#g2)"/><path d="M0 120l80-70 50 40 60-60 80 70 50-30 80 50z" fill="#fff"/><path d="M80 50l50 40-30 30H0zM190 30l80 70-40 20h-70z" fill="#cfe2f2"/><g fill="#fff">${[[40,20],[120,30],[230,14],[330,24],[370,60],[180,60]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g><path d="M250 112h70l-8-8h-54z" fill="#e1eef8"/>`,
fireworks:`<rect width="400" height="120" fill="#0b1633"/>${[[90,40,'#ffd166'],[200,30,'#ff5a8a'],[310,44,'#4cc9f0']].map(([x,y,c])=>`<g stroke="${c}" stroke-width="2" stroke-linecap="round">${Array.from({length:12},(_,k)=>{const a=k*30*Math.PI/180;return`<path d="M${(x+8*Math.cos(a)).toFixed(1)} ${(y+8*Math.sin(a)).toFixed(1)}L${(x+24*Math.cos(a)).toFixed(1)} ${(y+24*Math.sin(a)).toFixed(1)}"/>`}).join('')}</g>`).join('')}<path d="M0 98h400v22H0z" fill="#132552"/><path d="M0 104q30-4 60 0t60 0 60 0 60 0 60 0 60 0 60 0" stroke="#ffd166" stroke-width="1.5" fill="none" opacity=".5"/><g fill="#06102a"><path d="M0 98l30-14 30 8 40-10 40 16z"/><path d="M260 98l40-12 30 6 30-10 40 16z"/></g>`,
kyushu:`<defs><linearGradient id="g4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd5a1"/><stop offset=".55" stop-color="#ffa98a"/><stop offset=".56" stop-color="#2a8bb0"/><stop offset="1" stop-color="#1b5f86"/></linearGradient></defs><rect width="400" height="120" fill="url(#g4)"/><circle cx="110" cy="58" r="18" fill="#fff3d6"/><path d="M200 66q40-30 90-6 30-14 60 6z" fill="#2b6d52"/><g transform="translate(300 64)" stroke="#e8492f" stroke-width="5" stroke-linecap="round" fill="none"><path d="M-24 0q24 6 48 0"/><path d="M-18 10h36"/><path d="M-12 2v40M12 2v40"/></g><path d="M0 92q30-6 60 0t60 0 60 0 60 0 60 0 60 0 60 0" stroke="#fff" stroke-width="1.5" fill="none" opacity=".6"/>`
};
const coverSVG=(id,cls='cover',ratio='xMidYMid slice')=>`<svg class="${cls}" viewBox="0 0 400 120" preserveAspectRatio="${ratio}" aria-hidden="true">${(COVER[id]||'').replace(/id="g(\d)"/g,`id="g$1${cls}"`).replace(/url\(#g(\d)\)/g,`url(#g$1${cls})`)}</svg>`;

/* ---------- Panel ---------- */
const pane=$('pane');
const goLine=(id,i)=>{const g=GO[id]&&GO[id].legs[i];return g?`<span class="go">${TRAIN}<span>${esc(g[0])}<em>${fare(g)}</em></span></span>`:''};
const tripHTML=()=>`<h2>Four trips from your reels</h2><p class="lead">Your saved places span the whole country, so they split best into separate trips. Tap one to draw its route.</p>`+TRIPS.map(t=>{const on=S.trip===t.id;return`<div class="trip" data-on="${on}" data-t="${t.id}">${coverSVG(t.id)}<div class="tb"><h3>${t.name}</h3><div class="when">${t.len}. ${t.when}</div><div class="acts"><button class="btn" data-trip="${t.id}" aria-pressed="${on}">${on?'Hide route':'Show route'}</button><button class="btn hot" data-playt="${t.id}">▶ Play the trip</button><button class="btn alt" data-book="${t.id}">Open as a booklet</button></div></div><ul class="days">${t.days.map((d,i)=>`<li data-day="${i}" class="${on&&S.play&&S.play.i===i?'now':''}"><b>${d[0]}</b><span>${esc(d[1])}<br>${d[2].map(id=>`<button class="lk" data-p="${id}">${esc(byId[id].n)}</button>`).join(', ')}${goLine(t.id,i)}</span></li>`).join('')}</ul>${on&&GO[t.id]?`<div class="gotot"><b>Getting around, whole trip: ¥${goTot(t.id).toLocaleString('en')}, about RM${RMY(goTot(t.id))}</b><span>${esc(GO[t.id].note)} Fares at ¥1,000 to RM25.8. Lines marked estimate are my rough figures, not checked fares.</span></div>`:''}${t.plan&&on?planHTML(t.plan):''}</div>`}).join('');
const planHTML=p=>`<div class="plan"><h4>Where to stay</h4><ul class="pl">${p.stays.map(x=>`<li><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join('')}</ul><h4>Train pass</h4><p>${esc(p.pass)}</p><h4>What to book, and when</h4><ul class="pl">${p.steps.map(x=>`<li><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join('')}</ul><h4>Budget per person</h4><table class="bud">${p.budget.map(x=>`<tr><td>${esc(x[0])}${x[2]?`<small>${esc(x[2])}</small>`:''}</td><td>RM${x[1]}</td></tr>`).join('')}<tr class="tot"><td>Total, roughly</td><td>${esc(p.total)}</td></tr></table><p class="note">${esc(p.fx)} Hotel and flight figures are estimates; seat prices are 2026’s.</p></div>`;
const placesHTML=()=>{const q=S.q.toLowerCase();let h=`<h2>All ${D.length} places</h2><input class="search" id="q" type="search" placeholder="Search places" value="${esc(S.q)}" aria-label="Search places">`;
for(const [rk,rn] of Object.entries(REG)){const list=D.filter(d=>d.r===rk&&visible(d)&&(!q||(d.n+' '+d.t).toLowerCase().includes(q)));if(!list.length)continue;
h+=`<h4><button class="lk" data-reg="${rk}">${rn}</button> <span style="color:var(--muted);font-weight:400">${list.length}</span></h4>`+list.map(d=>`<button class="item${inSeason(d)?'':' dim'}" data-p="${d.id}">${badge(d.c)}<span><strong>${esc(d.n)}</strong><small>${esc(d.t.length>96?d.t.slice(0,94).replace(/\s\S*$/,'')+'…':d.t)}</small></span><em>${d.m.length?d.m.map(i=>MN[i-1]).join(' '):'Any time'}${REEL[d.id]?'<br>▶ '+REEL[d.id].length+' reel'+(REEL[d.id].length>1?'s':''):''}</em></button>`).join('')}
return h+(h.includes('class="item')?'':'<p class="lead">No places match.</p>')};
const whenHTML=()=>`<h2>What is on, month by month</h2><p class="lead">Seasonal places from your reels. Year-round places are left out here. Dates are typical, so check this year’s before booking.</p>`+MN.map((m,i)=>{const list=D.filter(d=>d.m.length&&d.m.length<=5&&d.m.includes(i+1));return`<div class="mrow${S.month===i+1?' on':''}"><b>${m}<i style="background:${seasonOf(i+1).tint}"></i></b><div><div class="tags">${list.map(d=>`<button class="lk" data-p="${d.id}">${esc(d.n)}</button>`).join('')||'<span style="color:var(--muted)">Nothing seasonal saved; a good month for the year-round places.</span>'}</div>${BUSY[i+1]?`<span class="warn">${BUSY[i+1]}</span>`:''}</div></div>`}).join('');
const tipsHTML=()=>`<h2>Good to know</h2><p class="lead">Tips your saved reels repeat.</p><ul class="tips">${TIPS.map((t,i)=>`<li>${esc(t)} ${reelLinks(TIPREEL[i]||[],'reel')}</li>`).join('')}</ul><p class="note">Skipped as not places: a camera ad, two anime map apps, an Instagram tips reel, a Japanese lesson, souvenirs and two general scenery montages.</p>`;
const TABS=['trips','places','when','tips'];
const drawPane=()=>{const st=pane.scrollTop;for(const t of TABS){const b=$('t-'+t);b.setAttribute('aria-selected',S.tab===t);b.tabIndex=S.tab===t?0:-1}pane.setAttribute('aria-labelledby','t-'+S.tab);
keepFocus(pane,()=>{pane.innerHTML=S.tab==='trips'?tripHTML():S.tab==='places'?placesHTML():S.tab==='when'?whenHTML():tipsHTML()});pane.scrollTop=st;
const q=$('q');if(q){let tm=0;q.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{S.q=q.value;const pos=q.selectionStart;drawPane();const n=$('q');n.focus();n.setSelectionRange(pos,pos)},140)}}};
const setTab=(t,f)=>{const keep=S.tab;S.tab=t;if(keep!==t)pane.scrollTop=0;drawPane();if(f)$('t-'+t).focus()};
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('.tab');if(!b)return;setTab(b.id.slice(2));if(sheetSnap()==='peek')sheet('half')});
document.querySelector('.tabs').addEventListener('keydown',e=>{const i=TABS.indexOf(S.tab);let n=null;if(e.key==='ArrowRight')n=(i+1)%4;else if(e.key==='ArrowLeft')n=(i+3)%4;else if(e.key==='Home')n=0;else if(e.key==='End')n=3;if(n===null)return;e.preventDefault();setTab(TABS[n],true)});
const showTrip=id=>{S.trip=id;if(S.play&&S.play.trip!==id)stopPlay(true);update();if(id){const t=tripOf(id);focus([...new Set(t.days.flatMap(d=>d[2]))].map(i=>byId[i]));sheet('half');say(`${t.name} route shown`)}};
pane.addEventListener('click',e=>{const tb=e.target.closest('[data-trip]');if(tb){const id=tb.dataset.trip;showTrip(S.trip===id?null:id);return}
const pl=e.target.closest('[data-playt]');if(pl){startPlay(pl.dataset.playt);return}
const bk=e.target.closest('[data-book]');if(bk){openBook(bk.dataset.book,bk);return}
const p=e.target.closest('[data-p]');if(p){select(p.dataset.p,true);return}
const r=e.target.closest('[data-reg]');if(r){focus(D.filter(d=>d.r===r.dataset.reg));sheet('peek')}});

/* ---------- Trip playback ---------- */
const player=$('player');let timer=0;
const DAYMS=4600;
const runFare=(id,i)=>GO[id]?GO[id].legs.slice(0,i+1).reduce((a,g)=>a+g[1],0):0;
const drawPlayer=()=>{if(!S.play){player.classList.remove('on');$('mapbox').classList.remove('playing');return}
const t=tripOf(S.trip),i=S.play.i,d=t.days[i],n=t.days.length,run=runFare(t.id,i);
player.innerHTML=`<div class="ph"><strong>${esc(t.name)}: day ${i+1} of ${n}</strong><div class="ctl"><button data-pc="prev" aria-label="Previous day" ${i?'':'disabled'}>◀</button><button class="pp" data-pc="toggle" aria-label="${S.play.on?'Pause':'Play'}">${S.play.on?'❚❚':'▶'}</button><button data-pc="next" aria-label="Next day" ${i<n-1?'':'disabled'}>▶▶</button><button data-pc="stop" aria-label="Close playback">×</button></div></div>
<div class="steps" role="group" aria-label="Days">${t.days.map((x,k)=>`<button data-pd="${k}" class="${k<i?'done':k===i?'now':''}" aria-label="${esc(x[0])}" ${k===i?'aria-current="step"':''}></button>`).join('')}</div>
<div class="pday"><b>${esc(d[0])}</b><p>${esc(d[1])}<br>${d[2].map(id=>`<button class="lk" data-p="${id}">${badge(byId[id].c,' ico')}${esc(byId[id].n)}</button>`).join(', ')}</p>${goLine(t.id,i)}${GO[t.id]?`<span class="run">Fares so far: ¥${run.toLocaleString('en')} of ¥${goTot(t.id).toLocaleString('en')}, about RM${RMY(run)}</span>`:''}</div>`;
player.classList.add('on');$('mapbox').classList.add('playing')};
const goDay=(i,announce=true)=>{clearTimeout(timer);const t=tripOf(S.trip);S.play.i=Math.max(0,Math.min(t.days.length-1,i));const ids=t.days[S.play.i][2];
drawPlayer();refreshMap();
const prev=S.play.i?t.days[S.play.i-1][2].slice(-1):[];focus([...prev,...ids].map(x=>byId[x]),3);
if(S.tab==='trips'){drawPane();const li=pane.querySelector(`.trip[data-t="${t.id}"] li[data-day="${S.play.i}"]`);if(li)pane.scrollTo({top:li.offsetTop-pane.clientHeight/3,behavior:reduce?'auto':'smooth'})}
if(announce){const d=t.days[S.play.i];say(`${d[0]}. ${d[1]}`)}
if(t.id==='fireworks'&&/Sat 28/.test(t.days[S.play.i][0]))bigShow();
if(S.play.on)timer=setTimeout(()=>{if(!S.play)return;if(S.play.i<t.days.length-1)goDay(S.play.i+1);else{S.play.on=false;drawPlayer()}},DAYMS)};
const startPlay=id=>{if(S.sel)select(null);S.trip=id;S.play={trip:id,i:0,on:!reduce};S.tab='trips';sheet('peek');update();$('mapbox').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});goDay(0);setTimeout(()=>{const b=player.querySelector('.pp');if(b)b.focus({preventScroll:true})},60)};
const stopPlay=quiet=>{clearTimeout(timer);S.play=null;drawPlayer();if(!quiet){refreshMap();drawPane()}};
player.addEventListener('click',e=>{const c=e.target.closest('[data-pc]');if(c){const a=c.dataset.pc;if(a==='prev')goDay(S.play.i-1);else if(a==='next')goDay(S.play.i+1);else if(a==='stop'){stopPlay();say('Playback closed')}else{S.play.on=!S.play.on;if(S.play.on&&S.play.i>=tripOf(S.trip).days.length-1)S.play.i=-1;if(S.play.on)goDay(S.play.i+1,true);else{clearTimeout(timer);drawPlayer()}player.querySelector('.pp').focus()}return}
const d=e.target.closest('[data-pd]');if(d){goDay(+d.dataset.pd);return}
const p=e.target.closest('[data-p]');if(p){S.play.on=false;clearTimeout(timer);drawPlayer();select(p.dataset.p,false)}});

/* ---------- Booklet ---------- */
const book=$('book');let bookFrom=null;
const hasModal=typeof book.showModal==='function';
const openDlg=()=>{if(hasModal){book.showModal();return}book.classList.add('nomodal');book.setAttribute('open','')};
const closeDlg=()=>{if(hasModal){book.close();return}if(!book.hasAttribute('open'))return;book.removeAttribute('open');book.classList.remove('nomodal');book.dispatchEvent(new Event('close'))};
const bookOpen=()=>book.hasAttribute('open');
const canPrint=(()=>{try{return window.self===window.top}catch(e){return false}})();
const openBook=(id,from)=>{const t=tripOf(id);bookFrom=from;const places=[...new Set(t.days.flatMap(d=>d[2]))];
book.innerHTML=`<div class="bk-bar"><strong>${esc(t.name)}</strong>${canPrint?'<button class="btn alt" id="bkPrint">Print or save as PDF</button>':''}<button class="btn" id="bkClose">Close</button></div><div class="bk-in">
<section class="bk-cover">${coverSVG(t.id,'bkc','xMidYMid slice')}<small>Trip booklet</small><h2>${esc(t.name)}</h2><p>${esc(t.when)}</p><div class="bk-figs"><div><b>${esc(t.len)}</b><span>long</span></div><div><b>${places.length}</b><span>places</span></div>${GO[t.id]?`<div><b>¥${goTot(t.id).toLocaleString('en')}</b><span>getting around, about RM${RMY(goTot(t.id))}</span></div>`:''}</div></section>
${t.days.map((d,i)=>`<article class="bk-day"><header><b>${esc(d[0])}</b><h3>${esc(d[1])}</h3></header>${d[2].map(pid=>{const p=byId[pid];return`<div class="bk-place">${badge(p.c)}<div><h4>${esc(p.n)}</h4><div class="note" style="margin:2px 0 0">${CATS[p.c]} · ${REG[p.r]} · ${p.m.length?'Best: '+p.m.map(k=>MN[k-1]).join(', '):'Good any time of year'}</div><p>${esc(p.t)}</p>${monthBar(p.m)}<div class="reels">${reelsOf(p)}</div></div></div>`}).join('')}${goLine(t.id,i)}</article>`).join('')}
${GO[t.id]?`<section class="bk-sec"><h3>Getting around</h3><div class="gotot" style="border-top:0;padding-top:0"><b>Whole trip: ¥${goTot(t.id).toLocaleString('en')}, about RM${RMY(goTot(t.id))}</b><span>${esc(GO[t.id].note)} Fares at ¥1,000 to RM25.8. Lines marked estimate are my rough figures, not checked fares.</span></div></section>`:''}
${t.plan?`<section class="bk-sec"><h3>The plan</h3>${planHTML(t.plan)}</section>`:''}</div>`;
openDlg();book.scrollTop=0;$('bkClose').onclick=closeDlg;if($('bkPrint'))$('bkPrint').onclick=()=>{try{window.print()}catch(e){}};$('bkClose').focus()};
book.addEventListener('close',()=>{if(bookFrom&&document.contains(bookFrom))bookFrom.focus()});

/* ---------- Effects: petals, snow, leaves, fireflies, fireworks ---------- */
const fx=$('fx'),ctx=fx.getContext('2d');let W=0,H=0,DPR=1,parts=[],sparks=[],mode=null,fxRaf=0,lastBurst=0,showUntil=0;
const sizeFx=()=>{const r=$('mapbox').getBoundingClientRect();DPR=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;fx.width=W*DPR;fx.height=H*DPR;fx.style.width=W+'px';fx.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0)};
const rnd=(a,b)=>a+Math.random()*(b-a);
const spawn=m=>{const p={x:rnd(0,W),y:rnd(-H,0),s:rnd(.6,1.2),r:rnd(0,6.28),vr:rnd(-.04,.04),vx:rnd(-.3,.3),vy:rnd(.4,1.1),ph:rnd(0,6.28)};if(m==='fireflies'){p.y=rnd(0,H);p.vy=rnd(-.2,.2)}return p};
const fxMode=()=>{const want=S.fx&&!reduce?(S.trip==='fireworks'?'show':(S.month?FX[S.month]||null:null)):null;
if(want!==mode){mode=want;parts=[];if(mode&&mode!=='show'&&mode!=='fireworks'){const n=Math.round(Math.min(70,W*H/14000));for(let k=0;k<n;k++)parts.push(spawn(mode))}}
if((mode||sparks.length)&&!fxRaf&&!document.hidden)fxRaf=requestAnimationFrame(tick);if(!mode&&!sparks.length)ctx.clearRect(0,0,W,H)};
const COLS=['#ff5a5f','#ffd166','#06d6a0','#4cc9f0','#f72585','#ffffff','#ff9f1c'];
const burst=(x,y,size=1)=>{const c=COLS[Math.floor(Math.random()*COLS.length)],c2=COLS[Math.floor(Math.random()*COLS.length)],n=Math.round(46*size);for(let k=0;k<n;k++){const a=k/n*6.283+rnd(-.05,.05),v=rnd(1.4,3.2)*size;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,c:k%3?c:c2,px:x,py:y})}};
const px=(lon,lat)=>{if(!chart)return null;try{return chart.convertToPixel({geoIndex:0},[lon,lat])}catch(e){return null}};
const bigShow=()=>{showUntil=performance.now()+6000;fxMode()};
const petal=(p,t)=>{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.scale(p.s,p.s*(.6+.4*Math.sin(t/300+p.ph)));ctx.fillStyle='rgba(255,183,205,.9)';ctx.beginPath();ctx.ellipse(0,0,6,3.6,0,0,6.283);ctx.fill();ctx.fillStyle='rgba(255,140,175,.7)';ctx.beginPath();ctx.ellipse(-2,0,2,1.2,0,0,6.283);ctx.fill();ctx.restore()};
const leaf=(p)=>{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.scale(p.s,p.s);ctx.fillStyle=p.ph>3?'rgba(214,72,32,.9)':'rgba(236,150,40,.9)';ctx.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5,r=k%2?3:8;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.restore()};
const flake=(p)=>{ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.arc(p.x,p.y,2.2*p.s,0,6.283);ctx.fill()};
const fly2=(p,t)=>{const a=.5+.5*Math.sin(t/400+p.ph*3);const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,9);g.addColorStop(0,`rgba(255,240,140,${.95*a})`);g.addColorStop(1,'rgba(255,240,140,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,9,0,6.283);ctx.fill()};
const tick=t=>{fxRaf=0;ctx.clearRect(0,0,W,H);
if(mode==='petals'||mode==='leaves'||mode==='snow'){for(const p of parts){p.x+=p.vx+Math.sin(t/900+p.ph)*.5;p.y+=p.vy*(mode==='snow'?.8:1);p.r+=p.vr;if(p.y>H+12){Object.assign(p,spawn(mode));p.y=-10}if(p.x<-12)p.x=W+10;if(p.x>W+12)p.x=-10;mode==='petals'?petal(p,t):mode==='leaves'?leaf(p):flake(p)}}
else if(mode==='fireflies'){for(const p of parts){p.x+=Math.sin(t/1500+p.ph)*.35;p.y+=Math.cos(t/1700+p.ph)*.3;fly2(p,t)}}
if((mode==='show'||mode==='fireworks')&&t-lastBurst>(t<showUntil?380:1300)){lastBurst=t;let at=null;
if(mode==='show'){const o=byId.omagari;at=o&&px(o.lon,o.lat)}else{const c=D.filter(d=>d.c==='season'&&visible(d)&&inSeason(d));const d=c[Math.floor(Math.random()*c.length)];at=d&&px(d.lon,d.lat)}
if(at&&at[0]>-40&&at[0]<W+40)burst(at[0]+rnd(-30,30),at[1]-rnd(30,90),t<showUntil?1.3:(mode==='show'?1:.6))}
if(sparks.length){ctx.save();ctx.globalCompositeOperation=S.night||isDark()?'lighter':'source-over';ctx.lineCap='round';for(const s of sparks){s.px=s.x;s.py=s.y;s.vx*=.985;s.vy=s.vy*.985+.035;s.x+=s.vx;s.y+=s.vy;s.life-=.012;ctx.strokeStyle=s.c;ctx.globalAlpha=Math.max(0,s.life);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(s.px,s.py);ctx.lineTo(s.x,s.y);ctx.stroke()}ctx.restore();sparks=sparks.filter(s=>s.life>0)}
if(mode||sparks.length)fxRaf=requestAnimationFrame(tick)};
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(fxRaf);fxRaf=0}else fxMode()});

/* ---------- Phone panel that swipes up ---------- */
const side=$('side'),grab=$('grab');
const sheetSnap=()=>side.dataset.snap;
const sheet=s=>{if(!phone.matches)return;side.dataset.snap=s;grab.setAttribute('aria-expanded',s!=='peek');grab.setAttribute('aria-label',s==='full'?'Shrink the panel':'Show more of the panel')};
grab.onclick=()=>{if(moved)return;sheet(sheetSnap()==='peek'?'half':sheetSnap()==='half'?'full':'peek')};
let y0=null,tr0=0,moved=false;
const curY=()=>{const m=new DOMMatrixReadOnly(getComputedStyle(side).transform);return m.m42};
const down=e=>{if(!phone.matches)return;if(e.target.closest('.tab')&&e.pointerType==='mouse')return;y0=e.clientY;tr0=curY();moved=false};
const move=e=>{if(y0===null)return;if(e.pointerType==='mouse'&&!e.buttons){y0=null;return}const dy=e.clientY-y0;if(!moved&&Math.abs(dy)>6){moved=true;side.classList.add('drag');try{side.setPointerCapture(e.pointerId)}catch(err){}}if(moved){const h=side.offsetHeight;side.style.transform=`translateY(${Math.max(0,Math.min(h-parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sheet-peek')),tr0+dy))}px)`}};
const up=e=>{if(y0===null)return;y0=null;side.classList.remove('drag');if(moved){const y=curY(),h=side.offsetHeight;side.style.transform='';const f=y/h;sheet(f<.22?'full':f<.7?'half':'peek');setTimeout(()=>{moved=false},50)}};
for(const el of [grab,document.querySelector('.tabs')]){el.addEventListener('pointerdown',down)}
side.addEventListener('pointermove',move);side.addEventListener('pointerup',up);side.addEventListener('pointercancel',up);
document.querySelector('.tabs').addEventListener('click',e=>{if(moved){e.stopImmediatePropagation()}},true);
phone.addEventListener('change',()=>{side.dataset.snap='peek';side.style.transform=''});

/* ---------- Keyboard ---------- */
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(bookOpen()){if(!hasModal)closeDlg();return}if(card.classList.contains('on')){select(null);return}if(S.play){stopPlay();say('Playback closed');return}if(phone.matches&&sheetSnap()!=='peek')sheet('peek')});

/* ---------- Theme ---------- */
const update=(map=true)=>{drawControls();drawPane();if(map)refreshMap()};
const retheme=()=>{readCols();uriCache.clear();if(chart){const v=view();const o=fullOpt();o.geo.center=v.c;o.geo.zoom=v.z;chart.setOption(o,true)}};
new MutationObserver(retheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',retheme);

const hq=new URLSearchParams(location.hash.slice(1)),hm=+hq.get("month"),ht=hq.get("trip"),hp=hq.get("place");
if(hm>=1&&hm<=12)S.month=hm;if(tripOf(ht))S.trip=ht;
readCols();update(false);initMap().then(()=>{if(Object.hasOwn(byId,hp))select(hp,true);else if(S.trip)showTrip(S.trip)});
}
