// Rebuilds japan-geo.json: neighbouring countries from world-atlas, Japan's 47 prefectures from
// Natural Earth 10m admin-1. That file is not on npm; download it first (about 40 MB):
//   curl -L -o tools/ne_admin1.json https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson
import fs from 'fs';
import {feature} from 'topojson-client';
const topo=JSON.parse(fs.readFileSync(new URL('../node_modules/world-atlas/countries-10m.json',import.meta.url),'utf8'));
const ne=JSON.parse(fs.readFileSync(new URL('./ne_admin1.json',import.meta.url),'utf8'));
const [X0,Y0,X1,Y1]=[118,22,155,50];
function clip(ring){const E=[[p=>p[0]>=X0,(a,b)=>[X0,a[1]+(X0-a[0])/(b[0]-a[0])*(b[1]-a[1])]],[p=>p[0]<=X1,(a,b)=>[X1,a[1]+(X1-a[0])/(b[0]-a[0])*(b[1]-a[1])]],[p=>p[1]>=Y0,(a,b)=>[a[0]+(Y0-a[1])/(b[1]-a[1])*(b[0]-a[0]),Y0]],[p=>p[1]<=Y1,(a,b)=>[a[0]+(Y1-a[1])/(b[1]-a[1])*(b[0]-a[0]),Y1]]];
 let out=ring;for(const[ins,cut]of E){const inp=out;out=[];if(!inp.length)break;for(let i=0;i<inp.length;i++){const a=inp[i],b=inp[(i+1)%inp.length];if(ins(b)){if(!ins(a))out.push(cut(a,b));out.push(b)}else if(ins(a))out.push(cut(a,b))}}return out}
const r=v=>Math.round(v*1000)/1000;
function geom(g){const polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;const out=[];
 for(const poly of polys){const rings=[];for(const ring of poly){let c=clip(ring.slice(0,-1)).map(p=>[r(p[0]),r(p[1])]);c=c.filter((p,i)=>i===0||p[0]!==c[i-1][0]||p[1]!==c[i-1][1]);if(c.length>=3){c.push(c[0]);rings.push(c)}}if(rings.length)out.push(rings)}
 return out.length?{type:'MultiPolygon',coordinates:out}:null}
const feats=[];
for(const f of feature(topo,topo.objects.countries).features){const n=f.properties.name;if(!['South Korea','North Korea','China','Russia','Taiwan'].includes(n))continue;const g=geom(f.geometry);if(g)feats.push({type:'Feature',properties:{name:n,kind:'other'},geometry:g})}
for(const f of ne.features){if(f.properties.admin!=='Japan')continue;const g=geom(f.geometry);if(g)feats.push({type:'Feature',properties:{name:f.properties.name,ja:f.properties.name_ja,kind:'pref'},geometry:g})}
fs.writeFileSync(new URL('../japan-geo.json',import.meta.url),JSON.stringify({type:'FeatureCollection',features:feats}));
console.log(feats.length);
