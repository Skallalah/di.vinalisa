// Une image grise -> tracés lisses à deux seuils (ombre, lumière), dans une médaille de 200.
import fs from 'fs';
export function trace(g,N,level,below,min,eps){
 const at=(x,y)=>{if(x<0||y<0||x>=N||y>=N)return below?255:0;return g[y*N+x]};
 const inn=v=>below?v<level:v>=level;const next=new Map();const key=(x,y)=>x.toFixed(3)+','+y.toFixed(3);
 const E=(x,y,X,Y)=>{const a=at(x,y),b=at(X,Y);const t=Math.min(.98,Math.max(.02,(level-a)/(b-a)));return[x+(X-x)*t,y+(Y-y)*t]};
 for(let y=-1;y<N;y++)for(let x=-1;x<N;x++){const a=inn(at(x,y)),b=inn(at(x+1,y)),c=inn(at(x+1,y+1)),d=inn(at(x,y+1));const k=a*8+b*4+c*2+d*1;if(!k||k===15)continue;
  const T=()=>E(x,y,x+1,y),R=()=>E(x+1,y,x+1,y+1),B=()=>E(x,y+1,x+1,y+1),L=()=>E(x,y,x,y+1);
  // l'intérieur est toujours à droite
  const S={1:[[B,L]],2:[[R,B]],3:[[R,L]],4:[[T,R]],5:[[T,L],[B,R]],6:[[T,B]],7:[[T,L]],8:[[L,T]],9:[[B,T]],10:[[L,B],[R,T]],11:[[R,T]],12:[[L,R]],13:[[B,R]],14:[[L,B]]}[k];
  for(const[p,q]of S){const P=p(),Q=q();next.set(key(...P),[P,Q])}}
 const rings=[];while(next.size){let[k,[p]]=next.entries().next().value;const ring=[];while(next.has(k)){const[P,Q]=next.get(k);next.delete(k);ring.push(P);k=key(...Q)}if(ring.length>8)rings.push(ring)}
 const area=p=>{let s=0;for(let i=0;i<p.length;i++){const[u,v]=p[(i+1)%p.length];s+=p[i][0]*v-u*p[i][1]}return Math.abs(s/2)};
 const rdp=(p,e)=>{if(p.length<3)return p;const a=p[0],b=p.at(-1),L=Math.hypot(b[0]-a[0],b[1]-a[1]);let m=0,k=0;for(let i=1;i<p.length-1;i++){const d=L?Math.abs((b[0]-a[0])*(a[1]-p[i][1])-(a[0]-p[i][0])*(b[1]-a[1]))/L:Math.hypot(p[i][0]-a[0],p[i][1]-a[1]);if(d>m){m=d;k=i}}return m>e?[...rdp(p.slice(0,k+1),e).slice(0,-1),...rdp(p.slice(k),e)]:[a,b]};
 const s=200/N,f=v=>(v*s).toFixed(1).replace(/\.0$/,'');
 return rings.filter(r=>area(r)*s*s>min).map(r=>{const h=r.length>>1;const p=[...rdp(r.slice(0,h+1),eps).slice(0,-1),...rdp([...r.slice(h),r[0]],eps).slice(0,-1)];if(p.length<3)return'';const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];const m0=mid(p.at(-1),p[0]);let d=`M${f(m0[0])} ${f(m0[1])}`;p.forEach((q,i)=>{const m=mid(q,p[(i+1)%p.length]);d+=`Q${f(q[0])} ${f(q[1])} ${f(m[0])} ${f(m[1])}`});return d+'Z'}).join('');
}
