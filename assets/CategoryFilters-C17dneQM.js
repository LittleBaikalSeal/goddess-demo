import{t as e}from"./jsx-runtime-Dw_NFuYc.js";var t=e();function n({ref:e,label:n,getLabel:r,categories:i,active:a,onChange:o}){return(0,t.jsx)(`div`,{ref:e,role:`group`,"aria-label":n,className:`flex w-full flex-wrap items-start justify-center gap-2 sm:gap-3`,children:i.map(e=>{let n=a===e;return(0,t.jsx)(`button`,{type:`button`,"aria-pressed":n,onClick:()=>o(e),className:`
              inline-flex min-h-[42px] max-w-full shrink-0 cursor-pointer
              items-center justify-center
              rounded-full border px-5 py-2.5 sm:px-8
              text-center text-figma-button-medium leading-figma-button-medium sm:text-figma-button-large sm:leading-figma-button-large
              font-semibold tracking-figma-button-large uppercase
              button-feedback
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-primary-dark
              ${n?`button-feedback-dark border-primary-dark bg-primary-dark text-primary-white`:`border-primary-dark bg-transparent text-primary-dark`}
            `,children:r?r(e):e},e)})})}export{n as t};