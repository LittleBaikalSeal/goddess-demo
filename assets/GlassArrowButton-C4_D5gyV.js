import{n as e,t}from"./jsx-runtime-DHXBON9B.js";/* empty css                         */import{t as n}from"./arrow-right-DPBx_cJE.js";var r=e(),i={refraction:.8,depth:100,frost:4,dispersion:.5,splay:1,lightAngle:-45,lightIntensity:.8},a=`
attribute vec2 position;
varying vec2 uv;
void main() { uv = position * .5 + .5; gl_Position = vec4(position, 0., 1.); }
`,o=`
precision highp float;
uniform sampler2D photo;
uniform float pixel;
uniform vec2 shapeSize;
uniform float glassStyle;
varying vec2 uv;

vec2 rayOffset(vec2 p, float ior) {
  float r = min(length(p), .999);
  // A shallow convex cap with a steep, rolled edge (depth / splay).
  vec3 normal = normalize(vec3(p * (.38 + .9 * pow(r, 6.)), sqrt(1. - r*r)));
  vec3 ray = refract(vec3(0., 0., -1.), normal, 1. / ior);
  return (ray.xy / max(-ray.z, .15) * (16. + 26. * sqrt(1. - r*r)));
}
vec3 frosted(vec2 offset) {
  vec2 coord = .5 + (uv - .5) * .5 + offset / (shapeSize * 2.);
  float frost = glassStyle > 1.5 ? 8. : 2.;
  vec3 color = vec3(0.);
  for (int y = -2; y <= 2; y++) {
    for (int x = -2; x <= 2; x++) {
      float wx = x == 0 ? 6. : (x == -2 || x == 2 ? 1. : 4.);
      float wy = y == 0 ? 6. : (y == -2 || y == 2 ? 1. : 4.);
      vec2 offset = vec2(float(x), float(y)) * frost * .5 / (shapeSize * 2.);
      color += texture2D(photo, coord + offset).rgb * wx * wy / 256.;
    }
  }
  return color;
}

void main() {
  if (glassStyle > .5) {
    vec2 point = (uv - .5) * shapeSize;
    float cap = min(shapeSize.x, shapeSize.y) * .5;
    vec2 straight = max(shapeSize * .5 - cap, 0.);
    vec2 curved = point - clamp(point, -straight, straight);
    float radius = length(curved) / cap;
    float coverage = 1. - smoothstep(1. - pixel, 1., radius);
    if (coverage <= 0.) { gl_FragColor = vec4(0.); return; }
    vec2 normal = curved / cap;
    float ior = glassStyle > 1.5 ? 1.45 : 1.49;
    vec2 offset = rayOffset(normal * .98, ior) * .45;
    vec3 color = vec3(frosted(offset * .98).r, frosted(offset).g, frosted(offset * 1.02).b);
    color = mix(color, vec3(240., 242., 245.) / 255., glassStyle > 1.5 ? .32 : .18);
    float light = dot(normalize(curved + .0001), normalize(vec2(-1., 1.)));
    if (glassStyle < 1.5) {
      // Figma label GLASS: -45deg / 80%. Capsule normals keep both label widths consistent.
      float along = clamp(point.x / (shapeSize.x * .5), -1., 1.);
      float primary = pow(max(light, 0.), .85) * (.85 - .15 * along);
      float secondary = .75 * pow(max(-light, 0.), 1.5) * (.85 + .15 * along);
      float reflection = .48 * (primary + secondary);
      float rim = 1. - smoothstep(.45, 1.15, cap - length(curved));
      color = mix(color, vec3(1.), rim * reflection);
    } else {
      float edge = exp(-pow((radius - .98) / .022, 2.));
      color += vec3(1., .98, .94) * edge * .08 * abs(light);
    }
    gl_FragColor = vec4(color, coverage);
    return;
  }
  gl_FragColor = vec4(0.);
}
`,s=`
precision highp float;
uniform sampler2D photo;
uniform sampler2D originalPhoto;
uniform vec2 shapeSize;
uniform float pixel;
uniform vec4 arrowOptics;
uniform vec3 arrowLight;
uniform float arrowFrost;
uniform float renderPass;
uniform vec2 outputSize;
varying vec2 uv;

vec2 arrowRayOffset(vec2 point, float radius, float channel) {
  float r = min(length(point) / radius, .999);
  vec2 radial = point / radius;
  vec3 normal = normalize(vec3(radial * (.5 + .5 * pow(r, 4.)), sqrt(1. - r*r)));
  float ior = 1. + arrowOptics.x * .625 - channel * arrowOptics.z * .05;
  vec3 ray = refract(vec3(0., 0., -1.), normal, 1. / ior);
  // Depth and the rolled perimeter are calibrated to the 80px Figma button.
  float travel = radius * arrowOptics.y * (.55 + .95 * arrowOptics.w * r*r);
  return ray.xy / max(-ray.z, .15) * travel;
}
vec3 refracted(vec2 point, float channel) {
  vec2 source = point;
  float outerRadius = shapeSize.x * .5;
  float innerRadius = outerRadius - 4.;
  if (length(point) < innerRadius) source += arrowRayOffset(point, innerRadius, channel);
  source += arrowRayOffset(source, outerRadius, channel);
  return texture2D(photo, .5 + source / (shapeSize * 2.)).rgb;
}
vec3 frosted(vec2 axis) {
  vec2 stepUV = axis / outputSize;
  float sigma = max(.5, arrowFrost * .5 * outputSize.x / shapeSize.x);
  vec3 color = vec3(0.);
  float total = 0.;
  for (int i = -16; i <= 16; i++) {
    float weight = exp(-.5 * float(i*i) / (sigma*sigma));
    color += texture2D(photo, uv + stepUV * float(i)).rgb * weight;
    total += weight;
  }
  return color / total;
}
vec3 outerBackdrop(vec2 point, float channel) {
  vec2 source = point + arrowRayOffset(point, shapeSize.x * .5, channel);
  vec2 coord = .5 + source / (shapeSize * 2.);
  vec2 dx = vec2(arrowFrost * .18, 0.) / (shapeSize * 2.);
  vec2 dy = dx.yx;
  return texture2D(originalPhoto, coord).rgb * .4
    + (texture2D(originalPhoto, coord + dx).rgb + texture2D(originalPhoto, coord - dx).rgb
    + texture2D(originalPhoto, coord + dy).rgb + texture2D(originalPhoto, coord - dy).rgb) * .15;
}
void main() {
  vec2 point = (uv - .5) * shapeSize;
  if (renderPass < .5) {
    gl_FragColor = vec4(refracted(point, -1.).r, refracted(point, 0.).g,
      refracted(point, 1.).b, 1.);
    return;
  }
  if (renderPass < 1.5) {
    gl_FragColor = vec4(frosted(vec2(1., 0.)), 1.);
    return;
  }
  float outerRadius = shapeSize.x * .5;
  float radius = length(point) / outerRadius;
  float coverage = 1. - smoothstep(1. - pixel, 1., radius);
  float innerDistance = length(point) - (outerRadius - 4.);
  float inner = 1. - smoothstep(-.5, .5, innerDistance);
  vec3 innerColor = mix(frosted(vec2(0., 1.)), vec3(18., 20., 23.) / 255., .32);
  innerColor = mix(innerColor, vec3(240., 242., 245.) / 255., .18);
  // The 4px outer layer has its own backdrop; inner frost cannot spill into its rim.
  vec3 outerColor = vec3(outerBackdrop(point, -1.).r, outerBackdrop(point, 0.).g,
    outerBackdrop(point, 1.).b);
  vec3 color = mix(mix(outerColor, vec3(18., 20., 23.) / 255., .32), innerColor, inner);
  float direction = dot(normalize(point + .00001), arrowLight.xy);
  float innerEdge = exp(-pow((innerDistance + .35) / .45, 2.));
  float outerEdge = exp(-pow((length(point) - outerRadius + .4) / .4, 2.));
  float lighting = .12 + .58 * max(direction, 0.) + .24 * max(-direction, 0.);
  color = mix(color, vec3(.98, .97, .94), innerEdge * lighting * arrowLight.z);
  color = mix(color, vec3(.85, .90, 1.), outerEdge * lighting * arrowLight.z);
  // Cool rim where the bright backdrop meets the dark housing.
  vec2 innerSample = .5 + normalize(point + .00001) * (outerRadius - 7.) / shapeSize;
  float backdropLight = dot(texture2D(photo, innerSample).rgb, vec3(.2126, .7152, .0722));
  float reflection = smoothstep(.26, .64, backdropLight) * max(point.x / outerRadius, 0.);
  float rim = exp(-pow((innerDistance - 1.6) / 1.5, 2.));
  color = mix(color, vec3(.48, .69, .92), rim * reflection * arrowLight.z);
  gl_FragColor = vec4(color, coverage);
}
`;function c(e,t,n,r=`arrow`){let i=n.left-n.width/2,a=n.top-n.height/2;for(let o of t.tagName===`FIGURE`?[t]:t.querySelectorAll(`figure`)){let t=o.getBoundingClientRect();if(t.right<i||t.left>i+n.width*2||t.bottom<a||t.top>a+n.height*2)continue;let s=getComputedStyle(o);e.save(),e.beginPath(),e.roundRect(t.left,t.top,t.width,t.height,parseFloat(s.borderTopLeftRadius)),e.clip(),e.fillStyle=s.backgroundColor,e.fillRect(t.left,t.top,t.width,t.height);for(let n of o.querySelectorAll(`img`)){if(n.closest(`.before-after__handle, .before-after__label`)||!n.complete||!n.naturalWidth)continue;e.save(),e.filter=s.filter;let r=getComputedStyle(n.closest(`[data-photo-layer]`)??n).clipPath.match(/^inset\(0(?:px)? ([\d.]+)%/);if(r&&(e.beginPath(),e.rect(t.left,t.top,t.width*(1-Number(r[1])/100),t.height),e.clip()),n.dataset.workRotation!==void 0){let r=getComputedStyle(n),i=parseFloat(r.width),a=parseFloat(r.height);e.translate(t.left,t.top),e.scale(t.width/o.offsetWidth,t.height/o.offsetHeight),e.translate(parseFloat(r.left),parseFloat(r.top)),e.rotate(Number(n.dataset.workRotation)*Math.PI/180),e.drawImage(n,-i/2,-a/2,i,a)}else{let r=Math.max(t.width/n.naturalWidth,t.height/n.naturalHeight),i=n.naturalWidth*r,a=n.naturalHeight*r;e.drawImage(n,t.left+(t.width-i)/2,t.top+(t.height-a)/2,i,a)}e.restore()}let c=o.querySelector(`input`),l=e.createLinearGradient(0,t.bottom-t.height*.392,0,t.bottom);l.addColorStop(0,`transparent`),l.addColorStop(1,`rgba(0,0,0,.38)`),e.fillStyle=l,e.fillRect(t.left,t.top,t.width,t.height),c&&r!==`handle`&&(e.fillStyle=`#cccdcf`,e.fillRect(t.left+t.width*Number(c.value)/100-1,t.top,2,t.height)),e.restore()}}function l(e,t,n=`arrow`,r,i=0){let a,o=new IntersectionObserver(s=>{s[s.length-1].isIntersecting&&!a&&(o.disconnect(),a=u(e,t,n,r,i))},{rootMargin:`400px`});return o.observe(e),()=>{o.disconnect(),o.takeRecords(),a?.()}}function u(e,t,n,r,l){let d=e.getContext(`webgl`,{alpha:!0,premultipliedAlpha:!1,preserveDrawingBuffer:!0});if(!d)return()=>{};let f=document.createElement(`canvas`),p=f.getContext(`2d`),m=[],h=d.createProgram(),g=d.createBuffer(),_=d.createTexture(),v=n===`arrow`?[0,1].map(()=>({texture:d.createTexture(),framebuffer:d.createFramebuffer(),width:0,height:0})):[],y=!1,b=0,x=!1,S=!1;function C(){if(!S){d.deleteTexture(_);for(let e of v)d.deleteTexture(e.texture),d.deleteFramebuffer(e.framebuffer);d.deleteBuffer(g),d.deleteProgram(h),m.forEach(e=>d.deleteShader(e)),d.getExtension(`WEBGL_lose_context`)?.loseContext()}}try{for(let[e,t]of[[d.VERTEX_SHADER,a],[d.FRAGMENT_SHADER,n===`arrow`?s:o]]){let n=d.createShader(e);if(m.push(n),d.shaderSource(n,t),d.compileShader(n),!d.getShaderParameter(n,d.COMPILE_STATUS))throw Error(d.getShaderInfoLog(n)||`Glass shader compilation failed`);d.attachShader(h,n)}if(d.linkProgram(h),!d.getProgramParameter(h,d.LINK_STATUS))throw Error(d.getProgramInfoLog(h)||`Glass shader linking failed`)}catch(e){return console.warn(`Glass lens unavailable:`,e),C(),()=>{}}d.useProgram(h),d.bindBuffer(d.ARRAY_BUFFER,g),d.bufferData(d.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),d.STATIC_DRAW);let w=d.getAttribLocation(h,`position`);d.enableVertexAttribArray(w),d.vertexAttribPointer(w,2,d.FLOAT,!1,0,0);for(let e of[_,...v.map(e=>e.texture)])d.bindTexture(d.TEXTURE_2D,e),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MIN_FILTER,d.LINEAR),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_MAG_FILTER,d.LINEAR),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_WRAP_S,d.CLAMP_TO_EDGE),d.texParameteri(d.TEXTURE_2D,d.TEXTURE_WRAP_T,d.CLAMP_TO_EDGE);d.pixelStorei(d.UNPACK_FLIP_Y_WEBGL,!0);let T=d.getUniformLocation(h,`pixel`),E=d.getUniformLocation(h,`shapeSize`),D=d.getUniformLocation(h,`renderPass`),O=d.getUniformLocation(h,`outputSize`);d.uniform1i(d.getUniformLocation(h,`originalPhoto`),1),d.activeTexture(d.TEXTURE1),d.bindTexture(d.TEXTURE_2D,_),d.activeTexture(d.TEXTURE0),d.uniform1f(d.getUniformLocation(h,`glassStyle`),n===`arrow`?0:n===`label`?1:2),d.uniform4f(d.getUniformLocation(h,`arrowOptics`),i.refraction,i.depth/100,i.dispersion,i.splay);let k=i.lightAngle*Math.PI/180;d.uniform3f(d.getUniformLocation(h,`arrowLight`),-Math.cos(k),-Math.sin(k),i.lightIntensity),d.uniform1f(d.getUniformLocation(h,`arrowFrost`),i.frost*Math.SQRT2);let A=-1/0,j;function M(i){if(b=0,y||x||d.isContextLost())return;A=i;let a=e.getBoundingClientRect();if(!a.width||!a.height||a.bottom<0||a.top>innerHeight)return;let o=Math.min(devicePixelRatio||1,2),s=Math.round(a.width*o),l=Math.round(a.height*o);(e.width!==s||e.height!==l)&&(e.width=s,e.height=l,f.width=s*2,f.height=l*2);let u=a.left-a.width/2,m=a.top-a.height/2;p.setTransform(o,0,0,o,-u*o,-m*o),p.fillStyle=getComputedStyle(document.body).backgroundColor,p.fillRect(u,m,a.width*2,a.height*2);let h=t.getBoundingClientRect();p.save(),p.beginPath(),p.rect(h.left,h.top,h.width,h.height),p.clip(),r?r(p,t,a,i):c(p,t,a,n),p.restore();try{d.bindTexture(d.TEXTURE_2D,_),d.texImage2D(d.TEXTURE_2D,0,d.RGBA,d.RGBA,d.UNSIGNED_BYTE,f),d.viewport(0,0,s,l),d.uniform1f(T,2/Math.min(s,l)),d.uniform2f(E,a.width,a.height),d.uniform2f(O,s,l);for(let[e,t]of v.entries()){if(d.bindTexture(d.TEXTURE_2D,t.texture),(t.width!==s||t.height!==l)&&(d.texImage2D(d.TEXTURE_2D,0,d.RGBA,s,l,0,d.RGBA,d.UNSIGNED_BYTE,null),t.width=s,t.height=l),d.bindFramebuffer(d.FRAMEBUFFER,t.framebuffer),d.framebufferTexture2D(d.FRAMEBUFFER,d.COLOR_ATTACHMENT0,d.TEXTURE_2D,t.texture,0),d.checkFramebufferStatus(d.FRAMEBUFFER)!==d.FRAMEBUFFER_COMPLETE)throw Error(`Glass framebuffer unavailable`);d.bindTexture(d.TEXTURE_2D,e===0?_:v[e-1].texture),d.uniform1f(D,e),d.drawArrays(d.TRIANGLES,0,6)}d.bindFramebuffer(d.FRAMEBUFFER,null),d.bindTexture(d.TEXTURE_2D,v.length?v[1].texture:_),d.uniform1f(D,2),d.drawArrays(d.TRIANGLES,0,6),e.dataset.ready=`true`}catch(t){x=!0,delete e.dataset.ready,console.warn(`Glass photo sampling unavailable:`,t)}}let N=!1,P=new IntersectionObserver(e=>{N=e[e.length-1].isIntersecting,N?F():(clearTimeout(j),j=void 0,cancelAnimationFrame(b),b=0)});P.observe(e);function F(){j!==void 0&&(clearTimeout(j),j=void 0),!N||b||y||S||x||(b=requestAnimationFrame(M))}function I(){if(!N||b||j!==void 0||y||S||x)return;let e=A+l-performance.now();e>0?j=window.setTimeout(F,e):F()}function L(t){t.preventDefault(),S=!0,delete e.dataset.ready}function R(){H(),z=u(e,t,n,r,l)}let z,B=new ResizeObserver(F);B.observe(t),B.observe(e);let V=new MutationObserver(l?I:F);V.observe(t,{subtree:!0,childList:!0,attributes:!0,attributeFilter:[`src`,`srcset`,`style`,`class`]}),document.addEventListener(`scroll`,F,!0),window.addEventListener(`resize`,F),t.addEventListener(`load`,F,!0),t.addEventListener(`input`,F),t.addEventListener(`transitionend`,F),e.addEventListener(`webglcontextlost`,L),e.addEventListener(`webglcontextrestored`,R);function H(){y||(y=!0,clearTimeout(j),cancelAnimationFrame(b),P.disconnect(),B.disconnect(),V.disconnect(),document.removeEventListener(`scroll`,F,!0),window.removeEventListener(`resize`,F),t.removeEventListener(`load`,F,!0),t.removeEventListener(`input`,F),t.removeEventListener(`transitionend`,F),e.removeEventListener(`webglcontextlost`,L),e.removeEventListener(`webglcontextrestored`,R),delete e.dataset.ready,C())}return()=>{H(),z?.()}}var d=t();function f({children:e,disabled:t,onClick:n,ariaLabel:i,backgroundRef:a,drawBackdrop:o,mutationInterval:s}){let c=(0,r.useRef)(null);return(0,r.useEffect)(()=>{if(c.current&&a?.current)return l(c.current,a.current,`arrow`,o,s)},[a,o,s]),(0,d.jsxs)(`button`,{type:`button`,className:`glass-arrow`,disabled:t,onClick:n,"aria-label":i,children:[(0,d.jsx)(`canvas`,{ref:c,className:`glass-arrow__surface`,"aria-hidden":`true`}),(0,d.jsx)(`span`,{className:`glass-arrow__inner`,"aria-hidden":`true`,children:e})]})}var p=`data:image/svg+xml,%3csvg%20preserveAspectRatio='none'%20overflow='visible'%20style='display:%20block;'%20width='24'%20height='24'%20viewBox='0%200%2024%2024'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cg%20id='pluses%20/%20arrow-left'%3e%3cpath%20id='Vector'%20d='M12%2019L5%2012L12%205'%20stroke-width='2'%20stroke-linecap='round'%20stroke-linejoin='round'%20stroke='white'/%3e%3cpath%20id='Vector_2'%20d='M19%2012H5'%20stroke-width='2'%20stroke-linecap='round'%20stroke-linejoin='round'%20stroke='white'/%3e%3c/g%3e%3c/svg%3e`;function m({direction:e,plain:t,...r}){return(0,d.jsx)(f,{...r,children:(0,d.jsx)(`img`,{src:e===`left`?p:n,alt:``,className:t?void 0:`glass-arrow__icon`})})}function h({previousLabel:e,nextLabel:t,onMove:n,...r}){return(0,d.jsxs)(d.Fragment,{children:[(0,d.jsx)(m,{...r,direction:`left`,ariaLabel:e,onClick:()=>n(-1)}),(0,d.jsx)(m,{...r,direction:`right`,ariaLabel:t,onClick:()=>n(1)})]})}export{c as a,l as i,h as n,f as r,m as t};