import{c as y,b as p,a as j,j as e,N as b,r as v}from"./index-bUfWEcEb.js";import{A as w,V as N}from"./VoiceCommandBar-BuTzIupK.js";import{E as h,H as k}from"./house-JYfK4tD4.js";import{c as g,V,C as S,a as C}from"./volume-2-z_q6eJy2.js";/**
 * @license lucide-react v0.441.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M=g("Clock",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["polyline",{points:"12 6 12 12 16 14",key:"68esgv"}]]);/**
 * @license lucide-react v0.441.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I=g("Settings",[["path",{d:"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z",key:"1qme2f"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]),$=({title:t,showBack:n=!1,compact:s=!1})=>{const a=y(),{settings:c,updateSettings:r}=p(),{speak:o,triggerHaptic:d}=j(),l=c.accessibilityMode==="voice",x=()=>{const i=l?"visual":"voice";r({accessibilityMode:i,highContrast:i==="visual",largeText:i==="visual"}),d("selection"),o(i==="voice"?"Switched to Voice Mode for blind users.":"Switched to Visual Mode for low-vision users.")};return e.jsxs("header",{className:`
        relative flex items-center justify-between
        ${s?"py-3 px-4":"py-5 px-4"}
        transition-all duration-300 border-b border-cyan-500/10
      `,children:[e.jsx("div",{className:"w-20 flex items-center",children:n&&e.jsxs("button",{type:"button",onClick:()=>a("/home"),className:`
              px-2.5 py-2 rounded-xl
              text-white/90 hover:text-white
              hover:bg-white/10 active:bg-white/20
              transition-colors duration-200
              min-w-[48px] min-h-[48px]
              flex items-center gap-1 font-bold text-xs
            `,"aria-label":"Back to home screen",children:[e.jsx(w,{className:"w-5 h-5","aria-hidden":"true"}),e.jsx("span",{children:"Back"})]})}),e.jsxs("div",{className:"flex items-center justify-center gap-2 select-none flex-1 text-center",children:[!s&&e.jsxs("div",{className:"relative",children:[e.jsx(h,{className:"w-7 h-7 text-cyan-400","aria-hidden":"true"}),e.jsx("div",{className:"absolute inset-0 blur-md bg-cyan-400/30 rounded-full"})]}),e.jsx("h1",{className:`
            font-extrabold tracking-wide
            bg-gradient-to-r from-cyan-400 to-teal-400
            bg-clip-text text-transparent
            ${s?"text-lg":"text-xl"}
          `,children:t||"DRISHTI AI"})]}),e.jsx("div",{className:"w-auto flex items-center justify-end",children:e.jsx("button",{type:"button",onClick:x,"aria-label":`Accessibility mode is currently ${l?"Voice Mode for blind users":"Visual Mode for low-vision users"}. Tap to switch mode.`,className:`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-black transition-all min-h-[44px] border ${l?"bg-cyan-500/20 text-cyan-300 border-cyan-400/50 hover:bg-cyan-500/30":"bg-yellow-400/20 text-yellow-300 border-yellow-400/50 hover:bg-yellow-400/30"}`,children:l?e.jsxs(e.Fragment,{children:[e.jsx(V,{className:"w-3.5 h-3.5","aria-hidden":"true"}),e.jsx("span",{children:"VOICE"})]}):e.jsxs(e.Fragment,{children:[e.jsx(h,{className:"w-3.5 h-3.5","aria-hidden":"true"}),e.jsx("span",{children:"VISUAL"})]})})})]})},E=[{to:"/home",label:"Home",icon:k},{to:"/history",label:"History",icon:M}],H=[{to:"/settings",label:"Settings",icon:I},{to:"/help",label:"Help",icon:C}];function f({to:t,label:n,icon:s}){return e.jsx(b,{to:t,end:t==="/home",className:({isActive:a})=>`relative flex flex-col items-center justify-center
         min-w-[60px] min-h-[56px] py-2 px-2 rounded-xl transition-colors duration-200
         ${a?"text-cyan-400":"text-white/50 hover:text-white/80"}`,"aria-label":n,children:({isActive:a})=>e.jsxs(e.Fragment,{children:[a&&e.jsx("span",{className:"absolute -top-px left-1/2 -translate-x-1/2 w-6 h-[3px] rounded-full bg-gradient-to-r from-cyan-400 to-teal-400","aria-hidden":"true"}),e.jsx(s,{className:`w-5 h-5 transition-transform duration-200 ${a?"scale-110":""}`,"aria-hidden":"true"}),e.jsx("span",{className:"text-[10px] mt-0.5 font-medium",children:n})]})})}const L=()=>e.jsx("nav",{className:"fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 backdrop-blur-xl bg-[#0a1633]/90","aria-label":"Main navigation",children:e.jsxs("div",{className:"max-w-lg mx-auto flex items-center justify-around",children:[E.map(t=>e.jsx(f,{...t},t.to)),e.jsx(b,{to:"/scan","aria-label":"Scan currency note",className:"relative flex flex-col items-center justify-center -mt-5 mx-1",children:({isActive:t})=>e.jsx("span",{className:`
                w-14 h-14 rounded-full flex items-center justify-center
                bg-gradient-to-br from-cyan-400 to-teal-500
                shadow-lg shadow-cyan-400/40
                transition-all duration-200
                ${t?"ring-4 ring-cyan-400/50 scale-105":"hover:scale-105 active:scale-95"}
              `,children:e.jsx(S,{className:"w-7 h-7 text-gray-950","aria-hidden":"true"})})}),H.map(t=>e.jsx(f,{...t},t.to))]})}),D=({children:t,title:n,showNav:s=!0,showBack:a=!1,onCaptureRequested:c})=>{const r=y(),{settings:o}=p(),{highContrast:d,largeText:l,accessibilityMode:x}=o,i=x==="visual";return v.useEffect(()=>{if(!a)return;const m=u=>{u.key==="Escape"&&(u.preventDefault(),r("/home"))};return window.addEventListener("keydown",m),()=>window.removeEventListener("keydown",m)},[a,r]),e.jsxs("div",{className:`
        min-h-screen bg-[#0a1633] text-white selection:bg-cyan-500 selection:text-black
        ${d||i?"contrast-125 font-medium":""}
        ${l||i?"text-lg":"text-base"}
      `,children:[e.jsx("a",{href:"#main-content",className:"sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:p-3 focus:bg-cyan-400 focus:text-navy-950 focus:font-extrabold focus:rounded-xl",children:"Skip to main content"}),e.jsxs("div",{className:"max-w-lg mx-auto flex flex-col min-h-screen relative",children:[e.jsx($,{title:n,showBack:a,compact:!!n}),e.jsx("main",{id:"main-content",role:"main",className:`
            flex-1 px-4 ${s?"pb-36":"pb-8"} pt-3
            animate-[fadeSlideIn_0.25s_ease-out_forwards]
          `,children:t}),s&&e.jsxs(e.Fragment,{children:[e.jsx(N,{onCaptureRequested:c}),e.jsx(L,{})]})]}),e.jsx("style",{children:`
        @keyframes fadeSlideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `})]})};export{M as C,D as L,I as S};
