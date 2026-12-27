// ---------------- v137: lotes de la app sobre el terreno y cámara sobre el lote ----------------
const LL2XY=(()=>{const la0=PTS[0].lat,lo0=PTS[0].lon,K=1e5;const fit=k=>{const A=[[0,0,0],[0,0,0],[0,0,0]],b=[0,0,0];PTS.forEach(p=>{const r=[1,(p.lat-la0)*K,(p.lon-lo0)*K];for(let i=0;i<3;i++){b[i]+=r[i]*p[k];for(let j=0;j<3;j++)A[i][j]+=r[i]*r[j]}});
 const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);const D0=det(A);return[0,1,2].map(c=>det(A.map((row,i)=>row.map((v,j)=>j===c?b[i]:v)))/D0)};
 const X=fit('x'),Yc=fit('y');return(la,lo)=>{const r=[1,(la-la0)*K,(lo-lo0)*K];return[X[0]+X[1]*r[1]+X[2]*r[2],Yc[0]+Yc[1]*r[1]+Yc[2]*r[2]]}})();
const LOTES137=((EMB&&EMB.lotes)||[]).map(l=>Object.assign({},l,{xy:l.ll.map(q=>LL2XY(q[0],q[1]))}));
LOTES137.forEach(l=>{let a=0,cx=0,cy=0;const P=l.xy;for(let i=0;i<P.length;i++){const[x0,y0]=P[i],[x1,y1]=P[(i+1)%P.length],c=x0*y1-x1*y0;a+=c;cx+=(x0+x1)*c;cy+=(y0+y1)*c}a/=2;l.c=Math.abs(a)>1e-6?[cx/(6*a),cy/(6*a)]:P[0];l.r=Math.max(...P.map(p=>Math.hypot(p[0]-l.c[0],p[1]-l.c[1])))});
let lotObj=[],lotLab=[];
function lotes137(){lotObj.forEach(o=>scene.remove(o));lotObj=[];const F=EMB&&EMB.foco;
 LOTES137.forEach(l=>{const P=l.xy;if(P.length<3)return;const pts=[];for(let k=0;k<P.length;k++){const a=P[k],b=P[(k+1)%P.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])));for(let j=0;j<n;j++){const t=j/n;pts.push(V3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.95))}}
  const on=F===l.id;const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true,'centripetal',.1),pts.length*2,on?.32:.2,6,true),new THREE.MeshBasicMaterial({color:on?0xfff4d6:0xf3efe2,transparent:true,opacity:on?1:.78,depthTest:false,depthWrite:false}));m.renderOrder=6;scene.add(m);lotObj.push(m)});
 lotLab.forEach(o=>o.element.classList.toggle('on',o.userData.lid===F))}
const _build137=build;build=function(f){_build137(f);lotes137()};
function foco137(id,inst){if(EMB)EMB.foco=id||null;lotes137();const l=LOTES137.find(q=>q.id===id);if(!l){go('aerea',inst);return}
 const s=Math.max(46,l.r*2.3)/201,tx=l.c[0],ty=l.c[1];const P=new THREE.Vector3(tx-50*s,hAt(tx,ty)+150*s,-(ty-125*s)),T=V3(tx,ty,1);
 ['aerea','via','planta'].forEach(v=>$('v-'+v).setAttribute('aria-pressed','false'));
 if(inst||matchMedia('(prefers-reduced-motion: reduce)').matches){cam.position.copy(P);ctl.target.copy(T);return}
 const p0=cam.position.clone(),t0=ctl.target.clone(),t1=performance.now();anim=now=>{let k=Math.min(1,(now-t1)/1300);k=k*k*(3-2*k);cam.position.lerpVectors(p0,P,k);ctl.target.lerpVectors(t0,T,k);if(k>=1)anim=null}}
