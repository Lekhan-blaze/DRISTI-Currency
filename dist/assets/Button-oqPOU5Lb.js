import{j as e}from"./index-bUfWEcEb.js";import{c as h}from"./volume-2-z_q6eJy2.js";/**
 * @license lucide-react v0.441.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=h("LoaderCircle",[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56",key:"13zald"}]]),m={primary:`
    bg-gradient-to-r from-cyan-500 to-teal-500
    hover:from-cyan-400 hover:to-teal-400
    active:from-cyan-600 active:to-teal-600
    text-white shadow-lg shadow-cyan-500/20
  `,secondary:`
    bg-[#0f2347] border border-white/10
    hover:bg-[#152d5a] active:bg-[#0a1a3a]
    text-white
  `,danger:`
    bg-red-600 hover:bg-red-500 active:bg-red-700
    text-white shadow-lg shadow-red-600/20
  `,ghost:`
    bg-transparent hover:bg-white/5 active:bg-white/10
    text-white/80 hover:text-white
  `},g={sm:"text-sm px-3 py-1.5 min-h-[36px] rounded-lg gap-1.5",md:"text-base px-5 py-2.5 min-h-[44px] rounded-xl gap-2",lg:"text-lg px-6 py-3 min-h-[48px] rounded-xl gap-2.5",xl:"text-xl px-8 py-4 min-h-[56px] rounded-2xl gap-3"},u=({variant:s="primary",size:i="md",fullWidth:n=!1,loading:t=!1,iconLeft:a,iconRight:r,children:o,disabled:d,className:l="",...c})=>{const x=d||t;return e.jsxs("button",{disabled:x,className:`
        inline-flex items-center justify-center
        font-semibold tracking-wide
        transition-all duration-200
        focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a1633]
        disabled:opacity-50 disabled:cursor-not-allowed
        min-h-[48px]
        ${m[s]}
        ${g[i]}
        ${n?"w-full":""}
        ${l}
      `,...c,children:[t?e.jsx(p,{className:"w-5 h-5 animate-spin","aria-hidden":"true"}):a&&e.jsx("span",{className:"flex-shrink-0","aria-hidden":"true",children:a}),e.jsx("span",{children:o}),!t&&r&&e.jsx("span",{className:"flex-shrink-0","aria-hidden":"true",children:r})]})};export{u as B,p as L};
