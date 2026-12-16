import fs from 'fs';
import {feature} from 'topojson-client';
const topo=JSON.parse(fs.readFileSync(new URL('../node_modules/world-atlas/countries-10m.json',import.meta.url),'utf8'));
const fc=feature(topo,topo.objects.countries);
const [X0,Y0,X1,Y1]=[118,22,155,50];
const keep={'Japan':'Japan','South Korea':'South Korea','North Korea':'North Korea','China':'China','Russia':'Russia','Taiwan':'Taiwan'};
function clip(ring){ // Sutherland-Hodgman against box
  const edges=[[p=>p[0]>=X0,(a,b)=>{const t=(X0-a[0])/(b[0]-a[0]);return[X0,a[1]+t*(b[1]-a[1])]}],
    [p=>p[0]<=X1,(a,b)=>{const t=(X1-a[0])/(b[0]-a[0]);return[X1,a[1]+t*(b[1]-a[1])]}],
    [p=>p[1]>=Y0,(a,b)=>{const t=(Y0-a[1])/(b[1]-a[1]);return[a[0]+t*(b[0]-a[0]),Y0]}],
    [p=>p[1]<=Y1,(a,b)=>{const t=(Y1-a[1])/(b[1]-a[1]);return[a[0]+t*(b[0]-a[0]),Y1]}]];
  let out=ring;
  for(const [ins,cut] of edges){const inp=out;out=[];if(!inp.length)break;
    for(let i=0;i<inp.length;i++){const a=inp[i],b=inp[(i+1)%inp.length];
      if(ins(b)){if(!ins(a))out.push(cut(a,b));out.push(b)}else if(ins(a))out.push(cut(a,b));}}
  return out;
}
const r=v=>Math.round(v*1000)/1000;
const feats=[];
for(const f of fc.features){const n=f.properties.name;if(!keep[n])continue;
  const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
  const out=[];
  for(const poly of polys){const rings=[];for(const ring of poly){let c=clip(ring.slice(0,-1)).map(p=>[r(p[0]),r(p[1])]);
      c=c.filter((p,i)=>i===0||p[0]!==c[i-1][0]||p[1]!==c[i-1][1]);if(c.length>=3){c.push(c[0]);rings.push(c)}}
    if(rings.length)out.push(rings);}
  if(out.length)feats.push({type:'Feature',properties:{name:keep[n]},geometry:{type:'MultiPolygon',coordinates:out}});
}
fs.writeFileSync(new URL('../japan-geo.json',import.meta.url),JSON.stringify({type:'FeatureCollection',features:feats}));
console.log(feats.map(f=>f.properties.name+':'+f.geometry.coordinates.length).join(' '));
