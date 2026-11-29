import{n as e}from"./rolldown-runtime-BCiCTKAo.js";import{t}from"./react-CAfMLIKe.js";import{T as n,r,t as i,u as a,v as o}from"./dist-C86F09nc.js";import{t as s}from"./jsx-runtime-BB9-612F.js";import{$ as c,A as l,C as u,F as d,G as f,L as p,S as m,V as h,b as g,f as _,g as v,j as y,l as b,m as x,n as S,t as C,tt as w,u as T,v as E}from"./module-BpFN1_vm.js";import{a as D,i as O,n as k,o as A,r as j,s as M}from"./preview-DW8fuqw8.js";function N({height:e=260,width:t}){let{width:i}=r(),a=t??i,s=x(),f=g(0);(0,P.useEffect)(()=>{if(!s)return f.value=l(m(1,{duration:9e3,easing:u.inOut(u.sin)}),-1,!0),()=>y(f)},[s,f]);let p=E(()=>b(a-30+f.value*26,10+f.value*18),[f,a]),_=E(()=>b(a-150-f.value*30,110-f.value*14),[f,a]),v=E(()=>b(-10+f.value*22,30+f.value*10),[f,a]);return(0,F.jsx)(o,{pointerEvents:`none`,style:[n.absoluteFill,{height:e}],children:(0,F.jsxs)(S,{style:{width:a,height:e},children:[(0,F.jsx)(c,{x:0,y:0,width:a,height:e,children:(0,F.jsx)(h,{start:b(0,0),end:b(0,e),colors:[A.sage50,A.cream]})}),(0,F.jsx)(w,{c:p,r:130,color:A.sage100,children:(0,F.jsx)(d,{blur:24,style:`normal`})}),(0,F.jsx)(w,{c:_,r:64,color:A.honeySoft,opacity:.9,children:(0,F.jsx)(d,{blur:20,style:`normal`})}),(0,F.jsx)(w,{c:v,r:95,color:A.sage100,opacity:.7,children:(0,F.jsx)(d,{blur:28,style:`normal`})})]})})}var P,F;function I(){return(I=e((()=>{C(),P=t(),i(),_(),M(),F=s(),N.__docgenInfo={description:``,methods:[],displayName:`DecorativeBackdrop`,props:{height:{required:!1,tsType:{name:`number`},description:``,defaultValue:{value:`260`,computed:!1}},width:{required:!1,tsType:{name:`number`},description:``}}}})))()}function L(e){let t=parseInt(e.replace(`#`,``),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255,1]}function R({height:e=260,width:t}){let{width:i}=r(),a=t??i,s=x(),c=g(1.5),l=v(e=>{"worklet";c.value+=(e.timeSincePreviousFrame??16)/1e3},!1);(0,z.useEffect)(()=>(l.setActive(!s),()=>l.setActive(!1)),[s]);let u=E(()=>({iTime:c.value,iResolution:[a,e],...H}),[c,a,e]);return V?(0,B.jsx)(o,{pointerEvents:`none`,style:[n.absoluteFill,{height:e}],children:(0,B.jsx)(S,{style:{width:a,height:e},children:(0,B.jsx)(f,{children:(0,B.jsx)(p,{source:V,uniforms:u})})})}):(0,B.jsx)(N,{height:e,width:a})}var z,B,V,H;function U(){return(U=e((()=>{C(),z=t(),i(),_(),M(),I(),B=s(),V=T.RuntimeEffect.Make(`
uniform float iTime;
uniform float2 iResolution;
uniform half4 cBase;
uniform half4 cA;
uniform half4 cB;
uniform half4 cC;

half4 main(float2 p) {
  float2 uv = p / iResolution;
  float t = iTime;

  // Three ribbons, each a sine wave bent by another sine wave.
  float r1 = sin(uv.x * 2.6 + t * 0.55 + sin(uv.y * 3.1 + t * 0.4) * 1.4);
  float r2 = sin(uv.x * 4.2 - t * 0.45 + cos(uv.y * 2.3 - t * 0.5) * 1.8);
  float r3 = sin((uv.x - uv.y) * 3.4 + t * 0.7);

  float b1 = smoothstep(0.15, 1.0, r1 * 0.5 + 0.5) * (1.0 - uv.y * 0.6);
  float b2 = smoothstep(0.45, 1.0, r2 * 0.5 + 0.5) * (1.0 - uv.y * 0.8);
  float b3 = smoothstep(0.65, 1.0, r3 * 0.5 + 0.5) * (1.0 - uv.y);

  half4 col = cBase;
  col = mix(col, cA, b1 * 0.85);
  col = mix(col, cB, b2 * 0.55);
  col = mix(col, cC, b3 * 0.45);

  // Fade into the page color at the bottom so the header blends in.
  col = mix(col, cBase, smoothstep(0.45, 1.0, uv.y));
  return col;
}`),H={cBase:L(A.cream),cA:L(A.sage100),cB:L(A.honeySoft),cC:L(A.sage300)},R.__docgenInfo={description:``,methods:[],displayName:`AuroraBackdrop`,props:{height:{required:!1,tsType:{name:`number`},description:``,defaultValue:{value:`260`,computed:!1}},width:{required:!1,tsType:{name:`number`},description:``}}}})))()}function W({height:e,variant:t}){let n=t===`aurora`?R:N;return(0,G.jsx)(j,{style:{padding:0,overflow:`hidden`,backgroundColor:A.cream},children:(0,G.jsx)(k,{children:t=>(0,G.jsxs)(o,{style:{height:e,padding:20,justifyContent:`flex-end`,gap:5},children:[(0,G.jsx)(n,{width:t,height:e}),(0,G.jsx)(a,{style:D.title,children:`Good food, close by.`}),(0,G.jsx)(a,{style:D.body,children:`Discover surplus from neighbors and local shops.`})]})})})}var G,K,q,J,Y;function X(){return(X=e((()=>{i(),U(),I(),M(),O(),G=s(),K={title:`Final App/Background Swirl`,component:W,tags:[`autodocs`],args:{height:220,variant:`aurora`},argTypes:{height:{control:{type:`range`,min:140,max:360,step:10}},variant:{control:`inline-radio`,options:[`aurora`,`soft`]}}},q={},J={args:{variant:`soft`}},Y=[`Discover`,`SoftBackdrop`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'soft'
  }
}`,...J.parameters?.docs?.source}}}})))()}X();export{q as Discover,J as SoftBackdrop,Y as __namedExportsOrder,K as default};