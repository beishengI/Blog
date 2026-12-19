import{r as l,Y as re,Z as oe,_ as q,$ as J,a0 as ie,a1 as le,a2 as W,a3 as k,a as Y,j as r}from"./index-C9bW1qXA.js";import{W as ce,S as ue,C as u,P as de,G as fe,a as me,D as K,b as Z,c as Q,N as ve,I as pe,M as he,d as xe,A as ge,e as be,L as we,E as ye,B as _e,f as Se,T as Ae,g as Re,h as ee,i as te,j as ae}from"./three-CLDkn-VM.js";const Ee=`
  attribute float aIndex;
  varying vec2 vUv;
  varying float vIndex;

  void main() {
    vUv = uv;
    vIndex = aIndex;
    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`,Me=`
  precision highp float;
  varying vec2 vUv;
  varying float vIndex;
  uniform vec3 uBone;
  uniform vec3 uRed;
  uniform vec3 uBase;
  uniform vec3 uJade;
  uniform vec3 uAmber;
  uniform float uScan;
  uniform float uOpacity;
  uniform sampler2D uAtlas;
  uniform sampler2D uLabels;
  uniform float uHasData;
  uniform float uSlices;
  uniform float uGrid;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
          mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
          mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }

  float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 3; i++) {
      value += amplitude * noise(p);
      p = p * 2.03 + vec3(11.3);
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    // 扫描面以上不渲染：滑杆就是「切到第几层」，露出的顶面即当前切片
    if (vIndex > uScan) discard;

    vec3 color;
    float alpha;

    if (uHasData > 0.5) {
      // 真实影像：行优先排列的图集，第 0 层在左上角（纹理 flipY=false）
      float index = floor(vIndex * (uSlices - 1.0) + 0.5);
      vec2 cell = vec2(mod(index, uGrid), floor(index / uGrid));
      vec2 uv = (cell + clamp(vUv, 0.004, 0.996)) / uGrid;
      float intensity = texture2D(uAtlas, uv).r;
      // 标签图集为 0/1/2/3 的灰度 PNG，NEAREST 采样不会串层
      float label = floor(texture2D(uLabels, uv).r * 255.0 + 0.5);

      float body = smoothstep(0.04, 0.16, intensity);
      if (body < 0.02) discard;

      // 真实 T1c 的组织强度集中在 0.2–0.35，先做对比拉伸再映射到纸色阶
      float contrasted = clamp((intensity - 0.06) * 1.75, 0.0, 1.0);
      color = mix(uBase, uBone, 0.16 + contrasted * 0.86);
      if (label > 0.5) {
        vec3 tumor = label < 1.5 ? uJade : (label < 2.5 ? uAmber : uRed);
        color = mix(color, tumor, 0.9);
      }
      alpha = body;
    } else {
      // 程序化体数据：x/z 为切片内位置，y 为切片序号，切片之间连续
      vec3 p = vec3((vUv.x - 0.5) * 2.0, (vIndex - 0.5) * 2.0, (vUv.y - 0.5) * 2.0);
      float r = length(p.xz);
      float body = 1.0 - smoothstep(0.84, 1.0, r);
      if (body <= 0.001) discard;

      float tissue = fbm(p * 5.0 + vec3(4.7));
      float skull = smoothstep(0.7, 0.79, r) * (1.0 - smoothstep(0.79, 0.9, r));
      float rim = smoothstep(0.8, 0.87, r) * (1.0 - smoothstep(0.9, 1.0, r));
      float ventricle = (1.0 - smoothstep(0.05, 0.16, abs(abs(p.x) - 0.18))) * (1.0 - smoothstep(0.12, 0.3, abs(p.z)));
      float density = clamp(0.24 + tissue * 0.5 + skull * 0.45 - ventricle * 0.35, 0.0, 1.0);

      color = mix(uBase, uBone, 0.22 + density * 0.78 + rim * 0.12);
      alpha = body;
    }

    // 扫描面只染切片外沿：当前层保留真实影像，朱红勾边提示「这一层正在被扫」
    float rim = smoothstep(0.42, 0.5, max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)));
    float d = abs(vIndex - uScan);
    float glow = exp(-d * d * 900.0);
    color = mix(color, uRed, glow * (0.1 + rim * 0.75));
    // 深度衰减：越深的切片越沉，压掉底缘掠射角的条纹噪声
    color *= mix(0.72, 1.0, vIndex / max(uScan, 0.001));
    color = mix(uBase, color, uOpacity);
    gl_FragColor = vec4(color, alpha);
  }
`,Ie=`
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,Ue=`
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uRed;
  uniform vec3 uBone;
  uniform float uOpacity;

  void main() {
    vec2 edgeCoord = abs(vUv - 0.5) * 2.0;
    float edge = smoothstep(0.978, 1.0, max(edgeCoord.x, edgeCoord.y));
    vec2 grid = abs(fract(vUv * 12.0) - 0.5);
    float line = smoothstep(0.47, 0.5, max(grid.x, grid.y));
    float alpha = (edge * 0.55 + line * 0.025) * uOpacity;
    gl_FragColor = vec4(mix(uRed, uBone, line * 0.25), alpha);
  }
