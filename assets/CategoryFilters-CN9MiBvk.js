import{t as e}from"./jsx-runtime-Dw_NFuYc.js";var t=e();function n({label:e,getLabel:n,categories:r,active:i,onChange:a}){return(0,t.jsx)(`div`,{role:`group`,"aria-label":e,className:`flex w-full flex-wrap items-start justify-center gap-2 sm:gap-3`,children:r.map(e=>{let r=i===e;return(0,t.jsx)(`button`,{type:`button`,"aria-pressed":r,onClick:()=>a(e),className:`
              inline-flex min-h-[42px] max-w-full shrink-0 cursor-pointer
              items-center justify-center
              rounded-full border px-5 py-2.5 sm:px-8
              text-center text-figma-button-medium leading-figma-button-medium sm:text-figma-button-large sm:leading-figma-button-large
              font-semibold tracking-figma-button-large uppercase
              button-feedback
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-primary-dark
              ${r?`button-feedback-dark border-primary-dark bg-primary-dark text-primary-white`:`border-primary-dark bg-transparent text-primary-dark`}
            `,children:n?n(e):e},e)})})}export{n as t};