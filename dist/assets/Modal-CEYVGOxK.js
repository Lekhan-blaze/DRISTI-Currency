import{r as s,j as t}from"./index-bUfWEcEb.js";import{X as b}from"./VoiceCommandBar-BuTzIupK.js";const y=({open:o,onClose:r,title:i,children:f,className:x=""})=>{const a=s.useRef(null),c=s.useRef(null),d=s.useCallback(e=>{if(e.key!=="Tab"||!a.current)return;const n=a.current.querySelectorAll('a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])');if(n.length===0)return;const u=n[0],m=n[n.length-1];e.shiftKey?document.activeElement===u&&(e.preventDefault(),m.focus()):document.activeElement===m&&(e.preventDefault(),u.focus())},[]),l=s.useCallback(e=>{e.key==="Escape"&&r(),d(e)},[r,d]);return s.useEffect(()=>(o&&(c.current=document.activeElement,document.addEventListener("keydown",l),document.body.style.overflow="hidden",requestAnimationFrame(()=>{var n;const e=(n=a.current)==null?void 0:n.querySelector('button, [tabindex]:not([tabindex="-1"])');e==null||e.focus()})),()=>{var e;document.removeEventListener("keydown",l),document.body.style.overflow="",(e=c.current)==null||e.focus()}),[o,l]),o?t.jsxs("div",{className:"fixed inset-0 z-[100] flex items-end sm:items-center justify-center","aria-hidden":"true",children:[t.jsx("div",{className:"absolute inset-0 bg-black/60 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]",onClick:r}),t.jsxs("div",{ref:a,role:"dialog","aria-modal":"true","aria-label":i||"Dialog",className:`
          relative z-10 w-full max-w-lg
          bg-[#0f2347] border border-white/10 rounded-t-2xl sm:rounded-2xl
          shadow-2xl shadow-black/40
          animate-[slideUp_0.3s_ease-out]
          ${x}
        `,children:[t.jsxs("div",{className:"flex items-center justify-between p-4 border-b border-white/10",children:[i&&t.jsx("h2",{className:"text-lg font-semibold text-white",children:i}),t.jsx("button",{onClick:r,className:`
              ml-auto p-2 rounded-xl
              text-white/60 hover:text-white hover:bg-white/10
              transition-colors duration-200
              min-w-[44px] min-h-[44px]
              flex items-center justify-center
            `,"aria-label":"Close dialog",children:t.jsx(b,{className:"w-5 h-5"})})]}),t.jsx("div",{className:"p-4",children:f})]}),t.jsx("style",{children:`
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `})]}):null};export{y as M};