`,C=.72,je=Math.PI*2/18;function Le(h,m={}){const i=m.slices??64,x=new ce({canvas:h,antialias:!0,alpha:!1,powerPreference:"low-power"});x.setPixelRatio(Math.min(window.devicePixelRatio||1,m.maxDpr??2));const S=new ue;S.background=new u("#12100d");const w=new de(33,1,.1,60);w.position.set(0,3.9,4.3),w.lookAt(0,0,0);const s=new fe;S.add(s);const A=new me(2.2,2.2);A.rotateX(-Math.PI/2);const c=new Float32Array(i),M=new K(new Uint8Array([255,255,255,255]),1,1);M.needsUpdate=!0;const b=new K(new Uint8Array([0,0,0,255]),1,1);b.needsUpdate=!0;const d=new Z({vertexShader:Ee,fragmentShader:Me,uniforms:{uBone:{value:new u("#ede4d3")},uRed:{value:new u("#d4633f")},uBase:{value:new u("#12100d")},uJade:{value:new u("#4f6f5e")},uAmber:{value:new u("#b98431")},uScan:{value:.5},uOpacity:{value:1},uAtlas:{value:M},uLabels:{value:b},uHasData:{value:0},uSlices:{value:i},uGrid:{value:8}},transparent:!1,alphaTest:.5,alphaToCoverage:!1,depthWrite:!0,blending:ve,side:Q}),y=new pe(A,d,i),T=new he;for(let a=0;a<i;a+=1){const o=i===1?.5:a/(i-1);c[a]=o,T.makeTranslation(0,-C+o*C*2,0),y.setMatrixAt(a,T)}A.setAttribute("aIndex",new xe(c,1)),y.instanceMatrix.needsUpdate=!0,y.frustumCulled=!1,s.add(y);const p=new Z({vertexShader:Ie,fragmentShader:Ue,uniforms:{uRed:{value:new u("#d4633f")},uBone:{value:new u("#ede4d3")},uOpacity:{value:0}},transparent:!0,depthWrite:!1,blending:ge,side:Q}),I=new be(A.clone(),p);I.geometry.deleteAttribute("aIndex"),s.add(I);const P=new we(new ye(new _e(2.24,C*2+.06,2.24)),new Se({color:"#ede4d3",transparent:!0,opacity:.16}));s.add(P);let U=null,R=null,_=!1,G=!1,O=0,B=!1;const H=(a,o)=>{a.flipY=!1,a.minFilter=o?ee:te,a.magFilter=o?ee:te,a.generateMipmaps=!1,a.wrapS=ae,a.wrapT=ae},j=a=>{var o;O+=1,a&&(B=!0),!(O<2||B)&&(d.uniforms.uHasData.value=1,(o=m.onDataReady)==null||o.call(m))},X=a=>{if(_||G)return;G=!0,d.uniforms.uGrid.value=a.grid;const o=new Ae,E=(v,z,V,g,D)=>{const F=N=>{H(N,V),N.needsUpdate=!0,D(N),j(!1)};if(v&&v.complete&&v.naturalWidth>0){F(new Re(v));return}o.load(z,N=>{if(_){N.dispose();return}F(N)},void 0,()=>{console.warn(`[volume] ${g}图集加载失败，回退程序化体数据`),j(!0)})};E(a.intensityImage,a.intensityUrl,!1,"强度",v=>{d.uniforms.uAtlas.value=v,U=v,M.dispose()}),E(a.labelsImage,a.labelsUrl,!0,"标签",v=>{d.uniforms.uLabels.value=v,R=v,b.dispose()})};let $=null,L=.5,t=0,e=0,n=0,f=0;return{loadAtlas:X,setTheme(a){S.background=new u(a.graphite),d.uniforms.uBase.value=new u(a.graphite),d.uniforms.uBone.value=new u(a.bone),d.uniforms.uRed.value=new u(a.red),d.uniforms.uJade.value=new u(a.jade),d.uniforms.uAmber.value=new u(a.amber),p.uniforms.uRed.value=new u(a.red),p.uniforms.uBone.value=new u(a.bone)},setScan(a){$=a===null?null:Math.min(1,Math.max(0,a))},nudge(a,o){t+=a*.005,e=Math.min(.4,Math.max(-.4,e+o*.003))},render(a){const o=a*.14%2,E=$??(o<1?o:2-o);L+=(E-L)*.12,n+=(t-n)*.08,f+=(e-f)*.08,d.uniforms.uScan.value=L,d.uniforms.uOpacity.value=1,p.uniforms.uOpacity.value=1,I.position.y=-C+L*C*2,s.rotation.y=a*je+n,s.rotation.x=f,x.render(S,w)},resize(){const a=h.clientWidth,o=h.clientHeight;a<=0||o<=0||(x.setSize(a,o,!1),w.aspect=a/o,w.updateProjectionMatrix())},dispose(){_=!0,y.dispose(),A.dispose(),I.geometry.dispose(),d.dispose(),p.dispose(),P.geometry.dispose(),P.material.dispose(),M.dispose(),b.dispose(),U==null||U.dispose(),R==null||R.dispose(),x.dispose()}}}const ne={on:"拖拽旋转 · 聚焦后滚轮 / 方向键切换层面",static:"静态帧 · 已尊重减动效偏好",off:"WEBGL 不可用 · 图版模式"};function se(){const h=getComputedStyle(document.documentElement),m=(i,x)=>h.getPropertyValue(i).trim()||x;return{graphite:m("--graphite","#12100d"),bone:m("--bone","#ede4d3"),red:m("--red-2","#d4633f"),jade:m("--jade","#4f6f5e"),amber:m("--amber","#b98431")}}function Te(){const h=l.useRef(null),m=l.useRef(null),i=l.useRef(null),x=l.useRef(null),S=l.useRef(0),w=l.useRef(null),[s,A]=l.useState(()=>re()?oe()?"static":"on":"off"),[c,M]=l.useState(null),[b,d]=l.useState(!1),[y,T]=l.useState(!1),[p,I]=l.useState(null),P=s==="on"&&q(),U=(c==null?void 0:c.slices)??J,R=()=>{S.current=performance.now()+800},_=t=>{var n,f;const e=t===null?null:Math.min(1,Math.max(0,t));I(e),(n=i.current)==null||n.setScan(e),s==="static"&&((f=i.current)==null||f.render(1)),R()};l.useEffect(()=>{let t=!1;return ie().then(e=>{t||(e&&le(e),w.current=e,M(e))}),()=>{t=!0}},[]),l.useEffect(()=>{if(s==="off")return;let t=!1,e=0;const n=window.requestAnimationFrame(()=>{e=window.requestAnimationFrame(()=>{t||d(!0)})});return()=>{t=!0,window.cancelAnimationFrame(n),window.cancelAnimationFrame(e)}},[s]),l.useEffect(()=>{if(s==="off"||!b)return;const t=m.current;if(!t)return;let e=null;T(!1);try{e=Le(t,{slices:J,maxDpr:q()?2:1.5,onDataReady:()=>{T(!0),s==="static"&&(e==null||e.render(1))}}),i.current=e,e.resize(),e.setTheme(se()),s==="static"&&e.setScan(.92);const n=w.current;if(n){const f=`${W}/${n.files.intensity}`,a=`${W}/${n.files.labels}`;e.loadAtlas({intensityUrl:Y(f),labelsUrl:Y(a),grid:n.grid,intensityImage:k(f),labelsImage:k(a)})}e.render(1)}catch{e==null||e.dispose(),i.current=null,A("off")}return()=>{i.current=null,e==null||e.dispose()}},[s,b]),l.useEffect(()=>{var n;if(s==="off"||!b||!c)return;const t=`${W}/${c.files.intensity}`,e=`${W}/${c.files.labels}`;(n=i.current)==null||n.loadAtlas({intensityUrl:Y(t),labelsUrl:Y(e),grid:c.grid,intensityImage:k(t),labelsImage:k(e)})},[s,b,c]),l.useEffect(()=>{if(s==="off")return;const t=new MutationObserver(()=>{var e,n;(e=i.current)==null||e.setTheme(se()),s==="static"&&((n=i.current)==null||n.render(1))});return t.observe(document.documentElement,{attributes:!0,attributeFilter:["data-mode"]}),()=>t.disconnect()},[s]),l.useEffect(()=>{if(s==="off")return;const t=h.current;if(!t||typeof ResizeObserver>"u")return;const e=new ResizeObserver(()=>{var n,f;(n=i.current)==null||n.resize(),s==="static"&&((f=i.current)==null||f.render(1))});return e.observe(t),()=>e.disconnect()},[s]),l.useEffect(()=>{if(s!=="on")return;const t=h.current;if(!t)return;let e=0,n=!1,f=!1,a=0;const o=1e3/30,E=g=>{var F;const D=performance.now()<S.current?0:o;g-a>=D&&((F=i.current)==null||F.render(g/1e3),a=g),n&&(e=window.requestAnimationFrame(E))},v=()=>{const g=f&&!document.hidden;g&&!n?(n=!0,e=window.requestAnimationFrame(E)):!g&&n&&(n=!1,window.cancelAnimationFrame(e))},z=()=>v(),V=new IntersectionObserver(g=>{var D;f=((D=g[0])==null?void 0:D.isIntersecting)??!1,v()});return V.observe(t),document.addEventListener("visibilitychange",z),()=>{n=!1,window.cancelAnimationFrame(e),V.disconnect(),document.removeEventListener("visibilitychange",z)}},[s]),l.useEffect(()=>{if(s!=="on")return;const t=h.current;if(!t)return;const e=n=>{t.contains(document.activeElement)&&(n.preventDefault(),_((p??.5)+(n.deltaY>0?.05:-.05)))};return t.addEventListener("wheel",e,{passive:!1}),()=>t.removeEventListener("wheel",e)},[s,p]);const G=t=>{var e;P&&((e=h.current)==null||e.focus(),x.current={x:t.clientX,y:t.clientY},t.currentTarget.setPointerCapture(t.pointerId))},O=t=>{var n;const e=x.current;e&&((n=i.current)==null||n.nudge(t.clientX-e.x,t.clientY-e.y),R(),x.current={x:t.clientX,y:t.clientY})},B=()=>{x.current=null},H=t=>{const n={ArrowUp:.05,ArrowRight:.05,ArrowDown:-.05,ArrowLeft:-.05}[t.key];n!==void 0&&(t.preventDefault(),_((p??.5)+n))},j=y,X=j?"brats":"procedural",$=c?`BraTS2023 · ${c.modality} + 预测掩码 · 公开脱敏数据`:"程序化体数据 · 无真实患者数据",L=c?y?`${c.slices} SLICES / T1c + SEG`:`LOADING T1c · ${c.slices} SLICES`:"PROCEDURAL / GLSL";return r.jsxs("div",{ref:h,className:`volume volume--${s}`,"data-webgl":s,"data-source":X,role:"group","aria-label":`体切片扫描器：${U} 层${j?"真实 T1c 影像与 Lite-Mamba 预测掩码":"程序化影像"}切片堆叠成体积，朱红扫描面逐层切换。${ne[s]}`,tabIndex:s==="on"?0:void 0,onPointerDown:G,onPointerMove:O,onPointerUp:B,onPointerCancel:B,onKeyDown:H,children:[r.jsxs("div",{className:"volume__fallback","aria-hidden":"true",children:[Array.from({length:7},(t,e)=>r.jsx("span",{style:{transform:`translateY(${(e-3)*14}px)`}},e)),r.jsx("i",{})]}),s!=="off"&&r.jsx("canvas",{ref:m,className:"volume__canvas","aria-hidden":"true"}),r.jsx("span",{className:"lightbox__corner lightbox__corner--tl","aria-hidden":"true"}),r.jsx("span",{className:"lightbox__corner lightbox__corner--tr","aria-hidden":"true"}),r.jsx("span",{className:"lightbox__corner lightbox__corner--bl","aria-hidden":"true"}),r.jsx("span",{className:"lightbox__corner lightbox__corner--br","aria-hidden":"true"}),r.jsxs("div",{className:"lightbox__top",children:[r.jsx("span",{children:"W-00 · VOLUME STUDY"}),r.jsx("span",{children:L})]}),r.jsxs("div",{className:"volume__hud",children:[r.jsx("span",{className:"volume__note",children:$}),j&&r.jsxs("span",{className:"volume__legend","aria-hidden":"true",children:[r.jsx("i",{className:"volume__swatch volume__swatch--net"})," NET",r.jsx("i",{className:"volume__swatch volume__swatch--ed"})," ED",r.jsx("i",{className:"volume__swatch volume__swatch--et"})," ET"]}),s!=="off"&&r.jsxs("div",{className:"volume__controls",children:[r.jsxs("label",{className:"volume__scan",children:[r.jsx("span",{children:"SCAN"}),r.jsx("input",{type:"range",min:0,max:100,value:Math.round((p??.5)*100),"aria-label":"扫描深度",onChange:t=>_(Number(t.target.value)/100)})]}),r.jsx("button",{type:"button",className:"volume__auto","aria-pressed":p===null,onClick:()=>_(null),children:p===null?"AUTO":"复位"})]}),r.jsx("span",{className:"volume__hint",children:ne[s]})]})]})}export{Te as default};
