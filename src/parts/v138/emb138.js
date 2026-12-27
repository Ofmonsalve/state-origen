// ---------------- v138: foto cuadrada con el plano, puesta sobre el terreno ----------------
let fotoM=null,fotoTx=null;
function fotoMesh138(){if(fotoM){scene.remove(fotoM);fotoM.geometry.dispose()}if(!fotoTx||!EMB||!EMB.sat)return;const S=EMB.sat;
 const NW=LL2XY(S.n,S.w),NE=LL2XY(S.n,S.e),SE=LL2XY(S.s,S.e),SW=LL2XY(S.s,S.w),NX=160,NY=160,pos=[],uv=[],idx=[];
 for(let j=0;j<=NY;j++){const v=j/NY;for(let i=0;i<=NX;i++){const u=i/NX;const x=(NW[0]*(1-u)+NE[0]*u)*(1-v)+(SW[0]*(1-u)+SE[0]*u)*v,y=(NW[1]*(1-u)+NE[1]*u)*(1-v)+(SW[1]*(1-u)+SE[1]*u)*v;pos.push(x,hAt(x,y)+.14,-y);uv.push(u,1-v)}}
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;idx.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 fotoM=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:fotoTx,roughness:1,metalness:0,transparent:true,alphaTest:.4,polygonOffset:true,polygonOffsetFactor:-4}));fotoM.receiveShadow=true;fotoM.renderOrder=1;fotoM.visible=!$('c-foto')||on('c-foto');scene.add(fotoM)}
if(EMB&&EMB.sat){const cb=$('capas');if(cb&&!$('c-foto')){const b=document.createElement('button');b.id='c-foto';b.setAttribute('aria-pressed','true');b.textContent='Foto cuadrada';cb.insertBefore(b,cb.firstChild);
  b.addEventListener('click',()=>{const s=!on('c-foto');b.setAttribute('aria-pressed',s);if(fotoM)fotoM.visible=s;['c-caf','c-som'].forEach(k=>$(k).setAttribute('aria-pressed',String(!s)));vis()})}
 new THREE.TextureLoader().load(EMB.sat.url,tx=>{tx.encoding=THREE.sRGBEncoding;tx.anisotropy=R.capabilities.getMaxAnisotropy();fotoTx=tx;['c-caf','c-som'].forEach(k=>$(k).setAttribute('aria-pressed','false'));vis();fotoMesh138()})}
const _build138=build;build=function(f){_build138(f);fotoMesh138()};
