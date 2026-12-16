(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){if(e===void 0)throw ReferenceError(`this hasn't been initialised - super() hasn't been called`);return e}function t(e,t){e.prototype=Object.create(t.prototype),e.prototype.constructor=e,e.__proto__=t}var n={autoSleep:120,force3D:`auto`,nullTargetWarn:1,units:{lineHeight:``}},r={duration:.5,overwrite:!1,delay:0},i,a,o,s=1e8,c=1/s,l=Math.PI*2,u=l/4,d=0,f=Math.sqrt,p=Math.cos,m=Math.sin,h=function(e){return typeof e==`string`},g=function(e){return typeof e==`function`},_=function(e){return typeof e==`number`},v=function(e){return e===void 0},y=function(e){return typeof e==`object`},b=function(e){return e!==!1},x=function(){return typeof window<`u`},S=function(e){return g(e)||h(e)},C=typeof ArrayBuffer==`function`&&ArrayBuffer.isView||function(){},w=Array.isArray,T=/random\([^)]+\)/g,E=/,\s*/g,D=/(?:-?\.?\d|\.)+/gi,O=/[-+=.]*\d+[.e\-+]*\d*[e\-+]*\d*/g,k=/[-+=.]*\d+[.e-]*\d*[a-z%]*/g,A=/[-+=.]*\d+\.?\d*(?:e-|e\+)?\d*/gi,j=/[+-]=-?[.\d]+/,M=/[^,'"\[\]\s]+/gi,N=/^[+\-=e\s\d]*\d+[.\d]*([a-z]*|%)\s*$/i,P,F,ee,I,L={},R={},z,B=function(e){return(R=q(e,L))&&Gn},te=function(e,t){return console.warn(`Invalid property`,e,`set to`,t,`Missing plugin? gsap.registerPlugin()`)},V=function(e,t){return!t&&console.warn(e)},ne=function(e,t){return e&&(L[e]=t)&&R&&(R[e]=t)||L},re=function(){return 0},ie={suppressEvents:!0,isStart:!0,kill:!1},H={suppressEvents:!0,kill:!1},U={suppressEvents:!0},ae={},W=[],oe={},se,ce={},le={},ue=30,de=[],fe=``,pe=function(e){var t=e[0],n,r;if(y(t)||g(t)||(e=[e]),!(n=(t._gsap||{}).harness)){for(r=de.length;r--&&!de[r].targetTest(t););n=de[r]}for(r=e.length;r--;)e[r]&&(e[r]._gsap||(e[r]._gsap=new en(e[r],n)))||e.splice(r,1);return e},me=function(e){return e._gsap||pe(ct(e))[0]._gsap},G=function(e,t,n){return(n=e[t])&&g(n)?e[t]():v(n)&&e.getAttribute&&e.getAttribute(t)||n},he=function(e,t){return(e=e.split(`,`)).forEach(t)||e},K=function(e){return Math.round(e*1e5)/1e5||0},ge=function(e){return Math.round(e*1e7)/1e7||0},_e=function(e,t){var n=t.charAt(0),r=parseFloat(t.substr(2));return e=parseFloat(e),n===`+`?e+r:n===`-`?e-r:n===`*`?e*r:e/r},ve=function(e,t){for(var n=t.length,r=0;e.indexOf(t[r])<0&&++r<n;);return r<n},ye=function(){var e=W.length,t=W.slice(0),n,r;for(oe={},W.length=0,n=0;n<e;n++)r=t[n],r&&r._lazy&&(r.render(r._lazy[0],r._lazy[1],!0)._lazy=0)},be=function(e){return!!(e._initted||e._startAt||e.add)},xe=function(e,t,n,r){W.length&&!a&&ye(),e.render(t,n,r||!!(a&&t<0&&be(e))),W.length&&!a&&ye()},Se=function(e){var t=parseFloat(e);return(t||t===0)&&(e+``).match(M).length<2?t:h(e)?e.trim():e},Ce=function(e){return e},we=function(e,t){for(var n in t)n in e||(e[n]=t[n]);return e},Te=function(e){return function(t,n){for(var r in n)r in t||r===`duration`&&e||r===`ease`||(t[r]=n[r])}},q=function(e,t){for(var n in t)e[n]=t[n];return e},Ee=function e(t,n){for(var r in n)r!==`__proto__`&&r!==`constructor`&&r!==`prototype`&&(t[r]=y(n[r])?e(t[r]||(t[r]={}),n[r]):n[r]);return t},De=function(e,t){var n={},r;for(r in e)r in t||(n[r]=e[r]);return n},Oe=function(e){var t=e.parent||P,n=e.keyframes?Te(w(e.keyframes)):we;if(b(e.inherit))for(;t;)n(e,t.vars.defaults),t=t.parent||t._dp;return e},ke=function(e,t){for(var n=e.length,r=n===t.length;r&&n--&&e[n]===t[n];);return n<0},Ae=function(e,t,n,r,i){n===void 0&&(n=`_first`),r===void 0&&(r=`_last`);var a=e[r],o;if(i)for(o=t[i];a&&a[i]>o;)a=a._prev;return a?(t._next=a._next,a._next=t):(t._next=e[n],e[n]=t),t._next?t._next._prev=t:e[r]=t,t._prev=a,t.parent=t._dp=e,t},je=function(e,t,n,r){n===void 0&&(n=`_first`),r===void 0&&(r=`_last`);var i=t._prev,a=t._next;i?i._next=a:e[n]===t&&(e[n]=a),a?a._prev=i:e[r]===t&&(e[r]=i),t._next=t._prev=t.parent=null},Me=function(e,t){e.parent&&(!t||e.parent.autoRemoveChildren)&&e.parent.remove&&e.parent.remove(e),e._act=0},Ne=function(e,t){if(e&&(!t||t._end>e._dur||t._start<0))for(var n=e;n;)n._dirty=1,n=n.parent;return e},Pe=function(e){for(var t=e.parent;t&&t.parent;)t._dirty=1,t.totalDuration(),t=t.parent;return e},Fe=function(e,t,n,r){return e._startAt&&(a?e._startAt.revert(H):e.vars.immediateRender&&!e.vars.autoRevert||e._startAt.render(t,!0,r))},Ie=function e(t){return!t||t._ts&&e(t.parent)},Le=function(e){return e._repeat?Re(e._tTime,e=e.duration()+e._rDelay)*e:0},Re=function(e,t){var n=Math.floor(e=ge(e/t));return e&&n===e?n-1:n},ze=function(e,t){return(e-t._start)*t._ts+(t._ts>=0?0:t._dirty?t.totalDuration():t._tDur)},Be=function(e){return e._end=ge(e._start+(e._tDur/Math.abs(e._ts||e._rts||c)||0))},Ve=function(e,t){var n=e._dp;return n&&n.smoothChildTiming&&e._ts&&(e._start=ge(n._time-(e._ts>0?t/e._ts:((e._dirty?e.totalDuration():e._tDur)-t)/-e._ts)),Be(e),n._dirty||Ne(n,e)),e},He=function(e,t){var n;if((t._time||!t._dur&&t._initted||t._start<e._time&&(t._dur||!t.add))&&(n=ze(e.rawTime(),t),(!t._dur||nt(0,t.totalDuration(),n)-t._tTime>c)&&t.render(n,!0)),Ne(e,t)._dp&&e._initted&&e._time>=e._dur&&e._ts){if(e._dur<e.duration())for(n=e;n._dp;)n.rawTime()>=0&&n.totalTime(n._tTime),n=n._dp;e._zTime=-c}},Ue=function(e,t,n,r){return t.parent&&Me(t),t._start=ge((_(n)?n:n||e!==P?$e(e,n,t):e._time)+t._delay),t._end=ge(t._start+(t.totalDuration()/Math.abs(t.timeScale())||0)),Ae(e,t,`_first`,`_last`,e._sort?`_start`:0),qe(t)||(e._recent=t),r||He(e,t),e._ts<0&&Ve(e,e._tTime),e},We=function(e,t){return(L.ScrollTrigger||te(`scrollTrigger`,t))&&L.ScrollTrigger.create(t,e)},Ge=function(e,t,n,r,i){if(un(e,t,i),!e._initted)return 1;if(!n&&e._pt&&!a&&(e._dur&&e.vars.lazy!==!1||!e._dur&&e.vars.lazy)&&se!==Bt.frame)return W.push(e),e._lazy=[i,r],1},Ke=function e(t){var n=t.parent;return n&&n._ts&&n._initted&&!n._lock&&(n.rawTime()<0||e(n))},qe=function(e){var t=e.data;return t===`isFromStart`||t===`isStart`},Je=function(e,t,n,r){var i=e.ratio,o=t<0||!t&&(!e._start&&Ke(e)&&(e._initted||!qe(e))||(e._ts<0||e._dp._ts<0)&&!qe(e))?0:1,s=e._rDelay,l=0,u,d,f;if(s&&e._repeat&&(l=nt(0,e._tDur,t),d=Re(l,s),e._yoyo&&d&1&&(o=1-o),d!==Re(e._tTime,s)&&(i=1-o,e.vars.repeatRefresh&&e._initted&&e.invalidate())),o!==i||a||r||e._zTime===c||!t&&e._zTime){if(!e._initted&&Ge(e,t,r,n,l))return;for(f=e._zTime,e._zTime=t||(n?c:0),n||=t&&!f,e.ratio=o,e._from&&(o=1-o),e._time=0,e._tTime=l,u=e._pt;u;)u.r(o,u.d),u=u._next;t<0&&Fe(e,t,n,!0),e._onUpdate&&!n&&Tt(e,`onUpdate`),l&&e._repeat&&!n&&e.parent&&Tt(e,`onRepeat`),(t>=e._tDur||t<0)&&e.ratio===o&&(o&&Me(e,1),!n&&!a&&(Tt(e,o?`onComplete`:`onReverseComplete`,!0),e._prom&&e._prom()))}else e._zTime||=t},Ye=function(e,t,n){var r;if(n>t)for(r=e._first;r&&r._start<=n;){if(r.data===`isPause`&&r._start>t)return r;r=r._next}else for(r=e._last;r&&r._start>=n;){if(r.data===`isPause`&&r._start<t)return r;r=r._prev}},Xe=function(e,t,n,r){var i=e._repeat,a=ge(t)||0,o=e._tTime/e._tDur;return o&&!r&&(e._time*=a/e._dur),e._dur=a,e._tDur=i?i<0?1e10:ge(a*(i+1)+e._rDelay*i):a,o>0&&!r&&Ve(e,e._tTime=e._tDur*o),e.parent&&Be(e),n||Ne(e.parent,e),e},Ze=function(e){return e instanceof nn?Ne(e):Xe(e,e._dur)},Qe={_start:0,endTime:re,totalDuration:re},$e=function e(t,n,r){var i=t.labels,a=t._recent||Qe,o=t.duration()>=s?a.endTime(!1):t._dur,c,l,u;return h(n)&&(isNaN(n)||n in i)?(l=n.charAt(0),u=n.substr(-1)===`%`,c=n.indexOf(`=`),l===`<`||l===`>`?(c>=0&&(n=n.replace(/=/,``)),(l===`<`?a._start:a.endTime(a._repeat>=0))+(parseFloat(n.substr(1))||0)*(u?(c<0?a:r).totalDuration()/100:1)):c<0?(n in i||(i[n]=o),i[n]):(l=parseFloat(n.charAt(c-1)+n.substr(c+1)),u&&r&&(l=l/100*(w(r)?r[0]:r).totalDuration()),c>1?e(t,n.substr(0,c-1),r)+l:o+l)):n==null?o:+n},et=function(e,t,n){var r=_(t[1]),i=(r?2:1)+(e<2?0:1),a=t[i],o,s;if(r&&(a.duration=t[1]),a.parent=n,e){for(o=a,s=n;s&&!(`immediateRender`in o);)o=s.vars.defaults||{},s=b(s.vars.inherit)&&s.parent;a.immediateRender=b(o.immediateRender),e<2?a.runBackwards=1:a.startAt=t[i-1]}return new _n(t[0],a,t[i+1])},tt=function(e,t){return e||e===0?t(e):t},nt=function(e,t,n){return n<e?e:n>t?t:n},rt=function(e,t){return!h(e)||!(t=N.exec(e))?``:t[1]},it=function(e,t,n){return tt(n,function(n){return nt(e,t,n)})},at=[].slice,ot=function(e,t){return e&&y(e)&&`length`in e&&(!t&&!e.length||e.length-1 in e&&y(e[0]))&&!e.nodeType&&e!==F},st=function(e,t,n){return n===void 0&&(n=[]),e.forEach(function(e){var r;return h(e)&&!t||ot(e,1)?(r=n).push.apply(r,ct(e)):n.push(e)})||n},ct=function(e,t,n){return o&&!t&&o.selector?o.selector(e):h(e)&&!n&&(ee||!Vt())?at.call((t||I).querySelectorAll(e),0):w(e)?st(e,n):ot(e)?at.call(e,0):e?[e]:[]},lt=function(e){return e=ct(e)[0]||V(`Invalid scope`)||{},function(t){var n=e.current||e.nativeElement||e;return ct(t,n.querySelectorAll?n:n===e?V(`Invalid scope`)||I.createElement(`div`):e)}},ut=function(e){return e.sort(function(){return .5-Math.random()})},dt=function(e){if(g(e))return e;var t=y(e)?e:{each:e},n=Yt(t.ease),r=t.from||0,i=parseFloat(t.base)||0,a={},o=r>0&&r<1,c=isNaN(r)||o,l=t.axis,u=r,d=r;return h(r)?u=d={center:.5,edges:.5,end:1}[r]||0:!o&&c&&(u=r[0],d=r[1]),function(e,o,p){var m=(p||t).length,h=a[m],g,_,v,y,b,x,S,C,w;if(!h){if(w=t.grid===`auto`?0:(t.grid||[1,s])[1],!w){for(S=-s;S<(S=p[w++].getBoundingClientRect().left)&&w<m;);w<m&&w--}for(h=a[m]=[],g=c?Math.min(w,m)*u-.5:r%w,_=w===s?0:c?m*d/w-.5:r/w|0,S=0,C=s,x=0;x<m;x++)v=x%w-g,y=_-(x/w|0),h[x]=b=l?Math.abs(l===`y`?y:v):f(v*v+y*y),b>S&&(S=b),b<C&&(C=b);r===`random`&&ut(h),h.max=S-C,h.min=C,h.v=m=(parseFloat(t.amount)||parseFloat(t.each)*(w>m?m-1:l?l===`y`?m/w:w:Math.max(w,m/w))||0)*(r===`edges`?-1:1),h.b=m<0?i-m:i,h.u=rt(t.amount||t.each)||0,n=n&&m<0?Jt(n):n}return m=(h[e]-h.min)/h.max||0,ge(h.b+(n?n(m):m)*h.v)+h.u}},ft=function(e){var t=10**((e+``).split(`.`)[1]||``).length;return function(n){var r=ge(Math.round(parseFloat(n)/e)*e*t);return(r-r%1)/t+(_(n)?0:rt(n))}},pt=function(e,t){var n=w(e),r,i;return!n&&y(e)&&(r=n=e.radius||s,e.values?(e=ct(e.values),(i=!_(e[0]))&&(r*=r)):e=ft(e.increment)),tt(t,n?g(e)?function(t){return i=e(t),Math.abs(i-t)<=r?i:t}:function(t){for(var n=parseFloat(i?t.x:t),a=parseFloat(i?t.y:0),o=s,c=0,l=e.length,u,d;l--;)i?(u=e[l].x-n,d=e[l].y-a,u=u*u+d*d):u=Math.abs(e[l]-n),u<o&&(o=u,c=l);return c=!r||o<=r?e[c]:t,i||c===t||_(t)?c:c+rt(t)}:ft(e))},mt=function(e,t,n,r){return tt(w(e)?!t:n===!0?!!(n=0):!r,function(){return w(e)?e[~~(Math.random()*e.length)]:(n||=1e-5)&&(r=n<1?10**((n+``).length-2):1)&&Math.floor(Math.round((e-n/2+Math.random()*(t-e+n*.99))/n)*n*r)/r})},ht=function(){var e=[...arguments];return function(t){return e.reduce(function(e,t){return t(e)},t)}},gt=function(e,t){return function(n){return e(parseFloat(n))+(t||rt(n))}},_t=function(e,t,n){return St(e,t,0,1,n)},vt=function(e,t,n){return tt(n,function(n){return e[~~t(n)]})},yt=function e(t,n,r){var i=n-t;return w(t)?vt(t,e(0,t.length),n):tt(r,function(e){return(i+(e-t)%i)%i+t})},bt=function e(t,n,r){var i=n-t,a=i*2;return w(t)?vt(t,e(0,t.length-1),n):tt(r,function(e){return e=(a+(e-t)%a)%a||0,t+(e>i?a-e:e)})},xt=function(e){return e.replace(T,function(e){var t=e.indexOf(`[`)+1,n=e.substring(t||7,t?e.indexOf(`]`):e.length-1).split(E);return mt(t?n:+n[0],t?0:+n[1],+n[2]||1e-5)})},St=function(e,t,n,r,i){var a=t-e,o=r-n;return tt(i,function(t){return n+((t-e)/a*o||0)})},Ct=function e(t,n,r,i){var a=isNaN(t+n)?0:function(e){return(1-e)*t+e*n};if(!a){var o=h(t),s={},c,l,u,d,f;if(r===!0&&(i=1)&&(r=null),o)t={p:t},n={p:n};else if(w(t)&&!w(n)){for(u=[],d=t.length,f=d-2,l=1;l<d;l++)u.push(e(t[l-1],t[l]));d--,a=function(e){e*=d;var t=Math.min(f,~~e);return u[t](e-t)},r=n}else i||(t=q(w(t)?[]:{},t));if(!u){for(c in n)an.call(s,t,c,`get`,n[c]);a=function(e){return En(e,s)||(o?t.p:t)}}}return tt(r,a)},wt=function(e,t,n){var r=e.labels,i=s,a,o,c;for(a in r)o=r[a]-t,o<0==!!n&&o&&i>(o=Math.abs(o))&&(c=a,i=o);return c},Tt=function(e,t,n){var r=e.vars,i=r[t],a=o,s=e._ctx,c,l,u;if(i)return c=r[t+`Params`],l=r.callbackScope||e,n&&W.length&&ye(),s&&(o=s),u=c?i.apply(l,c):i.call(l),o=a,u},Et=function(e){return Me(e),e.scrollTrigger&&e.scrollTrigger.kill(!!a),e.progress()<1&&Tt(e,`onInterrupt`),e},Dt,Ot=[],kt=function(e){if(e){if(e=!e.name&&e.default||e,x()||e.headless){var t=e.name,n=g(e),r=t&&!n&&e.init?function(){this._props=[]}:e,i={init:re,render:En,add:an,kill:On,modifier:Dn,rawVars:0},a={targetTest:0,get:0,getSetter:Sn,aliases:{},register:0};if(Vt(),e!==r){if(ce[t])return;we(r,we(De(e,i),a)),q(r.prototype,q(i,De(e,a))),ce[r.prop=t]=r,e.targetTest&&(de.push(r),ae[t]=1),t=(t===`css`?`CSS`:t.charAt(0).toUpperCase()+t.substr(1))+`Plugin`}ne(t,r),e.register&&e.register(Gn,r,jn)}else Ot.push(e)}},At=255,jt={aqua:[0,At,At],lime:[0,At,0],silver:[192,192,192],black:[0,0,0],maroon:[128,0,0],teal:[0,128,128],blue:[0,0,At],navy:[0,0,128],white:[At,At,At],olive:[128,128,0],yellow:[At,At,0],orange:[At,165,0],gray:[128,128,128],purple:[128,0,128],green:[0,128,0],red:[At,0,0],pink:[At,192,203],cyan:[0,At,At],transparent:[At,At,At,0]},Mt=function(e,t,n){return e+=e<0?1:e>1?-1:0,(e*6<1?t+(n-t)*e*6:e<.5?n:e*3<2?t+(n-t)*(2/3-e)*6:t)*At+.5|0},Nt=function(e,t,n){var r=e?_(e)?[e>>16,e>>8&At,e&At]:0:jt.black,i,a,o,s,c,l,u,d,f,p;if(!r){if(e.substr(-1)===`,`&&(e=e.substr(0,e.length-1)),jt[e])r=jt[e];else if(e.charAt(0)===`#`){if(e.length<6&&(i=e.charAt(1),a=e.charAt(2),o=e.charAt(3),e=`#`+i+i+a+a+o+o+(e.length===5?e.charAt(4)+e.charAt(4):``)),e.length===9)return r=parseInt(e.substr(1,6),16),[r>>16,r>>8&At,r&At,parseInt(e.substr(7),16)/255];e=parseInt(e.substr(1),16),r=[e>>16,e>>8&At,e&At]}else if(e.substr(0,3)===`hsl`){if(r=p=e.match(D),!t)s=r[0]%360/360,c=r[1]/100,l=r[2]/100,a=l<=.5?l*(c+1):l+c-l*c,i=l*2-a,r.length>3&&(r[3]*=1),r[0]=Mt(s+1/3,i,a),r[1]=Mt(s,i,a),r[2]=Mt(s-1/3,i,a);else if(~e.indexOf(`=`))return r=e.match(O),n&&r.length<4&&(r[3]=1),r}else r=e.match(D)||jt.transparent;r=r.map(Number)}return t&&!p&&(i=r[0]/At,a=r[1]/At,o=r[2]/At,u=Math.max(i,a,o),d=Math.min(i,a,o),l=(u+d)/2,u===d?s=c=0:(f=u-d,c=l>.5?f/(2-u-d):f/(u+d),s=u===i?(a-o)/f+(a<o?6:0):u===a?(o-i)/f+2:(i-a)/f+4,s*=60),r[0]=~~(s+.5),r[1]=~~(c*100+.5),r[2]=~~(l*100+.5)),n&&r.length<4&&(r[3]=1),r},Pt=function(e){var t=[],n=[],r=-1;return e.split(It).forEach(function(e){var i=e.match(k)||[];t.push.apply(t,i),n.push(r+=i.length+1)}),t.c=n,t},Ft=function(e,t,n){var r=``,i=(e+r).match(It),a=t?`hsla(`:`rgba(`,o=0,s,c,l,u;if(!i)return e;if(i=i.map(function(e){return(e=Nt(e,t,1))&&a+(t?e[0]+`,`+e[1]+`%,`+e[2]+`%,`+e[3]:e.join(`,`))+`)`}),n&&(l=Pt(e),s=n.c,s.join(r)!==l.c.join(r)))for(c=e.replace(It,`1`).split(k),u=c.length-1;o<u;o++)r+=c[o]+(~s.indexOf(o)?i.shift()||a+`0,0,0,0)`:(l.length?l:i.length?i:n).shift());if(!c)for(c=e.split(It),u=c.length-1;o<u;o++)r+=c[o]+i[o];return r+c[u]},It=function(){var e=`(?:\\b(?:(?:rgb|rgba|hsl|hsla)\\(.+?\\))|\\B#(?:[0-9a-f]{3,4}){1,2}\\b`,t;for(t in jt)e+=`|`+t+`\\b`;return RegExp(e+`)`,`gi`)}(),Lt=/hsl[a]?\(/,Rt=function(e){var t=e.join(` `),n;if(It.lastIndex=0,It.test(t))return n=Lt.test(t),e[1]=Ft(e[1],n),e[0]=Ft(e[0],n,Pt(e[1])),!0},zt,Bt=function(){var e=Date.now,t=500,n=33,r=e(),i=r,a=1e3/240,o=a,s=[],c,l,u,d,f,p,m=function u(m){var h=e()-i,g=m===!0,_,v,y,b;if((h>t||h<0)&&(r+=h-n),i+=h,y=i-r,_=y-o,(_>0||g)&&(b=++d.frame,f=y-d.time*1e3,d.time=y/=1e3,o+=_+(_>=a?4:a-_),v=1),g||(c=l(u)),v)for(p=0;p<s.length;p++)s[p](y,f,b,m)};return d={time:0,frame:0,tick:function(){m(!0)},deltaRatio:function(e){return f/(1e3/(e||60))},wake:function(){z&&(!ee&&x()&&(F=ee=window,I=F.document||{},L.gsap=Gn,(F.gsapVersions||(F.gsapVersions=[])).push(Gn.version),B(R||F.GreenSockGlobals||!F.gsap&&F||{}),Ot.forEach(kt)),u=typeof requestAnimationFrame<`u`&&requestAnimationFrame,c&&d.sleep(),l=u||function(e){return setTimeout(e,o-d.time*1e3+1|0)},zt=1,m(2))},sleep:function(){(u?cancelAnimationFrame:clearTimeout)(c),zt=0,l=re},lagSmoothing:function(e,r){t=e||1/0,n=Math.min(r||33,t)},fps:function(e){a=1e3/(e||240),o=d.time*1e3+a},add:function(e,t,n){var r=t?function(t,n,i,a){e(t,n,i,a),d.remove(r)}:e;return d.remove(e),s[n?`unshift`:`push`](r),Vt(),r},remove:function(e,t){~(t=s.indexOf(e))&&s.splice(t,1)&&p>=t&&p--},_listeners:s},d}(),Vt=function(){return!zt&&Bt.wake()},Ht={},Ut=/^[\d.\-M][\d.\-,\s]/,Wt=/["']/g,Gt=function(e){for(var t={},n=e.substr(1,e.length-3).split(`:`),r=n[0],i=1,a=n.length,o,s,c;i<a;i++)s=n[i],o=i===a-1?s.length:s.lastIndexOf(`,`),c=s.substr(0,o),t[r]=isNaN(c)?c.replace(Wt,``).trim():+c,r=s.substr(o+1).trim();return t},Kt=function(e){var t=e.indexOf(`(`)+1,n=e.indexOf(`)`),r=e.indexOf(`(`,t);return e.substring(t,~r&&r<n?e.indexOf(`)`,n+1):n)},qt=function(e){var t=(e+``).split(`(`),n=Ht[t[0]];return n&&t.length>1&&n.config?n.config.apply(null,~e.indexOf(`{`)?[Gt(t[1])]:Kt(e).split(`,`).map(Se)):Ht._CE&&Ut.test(e)?Ht._CE(``,e):n},Jt=function(e){return function(t){return 1-e(1-t)}},Yt=function(e,t){return e&&(g(e)?e:Ht[e]||qt(e))||t},Xt=function(e,t,n,r){n===void 0&&(n=function(e){return 1-t(1-e)}),r===void 0&&(r=function(e){return e<.5?t(e*2)/2:1-t((1-e)*2)/2});var i={easeIn:t,easeOut:n,easeInOut:r},a;return he(e,function(e){for(var t in Ht[e]=L[e]=i,Ht[a=e.toLowerCase()]=n,i)Ht[a+(t===`easeIn`?`.in`:t===`easeOut`?`.out`:`.inOut`)]=Ht[e+`.`+t]=i[t]}),i},Zt=function(e){return function(t){return t<.5?(1-e(1-t*2))/2:.5+e((t-.5)*2)/2}},Qt=function e(t,n,r){var i=n>=1?n:1,a=(r||(t?.3:.45))/(n<1?n:1),o=a/l*(Math.asin(1/i)||0),s=function(e){return e===1?1:i*2**(-10*e)*m((e-o)*a)+1},c=t===`out`?s:t===`in`?function(e){return 1-s(1-e)}:Zt(s);return a=l/a,c.config=function(n,r){return e(t,n,r)},c},$t=function e(t,n){n===void 0&&(n=1.70158);var r=function(e){return e?--e*e*((n+1)*e+n)+1:0},i=t===`out`?r:t===`in`?function(e){return 1-r(1-e)}:Zt(r);return i.config=function(n){return e(t,n)},i};he(`Linear,Quad,Cubic,Quart,Quint,Strong`,function(e,t){var n=t<5?t+1:t;Xt(e+`,Power`+(n-1),t?function(e){return e**+n}:function(e){return e},function(e){return 1-(1-e)**n},function(e){return e<.5?(e*2)**n/2:1-((1-e)*2)**n/2})}),Ht.Linear.easeNone=Ht.none=Ht.Linear.easeIn,Xt(`Elastic`,Qt(`in`),Qt(`out`),Qt()),(function(e,t){var n=1/t,r=2*n,i=2.5*n,a=function(a){return a<n?e*a*a:a<r?e*(a-1.5/t)**2+.75:a<i?e*(a-=2.25/t)*a+.9375:e*(a-2.625/t)**2+.984375};Xt(`Bounce`,function(e){return 1-a(1-e)},a)})(7.5625,2.75),Xt(`Expo`,function(e){return 2**(10*(e-1))*e+e*e*e*e*e*e*(1-e)}),Xt(`Circ`,function(e){return-(f(1-e*e)-1)}),Xt(`Sine`,function(e){return e===1?1:-p(e*u)+1}),Xt(`Back`,$t(`in`),$t(`out`),$t()),Ht.SteppedEase=Ht.steps=L.SteppedEase={config:function(e,t){e===void 0&&(e=1);var n=1/e,r=e+ +!t,i=+!!t,a=1-c;return function(e){return((r*nt(0,a,e)|0)+i)*n}}},r.ease=Ht[`quad.out`],he(`onComplete,onUpdate,onStart,onRepeat,onReverseComplete,onInterrupt`,function(e){return fe+=e+`,`+e+`Params,`});var en=function(e,t){this.id=d++,e._gsap=this,this.target=e,this.harness=t,this.get=t?t.get:G,this.set=t?t.getSetter:Sn},tn=function(){function e(e){this.vars=e,this._delay=+e.delay||0,(this._repeat=e.repeat===1/0?-2:e.repeat||0)&&(this._rDelay=e.repeatDelay||0,this._yoyo=!!e.yoyo||!!e.yoyoEase),this._ts=1,Xe(this,+e.duration,1,1),this.data=e.data,o&&(this._ctx=o,o.data.push(this)),zt||Bt.wake()}var t=e.prototype;return t.delay=function(e){return e||e===0?(this.parent&&this.parent.smoothChildTiming&&this.startTime(this._start+e-this._delay),this._delay=e,this):this._delay},t.duration=function(e){return arguments.length?this.totalDuration(this._repeat>0?e+(e+this._rDelay)*this._repeat:e):this.totalDuration()&&this._dur},t.totalDuration=function(e){return arguments.length?(this._dirty=0,Xe(this,this._repeat<0?e:(e-this._repeat*this._rDelay)/(this._repeat+1))):this._tDur},t.totalTime=function(e,t){if(Vt(),!arguments.length)return this._tTime;var n=this._dp;if(n&&n.smoothChildTiming&&this._ts){for(Ve(this,e),!n._dp||n.parent||He(n,this);n&&n.parent;)n.parent._time!==n._start+(n._ts>=0?n._tTime/n._ts:(n.totalDuration()-n._tTime)/-n._ts)&&n.totalTime(n._tTime,!0),n=n.parent;!this.parent&&this._dp.autoRemoveChildren&&(this._ts>0&&e<this._tDur||this._ts<0&&e>0||!this._tDur&&!e)&&Ue(this._dp,this,this._start-this._delay)}return(this._tTime!==e||!this._dur&&!t||this._initted&&Math.abs(this._zTime)===c||!this._initted&&this._dur&&e||!e&&!this._initted&&(this.add||this._ptLookup))&&(this._ts||(this._pTime=e),xe(this,e,t)),this},t.time=function(e,t){return arguments.length?this.totalTime(Math.min(this.totalDuration(),e+Le(this))%(this._dur+this._rDelay)||(e?this._dur:0),t):this._time},t.totalProgress=function(e,t){return arguments.length?this.totalTime(this.totalDuration()*e,t):this.totalDuration()?Math.min(1,this._tTime/this._tDur):this.rawTime()>=0&&this._initted?1:0},t.progress=function(e,t){return arguments.length?this.totalTime(this.duration()*(this._yoyo&&!(this.iteration()&1)?1-e:e)+Le(this),t):this.duration()?Math.min(1,this._time/this._dur):+(this.rawTime()>0)},t.iteration=function(e,t){var n=this.duration()+this._rDelay;return arguments.length?this.totalTime(this._time+(e-1)*n,t):this._repeat?Re(this._tTime,n)+1:1},t.timeScale=function(e,t){if(!arguments.length)return this._rts===-c?0:this._rts;if(this._rts===e)return this;var n=this.parent&&this._ts?ze(this.parent._time,this):this._tTime;return this._rts=+e||0,this._ts=this._ps||e===-c?0:this._rts,this.totalTime(nt(-Math.abs(this._delay),this.totalDuration(),n),t!==!1),Be(this),Pe(this)},t.paused=function(e){return arguments.length?(this._ps!==e&&(this._ps=e,e?(this._pTime=this._tTime||Math.max(-this._delay,this.rawTime()),this._ts=this._act=0):(Vt(),this._ts=this._rts,this.totalTime(this.parent&&!this.parent.smoothChildTiming?this.rawTime():this._tTime||this._pTime,this.progress()===1&&Math.abs(this._zTime)!==c&&(this._tTime-=c)))),this):this._ps},t.startTime=function(e){if(arguments.length){this._start=ge(e);var t=this.parent||this._dp;return t&&(t._sort||!this.parent)&&Ue(t,this,this._start-this._delay),this}return this._start},t.endTime=function(e){return this._start+(b(e)?this.totalDuration():this.duration())/Math.abs(this._ts||1)},t.rawTime=function(e){var t=this.parent||this._dp;return t?e&&(!this._ts||this._repeat&&this._time&&this.totalProgress()<1)?this._tTime%(this._dur+this._rDelay):this._ts?ze(t.rawTime(e),this):this._tTime:this._tTime},t.revert=function(e){e===void 0&&(e=U);var t=a;return a=e,be(this)&&(this.timeline&&this.timeline.revert(e),this.totalTime(-.01,e.suppressEvents)),this.data!==`nested`&&e.kill!==!1&&this.kill(),a=t,this},t.globalTime=function(e){for(var t=this,n=arguments.length?e:t.rawTime();t;)n=t._start+n/(Math.abs(t._ts)||1),t=t._dp;return!this.parent&&this._sat?this._sat.globalTime(e):n},t.repeat=function(e){return arguments.length?(this._repeat=e===1/0?-2:e,Ze(this)):this._repeat===-2?1/0:this._repeat},t.repeatDelay=function(e){if(arguments.length){var t=this._time;return this._rDelay=e,Ze(this),t?this.time(t):this}return this._rDelay},t.yoyo=function(e){return arguments.length?(this._yoyo=e,this):this._yoyo},t.seek=function(e,t){return this.totalTime($e(this,e),b(t))},t.restart=function(e,t){return this.play().totalTime(e?-this._delay:0,b(t)),this._dur||(this._zTime=-c),this},t.play=function(e,t){return e!=null&&this.seek(e,t),this.reversed(!1).paused(!1)},t.reverse=function(e,t){return e!=null&&this.seek(e||this.totalDuration(),t),this.reversed(!0).paused(!1)},t.pause=function(e,t){return e!=null&&this.seek(e,t),this.paused(!0)},t.resume=function(){return this.paused(!1)},t.reversed=function(e){return arguments.length?(!!e!==this.reversed()&&this.timeScale(-this._rts||(e?-c:0)),this):this._rts<0},t.invalidate=function(){return this._initted=this._act=0,this._zTime=-c,this},t.isActive=function(){var e=this.parent||this._dp,t=this._start,n;return!!(!e||this._ts&&this._initted&&e.isActive()&&(n=e.rawTime(!0))>=t&&n<this.endTime(!0)-c)},t.eventCallback=function(e,t,n){var r=this.vars;return arguments.length>1?(t?(r[e]=t,n&&(r[e+`Params`]=n),e===`onUpdate`&&(this._onUpdate=t)):delete r[e],this):r[e]},t.then=function(e){var t=this,n=t._prom;return new Promise(function(r){var i=g(e)?e:Ce,a=function(){var e=t.then;t.then=null,n&&n(),g(i)&&(i=i(t))&&(i.then||i===t)&&(t.then=e),r(i),t.then=e};t._initted&&t.totalProgress()===1&&t._ts>=0||!t._tTime&&t._ts<0?a():t._prom=a})},t.kill=function(){Et(this)},e}();we(tn.prototype,{_time:0,_start:0,_end:0,_tTime:0,_tDur:0,_dirty:0,_repeat:0,_yoyo:!1,parent:null,_initted:!1,_rDelay:0,_ts:1,_dp:0,ratio:0,_zTime:-c,_prom:0,_ps:!1,_rts:1});var nn=function(r){t(i,r);function i(t,n){var i;return t===void 0&&(t={}),i=r.call(this,t)||this,i.labels={},i.smoothChildTiming=!!t.smoothChildTiming,i.autoRemoveChildren=!!t.autoRemoveChildren,i._sort=b(t.sortChildren),P&&Ue(t.parent||P,e(i),n),t.reversed&&i.reverse(),t.paused&&i.paused(!0),t.scrollTrigger&&We(e(i),t.scrollTrigger),i}var o=i.prototype;return o.to=function(e,t,n){return et(0,arguments,this),this},o.from=function(e,t,n){return et(1,arguments,this),this},o.fromTo=function(e,t,n,r){return et(2,arguments,this),this},o.set=function(e,t,n){return t.duration=0,t.parent=this,Oe(t).repeatDelay||(t.repeat=0),t.immediateRender=!!t.immediateRender,new _n(e,t,$e(this,n),1),this},o.call=function(e,t,n){return Ue(this,_n.delayedCall(0,e,t),n)},o.staggerTo=function(e,t,n,r,i,a,o){return n.duration=t,n.stagger=n.stagger||r,n.onComplete=a,n.onCompleteParams=o,n.parent=this,new _n(e,n,$e(this,i)),this},o.staggerFrom=function(e,t,n,r,i,a,o){return n.runBackwards=1,Oe(n).immediateRender=b(n.immediateRender),this.staggerTo(e,t,n,r,i,a,o)},o.staggerFromTo=function(e,t,n,r,i,a,o,s){return r.startAt=n,Oe(r).immediateRender=b(r.immediateRender),this.staggerTo(e,t,r,i,a,o,s)},o.render=function(e,t,n){var r=this._time,i=this._dirty?this.totalDuration():this._tDur,o=this._dur,s=e<=0?0:ge(e),l=this._zTime<0!=e<0&&(this._initted||!o),u,d,f,p,m,h,g,_,v,y,b,x;if(this!==P&&s>i&&e>=0&&(s=i),s!==this._tTime||n||l){if(r!==this._time&&o&&(s+=this._time-r,e+=this._time-r),u=s,v=this._start,_=this._ts,h=!_,l&&(o||(r=this._zTime),(e||!t)&&(this._zTime=e)),this._repeat){if(b=this._yoyo,m=o+this._rDelay,this._repeat<-1&&e<0)return this.totalTime(m*100+e,t,n);if(u=ge(s%m),s===i?(p=this._repeat,u=o):(y=ge(s/m),p=~~y,p&&p===y&&(u=o,p--),u>o&&(u=o)),y=Re(this._tTime,m),!r&&this._tTime&&y!==p&&this._tTime-y*m-this._dur<=0&&(y=p),b&&p&1&&(u=o-u,x=1),p!==y&&!this._lock){var S=b&&y&1,C=S===(b&&p&1);if(p<y&&(S=!S),r=S?0:s%o?o:s,this._lock=1,this.render(r||(x?0:ge(p*m)),t,!o)._lock=0,this._tTime=s,!t&&this.parent&&Tt(this,`onRepeat`),this.vars.repeatRefresh&&!x&&(this.invalidate()._lock=1,y=p),r&&r!==this._time||h!==!this._ts||this.vars.onRepeat&&!this.parent&&!this._act||(o=this._dur,i=this._tDur,C&&(this._lock=2,r=S?o:-1e-4,this.render(r,!0),this.vars.repeatRefresh&&!x&&this.invalidate()),this._lock=0,!this._ts&&!h))return this}}if(this._hasPause&&!this._forcing&&this._lock<2&&(g=Ye(this,ge(r),ge(u)),g&&(s-=u-(u=g._start))),this._tTime=s,this._time=u,this._act=!!_,this._initted||(this._onUpdate=this.vars.onUpdate,this._initted=1,this._zTime=e,r=0),!r&&s&&o&&!t&&!y&&(Tt(this,`onStart`),this._tTime!==s))return this;if(u>=r&&e>=0)for(d=this._first;d;){if(f=d._next,(d._act||u>=d._start)&&d._ts&&g!==d){if(d.parent!==this)return this.render(e,t,n);if(d.render(d._ts>0?(u-d._start)*d._ts:(d._dirty?d.totalDuration():d._tDur)+(u-d._start)*d._ts,t,n),u!==this._time||!this._ts&&!h){g=0,f&&(s+=this._zTime=-c);break}}d=f}else{d=this._last;for(var w=e<0?e:u;d;){if(f=d._prev,(d._act||w<=d._end)&&d._ts&&g!==d){if(d.parent!==this)return this.render(e,t,n);if(d.render(d._ts>0?(w-d._start)*d._ts:(d._dirty?d.totalDuration():d._tDur)+(w-d._start)*d._ts,t,n||a&&be(d)),u!==this._time||!this._ts&&!h){g=0,f&&(s+=this._zTime=w?-c:c);break}}d=f}}if(g&&!t&&(this.pause(),g.render(u>=r?0:-c)._zTime=u>=r?1:-1,this._ts))return this._start=v,Be(this),this.render(e,t,n);this._onUpdate&&!t&&Tt(this,`onUpdate`,!0),(s===i&&this._tTime>=this.totalDuration()||!s&&r)&&(v!==this._start&&Math.abs(_)===Math.abs(this._ts)||this._lock||((e||!o)&&(s===i&&this._ts>0||!s&&this._ts<0)&&Me(this,1),t||e<0&&!r||!s&&!r&&i||(Tt(this,s===i&&e>=0?`onComplete`:`onReverseComplete`,!0),this._prom&&!(s<i&&this.timeScale()>0)&&this._prom())))}return this},o.add=function(e,t){var n=this;if(_(t)||(t=$e(this,t,e)),!(e instanceof tn)){if(w(e))return e.forEach(function(e){return n.add(e,t)}),this;if(h(e))return this.addLabel(e,t);if(g(e))e=_n.delayedCall(0,e);else return this}return this===e?this:Ue(this,e,t)},o.getChildren=function(e,t,n,r){e===void 0&&(e=!0),t===void 0&&(t=!0),n===void 0&&(n=!0),r===void 0&&(r=-s);for(var i=[],a=this._first;a;)a._start>=r&&(a instanceof _n?t&&i.push(a):(n&&i.push(a),e&&i.push.apply(i,a.getChildren(!0,t,n)))),a=a._next;return i},o.getById=function(e){for(var t=this.getChildren(1,1,1),n=t.length;n--;)if(t[n].vars.id===e)return t[n]},o.remove=function(e){return h(e)?this.removeLabel(e):g(e)?this.killTweensOf(e):(e.parent===this&&je(this,e),e===this._recent&&(this._recent=this._last),Ne(this))},o.totalTime=function(e,t){return arguments.length?(this._forcing=1,!this._dp&&this._ts&&(this._start=ge(Bt.time-(this._ts>0?e/this._ts:(this.totalDuration()-e)/-this._ts))),r.prototype.totalTime.call(this,e,t),this._forcing=0,this):this._tTime},o.addLabel=function(e,t){return this.labels[e]=$e(this,t),this},o.removeLabel=function(e){return delete this.labels[e],this},o.addPause=function(e,t,n){var r=_n.delayedCall(0,t||re,n);return r.data=`isPause`,this._hasPause=1,Ue(this,r,$e(this,e))},o.removePause=function(e){var t=this._first;for(e=$e(this,e);t;)t._start===e&&t.data===`isPause`&&Me(t),t=t._next},o.killTweensOf=function(e,t,n){for(var r=this.getTweensOf(e,n),i=r.length;i--;)cn!==r[i]&&r[i].kill(e,t);return this},o.getTweensOf=function(e,t){for(var n=[],r=ct(e),i=this._first,a=_(t),o;i;)i instanceof _n?ve(i._targets,r)&&(a?(!cn||i._initted&&i._ts)&&i.globalTime(0)<=t&&i.globalTime(i.totalDuration())>t:!t||i.isActive())&&n.push(i):(o=i.getTweensOf(r,t)).length&&n.push.apply(n,o),i=i._next;return n},o.tweenTo=function(e,t){t||={};var n=this,r=$e(n,e),i=t,a=i.startAt,o=i.onStart,s=i.onStartParams,l=i.immediateRender,u,d=_n.to(n,we({ease:t.ease||`none`,lazy:!1,immediateRender:!1,time:r,overwrite:`auto`,duration:t.duration||Math.abs((r-(a&&`time`in a?a.time:n._time))/n.timeScale())||c,onStart:function(){if(n.pause(),!u){var e=t.duration||Math.abs((r-(a&&`time`in a?a.time:n._time))/n.timeScale());d._dur!==e&&Xe(d,e,0,1).render(d._time,!0,!0),u=1}o&&o.apply(d,s||[])}},t));return l?d.render(0):d},o.tweenFromTo=function(e,t,n){return this.tweenTo(t,we({startAt:{time:$e(this,e)}},n))},o.recent=function(){return this._recent},o.nextLabel=function(e){return e===void 0&&(e=this._time),wt(this,$e(this,e))},o.previousLabel=function(e){return e===void 0&&(e=this._time),wt(this,$e(this,e),1)},o.currentLabel=function(e){return arguments.length?this.seek(e,!0):this.previousLabel(this._time+c)},o.shiftChildren=function(e,t,n){n===void 0&&(n=0);var r=this._first,i=this.labels,a;for(e=ge(e);r;)r._start>=n&&(r._start+=e,r._end+=e),r=r._next;if(t)for(a in i)i[a]>=n&&(i[a]+=e);return Ne(this)},o.invalidate=function(e){var t=this._first;for(this._lock=0;t;)t.invalidate(e),t=t._next;return r.prototype.invalidate.call(this,e)},o.clear=function(e){e===void 0&&(e=!0);for(var t=this._first,n;t;)n=t._next,this.remove(t),t=n;return this._dp&&(this._time=this._tTime=this._pTime=0),e&&(this.labels={}),Ne(this)},o.totalDuration=function(e){var t=0,n=this,r=n._last,i=s,a,o,c;if(arguments.length)return n.timeScale((n._repeat<0?n.duration():n.totalDuration())/(n.reversed()?-e:e));if(n._dirty){for(c=n.parent;r;)a=r._prev,r._dirty&&r.totalDuration(),o=r._start,o>i&&n._sort&&r._ts&&!n._lock?(n._lock=1,Ue(n,r,o-r._delay,1)._lock=0):i=o,o<0&&r._ts&&(t-=o,(!c&&!n._dp||c&&c.smoothChildTiming)&&(n._start+=ge(o/n._ts),n._time-=o,n._tTime-=o),n.shiftChildren(-o,!1,-1/0),i=0),r._end>t&&r._ts&&(t=r._end),r=a;Xe(n,n===P&&n._time>t?n._time:t,1,1),n._dirty=0}return n._tDur},i.updateRoot=function(e){if(P._ts&&(xe(P,ze(e,P)),se=Bt.frame),Bt.frame>=ue){ue+=n.autoSleep||120;var t=P._first;if((!t||!t._ts)&&n.autoSleep&&Bt._listeners.length<2){for(;t&&!t._ts;)t=t._next;t||Bt.sleep()}}},i}(tn);we(nn.prototype,{_lock:0,_hasPause:0,_forcing:0});var rn=function(e,t,n,r,i,a,o){var s=new jn(this._pt,e,t,0,1,Tn,null,i),c=0,l=0,u,d,f,p,m,h,g,_;for(s.b=n,s.e=r,n+=``,r+=``,(g=~r.indexOf(`random(`))&&(r=xt(r)),a&&(_=[n,r],a(_,e,t),n=_[0],r=_[1]),d=n.match(A)||[];u=A.exec(r);)p=u[0],m=r.substring(c,u.index),f?f=(f+1)%5:m.substr(-5)===`rgba(`&&(f=1),p!==d[l++]&&(h=parseFloat(d[l-1])||0,s._pt={_next:s._pt,p:m||l===1?m:`,`,s:h,c:p.charAt(1)===`=`?_e(h,p)-h:parseFloat(p)-h,m:f&&f<4?Math.round:0},c=A.lastIndex);return s.c=c<r.length?r.substring(c,r.length):``,s.fp=o,(j.test(r)||g)&&(s.e=0),this._pt=s,s},an=function(e,t,r,i,a,o,s,c,l,u){g(i)&&(i=i(a||0,e,o));var d=e[t],f=r===`get`?g(d)?l?e[t.indexOf(`set`)||!g(e[`get`+t.substr(3)])?t:`get`+t.substr(3)](l):e[t]():d:r,p=g(d)?l?bn:yn:vn,m;if(h(i)&&(~i.indexOf(`random(`)&&(i=xt(i)),i.charAt(1)===`=`&&(m=_e(f,i)+(rt(f)||0),(m||m===0)&&(i=m))),!u||f!==i||ln)return!isNaN(f*i)&&i!==``?(m=new jn(this._pt,e,t,+f||0,i-(f||0),typeof d==`boolean`?wn:Cn,0,p),l&&(m.fp=l),s&&m.modifier(s,this,e),this._pt=m):(!d&&!(t in e)&&te(t,i),rn.call(this,e,t,f,i,p,c||n.stringFilter,l))},on=function(e,t,n,r,i){if(g(e)&&(e=mn(e,i,t,n,r)),!y(e)||e.style&&e.nodeType||w(e)||C(e))return h(e)?mn(e,i,t,n,r):e;var a={},o;for(o in e)a[o]=mn(e[o],i,t,n,r);return a},sn=function(e,t,n,r,i,a){var o,s,c,l;if(ce[e]&&(o=new ce[e]).init(i,o.rawVars?t[e]:on(t[e],r,i,a,n),n,r,a)!==!1&&(n._pt=s=new jn(n._pt,i,e,0,1,o.render,o,0,o.priority),n!==Dt))for(c=n._ptLookup[n._targets.indexOf(i)],l=o._props.length;l--;)c[o._props[l]]=s;return o},cn,ln,un=function e(t,n,o){var l=t.vars,u=l.ease,d=l.startAt,f=l.immediateRender,p=l.lazy,m=l.onUpdate,h=l.runBackwards,g=l.yoyoEase,_=l.keyframes,v=l.autoRevert,y=t._dur,x=t._startAt,S=t._targets,C=t.parent,w=C&&C.data===`nested`?C.vars.targets:S,T=t._overwrite===`auto`&&!i,E=t.timeline,D=l.easeReverse||g,O,k,A,j,M,N,F,ee,I,L,R,z,B;if(!E||_&&u||(u=`none`),t._ease=Yt(u,r.ease),t._rEase=D&&(Yt(D)||t._ease),t._from=!E&&!!l.runBackwards,t._from&&(t.ratio=1),!E||_&&!l.stagger){if(ee=S[0]?me(S[0]).harness:0,z=ee&&l[ee.prop],O=De(l,ae),x&&(x._zTime<0&&x.progress(1),n<0&&h&&f&&!v?x.render(-1,!0):x.revert(h&&y?H:ie),x._lazy=0),d){if(Me(t._startAt=_n.set(S,we({data:`isStart`,overwrite:!1,parent:C,immediateRender:!0,lazy:!x&&b(p),startAt:null,delay:0,onUpdate:m&&function(){return Tt(t,`onUpdate`)},stagger:0},d))),t._startAt._dp=0,t._startAt._sat=t,n<0&&(a||!f&&!v)&&t._startAt.revert(H),f&&y&&n<=0&&o<=0){n&&(t._zTime=n);return}}else if(h&&y&&!x){if(n&&(f=!1),A=we({overwrite:!1,data:`isFromStart`,lazy:f&&!x&&b(p),immediateRender:f,stagger:0,parent:C},O),z&&(A[ee.prop]=z),Me(t._startAt=_n.set(S,A)),t._startAt._dp=0,t._startAt._sat=t,n<0&&(a?t._startAt.revert(H):t._startAt.render(-1,!0)),t._zTime=n,!f)e(t._startAt,c,c);else if(!n)return}for(t._pt=t._ptCache=0,p=y&&b(p)||p&&!y,k=0;k<S.length;k++){if(M=S[k],F=M._gsap||pe(S)[k]._gsap,t._ptLookup[k]=L={},oe[F.id]&&W.length&&ye(),R=w===S?k:w.indexOf(M),ee&&(I=new ee).init(M,z||O,t,R,w)!==!1&&(t._pt=j=new jn(t._pt,M,I.name,0,1,I.render,I,0,I.priority),I._props.forEach(function(e){L[e]=j}),I.priority&&(N=1)),!ee||z)for(A in O)ce[A]&&(I=sn(A,O,t,R,M,w))?I.priority&&(N=1):L[A]=j=an.call(t,M,A,`get`,O[A],R,w,0,l.stringFilter);t._op&&t._op[k]&&t.kill(M,t._op[k]),T&&t._pt&&(cn=t,P.killTweensOf(M,L,t.globalTime(n)),B=!t.parent,cn=0),t._pt&&p&&(oe[F.id]=1)}N&&An(t),t._onInit&&t._onInit(t)}t._onUpdate=m,t._initted=(!t._op||t._pt)&&!B,_&&n<=0&&E.render(s,!0,!0)},dn=function(e,t,n,r,i,a,o,s){var c=(e._pt&&e._ptCache||(e._ptCache={}))[t],l,u,d,f;if(!c)for(c=e._ptCache[t]=[],d=e._ptLookup,f=e._targets.length;f--;){if(l=d[f][t],l&&l.d&&l.d._pt)for(l=l.d._pt;l&&l.p!==t&&l.fp!==t;)l=l._next;if(!l)return ln=1,e.vars[t]=`+=0`,un(e,o),ln=0,s?V(t+` not eligible for reset. Try splitting into individual properties`):1;c.push(l)}for(f=c.length;f--;)u=c[f],l=u._pt||u,l.s=(r||r===0)&&!i?r:l.s+(r||0)+a*l.c,l.c=n-l.s,u.e&&(u.e=K(n)+rt(u.e)),u.b&&(u.b=l.s+rt(u.b))},fn=function(e,t){var n=e[0]?me(e[0]).harness:0,r=n&&n.aliases,i,a,o,s;if(!r)return t;for(a in i=q({},t),r)if(a in i)for(s=r[a].split(`,`),o=s.length;o--;)i[s[o]]=i[a];return i},pn=function(e,t,n,r){var i=t.ease||r||`power1.inOut`,a,o;if(w(t))o=n[e]||(n[e]=[]),t.forEach(function(e,n){return o.push({t:n/(t.length-1)*100,v:e,e:i})});else for(a in t)o=n[a]||(n[a]=[]),a===`ease`||o.push({t:parseFloat(e),v:t[a],e:i})},mn=function(e,t,n,r,i){return g(e)?e.call(t,n,r,i):h(e)&&~e.indexOf(`random(`)?xt(e):e},hn=fe+`repeat,repeatDelay,yoyo,repeatRefresh,yoyoEase,easeReverse,autoRevert`,gn={};he(hn+`,id,stagger,delay,duration,paused,scrollTrigger`,function(e){return gn[e]=1});var _n=function(r){t(o,r);function o(t,a,o,s){var l;typeof a==`number`&&(o.duration=a,a=o,o=null),l=r.call(this,s?a:Oe(a))||this;var u=l.vars,d=u.duration,f=u.delay,p=u.immediateRender,m=u.stagger,h=u.overwrite,g=u.keyframes,v=u.defaults,x=u.scrollTrigger,T=a.parent||P,E=(w(t)||C(t)?_(t[0]):`length`in a)?[t]:ct(t),D,O,k,A,j,M,N,F;if(l._targets=E.length?pe(E):V(`GSAP target `+t+` not found. https://gsap.com`,!n.nullTargetWarn)||[],l._ptLookup=[],l._overwrite=h,g||m||S(d)||S(f)){a=l.vars;var ee=a.easeReverse||a.yoyoEase;if(D=l.timeline=new nn({data:`nested`,defaults:v||{},targets:T&&T.data===`nested`?T.vars.targets:E}),D.kill(),D.parent=D._dp=e(l),D._start=0,m||S(d)||S(f)){if(A=E.length,N=m&&dt(m),y(m))for(j in m)~hn.indexOf(j)&&(F||={},F[j]=m[j]);for(O=0;O<A;O++)k=De(a,gn),k.stagger=0,ee&&(k.easeReverse=ee),F&&q(k,F),M=E[O],k.duration=+mn(d,e(l),O,M,E),k.delay=(+mn(f,e(l),O,M,E)||0)-l._delay,!m&&A===1&&k.delay&&(l._delay=f=k.delay,l._start+=f,k.delay=0),D.to(M,k,N?N(O,M,E):0),D._ease=Ht.none;D.duration()?d=f=0:l.timeline=0}else if(g){Oe(we(D.vars.defaults,{ease:`none`})),D._ease=Yt(g.ease||a.ease||`none`);var I=0,L,R,z;if(w(g))g.forEach(function(e){return D.to(E,e,`>`)}),D.duration();else{for(j in k={},g)j===`ease`||j===`easeEach`||pn(j,g[j],k,g.easeEach);for(j in k)for(L=k[j].sort(function(e,t){return e.t-t.t}),I=0,O=0;O<L.length;O++)R=L[O],z={ease:R.e,duration:(R.t-(O?L[O-1].t:0))/100*d},z[j]=R.v,D.to(E,z,I),I+=z.duration;D.duration()<d&&D.to({},{duration:d-D.duration()})}}d||l.duration(d=D.duration())}else l.timeline=0;return h===!0&&!i&&(cn=e(l),P.killTweensOf(E),cn=0),Ue(T,e(l),o),a.reversed&&l.reverse(),a.paused&&l.paused(!0),(p||!d&&!g&&l._start===ge(T._time)&&b(p)&&Ie(e(l))&&T.data!==`nested`)&&(l._tTime=-c,l.render(Math.max(0,-f)||0)),x&&We(e(l),x),l}var s=o.prototype;return s.render=function(e,t,n){var r=this._time,i=this._tDur,a=this._dur,o=e<0,s=e>i-c&&!o?i:e<c?0:e,l,u,d,f,p,m,h,g;if(!a)Je(this,e,t,n);else if(s!==this._tTime||!e||n||!this._initted&&this._tTime||this._startAt&&this._zTime<0!==o||this._lazy){if(l=s,g=this.timeline,this._repeat){if(f=a+this._rDelay,this._repeat<-1&&o)return this.totalTime(f*100+e,t,n);if(l=ge(s%f),s===i?(d=this._repeat,l=a):(p=ge(s/f),d=~~p,d&&d===p?(l=a,d--):l>a&&(l=a)),m=this._yoyo&&d&1,m&&(l=a-l),p=Re(this._tTime,f),l===r&&!n&&this._initted&&d===p)return this._tTime=s,this;d!==p&&this.vars.repeatRefresh&&!m&&!this._lock&&l!==f&&this._initted&&(this._lock=n=1,this.render(ge(f*d),!0).invalidate()._lock=0)}if(!this._initted){if(Ge(this,o?e:l,n,t,s))return this._tTime=0,this;if(r!==this._time&&!(n&&this.vars.repeatRefresh&&d!==p))return this;if(a!==this._dur)return this.render(e,t,n)}if(this._rEase){var _=l<r;if(_!==this._inv){var v=_?r:a-r;this._inv=_,this._from&&(this.ratio=1-this.ratio),this._invRatio=this.ratio,this._invTime=r,this._invRecip=v?(_?-1:1)/v:0,this._invScale=_?-this.ratio:1-this.ratio,this._invEase=_?this._rEase:this._ease}this.ratio=h=this._invRatio+this._invScale*this._invEase((l-this._invTime)*this._invRecip)}else this.ratio=h=this._ease(l/a);if(this._from&&(this.ratio=h=1-h),this._tTime=s,this._time=l,!this._act&&this._ts&&(this._act=1,this._lazy=0),!r&&s&&!t&&!p&&(Tt(this,`onStart`),this._tTime!==s))return this;for(u=this._pt;u;)u.r(h,u.d),u=u._next;g&&g.render(e<0?e:g._dur*g._ease(l/this._dur),t,n)||this._startAt&&(this._zTime=e),this._onUpdate&&!t&&(o&&Fe(this,e,t,n),Tt(this,`onUpdate`)),this._repeat&&d!==p&&this.vars.onRepeat&&!t&&this.parent&&Tt(this,`onRepeat`),s!==this._tDur&&s||this._tTime!==s||(o&&!this._onUpdate&&Fe(this,e,!0,!0),(e||!a)&&(s===this._tDur&&this._ts>0||!s&&this._ts<0)&&Me(this,1),!t&&(!o||r)&&(s||r||m)&&(Tt(this,s===i?`onComplete`:`onReverseComplete`,!0),this._prom&&!(s<i&&this.timeScale()>0)&&this._prom()))}return this},s.targets=function(){return this._targets},s.invalidate=function(e){return e&&this.vars.runBackwards||(this._startAt=0),this._pt=this._op=this._onUpdate=this._lazy=this.ratio=0,this._ptLookup=[],this.timeline&&this.timeline.invalidate(e),r.prototype.invalidate.call(this,e)},s.resetTo=function(e,t,n,r,i){zt||Bt.wake(),this._ts||this.play();var a=Math.min(this._dur,(this._dp._time-this._start)*this._ts),o;return this._initted||un(this,a),o=this._ease(a/this._dur),dn(this,e,t,n,r,o,a,i)?this.resetTo(e,t,n,r,1):(Ve(this,0),this.parent||Ae(this._dp,this,`_first`,`_last`,this._dp._sort?`_start`:0),this.render(0))},s.kill=function(e,t){if(t===void 0&&(t=`all`),!e&&(!t||t===`all`))return this._lazy=this._pt=0,this.parent?Et(this):this.scrollTrigger&&this.scrollTrigger.kill(!!a),this;if(this.timeline){var n=this.timeline.totalDuration();return this.timeline.killTweensOf(e,t,cn&&cn.vars.overwrite!==!0)._first||Et(this),this.parent&&n!==this.timeline.totalDuration()&&Xe(this,this._dur*this.timeline._tDur/n,0,1),this}var r=this._targets,i=e?ct(e):r,o=this._ptLookup,s=this._pt,c,l,u,d,f,p,m;if((!t||t===`all`)&&ke(r,i))return t===`all`&&(this._pt=0),Et(this);for(c=this._op=this._op||[],t!==`all`&&(h(t)&&(f={},he(t,function(e){return f[e]=1}),t=f),t=fn(r,t)),m=r.length;m--;)if(~i.indexOf(r[m]))for(f in l=o[m],t===`all`?(c[m]=t,d=l,u={}):(u=c[m]=c[m]||{},d=t),d)p=l&&l[f],p&&(`kill`in p.d&&p.d.kill(f)!==!0||je(this,p,`_pt`),delete l[f]),u!==`all`&&(u[f]=1);return this._initted&&!this._pt&&s&&Et(this),this},o.to=function(e,t){return new o(e,t,arguments[2])},o.from=function(e,t){return et(1,arguments)},o.delayedCall=function(e,t,n,r){return new o(t,0,{immediateRender:!1,lazy:!1,overwrite:!1,delay:e,onComplete:t,onReverseComplete:t,onCompleteParams:n,onReverseCompleteParams:n,callbackScope:r})},o.fromTo=function(e,t,n){return et(2,arguments)},o.set=function(e,t){return t.duration=0,t.repeatDelay||(t.repeat=0),new o(e,t)},o.killTweensOf=function(e,t,n){return P.killTweensOf(e,t,n)},o}(tn);we(_n.prototype,{_targets:[],_lazy:0,_startAt:0,_op:0,_onInit:0}),he(`staggerTo,staggerFrom,staggerFromTo`,function(e){_n[e]=function(){var t=new nn,n=at.call(arguments,0);return n.splice(e===`staggerFromTo`?5:4,0,0),t[e].apply(t,n)}});var vn=function(e,t,n){return e[t]=n},yn=function(e,t,n){return e[t](n)},bn=function(e,t,n,r){return e[t](r.fp,n)},xn=function(e,t,n){return e.setAttribute(t,n)},Sn=function(e,t){return g(e[t])?yn:v(e[t])&&e.setAttribute?xn:vn},Cn=function(e,t){return t.set(t.t,t.p,Math.round((t.s+t.c*e)*1e6)/1e6,t)},wn=function(e,t){return t.set(t.t,t.p,!!(t.s+t.c*e),t)},Tn=function(e,t){var n=t._pt,r=``;if(!e&&t.b)r=t.b;else if(e===1&&t.e)r=t.e;else{for(;n;)r=n.p+(n.m?n.m(n.s+n.c*e):Math.round((n.s+n.c*e)*1e4)/1e4)+r,n=n._next;r+=t.c}t.set(t.t,t.p,r,t)},En=function(e,t){for(var n=t._pt;n;)n.r(e,n.d),n=n._next},Dn=function(e,t,n,r){for(var i=this._pt,a;i;)a=i._next,i.p===r&&i.modifier(e,t,n),i=a},On=function(e){for(var t=this._pt,n,r;t;)r=t._next,t.p===e&&!t.op||t.op===e?je(this,t,`_pt`):t.dep||(n=1),t=r;return!n},kn=function(e,t,n,r){r.mSet(e,t,r.m.call(r.tween,n,r.mt),r)},An=function(e){for(var t=e._pt,n,r,i,a;t;){for(n=t._next,r=i;r&&r.pr>t.pr;)r=r._next;(t._prev=r?r._prev:a)?t._prev._next=t:i=t,(t._next=r)?r._prev=t:a=t,t=n}e._pt=i},jn=function(){function e(e,t,n,r,i,a,o,s,c){this.t=t,this.s=r,this.c=i,this.p=n,this.r=a||Cn,this.d=o||this,this.set=s||vn,this.pr=c||0,this._next=e,e&&(e._prev=this)}var t=e.prototype;return t.modifier=function(e,t,n){this.mSet=this.mSet||this.set,this.set=kn,this.m=e,this.mt=n,this.tween=t},e}();he(fe+`parent,duration,ease,delay,overwrite,runBackwards,startAt,yoyo,immediateRender,repeat,repeatDelay,data,paused,reversed,lazy,callbackScope,stringFilter,id,yoyoEase,stagger,inherit,repeatRefresh,keyframes,autoRevert,scrollTrigger,easeReverse`,function(e){return ae[e]=1}),L.TweenMax=L.TweenLite=_n,L.TimelineLite=L.TimelineMax=nn,P=new nn({sortChildren:!1,defaults:r,autoRemoveChildren:!0,id:`root`,smoothChildTiming:!0}),n.stringFilter=Rt;var Mn=[],Nn={},Pn=[],Fn=0,In=0,Ln=function(e){return(Nn[e]||Pn).map(function(e){return e()})},Rn=function(){var e=Date.now(),t=[];e-Fn>2&&(Ln(`matchMediaInit`),Mn.forEach(function(e){var n=e.queries,r=e.conditions,i,a,o,s;for(a in n)i=F.matchMedia(n[a]).matches,i&&(o=1),i!==r[a]&&(r[a]=i,s=1);s&&(e.revert(),o&&t.push(e))}),Ln(`matchMediaRevert`),t.forEach(function(e){return e.onMatch(e,function(t){return e.add(null,t)})}),Fn=e,Ln(`matchMedia`))},zn=function(){function e(e,t){this.selector=t&&lt(t),this.data=[],this._r=[],this.isReverted=!1,this.id=In++,e&&this.add(e)}var t=e.prototype;return t.add=function(e,t,n){g(e)&&(n=t,t=e,e=g);var r=this,i=function(){var e=o,i=r.selector,a;return e&&e!==r&&e.data.push(r),n&&(r.selector=lt(n)),o=r,a=t.apply(r,arguments),g(a)&&r._r.push(a),o=e,r.selector=i,r.isReverted=!1,a};return r.last=i,e===g?i(r,function(e){return r.add(null,e)}):e?r[e]=i:i},t.ignore=function(e){var t=o;o=null,e(this),o=t},t.getTweens=function(){var t=[];return this.data.forEach(function(n){return n instanceof e?t.push.apply(t,n.getTweens()):n instanceof _n&&!(n.parent&&n.parent.data===`nested`)&&t.push(n)}),t},t.clear=function(){this._r.length=this.data.length=0},t.kill=function(e,t){var n=this;if(e?(function(){for(var t=n.getTweens(),r=n.data.length,i;r--;)i=n.data[r],i.data===`isFlip`&&(i.revert(),i.getChildren(!0,!0,!1).forEach(function(e){return t.splice(t.indexOf(e),1)}));for(t.map(function(e){return{g:e._dur||e._delay||e._sat&&!e._sat.vars.immediateRender?e.globalTime(0):-1/0,t:e}}).sort(function(e,t){return t.g-e.g||-1/0}).forEach(function(t){return t.t.revert(e)}),r=n.data.length;r--;)i=n.data[r],i instanceof nn?i.data!==`nested`&&(i.scrollTrigger&&i.scrollTrigger.revert(),i.kill()):!(i instanceof _n)&&i.revert&&i.revert(e);n._r.forEach(function(t){return t(e,n)}),n.isReverted=!0})():this.data.forEach(function(e){return e.kill&&e.kill()}),this.clear(),t)for(var r=Mn.length;r--;)Mn[r].id===this.id&&Mn.splice(r,1)},t.revert=function(e){this.kill(e||{})},e}(),Bn=function(){function e(e){this.contexts=[],this.scope=e,o&&o.data.push(this)}var t=e.prototype;return t.add=function(e,t,n){y(e)||(e={matches:e});var r=new zn(0,n||this.scope),i=r.conditions={},a,s,c;for(s in o&&!r.selector&&(r.selector=o.selector),this.contexts.push(r),t=r.add(`onMatch`,t),r.queries=e,e)s===`all`?c=1:(a=F.matchMedia(e[s]),a&&(Mn.indexOf(r)<0&&Mn.push(r),(i[s]=a.matches)&&(c=1),a.addListener?a.addListener(Rn):a.addEventListener(`change`,Rn)));return c&&t(r,function(e){return r.add(null,e)}),this},t.revert=function(e){this.kill(e||{})},t.kill=function(e){this.contexts.forEach(function(t){return t.kill(e,!0)})},e}(),Vn={registerPlugin:function(){[...arguments].forEach(function(e){return kt(e)})},timeline:function(e){return new nn(e)},getTweensOf:function(e,t){return P.getTweensOf(e,t)},getProperty:function(e,t,n,r){h(e)&&(e=ct(e)[0]);var i=me(e||{}).get,a=n?Ce:Se;return n===`native`&&(n=``),e&&(t?a((ce[t]&&ce[t].get||i)(e,t,n,r)):function(t,n,r){return a((ce[t]&&ce[t].get||i)(e,t,n,r))})},quickSetter:function(e,t,n){if(e=ct(e),e.length>1){var r=e.map(function(e){return Gn.quickSetter(e,t,n)}),i=r.length;return function(e){for(var t=i;t--;)r[t](e)}}e=e[0]||{};var a=ce[t],o=me(e),s=o.harness&&(o.harness.aliases||{})[t]||t,c=a?function(t){var r=new a;Dt._pt=0,r.init(e,n?t+n:t,Dt,0,[e]),r.render(1,r),Dt._pt&&En(1,Dt)}:o.set(e,s);return a?c:function(t){return c(e,s,n?t+n:t,o,1)}},quickTo:function(e,t,n){var r,i=Gn.to(e,we((r={},r[t]=`+=0.1`,r.paused=!0,r.stagger=0,r),n||{})),a=function(e,n,r){return i.resetTo(t,e,n,r)};return a.tween=i,a},isTweening:function(e){return P.getTweensOf(e,!0).length>0},defaults:function(e){return e&&e.ease&&(e.ease=Yt(e.ease,r.ease)),Ee(r,e||{})},config:function(e){return Ee(n,e||{})},registerEffect:function(e){var t=e.name,n=e.effect,r=e.plugins,i=e.defaults,a=e.extendTimeline;(r||``).split(`,`).forEach(function(e){return e&&!ce[e]&&!L[e]&&V(t+` effect requires `+e+` plugin.`)}),le[t]=function(e,t,r){return n(ct(e),we(t||{},i),r)},a&&(nn.prototype[t]=function(e,n,r){return this.add(le[t](e,y(n)?n:(r=n)&&{},this),r)})},registerEase:function(e,t){Ht[e]=Yt(t)},parseEase:function(e,t){return arguments.length?Yt(e,t):Ht},getById:function(e){return P.getById(e)},exportRoot:function(e,t){e===void 0&&(e={});var n=new nn(e),r,i;for(n.smoothChildTiming=b(e.smoothChildTiming),P.remove(n),n._dp=0,n._time=n._tTime=P._time,r=P._first;r;)i=r._next,(t||!(!r._dur&&r instanceof _n&&r.vars.onComplete===r._targets[0]))&&Ue(n,r,r._start-r._delay),r=i;return Ue(P,n,0),n},context:function(e,t){return e?new zn(e,t):o},matchMedia:function(e){return new Bn(e)},matchMediaRefresh:function(){return Mn.forEach(function(e){var t=e.conditions,n,r;for(r in t)t[r]&&(t[r]=!1,n=1);n&&e.revert()})||Rn()},addEventListener:function(e,t){var n=Nn[e]||(Nn[e]=[]);~n.indexOf(t)||n.push(t)},removeEventListener:function(e,t){var n=Nn[e],r=n&&n.indexOf(t);r>=0&&n.splice(r,1)},utils:{wrap:yt,wrapYoyo:bt,distribute:dt,random:mt,snap:pt,normalize:_t,getUnit:rt,clamp:it,splitColor:Nt,toArray:ct,selector:lt,mapRange:St,pipe:ht,unitize:gt,interpolate:Ct,shuffle:ut},install:B,effects:le,ticker:Bt,updateRoot:nn.updateRoot,plugins:ce,globalTimeline:P,core:{PropTween:jn,globals:ne,Tween:_n,Timeline:nn,Animation:tn,getCache:me,_removeLinkedListItem:je,reverting:function(){return a},context:function(e){return e&&o&&(o.data.push(e),e._ctx=o),o},suppressOverwrites:function(e){return i=e}}};he(`to,from,fromTo,delayedCall,set,killTweensOf`,function(e){return Vn[e]=_n[e]}),Bt.add(nn.updateRoot),Dt=Vn.to({},{duration:0});var Hn=function(e,t){for(var n=e._pt;n&&n.p!==t&&n.op!==t&&n.fp!==t;)n=n._next;return n},Un=function(e,t){var n=e._targets,r,i,a;for(r in t)for(i=n.length;i--;)a=e._ptLookup[i][r],(a&&=a.d)&&(a._pt&&(a=Hn(a,r)),a&&a.modifier&&a.modifier(t[r],e,n[i],r))},Wn=function(e,t){return{name:e,headless:1,rawVars:1,init:function(e,n,r){r._onInit=function(e){var r,i;if(h(n)&&(r={},he(n,function(e){return r[e]=1}),n=r),t){for(i in r={},n)r[i]=t(n[i]);n=r}Un(e,n)}}}},Gn=Vn.registerPlugin({name:`attr`,init:function(e,t,n,r,i){var a,o,s;for(a in this.tween=n,t)s=e.getAttribute(a)||``,o=this.add(e,`setAttribute`,(s||0)+``,t[a],r,i,0,0,a),o.op=a,o.b=s,this._props.push(a)},render:function(e,t){for(var n=t._pt;n;)a?n.set(n.t,n.p,n.b,n):n.r(e,n.d),n=n._next}},{name:`endArray`,headless:1,init:function(e,t){for(var n=t.length;n--;)this.add(e,n,e[n]||0,t[n],0,0,0,0,0,1)}},Wn(`roundProps`,ft),Wn(`modifiers`),Wn(`snap`,pt))||Vn;_n.version=nn.version=Gn.version=`3.15.0`,z=1,x()&&Vt(),Ht.Power0,Ht.Power1,Ht.Power2,Ht.Power3,Ht.Power4,Ht.Linear,Ht.Quad,Ht.Cubic,Ht.Quart,Ht.Quint,Ht.Strong,Ht.Elastic,Ht.Back,Ht.SteppedEase,Ht.Bounce,Ht.Sine,Ht.Expo,Ht.Circ;var Kn,qn,Jn,Yn,Xn,Zn,Qn,$n=function(){return typeof window<`u`},er={},tr=180/Math.PI,nr=Math.PI/180,rr=Math.atan2,ir=1e8,ar=/([A-Z])/g,or=/(left|right|width|margin|padding|x)/i,sr=/[\s,\(]\S/,cr={autoAlpha:`opacity,visibility`,scale:`scaleX,scaleY`,alpha:`opacity`},lr=function(e,t){return t.set(t.t,t.p,Math.round((t.s+t.c*e)*1e4)/1e4+t.u,t)},ur=function(e,t){return t.set(t.t,t.p,e===1?t.e:Math.round((t.s+t.c*e)*1e4)/1e4+t.u,t)},dr=function(e,t){return t.set(t.t,t.p,e?Math.round((t.s+t.c*e)*1e4)/1e4+t.u:t.b,t)},fr=function(e,t){return t.set(t.t,t.p,e===1?t.e:e?Math.round((t.s+t.c*e)*1e4)/1e4+t.u:t.b,t)},pr=function(e,t){var n=t.s+t.c*e;t.set(t.t,t.p,~~(n+(n<0?-.5:.5))+t.u,t)},mr=function(e,t){return t.set(t.t,t.p,e?t.e:t.b,t)},hr=function(e,t){return t.set(t.t,t.p,e===1?t.e:t.b,t)},gr=function(e,t,n){return e.style[t]=n},_r=function(e,t,n){return e.style.setProperty(t,n)},vr=function(e,t,n){return e._gsap[t]=n},yr=function(e,t,n){return e._gsap.scaleX=e._gsap.scaleY=n},br=function(e,t,n,r,i){var a=e._gsap;a.scaleX=a.scaleY=n,a.renderTransform(i,a)},xr=function(e,t,n,r,i){var a=e._gsap;a[t]=n,a.renderTransform(i,a)},Sr=`transform`,Cr=Sr+`Origin`,wr=function e(t,n){var r=this,i=this.target,a=i.style,o=i._gsap;if(t in er&&a){if(this.tfm=this.tfm||{},t!==`transform`)t=cr[t]||t,~t.indexOf(`,`)?t.split(`,`).forEach(function(e){return r.tfm[e]=Ur(i,e)}):this.tfm[t]=o.x?o[t]:Ur(i,t),t===Cr&&(this.tfm.zOrigin=o.zOrigin);else return cr.transform.split(`,`).forEach(function(t){return e.call(r,t,n)});if(this.props.indexOf(Sr)>=0)return;o.svg&&(this.svgo=i.getAttribute(`data-svg-origin`),this.props.push(Cr,n,``)),t=Sr}(a||n)&&this.props.push(t,n,a[t])},Tr=function(e){e.translate&&(e.removeProperty(`translate`),e.removeProperty(`scale`),e.removeProperty(`rotate`))},Er=function(){for(var e=this.props,t=this.target,n=t.style,r=t._gsap,i=0,a;i<e.length;i+=3)e[i+1]?e[i+1]===2?t[e[i]](e[i+2]):t[e[i]]=e[i+2]:e[i+2]?n[e[i]]=e[i+2]:n.removeProperty(e[i].substr(0,2)===`--`?e[i]:e[i].replace(ar,`-$1`).toLowerCase());if(this.tfm){for(a in this.tfm)r[a]=this.tfm[a];r.svg&&(r.renderTransform(),t.setAttribute(`data-svg-origin`,this.svgo||``)),i=Qn(),i&&i.isStart||n[Sr]||(Tr(n),r.zOrigin&&n[Cr]&&(n[Cr]+=` `+r.zOrigin+`px`,r.zOrigin=0,r.renderTransform()),r.uncache=1)}},Dr=function(e,t){var n={target:e,props:[],revert:Er,save:wr};return e._gsap||Gn.core.getCache(e),t&&e.style&&e.nodeType&&t.split(`,`).forEach(function(e){return n.save(e)}),n},Or,kr=function(e,t){var n=qn.createElementNS?qn.createElementNS((t||`http://www.w3.org/1999/xhtml`).replace(/^https/,`http`),e):qn.createElement(e);return n&&n.style?n:qn.createElement(e)},Ar=function e(t,n,r){var i=getComputedStyle(t);return i[n]||i.getPropertyValue(n.replace(ar,`-$1`).toLowerCase())||i.getPropertyValue(n)||!r&&e(t,Mr(n)||n,1)||``},jr=`O,Moz,ms,Ms,Webkit`.split(`,`),Mr=function(e,t,n){var r=(t||Xn).style,i=5;if(e in r&&!n)return e;for(e=e.charAt(0).toUpperCase()+e.substr(1);i--&&!(jr[i]+e in r););return i<0?null:(i===3?`ms`:i>=0?jr[i]:``)+e},Nr=function(){$n()&&window.document&&(Kn=window,qn=Kn.document,Jn=qn.documentElement,Xn=kr(`div`)||{style:{}},kr(`div`),Sr=Mr(Sr),Cr=Sr+`Origin`,Xn.style.cssText=`border-width:0;line-height:0;position:absolute;padding:0`,Or=!!Mr(`perspective`),Qn=Gn.core.reverting,Yn=1)},Pr=function(e){var t=e.ownerSVGElement,n=kr(`svg`,t&&t.getAttribute(`xmlns`)||`http://www.w3.org/2000/svg`),r=e.cloneNode(!0),i;r.style.display=`block`,n.appendChild(r),Jn.appendChild(n);try{i=r.getBBox()}catch{}return n.removeChild(r),Jn.removeChild(n),i},Fr=function(e,t){for(var n=t.length;n--;)if(e.hasAttribute(t[n]))return e.getAttribute(t[n])},Ir=function(e){var t,n;try{t=e.getBBox()}catch{t=Pr(e),n=1}return t&&(t.width||t.height)||n||(t=Pr(e)),t&&!t.width&&!t.x&&!t.y?{x:+Fr(e,[`x`,`cx`,`x1`])||0,y:+Fr(e,[`y`,`cy`,`y1`])||0,width:0,height:0}:t},Lr=function(e){return!(!e.getCTM||e.parentNode&&!e.ownerSVGElement||!Ir(e))},Rr=function(e,t){if(t){var n=e.style,r;t in er&&t!==Cr&&(t=Sr),n.removeProperty?(r=t.substr(0,2),(r===`ms`||t.substr(0,6)===`webkit`)&&(t=`-`+t),n.removeProperty(r===`--`?t:t.replace(ar,`-$1`).toLowerCase())):n.removeAttribute(t)}},zr=function(e,t,n,r,i,a){var o=new jn(e._pt,t,n,0,1,a?hr:mr);return e._pt=o,o.b=r,o.e=i,e._props.push(n),o},Br={deg:1,rad:1,turn:1},Vr={grid:1,flex:1},Hr=function e(t,n,r,i){var a=parseFloat(r)||0,o=(r+``).trim().substr((a+``).length)||`px`,s=Xn.style,c=or.test(n),l=t.tagName.toLowerCase()===`svg`,u=(l?`client`:`offset`)+(c?`Width`:`Height`),d=100,f=i===`px`,p=i===`%`,m,h,g,_;if(i===o||!a||Br[i]||Br[o])return a;if(o!==`px`&&!f&&(a=e(t,n,r,`px`)),_=t.getCTM&&Lr(t),(p||o===`%`)&&(er[n]||~n.indexOf(`adius`)))return m=_?t.getBBox()[c?`width`:`height`]:t[u],K(p?a/m*d:a/100*m);if(s[c?`width`:`height`]=d+(f?o:i),h=i!==`rem`&&~n.indexOf(`adius`)||i===`em`&&t.appendChild&&!l?t:t.parentNode,_&&(h=(t.ownerSVGElement||{}).parentNode),h&&h!==qn&&h.appendChild||(h=qn.body),g=h._gsap,g&&p&&g.width&&c&&g.time===Bt.time&&!g.uncache)return K(a/g.width*d);if(p&&(n===`height`||n===`width`)){var v=t.style[n];t.style[n]=d+i,m=t[u],v?t.style[n]=v:Rr(t,n)}else(p||o===`%`)&&!Vr[Ar(h,`display`)]&&(s.position=Ar(t,`position`)),h===t&&(s.position=`static`),h.appendChild(Xn),m=Xn[u],h.removeChild(Xn),s.position=`absolute`;return c&&p&&(g=me(h),g.time=Bt.time,g.width=h[u]),K(f?m*a/d:m&&a?d/m*a:0)},Ur=function(e,t,n,r){var i;return Yn||Nr(),t in cr&&t!==`transform`&&(t=cr[t],~t.indexOf(`,`)&&(t=t.split(`,`)[0])),er[t]&&t!==`transform`?(i=ti(e,r),i=t===`transformOrigin`?i.svg?i.origin:ni(Ar(e,Cr))+` `+i.zOrigin+`px`:i[t]):(i=e.style[t],(!i||i===`auto`||r||~(i+``).indexOf(`calc(`))&&(i=Jr[t]&&Jr[t](e,t,n)||Ar(e,t)||G(e,t)||+(t===`opacity`))),n&&!~(i+``).trim().indexOf(` `)?Hr(e,t,i,n)+n:i},Wr=function(e,t,r,i){if(!r||r===`none`){var a=Mr(t,e,1),o=a&&Ar(e,a,1);o&&o!==r?(t=a,r=o):t===`borderColor`&&(r=Ar(e,`borderTopColor`))}var s=new jn(this._pt,e.style,t,0,1,Tn),c=0,l=0,u,d,f,p,m,h,g,_,v,y,b,x;if(s.b=r,s.e=i,r+=``,i+=``,i.substring(0,6)===`var(--`&&(i=Ar(e,i.substring(4,i.indexOf(`)`)))),i===`auto`&&(h=e.style[t],e.style[t]=i,i=Ar(e,t)||i,h?e.style[t]=h:Rr(e,t)),u=[r,i],Rt(u),r=u[0],i=u[1],f=r.match(k)||[],x=i.match(k)||[],x.length){for(;d=k.exec(i);)g=d[0],v=i.substring(c,d.index),m?m=(m+1)%5:(v.substr(-5)===`rgba(`||v.substr(-5)===`hsla(`)&&(m=1),g!==(h=f[l++]||``)&&(p=parseFloat(h)||0,b=h.substr((p+``).length),g.charAt(1)===`=`&&(g=_e(p,g)+b),_=parseFloat(g),y=g.substr((_+``).length),c=k.lastIndex-y.length,y||(y=y||n.units[t]||b,c===i.length&&(i+=y,s.e+=y)),b!==y&&(p=Hr(e,t,h,y)||0),s._pt={_next:s._pt,p:v||l===1?v:`,`,s:p,c:_-p,m:m&&m<4||t===`zIndex`?Math.round:0});s.c=c<i.length?i.substring(c,i.length):``}else s.r=t===`display`&&i===`none`?hr:mr;return j.test(i)&&(s.e=0),this._pt=s,s},Gr={top:`0%`,bottom:`100%`,left:`0%`,right:`100%`,center:`50%`},Kr=function(e){var t=e.split(` `),n=t[0],r=t[1]||`50%`;return(n===`top`||n===`bottom`||r===`left`||r===`right`)&&(e=n,n=r,r=e),t[0]=Gr[n]||n,t[1]=Gr[r]||r,t.join(` `)},qr=function(e,t){if(t.tween&&t.tween._time===t.tween._dur){var n=t.t,r=n.style,i=t.u,a=n._gsap,o,s,c;if(i===`all`||i===!0)r.cssText=``,s=1;else for(i=i.split(`,`),c=i.length;--c>-1;)o=i[c],er[o]&&(s=1,o=o===`transformOrigin`?Cr:Sr),Rr(n,o);s&&(Rr(n,Sr),a&&(a.svg&&n.removeAttribute(`transform`),r.scale=r.rotate=r.translate=`none`,ti(n,1),a.uncache=1,Tr(r)))}},Jr={clearProps:function(e,t,n,r,i){if(i.data!==`isFromStart`){var a=e._pt=new jn(e._pt,t,n,0,0,qr);return a.u=r,a.pr=-10,a.tween=i,e._props.push(n),1}}},Yr=[1,0,0,1,0,0],Xr={},Zr=function(e){return e===`matrix(1, 0, 0, 1, 0, 0)`||e===`none`||!e},Qr=function(e){var t=Ar(e,Sr);return Zr(t)?Yr:t.substr(7).match(O).map(K)},$r=function(e,t){var n=e._gsap||me(e),r=e.style,i=Qr(e),a,o,s,c;return n.svg&&e.getAttribute(`transform`)?(s=e.transform.baseVal.consolidate().matrix,i=[s.a,s.b,s.c,s.d,s.e,s.f],i.join(`,`)===`1,0,0,1,0,0`?Yr:i):(i===Yr&&!e.offsetParent&&e!==Jn&&!n.svg&&(s=r.display,r.display=`block`,a=e.parentNode,a&&(e.offsetParent||e.getBoundingClientRect().width)||(c=1,o=e.nextElementSibling,Jn.appendChild(e)),i=Qr(e),s?r.display=s:Rr(e,`display`),c&&(o?a.insertBefore(e,o):a?a.appendChild(e):Jn.removeChild(e))),t&&i.length>6?[i[0],i[1],i[4],i[5],i[12],i[13]]:i)},ei=function(e,t,n,r,i,a){var o=e._gsap,s=i||$r(e,!0),c=o.xOrigin||0,l=o.yOrigin||0,u=o.xOffset||0,d=o.yOffset||0,f=s[0],p=s[1],m=s[2],h=s[3],g=s[4],_=s[5],v=t.split(` `),y=parseFloat(v[0])||0,b=parseFloat(v[1])||0,x,S,C,w;n?s!==Yr&&(S=f*h-p*m)&&(C=h/S*y+b*(-m/S)+(m*_-h*g)/S,w=y*(-p/S)+f/S*b-(f*_-p*g)/S,y=C,b=w):(x=Ir(e),y=x.x+(~v[0].indexOf(`%`)?y/100*x.width:y),b=x.y+(~(v[1]||v[0]).indexOf(`%`)?b/100*x.height:b)),r||r!==!1&&o.smooth?(g=y-c,_=b-l,o.xOffset=u+(g*f+_*m)-g,o.yOffset=d+(g*p+_*h)-_):o.xOffset=o.yOffset=0,o.xOrigin=y,o.yOrigin=b,o.smooth=!!r,o.origin=t,o.originIsAbsolute=!!n,e.style[Cr]=`0px 0px`,a&&(zr(a,o,`xOrigin`,c,y),zr(a,o,`yOrigin`,l,b),zr(a,o,`xOffset`,u,o.xOffset),zr(a,o,`yOffset`,d,o.yOffset)),e.setAttribute(`data-svg-origin`,y+` `+b)},ti=function(e,t){var r=e._gsap||new en(e);if(`x`in r&&!t&&!r.uncache)return r;var i=e.style,a=r.scaleX<0,o=`px`,s=`deg`,c=getComputedStyle(e),l=Ar(e,Cr)||`0`,u=d=f=h=g=_=v=y=b=0,d,f,p=m=1,m,h,g,_,v,y,b,x,S,C,w,T,E,D,O,k,A,j,M,N,P,F,ee,I,L,R,z,B;return r.svg=!!(e.getCTM&&Lr(e)),c.translate&&((c.translate!==`none`||c.scale!==`none`||c.rotate!==`none`)&&(i[Sr]=(c.translate===`none`?``:`translate3d(`+(c.translate+` 0 0`).split(` `).slice(0,3).join(`, `)+`) `)+(c.rotate===`none`?``:`rotate(`+c.rotate+`) `)+(c.scale===`none`?``:`scale(`+c.scale.split(` `).join(`,`)+`) `)+(c[Sr]===`none`?``:c[Sr])),i.scale=i.rotate=i.translate=`none`),C=$r(e,r.svg),r.svg&&(r.uncache?(P=e.getBBox(),l=r.xOrigin-P.x+`px `+(r.yOrigin-P.y)+`px`,N=``):N=!t&&e.getAttribute(`data-svg-origin`),ei(e,N||l,!!N||r.originIsAbsolute,r.smooth!==!1,C)),x=r.xOrigin||0,S=r.yOrigin||0,C!==Yr&&(D=C[0],O=C[1],k=C[2],A=C[3],u=j=C[4],d=M=C[5],C.length===6?(p=Math.sqrt(D*D+O*O),m=Math.sqrt(A*A+k*k),h=D||O?rr(O,D)*tr:0,v=k||A?rr(k,A)*tr+h:0,v&&(m*=Math.abs(Math.cos(v*nr))),r.svg&&(u-=x-(x*D+S*k),d-=S-(x*O+S*A))):(B=C[6],R=C[7],ee=C[8],I=C[9],L=C[10],z=C[11],u=C[12],d=C[13],f=C[14],w=rr(B,L),g=w*tr,w&&(T=Math.cos(-w),E=Math.sin(-w),N=j*T+ee*E,P=M*T+I*E,F=B*T+L*E,ee=j*-E+ee*T,I=M*-E+I*T,L=B*-E+L*T,z=R*-E+z*T,j=N,M=P,B=F),w=rr(-k,L),_=w*tr,w&&(T=Math.cos(-w),E=Math.sin(-w),N=D*T-ee*E,P=O*T-I*E,F=k*T-L*E,z=A*E+z*T,D=N,O=P,k=F),w=rr(O,D),h=w*tr,w&&(T=Math.cos(w),E=Math.sin(w),N=D*T+O*E,P=j*T+M*E,O=O*T-D*E,M=M*T-j*E,D=N,j=P),g&&Math.abs(g)+Math.abs(h)>359.9&&(g=h=0,_=180-_),p=K(Math.sqrt(D*D+O*O+k*k)),m=K(Math.sqrt(M*M+B*B)),w=rr(j,M),v=Math.abs(w)>2e-4?w*tr:0,b=z?1/(z<0?-z:z):0),r.svg&&(N=e.getAttribute(`transform`),r.forceCSS=e.setAttribute(`transform`,``)||!Zr(Ar(e,Sr)),N&&e.setAttribute(`transform`,N))),Math.abs(v)>90&&Math.abs(v)<270&&(a?(p*=-1,v+=h<=0?180:-180,h+=h<=0?180:-180):(m*=-1,v+=v<=0?180:-180)),t||=r.uncache,r.x=u-((r.xPercent=u&&(!t&&r.xPercent||(Math.round(e.offsetWidth/2)===Math.round(-u)?-50:0)))?e.offsetWidth*r.xPercent/100:0)+o,r.y=d-((r.yPercent=d&&(!t&&r.yPercent||(Math.round(e.offsetHeight/2)===Math.round(-d)?-50:0)))?e.offsetHeight*r.yPercent/100:0)+o,r.z=f+o,r.scaleX=K(p),r.scaleY=K(m),r.rotation=K(h)+s,r.rotationX=K(g)+s,r.rotationY=K(_)+s,r.skewX=v+s,r.skewY=y+s,r.transformPerspective=b+o,(r.zOrigin=parseFloat(l.split(` `)[2])||!t&&r.zOrigin||0)&&(i[Cr]=ni(l)),r.xOffset=r.yOffset=0,r.force3D=n.force3D,r.renderTransform=r.svg?li:Or?ci:ii,r.uncache=0,r},ni=function(e){return(e=e.split(` `))[0]+` `+e[1]},ri=function(e,t,n){var r=rt(t);return K(parseFloat(t)+parseFloat(Hr(e,`x`,n+`px`,r)))+r},ii=function(e,t){t.z=`0px`,t.rotationY=t.rotationX=`0deg`,t.force3D=0,ci(e,t)},ai=`0deg`,oi=`0px`,si=`) `,ci=function(e,t){var n=t||this,r=n.xPercent,i=n.yPercent,a=n.x,o=n.y,s=n.z,c=n.rotation,l=n.rotationY,u=n.rotationX,d=n.skewX,f=n.skewY,p=n.scaleX,m=n.scaleY,h=n.transformPerspective,g=n.force3D,_=n.target,v=n.zOrigin,y=``,b=g===`auto`&&e&&e!==1||g===!0;if(v&&(u!==ai||l!==ai)){var x=parseFloat(l)*nr,S=Math.sin(x),C=Math.cos(x),w;x=parseFloat(u)*nr,w=Math.cos(x),a=ri(_,a,S*w*-v),o=ri(_,o,-Math.sin(x)*-v),s=ri(_,s,C*w*-v+v)}h!==oi&&(y+=`perspective(`+h+si),(r||i)&&(y+=`translate(`+r+`%, `+i+`%) `),(b||a!==oi||o!==oi||s!==oi)&&(y+=s!==oi||b?`translate3d(`+a+`, `+o+`, `+s+`) `:`translate(`+a+`, `+o+si),c!==ai&&(y+=`rotate(`+c+si),l!==ai&&(y+=`rotateY(`+l+si),u!==ai&&(y+=`rotateX(`+u+si),(d!==ai||f!==ai)&&(y+=`skew(`+d+`, `+f+si),(p!==1||m!==1)&&(y+=`scale(`+p+`, `+m+si),_.style[Sr]=y||`translate(0, 0)`},li=function(e,t){var n=t||this,r=n.xPercent,i=n.yPercent,a=n.x,o=n.y,s=n.rotation,c=n.skewX,l=n.skewY,u=n.scaleX,d=n.scaleY,f=n.target,p=n.xOrigin,m=n.yOrigin,h=n.xOffset,g=n.yOffset,_=n.forceCSS,v=parseFloat(a),y=parseFloat(o),b,x,S,C,w;s=parseFloat(s),c=parseFloat(c),l=parseFloat(l),l&&(l=parseFloat(l),c+=l,s+=l),s||c?(s*=nr,c*=nr,b=Math.cos(s)*u,x=Math.sin(s)*u,S=Math.sin(s-c)*-d,C=Math.cos(s-c)*d,c&&(l*=nr,w=Math.tan(c-l),w=Math.sqrt(1+w*w),S*=w,C*=w,l&&(w=Math.tan(l),w=Math.sqrt(1+w*w),b*=w,x*=w)),b=K(b),x=K(x),S=K(S),C=K(C)):(b=u,C=d,x=S=0),(v&&!~(a+``).indexOf(`px`)||y&&!~(o+``).indexOf(`px`))&&(v=Hr(f,`x`,a,`px`),y=Hr(f,`y`,o,`px`)),(p||m||h||g)&&(v=K(v+p-(p*b+m*S)+h),y=K(y+m-(p*x+m*C)+g)),(r||i)&&(w=f.getBBox(),v=K(v+r/100*w.width),y=K(y+i/100*w.height)),w=`matrix(`+b+`,`+x+`,`+S+`,`+C+`,`+v+`,`+y+`)`,f.setAttribute(`transform`,w),_&&(f.style[Sr]=w)},ui=function(e,t,n,r,i){var a=360,o=h(i),s=parseFloat(i)*(o&&~i.indexOf(`rad`)?tr:1)-r,c=r+s+`deg`,l,u;return o&&(l=i.split(`_`)[1],l===`short`&&(s%=a,s!==s%(a/2)&&(s+=s<0?a:-a)),l===`cw`&&s<0?s=(s+a*ir)%a-~~(s/a)*a:l===`ccw`&&s>0&&(s=(s-a*ir)%a-~~(s/a)*a)),e._pt=u=new jn(e._pt,t,n,r,s,ur),u.e=c,u.u=`deg`,e._props.push(n),u},di=function(e,t){for(var n in t)e[n]=t[n];return e},fi=function(e,t,n){var r=di({},n._gsap),i=`perspective,force3D,transformOrigin,svgOrigin`,a=n.style,o,s,c,l,u,d,f,p;for(s in r.svg?(c=n.getAttribute(`transform`),n.setAttribute(`transform`,``),a[Sr]=t,o=ti(n,1),Rr(n,Sr),n.setAttribute(`transform`,c)):(c=getComputedStyle(n)[Sr],a[Sr]=t,o=ti(n,1),a[Sr]=c),er)c=r[s],l=o[s],c!==l&&i.indexOf(s)<0&&(f=rt(c),p=rt(l),u=f===p?parseFloat(c):Hr(n,s,c,p),d=parseFloat(l),e._pt=new jn(e._pt,o,s,u,d-u,lr),e._pt.u=p||0,e._props.push(s));di(o,r)};he(`padding,margin,Width,Radius`,function(e,t){var n=`Top`,r=`Right`,i=`Bottom`,a=`Left`,o=(t<3?[n,r,i,a]:[n+a,n+r,i+r,i+a]).map(function(n){return t<2?e+n:`border`+n+e});Jr[t>1?`border`+e:e]=function(e,t,n,r,i){var a,s;if(arguments.length<4)return a=o.map(function(t){return Ur(e,t,n)}),s=a.join(` `),s.split(a[0]).length===5?a[0]:s;a=(r+``).split(` `),s={},o.forEach(function(e,t){return s[e]=a[t]=a[t]||a[(t-1)/2|0]}),e.init(t,s,i)}});var pi={name:`css`,register:Nr,targetTest:function(e){return e.style&&e.nodeType},init:function(e,t,r,i,a){var o=this._props,s=e.style,c=r.vars.startAt,l,u,d,f,p,m,g,_,v,y,b,x,S,C,w,T,E;for(g in Yn||Nr(),this.styles=this.styles||Dr(e),T=this.styles.props,this.tween=r,t)if(g!==`autoRound`&&(u=t[g],!(ce[g]&&sn(g,t,r,i,e,a)))){if(p=typeof u,m=Jr[g],p===`function`&&(u=u.call(r,i,e,a),p=typeof u),p===`string`&&~u.indexOf(`random(`)&&(u=xt(u)),m)m(this,e,g,u,r)&&(w=1);else if(g.substr(0,2)===`--`)l=(getComputedStyle(e).getPropertyValue(g)+``).trim(),u+=``,It.lastIndex=0,It.test(l)||(_=rt(l),v=rt(u),v?_!==v&&(l=Hr(e,g,l,v)+v):_&&(u+=_)),this.add(s,`setProperty`,l,u,i,a,0,0,g),o.push(g),T.push(g,0,s[g]);else if(p!==`undefined`){if(c&&g in c?(l=typeof c[g]==`function`?c[g].call(r,i,e,a):c[g],h(l)&&~l.indexOf(`random(`)&&(l=xt(l)),rt(l+``)||l===`auto`||(l+=n.units[g]||rt(Ur(e,g))||``),(l+``).charAt(1)===`=`&&(l=Ur(e,g))):l=Ur(e,g),f=parseFloat(l),y=p===`string`&&u.charAt(1)===`=`&&u.substr(0,2),y&&(u=u.substr(2)),d=parseFloat(u),g in cr&&(g===`autoAlpha`&&(f===1&&Ur(e,`visibility`)===`hidden`&&d&&(f=0),T.push(`visibility`,0,s.visibility),zr(this,s,`visibility`,f?`inherit`:`hidden`,d?`inherit`:`hidden`,!d)),g!==`scale`&&g!==`transform`&&(g=cr[g],~g.indexOf(`,`)&&(g=g.split(`,`)[0]))),b=g in er,b){if(this.styles.save(g),E=u,p===`string`&&u.substring(0,6)===`var(--`){if(u=Ar(e,u.substring(4,u.indexOf(`)`))),u.substring(0,5)===`calc(`){var D=e.style.perspective;e.style.perspective=u,u=Ar(e,`perspective`),D?e.style.perspective=D:Rr(e,`perspective`)}d=parseFloat(u)}if(x||(S=e._gsap,S.renderTransform&&!t.parseTransform||ti(e,t.parseTransform),C=t.smoothOrigin!==!1&&S.smooth,x=this._pt=new jn(this._pt,s,Sr,0,1,S.renderTransform,S,0,-1),x.dep=1),g===`scale`)this._pt=new jn(this._pt,S,`scaleY`,S.scaleY,(y?_e(S.scaleY,y+d):d)-S.scaleY||0,lr),this._pt.u=0,o.push(`scaleY`,g),g+=`X`;else if(g===`transformOrigin`){T.push(Cr,0,s[Cr]),u=Kr(u),S.svg?ei(e,u,0,C,0,this):(v=parseFloat(u.split(` `)[2])||0,v!==S.zOrigin&&zr(this,S,`zOrigin`,S.zOrigin,v),zr(this,s,g,ni(l),ni(u)));continue}else if(g===`svgOrigin`){ei(e,u,1,C,0,this);continue}else if(g in Xr){ui(this,S,g,f,y?_e(f,y+u):u);continue}else if(g===`smoothOrigin`){zr(this,S,`smooth`,S.smooth,u);continue}else if(g===`force3D`){S[g]=u;continue}else if(g===`transform`){fi(this,u,e);continue}}else g in s||(g=Mr(g)||g);if(b||(d||d===0)&&(f||f===0)&&!sr.test(u)&&g in s)_=(l+``).substr((f+``).length),d||=0,v=rt(u)||(g in n.units?n.units[g]:_),_!==v&&(f=Hr(e,g,l,v)),this._pt=new jn(this._pt,b?S:s,g,f,(y?_e(f,y+d):d)-f,!b&&(v===`px`||g===`zIndex`)&&t.autoRound!==!1?pr:lr),this._pt.u=v||0,b&&E!==u?(this._pt.b=l,this._pt.e=E,this._pt.r=fr):_!==v&&v!==`%`&&(this._pt.b=l,this._pt.r=dr);else if(g in s)Wr.call(this,e,g,l,y?y+u:u);else if(g in e)this.add(e,g,l||e[g],y?y+u:u,i,a);else if(g!==`parseTransform`){te(g,u);continue}b||(g in s?T.push(g,0,s[g]):typeof e[g]==`function`?T.push(g,2,e[g]()):T.push(g,1,l||e[g])),o.push(g)}}w&&An(this)},render:function(e,t){if(t.tween._time||!Qn())for(var n=t._pt;n;)n.r(e,n.d),n=n._next;else t.styles.revert()},get:Ur,aliases:cr,getSetter:function(e,t,n){var r=cr[t];return r&&r.indexOf(`,`)<0&&(t=r),t in er&&t!==Cr&&(e._gsap.x||Ur(e,`x`))?n&&Zn===n?t===`scale`?yr:vr:(Zn=n||{})&&(t===`scale`?br:xr):e.style&&!v(e.style[t])?gr:~t.indexOf(`-`)?_r:Sn(e,t)},core:{_removeProperty:Rr,_getMatrix:$r}};Gn.utils.checkPrefix=Mr,Gn.core.getStyleSaver=Dr,(function(e,t,r,i){var a=he(e+`,`+t+`,`+r,function(e){er[e]=1});he(t,function(e){n.units[e]=`deg`,Xr[e]=1}),cr[a[13]]=e+`,`+t,he(i,function(e){var t=e.split(`:`);cr[t[1]]=a[t[0]]})})(`x,y,z,scale,scaleX,scaleY,xPercent,yPercent`,`rotation,rotationX,rotationY,skewX,skewY`,`transform,transformOrigin,svgOrigin,force3D,smoothOrigin,transformPerspective`,`0:translateX,1:translateY,2:translateZ,8:rotate,8:rotationZ,8:rotateZ,9:rotateX,10:rotateY`),he(`x,y,z,top,right,bottom,left,width,height,fontSize,padding,margin,perspective`,function(e){n.units[e]=`px`}),Gn.registerPlugin(pi);var J=Gn.registerPlugin(pi)||Gn;J.core.Tween;function mi(e,t){for(var n=0;n<t.length;n++){var r=t[n];r.enumerable=r.enumerable||!1,r.configurable=!0,`value`in r&&(r.writable=!0),Object.defineProperty(e,r.key,r)}}function hi(e,t,n){return t&&mi(e.prototype,t),n&&mi(e,n),e}var gi,_i,vi,yi,bi,xi,Si,Ci,wi,Ti,Ei,Di,Oi,ki=function(){return gi||typeof window<`u`&&(gi=window.gsap)&&gi.registerPlugin&&gi},Ai=1,ji=[],Y=[],Mi=[],Ni=Date.now,Pi=function(e,t){return t},Fi=function(){var e=wi.core,t=e.bridge||{},n=e._scrollers,r=e._proxies;n.push.apply(n,Y),r.push.apply(r,Mi),Y=n,Mi=r,Pi=function(e,n){return t[e](n)}},Ii=function(e,t){return~Mi.indexOf(e)&&Mi[Mi.indexOf(e)+1][t]},Li=function(e){return!!~Ti.indexOf(e)},Ri=function(e,t,n,r,i){return e.addEventListener(t,n,{passive:r!==!1,capture:!!i})},zi=function(e,t,n,r){return e.removeEventListener(t,n,!!r)},Bi=`scrollLeft`,Vi=`scrollTop`,Hi=function(){return Ei&&Ei.isPressed||Y.cache++},Ui=function(e,t){var n=function n(r){if(r||r===0){Ai&&(vi.history.scrollRestoration=`manual`);var i=Ei&&Ei.isPressed;r=n.v=Math.round(r)||(Ei&&Ei.iOS?1:0),e(r),n.cacheID=Y.cache,i&&Pi(`ss`,r)}else(t||Y.cache!==n.cacheID||Pi(`ref`))&&(n.cacheID=Y.cache,n.v=e());return n.v+n.offset};return n.offset=0,e&&n},Wi={s:Bi,p:`left`,p2:`Left`,os:`right`,os2:`Right`,d:`width`,d2:`Width`,a:`x`,sc:Ui(function(e){return arguments.length?vi.scrollTo(e,Gi.sc()):vi.pageXOffset||yi[Bi]||bi[Bi]||xi[Bi]||0})},Gi={s:Vi,p:`top`,p2:`Top`,os:`bottom`,os2:`Bottom`,d:`height`,d2:`Height`,a:`y`,op:Wi,sc:Ui(function(e){return arguments.length?vi.scrollTo(Wi.sc(),e):vi.pageYOffset||yi[Vi]||bi[Vi]||xi[Vi]||0})},Ki=function(e,t){return(t&&t._ctx&&t._ctx.selector||gi.utils.toArray)(e)[0]||(typeof e==`string`&&gi.config().nullTargetWarn!==!1?console.warn(`Element not found:`,e):null)},qi=function(e,t){for(var n=t.length;n--;)if(t[n]===e||t[n].contains(e))return!0;return!1},Ji=function(e,t){var n=t.s,r=t.sc;Li(e)&&(e=yi.scrollingElement||bi);var i=Y.indexOf(e),a=r===Gi.sc?1:2;!~i&&(i=Y.push(e)-1),Y[i+a]||Ri(e,`scroll`,Hi);var o=Y[i+a],s=o||(Y[i+a]=Ui(Ii(e,n),!0)||(Li(e)?r:Ui(function(t){return arguments.length?e[n]=t:e[n]})));return s.target=e,o||(s.smooth=gi.getProperty(e,`scrollBehavior`)===`smooth`),s},Yi=function(e,t,n){var r=e,i=e,a=Ni(),o=a,s=t||50,c=Math.max(500,s*3),l=function(e,t){var c=Ni();t||c-a>s?(i=r,r=e,o=a,a=c):n?r+=e:r=i+(e-i)/(c-o)*(a-o)};return{update:l,reset:function(){i=r=n?0:r,o=a=0},getVelocity:function(e){var t=o,s=i,u=Ni();return(e||e===0)&&e!==r&&l(e),a===o||u-o>c?0:(r+(n?s:-s))/((n?u:a)-t)*1e3}}},Xi=function(e,t){return t&&!e._gsapAllow&&e.cancelable!==!1&&e.preventDefault(),e.changedTouches?e.changedTouches[0]:e},Zi=function(e){var t=Math.max.apply(Math,e),n=Math.min.apply(Math,e);return Math.abs(t)>=Math.abs(n)?t:n},Qi=function(){wi=gi.core.globals().ScrollTrigger,wi&&wi.core&&Fi()},$i=function(e){return gi=e||ki(),!_i&&gi&&typeof document<`u`&&document.body&&(vi=window,yi=document,bi=yi.documentElement,xi=yi.body,Ti=[vi,yi,bi,xi],gi.utils.clamp,Oi=gi.core.context||function(){},Ci=`onpointerenter`in xi?`pointer`:`mouse`,Si=ea.isTouch=vi.matchMedia&&vi.matchMedia(`(hover: none), (pointer: coarse)`).matches?1:`ontouchstart`in vi||navigator.maxTouchPoints>0||navigator.msMaxTouchPoints>0?2:0,Di=ea.eventTypes=(`ontouchstart`in bi?`touchstart,touchmove,touchcancel,touchend`:`onpointerdown`in bi?`pointerdown,pointermove,pointercancel,pointerup`:`mousedown,mousemove,mouseup,mouseup`).split(`,`),setTimeout(function(){return Ai=0},500),_i=1),wi||Qi(),_i};Wi.op=Gi,Y.cache=0;var ea=function(){function e(e){this.init(e)}var t=e.prototype;return t.init=function(e){_i||$i(gi)||console.warn(`Please gsap.registerPlugin(Observer)`),wi||Qi();var t=e.tolerance,n=e.dragMinimum,r=e.type,i=e.target,a=e.lineHeight,o=e.debounce,s=e.preventDefault,c=e.onStop,l=e.onStopDelay,u=e.ignore,d=e.wheelSpeed,f=e.event,p=e.onDragStart,m=e.onDragEnd,h=e.onDrag,g=e.onPress,_=e.onRelease,v=e.onRight,y=e.onLeft,b=e.onUp,x=e.onDown,S=e.onChangeX,C=e.onChangeY,w=e.onChange,T=e.onToggleX,E=e.onToggleY,D=e.onHover,O=e.onHoverEnd,k=e.onMove,A=e.ignoreCheck,j=e.isNormalizer,M=e.onGestureStart,N=e.onGestureEnd,P=e.onWheel,F=e.onEnable,ee=e.onDisable,I=e.onClick,L=e.scrollSpeed,R=e.capture,z=e.allowClicks,B=e.lockAxis,te=e.onLockAxis;this.target=i=Ki(i)||bi,this.vars=e,u&&=gi.utils.toArray(u),t||=1e-9,n||=0,d||=1,L||=1,r||=`wheel,touch,pointer`,o=o!==!1,a||=parseFloat(vi.getComputedStyle(xi).lineHeight)||22;var V,ne,re,ie,H,U,ae,W=this,oe=0,se=0,ce=e.passive||!s&&e.passive!==!1,le=Ji(i,Wi),ue=Ji(i,Gi),de=le(),fe=ue(),pe=~r.indexOf(`touch`)&&!~r.indexOf(`pointer`)&&Di[0]===`pointerdown`,me=Li(i),G=i.ownerDocument||yi,he=[0,0,0],K=[0,0,0],ge=0,_e=function(){return ge=Ni()},ve=function(e,t){return(W.event=e)&&u&&qi(e.target,u)||t&&pe&&e.pointerType!==`touch`||A&&A(e,t)},ye=function(){W._vx.reset(),W._vy.reset(),ne.pause(),c&&c(W)},be=function(){var e=W.deltaX=Zi(he),n=W.deltaY=Zi(K),r=Math.abs(e)>=t,i=Math.abs(n)>=t;w&&(r||i)&&w(W,e,n,he,K),r&&(v&&W.deltaX>0&&v(W),y&&W.deltaX<0&&y(W),S&&S(W),T&&W.deltaX<0!=oe<0&&T(W),oe=W.deltaX,he[0]=he[1]=he[2]=0),i&&(x&&W.deltaY>0&&x(W),b&&W.deltaY<0&&b(W),C&&C(W),E&&W.deltaY<0!=se<0&&E(W),se=W.deltaY,K[0]=K[1]=K[2]=0),(ie||re)&&(k&&k(W),re&&=(p&&re===1&&p(W),h&&h(W),0),ie=!1),U&&!(U=!1)&&te&&te(W),H&&=(P(W),!1),V=0},xe=function(e,t,n){he[n]+=e,K[n]+=t,W._vx.update(e),W._vy.update(t),o?V||=requestAnimationFrame(be):be()},Se=function(e,t){B&&!ae&&(W.axis=ae=Math.abs(e)>Math.abs(t)?`x`:`y`,U=!0),ae!==`y`&&(he[2]+=e,W._vx.update(e,!0)),ae!==`x`&&(K[2]+=t,W._vy.update(t,!0)),o?V||=requestAnimationFrame(be):be()},Ce=function(e){if(!ve(e,1)){e=Xi(e,s);var t=e.clientX,r=e.clientY,i=t-W.x,a=r-W.y,o=W.isDragging;W.x=t,W.y=r,(o||(i||a)&&(Math.abs(W.startX-t)>=n||Math.abs(W.startY-r)>=n))&&(re||=o?2:1,o||(W.isDragging=!0),Se(i,a))}},we=W.onPress=function(e){ve(e,1)||e&&e.button||(W.axis=ae=null,ne.pause(),W.isPressed=!0,e=Xi(e),oe=se=0,W.startX=W.x=e.clientX,W.startY=W.y=e.clientY,W._vx.reset(),W._vy.reset(),Ri(j?i:G,Di[1],Ce,ce,!0),W.deltaX=W.deltaY=0,g&&g(W))},Te=W.onRelease=function(e){if(!ve(e,1)){zi(j?i:G,Di[1],Ce,!0);var t=!isNaN(W.y-W.startY),n=W.isDragging,r=n&&(Math.abs(W.x-W.startX)>3||Math.abs(W.y-W.startY)>3),a=Xi(e);!r&&t&&(W._vx.reset(),W._vy.reset(),s&&z&&gi.delayedCall(.08,function(){if(Ni()-ge>300&&!e.defaultPrevented){if(e.target.click)e.target.click();else if(G.createEvent){var t=G.createEvent(`MouseEvents`);t.initMouseEvent(`click`,!0,!0,vi,1,a.screenX,a.screenY,a.clientX,a.clientY,!1,!1,!1,!1,0,null),e.target.dispatchEvent(t)}}})),W.isDragging=W.isGesturing=W.isPressed=!1,c&&n&&!j&&ne.restart(!0),re&&be(),m&&n&&m(W),_&&_(W,r)}},q=function(e){return e.touches&&e.touches.length>1&&(W.isGesturing=!0)&&M(e,W.isDragging)},Ee=function(){return(W.isGesturing=!1)||N(W)},De=function(e){if(!ve(e)){var t=le(),n=ue();xe((t-de)*L,(n-fe)*L,1),de=t,fe=n,c&&ne.restart(!0)}},Oe=function(e){if(!ve(e)){e=Xi(e,s),P&&(H=!0);var t=(e.deltaMode===1?a:e.deltaMode===2?vi.innerHeight:1)*d;xe(e.deltaX*t,e.deltaY*t,0),c&&!j&&ne.restart(!0)}},ke=function(e){if(!ve(e)){var t=e.clientX,n=e.clientY,r=t-W.x,i=n-W.y;W.x=t,W.y=n,ie=!0,c&&ne.restart(!0),(r||i)&&Se(r,i)}},Ae=function(e){W.event=e,D(W)},je=function(e){W.event=e,O(W)},Me=function(e){return ve(e)||Xi(e,s)&&I(W)};ne=W._dc=gi.delayedCall(l||.25,ye).pause(),W.deltaX=W.deltaY=0,W._vx=Yi(0,50,!0),W._vy=Yi(0,50,!0),W.scrollX=le,W.scrollY=ue,W.isDragging=W.isGesturing=W.isPressed=!1,Oi(this),W.enable=function(e){return W.isEnabled||(Ri(me?G:i,`scroll`,Hi),r.indexOf(`scroll`)>=0&&Ri(me?G:i,`scroll`,De,ce,R),r.indexOf(`wheel`)>=0&&Ri(i,`wheel`,Oe,ce,R),(r.indexOf(`touch`)>=0&&Si||r.indexOf(`pointer`)>=0)&&(Ri(i,Di[0],we,ce,R),Ri(G,Di[2],Te),Ri(G,Di[3],Te),z&&Ri(i,`click`,_e,!0,!0),I&&Ri(i,`click`,Me),M&&Ri(G,`gesturestart`,q),N&&Ri(G,`gestureend`,Ee),D&&Ri(i,Ci+`enter`,Ae),O&&Ri(i,Ci+`leave`,je),k&&Ri(i,Ci+`move`,ke)),W.isEnabled=!0,W.isDragging=W.isGesturing=W.isPressed=ie=re=!1,W._vx.reset(),W._vy.reset(),de=le(),fe=ue(),e&&e.type&&we(e),F&&F(W)),W},W.disable=function(){W.isEnabled&&(ji.filter(function(e){return e!==W&&Li(e.target)}).length||zi(me?G:i,`scroll`,Hi),W.isPressed&&(W._vx.reset(),W._vy.reset(),zi(j?i:G,Di[1],Ce,!0)),zi(me?G:i,`scroll`,De,R),zi(i,`wheel`,Oe,R),zi(i,Di[0],we,R),zi(G,Di[2],Te),zi(G,Di[3],Te),zi(i,`click`,_e,!0),zi(i,`click`,Me),zi(G,`gesturestart`,q),zi(G,`gestureend`,Ee),zi(i,Ci+`enter`,Ae),zi(i,Ci+`leave`,je),zi(i,Ci+`move`,ke),W.isEnabled=W.isPressed=W.isDragging=!1,ee&&ee(W))},W.kill=W.revert=function(){W.disable();var e=ji.indexOf(W);e>=0&&ji.splice(e,1),Ei===W&&(Ei=0)},ji.push(W),j&&Li(i)&&(Ei=W),W.enable(f)},hi(e,[{key:`velocityX`,get:function(){return this._vx.getVelocity()}},{key:`velocityY`,get:function(){return this._vy.getVelocity()}}]),e}();ea.version=`3.15.0`,ea.create=function(e){return new ea(e)},ea.register=$i,ea.getAll=function(){return ji.slice()},ea.getById=function(e){return ji.filter(function(t){return t.vars.id===e})[0]},ki()&&gi.registerPlugin(ea);var X,ta,Z,na,ra,ia,aa,oa,sa,ca,la,ua,da,fa,pa,ma,ha,ga,_a,va,ya,ba,xa,Sa,Ca,wa,Ta,Ea,Da,Oa,ka,Aa,ja,Ma,Na=1,Pa=Date.now,Fa=Pa(),Ia=0,La=0,Ra=function(e,t,n){var r=eo(e)&&(e.substr(0,6)===`clamp(`||e.indexOf(`max`)>-1);return n[`_`+t+`Clamp`]=r,r?e.substr(6,e.length-7):e},za=function(e,t){return t&&(!eo(e)||e.substr(0,6)!==`clamp(`)?`clamp(`+e+`)`:e},Ba=function e(){return La&&requestAnimationFrame(e)},Va=function(){return fa=1},Ha=function(){return fa=0},Ua=function(e){return e},Wa=function(e){return Math.round(e*1e5)/1e5||0},Ga=function(){return typeof window<`u`},Ka=function(){return X||Ga()&&(X=window.gsap)&&X.registerPlugin&&X},qa=function(e){return!!~aa.indexOf(e)},Ja=function(e){return(e===`Height`?ka:Z[`inner`+e])||ra[`client`+e]||ia[`client`+e]},Ya=function(e){return Ii(e,`getBoundingClientRect`)||(qa(e)?function(){return Ss.width=Z.innerWidth,Ss.height=ka,Ss}:function(){return Eo(e)})},Xa=function(e,t,n){var r=n.d,i=n.d2,a=n.a;return(a=Ii(e,`getBoundingClientRect`))?function(){return a()[r]}:function(){return(t?Ja(i):e[`client`+i])||0}},Za=function(e,t){return!t||~Mi.indexOf(e)?Ya(e):function(){return Ss}},Qa=function(e,t){var n=t.s,r=t.d2,i=t.d,a=t.a;return Math.max(0,(n=`scroll`+r)&&(a=Ii(e,n))?a()-Ya(e)()[i]:qa(e)?(ra[n]||ia[n])-Ja(r):e[n]-e[`offset`+r])},$a=function(e,t){for(var n=0;n<_a.length;n+=3)(!t||~t.indexOf(_a[n+1]))&&e(_a[n],_a[n+1],_a[n+2])},eo=function(e){return typeof e==`string`},to=function(e){return typeof e==`function`},no=function(e){return typeof e==`number`},ro=function(e){return typeof e==`object`},io=function(e,t,n){return e&&e.progress(+!t)&&n&&e.pause()},ao=function(e,t,n){if(e.enabled){var r=e._ctx?e._ctx.add(function(){return t(e,n)}):t(e,n);r&&r.totalTime&&(e.callbackAnimation=r)}},oo=Math.abs,so=`left`,co=`top`,lo=`right`,uo=`bottom`,fo=`width`,po=`height`,mo=`Right`,ho=`Left`,go=`Top`,_o=`Bottom`,vo=`padding`,yo=`margin`,bo=`Width`,xo=`Height`,So=`px`,Co=function(e){return Z.getComputedStyle(e.nodeType===Node.DOCUMENT_NODE?e.scrollingElement:e)},wo=function(e){var t=Co(e).position;e.style.position=t===`absolute`||t===`fixed`?t:`relative`},To=function(e,t){for(var n in t)n in e||(e[n]=t[n]);return e},Eo=function(e,t){var n=t&&Co(e)[pa]!==`matrix(1, 0, 0, 1, 0, 0)`&&X.to(e,{x:0,y:0,xPercent:0,yPercent:0,rotation:0,rotationX:0,rotationY:0,scale:1,skewX:0,skewY:0}).progress(1),r=e.getBoundingClientRect?e.getBoundingClientRect():e.scrollingElement.getBoundingClientRect();return n&&n.progress(0).kill(),r},Do=function(e,t){var n=t.d2;return e[`offset`+n]||e[`client`+n]||0},Oo=function(e){var t=[],n=e.labels,r=e.duration(),i;for(i in n)t.push(n[i]/r);return t},ko=function(e){return function(t){return X.utils.snap(Oo(e),t)}},Ao=function(e){var t=X.utils.snap(e),n=Array.isArray(e)&&e.slice(0).sort(function(e,t){return e-t});return n?function(e,r,i){i===void 0&&(i=.001);var a;if(!r)return t(e);if(r>0){for(e-=i,a=0;a<n.length;a++)if(n[a]>=e)return n[a];return n[a-1]}for(a=n.length,e+=i;a--;)if(n[a]<=e)return n[a];return n[0]}:function(n,r,i){i===void 0&&(i=.001);var a=t(n);return!r||Math.abs(a-n)<i||a-n<0==r<0?a:t(r<0?n-e:n+e)}},jo=function(e){return function(t,n){return Ao(Oo(e))(t,n.direction)}},Mo=function(e,t,n,r){return n.split(`,`).forEach(function(n){return e(t,n,r)})},No=function(e,t,n,r,i){return e.addEventListener(t,n,{passive:!r,capture:!!i})},Po=function(e,t,n,r){return e.removeEventListener(t,n,!!r)},Fo=function(e,t,n){n&&=n.wheelHandler,n&&(e(t,`wheel`,n),e(t,`touchmove`,n))},Io={startColor:`green`,endColor:`red`,indent:0,fontSize:`16px`,fontWeight:`normal`},Lo={toggleActions:`play`,anticipatePin:0},Ro={top:0,left:0,center:.5,bottom:1,right:1},zo=function(e,t){if(eo(e)){var n=e.indexOf(`=`),r=~n?+(e.charAt(n-1)+1)*parseFloat(e.substr(n+1)):0;~n&&(e.indexOf(`%`)>n&&(r*=t/100),e=e.substr(0,n-1)),e=r+(e in Ro?Ro[e]*t:~e.indexOf(`%`)?parseFloat(e)*t/100:parseFloat(e)||0)}return e},Bo=function(e,t,n,r,i,a,o,s){var c=i.startColor,l=i.endColor,u=i.fontSize,d=i.indent,f=i.fontWeight,p=na.createElement(`div`),m=qa(n)||Ii(n,`pinType`)===`fixed`,h=e.indexOf(`scroller`)!==-1,g=m?ia:n.tagName===`IFRAME`?n.contentDocument.body:n,_=e.indexOf(`start`)!==-1,v=_?c:l,y=`border-color:`+v+`;font-size:`+u+`;color:`+v+`;font-weight:`+f+`;pointer-events:none;white-space:nowrap;font-family:sans-serif,Arial;z-index:1000;padding:4px 8px;border-width:0;border-style:solid;`;return y+=`position:`+((h||s)&&m?`fixed;`:`absolute;`),(h||s||!m)&&(y+=(r===Gi?lo:uo)+`:`+(a+parseFloat(d))+`px;`),o&&(y+=`box-sizing:border-box;text-align:left;width:`+o.offsetWidth+`px;`),p._isStart=_,p.setAttribute(`class`,`gsap-marker-`+e+(t?` marker-`+t:``)),p.style.cssText=y,p.innerText=t||t===0?e+`-`+t:e,g.children[0]?g.insertBefore(p,g.children[0]):g.appendChild(p),p._offset=p[`offset`+r.op.d2],Vo(p,0,r,_),p},Vo=function(e,t,n,r){var i={display:`block`},a=n[r?`os2`:`p2`],o=n[r?`p2`:`os2`];e._isFlipped=r,i[n.a+`Percent`]=r?-100:0,i[n.a]=r?`1px`:0,i[`border`+a+bo]=1,i[`border`+o+bo]=0,i[n.p]=t+`px`,X.set(e,i)},Q=[],Ho={},Uo,Wo=function(){return Pa()-Ia>34&&(Uo||=requestAnimationFrame(ps))},Go=function(){(!xa||!xa.isPressed||xa.startX>ia.clientWidth)&&(Y.cache++,xa?Uo||=requestAnimationFrame(ps):ps(),Ia||Zo(`scrollStart`),Ia=Pa())},Ko=function(){wa=Z.innerWidth,Ca=Z.innerHeight},qo=function(e){Y.cache++,(e===!0||!da&&!ba&&!na.fullscreenElement&&!na.webkitFullscreenElement&&(!Sa||wa!==Z.innerWidth||Math.abs(Z.innerHeight-Ca)>Z.innerHeight*.25))&&oa.restart(!0)},Jo={},Yo=[],Xo=function e(){return Po($,`scrollEnd`,e)||ls(!0)},Zo=function(e){return Jo[e]&&Jo[e].map(function(e){return e()})||Yo},Qo=[],$o=function(e){for(var t=0;t<Qo.length;t+=5)(!e||Qo[t+4]&&Qo[t+4].query===e)&&(Qo[t].style.cssText=Qo[t+1],Qo[t].getBBox&&Qo[t].setAttribute(`transform`,Qo[t+2]||``),Qo[t+3].uncache=1)},es=function(){return Y.forEach(function(e){return to(e)&&++e.cacheID&&(e.rec=e())})},ts=function(e,t){var n;for(ma=0;ma<Q.length;ma++)n=Q[ma],n&&(!t||n._ctx===t)&&(e?n.kill(1):n.revert(!0,!0));Aa=!0,t&&$o(t),t||Zo(`revert`)},ns=function(e,t){Y.cache++,(t||!rs)&&Y.forEach(function(e){return to(e)&&e.cacheID++&&(e.rec=0)}),eo(e)&&(Z.history.scrollRestoration=Da=e)},rs,is=0,as,os=function(){if(as!==is){var e=as=is;requestAnimationFrame(function(){return e===is&&ls(!0)})}},ss=function(){ia.appendChild(Oa),ka=!xa&&Oa.offsetHeight||Z.innerHeight,ia.removeChild(Oa)},cs=function(e){return sa(`.gsap-marker-start, .gsap-marker-end, .gsap-marker-scroller-start, .gsap-marker-scroller-end`).forEach(function(t){return t.style.display=e?`none`:`block`})},ls=function(e,t){if(ra=na.documentElement,ia=na.body,aa=[Z,na,ra,ia],Ia&&!e&&!Aa)No($,`scrollEnd`,Xo);else{ss(),rs=$.isRefreshing=!0,Aa||es();var n=Zo(`refreshInit`);va&&$.sort(),t||ts(),Y.forEach(function(e){to(e)&&(e.smooth&&(e.target.style.scrollBehavior=`auto`),e(0))}),Q.slice(0).forEach(function(e){return e.refresh()}),Aa=!1,Q.forEach(function(e){if(e._subPinOffset&&e.pin){var t=e.vars.horizontal?`offsetWidth`:`offsetHeight`,n=e.pin[t];e.revert(!0,1),e.adjustPinSpacing(e.pin[t]-n),e.refresh()}}),ja=1,cs(!0),Q.forEach(function(e){var t=Qa(e.scroller,e._dir),n=e.vars.end===`max`||e._endClamp&&e.end>t,r=e._startClamp&&e.start>=t;(n||r)&&e.setPositions(r?t-1:e.start,n?Math.max(r?t:e.start+1,t):e.end,!0)}),cs(!1),ja=0,n.forEach(function(e){return e&&e.render&&e.render(-1)}),Y.forEach(function(e){to(e)&&(e.smooth&&requestAnimationFrame(function(){return e.target.style.scrollBehavior=`smooth`}),e.rec&&e(e.rec))}),ns(Da,1),oa.pause(),is++,rs=2,ps(2),Q.forEach(function(e){return to(e.vars.onRefresh)&&e.vars.onRefresh(e)}),rs=$.isRefreshing=!1,Zo(`refresh`)}},us=0,ds=1,fs,ps=function(e){if(e===2||!rs&&!Aa){$.isUpdating=!0,fs&&fs.update(0);var t=Q.length,n=Pa(),r=n-Fa>=50,i=t&&Q[0].scroll();if(ds=us>i?-1:1,rs||(us=i),r&&(Ia&&!fa&&n-Ia>200&&(Ia=0,Zo(`scrollEnd`)),la=Fa,Fa=n),ds<0){for(ma=t;ma-->0;)Q[ma]&&Q[ma].update(0,r);ds=1}else for(ma=0;ma<t;ma++)Q[ma]&&Q[ma].update(0,r);$.isUpdating=!1}Uo=0},ms=[so,co,uo,lo,yo+_o,yo+mo,yo+go,yo+ho,`display`,`flexShrink`,`float`,`zIndex`,`gridColumnStart`,`gridColumnEnd`,`gridRowStart`,`gridRowEnd`,`gridArea`,`justifySelf`,`alignSelf`,`placeSelf`,`order`],hs=ms.concat([fo,po,`boxSizing`,`max`+bo,`max`+xo,`position`,yo,vo,vo+go,vo+mo,vo+_o,vo+ho]),gs=function(e,t,n){ys(n);var r=e._gsap;if(r.spacerIsNative)ys(r.spacerState);else if(e._gsap.swappedIn){var i=t.parentNode;i&&(i.insertBefore(e,t),i.removeChild(t))}e._gsap.swappedIn=!1},_s=function(e,t,n,r){if(!e._gsap.swappedIn){for(var i=ms.length,a=t.style,o=e.style,s;i--;)s=ms[i],a[s]=n[s];a.position=n.position===`absolute`?`absolute`:`relative`,n.display===`inline`&&(a.display=`inline-block`),o[uo]=o[lo]=`auto`,a.flexBasis=n.flexBasis||`auto`,a.overflow=`visible`,a.boxSizing=`border-box`,a[fo]=Do(e,Wi)+So,a[po]=Do(e,Gi)+So,a[vo]=o[yo]=o[co]=o[so]=`0`,ys(r),o[fo]=o[`max`+bo]=n[fo],o[po]=o[`max`+xo]=n[po],o[vo]=n[vo],e.parentNode!==t&&(e.parentNode.insertBefore(t,e),t.appendChild(e)),e._gsap.swappedIn=!0}},vs=/([A-Z])/g,ys=function(e){if(e){var t=e.t.style,n=e.length,r=0,i,a;for((e.t._gsap||X.core.getCache(e.t)).uncache=1;r<n;r+=2)a=e[r+1],i=e[r],a?t[i]=a:t[i]&&t.removeProperty(i.replace(vs,`-$1`).toLowerCase())}},bs=function(e){for(var t=hs.length,n=e.style,r=[],i=0;i<t;i++)r.push(hs[i],n[hs[i]]);return r.t=e,r},xs=function(e,t,n){for(var r=[],i=e.length,a=n?8:0,o;a<i;a+=2)o=e[a],r.push(o,o in t?t[o]:e[a+1]);return r.t=e.t,r},Ss={left:0,top:0},Cs=function(e,t,n,r,i,a,o,s,c,l,u,d,f,p){to(e)&&(e=e(s)),eo(e)&&e.substr(0,3)===`max`&&(e=d+(e.charAt(4)===`=`?zo(`0`+e.substr(3),n):0));var m=f?f.time():0,h,g,_;if(f&&f.seek(0),isNaN(e)||(e=+e),no(e))f&&(e=X.utils.mapRange(f.scrollTrigger.start,f.scrollTrigger.end,0,d,e)),o&&Vo(o,n,r,!0);else{to(t)&&(t=t(s));var v=(e||`0`).split(` `),y,b,x,S;_=Ki(t,s)||ia,y=Eo(_)||{},y&&(y.left||y.top)||Co(_).display!==`none`||(S=_.style.display,_.style.display=`block`,y=Eo(_),S?_.style.display=S:_.style.removeProperty(`display`)),b=zo(v[0],y[r.d]),x=zo(v[1]||`0`,n),e=y[r.p]-c[r.p]-l+b+i-x,o&&Vo(o,x,r,n-x<20||o._isStart&&x>20),n-=n-x}if(p&&(s[p]=e||-.001,e<0&&(e=0)),a){var C=e+n,w=a._isStart;h=`scroll`+r.d2,Vo(a,C,r,w&&C>20||!w&&(u?Math.max(ia[h],ra[h]):a.parentNode[h])<=C+1),u&&(c=Eo(o),u&&(a.style[r.op.p]=c[r.op.p]-r.op.m-a._offset+So))}return f&&_&&(h=Eo(_),f.seek(d),g=Eo(_),f._caScrollDist=h[r.p]-g[r.p],e=e/f._caScrollDist*d),f&&f.seek(m),f?e:Math.round(e)},ws=/(webkit|moz|length|cssText|inset)/i,Ts=function(e,t,n,r){if(e.parentNode!==t){var i=e.style,a,o;if(t===ia){for(a in e._stOrig=i.cssText,o=Co(e),o)!+a&&!ws.test(a)&&o[a]&&typeof i[a]==`string`&&a!==`0`&&(i[a]=o[a]);i.top=n,i.left=r}else i.cssText=e._stOrig;X.core.getCache(e).uncache=1,t.appendChild(e)}},Es=function(e,t,n){var r=t,i=r;return function(t){var a=Math.round(e());return a!==r&&a!==i&&Math.abs(a-r)>3&&Math.abs(a-i)>3&&(t=a,n&&n()),i=r,r=Math.round(t),r}},Ds=function(e,t,n){var r={};r[t.p]=`+=`+n,X.set(e,r)},Os=function(e,t){var n=Ji(e,t),r=`_scroll`+t.p2,i=function t(i,a,o,s,c){var l=t.tween,u=a.onComplete,d={};o||=n();var f=Es(n,o,function(){l.kill(),t.tween=0});return c=s&&c||0,s||=i-o,l&&l.kill(),a[r]=i,a.inherit=!1,a.modifiers=d,d[r]=function(){return f(o+s*l.ratio+c*l.ratio*l.ratio)},a.onUpdate=function(){Y.cache++,t.tween&&ps()},a.onComplete=function(){t.tween=0,u&&u.call(l)},l=t.tween=X.to(e,a),l};return e[r]=n,n.wheelHandler=function(){return i.tween&&i.tween.kill()&&(i.tween=0)},No(e,`wheel`,n.wheelHandler),$.isTouch&&No(e,`touchmove`,n.wheelHandler),i},$=function(){function e(t,n){ta||e.register(X)||console.warn(`Please gsap.registerPlugin(ScrollTrigger)`),Ea(this),this.init(t,n)}var t=e.prototype;return t.init=function(t,n){if(this.progress=this.start=0,this.vars&&this.kill(!0,!0),!La)this.update=this.refresh=this.kill=Ua;else{t=To(eo(t)||no(t)||t.nodeType?{trigger:t}:t,Lo);var r=t,i=r.onUpdate,a=r.toggleClass,o=r.id,s=r.onToggle,c=r.onRefresh,l=r.scrub,u=r.trigger,d=r.pin,f=r.pinSpacing,p=r.invalidateOnRefresh,m=r.anticipatePin,h=r.onScrubComplete,g=r.onSnapComplete,_=r.once,v=r.snap,y=r.pinReparent,b=r.pinSpacer,x=r.containerAnimation,S=r.fastScrollEnd,C=r.preventOverlaps,w=t.horizontal||t.containerAnimation&&t.horizontal!==!1?Wi:Gi,T=!l&&l!==0,E=Ki(t.scroller||Z),D=X.core.getCache(E),O=qa(E),k=(`pinType`in t?t.pinType:Ii(E,`pinType`)||O&&`fixed`)===`fixed`,A=[t.onEnter,t.onLeave,t.onEnterBack,t.onLeaveBack],j=T&&t.toggleActions.split(` `),M=`markers`in t?t.markers:Lo.markers,N=O?0:parseFloat(Co(E)[`border`+w.p2+bo])||0,P=this,F=t.onRefreshInit&&function(){return t.onRefreshInit(P)},ee=Xa(E,O,w),I=Za(E,O),L=0,R=0,z=0,B=Ji(E,w),te,V,ne,re,ie,H,U,ae,W,oe,se,ce,le,ue,de,fe,pe,me,G,he,K,ge,_e,ve,ye,be,xe,Se,Ce,we,Te,q,Ee,De,Oe,ke,Ae,je,Me;if(P._startClamp=P._endClamp=!1,P._dir=w,m*=45,P.scroller=E,P.scroll=x?x.time.bind(x):B,re=B(),P.vars=t,n||=t.animation,`refreshPriority`in t&&(va=1,t.refreshPriority===-9999&&(fs=P)),D.tweenScroll=D.tweenScroll||{top:Os(E,Gi),left:Os(E,Wi)},P.tweenTo=te=D.tweenScroll[w.p],P.scrubDuration=function(e){Ee=no(e)&&e,Ee?q?q.duration(e):q=X.to(n,{ease:`expo`,totalProgress:`+=0`,inherit:!1,duration:Ee,paused:!0,onComplete:function(){return h&&h(P)}}):(q&&q.progress(1).kill(),q=0)},n&&(n.vars.lazy=!1,n._initted&&!P.isReverted||n.vars.immediateRender!==!1&&t.immediateRender!==!1&&n.duration()&&n.render(0,!0,!0),P.animation=n.pause(),n.scrollTrigger=P,P.scrubDuration(l),we=0,o||=n.vars.id),v&&((!ro(v)||v.push)&&(v={snapTo:v}),`scrollBehavior`in ia.style&&X.set(O?[ia,ra]:E,{scrollBehavior:`auto`}),Y.forEach(function(e){return to(e)&&e.target===(O?na.scrollingElement||ra:E)&&(e.smooth=!1)}),ne=to(v.snapTo)?v.snapTo:v.snapTo===`labels`?ko(n):v.snapTo===`labelsDirectional`?jo(n):v.directional===!1?X.utils.snap(v.snapTo):function(e,t){return Ao(v.snapTo)(e,Pa()-R<500?0:t.direction)},De=v.duration||{min:.1,max:2},De=ro(De)?ca(De.min,De.max):ca(De,De),Oe=X.delayedCall(v.delay||Ee/2||.1,function(){var e=B(),t=Pa()-R<500,r=te.tween;if((t||Math.abs(P.getVelocity())<10)&&!r&&!fa&&L!==e){var i=(e-H)/ue,a=n&&!T?n.totalProgress():i,o=t?0:(a-Te)/(Pa()-la)*1e3||0,s=X.utils.clamp(-i,1-i,oo(o/2)*o/.185),c=i+(v.inertia===!1?0:s),l,u,d=v,f=d.onStart,p=d.onInterrupt,m=d.onComplete;if(l=ne(c,P),no(l)||(l=c),u=Math.max(0,Math.round(H+l*ue)),e<=U&&e>=H&&u!==e){if(r&&!r._initted&&r.data<=oo(u-e))return;v.inertia===!1&&(s=l-i),te(u,{duration:De(oo(Math.max(oo(c-a),oo(l-a))*.185/o/.05||0)),ease:v.ease||`power3`,data:oo(u-e),onInterrupt:function(){return Oe.restart(!0)&&p&&ao(P,p)},onComplete:function(){P.update(),L=B(),n&&!T&&(q?q.resetTo(`totalProgress`,l,n._tTime/n._tDur):n.progress(l)),we=Te=n&&!T?n.totalProgress():P.progress,g&&g(P),m&&ao(P,m)}},e,s*ue,u-e-s*ue),f&&ao(P,f,te.tween)}}else P.isActive&&L!==e&&Oe.restart(!0)}).pause()),o&&(Ho[o]=P),u=P.trigger=Ki(u||d!==!0&&d),Me=u&&u._gsap&&u._gsap.stRevert,Me&&=Me(P),d=d===!0?u:Ki(d),eo(a)&&(a={targets:u,className:a}),d&&(f===!1||f===yo||(f=!f&&d.parentNode&&d.parentNode.style&&Co(d.parentNode).display===`flex`?!1:vo),P.pin=d,V=X.core.getCache(d),V.spacer?de=V.pinState:(b&&(b=Ki(b),b&&!b.nodeType&&(b=b.current||b.nativeElement),V.spacerIsNative=!!b,b&&(V.spacerState=bs(b))),V.spacer=me=b||na.createElement(`div`),me.classList.add(`pin-spacer`),o&&me.classList.add(`pin-spacer-`+o),V.pinState=de=bs(d)),t.force3D!==!1&&X.set(d,{force3D:!0}),P.spacer=me=V.spacer,Ce=Co(d),ve=Ce[f+w.os2],he=X.getProperty(d),K=X.quickSetter(d,w.a,So),_s(d,me,Ce),pe=bs(d)),M){ce=ro(M)?To(M,Io):Io,oe=Bo(`scroller-start`,o,E,w,ce,0),se=Bo(`scroller-end`,o,E,w,ce,0,oe),G=oe[`offset`+w.op.d2];var Ne=Ki(Ii(E,`content`)||E);ae=this.markerStart=Bo(`start`,o,Ne,w,ce,G,0,x),W=this.markerEnd=Bo(`end`,o,Ne,w,ce,G,0,x),x&&(je=X.quickSetter([ae,W],w.a,So)),!k&&!(Mi.length&&Ii(E,`fixedMarkers`)===!0)&&(wo(O?ia:E),X.set([oe,se],{force3D:!0}),be=X.quickSetter(oe,w.a,So),Se=X.quickSetter(se,w.a,So))}if(x){var Pe=x.vars.onUpdate,Fe=x.vars.onUpdateParams;x.eventCallback(`onUpdate`,function(){P.update(0,0,1),Pe&&Pe.apply(x,Fe||[])})}if(P.previous=function(){return Q[Q.indexOf(P)-1]},P.next=function(){return Q[Q.indexOf(P)+1]},P.revert=function(e,t){if(!t)return P.kill(!0);var r=e!==!1||!P.enabled,i=da;r!==P.isReverted&&(r&&(ke=Math.max(B(),P.scroll.rec||0),z=P.progress,Ae=n&&n.progress()),ae&&[ae,W,oe,se].forEach(function(e){return e.style.display=r?`none`:`block`}),r&&(da=P,P.update(r)),!d||y&&P.isActive||(r?gs(d,me,de):_s(d,me,Co(d),ye)),r||P.update(r),da=i,P.isReverted=r)},P.refresh=function(r,i,a,o){if(!da&&P.enabled||i){if(d&&r&&Ia)No(e,`scrollEnd`,Xo);else{!rs&&F&&F(P),da=P,te.tween&&!a&&(te.tween.kill(),te.tween=0),q&&q.pause(),p&&n&&(n.revert({kill:!1}).invalidate(),n.getChildren?n.getChildren(!0,!0,!1).forEach(function(e){return e.vars.immediateRender&&e.render(0,!0,!0)}):n.vars.immediateRender&&n.render(0,!0,!0)),P.isReverted||P.revert(!0,!0),P._subPinOffset=!1;var s=ee(),l=I(),m=x?x.duration():Qa(E,w),h=ue<=.01||!ue,g=0,_=o||0,v=ro(a)?a.end:t.end,b=t.endTrigger||u,S=ro(a)?a.start:t.start||(t.start===0||!u?0:d?`0 0`:`0 100%`),C=P.pinnedContainer=t.pinnedContainer&&Ki(t.pinnedContainer,P),D=u&&Math.max(0,Q.indexOf(P))||0,A=D,j,V,ne,ce,G,K,ve,be,Se,Ce,we,Te,Ee;for(M&&ro(a)&&(Te=X.getProperty(oe,w.p),Ee=X.getProperty(se,w.p));A-->0;)K=Q[A],K.end||K.refresh(0,1)||(da=P),ve=K.pin,ve&&(ve===u||ve===d||ve===C)&&!K.isReverted&&(Ce||=[],Ce.unshift(K),K.revert(!0,!0)),K!==Q[A]&&(D--,A--);for(to(S)&&(S=S(P)),S=Ra(S,`start`,P),H=Cs(S,u,s,w,B(),ae,oe,P,l,N,k,m,x,P._startClamp&&`_startClamp`)||(d?-.001:0),to(v)&&(v=v(P)),eo(v)&&!v.indexOf(`+=`)&&(~v.indexOf(` `)?v=(eo(S)?S.split(` `)[0]:``)+v:(g=zo(v.substr(2),s),v=eo(S)?S:(x?X.utils.mapRange(0,x.duration(),x.scrollTrigger.start,x.scrollTrigger.end,H):H)+g,b=u)),v=Ra(v,`end`,P),U=Math.max(H,Cs(v||(b?`100% 0`:m),b,s,w,B()+g,W,se,P,l,N,k,m,x,P._endClamp&&`_endClamp`))||-.001,g=0,A=D;A--;)K=Q[A]||{},ve=K.pin,ve&&K.start-K._pinPush<=H&&!x&&K.end>0&&(j=K.end-(P._startClamp?Math.max(0,K.start):K.start),(ve===u&&K.start-K._pinPush<H||ve===C)&&isNaN(S)&&(g+=j*(1-K.progress)),ve===d&&(_+=j));if(H+=g,U+=g,P._startClamp&&(P._startClamp+=g),P._endClamp&&!rs&&(P._endClamp=U||-.001,U=Math.min(U,Qa(E,w))),ue=U-H||(H-=.01)&&.001,h&&(z=X.utils.clamp(0,1,X.utils.normalize(H,U,ke))),P._pinPush=_,ae&&g&&(j={},j[w.a]=`+=`+g,C&&(j[w.p]=`-=`+B()),X.set([ae,W],j)),d&&!(ja&&P.end>=Qa(E,w)))j=Co(d),ce=w===Gi,ne=B(),ge=parseFloat(he(w.a))+_,!m&&U>1&&(we=(O?na.scrollingElement||ra:E).style,we={style:we,value:we[`overflow`+w.a.toUpperCase()]},O&&Co(ia)[`overflow`+w.a.toUpperCase()]!==`scroll`&&(we.style[`overflow`+w.a.toUpperCase()]=`scroll`)),_s(d,me,j),pe=bs(d),V=Eo(d,!0),be=k&&Ji(E,ce?Wi:Gi)(),f?(ye=[f+w.os2,ue+_+So],ye.t=me,A=f===vo?Do(d,w)+ue+_:0,A&&(ye.push(w.d,A+So),me.style.flexBasis!==`auto`&&(me.style.flexBasis=A+So)),ys(ye),C&&Q.forEach(function(e){e.pin===C&&e.vars.pinSpacing!==!1&&(e._subPinOffset=!0)}),k&&B(ke)):(A=Do(d,w),A&&me.style.flexBasis!==`auto`&&(me.style.flexBasis=A+So)),k&&(G={top:V.top+(ce?ne-H:be)+So,left:V.left+(ce?be:ne-H)+So,boxSizing:`border-box`,position:`fixed`},G[fo]=G[`max`+bo]=Math.ceil(V.width)+So,G[po]=G[`max`+xo]=Math.ceil(V.height)+So,G[yo]=G[yo+go]=G[yo+mo]=G[yo+_o]=G[yo+ho]=`0`,G[vo]=j[vo],G[vo+go]=j[vo+go],G[vo+mo]=j[vo+mo],G[vo+_o]=j[vo+_o],G[vo+ho]=j[vo+ho],fe=xs(de,G,y),rs&&B(0)),n?(Se=n._initted,ya(1),n.render(n.duration(),!0,!0),_e=he(w.a)-ge+ue+_,xe=Math.abs(ue-_e)>1,k&&xe&&fe.splice(fe.length-2,2),n.render(0,!0,!0),Se||n.invalidate(!0),n.parent||n.totalTime(n.totalTime()),ya(0)):_e=ue,we&&(we.value?we.style[`overflow`+w.a.toUpperCase()]=we.value:we.style.removeProperty(`overflow-`+w.a));else if(u&&B()&&!x)for(V=u.parentNode;V&&V!==ia;)V._pinOffset&&(H-=V._pinOffset,U-=V._pinOffset),V=V.parentNode;Ce&&Ce.forEach(function(e){return e.revert(!1,!0)}),P.start=H,P.end=U,re=ie=rs?ke:B(),!x&&!rs&&(re<ke&&B(ke),P.scroll.rec=0),P.revert(!1,!0),R=Pa(),Oe&&(L=-1,Oe.restart(!0)),da=0,n&&T&&(n._initted||Ae)&&n.progress()!==Ae&&n.progress(Ae||0,!0).render(n.time(),!0,!0),(h||z!==P.progress||x||p||n&&!n._initted)&&(n&&!T&&(n._initted||z||n.vars.immediateRender!==!1)&&n.totalProgress(x&&H<-.001&&!z?X.utils.normalize(H,U,0):z,!0),P.progress=h||(re-H)/ue===z?0:z),d&&f&&(me._pinOffset=Math.round(P.progress*_e)),q&&q.invalidate(),isNaN(Te)||(Te-=X.getProperty(oe,w.p),Ee-=X.getProperty(se,w.p),Ds(oe,w,Te),Ds(ae,w,Te-(o||0)),Ds(se,w,Ee),Ds(W,w,Ee-(o||0))),h&&!rs&&P.update(),c&&!rs&&!le&&(le=!0,c(P),le=!1)}}},P.getVelocity=function(){return(B()-ie)/(Pa()-la)*1e3||0},P.endAnimation=function(){io(P.callbackAnimation),n&&(q?q.progress(1):n.paused()?T||io(n,P.direction<0,1):io(n,n.reversed()))},P.labelToScroll=function(e){return n&&n.labels&&(H||P.refresh()||H)+n.labels[e]/n.duration()*ue||0},P.getTrailing=function(e){var t=Q.indexOf(P),n=P.direction>0?Q.slice(0,t).reverse():Q.slice(t+1);return(eo(e)?n.filter(function(t){return t.vars.preventOverlaps===e}):n).filter(function(e){return P.direction>0?e.end<=H:e.start>=U})},P.update=function(e,t,r){if(!x||r||e){var o=rs===!0?ke:P.scroll(),c=e?0:(o-H)/ue,u=c<0?0:c>1?1:c||0,p=P.progress,h,g,b,D,O,M,N,F;if(t&&(ie=re,re=x?B():o,v&&(Te=we,we=n&&!T?n.totalProgress():u)),m&&d&&!da&&!Na&&Ia&&(!u&&H<o+(o-ie)/(Pa()-la)*m?u=1e-4:u===1&&U>o+(o-ie)/(Pa()-la)*m&&(u=.9999)),u!==p&&P.enabled){if(h=P.isActive=!!u&&u<1,g=!!p&&p<1,M=h!==g,O=M||!!u!=!!p,P.direction=u>p?1:-1,P.progress=u,O&&!da&&(b=u&&!p?0:u===1?1:p===1?2:3,T&&(D=!M&&j[b+1]!==`none`&&j[b+1]||j[b],F=n&&(D===`complete`||D===`reset`||D in n))),C&&(M||F)&&(F||l||!n)&&(to(C)?C(P):P.getTrailing(C).forEach(function(e){return e.endAnimation()})),T||(q&&!da&&!Na?(q._dp._time-q._start!==q._time&&q.render(q._dp._time-q._start),q.resetTo?q.resetTo(`totalProgress`,u,n._tTime/n._tDur):(q.vars.totalProgress=u,q.invalidate().restart())):n&&n.totalProgress(u,!!(da&&(R||e)))),d){if(e&&f&&(me.style[f+w.os2]=ve),!k)K(Wa(ge+_e*u));else if(O){if(N=!e&&u>p&&U+1>o&&o+1>=Qa(E,w),y){if(!e&&(h||N)){var ee=Eo(d,!0),I=o-H;Ts(d,ia,ee.top+(w===Gi?I:0)+So,ee.left+(w===Gi?0:I)+So)}else Ts(d,me)}ys(h||N?fe:pe),xe&&u<1&&h||K(ge+(u===1&&!N?_e:0))}}v&&!te.tween&&!da&&!Na&&Oe.restart(!0),a&&(M||_&&u&&(u<1||!Ma))&&sa(a.targets).forEach(function(e){return e.classList[h||_?`add`:`remove`](a.className)}),i&&!T&&!e&&i(P),O&&!da?(T&&(F&&(D===`complete`?n.pause().totalProgress(1):D===`reset`?n.restart(!0).pause():D===`restart`?n.restart(!0):n[D]()),i&&i(P)),(M||!Ma)&&(s&&M&&ao(P,s),A[b]&&ao(P,A[b]),_&&(u===1?P.kill(!1,1):A[b]=0),M||(b=u===1?1:3,A[b]&&ao(P,A[b]))),S&&!h&&Math.abs(P.getVelocity())>(no(S)?S:2500)&&(io(P.callbackAnimation),q?q.progress(1):io(n,D===`reverse`?1:!u,1))):T&&i&&!da&&i(P)}if(Se){var L=x?o/x.duration()*(x._caScrollDist||0):o;be(L+ +!!oe._isFlipped),Se(L)}je&&je(-o/x.duration()*(x._caScrollDist||0))}},P.enable=function(t,n){P.enabled||(P.enabled=!0,No(E,`resize`,qo),O||No(E,`scroll`,Go),F&&No(e,`refreshInit`,F),t!==!1&&(P.progress=z=0,re=ie=L=B()),n!==!1&&P.refresh())},P.getTween=function(e){return e&&te?te.tween:q},P.setPositions=function(e,t,n,r){if(x){var i=x.scrollTrigger,a=x.duration(),o=i.end-i.start;e=i.start+o*e/a,t=i.start+o*t/a}P.refresh(!1,!1,{start:za(e,n&&!!P._startClamp),end:za(t,n&&!!P._endClamp)},r),P.update()},P.adjustPinSpacing=function(e){if(ye&&e){var t=ye.indexOf(w.d)+1;ye[t]=parseFloat(ye[t])+e+So,ye[1]=parseFloat(ye[1])+e+So,ys(ye)}},P.disable=function(t,n){if(t!==!1&&P.revert(!0,!0),P.enabled&&(P.enabled=P.isActive=!1,n||q&&q.pause(),ke=0,V&&(V.uncache=1),F&&Po(e,`refreshInit`,F),Oe&&(Oe.pause(),te.tween&&te.tween.kill()&&(te.tween=0)),!O)){for(var r=Q.length;r--;)if(Q[r].scroller===E&&Q[r]!==P)return;Po(E,`resize`,qo),O||Po(E,`scroll`,Go)}},P.kill=function(e,r){P.disable(e,r),q&&!r&&q.kill(),o&&delete Ho[o];var i=Q.indexOf(P);i>=0&&Q.splice(i,1),i===ma&&ds>0&&ma--,i=0,Q.forEach(function(e){return e.scroller===P.scroller&&(i=1)}),i||rs||(P.scroll.rec=0),n&&(n.scrollTrigger=null,e&&n.revert({kill:!1}),r||n.kill()),ae&&[ae,W,oe,se].forEach(function(e){return e.parentNode&&e.parentNode.removeChild(e)}),fs===P&&(fs=0),d&&(V&&(V.uncache=1),i=0,Q.forEach(function(e){return e.pin===d&&i++}),i||(V.spacer=0)),t.onKill&&t.onKill(P)},Q.push(P),P.enable(!1,!1),Me&&Me(P),n&&n.add&&!ue){var Ie=P.update;P.update=function(){P.update=Ie,Y.cache++,H||U||P.refresh()},X.delayedCall(.01,P.update),ue=.01,H=U=0}else P.refresh();d&&os()}},e.register=function(t){return ta||=(X=t||Ka(),Ga()&&window.document&&e.enable(),La),ta},e.defaults=function(e){if(e)for(var t in e)Lo[t]=e[t];return Lo},e.disable=function(e,t){La=0,Q.forEach(function(n){return n[t?`kill`:`disable`](e)}),Po(Z,`wheel`,Go),Po(na,`scroll`,Go),clearInterval(ua),Po(na,`touchcancel`,Ua),Po(ia,`touchstart`,Ua),Mo(Po,na,`pointerdown,touchstart,mousedown`,Va),Mo(Po,na,`pointerup,touchend,mouseup`,Ha),oa.kill(),$a(Po);for(var n=0;n<Y.length;n+=3)Fo(Po,Y[n],Y[n+1]),Fo(Po,Y[n],Y[n+2])},e.enable=function(){if(Z=window,na=document,ra=na.documentElement,ia=na.body,X){if(sa=X.utils.toArray,ca=X.utils.clamp,Ea=X.core.context||Ua,ya=X.core.suppressOverwrites||Ua,Da=Z.history.scrollRestoration||`auto`,us=Z.pageYOffset||0,X.core.globals(`ScrollTrigger`,e),ia){La=1,Oa=document.createElement(`div`),Oa.style.height=`100vh`,Oa.style.position=`absolute`,ss(),Ba(),ea.register(X),e.isTouch=ea.isTouch,Ta=ea.isTouch&&/(iPad|iPhone|iPod|Mac)/g.test(navigator.userAgent),Sa=ea.isTouch===1,No(Z,`wheel`,Go),aa=[Z,na,ra,ia],X.matchMedia?(e.matchMedia=function(e){var t=X.matchMedia(),n;for(n in e)t.add(n,e[n]);return t},X.addEventListener(`matchMediaInit`,function(){es(),ts()}),X.addEventListener(`matchMediaRevert`,function(){return $o()}),X.addEventListener(`matchMedia`,function(){ls(0,1),Zo(`matchMedia`)}),X.matchMedia().add(`(orientation: portrait)`,function(){return Ko(),Ko})):console.warn(`Requires GSAP 3.11.0 or later`),Ko(),No(na,`scroll`,Go);var t=ia.hasAttribute(`style`),n=ia.style,r=n.borderTopStyle,i=X.core.Animation.prototype,a,o;for(i.revert||Object.defineProperty(i,"revert",{value:function(){return this.time(-.01,!0)}}),n.borderTopStyle=`solid`,a=Eo(ia),Gi.m=Math.round(a.top+Gi.sc())||0,Wi.m=Math.round(a.left+Wi.sc())||0,r?n.borderTopStyle=r:n.removeProperty(`border-top-style`),t||(ia.setAttribute(`style`,``),ia.removeAttribute(`style`)),ua=setInterval(Wo,250),X.delayedCall(.5,function(){return Na=0}),No(na,`touchcancel`,Ua),No(ia,`touchstart`,Ua),Mo(No,na,`pointerdown,touchstart,mousedown`,Va),Mo(No,na,`pointerup,touchend,mouseup`,Ha),pa=X.utils.checkPrefix(`transform`),hs.push(pa),ta=Pa(),oa=X.delayedCall(.2,ls).pause(),_a=[na,`visibilitychange`,function(){var e=Z.innerWidth,t=Z.innerHeight;na.hidden?(ha=e,ga=t):(ha!==e||ga!==t)&&qo()},na,`DOMContentLoaded`,ls,Z,`load`,ls,Z,`resize`,qo],$a(No),Q.forEach(function(e){return e.enable(0,1)}),o=0;o<Y.length;o+=3)Fo(Po,Y[o],Y[o+1]),Fo(Po,Y[o],Y[o+2])}else na&&na.addEventListener(`DOMContentLoaded`,function t(){e.enable(),na.removeEventListener(`DOMContentLoaded`,t)})}},e.config=function(t){`limitCallbacks`in t&&(Ma=!!t.limitCallbacks);var n=t.syncInterval;n&&clearInterval(ua)||(ua=n)&&setInterval(Wo,n),`ignoreMobileResize`in t&&(Sa=e.isTouch===1&&t.ignoreMobileResize),`autoRefreshEvents`in t&&($a(Po)||$a(No,t.autoRefreshEvents||`none`),ba=(t.autoRefreshEvents+``).indexOf(`resize`)===-1)},e.scrollerProxy=function(e,t){var n=Ki(e),r=Y.indexOf(n),i=qa(n);~r&&Y.splice(r,i?6:2),t&&(i?Mi.unshift(Z,t,ia,t,ra,t):Mi.unshift(n,t))},e.clearMatchMedia=function(e){Q.forEach(function(t){return t._ctx&&t._ctx.query===e&&t._ctx.kill(!0,!0)})},e.isInViewport=function(e,t,n){var r=(eo(e)?Ki(e):e).getBoundingClientRect(),i=r[n?fo:po]*t||0;return n?r.right-i>0&&r.left+i<Z.innerWidth:r.bottom-i>0&&r.top+i<Z.innerHeight},e.positionInViewport=function(e,t,n){eo(e)&&(e=Ki(e));var r=e.getBoundingClientRect(),i=r[n?fo:po],a=t==null?i/2:t in Ro?Ro[t]*i:~t.indexOf(`%`)?parseFloat(t)*i/100:parseFloat(t)||0;return n?(r.left+a)/Z.innerWidth:(r.top+a)/Z.innerHeight},e.killAll=function(e){if(Q.slice(0).forEach(function(e){return e.vars.id!==`ScrollSmoother`&&e.kill()}),e!==!0){var t=Jo.killAll||[];Jo={},t.forEach(function(e){return e()})}},e}();$.version=`3.15.0`,$.saveStyles=function(e){return e?sa(e).forEach(function(e){if(e&&e.style){var t=Qo.indexOf(e);t>=0&&Qo.splice(t,5),Qo.push(e,e.style.cssText,e.getBBox&&e.getAttribute(`transform`),X.core.getCache(e),Ea())}}):Qo},$.revert=function(e,t){return ts(!e,t)},$.create=function(e,t){return new $(e,t)},$.refresh=function(e){return e?qo(!0):(ta||$.register())&&ls(!0)},$.update=function(e){return++Y.cache&&ps(e===!0?2:0)},$.clearScrollMemory=ns,$.maxScroll=function(e,t){return Qa(e,t?Wi:Gi)},$.getScrollFunc=function(e,t){return Ji(Ki(e),t?Wi:Gi)},$.getById=function(e){return Ho[e]},$.getAll=function(){return Q.filter(function(e){return e.vars.id!==`ScrollSmoother`})},$.isScrolling=function(){return!!Ia},$.snapDirectional=Ao,$.addEventListener=function(e,t){var n=Jo[e]||(Jo[e]=[]);~n.indexOf(t)||n.push(t)},$.removeEventListener=function(e,t){var n=Jo[e],r=n&&n.indexOf(t);r>=0&&n.splice(r,1)},$.batch=function(e,t){var n=[],r={},i=t.interval||.016,a=t.batchMax||1e9,o=function(e,t){var n=[],r=[],o=X.delayedCall(i,function(){t(n,r),n=[],r=[]}).pause();return function(e){n.length||o.restart(!0),n.push(e.trigger),r.push(e),a<=n.length&&o.progress(1)}},s;for(s in t)r[s]=s.substr(0,2)===`on`&&to(t[s])&&s!==`onRefreshInit`?o(s,t[s]):t[s];return to(a)&&(a=a(),No($,`refresh`,function(){return a=t.batchMax()})),sa(e).forEach(function(e){var t={};for(s in r)t[s]=r[s];t.trigger=e,n.push($.create(t))}),n};var ks=function(e,t,n,r){return t>r?e(r):t<0&&e(0),n>r?(r-t)/(n-t):n<0?t/(t-n):1},As=function e(t,n){n===!0?t.style.removeProperty(`touch-action`):t.style.touchAction=n===!0?`auto`:n?`pan-`+n+(ea.isTouch?` pinch-zoom`:``):`none`,t===ra&&e(ia,n)},js={auto:1,scroll:1},Ms=function(e){var t=e.event,n=e.target,r=e.axis,i=(t.changedTouches?t.changedTouches[0]:t).target,a=i._gsap||X.core.getCache(i),o=Pa(),s;if(!a._isScrollT||o-a._isScrollT>2e3){for(;i&&i!==ia&&(i.scrollHeight<=i.clientHeight&&i.scrollWidth<=i.clientWidth||!(js[(s=Co(i)).overflowY]||js[s.overflowX]));)i=i.parentNode;a._isScroll=i&&i!==n&&!qa(i)&&(js[(s=Co(i)).overflowY]||js[s.overflowX]),a._isScrollT=o}(a._isScroll||r===`x`)&&(t.stopPropagation(),t._gsapAllow=!0)},Ns=function(e,t,n,r){return ea.create({target:e,capture:!0,debounce:!1,lockAxis:!0,type:t,onWheel:r&&=Ms,onPress:r,onDrag:r,onScroll:r,onEnable:function(){return n&&No(na,ea.eventTypes[0],Is,!1,!0)},onDisable:function(){return Po(na,ea.eventTypes[0],Is,!0)}})},Ps=/(input|label|select|textarea)/i,Fs,Is=function(e){var t=Ps.test(e.target.tagName);(t||Fs)&&(e._gsapAllow=!0,Fs=t)},Ls=function(e){ro(e)||(e={}),e.preventDefault=e.isNormalizer=e.allowClicks=!0,e.type||(e.type=`wheel,touch`),e.debounce=!!e.debounce,e.id=e.id||`normalizer`;var t=e,n=t.normalizeScrollX,r=t.momentum,i=t.allowNestedScroll,a=t.onRelease,o,s,c=Ki(e.target)||ra,l=X.core.globals().ScrollSmoother,u=l&&l.get(),d=Ta&&(e.content&&Ki(e.content)||u&&e.content!==!1&&!u.smooth()&&u.content()),f=Ji(c,Gi),p=Ji(c,Wi),m=1,h=(ea.isTouch&&Z.visualViewport?Z.visualViewport.scale*Z.visualViewport.width:Z.outerWidth)/Z.innerWidth,g=0,_=to(r)?function(){return r(o)}:function(){return r||2.8},v,y,b=Ns(c,e.type,!0,i),x=function(){return y=!1},S=Ua,C=Ua,w=function(){s=Qa(c,Gi),C=ca(+!!Ta,s),n&&(S=ca(0,Qa(c,Wi))),v=is},T=function(){d._gsap.y=Wa(parseFloat(d._gsap.y)+f.offset)+`px`,d.style.transform=`matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, `+parseFloat(d._gsap.y)+`, 0, 1)`,f.offset=f.cacheID=0},E=function(){if(y){requestAnimationFrame(x);var e=Wa(o.deltaY/2),t=C(f.v-e);if(d&&t!==f.v+f.offset){f.offset=t-f.v;var n=Wa((parseFloat(d&&d._gsap.y)||0)-f.offset);d.style.transform=`matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, `+n+`, 0, 1)`,d._gsap.y=n+`px`,f.cacheID=Y.cache,ps()}return!0}f.offset&&T(),y=!0},D,O,k,A,j=function(){w(),D.isActive()&&D.vars.scrollY>s&&(f()>s?D.progress(1)&&f(s):D.resetTo(`scrollY`,s))};return d&&X.set(d,{y:`+=0`}),e.ignoreCheck=function(e){return Ta&&e.type===`touchmove`&&E(e)||m>1.05&&e.type!==`touchstart`||o.isGesturing||e.touches&&e.touches.length>1},e.onPress=function(){y=!1;var e=m;m=Wa((Z.visualViewport&&Z.visualViewport.scale||1)/h),D.pause(),e!==m&&As(c,m>1.01||!n&&`x`),O=p(),k=f(),w(),v=is},e.onRelease=e.onGestureStart=function(e,t){if(f.offset&&T(),!t)A.restart(!0);else{Y.cache++;var r=_(),i,o;n&&(i=p(),o=i+r*.05*-e.velocityX/.227,r*=ks(p,i,o,Qa(c,Wi)),D.vars.scrollX=S(o)),i=f(),o=i+r*.05*-e.velocityY/.227,r*=ks(f,i,o,Qa(c,Gi)),D.vars.scrollY=C(o),D.invalidate().duration(r).play(.01),(Ta&&D.vars.scrollY>=s||i>=s-1)&&X.to({},{onUpdate:j,duration:r})}a&&a(e)},e.onWheel=function(){D._ts&&D.pause(),Pa()-g>1e3&&(v=0,g=Pa())},e.onChange=function(e,t,r,i,a){if(is!==v&&w(),t&&n&&p(S(i[2]===t?O+(e.startX-e.x):p()+t-i[1])),r){f.offset&&T();var o=a[2]===r,s=o?k+e.startY-e.y:f()+r-a[1],c=C(s);o&&s!==c&&(k+=c-s),f(c)}(r||t)&&ps()},e.onEnable=function(){As(c,!n&&`x`),$.addEventListener(`refresh`,j),No(Z,`resize`,j),f.smooth&&=(f.target.style.scrollBehavior=`auto`,p.smooth=!1),b.enable()},e.onDisable=function(){As(c,!0),Po(Z,`resize`,j),$.removeEventListener(`refresh`,j),b.kill()},e.lockAxis=e.lockAxis!==!1,o=new ea(e),o.iOS=Ta,Ta&&!f()&&f(1),Ta&&X.ticker.add(Ua),A=o._dc,D=X.to(o,{ease:`power4`,paused:!0,inherit:!1,scrollX:n?`+=0.1`:`+=0`,scrollY:`+=0.1`,modifiers:{scrollY:Es(f,f(),function(){return D.pause()})},onUpdate:ps,onComplete:A.vars.onComplete}),o};$.sort=function(e){if(to(e))return Q.sort(e);var t=Z.pageYOffset||0;return $.getAll().forEach(function(e){return e._sortY=e.trigger?t+e.trigger.getBoundingClientRect().top:e.start+Z.innerHeight}),Q.sort(e||function(e,t){return(e.vars.refreshPriority||0)*-1e6+(e.vars.containerAnimation?1e6:e._sortY)-((t.vars.containerAnimation?1e6:t._sortY)+(t.vars.refreshPriority||0)*-1e6)})},$.observe=function(e){return new ea(e)},$.normalizeScroll=function(e){if(e===void 0)return xa;if(e===!0&&xa)return xa.enable();if(e===!1)xa&&xa.kill(),xa=e;else{var t=e instanceof ea?e:Ls(e);return xa&&xa.target===t.target&&xa.kill(),qa(t.target)&&(xa=t),t}},$.core={_getVelocityProp:Yi,_inputObserver:Ns,_scrollers:Y,_proxies:Mi,bridge:{ss:function(){Ia||Zo(`scrollStart`),Ia=Pa()},ref:function(){return da}}},Ka()&&X.registerPlugin($);var Rs,zs,Bs,Vs,Hs,Us,Ws,Gs,Ks=`transform`,qs=Ks+`Origin`,Js,Ys=function(e){var t=e.ownerDocument||e;for(!(Ks in e.style)&&(`msTransform`in e.style)&&(Ks=`msTransform`,qs=Ks+`Origin`);t.parentNode&&(t=t.parentNode););if(zs=window,Ws=new cc,t){Rs=t,Bs=t.documentElement,Vs=t.body,Gs=Rs.createElementNS(`http://www.w3.org/2000/svg`,`g`),Gs.style.transform=`none`;var n=t.createElement(`div`),r=t.createElement(`div`),i=t&&(t.body||t.firstElementChild);i&&i.appendChild&&(i.appendChild(n),n.appendChild(r),n.style.position=`static`,n.style.transform=`translate3d(0,0,1px)`,Js=r.offsetParent!==n,i.removeChild(n))}return t},Xs=function(e){for(var t,n;e&&e!==Vs;)n=e._gsap,n&&n.uncache&&n.get(e,`x`),n&&!n.scaleX&&!n.scaleY&&n.renderTransform&&(n.scaleX=n.scaleY=1e-4,n.renderTransform(1,n),t?t.push(n):t=[n]),e=e.parentNode;return t},Zs=[],Qs=[],$s=function(){return zs.pageYOffset||Rs.scrollTop||Bs.scrollTop||Vs.scrollTop||0},ec=function(){return zs.pageXOffset||Rs.scrollLeft||Bs.scrollLeft||Vs.scrollLeft||0},tc=function(e){return e.ownerSVGElement||((e.tagName+``).toLowerCase()===`svg`?e:null)},nc=function e(t){if(zs.getComputedStyle(t).position===`fixed`)return!0;if(t=t.parentNode,t&&t.nodeType===1)return e(t)},rc=function e(t,n){if(t.parentNode&&(Rs||Ys(t))){var r=tc(t),i=r?r.getAttribute(`xmlns`)||`http://www.w3.org/2000/svg`:`http://www.w3.org/1999/xhtml`,a=r?n?`rect`:`g`:`div`,o=n===2?100:0,s=n===3?100:0,c={position:`absolute`,display:`block`,pointerEvents:`none`,margin:`0`,padding:`0`},l=Rs.createElementNS?Rs.createElementNS(i.replace(/^https/,`http`),a):Rs.createElement(a);return n&&(r?(Us||=e(t),l.setAttribute(`width`,.01),l.setAttribute(`height`,.01),l.setAttribute(`transform`,`translate(`+o+`,`+s+`)`),l.setAttribute(`fill`,`transparent`),Us.appendChild(l)):(Hs||(Hs=e(t),Object.assign(Hs.style,c)),Object.assign(l.style,c,{width:`0.1px`,height:`0.1px`,top:s+`px`,left:o+`px`}),Hs.appendChild(l))),l}throw`Need document and parent.`},ic=function(e){for(var t=new cc,n=0;n<e.numberOfItems;n++)t.multiply(e.getItem(n).matrix);return t},ac=function(e){var t=e.getCTM(),n;return t||(n=e.style[Ks],e.style[Ks]=`none`,e.appendChild(Gs),t=Gs.getCTM(),e.removeChild(Gs),n?e.style[Ks]=n:e.style.removeProperty(Ks.replace(/([A-Z])/g,`-$1`).toLowerCase())),t||Ws.clone()},oc=function(e,t){var n=tc(e),r=e===n,i=n?Zs:Qs,a=e.parentNode,o=a&&!n&&a.shadowRoot&&a.shadowRoot.appendChild?a.shadowRoot:a,s,c,l,u,d,f;if(e===zs)return e;if(i.length||i.push(rc(e,1),rc(e,2),rc(e,3)),s=n?Us:Hs,n)r?(l=ac(e),u=-l.e/l.a,d=-l.f/l.d,c=Ws):e.getBBox?(l=e.getBBox(),c=e.transform?e.transform.baseVal:{},c=c.numberOfItems?c.numberOfItems>1?ic(c):c.getItem(0).matrix:Ws,u=c.a*l.x+c.c*l.y,d=c.b*l.x+c.d*l.y):(c=new cc,u=d=0),t&&e.tagName.toLowerCase()===`g`&&(u=d=0),(r||!e.getBoundingClientRect().width?n:a).appendChild(s),s.setAttribute(`transform`,`matrix(`+c.a+`,`+c.b+`,`+c.c+`,`+c.d+`,`+(c.e+u)+`,`+(c.f+d)+`)`);else{if(u=d=0,Js)for(c=e.offsetParent,l=e;(l&&=l.parentNode)&&l!==c&&l.parentNode;)(zs.getComputedStyle(l)[Ks]+``).length>4&&(u=l.offsetLeft,d=l.offsetTop,l=0);if(f=zs.getComputedStyle(e),f.position!==`absolute`&&f.position!==`fixed`)for(c=e.offsetParent;a&&a!==c;)u+=a.scrollLeft||0,d+=a.scrollTop||0,a=a.parentNode;l=s.style,l.top=e.offsetTop-d+`px`,l.left=e.offsetLeft-u+`px`,l[Ks]=f[Ks],l[qs]=f[qs],l.position=f.position===`fixed`?`fixed`:`absolute`,o.appendChild(s)}return s},sc=function(e,t,n,r,i,a,o){return e.a=t,e.b=n,e.c=r,e.d=i,e.e=a,e.f=o,e},cc=function(){function e(e,t,n,r,i,a){e===void 0&&(e=1),t===void 0&&(t=0),n===void 0&&(n=0),r===void 0&&(r=1),i===void 0&&(i=0),a===void 0&&(a=0),sc(this,e,t,n,r,i,a)}var t=e.prototype;return t.inverse=function(){var e=this.a,t=this.b,n=this.c,r=this.d,i=this.e,a=this.f,o=e*r-t*n||1e-10;return sc(this,r/o,-t/o,-n/o,e/o,(n*a-r*i)/o,-(e*a-t*i)/o)},t.multiply=function(e){var t=this.a,n=this.b,r=this.c,i=this.d,a=this.e,o=this.f,s=e.a,c=e.c,l=e.b,u=e.d,d=e.e,f=e.f;return sc(this,s*t+l*r,s*n+l*i,c*t+u*r,c*n+u*i,a+d*t+f*r,o+d*n+f*i)},t.clone=function(){return new e(this.a,this.b,this.c,this.d,this.e,this.f)},t.equals=function(e){var t=this.a,n=this.b,r=this.c,i=this.d,a=this.e,o=this.f;return t===e.a&&n===e.b&&r===e.c&&i===e.d&&a===e.e&&o===e.f},t.apply=function(e,t){t===void 0&&(t={});var n=e.x,r=e.y,i=this.a,a=this.b,o=this.c,s=this.d,c=this.e,l=this.f;return t.x=n*i+r*o+c||0,t.y=n*a+r*s+l||0,t},e}();function lc(e,t,n,r){if(!e||!e.parentNode||(Rs||Ys(e)).documentElement===e)return new cc;var i=Xs(e),a=tc(e)?Zs:Qs,o=oc(e,n),s=a[0].getBoundingClientRect(),c=a[1].getBoundingClientRect(),l=a[2].getBoundingClientRect(),u=o.parentNode,d=!r&&nc(e),f=new cc((c.left-s.left)/100,(c.top-s.top)/100,(l.left-s.left)/100,(l.top-s.top)/100,s.left+(d?0:ec()),s.top+(d?0:$s()));if(u.removeChild(o),i)for(s=i.length;s--;)c=i[s],c.scaleX=c.scaleY=0,c.renderTransform(1,c);return t?f.inverse():f}var uc=1,dc,fc,pc,mc,hc,gc,_c,vc=function(e,t){return e.actions.forEach(function(e){return e.vars[t]&&e.vars[t](e)})},yc={},bc=180/Math.PI,xc=Math.PI/180,Sc={},Cc={},wc={},Tc=function(e){return typeof e==`string`?e.split(` `).join(``).split(`,`):e},Ec=Tc(`onStart,onUpdate,onComplete,onReverseComplete,onInterrupt`),Dc=Tc(`transform,transformOrigin,width,height,position,top,left,opacity,zIndex,maxWidth,maxHeight,minWidth,minHeight`),Oc=function(e){return dc(e)[0]||console.warn(`Element not found:`,e)},kc=function(e){return Math.round(e*1e4)/1e4||0},Ac=function(e,t,n){return e.forEach(function(e){return e.classList[n](t)})},jc={zIndex:1,kill:1,simple:1,spin:1,clearProps:1,targets:1,toggleClass:1,onComplete:1,onUpdate:1,onInterrupt:1,onStart:1,delay:1,repeat:1,repeatDelay:1,yoyo:1,scale:1,fade:1,absolute:1,props:1,onEnter:1,onLeave:1,custom:1,paused:1,nested:1,prune:1,absoluteOnLeave:1},Mc={zIndex:1,simple:1,clearProps:1,scale:1,absolute:1,fitChild:1,getVars:1,props:1},Nc=function(e){return e.replace(/([A-Z])/g,`-$1`).toLowerCase()},Pc=function(e,t){var n={},r;for(r in e)t[r]||(n[r]=e[r]);return n},Fc={},Ic=function(e){var t=Fc[e]=Tc(e);return wc[e]=t.concat(Dc),t},Lc=function(e){var t=e._gsap||fc.core.getCache(e);return t.gmCache===fc.ticker.frame?t.gMatrix:(t.gmCache=fc.ticker.frame,t.gMatrix=lc(e,!0,!1,!0))},Rc=function e(t,n,r){r===void 0&&(r=0);for(var i=t.parentNode,a=1e3*10**r*(n?-1:1),o=n?-a*900:0;t;)o+=a,t=t.previousSibling;return i?o+e(i,n,r+1):o},zc=function(e,t,n){return e.forEach(function(e){return e.d=Rc(n?e.element:e.t,t)}),e.sort(function(e,t){return e.d-t.d}),e},Bc=function(e,t){for(var n=e.element.style,r=e.css=e.css||[],i=t.length,a,o;i--;)a=t[i],o=n[a]||n.getPropertyValue(a),r.push(o?a:Cc[a]||(Cc[a]=Nc(a)),o);return n},Vc=function(e){var t=e.css,n=e.element.style,r=0;for(e.cache.uncache=1;r<t.length;r+=2)t[r+1]?n[t[r]]=t[r+1]:n.removeProperty(t[r]);!t[t.indexOf(`transform`)+1]&&n.translate&&(n.removeProperty(`translate`),n.removeProperty(`scale`),n.removeProperty(`rotate`))},Hc=function(e,t){e.forEach(function(e){return e.a.cache.uncache=1}),t||e.finalStates.forEach(Vc)},Uc=`paddingTop,paddingRight,paddingBottom,paddingLeft,gridArea,transition`.split(`,`),Wc=function(e,t,n){var r=e.element,i=e.width,a=e.height,o=e.uncache,s=e.getProp,c=r.style,l=4,u,d,f;if(typeof t!=`object`&&(t=e),pc&&n!==1)return pc._abs.push({t:r,b:e,a:e,sd:0}),pc._final.push(function(){return(e.cache.uncache=1)&&Vc(e)}),r;for(d=s(`display`)===`none`,(!e.isVisible||d)&&(d&&(Bc(e,[`display`]).display=t.display),e.matrix=t.matrix,e.width=i=e.width||t.width,e.height=a=e.height||t.height),Bc(e,Uc),f=window.getComputedStyle(r);l--;)c[Uc[l]]=f[Uc[l]];if(c.gridArea=`1 / 1 / 1 / 1`,c.transition=`none`,c.position=`absolute`,c.width=i+`px`,c.height=a+`px`,c.top||=`0px`,c.left||=`0px`,o)u=new pl(r);else if(u=Pc(e,Sc),u.position=`absolute`,e.simple){var p=r.getBoundingClientRect();u.matrix=new cc(1,0,0,1,p.left+ec(),p.top+$s())}else u.matrix=lc(r,!1,!1,!0);return u=el(u,e,!0),e.x=gc(u.x,.01),e.y=gc(u.y,.01),r},Gc=function(e,t){return t!==!0&&(t=dc(t),e=e.filter(function(e){if(t.indexOf((e.sd<0?e.b:e.a).element)!==-1)return!0;e.t._gsap.renderTransform(1),e.b.isVisible&&(e.t.style.width=e.b.width+`px`,e.t.style.height=e.b.height+`px`)})),e},Kc=function(e){return zc(e,!0).forEach(function(e){return(e.a.isVisible||e.b.isVisible)&&Wc(e.sd<0?e.b:e.a,e.b,1)})},qc=function(e,t){return t&&e.idLookup[Jc(t).id]||e.elementStates[0]},Jc=function(e,t,n,r){return e instanceof pl?e:e instanceof fl?qc(e,r):new pl(typeof e==`string`?Oc(e)||console.warn(e+` not found`):e,t,n)},Yc=function(e,t){for(var n=fc.getProperty(e.element,null,`native`),r=e.props={},i=t.length;i--;)r[t[i]]=(n(t[i])+``).trim();return r.zIndex&&=parseFloat(r.zIndex)||0,e},Xc=function(e,t){var n=e.style||e,r;for(r in t)n[r]=t[r]},Zc=function(e){var t=e.getAttribute(`data-flip-id`);return t||e.setAttribute(`data-flip-id`,t=`auto-`+uc++),t},Qc=function(e){return e.map(function(e){return e.element})},$c=function(e,t,n){return e&&t.length&&n.add(e(Qc(t),n,new fl(t,0,!0)),0)},el=function(e,t,n,r,i,a){var o=e.element,s=e.cache,c=e.parent,l=e.x,u=e.y,d=t.width,f=t.height,p=t.scaleX,m=t.scaleY,h=t.rotation,g=t.bounds,_=a&&_c&&_c(o,`transform,width,height`),v=e,y=t.matrix,b=y.e,x=y.f,S=e.bounds.width!==g.width||e.bounds.height!==g.height||e.scaleX!==p||e.scaleY!==m||e.rotation!==h,C=!S&&e.simple&&t.simple&&!i,w,T,E,D,O,k,A;return C||!c?(p=m=1,h=w=0):(O=Lc(c),k=O.clone().multiply(t.ctm?t.matrix.clone().multiply(t.ctm):t.matrix),h=kc(Math.atan2(k.b,k.a)*bc),w=kc(Math.atan2(k.c,k.d)*bc+h)%360,p=Math.sqrt(k.a**2+k.b**2),m=Math.sqrt(k.c**2+k.d**2)*Math.cos(w*xc),i&&(i=dc(i)[0],D=fc.getProperty(i),A=i.getBBox&&typeof i.getBBox==`function`&&i.getBBox(),v={scaleX:D(`scaleX`),scaleY:D(`scaleY`),width:A?A.width:Math.ceil(parseFloat(D(`width`,`px`))),height:A?A.height:parseFloat(D(`height`,`px`))}),s.rotation=h+`deg`,s.skewX=w+`deg`),n?(p*=d===v.width||!v.width?1:d/v.width,m*=f===v.height||!v.height?1:f/v.height,s.scaleX=p,s.scaleY=m):(d=gc(d*p/v.scaleX,0),f=gc(f*m/v.scaleY,0),o.style.width=d+`px`,o.style.height=f+`px`),r&&Xc(o,t.props),C||!c?(l+=b-e.matrix.e,u+=x-e.matrix.f):S||c!==t.parent?(s.x=l+`px`,s.y=u+`px`,s.renderTransform(1,s),k=lc(i||o,!1,!1,!0),T=O.apply({x:k.e,y:k.f}),E=O.apply({x:b,y:x}),l+=E.x-T.x,u+=E.y-T.y):(O.e=O.f=0,E=O.apply({x:b-e.matrix.e,y:x-e.matrix.f}),l+=E.x,u+=E.y),l=gc(l,.02),u=gc(u,.02),a&&!(a instanceof pl)?_&&_.revert():(s.x=l+`px`,s.y=u+`px`,s.renderTransform(1,s)),a&&(a.x=l,a.y=u,a.rotation=h,a.skewX=w,n?(a.scaleX=p,a.scaleY=m):(a.width=d,a.height=f)),a||s},tl=function(e,t){return e instanceof fl?e:new fl(e,t)},nl=function(e,t,n){var r=e.idLookup[n],i=e.alt[n];return i.isVisible&&(!(t.getElementState(i.element)||i).isVisible||!r.isVisible)?i:r},rl=[],il=`width,height,overflowX,overflowY`.split(`,`),al,ol=function(e){if(e!==al){var t=hc.style,n=hc.clientWidth===window.outerWidth,r=hc.clientHeight===window.outerHeight,i=4;if(e&&(n||r)){for(;i--;)rl[i]=t[il[i]];n&&(t.width=hc.clientWidth+`px`,t.overflowY=`hidden`),r&&(t.height=hc.clientHeight+`px`,t.overflowX=`hidden`),al=e}else if(al){for(;i--;)rl[i]?t[il[i]]=rl[i]:t.removeProperty(Nc(il[i]));al=e}}},sl=function(e,t){for(var n=0;n<e.length;n+=3)fc.set(e[n],{clearProps:!0}),e[n].setAttribute(`style`,e[n+t]),e[n]._gsap.gmCache=-1},cl=function(e,t,n,r){e instanceof fl&&t instanceof fl||console.warn(`Not a valid state object.`),n||={};var i=n,a=i.clearProps,o=i.onEnter,s=i.onLeave,c=i.absolute,l=i.absoluteOnLeave,u=i.custom,d=i.delay,f=i.paused,p=i.repeat,m=i.repeatDelay,h=i.yoyo,g=i.toggleClass,_=i.nested,v=i.zIndex,y=i.scale,b=i.fade,x=i.stagger,S=i.spin,C=i.prune,w=(`props`in n?n:e).props,T=Pc(n,jc),E=fc.timeline({delay:d,paused:f,repeat:p,repeatDelay:m,yoyo:h,data:`isFlip`}),D=T,O=[],k=[],A=[],j=[],M=S===!0?1:S||0,N=typeof S==`function`?S:function(){return M},P=e.interrupted||t.interrupted,F=E[r===1?`from`:`to`],ee,I,L,R,z,B,te,V,ne,re,ie,H,U,ae;for(I in t.idLookup)ie=t.alt[I]?nl(t,e,I):t.idLookup[I],z=ie.element,re=e.idLookup[I],e.alt[I]&&z===re.element&&(e.alt[I].isVisible||!ie.isVisible)&&(re=e.alt[I]),re?(B={t:z,b:re,a:ie,sd:re.element===z?0:ie.isVisible?1:-1},A.push(B),B.sd&&(B.sd<0&&(B.b=ie,B.a=re),P&&Bc(B.b,w?wc[w]:Dc),b&&A.push(B.swap={t:re.element,b:B.b,a:B.a,sd:-B.sd,swap:B})),z._flip=re.element._flip=pc?pc.timeline:E):ie.isVisible&&(A.push({t:z,b:Pc(ie,{isVisible:1}),a:ie,sd:0,entering:1}),z._flip=pc?pc.timeline:E);if(w&&(Fc[w]||Ic(w)).forEach(function(e){return T[e]=function(t){return A[t].a.props[e]}}),A.finalStates=ne=[],H=function(){zc(A),ol(!0);var t=[];for(R=0;R<A.length;R++)B=A[R],U=B.a,ae=B.b,C&&!U.isDifferent(ae)&&!B.entering?A.splice(R--,1):(z=B.t,_&&!(B.sd<0)&&R&&(U=B.a=U.clone({matrix:lc(z,!1,!1,!0)})),ae.isVisible&&U.isVisible?(B.sd<0?(_&&sl(t,1),te=new pl(z,w,e.simple),el(te,U,y,0,0,te),te.matrix=lc(z,!1,!1,!0),te.bounds=z.getBoundingClientRect(),te.css=B.b.css,B.a=U=te,b&&(z.style.opacity=P?ae.opacity:U.opacity),x&&j.push(z),_&&(sl(t,2),t.push(z,z.getAttribute(`style`)))):B.sd>0&&b&&(z.style.opacity=P?U.opacity-ae.opacity:`0`),el(U,ae,y,w),_&&B.sd<0&&t.push(z.getAttribute(`style`))):ae.isVisible!==U.isVisible&&(ae.isVisible?U.isVisible||(ae.css=U.css,k.push(ae),A.splice(R--,1),c&&_&&el(U,ae,y,w)):(U.isVisible&&O.push(U),A.splice(R--,1))),y||(z.style.maxWidth=Math.max(U.width,ae.width)+`px`,z.style.maxHeight=Math.max(U.height,ae.height)+`px`,z.style.minWidth=Math.min(U.width,ae.width)+`px`,z.style.minHeight=Math.min(U.height,ae.height)+`px`),_&&g&&z.classList.add(g)),ne.push(U);var r;if(g&&(r=ne.map(function(e){return e.element}),_&&r.forEach(function(e){return e.classList.remove(g)})),ol(!1),y?(T.scaleX=function(e){return A[e].a.scaleX},T.scaleY=function(e){return A[e].a.scaleY}):(T.width=function(e){return A[e].a.width+`px`},T.height=function(e){return A[e].a.height+`px`},T.autoRound=n.autoRound||!1),T.x=function(e){return A[e].a.x+`px`},T.y=function(e){return A[e].a.y+`px`},T.rotation=function(e){return A[e].a.rotation+(S?N(e,V[e],V)*360:0)},T.skewX=function(e){return A[e].a.skewX},V=A.map(function(e){return e.t}),(v||v===0)&&(T.modifiers={zIndex:function(){return v}},T.zIndex=v,T.immediateRender=n.immediateRender!==!1),b&&(T.opacity=function(e){return A[e].sd<0?0:A[e].sd>0?A[e].a.opacity:`+=0`}),j.length){x=fc.utils.distribute(x);var i=V.slice(j.length);T.stagger=function(e,t){return x(~j.indexOf(t)?V.indexOf(A[e].swap.t):e,t,i)}}if(Ec.forEach(function(e){return n[e]&&E.eventCallback(e,n[e],n[e+`Params`])}),u&&V.length)for(I in D=Pc(T,jc),`scale`in u&&(u.scaleX=u.scaleY=u.scale,delete u.scale),u)ee=Pc(u[I],Mc),ee[I]=T[I],!(`duration`in ee)&&`duration`in T&&(ee.duration=T.duration),ee.stagger=T.stagger,F.call(E,V,ee,0),delete D[I];(V.length||k.length||O.length)&&(g&&E.add(function(){return Ac(r,g,E._zTime<0?`remove`:`add`)},0)&&!f&&Ac(r,g,`add`),V.length&&F.call(E,V,D,0)),$c(o,O,E),$c(s,k,E);var l=pc&&pc.timeline;l&&(l.add(E,0),pc._final.push(function(){return Hc(A,!a)})),L=E.duration(),E.call(function(){var e=E.time()>=L;e&&!l&&Hc(A,!a),g&&Ac(r,g,e?`remove`:`add`)})},l&&(c=A.filter(function(e){return!e.sd&&!e.a.isVisible&&e.b.isVisible}).map(function(e){return e.a.element})),pc){var W;c&&(W=pc._abs).push.apply(W,Gc(A,c)),pc._run.push(H)}else c&&Kc(Gc(A,c)),H();var oe=pc?pc.timeline:E;return oe.revert=function(){return ul(oe,1,1)},oe},ll=function e(t){t.vars.onInterrupt&&t.vars.onInterrupt.apply(t,t.vars.onInterruptParams||[]),t.getChildren(!0,!1,!0).forEach(e)},ul=function(e,t,n){if(e&&e.progress()<1&&(!e.paused()||n))return t&&(ll(e),t<2&&e.progress(1),e.kill()),!0},dl=function(e){for(var t=e.idLookup={},n=e.alt={},r=e.elementStates,i=r.length,a;i--;)a=r[i],t[a.id]?n[a.id]=a:t[a.id]=a},fl=function(){function e(e,t,n){if(this.props=t&&t.props,this.simple=!!(t&&t.simple),n)this.targets=Qc(e),this.elementStates=e,dl(this);else{this.targets=dc(e);var r=t&&(t.kill===!1||t.batch&&!t.kill);pc&&!r&&pc._kill.push(this),this.update(r||!!pc)}}var t=e.prototype;return t.update=function(e){var t=this;return this.elementStates=this.targets.map(function(e){return new pl(e,t.props,t.simple)}),dl(this),this.interrupt(e),this.recordInlineStyles(),this},t.clear=function(){return this.targets.length=this.elementStates.length=0,dl(this),this},t.fit=function(e,t,n){for(var r=zc(this.elementStates.slice(0),!1,!0),i=(e||this).idLookup,a=0,o,s;a<r.length;a++)o=r[a],n&&(o.matrix=lc(o.element,!1,!1,!0)),s=i[o.id],s&&el(o,s,t,!0,0,o),o.matrix=lc(o.element,!1,!1,!0);return this},t.getProperty=function(e,t){var n=this.getElementState(e)||Sc;return(t in n?n:n.props||Sc)[t]},t.add=function(e){for(var t=e.targets.length,n=this.idLookup,r=this.alt,i,a,o;t--;)a=e.elementStates[t],o=n[a.id],o&&(a.element===o.element||r[a.id]&&r[a.id].element===a.element)?(i=this.elementStates.indexOf(a.element===o.element?o:r[a.id]),this.targets.splice(i,1,e.targets[t]),this.elementStates.splice(i,1,a)):(this.targets.push(e.targets[t]),this.elementStates.push(a));return e.interrupted&&(this.interrupted=!0),e.simple||(this.simple=!1),dl(this),this},t.compare=function(e){var t=e.idLookup,n=this.idLookup,r=[],i=[],a=[],o=[],s=[],c=e.alt,l=this.alt,u=function(e,t,n){return(e.isVisible===t.isVisible?e.isVisible?i:r:e.isVisible?a:o).push(n)&&s.push(n)},d=function(e,t,n){return s.indexOf(n)<0&&u(e,t,n)},f,p,m,h,g,_,v,y;for(m in t)g=c[m],_=l[m],f=g?nl(e,this,m):t[m],h=f.element,p=n[m],_?(y=p.isVisible||!_.isVisible&&h===p.element?p:_,v=g&&!f.isVisible&&!g.isVisible&&y.element===g.element?g:f,v.isVisible&&y.isVisible&&v.element!==y.element?((v.isDifferent(y)?i:r).push(v.element,y.element),s.push(v.element,y.element)):u(v,y,v.element),g&&v.element===g.element&&(g=t[m]),d(v.element!==p.element&&g?g:v,p,p.element),d(g&&g.element===_.element?g:v,_,_.element),g&&d(g,_.element===g.element?_:p,g.element)):(p?p.isDifferent(f)?u(f,p,h):r.push(h):a.push(h),g&&d(g,p,g.element));for(m in n)t[m]||(o.push(n[m].element),l[m]&&o.push(l[m].element));return{changed:i,unchanged:r,enter:a,leave:o}},t.recordInlineStyles=function(){for(var e=wc[this.props]||Dc,t=this.elementStates.length;t--;)Bc(this.elementStates[t],e)},t.interrupt=function(e){var t=this,n=[];this.targets.forEach(function(r){var i=r._flip,a=ul(i,+!e);e&&a&&n.indexOf(i)<0&&i.add(function(){return t.updateVisibility()}),a&&n.push(i)}),!e&&n.length&&this.updateVisibility(),this.interrupted||=!!n.length},t.updateVisibility=function(){this.elementStates.forEach(function(e){var t=e.element.getBoundingClientRect();e.isVisible=!!(t.width||t.height||t.top||t.left),e.uncache=1})},t.getElementState=function(e){return this.elementStates[this.targets.indexOf(Oc(e))]},t.makeAbsolute=function(){return zc(this.elementStates.slice(0),!0,!0).map(Wc)},e}(),pl=function(){function e(t,n,r){t instanceof e?Object.assign(this,t,n||{}):(this.element=t,this.update(n,r))}var t=e.prototype;return t.isDifferent=function(e){var t=this.bounds,n=e.bounds;return t.top!==n.top||t.left!==n.left||t.width!==n.width||t.height!==n.height||!this.matrix.equals(e.matrix)||this.opacity!==e.opacity||this.props&&e.props&&JSON.stringify(this.props)!==JSON.stringify(e.props)},t.clone=function(t){return new e(this,t)},t.update=function(e,t){var n=this,r=n.element,i=fc.getProperty(r),a=fc.core.getCache(r),o=r.getBoundingClientRect(),s=r.getBBox&&typeof r.getBBox==`function`&&r.nodeName.toLowerCase()!==`svg`&&r.getBBox(),c=t?new cc(1,0,0,1,o.left+ec(),o.top+$s()):lc(r,!1,!1,!0);a.uncache=1,n.getProp=i,n.element=r,n.id=Zc(r),n.matrix=c,n.cache=a,n.bounds=o,n.isVisible=!!(o.width||o.height||o.left||o.top),n.display=i(`display`),n.position=i(`position`),n.parent=r.parentNode,n.x=i(`x`,`px`),n.y=i(`y`,`px`),n.scaleX=a.scaleX,n.scaleY=a.scaleY,n.rotation=i(`rotation`),n.skewX=i(`skewX`),n.opacity=i(`opacity`),n.width=s?s.width:gc(i(`width`,`px`),.04),n.height=s?s.height:gc(i(`height`,`px`),.04),e&&Yc(n,Fc[e]||Ic(e)),n.ctm=r.getCTM&&r.nodeName.toLowerCase()===`svg`&&ac(r).inverse(),n.simple=t||kc(c.a)===1&&!kc(c.b)&&!kc(c.c)&&kc(c.d)===1,n.uncache=0},e}(),ml=function(){function e(e,t){this.vars=e,this.batch=t,this.states=[],this.timeline=t.timeline}var t=e.prototype;return t.getStateById=function(e){for(var t=this.states.length;t--;)if(this.states[t].idLookup[e])return this.states[t]},t.kill=function(){this.batch.remove(this)},e}(),hl=function(){function e(e){this.id=e,this.actions=[],this._kill=[],this._final=[],this._abs=[],this._run=[],this.data={},this.state=new fl,this.timeline=fc.timeline()}var t=e.prototype;return t.add=function(e){var t=this.actions.filter(function(t){return t.vars===e});return t.length?t[0]:(t=new ml(typeof e==`function`?{animate:e}:e,this),this.actions.push(t),t)},t.remove=function(e){var t=this.actions.indexOf(e);return t>=0&&this.actions.splice(t,1),this},t.getState=function(e){var t=this,n=pc,r=mc;return pc=this,this.state.clear(),this._kill.length=0,this.actions.forEach(function(n){n.vars.getState&&(n.states.length=0,mc=n,n.state=n.vars.getState(n)),e&&n.states.forEach(function(e){return t.state.add(e)})}),mc=r,pc=n,this.killConflicts(),this},t.animate=function(){var e=this,t=pc,n=this.timeline,r=this.actions.length,i,a;for(pc=this,n.clear(),this._abs.length=this._final.length=this._run.length=0,this.actions.forEach(function(e){e.vars.animate&&e.vars.animate(e);var t=e.vars.onEnter,n=e.vars.onLeave,r=e.targets,i,a;r&&r.length&&(t||n)&&(i=new fl,e.states.forEach(function(e){return i.add(e)}),a=i.compare(gl.getState(r)),a.enter.length&&t&&t(a.enter),a.leave.length&&n&&n(a.leave))}),Kc(this._abs),this._run.forEach(function(e){return e()}),a=n.duration(),i=this._final.slice(0),n.add(function(){a<=n.time()&&(i.forEach(function(e){return e()}),vc(e,`onComplete`))}),pc=t;r--;)this.actions[r].vars.once&&this.actions[r].kill();return vc(this,`onStart`),n.restart(),this},t.loadState=function(e){e||=function(){return 0};var t=[];return this.actions.forEach(function(n){if(n.vars.loadState){var r,i=function i(a){a&&(n.targets=a),r=t.indexOf(i),~r&&(t.splice(r,1),t.length||e())};t.push(i),n.vars.loadState(i)}}),t.length||e(),this},t.setState=function(){return this.actions.forEach(function(e){return e.targets=e.vars.setState&&e.vars.setState(e)}),this},t.killConflicts=function(e){return this.state.interrupt(e),this._kill.forEach(function(t){return t.interrupt(e)}),this},t.run=function(e,t){var n=this;return this!==pc&&(e||this.getState(t),this.loadState(function(){n._killed||(n.setState(),n.animate())})),this},t.clear=function(e){this.state.clear(),e||(this.actions.length=0)},t.getStateById=function(e){for(var t=this.actions.length,n;t--;)if(n=this.actions[t].getStateById(e),n)return n;return this.state.idLookup[e]&&this.state},t.kill=function(){this._killed=1,this.clear(),delete yc[this.id]},e}(),gl=function(){function e(){}return e.getState=function(t,n){var r=tl(t,n);return mc&&mc.states.push(r),n&&n.batch&&e.batch(n.batch).state.add(r),r},e.from=function(e,t){return t||={},`clearProps`in t||(t.clearProps=!0),cl(e,tl(t.targets||e.targets,{props:t.props||e.props,simple:t.simple,kill:!!t.kill}),t,-1)},e.to=function(e,t){return cl(e,tl(t.targets||e.targets,{props:t.props||e.props,simple:t.simple,kill:!!t.kill}),t,1)},e.fromTo=function(e,t,n){return cl(e,t,n)},e.fit=function(e,t,n){var r=n?Pc(n,Mc):{},i=n||r,a=i.absolute,o=i.scale,s=i.getVars,c=i.props,l=i.runBackwards,u=i.onComplete,d=i.simple,f=n&&n.fitChild&&Oc(n.fitChild),p=Jc(t,c,d,e),m=Jc(e,0,d,p),h=c?wc[c]:Dc,g=fc.context();return c&&Xc(r,p.props),Bc(m,h),l&&(`immediateRender`in r||(r.immediateRender=!0),r.onComplete=function(){Vc(m),u&&u.apply(this,arguments)}),a&&Wc(m,p),r=el(m,p,o||f,!r.duration&&c,f,r.duration||s?r:0),typeof n==`object`&&`zIndex`in n&&(r.zIndex=n.zIndex),g&&!s&&g.add(function(){return function(){return Vc(m)}}),s?r:r.duration?fc.to(m.element,r):null},e.makeAbsolute=function(e,t){return(e instanceof fl?e:new fl(e,t)).makeAbsolute()},e.batch=function(e){return e||=`default`,yc[e]||(yc[e]=new hl(e))},e.killFlipsOf=function(e,t){(e instanceof fl?e.targets:dc(e)).forEach(function(e){return e&&ul(e._flip,t===!1?2:1)})},e.isFlipping=function(t){var n=e.getByTarget(t);return!!n&&n.isActive()},e.getByTarget=function(e){return(Oc(e)||Sc)._flip},e.getElementState=function(e,t){return new pl(Oc(e),t)},e.convertCoordinates=function(e,t,n){var r=lc(t,!0,!0).multiply(lc(e));return n?r.apply(n):r},e.register=function(e){if(hc=typeof document<`u`&&document.body,hc){fc=e,Ys(hc),dc=fc.utils.toArray,_c=fc.core.getStyleSaver;var t=fc.utils.snap(.1);gc=function(e,n){return t(parseFloat(e)+n)}}},e}();gl.version=`3.15.0`,typeof window<`u`&&window.gsap&&window.gsap.registerPlugin(gl);var _l=`{
  "model": "Stelvio",
  "version": "Veloce",
  "year": 2021,
  "market": "Grecia",
  "currency": "USD",
  "basePrice": 53000,
  "estimated": true,
  "sources": [
    {
      "id": "tarifa",
      "title": "Alfa Romeo Grecia · Tarifario del Stelvio MY21, página 10, columna 630.DA8.2",
      "url": "https://www.alfaromeo.gr/content/dam/alfa/gr/price-catalogue/2020/dogana%2029915_2020.12.29b.pdf#page=10",
      "market": "Grecia",
      "consulted": "2026-12-15"
    },
    {
      "id": "veloce",
      "title": "Alfa Romeo Grecia · Stelvio Veloce Q4 de 280 CV, año 2021",
      "url": "https://www.media.stellantis.com/gr-el/alfa-romeo/press/h-alfa-romeo-stelvio-prices-2021",
      "market": "Grecia",
      "consulted": "2026-12-15"
    }
  ],
  "stages": [
    {
      "id": "version",
      "title": "Modelo y versión",
      "kind": "model",
      "mode": "single",
      "options": [
        {
          "id": "veloce-q4",
          "label": "Stelvio Veloce Q4",
          "description": "Primera generación, versión naftera 2.0 de 2021. Código de pedido griego 630.DA8.2.",
          "price": 0,
          "standard": true,
          "sources": [
            "tarifa",
            "veloce"
          ],
          "facts": [
            "Motor de 1.995 cm³, 280 CV y 400 Nm",
            "Caja automática de ocho marchas con levas y tracción integral Q4",
            "0 a 100 km/h en 5,7 segundos",
            "Selector Alfa D.N.A., control de descenso y Start & Stop",
            "Kit exterior Veloce al tono y parrilla y emblemas Dark Miron",
            "Salidas de escape oscuras mate"
          ]
        }
      ]
    },
    {
      "id": "pintura",
      "title": "Pintura exterior",
      "kind": "colors",
      "mode": "single",
      "options": [
        {
          "id": "rojo-alfa",
          "label": "Rojo Alfa",
          "description": "Pintura sólida 414. Código 5CA.",
          "price": 0,
          "standard": true,
          "sources": [
            "tarifa"
          ],
          "swatch": "#A91017"
        },
        {
          "id": "blanco-alfa",
          "label": "Blanco Alfa",
          "description": "Pintura sólida 217. Código 5B2.",
          "price": 575,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "swatch": "#F3F3EF"
        },
        {
          "id": "gris-stromboli",
          "label": "Gris Stromboli",
          "description": "Pintura metalizada 318. Código 5CC.",
          "price": 1035,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "swatch": "#737477"
        },
        {
          "id": "azul-montecarlo",
          "label": "Azul Montecarlo",
          "description": "Pintura metalizada 092. Código 5CD.",
          "price": 1035,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "swatch": "#16365C"
        },
        {
          "id": "gris-vesuvio",
          "label": "Gris Vesuvio",
          "description": "Pintura metalizada 035. Código 5CE.",
          "price": 1035,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "swatch": "#474B4F"
        },
        {
          "id": "azul-misano",
          "label": "Azul Misano",
          "description": "Pintura metalizada 756/A. Código 5DS.",
          "price": 1035,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "swatch": "#1649A3"
        },
        {
          "id": "verde-visconti",
          "label": "Verde Visconti",
          "description": "Pintura metalizada 800/A. Código 5DR.",
          "price": 1035,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "swatch": "#193C36"
        },
        {
          "id": "negro-volcano",
          "label": "Negro Volcano",
          "description": "Pintura metalizada 408. Código 58B.",
          "price": 1035,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "swatch": "#191A1C"
        },
        {
          "id": "moonlight-pearl",
          "label": "Moonlight Pearl",
          "description": "Pintura metalizada 252/B. Código 61Q.",
          "price": 1035,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "swatch": "#D3CEBD"
        },
        {
          "id": "azul-anodizado",
          "label": "Azul anodizado",
          "description": "Pintura metalizada 486. Código 8CZ.",
          "price": 1035,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "swatch": "#425668"
        },
        {
          "id": "gris-silverstone",
          "label": "Gris Silverstone",
          "description": "Pintura metalizada 620. Código 210.",
          "price": 1035,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "swatch": "#ABAEB4"
        },
        {
          "id": "ocra",
          "label": "Ocra",
          "description": "Pintura tricapa 437/C. Código 5YW.",
          "price": 2645,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "swatch": "#CB8128"
        },
        {
          "id": "rojo-villa-deste",
          "label": "Rojo Villa d’Este",
          "description": "Pintura tricapa 438/B. Código 5ZA.",
          "price": 2415,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "swatch": "#7F1423"
        },
        {
          "id": "blanco-trofeo",
          "label": "Blanco Trofeo",
          "description": "Pintura tricapa 248. Código 4SA.",
          "price": 2645,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "swatch": "#E9EAE8"
        },
        {
          "id": "rojo-competizione",
          "label": "Rojo Competizione",
          "description": "Pintura tricapa 361/B. Código 270.",
          "price": 2645,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "swatch": "#9E0F1D"
        }
      ]
    },
    {
      "id": "llantas",
      "title": "Llantas y neumáticos",
      "kind": "wheels",
      "mode": "single",
      "options": [
        {
          "id": "rueda-3ef",
          "label": "20″ de cinco radios dobles",
          "description": "Aleación oscura 3EF con neumáticos de verano clase B convencionales.",
          "price": 0,
          "standard": true,
          "sources": [
            "tarifa"
          ],
          "facts": [
            "Control de presión TPMS y kit de reparación de neumáticos"
          ]
        },
        {
          "id": "rueda-3eh",
          "label": "20″ de cinco aspas",
          "description": "Aleación 3EH con neumáticos de verano clase B convencionales.",
          "price": 345,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "facts": [
            "Control de presión TPMS y kit de reparación de neumáticos"
          ]
        },
        {
          "id": "rueda-3ej",
          "label": "20″ de cinco aspas oscuras",
          "description": "Aleación oscura 3EJ con neumáticos de verano clase B convencionales.",
          "price": 345,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "facts": [
            "Control de presión TPMS y kit de reparación de neumáticos"
          ]
        },
        {
          "id": "rueda-3er",
          "label": "Modale de 21″",
          "description": "Aleación 3ER con neumáticos de verano clase B convencionales.",
          "price": 690,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "facts": [
            "Control de presión TPMS y kit de reparación de neumáticos"
          ]
        },
        {
          "id": "rueda-3et",
          "label": "Modale de 21″ oscuras",
          "description": "Aleación oscura 3ET con neumáticos de verano clase B convencionales.",
          "price": 690,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "facts": [
            "Control de presión TPMS y kit de reparación de neumáticos"
          ]
        }
      ]
    },
    {
      "id": "frenos",
      "title": "Pinzas de freno",
      "kind": "wheels",
      "mode": "single",
      "options": [
        {
          "id": "pinza-negra",
          "label": "Pinzas negras",
          "description": "Acabado de serie 4SU.",
          "price": 0,
          "standard": true,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "pinza-roja",
          "label": "Pinzas rojas",
          "description": "Acabado 4TA.",
          "price": 380,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "pinza-amarilla",
          "label": "Pinzas amarillas",
          "description": "Acabado 58I.",
          "price": 380,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        }
      ]
    },
    {
      "id": "faros",
      "title": "Iluminación",
      "kind": "lighting",
      "mode": "single",
      "options": [
        {
          "id": "bi-xenon",
          "label": "Bi-Xenón de 35 W",
          "description": "Paquete Lighting 8LZ con sistema adaptativo AFS y lavafaros.",
          "price": 0,
          "standard": true,
          "sources": [
            "tarifa"
          ],
          "facts": [
            "Sensor de luz, luces de posición y de freno traseras LED",
            "Iluminación LED interior"
          ]
        }
      ]
    },
    {
      "id": "espejos",
      "title": "Retrovisores",
      "kind": "exterior",
      "mode": "single",
      "options": [
        {
          "id": "espejos-serie",
          "label": "Retrovisores de serie",
          "description": "Plegado eléctrico GTD.",
          "price": 0,
          "standard": true,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "espejos-negros",
          "label": "Negro brillante",
          "description": "Carcasas de retrovisor 5J9.",
          "price": 115,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "espejos-carbono",
          "label": "Fibra de carbono",
          "description": "Carcasas de retrovisor 4YD.",
          "price": 920,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        }
      ]
    },
    {
      "id": "exterior",
      "title": "Carrocería",
      "kind": "exterior",
      "mode": "multiple",
      "options": [
        {
          "id": "carbon-veloce",
          "label": "Carbon Veloce",
          "description": "Paquete 2KO con carcasas y detalles de fibra de carbono en el frente trilobulado.",
          "price": 1495,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "includes": [
            "espejos-carbono"
          ]
        },
        {
          "id": "cristales-privacy",
          "label": "Cristales traseros oscuros",
          "description": "Cristales traseros tintados 070.",
          "price": 405,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "barras",
          "label": "Barras de techo",
          "description": "Barras longitudinales negro brillante 0MV.",
          "price": 380,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "pilares",
          "label": "Pilares negro brillante",
          "description": "Terminación de los pilares de las puertas MMR.",
          "price": 425,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "techo-electrico",
          "label": "Techo eléctrico",
          "description": "Apertura eléctrica del techo 400.",
          "price": 1725,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        }
      ]
    },
    {
      "id": "asientos",
      "title": "Asientos",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "sport",
          "label": "Asientos deportivos de cuero",
          "description": "Butacas deportivas 788 y paquete Power Seats 8M8.",
          "price": 0,
          "standard": true,
          "sources": [
            "tarifa"
          ],
          "facts": [
            "Apoyo lumbar regulable para las plazas delanteras",
            "Revestimiento interior de techo negro y salidas de aire traseras",
            "Climatizador automático de dos zonas"
          ]
        },
        {
          "id": "upgrade",
          "label": "Interior mejorado",
          "description": "Paquete 1PB con ajuste eléctrico delantero de ocho posiciones, detalles de cuero y calefacción trasera.",
          "price": 2415,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "includes": [
            "calefaccion-trasera",
            "cuero-paneles"
          ]
        },
        {
          "id": "luxury-nogal",
          "label": "Luxury en nogal",
          "description": "Paquete 1UV con butacas delanteras eléctricas de ocho posiciones y calefacción, nogal y puertas tapizadas en cuero.",
          "price": 3395,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "includes": [
            "nogal"
          ]
        },
        {
          "id": "luxury-roble",
          "label": "Luxury en roble",
          "description": "Paquete 1UU con butacas delanteras eléctricas de ocho posiciones y calefacción, roble y puertas tapizadas en cuero.",
          "price": 3395,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "includes": [
            "roble"
          ]
        }
      ]
    },
    {
      "id": "molduras",
      "title": "Molduras",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "aluminio",
          "label": "Aluminio",
          "description": "Insertos de aluminio 156.",
          "price": 0,
          "standard": true,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "roble",
          "label": "Roble gris",
          "description": "Insertos de madera natural 155.",
          "price": 690,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "nogal",
          "label": "Nogal",
          "description": "Insertos de madera natural 4MN.",
          "price": 690,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        }
      ]
    },
    {
      "id": "interior",
      "title": "Detalles interiores",
      "kind": "interior",
      "mode": "multiple",
      "options": [
        {
          "id": "calefaccion-trasera",
          "label": "Calefacción trasera",
          "description": "Asientos traseros calefaccionados 368.",
          "price": 460,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "cuero-paneles",
          "label": "Detalles en cuero",
          "description": "Terminaciones en puertas y tablero 4H0.",
          "price": 1150,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        }
      ]
    },
    {
      "id": "volante",
      "title": "Volante",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "volante-deportivo",
          "label": "Volante deportivo de cuero",
          "description": "Volante 321 con mandos de audio y levas de cambio.",
          "price": 0,
          "standard": true,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "volante-luxury",
          "label": "Volante Luxury",
          "description": "Volante de cuero 6BN para asistencia a la conducción.",
          "price": 275,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        }
      ]
    },
    {
      "id": "audio",
      "title": "Sonido",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "ocho-parlantes",
          "label": "Audio de ocho parlantes",
          "description": "Sistema de sonido RCH.",
          "price": 0,
          "standard": true,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "sound-theatre",
          "label": "Sound Theatre",
          "description": "Diez parlantes, subwoofer e iluminación ambiental. Paquete 8PK.",
          "price": 750,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "harman-kardon",
          "label": "Harman Kardon",
          "description": "Catorce parlantes, subwoofer e iluminación ambiental. Paquete 8PJ.",
          "price": 1550,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        }
      ]
    },
    {
      "id": "multimedia",
      "title": "Multimedia",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "alfa-connect",
          "label": "Alfa Connect de 8,8″",
          "description": "Pantalla táctil 9YQ con mando giratorio, Bluetooth, radio digital, CarPlay y Android Auto.",
          "price": 0,
          "standard": true,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "navegacion",
          "label": "Navegador de 8,8″",
          "description": "Sistema multimedia 9YP con navegación.",
          "price": 1150,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        }
      ]
    },
    {
      "id": "confort",
      "title": "Confort y conectividad",
      "kind": "equipment",
      "mode": "multiple",
      "options": [
        {
          "id": "mapas",
          "label": "Mapa de Europa Occidental",
          "description": "Cartografía 8TW para navegación.",
          "price": 0,
          "standard": false,
          "sources": [
            "tarifa"
          ],
          "requires": [
            "navegacion"
          ]
        },
        {
          "id": "cargador",
          "label": "Carga inalámbrica",
          "description": "Superficie de carga RFX.",
          "price": 140,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "nvh",
          "label": "Aislamiento NVH",
          "description": "Paquete 1UN con aislación adicional y vidrios delanteros térmicos y acústicos.",
          "price": 460,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "parking",
          "label": "Parking Assistance",
          "description": "Paquete 6UN con sensores delanteros y traseros, aviso visual y cámara trasera con guías dinámicas.",
          "price": 805,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "convenience",
          "label": "Convenience",
          "description": "Paquete 9NP con acceso sin llave, luces en puertas, parasol iluminado y portaobjetos del conductor.",
          "price": 690,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "fumador",
          "label": "Kit fumador",
          "description": "Kit de fábrica 989.",
          "price": 40,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "alarma",
          "label": "Alarma Thatcham",
          "description": "Protección de capó y detección de intrusos 8G2.",
          "price": 550,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        }
      ]
    },
    {
      "id": "carga",
      "title": "Baúl y transporte",
      "kind": "equipment",
      "mode": "multiple",
      "options": [
        {
          "id": "porton-manos-libres",
          "label": "Portón manos libres",
          "description": "Apertura sin contacto 8CL para el portón eléctrico.",
          "price": 345,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "toma",
          "label": "Tomacorriente de baúl",
          "description": "Toma de 230 V y 50 Hz JKZ.",
          "price": 115,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "enganche",
          "label": "Enganche eléctrico",
          "description": "Enganche de remolque eléctrico 6JA.",
          "price": 1380,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "auxilio",
          "label": "Auxilio compacto",
          "description": "Rueda de repuesto compacta 803.",
          "price": 380,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        }
      ]
    },
    {
      "id": "asistencia",
      "title": "Asistencias",
      "kind": "packages",
      "mode": "single",
      "options": [
        {
          "id": "serie",
          "label": "Asistencias de serie",
          "description": "Crucero activo NH3, alerta de salida de carril LA1, frenado de emergencia y sensores traseros.",
          "price": 0,
          "standard": true,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "driver",
          "label": "Driver Assistance",
          "description": "Paquete 3JS con control de punto ciego, espejos antideslumbrantes, asistencia de carril, detección de fatiga y altas automáticas.",
          "price": 1150,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "driver-plus",
          "label": "Driver Assistance Plus",
          "description": "Paquete 2KD. Suma lectura de señales, asistencia en embotellamientos y autopista y control inteligente de velocidad a las funciones de Driver Assistance.",
          "price": 2070,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        }
      ]
    },
    {
      "id": "suspension",
      "title": "Suspensión",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "suspension-base",
          "label": "Suspensión de serie",
          "description": "Sin adicionales de suspensión.",
          "price": 0,
          "standard": true,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "fsd",
          "label": "Amortiguación FSD",
          "description": "Amortiguación selectiva por frecuencia 377.",
          "price": 515,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        },
        {
          "id": "sdd",
          "label": "Suspensión activa",
          "description": "Suspensión activa SDD.",
          "price": 1090,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        }
      ]
    },
    {
      "id": "motor",
      "title": "Refrigeración",
      "kind": "equipment",
      "mode": "multiple",
      "options": [
        {
          "id": "radiador",
          "label": "Radiador adicional",
          "description": "Refrigeración adicional 862 para el motor naftero de 280 CV.",
          "price": 460,
          "standard": false,
          "sources": [
            "tarifa"
          ]
        }
      ]
    }
  ],
  "visuals": {}
}
`,vl=`{
  "model": "RS 3",
  "version": "Sedán quattro",
  "year": 2023,
  "market": "Alemania",
  "currency": "USD",
  "basePrice": 94500,
  "estimated": true,
  "sources": [
    {
      "id": "lista",
      "title": "Audi Sport GmbH · RS 3 Limousine 8YSRWY, 2 de agosto de 2022 (archivo)",
      "url": "https://www.auto-preisliste.de/download-preislisten-aller-marken/11-audi/2335-audi-a3-8y-2020/44897-2022-08-preisliste-audi-rs3-sportback-rs3-limousine?start=20",
      "market": "Alemania",
      "consulted": "2026-12-15"
    },
    {
      "id": "dossier",
      "title": "Audi MediaCenter · RS 3 Sedan, especificación alemana 8Y",
      "url": "https://www.audi.com/en/high-performance-redefined-audi-rs-3-sportback-and-rs-3-sedan-2021-14310/download",
      "market": "Alemania",
      "consulted": "2026-12-15"
    }
  ],
  "stages": [
    {
      "id": "version",
      "title": "Modelo y versión",
      "kind": "model",
      "mode": "single",
      "options": [
        {
          "id": "serie",
          "label": "RS 3 Sedán quattro",
          "description": "8Y · 8YSRWY · sedán alemán con RS Torque Splitter.",
          "price": 0,
          "standard": true,
          "sources": [
            "lista",
            "dossier"
          ],
          "facts": [
            "Cinco cilindros 2.5 TFSI de 2.480 cm³",
            "400 CV y 500 Nm",
            "Tracción quattro y S tronic de siete marchas",
            "Audi drive select y Audi virtual cockpit plus de 12,3″",
            "4.542 × 1.851 × 1.412 mm · distancia entre ejes de 2.631 mm"
          ]
        }
      ]
    },
    {
      "id": "pintura",
      "title": "Pintura exterior",
      "kind": "colors",
      "mode": "single",
      "options": [
        {
          "id": "kemora",
          "label": "Gris Kemora metalizado",
          "description": "8R · acabado sin recargo.",
          "price": 0,
          "standard": true,
          "sources": [
            "lista"
          ],
          "swatch": "#778796"
        },
        {
          "id": "kyalami",
          "label": "Verde Kyalami",
          "description": "7R · pintura sólida.",
          "price": 450,
          "standard": false,
          "sources": [
            "lista"
          ],
          "swatch": "#61A536"
        },
        {
          "id": "glaciar",
          "label": "Blanco Glaciar",
          "description": "2Y · metalizado.",
          "price": 700,
          "standard": false,
          "sources": [
            "lista"
          ],
          "swatch": "#E0E2E1"
        },
        {
          "id": "python",
          "label": "Amarillo Python",
          "description": "R1 · metalizado.",
          "price": 700,
          "standard": false,
          "sources": [
            "lista"
          ],
          "swatch": "#DFC118"
        },
        {
          "id": "mythos",
          "label": "Negro Mythos",
          "description": "0E · metalizado.",
          "price": 700,
          "standard": false,
          "sources": [
            "lista"
          ],
          "swatch": "#171A1C"
        },
        {
          "id": "daytona",
          "label": "Gris Daytona",
          "description": "6Y · efecto perlado.",
          "price": 700,
          "standard": false,
          "sources": [
            "lista"
          ],
          "swatch": "#52595B"
        },
        {
          "id": "exclusive",
          "label": "Audi exclusive",
          "description": "Q0 · pintura individual por encargo. Tono pendiente de confirmación con Audi.",
          "price": 2700,
          "standard": false,
          "sources": [
            "lista"
          ]
        }
      ]
    },
    {
      "id": "llantas",
      "title": "Llantas y neumáticos",
      "kind": "wheels",
      "mode": "single",
      "options": [
        {
          "id": "52u",
          "label": "Diez radios en Y",
          "description": "52U · 19″ en gris platino torneado.",
          "price": 0,
          "standard": true,
          "sources": [
            "lista"
          ],
          "facts": [
            "9 J × 19 con 265/30 R19 delante",
            "8 J × 19 con 245/35 R19 detrás"
          ]
        },
        {
          "id": "52w",
          "label": "Cinco Y en negro mate",
          "description": "52W · 19″. Admite el neumático deportivo Trofeo R.",
          "price": 600,
          "standard": false,
          "sources": [
            "lista"
          ],
          "facts": [
            "9 J × 19 con 265/30 R19 delante",
            "8 J × 19 con 245/35 R19 detrás"
          ]
        },
        {
          "id": "52v",
          "label": "Cinco Y con gráfico",
          "description": "52V · 19″ en negro con impresión gráfica.",
          "price": 700,
          "standard": false,
          "sources": [
            "lista"
          ],
          "facts": [
            "9 J × 19 con 265/30 R19 delante",
            "8 J × 19 con 245/35 R19 detrás"
          ]
        }
      ]
    },
    {
      "id": "rodado",
      "title": "Opciones del rodado",
      "kind": "equipment",
      "mode": "multiple",
      "options": [
        {
          "id": "h0l",
          "label": "Pirelli P Zero Trofeo R",
          "description": "H0L · solo para 52W. Consultá las restricciones de temperatura, uso en seco y entrega de las páginas 25 y 90.",
          "price": 800,
          "standard": false,
          "sources": [
            "lista"
          ],
          "requires": [
            "52w"
          ]
        },
        {
          "id": "2we",
          "label": "Juego de invierno 2WE",
          "description": "Cinco radios en Y de 19″ con 235/35 R19. Juego adicional.",
          "price": 2200,
          "standard": false,
          "sources": [
            "lista"
          ],
          "excludes": [
            "2wf"
          ]
        },
        {
          "id": "2wf",
          "label": "Juego de invierno 2WF",
          "description": "Cinco Y con gráfico, 265/30 y 245/35 R19. Juego adicional.",
          "price": 2500,
          "standard": false,
          "sources": [
            "lista"
          ],
          "excludes": [
            "2we"
          ]
        },
        {
          "id": "1s1",
          "label": "Herramientas y crique",
          "description": "1S1 · juego para el vehículo.",
          "price": 25,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "1pe",
          "label": "Tornillos antirrobo",
          "description": "1PE · tornillos de rueda con adaptador.",
          "price": 25,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "7k3",
          "label": "Control de presión",
          "description": "7K3 · presión y temperatura por rueda.",
          "price": 200,
          "standard": false,
          "sources": [
            "lista"
          ]
        }
      ]
    },
    {
      "id": "frenos",
      "title": "Frenos y pinzas",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "acero",
          "label": "Acero con pinzas negras",
          "description": "RS de 18″. Discos de 375 mm adelante y 310 mm atrás.",
          "price": 0,
          "standard": true,
          "sources": [
            "lista",
            "dossier"
          ]
        },
        {
          "id": "pc2",
          "label": "Acero con pinzas rojas",
          "description": "PC2 · pinzas rojas con inscripción RS.",
          "price": 300,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "pc6",
          "label": "Cerámicos · antracita",
          "description": "PC6 · discos cerámicos delanteros y pinzas gris antracita.",
          "price": 4650,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "pc8",
          "label": "Cerámicos · azul",
          "description": "PC8 · discos cerámicos delanteros y pinzas azul brillante.",
          "price": 4950,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "pc9",
          "label": "Cerámicos · rojo",
          "description": "PC9 · discos cerámicos delanteros y pinzas rojo brillante.",
          "price": 4950,
          "standard": false,
          "sources": [
            "lista"
          ]
        }
      ]
    },
    {
      "id": "luces",
      "title": "Iluminación",
      "kind": "lighting",
      "mode": "single",
      "options": [
        {
          "id": "px2",
          "label": "Faros LED",
          "description": "PX2 · ópticas delanteras y traseras LED con guiños dinámicos.",
          "price": 0,
          "standard": true,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "pxc",
          "label": "Matrix LED",
          "description": "PXC · firma diurna digital, intermitentes dinámicos y lavafaros.",
          "price": 700,
          "standard": false,
          "sources": [
            "lista"
          ]
        }
      ]
    },
    {
      "id": "optica",
      "title": "Paquete exterior",
      "kind": "exterior",
      "mode": "single",
      "options": [
        {
          "id": "4zd",
          "label": "Negro",
          "description": "4ZD y 5L1 · piezas RS en negro mate y contornos en negro brillante.",
          "price": 0,
          "standard": true,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "4zp",
          "label": "Negro plus",
          "description": "4ZP · aros y distintivos en negro.",
          "price": 300,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "pak",
          "label": "Aluminio",
          "description": "PAK · marcos anodizados, elementos RS en acabado aluminio mate y rejilla negra.",
          "price": 845,
          "standard": false,
          "sources": [
            "lista"
          ]
        }
      ]
    },
    {
      "id": "exterior",
      "title": "Detalles exteriores",
      "kind": "exterior",
      "mode": "multiple",
      "options": [
        {
          "id": "3fb",
          "label": "Techo panorámico",
          "description": "3FB · panel panorámico de vidrio tintado.",
          "price": 1100,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "6h4",
          "label": "Techo negro brillante",
          "description": "6H4 · acabado de contraste para el Sedán.",
          "price": 400,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "ql5",
          "label": "Cristales oscurecidos",
          "description": "QL5 · luneta y cristales laterales traseros.",
          "price": 350,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "5l5",
          "label": "Exterior negro brillante",
          "description": "5L5 · elementos del frente, laterales y difusor en negro brillante.",
          "price": 100,
          "standard": false,
          "sources": [
            "lista"
          ],
          "excludes": [
            "pak",
            "6eb"
          ]
        },
        {
          "id": "6fc",
          "label": "Espejos color aluminio",
          "description": "6FC · carcasas en acabado aluminio.",
          "price": 105,
          "standard": false,
          "sources": [
            "lista"
          ],
          "excludes": [
            "6fq"
          ]
        },
        {
          "id": "6fq",
          "label": "Espejos de carbono",
          "description": "6FQ · carcasas de carbono.",
          "price": 630,
          "standard": false,
          "sources": [
            "lista"
          ],
          "excludes": [
            "6fc"
          ]
        },
        {
          "id": "nm5",
          "label": "Carbono en el motor",
          "description": "NM5 · aplique de carbono en la cubierta.",
          "price": 500,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "5j2",
          "label": "Alerón de carbono",
          "description": "5J2 · alerón sobre la tapa de baúl del Sedán.",
          "price": 950,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "6eb",
          "label": "Zócalos con carbono",
          "description": "6EB · insertos de carbono en los zócalos laterales.",
          "price": 1200,
          "standard": false,
          "sources": [
            "lista"
          ]
        }
      ]
    },
    {
      "id": "tapizado",
      "title": "Tapizado",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "n7s",
          "label": "Dinamica y mono.pur 550",
          "description": "N7S · butacas deportivas Q1D, costura de contraste en rombos y respaldo RS.",
          "price": 0,
          "standard": true,
          "sources": [
            "lista"
          ],
          "swatch": "#27272C"
        },
        {
          "id": "n1h",
          "label": "Napa · negro",
          "description": "N1H · napa fina negra con diseño de panal y costuras negras.",
          "price": 1000,
          "standard": false,
          "sources": [
            "lista"
          ],
          "swatch": "#1A1B1E"
        },
        {
          "id": "n1h-rojo",
          "label": "Napa · rojo Express",
          "description": "N1H · napa negra en panal y costuras rojas.",
          "price": 1000,
          "standard": false,
          "sources": [
            "lista"
          ],
          "swatch": "#201F21"
        },
        {
          "id": "n1h-verde",
          "label": "Napa · verde Micrommata",
          "description": "N1H · napa negra en panal y costuras verdes.",
          "price": 1000,
          "standard": false,
          "sources": [
            "lista"
          ],
          "swatch": "#202123"
        }
      ]
    },
    {
      "id": "asientos",
      "title": "Regulación de asientos",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "manual",
          "label": "Regulación manual",
          "description": "Q1D · asientos deportivos delanteros.",
          "price": 0,
          "standard": true,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "7p1",
          "label": "Apoyo lumbar eléctrico",
          "description": "7P1 · cuatro vías en ambas butacas delanteras.",
          "price": 270,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "3pb",
          "label": "Conductor eléctrico",
          "description": "3PB con soporte lumbar 7P1 incluido en el importe.",
          "price": 655,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "3l5",
          "label": "Ambos eléctricos",
          "description": "3L5 con soporte lumbar 7P1 incluido en el importe.",
          "price": 970,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "3l5-masaje",
          "label": "Eléctricos con masaje",
          "description": "3L5 con ajuste lumbar neumático 8I6 y masaje.",
          "price": 1150,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "pv3",
          "label": "Memoria y lumbar",
          "description": "PV3 con 7P1, memorias de conductor y espejos plegables.",
          "price": 1470,
          "standard": false,
          "sources": [
            "lista"
          ],
          "requires": [
            "4l6"
          ],
          "excludes": [
            "6xi"
          ]
        },
        {
          "id": "pv3-masaje",
          "label": "Memoria y masaje",
          "description": "PV3 con 8I6, memorias de conductor y espejos plegables.",
          "price": 1650,
          "standard": false,
          "sources": [
            "lista"
          ],
          "requires": [
            "4l6"
          ],
          "excludes": [
            "6xi"
          ]
        }
      ]
    },
    {
      "id": "volante",
      "title": "Volante",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "2pk",
          "label": "Deportivo achatado",
          "description": "2PK · volante de tres radios con levas y botón RS.",
          "price": 0,
          "standard": true,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "1xx",
          "label": "Redondo multifunción",
          "description": "1XX · volante redondo con levas. Con asistente adaptativo incorpora detección de manos.",
          "price": 0,
          "standard": false,
          "sources": [
            "lista"
          ]
        }
      ]
    },
    {
      "id": "moldura",
      "title": "Molduras",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "7tn",
          "label": "Estructura Carbon Atlas",
          "description": "7TN · iluminación ambiental plus QQ2.",
          "price": 0,
          "standard": true,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "5mb",
          "label": "Carbon Atlas mate",
          "description": "5MB · inserciones de carbono en lugar de la guía de luz de la moldura.",
          "price": 800,
          "standard": false,
          "sources": [
            "lista"
          ]
        }
      ]
    },
    {
      "id": "diseno",
      "title": "Diseño RS",
      "kind": "packages",
      "mode": "single",
      "options": [
        {
          "id": "base-diseno",
          "label": "Acabado de serie",
          "description": "Volante en cuero y equipamiento interior de serie.",
          "price": 0,
          "standard": true,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "pef",
          "label": "RS rojo",
          "description": "PEF · volante Alcantara, detalles rojos en cinturones y alfombras.",
          "price": 700,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "ped",
          "label": "RS verde",
          "description": "PED · volante Alcantara, detalles verdes en cinturones y alfombras.",
          "price": 700,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "pej",
          "label": "RS rojo plus",
          "description": "PEJ · acabado rojo RS con napa, hombros Dinamica y detalles rojos en salidas de aire.",
          "price": 900,
          "standard": false,
          "sources": [
            "lista"
          ],
          "includes": [
            "n1h-rojo"
          ]
        },
        {
          "id": "pee",
          "label": "RS verde plus",
          "description": "PEE · acabado verde RS con napa, hombros Dinamica y detalles verdes en salidas de aire.",
          "price": 900,
          "standard": false,
          "sources": [
            "lista"
          ],
          "includes": [
            "n1h-verde"
          ]
        }
      ]
    },
    {
      "id": "confort",
      "title": "Confort",
      "kind": "equipment",
      "mode": "multiple",
      "options": [
        {
          "id": "4l6",
          "label": "Espejo antideslumbrante",
          "description": "4L6 · retrovisor interior automático sin marco.",
          "price": 160,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "6xi",
          "label": "Espejos plegables",
          "description": "6XI · exteriores abatibles y calefaccionados.",
          "price": 330,
          "standard": false,
          "sources": [
            "lista"
          ],
          "requires": [
            "4l6"
          ]
        },
        {
          "id": "4a3",
          "label": "Butacas calefaccionadas",
          "description": "4A3 · calefacción delantera.",
          "price": 340,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "kh5",
          "label": "Climatizador de tres zonas",
          "description": "KH5 · reemplaza el climatizador de dos zonas 9AK.",
          "price": 300,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "4h5",
          "label": "Seguro eléctrico infantil",
          "description": "4H5 · accionamiento eléctrico.",
          "price": 15,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "7b9",
          "label": "USB traseros",
          "description": "7B9 · carga para la segunda fila en lugar de la toma de 12 V.",
          "price": 50,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "9jd",
          "label": "Cenicero y encendedor",
          "description": "9JD · conjunto delantero.",
          "price": 30,
          "standard": false,
          "sources": [
            "lista"
          ],
          "excludes": [
            "7b9"
          ]
        },
        {
          "id": "pg4",
          "label": "Llave de confort",
          "description": "PG4 · apertura del baúl mediante sensor.",
          "price": 430,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "pg2",
          "label": "Alarma",
          "description": "PG2 · sistema antirrobo.",
          "price": 430,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "2f1",
          "label": "Llave Audi connect",
          "description": "2F1 · requiere teléfono y servicios compatibles.",
          "price": 100,
          "standard": false,
          "sources": [
            "lista"
          ],
          "requires": [
            "pg4"
          ]
        },
        {
          "id": "vc2",
          "label": "Apertura de garaje",
          "description": "VC2 · verificar compatibilidad con el portón.",
          "price": 235,
          "standard": false,
          "sources": [
            "lista"
          ]
        }
      ]
    },
    {
      "id": "tecnologia",
      "title": "Multimedia",
      "kind": "equipment",
      "mode": "multiple",
      "options": [
        {
          "id": "7ug",
          "label": "MMI Navigation plus",
          "description": "7UG · navegación y MMI touch en lugar de MMI Radio plus.",
          "price": 1790,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "it3",
          "label": "Audi connect plus",
          "description": "IT3 · servicios de navegación sujetos a suscripción y disponibilidad.",
          "price": 220,
          "standard": false,
          "sources": [
            "lista"
          ],
          "requires": [
            "7ug"
          ]
        },
        {
          "id": "9ze",
          "label": "Audi phone box",
          "description": "9ZE · carga inalámbrica Qi para teléfonos compatibles.",
          "price": 400,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "iu1",
          "label": "Interfaz de teléfono",
          "description": "IU1 · integración de smartphone.",
          "price": 400,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "ks4",
          "label": "Preparación para HUD",
          "description": "KS4 · reemplaza el parabrisas acústico de serie.",
          "price": 190,
          "standard": false,
          "sources": [
            "lista"
          ],
          "excludes": [
            "ks1"
          ]
        },
        {
          "id": "ks1",
          "label": "Head-up display",
          "description": "KS1 · información proyectada en el parabrisas. Sustituye el vidrio acústico.",
          "price": 800,
          "standard": false,
          "sources": [
            "lista"
          ]
        }
      ]
    },
    {
      "id": "audio",
      "title": "Sonido",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "8rl",
          "label": "Seis parlantes",
          "description": "8RL · sistema pasivo de 80 W.",
          "price": 0,
          "standard": true,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "9vd",
          "label": "Audi Soundsystem",
          "description": "9VD · diez parlantes y 180 W.",
          "price": 290,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "9vs",
          "label": "Bang & Olufsen 3D",
          "description": "9VS · quince parlantes y 680 W.",
          "price": 790,
          "standard": false,
          "sources": [
            "lista"
          ]
        }
      ]
    },
    {
      "id": "asistencia",
      "title": "Asistencia",
      "kind": "equipment",
      "mode": "multiple",
      "options": [
        {
          "id": "8t8",
          "label": "Crucero adaptativo",
          "description": "8T8 · sustituye el control de crucero de serie.",
          "price": 580,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "6i6",
          "label": "Asistente adaptativo",
          "description": "6I6 · guiado de carril y asistente de emergencia.",
          "price": 260,
          "standard": false,
          "sources": [
            "lista"
          ],
          "requires": [
            "1xx",
            "8t8"
          ]
        },
        {
          "id": "qr9",
          "label": "Lectura de señales",
          "description": "QR9 · reconocimiento por cámara.",
          "price": 250,
          "standard": false,
          "sources": [
            "lista"
          ],
          "requires": [
            "7ug"
          ]
        },
        {
          "id": "79h",
          "label": "Cambio de carril",
          "description": "79H · incluye alertas de salida y tráfico transversal trasero.",
          "price": 530,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "8g1",
          "label": "Luces altas automáticas",
          "description": "8G1 · asistente de luces altas.",
          "price": 100,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "ka2",
          "label": "Cámara trasera",
          "description": "KA2 · vista trasera en el MMI.",
          "price": 410,
          "standard": false,
          "sources": [
            "lista"
          ],
          "excludes": [
            "ka6"
          ]
        },
        {
          "id": "ka6",
          "label": "Cámaras de entorno",
          "description": "KA6 · vistas de cuatro cámaras.",
          "price": 800,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "7w1",
          "label": "Audi pre sense basic",
          "description": "7W1 · funciones de protección preventiva.",
          "price": 200,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "uh2",
          "label": "Asistente de retención",
          "description": "UH2 · ayuda en detenciones.",
          "price": 80,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "6c4",
          "label": "Airbags laterales traseros",
          "description": "6C4 · laterales delanteros y traseros con cortinas.",
          "price": 350,
          "standard": false,
          "sources": [
            "lista"
          ]
        }
      ]
    },
    {
      "id": "suspension",
      "title": "Suspensión",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "rs-fija",
          "label": "Suspensión deportiva RS",
          "description": "Suspensión específica de la serie RS.",
          "price": 0,
          "standard": true,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "pde",
          "label": "Suspensión adaptativa",
          "description": "PDE · regulación electrónica DCC y Audi drive select.",
          "price": 1000,
          "standard": false,
          "sources": [
            "lista"
          ]
        }
      ]
    },
    {
      "id": "rendimiento",
      "title": "Rendimiento",
      "kind": "equipment",
      "mode": "multiple",
      "options": [
        {
          "id": "0p8",
          "label": "Escape deportivo RS",
          "description": "0P8 · reemplaza el doble escape de serie 0P0.",
          "price": 1000,
          "standard": false,
          "sources": [
            "lista"
          ]
        },
        {
          "id": "6y4",
          "label": "Límite de 280 km/h",
          "description": "6Y4 · sustituye el límite electrónico de 250 km/h.",
          "price": 1500,
          "standard": false,
          "sources": [
            "lista"
          ]
        }
      ]
    },
    {
      "id": "paquetes",
      "title": "Paquetes técnicos",
      "kind": "packages",
      "mode": "multiple",
      "options": [
        {
          "id": "pce",
          "label": "Asistencia y navegación",
          "description": "PCE · incluye MMI Navigation plus, asistentes adaptativos y de emergencia, señales y luces altas.",
          "price": 2880,
          "standard": false,
          "sources": [
            "lista"
          ],
          "includes": [
            "7ug",
            "1xx",
            "8t8",
            "6i6",
            "qr9",
            "8g1"
          ]
        },
        {
          "id": "pa3",
          "label": "RS Dynamik plus · antracita",
          "description": "PA3 · máximo de 290 km/h, suspensión adaptativa y frenos cerámicos PC6.",
          "price": 6500,
          "standard": false,
          "sources": [
            "lista"
          ],
          "includes": [
            "pc6",
            "pde"
          ],
          "excludes": [
            "6y4",
            "pa3-azul",
            "pa3-rojo"
          ]
        },
        {
          "id": "pa3-azul",
          "label": "RS Dynamik plus · azul",
          "description": "PA3 · máximo de 290 km/h, suspensión adaptativa y frenos cerámicos PC8.",
          "price": 6800,
          "standard": false,
          "sources": [
            "lista"
          ],
          "includes": [
            "pc8",
            "pde"
          ],
          "excludes": [
            "6y4",
            "pa3",
            "pa3-rojo"
          ]
        },
        {
          "id": "pa3-rojo",
          "label": "RS Dynamik plus · rojo",
          "description": "PA3 · máximo de 290 km/h, suspensión adaptativa y frenos cerámicos PC9.",
          "price": 6800,
          "standard": false,
          "sources": [
            "lista"
          ],
          "includes": [
            "pc9",
            "pde"
          ],
          "excludes": [
            "6y4",
            "pa3",
            "pa3-azul"
          ]
        }
      ]
    }
  ],
  "visuals": {}
}
`,yl=`{
  "model": "Serie 1",
  "version": "118i M Sport",
  "year": 2020,
  "market": "Reino Unido",
  "currency": "USD",
  "basePrice": 33000,
  "estimated": true,
  "sources": [
    {
      "id": "bmw-uk",
      "title": "BMW UK · The 1, precios y equipamiento 2020, columna 118i M Sport (archivo)",
      "url": "https://autocatalogarchive.com/wp-content/uploads/2020/05/BMW-Serie-1-2020-UK.pdf",
      "market": "Reino Unido",
      "consulted": "2026-12-15"
    }
  ],
  "stages": [
    {
      "id": "version",
      "title": "Modelo y versión",
      "kind": "model",
      "mode": "single",
      "options": [
        {
          "id": "serie",
          "label": "118i M Sport Steptronic",
          "description": "F40 de cinco puertas · especificación británica con la transmisión 2TF de la ficha.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ],
          "facts": [
            "140 CV y tracción delantera",
            "Caja automática de doble embrague",
            "Suspensión M Sport 704 y kit aerodinámico M",
            "Molduras exteriores Shadow Line en negro brillante"
          ]
        }
      ]
    },
    {
      "id": "pintura",
      "title": "Pintura exterior",
      "kind": "colors",
      "mode": "single",
      "options": [
        {
          "id": "alpine",
          "label": "Alpine White",
          "description": "Blanco sólido de serie.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#ECEDE8"
        },
        {
          "id": "black-sapphire",
          "label": "Black Sapphire",
          "description": "Muestra orientativa de pintura Black Sapphire.",
          "price": 740,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#22252A"
        },
        {
          "id": "melbourne",
          "label": "Melbourne Red",
          "description": "Muestra orientativa de pintura Melbourne Red.",
          "price": 740,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#B42F32"
        },
        {
          "id": "mineral",
          "label": "Mineral Grey",
          "description": "Muestra orientativa de pintura Mineral Grey.",
          "price": 740,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#565A60"
        },
        {
          "id": "misano",
          "label": "Misano Blue",
          "description": "Muestra orientativa de pintura Misano Blue.",
          "price": 740,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#0879AD"
        },
        {
          "id": "storm-bay",
          "label": "BMW Individual Storm Bay",
          "description": "Acabado metalizado de BMW Individual.",
          "price": 740,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#72818C"
        }
      ]
    },
    {
      "id": "llantas",
      "title": "Llantas y neumáticos",
      "kind": "wheels",
      "mode": "single",
      "options": [
        {
          "id": "819m",
          "label": "819 M de 18″",
          "description": "Radios dobles en gris Orbit. Código 1RL y neumáticos 225/40 R18.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "552m",
          "label": "552 M de 19″",
          "description": "Radios dobles bicolor en negro Jet. Código 1RR y neumáticos 235/35 R19.",
          "price": 790,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "554m",
          "label": "554 M de 18″",
          "description": "Radios en V gris Orbit y neumáticos 225/40 R18. Requiere M Sport Plus en Paquetes.",
          "price": 0,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "requires": [
            "zms"
          ]
        }
      ]
    },
    {
      "id": "faros",
      "title": "Iluminación",
      "kind": "lighting",
      "mode": "single",
      "options": [
        {
          "id": "led",
          "label": "Faros LED",
          "description": "Ópticas 5A2 con regulación automática del alcance y antiniebla LED delanteros.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "icon",
          "label": "BMW Icon LED adaptativos",
          "description": "Faros 552 con asistente de luces altas 5AC. También forman parte del Tech Pack I.",
          "price": 660,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        }
      ]
    },
    {
      "id": "exterior",
      "title": "Exterior",
      "kind": "exterior",
      "mode": "multiple",
      "options": [
        {
          "id": "techo",
          "label": "Techo panorámico de cristal",
          "description": "Opción 402.",
          "price": 1320,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "solar",
          "label": "Cristales de protección solar",
          "description": "Opción 420, también incluida en M Sport Plus.",
          "price": 395,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "gancho",
          "label": "Enganche desmontable",
          "description": "Opción 235.",
          "price": 990,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "auxilio",
          "label": "Rueda de auxilio compacta",
          "description": "Opción 300. Reduce el espacio de carga y excluye los frenos del M Sport Plus.",
          "price": 200,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "excludes": [
            "zms"
          ]
        }
      ]
    },
    {
      "id": "tapizado",
      "title": "Tapizado",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "negro-gris",
          "label": "Dakota negro y gris",
          "description": "Cuero perforado con acentos grises en los asientos deportivos calefaccionados.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#29282A"
        },
        {
          "id": "negro-azul",
          "label": "Dakota negro y azul",
          "description": "Cuero negro perforado con detalles azules.",
          "price": 0,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#222530"
        },
        {
          "id": "magma",
          "label": "Dakota rojo Magma",
          "description": "Cuero perforado en rojo Magma con acentos grises.",
          "price": 0,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#962F36"
        },
        {
          "id": "mocha",
          "label": "Dakota Mocha",
          "description": "Cuero perforado de color marrón Mocha.",
          "price": 0,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#624539"
        }
      ]
    },
    {
      "id": "molduras",
      "title": "Molduras",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "boston",
          "label": "Boston iluminada",
          "description": "Moldura interior 4P2 con techo tapizado en antracita.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "berlin",
          "label": "Berlin iluminada",
          "description": "Moldura interior 4P3 sin cargo adicional.",
          "price": 0,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        }
      ]
    },
    {
      "id": "confort",
      "title": "Confort",
      "kind": "interior",
      "mode": "multiple",
      "options": [
        {
          "id": "acceso",
          "label": "Comfort Access",
          "description": "Acceso de confort 322. Incluido en Comfort Pack II.",
          "price": 660,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "porton",
          "label": "Portón eléctrico",
          "description": "Apertura motorizada 316. Incluida en Comfort Pack II.",
          "price": 660,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "asientos",
          "label": "Asientos eléctricos",
          "description": "Regulación delantera y memoria para el conductor, código 459. Incluidos en Comfort Pack II.",
          "price": 990,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "volante",
          "label": "Volante calefaccionado",
          "description": "Calefacción 248 para el volante M Sport. Incluida en Comfort Pack II.",
          "price": 200,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "lumbar",
          "label": "Apoyo lumbar delantero",
          "description": "Ajuste para conductor y acompañante, código 488.",
          "price": 200,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "red",
          "label": "Red separadora",
          "description": "Red 413 para el paquete de baúl 418 incluido en esta versión.",
          "price": 200,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "carga",
          "label": "Paso de carga",
          "description": "Sistema 465 para objetos largos.",
          "price": 200,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        }
      ]
    },
    {
      "id": "tablero",
      "title": "Tablero",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "plus",
          "label": "BMW Live Cockpit Plus",
          "description": "Pantalla táctil de 8,8″, iDrive y navegador. Código 6U2.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "profesional",
          "label": "BMW Live Cockpit Professional",
          "description": "Instrumental y pantalla táctil de 10,25″ con BMW OS 7.0. Código 6U3. También incluido en Tech Pack II.",
          "price": 1320,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        }
      ]
    },
    {
      "id": "tecnologia",
      "title": "Tecnología",
      "kind": "equipment",
      "mode": "multiple",
      "options": [
        {
          "id": "head-up",
          "label": "Head-Up Display",
          "description": "Proyección 610. También incluida en Tech Pack I.",
          "price": 990,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "parking",
          "label": "Park Assist",
          "description": "Cámara de retroceso y asistencia de maniobra 5DM. Incluidas en Tech Pack I.",
          "price": 460,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "bluetooth",
          "label": "Carga inalámbrica",
          "description": "Bluetooth ampliado 6NW con preparación para punto de acceso Wi-Fi 6WD. Incluidos en Tech Pack I.",
          "price": 460,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "gestos",
          "label": "Control por gestos",
          "description": "BMW Gesture Control 6U8.",
          "price": 395,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "asistencias",
          "label": "Driving Assistant",
          "description": "Asistente 5AS con control crucero activo Stop & Go, ángulo ciego y alerta de tráfico cruzado trasero.",
          "price": 1320,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "facts": [
            "La versión 2TF incluye los espejos plegables 430 requeridos."
          ]
        },
        {
          "id": "tanque",
          "label": "Tanque de 50 litros",
          "description": "Depósito de combustible ampliado, código 1AG.",
          "price": 65,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        }
      ]
    },
    {
      "id": "paquetes",
      "title": "Paquetes",
      "kind": "packages",
      "mode": "multiple",
      "options": [
        {
          "id": "zms",
          "label": "M Sport Plus",
          "description": "Llantas 554 M, dirección y frenos M Sport, protección solar, cinturones M y alerón M.",
          "price": 2380,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "includes": [
            "554m",
            "solar"
          ],
          "excludes": [
            "auxilio"
          ]
        },
        {
          "id": "zf2",
          "label": "Comfort Pack II",
          "description": "Volante calefaccionado, portón eléctrico, Comfort Access y asientos eléctricos con memoria.",
          "price": 1980,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "includes": [
            "volante",
            "porton",
            "acceso",
            "asientos"
          ]
        },
        {
          "id": "zt1",
          "label": "Tech Pack I",
          "description": "LED adaptativos, asistente de luces altas, Park Assist, Head-Up Display, carga inalámbrica y preparación Wi-Fi.",
          "price": 1980,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "includes": [
            "icon",
            "parking",
            "head-up",
            "bluetooth"
          ]
        },
        {
          "id": "zt2",
          "label": "Tech Pack II",
          "description": "Audio Harman Kardon, Connected Package Professional y Live Cockpit Professional.",
          "price": 1980,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "includes": [
            "profesional"
          ]
        }
      ]
    }
  ],
  "visuals": {}
}
`,bl=`{
  "model": "X2",
  "version": "sDrive20i M Sport",
  "year": 2020,
  "market": "Reino Unido",
  "currency": "USD",
  "basePrice": 42000,
  "estimated": true,
  "sources": [
    {
      "id": "bmw-uk",
      "title": "BMW UK · The X2, tarifas y equipamiento 2020, columna sDrive20i M Sport (archivo)",
      "url": "https://autocatalogarchive.com/wp-content/uploads/2020/05/BMW-X2-2020-UK.pdf",
      "market": "Reino Unido",
      "consulted": "2026-12-15"
    }
  ],
  "stages": [
    {
      "id": "version",
      "title": "Modelo y versión",
      "kind": "model",
      "mode": "single",
      "options": [
        {
          "id": "serie",
          "label": "X2 sDrive20i M Sport",
          "description": "Primera generación F39 de tracción delantera. Especificación para el Reino Unido.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ],
          "facts": [
            "192 CV y transmisión deportiva de doble embrague 2TC",
            "Kit aerodinámico M Sport 715 y alerón M 754",
            "Portón eléctrico 316 y climatización automática de dos zonas",
            "Volante M Sport multifunción y asientos deportivos delanteros calefaccionados"
          ]
        }
      ]
    },
    {
      "id": "pintura",
      "title": "Pintura exterior",
      "kind": "colors",
      "mode": "single",
      "options": [
        {
          "id": "alpine",
          "label": "Alpine White",
          "description": "Blanco sólido incluido de serie.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#EEEDE8"
        },
        {
          "id": "black-sapphire",
          "label": "Black Sapphire",
          "description": "Muestra orientativa de pintura Black Sapphire.",
          "price": 725,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#24262B"
        },
        {
          "id": "galvanic",
          "label": "Galvanic Gold",
          "description": "Muestra orientativa de pintura Galvanic Gold.",
          "price": 725,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#D8A62E"
        },
        {
          "id": "mineral",
          "label": "Mineral Grey",
          "description": "Muestra orientativa de pintura Mineral Grey.",
          "price": 725,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#565A60"
        },
        {
          "id": "misano",
          "label": "Misano Blue",
          "description": "Muestra orientativa de pintura Misano Blue.",
          "price": 725,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#0879AD"
        },
        {
          "id": "sunset",
          "label": "Sunset Orange",
          "description": "Muestra orientativa de pintura Sunset Orange.",
          "price": 725,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#BA4F36"
        }
      ]
    },
    {
      "id": "llantas",
      "title": "Llantas y neumáticos",
      "kind": "wheels",
      "mode": "single",
      "options": [
        {
          "id": "715m",
          "label": "715 M de 19″",
          "description": "Radios dobles gris Orbit con neumáticos runflat 225/45 R19. Código 22G.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "715m-performance",
          "label": "715 M de 19″ Performance",
          "description": "Mismo diseño de radios dobles con neumáticos Performance en lugar de runflat. Código 1PY.",
          "price": 725,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "716m",
          "label": "716 M de 20″",
          "description": "Radios dobles con neumáticos runflat. Código 22K. Incompatibles con suspensión adaptativa.",
          "price": 785,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "excludes": [
            "adaptativa"
          ]
        }
      ]
    },
    {
      "id": "suspension",
      "title": "Suspensión",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "deportiva",
          "label": "M Sport",
          "description": "Suspensión deportiva 704 incluida en esta versión.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "adaptativa",
          "label": "Suspensión adaptativa",
          "description": "La suspensión 223 reemplaza la 704 y requiere llantas de 19 pulgadas.",
          "price": 200,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "excludes": [
            "716m"
          ]
        }
      ]
    },
    {
      "id": "faros",
      "title": "Iluminación",
      "kind": "lighting",
      "mode": "single",
      "options": [
        {
          "id": "led",
          "label": "Ópticas LED",
          "description": "Faros LED 5A4 con funciones ampliadas, antiniebla delanteros LED y sensor de lluvia con encendido automático.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ]
        }
      ]
    },
    {
      "id": "marcos",
      "title": "Terminación exterior",
      "kind": "exterior",
      "mode": "single",
      "options": [
        {
          "id": "shadow",
          "label": "Shadow Line",
          "description": "Acabado exterior 760 en negro brillante.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "satin",
          "label": "Aluminio satinado",
          "description": "Terminación exterior 3MB sin cargo adicional.",
          "price": 0,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        }
      ]
    },
    {
      "id": "exterior",
      "title": "Exterior",
      "kind": "exterior",
      "mode": "multiple",
      "options": [
        {
          "id": "techo",
          "label": "Techo panorámico",
          "description": "Panel de cristal 402.",
          "price": 1250,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "solar",
          "label": "Cristales de protección solar",
          "description": "Opción 420 incluida también en M Sport Plus.",
          "price": 355,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "rieles-negro",
          "label": "Barras Shadow Line",
          "description": "Barras longitudinales de techo en negro brillante, código 3MC.",
          "price": 225,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "excludes": [
            "rieles-aluminio"
          ]
        },
        {
          "id": "rieles-aluminio",
          "label": "Barras de aluminio mate",
          "description": "Barras longitudinales de techo 3AT.",
          "price": 325,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "excludes": [
            "rieles-negro"
          ]
        },
        {
          "id": "bici",
          "label": "Preparación para portabicicletas",
          "description": "Código 3AR, incompatible con enganche desmontable 235.",
          "price": 240,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "excludes": [
            "gancho"
          ]
        },
        {
          "id": "gancho",
          "label": "Enganche desmontable",
          "description": "Opción 235, incompatible con la preparación 3AR.",
          "price": 790,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "excludes": [
            "bici"
          ]
        }
      ]
    },
    {
      "id": "tapizado",
      "title": "Tapizado",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "negro-gris",
          "label": "Dakota negro y gris",
          "description": "Cuero perforado negro con costura gris.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#29282A"
        },
        {
          "id": "negro-azul",
          "label": "Dakota negro y azul",
          "description": "Cuero negro perforado con costura azul.",
          "price": 0,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#222530"
        },
        {
          "id": "magma",
          "label": "Dakota rojo Magma",
          "description": "Cuero rojo perforado con costura gris.",
          "price": 0,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#962F36"
        },
        {
          "id": "mocha",
          "label": "Dakota Mocha",
          "description": "Cuero marrón perforado con costura en tono nogal.",
          "price": 0,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#624539"
        },
        {
          "id": "oyster",
          "label": "Dakota Oyster",
          "description": "Cuero claro perforado con costura gris.",
          "price": 0,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "swatch": "#D3CAB9"
        }
      ]
    },
    {
      "id": "molduras",
      "title": "Molduras",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "estoril",
          "label": "Aluminio Hexagon",
          "description": "Detalle en azul Estoril, código 4WF.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "antracita",
          "label": "Hexagon antracita",
          "description": "Aluminio antracita con remate en cromo perlado, código 4WP.",
          "price": 0,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "cepillado",
          "label": "Aluminio cepillado",
          "description": "Remate en cromo perlado 4LS.",
          "price": 0,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "fineline",
          "label": "Madera Fineline Stream",
          "description": "Remate en cromo perlado 4LR.",
          "price": 160,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "roble",
          "label": "Roble mate",
          "description": "Madera de roble con remate en cromo perlado, código 4F7.",
          "price": 225,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "brillo",
          "label": "Negro brillante",
          "description": "Acabado con remate en cromo perlado 4LU.",
          "price": 0,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        }
      ]
    },
    {
      "id": "asistencia",
      "title": "Asistencia",
      "kind": "packages",
      "mode": "single",
      "options": [
        {
          "id": "crucero",
          "label": "Control crucero con freno",
          "description": "Control 544 y sensores traseros 507.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "zbd",
          "label": "Driver Pack",
          "description": "Control crucero 544 y Driving Assistant 5AS. Añade sensores delanteros y traseros 508 y Park Assist 5DP.",
          "price": 1040,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "facts": [
            "Alerta de colisión, peatones y cambio involuntario de carril",
            "Información de límites y restricciones de adelantamiento",
            "Asistente de luces altas"
          ]
        },
        {
          "id": "zbd-plus",
          "label": "Driver Pack con 5AT",
          "description": "Driving Assistant Plus sustituye 5AS y 544 por la versión con crucero activo Stop & Go y asistencia en embotellamientos.",
          "price": 1450,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "facts": [
            "Sensores delanteros y traseros 508 y Park Assist 5DP",
            "Incluye las funciones de alerta y asistencia de 5AS"
          ]
        }
      ]
    },
    {
      "id": "navegacion",
      "title": "Navegación",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "nav",
          "label": "BMW Navigation",
          "description": "Pantalla de 8,8″, radio digital y preparación Apple CarPlay.",
          "price": 0,
          "standard": true,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "zbt",
          "label": "Tech Pack",
          "description": "BMW Navigation Plus, Head-Up Display y Bluetooth ampliado con carga inalámbrica.",
          "price": 1660,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        }
      ]
    },
    {
      "id": "equipamiento",
      "title": "Equipamiento",
      "kind": "equipment",
      "mode": "multiple",
      "options": [
        {
          "id": "lumbar",
          "label": "Apoyo lumbar",
          "description": "Regulación delantera 488 incluida también en Comfort Pack.",
          "price": 305,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "direccion",
          "label": "Dirección M Sport",
          "description": "Opción deportiva 2VE.",
          "price": 290,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "acceso",
          "label": "Comfort Access",
          "description": "Acceso de confort 322.",
          "price": 460,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "tanque",
          "label": "Tanque de 59 litros",
          "description": "Ampliación de depósito 1AG.",
          "price": 55,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        },
        {
          "id": "auxilio",
          "label": "Rueda de auxilio",
          "description": "Rueda compacta con crique, códigos 300 y 5DD.",
          "price": 100,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        }
      ]
    },
    {
      "id": "paquetes",
      "title": "Paquetes",
      "kind": "packages",
      "mode": "multiple",
      "options": [
        {
          "id": "zms",
          "label": "M Sport Plus",
          "description": "Llantas 716 M de 20″ con neumáticos runflat, cristales de protección solar, iluminación ampliada y audio Harman Kardon.",
          "price": 1715,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "includes": [
            "716m",
            "solar"
          ]
        },
        {
          "id": "zbc",
          "label": "Comfort Pack",
          "description": "Volante calefaccionado, asientos eléctricos delanteros con memoria para el conductor y apoyo lumbar.",
          "price": 975,
          "standard": false,
          "sources": [
            "bmw-uk"
          ],
          "includes": [
            "lumbar"
          ]
        },
        {
          "id": "zbv",
          "label": "Vision Pack",
          "description": "Cámara de retroceso y espejos exteriores plegables eléctricamente con función antideslumbrante.",
          "price": 805,
          "standard": false,
          "sources": [
            "bmw-uk"
          ]
        }
      ]
    }
  ],
  "visuals": {}
}
`,xl=`{
  "model": "DS 4",
  "version": "Performance Line",
  "year": 2023,
  "market": "Argentina",
  "currency": "USD",
  "basePrice": 39000,
  "estimated": true,
  "sources": [
    {
      "id": "ficha",
      "title": "DS Automobiles Argentina · DS 4 Performance Line 215 AT8, ficha vigente desde agosto de 2022",
      "url": "https://www.media.stellantis.com/uploads/ar/attachment/ft_ds4-62fe67d154450.pdf",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "paleta",
      "title": "DS Argentina · Gama de colores de la nueva generación del DS 4",
      "url": "https://www.media.stellantis.com/ar-es/ds/press/nuevo-ds-4-sofisticacion-tecnologica",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "lista-2023",
      "title": "DS Argentina · Versiones comercializadas en enero de 2023",
      "url": "https://www.media.stellantis.com/uploads/ar/attachment/01enerodslistadeprecios-63bd5ea720d73.pdf#page=2",
      "market": "Argentina",
      "consulted": "2026-12-15"
    }
  ],
  "stages": [
    {
      "id": "version",
      "title": "Modelo y versión",
      "kind": "model",
      "mode": "single",
      "options": [
        {
          "id": "performance-line",
          "label": "DS 4 Performance Line",
          "description": "Segunda generación. Versión 215 AT8 argentina.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha",
            "lista-2023"
          ],
          "facts": [
            "Motor naftero de 1.598 cm³",
            "215 CV a 5.500 rpm",
            "300 Nm a 2.000 rpm",
            "Transmisión automática de ocho marchas",
            "Baúl de 430 litros"
          ]
        }
      ]
    },
    {
      "id": "pintura",
      "title": "Pintura exterior",
      "kind": "colors",
      "mode": "single",
      "options": [
        {
          "id": "gris-platino",
          "label": "Gris Platino",
          "description": "Tono inicial de la muestra. Confirmá disponibilidad para Performance Line.",
          "price": 0,
          "standard": true,
          "sources": [
            "paleta"
          ],
          "swatch": "#898B90"
        },
        {
          "id": "copper-gold",
          "label": "Copper Gold",
          "description": "Tono cobrizo de la gama DS 4. Confirmá disponibilidad para Performance Line.",
          "price": 550,
          "standard": false,
          "sources": [
            "paleta"
          ],
          "swatch": "#AC8867"
        },
        {
          "id": "lacquered-grey",
          "label": "Lacquered Grey",
          "description": "Gris de la gama DS 4. Confirmá disponibilidad para Performance Line.",
          "price": 550,
          "standard": false,
          "sources": [
            "paleta"
          ],
          "swatch": "#5F696C"
        },
        {
          "id": "crystal-pearl",
          "label": "Crystal Pearl",
          "description": "Tono claro de la gama DS 4. Confirmá disponibilidad para Performance Line.",
          "price": 550,
          "standard": false,
          "sources": [
            "paleta"
          ],
          "swatch": "#CCCDC5"
        },
        {
          "id": "perla-nera",
          "label": "Negro Perla Nera",
          "description": "Negro de la gama DS 4. Confirmá disponibilidad para Performance Line.",
          "price": 550,
          "standard": false,
          "sources": [
            "paleta"
          ],
          "swatch": "#242528"
        },
        {
          "id": "rojo-velvet",
          "label": "Rojo Velvet",
          "description": "Rojo de la gama DS 4. Confirmá disponibilidad para Performance Line.",
          "price": 550,
          "standard": false,
          "sources": [
            "paleta"
          ],
          "swatch": "#892630"
        },
        {
          "id": "blanco-nacarado",
          "label": "Blanco Nacarado",
          "description": "Blanco de la gama DS 4. Confirmá disponibilidad para Performance Line.",
          "price": 550,
          "standard": false,
          "sources": [
            "paleta"
          ],
          "swatch": "#F5F1E6"
        }
      ]
    },
    {
      "id": "llantas",
      "title": "Llantas y neumáticos",
      "kind": "wheels",
      "mode": "single",
      "options": [
        {
          "id": "aleacion-18",
          "label": "Aleación de 18″",
          "description": "Neumáticos 225/55 R18 con alerta de baja presión.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ],
          "facts": [
            "Control de estabilidad y de tracción",
            "Frenos ABS con asistencia de emergencia"
          ]
        }
      ]
    },
    {
      "id": "faros",
      "title": "Iluminación",
      "kind": "lighting",
      "mode": "single",
      "options": [
        {
          "id": "led-3d",
          "label": "Luces traseras LED 3D",
          "description": "Luces diurnas LED adelante y encendido automático.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ],
          "facts": [
            "Ópticas traseras con efecto tridimensional"
          ]
        }
      ]
    },
    {
      "id": "habitaculo",
      "title": "Interior",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "alcantara-cuero",
          "label": "Alcantara y cuero",
          "description": "Tapizado Performance Line y volante multifunción en cuero.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ],
          "facts": [
            "Climatizador digital de dos zonas",
            "Aireadores integrados DS Air",
            "Apoyabrazos central delantero y trasero"
          ]
        }
      ]
    },
    {
      "id": "equipamiento",
      "title": "Equipamiento",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "smart-touch",
          "label": "DS Smart Touch",
          "description": "Pantalla táctil HD de 10″ e instrumental digital de 7″.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ],
          "facts": [
            "Selector DS E-Toggle",
            "Carga inalámbrica de teléfono",
            "Cámara de retroceso y sensores delanteros y traseros",
            "Acceso y arranque sin llave",
            "Active Safety Brake y asistencia de carril",
            "Detector de ángulo muerto y seis airbags"
          ]
        }
      ]
    }
  ],
  "visuals": {}
}\r
`,Sl=`{
  "model": "Mustang",
  "version": "GT Performance",
  "year": 2025,
  "market": "Argentina",
  "currency": "USD",
  "basePrice": 89500,
  "estimated": true,
  "sources": [
    {
      "id": "ficha",
      "title": "Ford Argentina · GT Performance, producción desde el 2 de mayo de 2025",
      "url": "https://www.ford.com.ar/content/dam/Ford/website-assets/latam/ar/nameplate/mustang/2025/pdf/far-ficha-tecnica-mustang.pdf",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "selector",
      "title": "Ford Argentina · Colores del Mustang GT Performance",
      "url": "https://www.ford.com.ar/mustang/performance/",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "accesorios",
      "title": "Ford Argentina · Guía de accesorios Mustang, página 24",
      "url": "https://www.ford.com.ar/content/dam/Ford/website-assets/latam/ar/home/posventa/accesorios/pdf/far-accessories-pocket-guide.pdf#page=24",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "vinilo-blanco",
      "title": "Tienda Ford Argentina · Bandas blancas · JR3Z/6320000/F",
      "url": "https://www.tiendaford.ar/accesorios-938549.html",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "vinilo-negro",
      "title": "Tienda Ford Argentina · Bandas negras · JR3Z/6320000/E",
      "url": "https://www.tiendaford.ar/accesorios-938550.html",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "vinilo-mate",
      "title": "Tienda Ford Argentina · Bandas mate translúcidas · PR3Z/6320000/A",
      "url": "https://www.tiendaford.ar/accesorios-7334970.html",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "vinilo-completo",
      "title": "Tienda Ford Argentina · Bandas negras completas · FR3Z/6320000/J",
      "url": "https://www.tiendaford.ar/accesorios-7334969.html",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "aplique-baul",
      "title": "Tienda Ford Argentina · Aplique de baúl · PR3Z/99425A34/A",
      "url": "https://www.tiendaford.ar/accesorios-7334975.html",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "spoiler-techo",
      "title": "Tienda Ford Argentina · Spoiler de techo · PR3Z/6344210/B",
      "url": "https://www.tiendaford.ar/accesorios-7334971.html",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "spoiler-frontal",
      "title": "Tienda Ford Argentina · Spoiler delantero · PR3Z/17626/A",
      "url": "https://www.tiendaford.ar/accesorios-7334972.html",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "aleron-trasero",
      "title": "Tienda Ford Argentina · Alerón trasero · PR3Z/6344210/A",
      "url": "https://www.tiendaford.ar/accesorios-7334976.html",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "protector-baul",
      "title": "Tienda Ford Argentina · Protector del baúl · PR3Z/7811600/AA",
      "url": "https://www.tiendaford.ar/accesorios-7334974.html",
      "market": "Argentina",
      "consulted": "2026-12-15"
    }
  ],
  "stages": [
    {
      "id": "version",
      "title": "Modelo y versión",
      "kind": "model",
      "mode": "single",
      "options": [
        {
          "id": "gt-performance",
          "label": "Mustang GT Performance",
          "description": "Coupé de séptima generación para Argentina, producción desde el 2 de mayo de 2025.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ],
          "facts": [
            "V8 Coyote de 5,0 litros",
            "492 CV a 7.250 rpm",
            "567 Nm a 4.900 rpm",
            "Caja automática de diez marchas y tracción trasera",
            "Suspensión adaptativa MagneRide",
            "Escape de cuatro salidas con sonido regulable",
            "Techo y spoiler trasero en el color de la carrocería"
          ]
        }
      ]
    },
    {
      "id": "pintura",
      "title": "Pintura exterior",
      "kind": "colors",
      "mode": "single",
      "options": [
        {
          "id": "azul-vapor",
          "label": "Azul Vapor",
          "description": "Azul grisáceo elegido para la muestra del GT Performance.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha",
            "selector"
          ],
          "swatch": "#526C7E"
        },
        {
          "id": "gris-mercurio",
          "label": "Gris Mercurio",
          "description": "Gris de la gama GT Performance.",
          "price": 500,
          "standard": false,
          "sources": [
            "ficha",
            "selector"
          ],
          "swatch": "#86888B"
        },
        {
          "id": "negro-ebony",
          "label": "Negro Ebony",
          "description": "Negro de la gama GT Performance.",
          "price": 500,
          "standard": false,
          "sources": [
            "ficha",
            "selector"
          ],
          "swatch": "#242427"
        },
        {
          "id": "blanco-oxford",
          "label": "Blanco Oxford",
          "description": "Blanco de la gama GT Performance.",
          "price": 500,
          "standard": false,
          "sources": [
            "ficha",
            "selector"
          ],
          "swatch": "#F3F3F0"
        },
        {
          "id": "rojo-leyenda",
          "label": "Rojo Leyenda",
          "description": "Rojo de la gama GT Performance.",
          "price": 500,
          "standard": false,
          "sources": [
            "ficha",
            "selector"
          ],
          "swatch": "#B52032"
        }
      ]
    },
    {
      "id": "bandas",
      "title": "Bandas deportivas",
      "kind": "exterior",
      "mode": "single",
      "options": [
        {
          "id": "sin-vinilo",
          "label": "Sin bandas",
          "description": "Pintura de fábrica sin vinilos adicionales.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ]
        },
        {
          "id": "vinilo-blanco",
          "label": "Bandas blancas",
          "description": "Doble línea blanca de vinilo. Ref. JR3Z/6320000/F.",
          "price": 735,
          "standard": false,
          "sources": [
            "accesorios",
            "vinilo-blanco"
          ]
        },
        {
          "id": "vinilo-negro",
          "label": "Bandas negras",
          "description": "Doble línea negra de vinilo. Ref. JR3Z/6320000/E.",
          "price": 810,
          "standard": false,
          "sources": [
            "accesorios",
            "vinilo-negro"
          ]
        },
        {
          "id": "vinilo-mate",
          "label": "Bandas mate translúcidas",
          "description": "Dos bandas semitransparentes de 7″ con acabado mate. Ref. PR3Z/6320000/A.",
          "price": 925,
          "standard": false,
          "sources": [
            "accesorios",
            "vinilo-mate"
          ]
        },
        {
          "id": "vinilo-completo",
          "label": "Bandas negras completas",
          "description": "Vinilo negro mate de doble línea con extensión a los paragolpes. Ref. FR3Z/6320000/J.",
          "price": 950,
          "standard": false,
          "sources": [
            "accesorios",
            "vinilo-completo"
          ]
        }
      ]
    },
    {
      "id": "accesorios",
      "title": "Accesorios Ford",
      "kind": "exterior",
      "mode": "multiple",
      "options": [
        {
          "id": "aplique-baul",
          "label": "Aplique de baúl",
          "description": "Terminación negra espejada de Air Design para la tapa del baúl. Ref. PR3Z/99425A34/A.",
          "price": 835,
          "standard": false,
          "sources": [
            "accesorios",
            "aplique-baul"
          ]
        },
        {
          "id": "spoiler-techo",
          "label": "Spoiler de techo",
          "description": "Pieza trasera de Air Design en negro espejado para el borde del techo. Ref. PR3Z/6344210/B.",
          "price": 1165,
          "standard": false,
          "sources": [
            "accesorios",
            "spoiler-techo"
          ]
        },
        {
          "id": "spoiler-frontal",
          "label": "Spoiler delantero",
          "description": "Pieza en negro satinado que se monta sobre el spoiler de fábrica. Ref. PR3Z/17626/A.",
          "price": 1940,
          "standard": false,
          "sources": [
            "accesorios",
            "spoiler-frontal"
          ]
        },
        {
          "id": "aleron-trasero",
          "label": "Alerón trasero",
          "description": "Terminación negra brillante para la parte trasera del GT. Ref. PR3Z/6344210/A.",
          "price": 1215,
          "standard": false,
          "sources": [
            "accesorios",
            "aleron-trasero"
          ]
        },
        {
          "id": "protector-baul",
          "label": "Protector del baúl",
          "description": "Bandeja negra desmontable de polietileno con bordes elevados. Ref. PR3Z/7811600/AA.",
          "price": 295,
          "standard": false,
          "sources": [
            "accesorios",
            "protector-baul"
          ]
        }
      ]
    },
    {
      "id": "llantas",
      "title": "Llantas y neumáticos",
      "kind": "wheels",
      "mode": "single",
      "options": [
        {
          "id": "cromadas-19",
          "label": "Aleación cromada de 19″",
          "description": "Neumáticos Pirelli P Zero. Frenos Brembo con pinzas negras.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ],
          "facts": [
            "Delante 255/40 R19",
            "Detrás 275/40 R19",
            "Monitoreo de presión y kit de reparación"
          ]
        }
      ]
    },
    {
      "id": "faros",
      "title": "Iluminación",
      "kind": "lighting",
      "mode": "single",
      "options": [
        {
          "id": "full-led",
          "label": "Faros Full LED",
          "description": "Luces de aproximación con proyección del emblema Mustang.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ],
          "facts": [
            "Ópticas delanteras y traseras LED",
            "Antiniebla trasero LED",
            "Luces altas automáticas"
          ]
        }
      ]
    },
    {
      "id": "habitaculo",
      "title": "Interior",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "cuero-gt",
          "label": "Cuero con costuras en contraste",
          "description": "Butacas delanteras con calefacción y refrigeración.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ],
          "facts": [
            "Ajuste eléctrico de ocho posiciones para el conductor y cuatro para el acompañante",
            "Volante de cuero con levas",
            "Luz ambiental regulable",
            "Climatizador de dos zonas"
          ]
        }
      ]
    },
    {
      "id": "equipamiento",
      "title": "Equipamiento",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "sync-4",
          "label": "SYNC 4 y audio B&O",
          "description": "Pantalla central de 13,2″ e instrumental digital de 12,4″.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ],
          "facts": [
            "Once parlantes y un subwoofer",
            "Apple CarPlay y Android Auto inalámbricos",
            "Cámara trasera y sensores de estacionamiento",
            "Ford Co-Pilot 360 con crucero adaptativo y centrado de carril",
            "Detección de punto ciego y alerta de tráfico cruzado",
            "Cinco modos de conducción y seis memorias personalizables",
            "Track Apps y Drift Brake"
          ]
        }
      ]
    }
  ],
  "visuals": {}
}\r
`,Cl=`{
  "model": "Compass",
  "version": "Limited",
  "year": 2024,
  "market": "Argentina",
  "currency": "USD",
  "basePrice": 34000,
  "estimated": true,
  "sources": [
    {
      "id": "ficha",
      "title": "Jeep Argentina · Compass nafta 2024, columna Limited T270 AT6 4×2",
      "url": "https://www.jeep.com.ar/content/dam/cross-regional/latam/jeep/es_ar/2023/compass/Jeep-Compass-Ficha_tecnica_Nafta_2024.pdf",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "stellantis",
      "title": "Stellantis Argentina · Jeep Compass T270, edición de 2024",
      "url": "https://www.media.stellantis.com/uploads/ar/attachment/jeepcompassft-665493aa5f68c.pdf",
      "market": "Argentina",
      "consulted": "2026-12-15"
    }
  ],
  "stages": [
    {
      "id": "version",
      "title": "Modelo y versión",
      "kind": "model",
      "mode": "single",
      "options": [
        {
          "id": "limited-t270",
          "label": "Compass Limited T270",
          "description": "Segunda generación del Compass. Versión argentina 4×2 con caja AT6.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha",
            "stellantis"
          ],
          "facts": [
            "Motor naftero de cuatro cilindros y 1.332 cm³ con turbo",
            "175 CV a 5.750 rpm y 270 Nm a 1.850 rpm",
            "Tracción delantera y caja automática de seis marchas",
            "5 plazas y 390 litros de baúl",
            "Distancia entre ejes de 2.570 mm y despeje de 202 mm",
            "Dirección asistida eléctrica y suspensión independiente en ambos ejes"
          ]
        }
      ]
    },
    {
      "id": "pintura",
      "title": "Exterior",
      "kind": "colors",
      "mode": "single",
      "options": [
        {
          "id": "bicolor",
          "label": "Carrocería bicolor",
          "description": "Techo negro con panel panorámico eléctrico y cortina. Tono de carrocería a confirmar.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ],
          "facts": [
            "Barras longitudinales y detalles cromados",
            "Espejos negro piano de ajuste y plegado eléctricos",
            "Manijas en color carrocería y molduras inferiores negras",
            "Doble salida de escape cromada"
          ]
        }
      ]
    },
    {
      "id": "llantas",
      "title": "Llantas y neumáticos",
      "kind": "wheels",
      "mode": "single",
      "options": [
        {
          "id": "aleacion-19",
          "label": "Aleación de 19″",
          "description": "Neumáticos 235/45 R19 y rueda de auxilio de tamaño completo.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ],
          "facts": [
            "Tuercas de seguridad y monitor de presión",
            "Discos ventilados delanteros y sólidos traseros",
            "Control de tracción, estabilidad y mitigación de rolido"
          ]
        }
      ]
    },
    {
      "id": "faros",
      "title": "Iluminación",
      "kind": "lighting",
      "mode": "single",
      "options": [
        {
          "id": "bi-led",
          "label": "Faros Bi-LED",
          "description": "Luces altas automáticas y sensor de luz.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ],
          "facts": [
            "Luces diurnas y antiniebla LED",
            "Faros traseros LED y repetidores de giro LED en los espejos"
          ]
        }
      ]
    },
    {
      "id": "habitaculo",
      "title": "Interior",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "cuero-ecologico",
          "label": "Cuero ecológico",
          "description": "Butaca del conductor eléctrica y ajuste manual del acompañante.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ],
          "facts": [
            "Volante en cuero regulable en altura y profundidad, con levas",
            "Climatizador automático de dos zonas y ventilación trasera",
            "Apoyabrazos delantero y respaldo trasero rebatible en dos partes",
            "Espejo interior electrocrómico",
            "Freno eléctrico de estacionamiento y Auto Hold"
          ]
        }
      ]
    },
    {
      "id": "equipamiento",
      "title": "Equipamiento",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "uconnect",
          "label": "Uconnect y audio Beats",
          "description": "Pantalla de 10,1″, tablero digital de 10,25″ y equipo Beats con subwoofer.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha"
          ],
          "facts": [
            "Apple CarPlay y Android Auto sin cables, USB A y C y cargador inalámbrico",
            "Acceso sin llave, arranque por botón y encendido remoto",
            "Cámara trasera, sensores y estacionamiento semiautomático Park Assist",
            "Control crucero adaptativo Stop & Go y asistencia de frenado previo a colisión",
            "Alertas de cambio de carril y tráfico cruzado, monitoreo de punto ciego",
            "Detección de señales de tránsito y de fatiga",
            "Siete airbags, anclajes ISOFIX y asistencia de arranque en pendiente"
          ]
        }
      ]
    }
  ],
  "visuals": {}
}
`,wl=`{
  "model": "A 200",
  "version": "Progressive",
  "year": 2023,
  "market": "Argentina",
  "currency": "USD",
  "basePrice": 52000,
  "estimated": true,
  "sources": [
    {
      "id": "ficha-2023",
      "title": "Mercedes-Benz Argentina · ficha del A 200 Progressive, edición 04.23",
      "url": "https://cdn.motor1.com/pdf-files/a-200-progressive.pdf",
      "market": "Argentina",
      "consulted": "2026-12-09"
    },
    {
      "id": "clase-a-ar",
      "title": "Mercedes-Benz Argentina · Clase A Hatchback, línea Progressive",
      "url": "https://www.mercedes-benz.com.ar/models/a-class-hatchback-fl-806-2/",
      "market": "Argentina",
      "consulted": "2026-12-09"
    }
  ],
  "stages": [
    {
      "id": "version",
      "title": "Modelo y versión",
      "kind": "model",
      "mode": "single",
      "options": [
        {
          "id": "progressive",
          "label": "A 200 Progressive",
          "description": "Clase A Hatchback · W177 actualizado en 2023.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha-2023",
            "clase-a-ar"
          ],
          "facts": [
            "Motor naftero de cuatro cilindros y 1.332 cm³",
            "163 CV a 5.500 rpm",
            "270 Nm entre 2.000 y 3.500 rpm"
          ]
        }
      ]
    },
    {
      "id": "pintura",
      "title": "Pintura exterior",
      "kind": "colors",
      "mode": "single",
      "options": [
        {
          "id": "polar",
          "label": "Blanco polar",
          "description": "Pintura estándar de fábrica, código 149.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha-2023"
          ],
          "swatch": "#F2F3EF"
        },
        {
          "id": "blanco-digital",
          "label": "Blanco digital metalizado",
          "description": "Pintura metalizada de fábrica, código 144.",
          "price": 850,
          "standard": false,
          "sources": [
            "ficha-2023"
          ],
          "swatch": "#DADBD7"
        },
        {
          "id": "azul-denim",
          "label": "Azul denim metalizado",
          "description": "Pintura metalizada de fábrica, código 667.",
          "price": 850,
          "standard": false,
          "sources": [
            "ficha-2023"
          ],
          "swatch": "#415974"
        },
        {
          "id": "gris-montana",
          "label": "Gris montaña metalizado",
          "description": "Pintura metalizada de fábrica, código 787.",
          "price": 850,
          "standard": false,
          "sources": [
            "ficha-2023"
          ],
          "swatch": "#666A6B"
        },
        {
          "id": "oro-rosado",
          "label": "Oro rosado metalizado",
          "description": "Pintura metalizada de fábrica, código 817.",
          "price": 850,
          "standard": false,
          "sources": [
            "ficha-2023"
          ],
          "swatch": "#A9877C"
        },
        {
          "id": "negro-cosmos",
          "label": "Negro cosmos metalizado",
          "description": "Pintura metalizada de fábrica, código 191.",
          "price": 850,
          "standard": false,
          "sources": [
            "ficha-2023"
          ],
          "swatch": "#26272A"
        },
        {
          "id": "plata-iridio",
          "label": "Plata iridio metalizado",
          "description": "Pintura metalizada de fábrica, código 775.",
          "price": 850,
          "standard": false,
          "sources": [
            "ficha-2023"
          ],
          "swatch": "#B1B4B7"
        }
      ]
    },
    {
      "id": "llantas",
      "title": "Llantas y neumáticos",
      "kind": "wheels",
      "mode": "single",
      "options": [
        {
          "id": "aleacion-17",
          "label": "Aleación de 17 pulgadas",
          "description": "Diseño de cinco radios dobles con acabado negro y superficies torneadas a alto brillo.",
          "price": 0,
          "standard": true,
          "sources": [
            "clase-a-ar",
            "ficha-2023"
          ],
          "facts": [
            "Sistema de aviso de pérdida de presión",
            "Kit TIREFIT"
          ]
        }
      ]
    },
    {
      "id": "faros",
      "title": "Iluminación",
      "kind": "lighting",
      "mode": "single",
      "options": [
        {
          "id": "luces-led",
          "label": "Iluminación LED",
          "description": "Faros delanteros y luces traseras LED.",
          "price": 0,
          "standard": true,
          "sources": [
            "clase-a-ar"
          ]
        }
      ]
    },
    {
      "id": "habitaculo",
      "title": "Interior",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "artico-bertrix",
          "label": "ARTICO y tela Bertrix",
          "description": "Tapizado negro sobre asientos delanteros de confort.",
          "price": 0,
          "standard": true,
          "sources": [
            "clase-a-ar",
            "ficha-2023"
          ],
          "facts": [
            "Apoyo lumbar delantero",
            "Volante multifunción en cuero",
            "Techo interior de tela negra",
            "Molduras con efecto carbono oscuro"
          ]
        }
      ]
    },
    {
      "id": "equipamiento",
      "title": "Equipamiento",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "equipamiento-progressive",
          "label": "Equipamiento Progressive",
          "description": "Funciones de confort y asistencia incluidas de fábrica.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha-2023"
          ],
          "facts": [
            "MBUX y pantalla central de 10,25″",
            "Climatización THERMATIC",
            "KEYLESS-GO",
            "Cámara de marcha atrás y ayuda de estacionamiento",
            "Integración de smartphone y carga inalámbrica",
            "DYNAMIC SELECT",
            "Asistente de frenado activo"
          ]
        }
      ]
    }
  ],
  "visuals": {}
}
`,Tl=`{
  "model": "A 200",
  "version": "Progressive",
  "year": 2021,
  "market": "Argentina",
  "currency": "USD",
  "basePrice": 36500,
  "estimated": true,
  "sources": [
    {
      "id": "ficha-ar",
      "title": "Mercedes-Benz Argentina · Clase A 08.2020, columna A 200 Progressive",
      "url": "https://nd-mediagallery2-public-production.s3.amazonaws.com/15491c00232b8d30a39eb89322ebbfba/ft_clase_a.pdf",
      "market": "Argentina",
      "consulted": "2026-12-15"
    },
    {
      "id": "indice-ar",
      "title": "Mercedes-Benz Argentina · fichas técnicas de Clase A Hatchback",
      "url": "https://www.mercedes-benz.com.ar/asesorate/fichas-tecnicas/",
      "market": "Argentina",
      "consulted": "2026-12-15"
    }
  ],
  "stages": [
    {
      "id": "version",
      "title": "Modelo y versión",
      "kind": "model",
      "mode": "single",
      "options": [
        {
          "id": "serie",
          "label": "A 200 Progressive",
          "description": "Hatchback W177 anterior a la actualización de 2023.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha-ar",
            "indice-ar"
          ],
          "facts": [
            "Motor naftero de 1.332 cm³ y 163 CV",
            "250 Nm a 1.620 rpm",
            "Caja de doble embrague 7G-DCT",
            "Tren de rodaje de confort y función ECO de arranque y parada"
          ]
        }
      ]
    },
    {
      "id": "pintura",
      "title": "Pintura exterior",
      "kind": "colors",
      "mode": "single",
      "options": [
        {
          "id": "metalizada",
          "label": "Pintura metalizada",
          "description": "Acabado incluido. El color de la unidad requiere confirmación.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha-ar"
          ],
          "facts": [
            "Retrovisores eléctricos, abatibles y con función antideslumbrante"
          ]
        }
      ]
    },
    {
      "id": "llantas",
      "title": "Llantas y neumáticos",
      "kind": "wheels",
      "mode": "single",
      "options": [
        {
          "id": "aleacion-17",
          "label": "Aleación de 17 pulgadas",
          "description": "Cinco radios dobles en negro mate con superficies pulidas.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha-ar"
          ],
          "facts": [
            "Neumáticos 205/55 R17",
            "Monitoreo de presión y kit TIREFIT"
          ]
        }
      ]
    },
    {
      "id": "faros",
      "title": "Iluminación",
      "kind": "lighting",
      "mode": "single",
      "options": [
        {
          "id": "led",
          "label": "LED High Performance",
          "description": "Faros delanteros LED y luz de freno adaptativa intermitente.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha-ar"
          ]
        }
      ]
    },
    {
      "id": "habitaculo",
      "title": "Interior",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "fleron",
          "label": "ARTICO y tela Fléron",
          "description": "Asientos delanteros de confort con tapizado negro.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha-ar"
          ],
          "facts": [
            "Regulación eléctrica con memoria para el conductor",
            "Iluminación ambiental de 64 colores",
            "Respaldo trasero 40/20/40 y alfombras de velour"
          ],
          "swatch": "#2A2A2C"
        }
      ]
    },
    {
      "id": "equipamiento",
      "title": "Equipamiento",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "mbux",
          "label": "MBUX de 10,25″",
          "description": "Pantalla central con control por voz LINGUATRONIC y perfiles personalizados.",
          "price": 0,
          "standard": true,
          "sources": [
            "ficha-ar"
          ],
          "facts": [
            "Apple CarPlay y Android Auto",
            "Climatización THERMATIC",
            "DYNAMIC SELECT y PARKTRONIC con asistencia activa",
            "ATTENTION ASSIST y frenado autónomo de emergencia",
            "ADAPTIVE BRAKE con función HOLD",
            "Airbags frontales, laterales, de cortina y de rodilla para el conductor"
          ]
        }
      ]
    }
  ],
  "visuals": {}
}
`,El=`{
  "model": "911",
  "version": "Carrera",
  "year": 2022,
  "market": "Alemania",
  "currency": "USD",
  "basePrice": 178500,
  "estimated": true,
  "sources": [
    {
      "id": "der-911",
      "title": "Porsche AG · Der 911, catálogo WSLC2201000210 DE/WW, vigente desde junio de 2021",
      "url": "https://files.porsche.com/filestore/download/germany/de/modelseries-911carrera992-downloads-catalogue/default/3448ffe0-cdea-11eb-80d7-005056bbdc38/911-Carrera-Brosch%C3%BCre.pdf",
      "market": "Alemania",
      "consulted": "2026-12-15"
    },
    {
      "id": "serie",
      "title": "Porsche Finder · Carrera 992 I, serie y opcionales, 5 Seen (01/2022)",
      "url": "https://finder.porsche.com/de/de-DE/details/porsche-911-carrera-gebraucht-243D42",
      "market": "Alemania",
      "consulted": "2026-12-15"
    },
    {
      "id": "wuppertal",
      "title": "Porsche Finder · Carrera 992 I, Wuppertal (06/2022)",
      "url": "https://finder.porsche.com/de/de-DE/details/porsche-911-carrera-gebraucht-7063GD",
      "market": "Alemania",
      "consulted": "2026-12-15"
    },
    {
      "id": "aschaffenburg",
      "title": "Porsche Finder · Carrera 992 I, Aschaffenburg (10/2022)",
      "url": "https://finder.porsche.com/de/de-DE/details/porsche-911-carrera-gebraucht-7N44P4",
      "market": "Alemania",
      "consulted": "2026-12-15"
    },
    {
      "id": "regensburg",
      "title": "Porsche Zentrum Regensburg · Carrera 2022, SportDesign, Sport-Tex y Race-Tex",
      "url": "https://regensburg.porsche.de/de/inventory/porsche/porsche-911-carrera-gebraucht-P0D5VE",
      "market": "Alemania",
      "consulted": "2026-12-15"
    },
    {
      "id": "freiburg",
      "title": "Porsche Zentrum Freiburg · Carrera modelo 2022, llantas Carrera S y asientos Plus",
      "url": "https://offenburg.porsche.de/de/inventory/porsche/porsche-911-carrera-gebraucht-82D2DG",
      "market": "Alemania",
      "consulted": "2026-12-15"
    },
    {
      "id": "munich",
      "title": "Porsche Zentrum Olympiapark · Carrera 2022, calefacción y ventilación delanteras",
      "url": "https://olympiapark.porsche.de/de/inventory/porsche/porsche-911-carrera-gebraucht-4GP95Q",
      "market": "Alemania",
      "consulted": "2026-12-15"
    },
    {
      "id": "aero",
      "title": "Porsche Exclusive Manufaktur · SportDesign y Aerokit para el 992 Coupé",
      "url": "https://newsroom.porsche.com/de/2020/produkte/porsche-exclusive-manufaktur-911-aerodynamik-styling-sportdesign-pakete-19952.html",
      "market": "Alemania",
      "consulted": "2026-12-15"
    },
    {
      "id": "pts",
      "title": "Porsche Exclusive Manufaktur · programa de pinturas históricas",
      "url": "https://newsroom.porsche.com/de/2021/produkte/porsche-modelle-comeback-historischer-farben-farbe-nach-wahl-optionen-26036.html",
      "market": "Alemania",
      "consulted": "2026-12-15"
    },
    {
      "id": "opciones",
      "title": "Porsche AG · InnoDrive, Smartlift, iluminación y vidrios para el 992 europeo",
      "url": "https://newsroom.porsche.com/en/2020/products/porsche-911-carrera-s-4s-models-manual-transmission-20685.html",
      "market": "Alemania",
      "consulted": "2026-12-15"
    },
    {
      "id": "tequipment",
      "title": "Porsche Tequipment · catálogo alemán de accesorios para el 911, pp. 46–47",
      "url": "https://files.porsche.com/filestore/download/germany/none/tequipment-katalog/default/bbb0d676-354e-11eb-80d0-005056bbdc38/Download-Zubeh%C3%B6rkatalog.pdf",
      "market": "Alemania",
      "consulted": "2026-12-15"
    }
  ],
  "stages": [
    {
      "id": "version",
      "title": "Modelo y versión",
      "kind": "model",
      "mode": "single",
      "options": [
        {
          "id": "carrera-992",
          "label": "911 Carrera Coupé",
          "description": "992.1 alemán de tracción trasera con caja PDK de ocho marchas. Valores de demostración en USD.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie",
            "der-911"
          ],
          "facts": [
            "Bóxer biturbo de seis cilindros y 2.981 cm³",
            "385 CV y 450 Nm",
            "4.519 mm de largo, 1.852 mm de ancho y 1.298 mm de alto",
            "Distancia entre ejes de 2.450 mm",
            "Frenos con discos de 330 mm y pinzas negras de cuatro pistones en ambos ejes",
            "Suspensión activa PASM, control de estabilidad PSM y modo Wet",
            "La disponibilidad de cada combinación requiere confirmación del concesionario."
          ]
        }
      ]
    },
    {
      "id": "pintura",
      "title": "Pintura exterior",
      "kind": "colors",
      "mode": "single",
      "options": [
        {
          "id": "blanco",
          "label": "Blanco",
          "description": "Pintura lisa de serie.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie",
            "der-911"
          ],
          "swatch": "#f4f4ee"
        },
        {
          "id": "amarillo-racing",
          "label": "Amarillo Racing",
          "description": "Pintura lisa de serie.",
          "price": 0,
          "standard": false,
          "sources": [
            "serie",
            "der-911"
          ],
          "swatch": "#fbd000"
        },
        {
          "id": "rojo-guardia",
          "label": "Rojo Guardia",
          "description": "Pintura lisa de serie.",
          "price": 0,
          "standard": false,
          "sources": [
            "serie",
            "der-911"
          ],
          "swatch": "#c92123"
        },
        {
          "id": "negro",
          "label": "Negro",
          "description": "Pintura lisa de serie.",
          "price": 0,
          "standard": false,
          "sources": [
            "serie",
            "der-911"
          ],
          "swatch": "#161717"
        },
        {
          "id": "blanco-carrara",
          "label": "Blanco Carrara metalizado",
          "description": "Acabado metalizado.",
          "price": 1000,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#e2e4e5"
        },
        {
          "id": "negro-jet",
          "label": "Negro Jet metalizado",
          "description": "Acabado metalizado.",
          "price": 1000,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#26282b"
        },
        {
          "id": "plata-dolomita",
          "label": "Plata Dolomita metalizado",
          "description": "Acabado metalizado.",
          "price": 1000,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#b6bfc7"
        },
        {
          "id": "plata-gt",
          "label": "Plata GT metalizado",
          "description": "Acabado metalizado.",
          "price": 1000,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#979999"
        },
        {
          "id": "gris-agata",
          "label": "Gris Ágata metalizado",
          "description": "Acabado metalizado.",
          "price": 1000,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#575758"
        },
        {
          "id": "azul-genciana",
          "label": "Azul Genciana metalizado",
          "description": "Acabado metalizado.",
          "price": 1000,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#264571"
        },
        {
          "id": "verde-aventurina",
          "label": "Verde Aventurina metalizado",
          "description": "Acabado metalizado.",
          "price": 1000,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#617167"
        },
        {
          "id": "tiza",
          "label": "Tiza",
          "description": "Pintura especial de fábrica.",
          "price": 3200,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#c3c1b8"
        },
        {
          "id": "naranja-lava",
          "label": "Naranja Lava",
          "description": "Pintura especial de fábrica.",
          "price": 3200,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#ed552b"
        },
        {
          "id": "rojo-carmin",
          "label": "Rojo Carmín",
          "description": "Pintura especial de fábrica.",
          "price": 3200,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#991a26"
        },
        {
          "id": "verde-python",
          "label": "Verde Python",
          "description": "Pintura especial de fábrica.",
          "price": 3200,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#68ae48"
        },
        {
          "id": "azul-shark",
          "label": "Azul Shark",
          "description": "Pintura especial de fábrica.",
          "price": 3200,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#165caf"
        },
        {
          "id": "azul-maritimo",
          "label": "Azul Marítimo",
          "description": "Pintura histórica de Porsche Exclusive Manufaktur.",
          "price": 12500,
          "standard": false,
          "sources": [
            "pts"
          ],
          "swatch": "#153f91"
        },
        {
          "id": "rubystone",
          "label": "Rubystone",
          "description": "Pintura histórica de Porsche Exclusive Manufaktur.",
          "price": 12500,
          "standard": false,
          "sources": [
            "pts"
          ],
          "swatch": "#b81e59"
        },
        {
          "id": "verde-menta",
          "label": "Verde Menta",
          "description": "Pintura histórica de Porsche Exclusive Manufaktur.",
          "price": 12500,
          "standard": false,
          "sources": [
            "pts"
          ],
          "swatch": "#60c5a4"
        }
      ]
    },
    {
      "id": "llantas",
      "title": "Llantas y neumáticos",
      "kind": "wheels",
      "mode": "single",
      "options": [
        {
          "id": "carrera-19-20",
          "label": "Carrera 19/20″",
          "description": "Aleación de cinco radios dobles. Neumáticos 235/40 ZR19 adelante y 295/35 ZR20 atrás.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie",
            "der-911"
          ],
          "facts": [
            "Control de presión de neumáticos",
            "Discos de 330 mm y pinzas fijas negras de cuatro pistones"
          ]
        },
        {
          "id": "carrera-s",
          "label": "Carrera S 20/21″",
          "description": "Diseño de diez radios. Diámetro delantero de 20″ y trasero de 21″.",
          "price": 2150,
          "standard": false,
          "sources": [
            "der-911",
            "freiburg"
          ]
        },
        {
          "id": "carrera-s-jet",
          "label": "Carrera S · Negro Jet",
          "description": "Llantas Carrera S de 20/21″ pintadas en negro metalizado.",
          "price": 3450,
          "standard": false,
          "sources": [
            "freiburg"
          ]
        },
        {
          "id": "carrera-classic",
          "label": "Carrera Classic 20/21″",
          "description": "Juego Carrera Classic con diámetros de 20″ adelante y 21″ atrás.",
          "price": 2800,
          "standard": false,
          "sources": [
            "der-911",
            "serie"
          ]
        },
        {
          "id": "rs-spyder",
          "label": "RS Spyder Design 20/21″",
          "description": "Diseño RS Spyder para el Carrera de tracción trasera.",
          "price": 3450,
          "standard": false,
          "sources": [
            "der-911",
            "regensburg"
          ]
        },
        {
          "id": "carrera-exclusive",
          "label": "Carrera Exclusive Design",
          "description": "Juego de 20/21″ de Porsche Exclusive Manufaktur.",
          "price": 3700,
          "standard": false,
          "sources": [
            "der-911",
            "tequipment"
          ]
        },
        {
          "id": "exclusive-aurum",
          "label": "Exclusive Design · Aurum",
          "description": "Llantas Carrera Exclusive Design de 20/21″ con acabado Aurum satinado.",
          "price": 5100,
          "standard": false,
          "sources": [
            "der-911"
          ]
        },
        {
          "id": "turbo-20-21",
          "label": "Turbo 20/21″",
          "description": "Diseño Turbo de 20/21″ documentado en el Carrera Coupé alemán.",
          "price": 3800,
          "standard": false,
          "sources": [
            "wuppertal"
          ]
        }
      ]
    },
    {
      "id": "faros",
      "title": "Faros delanteros",
      "kind": "lighting",
      "mode": "single",
      "options": [
        {
          "id": "led",
          "label": "Faros LED",
          "description": "Luz diurna de cuatro puntos y luces traseras LED.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie",
            "der-911"
          ]
        },
        {
          "id": "pdls-plus",
          "label": "LED con PDLS Plus",
          "description": "Luces de curva y regulación dinámica del alcance.",
          "price": 1200,
          "standard": false,
          "sources": [
            "der-911",
            "wuppertal"
          ]
        },
        {
          "id": "pdls-negro",
          "label": "LED en negro con PDLS Plus",
          "description": "Faros en negro del catálogo Tequipment con iluminación dinámica.",
          "price": 1750,
          "standard": false,
          "sources": [
            "tequipment"
          ]
        },
        {
          "id": "matrix-led",
          "label": "LED Matrix con PDLS Plus",
          "description": "Haz de luz regulado por segmentos con 84 diodos controlados individualmente.",
          "price": 2800,
          "standard": false,
          "sources": [
            "der-911"
          ]
        },
        {
          "id": "matrix-negro",
          "label": "LED Matrix en negro",
          "description": "Faros LED Matrix con PDLS Plus y acabado negro de Exclusive Manufaktur.",
          "price": 3500,
          "standard": false,
          "sources": [
            "der-911"
          ]
        }
      ]
    },
    {
      "id": "carroceria",
      "title": "Carrocería",
      "kind": "exterior",
      "mode": "single",
      "options": [
        {
          "id": "carroceria-serie",
          "label": "Carrera de serie",
          "description": "Alerón trasero de despliegue automático.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie"
          ]
        },
        {
          "id": "sportdesign",
          "label": "Paquete SportDesign",
          "description": "Frente con labio de spoiler y paragolpes trasero con nuevas tomas de aire.",
          "price": 4900,
          "standard": false,
          "sources": [
            "aero",
            "regensburg"
          ]
        },
        {
          "id": "sportdesign-negro",
          "label": "SportDesign · Negro",
          "description": "Paquete SportDesign con elementos en negro brillante.",
          "price": 5500,
          "standard": false,
          "sources": [
            "aero"
          ]
        },
        {
          "id": "aerokit",
          "label": "Aerokit",
          "description": "Sobre la base SportDesign, incorpora spoiler delantero y alerón trasero fijo. Incluye el diseño del paquete en el precio.",
          "price": 7800,
          "standard": false,
          "sources": [
            "aero"
          ]
        },
        {
          "id": "aerokit-negro",
          "label": "Aerokit · Negro",
          "description": "Conjunto aerodinámico con alerón fijo y elementos en negro brillante.",
          "price": 8500,
          "standard": false,
          "sources": [
            "aero",
            "der-911"
          ]
        }
      ]
    },
    {
      "id": "techo",
      "title": "Techo",
      "kind": "exterior",
      "mode": "single",
      "options": [
        {
          "id": "techo-serie",
          "label": "Techo fijo",
          "description": "Techo de serie de la carrocería Coupé.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie",
            "der-911"
          ]
        },
        {
          "id": "techo-electrico",
          "label": "Techo corredizo",
          "description": "Apertura y elevación eléctricas.",
          "price": 1700,
          "standard": false,
          "sources": [
            "der-911"
          ]
        },
        {
          "id": "techo-cristal",
          "label": "Techo corredizo de vidrio",
          "description": "Accionamiento eléctrico y cortina parasol eléctrica.",
          "price": 2350,
          "standard": false,
          "sources": [
            "der-911",
            "wuppertal"
          ]
        }
      ]
    },
    {
      "id": "insignia",
      "title": "Insignia trasera",
      "kind": "exterior",
      "mode": "single",
      "options": [
        {
          "id": "insignia-serie",
          "label": "Carrera · Lightsilver",
          "description": "Denominación del modelo en acabado Lightsilver.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie"
          ]
        },
        {
          "id": "sin-insignia",
          "label": "Sin denominación",
          "description": "Se omite la identificación del modelo en la parte trasera.",
          "price": 0,
          "standard": false,
          "sources": [
            "wuppertal",
            "regensburg"
          ]
        },
        {
          "id": "insignia-911",
          "label": "Inscripción 911",
          "description": "El número 911 sustituye la denominación del modelo.",
          "price": 200,
          "standard": false,
          "sources": [
            "serie"
          ]
        },
        {
          "id": "insignia-911-negra",
          "label": "911 · Negro brillante",
          "description": "Identificación 911 pintada en negro brillante.",
          "price": 380,
          "standard": false,
          "sources": [
            "tequipment"
          ]
        },
        {
          "id": "insignia-carrera-negra",
          "label": "Carrera · Negro brillante",
          "description": "Denominación del modelo pintada en negro brillante.",
          "price": 380,
          "standard": false,
          "sources": [
            "tequipment",
            "der-911"
          ]
        }
      ]
    },
    {
      "id": "exterior",
      "title": "Detalles exteriores",
      "kind": "exterior",
      "mode": "multiple",
      "options": [
        {
          "id": "faldones",
          "label": "Faldones SportDesign",
          "description": "Revestimientos laterales SportDesign.",
          "price": 1250,
          "standard": false,
          "sources": [
            "aero",
            "aschaffenburg",
            "regensburg"
          ]
        },
        {
          "id": "espejos-color",
          "label": "Espejos color carrocería",
          "description": "Retrovisores pintados en el color exterior.",
          "price": 660,
          "standard": false,
          "sources": [
            "aschaffenburg",
            "regensburg"
          ]
        },
        {
          "id": "espejos-plegables",
          "label": "Espejos plegables",
          "description": "Plegado eléctrico e iluminación del entorno de los espejos.",
          "price": 380,
          "standard": false,
          "sources": [
            "serie",
            "wuppertal"
          ]
        },
        {
          "id": "espejos-auto",
          "label": "Espejos antideslumbrantes",
          "description": "Retrovisores interior y exteriores con atenuación automática y sensor de lluvia.",
          "price": 650,
          "standard": false,
          "sources": [
            "serie",
            "wuppertal"
          ]
        },
        {
          "id": "molduras-negras",
          "label": "Marcos en negro brillante",
          "description": "Terminación en negro brillante de los perfiles de las ventanillas.",
          "price": 510,
          "standard": false,
          "sources": [
            "aschaffenburg"
          ]
        },
        {
          "id": "lamas-color",
          "label": "Rejilla a tono",
          "description": "Insertos de la rejilla trasera pintados en color carrocería.",
          "price": 680,
          "standard": false,
          "sources": [
            "wuppertal",
            "regensburg"
          ]
        },
        {
          "id": "letras-negras",
          "label": "PORSCHE · Negro brillante",
          "description": "Letras de la marca pintadas en negro brillante en la parte trasera.",
          "price": 340,
          "standard": false,
          "sources": [
            "regensburg",
            "tequipment"
          ]
        },
        {
          "id": "traseras-exclusive",
          "label": "Luces traseras Exclusive Design",
          "description": "Conjunto óptico posterior de la línea Exclusive Design.",
          "price": 1150,
          "standard": false,
          "sources": [
            "regensburg",
            "tequipment"
          ]
        },
        {
          "id": "proyectores",
          "label": "Proyectores de puerta",
          "description": "Luces de cortesía LED que proyectan la marca.",
          "price": 290,
          "standard": false,
          "sources": [
            "aschaffenburg"
          ]
        },
        {
          "id": "parabrisas-gris",
          "label": "Franja superior gris",
          "description": "Parabrisas con degradado gris en el borde superior.",
          "price": 150,
          "standard": false,
          "sources": [
            "serie",
            "regensburg"
          ]
        }
      ]
    },
    {
      "id": "cristales",
      "title": "Cristales",
      "kind": "exterior",
      "mode": "single",
      "options": [
        {
          "id": "cristales-serie",
          "label": "Vidrios de serie",
          "description": "Cristales con protección térmica y tinte verde.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie"
          ]
        },
        {
          "id": "cristales-privacy",
          "label": "Privacy",
          "description": "Acristalamiento de privacidad.",
          "price": 640,
          "standard": false,
          "sources": [
            "wuppertal",
            "regensburg"
          ]
        },
        {
          "id": "cristales-ligeros",
          "label": "Vidrios acústicos livianos",
          "description": "Cristales laminados de menor peso con aislamiento acústico para el Coupé.",
          "price": 1300,
          "standard": false,
          "sources": [
            "der-911",
            "opciones"
          ]
        }
      ]
    },
    {
      "id": "asientos",
      "title": "Asientos",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "deportivos",
          "label": "Asientos deportivos",
          "description": "Respaldo y altura eléctricos con desplazamiento longitudinal manual.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie"
          ]
        },
        {
          "id": "deportivos-plus",
          "label": "Deportivos Plus",
          "description": "Apoyos laterales más firmes y regulación eléctrica de cuatro vías.",
          "price": 980,
          "standard": false,
          "sources": [
            "der-911",
            "freiburg"
          ]
        },
        {
          "id": "electricos-14",
          "label": "Eléctricos de 14 vías",
          "description": "Asientos deportivos con memoria, apoyo lumbar y columna de dirección eléctrica.",
          "price": 2280,
          "standard": false,
          "sources": [
            "der-911",
            "serie"
          ]
        },
        {
          "id": "adaptativos-18",
          "label": "Adaptativos Plus de 18 vías",
          "description": "Regulación eléctrica de los laterales, memoria y columna de dirección eléctrica.",
          "price": 3450,
          "standard": false,
          "sources": [
            "der-911",
            "regensburg"
          ]
        }
      ]
    },
    {
      "id": "tapizados",
      "title": "Tapizados",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "negro-serie",
          "label": "Negro de serie",
          "description": "Cuero granulado en el centro, laterales y apoyacabezas de los asientos delanteros de serie.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie"
          ],
          "swatch": "#252629"
        },
        {
          "id": "paquete-cuero",
          "label": "Paquete de cuero negro",
          "description": "Cuero liso en los asientos delanteros y la parte superior del tablero y las puertas.",
          "price": 1850,
          "standard": false,
          "sources": [
            "aschaffenburg"
          ],
          "swatch": "#252629"
        },
        {
          "id": "cuero-negro",
          "label": "Cuero negro",
          "description": "Interior de cuero en negro.",
          "price": 4200,
          "standard": false,
          "sources": [
            "der-911",
            "munich"
          ],
          "swatch": "#252629"
        },
        {
          "id": "cuero-negro-tiza",
          "label": "Cuero negro · costuras Tiza",
          "description": "Contraste en el tablero, los paneles de las puertas y las butacas.",
          "price": 4650,
          "standard": false,
          "sources": [
            "serie"
          ],
          "swatch": "#212226"
        },
        {
          "id": "cuero-pizarra",
          "label": "Cuero Gris Pizarra",
          "description": "Interior en cuero gris oscuro.",
          "price": 4200,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#50555b"
        },
        {
          "id": "cuero-grafito",
          "label": "Cuero Azul Grafito",
          "description": "Interior en cuero de color azul grafito.",
          "price": 4200,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#343f54"
        },
        {
          "id": "cuero-burdeos",
          "label": "Cuero Rojo Burdeos",
          "description": "Interior en cuero de color rojo burdeos.",
          "price": 4200,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#722233"
        },
        {
          "id": "negro-burdeos",
          "label": "Negro y Rojo Burdeos",
          "description": "Cuero bicolor con revestimiento de techo y alfombras negros.",
          "price": 4700,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#652435"
        },
        {
          "id": "negro-mojave",
          "label": "Negro y Beige Mojave",
          "description": "Cuero bicolor con revestimiento de techo y alfombras negros.",
          "price": 4700,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#b5a48e"
        },
        {
          "id": "pizarra-tiza",
          "label": "Gris Pizarra y Tiza",
          "description": "Cuero bicolor con costuras de contraste.",
          "price": 4700,
          "standard": false,
          "sources": [
            "der-911",
            "wuppertal"
          ],
          "swatch": "#c3bcaf"
        },
        {
          "id": "negro-island",
          "label": "Negro y Verde Island",
          "description": "Cuero bicolor con revestimiento de techo y alfombras negros.",
          "price": 4700,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#465f54"
        },
        {
          "id": "sport-tex",
          "label": "Sport-Tex negro · costuras Tiza",
          "description": "Paneles centrales de los asientos en Sport-Tex con cuero y costuras en contraste.",
          "price": 4900,
          "standard": false,
          "sources": [
            "regensburg"
          ],
          "swatch": "#292e32"
        },
        {
          "id": "club-trufa",
          "label": "Cuero Club Marrón Trufa",
          "description": "Tapizado en cuero Club de color marrón trufa.",
          "price": 5900,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#543e37"
        },
        {
          "id": "club-agave",
          "label": "Cuero Club Verde Agave",
          "description": "Tapizado en cuero Club de color verde agave.",
          "price": 5900,
          "standard": false,
          "sources": [
            "der-911"
          ],
          "swatch": "#474c3f"
        },
        {
          "id": "negro-ventilado",
          "label": "Cuero negro · ventilación",
          "description": "Combinación documentada en Múnich con butacas deportivas, calefacción y ventilación delanteras.",
          "standard": false,
          "price": 5600,
          "sources": [
            "munich"
          ],
          "includes": [
            "deportivos",
            "calefaccion"
          ],
          "swatch": "#212226"
        },
        {
          "id": "pizarra-ventilado",
          "label": "Pizarra y Tiza · ventilación",
          "description": "Combinación de Wuppertal con asientos eléctricos de 14 vías, calefacción y ventilación delanteras.",
          "standard": false,
          "price": 8380,
          "sources": [
            "wuppertal"
          ],
          "includes": [
            "electricos-14",
            "calefaccion"
          ],
          "swatch": "#b3b1aa"
        }
      ]
    },
    {
      "id": "molduras",
      "title": "Molduras",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "diamar",
          "label": "Diamar Darksilver",
          "description": "Acabado de serie en tablero, consola central y puertas.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie"
          ]
        },
        {
          "id": "aluminio",
          "label": "Aluminio cepillado",
          "description": "Paquete de molduras interiores en aluminio cepillado.",
          "price": 950,
          "standard": false,
          "sources": [
            "der-911",
            "wuppertal"
          ]
        },
        {
          "id": "paldao",
          "label": "Madera Paldao",
          "description": "Madera oscura de poro abierto. La veta varía en cada pieza.",
          "price": 1450,
          "standard": false,
          "sources": [
            "der-911"
          ]
        },
        {
          "id": "carbono",
          "label": "Carbono mate",
          "description": "Detalles de habitáculo en fibra de carbono mate.",
          "price": 1750,
          "standard": false,
          "sources": [
            "der-911"
          ]
        }
      ]
    },
    {
      "id": "volante",
      "title": "Volante",
      "kind": "interior",
      "mode": "single",
      "options": [
        {
          "id": "volante-deportivo",
          "label": "Deportivo multifunción",
          "description": "Aro de cuero liso, controles integrados y levas para el cambio PDK.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie",
            "der-911"
          ]
        },
        {
          "id": "volante-calefaccion",
          "label": "Deportivo calefaccionado",
          "description": "Volante deportivo multifunción con calefacción.",
          "price": 350,
          "standard": false,
          "sources": [
            "serie",
            "wuppertal"
          ]
        },
        {
          "id": "volante-gt",
          "label": "GT Sport en cuero",
          "description": "Diseño GT de cuero con apoyos para los pulgares.",
          "price": 550,
          "standard": false,
          "sources": [
            "der-911",
            "aschaffenburg",
            "munich"
          ]
        },
        {
          "id": "volante-race-tex",
          "label": "GT Sport en Race-Tex",
          "description": "Volante multifunción GT Sport revestido en Race-Tex.",
          "price": 820,
          "standard": false,
          "sources": [
            "regensburg"
          ]
        }
      ]
    },
    {
      "id": "interior",
      "title": "Detalles interiores",
      "kind": "interior",
      "mode": "multiple",
      "options": [
        {
          "id": "calefaccion",
          "label": "Asientos calefaccionados",
          "description": "Calefacción de los asientos delanteros. Las variantes con ventilación en Tapizados ya la incluyen.",
          "price": 490,
          "standard": false,
          "sources": [
            "serie",
            "regensburg",
            "munich",
            "wuppertal"
          ]
        },
        {
          "id": "luz-ambiental",
          "label": "Paquete de iluminación",
          "description": "Iluminación ambiental del habitáculo regulable en siete colores.",
          "price": 520,
          "standard": false,
          "sources": [
            "wuppertal",
            "opciones"
          ]
        },
        {
          "id": "ionizador",
          "label": "Ionizador",
          "description": "Ionización del aire de la climatización automática de dos zonas.",
          "price": 390,
          "standard": false,
          "sources": [
            "der-911"
          ]
        },
        {
          "id": "portaobjetos",
          "label": "Paquete portaobjetos",
          "description": "Espacios de guardado adicionales.",
          "price": 270,
          "standard": false,
          "sources": [
            "serie",
            "wuppertal"
          ]
        },
        {
          "id": "cinturones-tiza",
          "label": "Cinturones Tiza",
          "description": "Cinturones de seguridad en color Tiza.",
          "price": 570,
          "standard": false,
          "sources": [
            "wuppertal"
          ],
          "excludes": [
            "cinturones-rojos"
          ]
        },
        {
          "id": "cinturones-rojos",
          "label": "Cinturones Rojo Guardia",
          "description": "Cinturones de seguridad en rojo.",
          "price": 570,
          "standard": false,
          "sources": [
            "regensburg"
          ],
          "excludes": [
            "cinturones-tiza"
          ]
        },
        {
          "id": "tacometro-rojo",
          "label": "Tacómetro Rojo Guardia",
          "description": "Esfera del cuentavueltas central en rojo.",
          "price": 450,
          "standard": false,
          "sources": [
            "regensburg"
          ]
        },
        {
          "id": "selector-aluminio",
          "label": "Selector de aluminio",
          "description": "Selector de la caja PDK en aluminio.",
          "price": 690,
          "standard": false,
          "sources": [
            "regensburg"
          ]
        },
        {
          "id": "pedales-aluminio",
          "label": "Pedalera de aluminio",
          "description": "Pedales y reposapié en aluminio.",
          "price": 520,
          "standard": false,
          "sources": [
            "regensburg"
          ]
        },
        {
          "id": "parasoles-race-tex",
          "label": "Parasoles en Race-Tex",
          "description": "Revestimiento de los parasoles en Race-Tex.",
          "price": 560,
          "standard": false,
          "sources": [
            "regensburg"
          ]
        },
        {
          "id": "tapa-race-tex",
          "label": "Tapa de consola en Race-Tex",
          "description": "Escudo Porsche en la tapa del compartimento de la consola.",
          "price": 420,
          "standard": false,
          "sources": [
            "regensburg"
          ]
        }
      ]
    },
    {
      "id": "audio",
      "title": "Audio",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "sound-plus",
          "label": "Sound Package Plus",
          "description": "Ocho parlantes y 150 W de potencia total.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie",
            "der-911"
          ],
          "facts": [
            "PCM con pantalla táctil de 10,9″, Apple CarPlay y Android Auto",
            "Tacómetro central y dos pantallas de 7″"
          ]
        },
        {
          "id": "bose",
          "label": "BOSE Surround",
          "description": "Doce parlantes y 570 W de potencia total.",
          "price": 1600,
          "standard": false,
          "sources": [
            "der-911",
            "wuppertal"
          ]
        },
        {
          "id": "burmester",
          "label": "Burmester High-End Surround",
          "description": "Trece parlantes y 855 W de potencia total.",
          "price": 5800,
          "standard": false,
          "sources": [
            "der-911"
          ]
        }
      ]
    },
    {
      "id": "escape",
      "title": "Escape",
      "kind": "exterior",
      "mode": "single",
      "options": [
        {
          "id": "escape-serie",
          "label": "Escape de serie",
          "description": "Dos salidas individuales con terminación de acero inoxidable.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie"
          ]
        },
        {
          "id": "escape-plata",
          "label": "Escape deportivo · Plata",
          "description": "Sistema deportivo con salidas plateadas.",
          "price": 2980,
          "standard": false,
          "sources": [
            "der-911",
            "aschaffenburg",
            "tequipment"
          ]
        },
        {
          "id": "escape-negro",
          "label": "Escape deportivo · Negro",
          "description": "Sistema deportivo con salidas negras.",
          "price": 3100,
          "standard": false,
          "sources": [
            "regensburg",
            "tequipment"
          ]
        }
      ]
    },
    {
      "id": "rendimiento",
      "title": "Rendimiento",
      "kind": "packages",
      "mode": "multiple",
      "options": [
        {
          "id": "sport-chrono",
          "label": "Paquete Sport Chrono",
          "description": "Incluye cronómetro, selector de modos, Launch Control, Sport Response y aplicación Track Precision.",
          "price": 2900,
          "standard": false,
          "sources": [
            "der-911",
            "regensburg",
            "aschaffenburg"
          ],
          "facts": [
            "Aceleración de 0 a 100 km/h en 4,0 s con Launch Control, frente a 4,2 s de serie.",
            "Incluye indicación de temperatura de neumáticos y modo PSM Sport."
          ]
        },
        {
          "id": "crono-rojo",
          "label": "Cronómetro Rojo Guardia",
          "description": "Esfera roja para el cronómetro del paquete Sport Chrono.",
          "price": 450,
          "standard": false,
          "sources": [
            "regensburg",
            "der-911"
          ],
          "requires": [
            "sport-chrono"
          ]
        },
        {
          "id": "direccion-plus",
          "label": "Dirección Plus",
          "description": "Asistencia de dirección Servolenkung Plus.",
          "price": 340,
          "standard": false,
          "sources": [
            "serie",
            "wuppertal"
          ]
        },
        {
          "id": "smartlift",
          "label": "Elevación delantera Smartlift",
          "description": "Permite elevar el frente unos 40 mm y memorizar ubicaciones frecuentes.",
          "price": 3200,
          "standard": false,
          "sources": [
            "der-911",
            "opciones"
          ]
        },
        {
          "id": "tanque-90",
          "label": "Tanque de 90 litros",
          "description": "El depósito de 90 litros reemplaza al de 64 litros de serie.",
          "price": 280,
          "standard": false,
          "sources": [
            "serie",
            "regensburg",
            "der-911"
          ]
        },
        {
          "id": "sellador",
          "label": "Kit para neumáticos",
          "description": "Sellador de neumáticos con compresor eléctrico.",
          "price": 120,
          "standard": false,
          "sources": [
            "aschaffenburg"
          ]
        }
      ]
    },
    {
      "id": "estacionamiento",
      "title": "Estacionamiento",
      "kind": "equipment",
      "mode": "single",
      "options": [
        {
          "id": "parkassist",
          "label": "ParkAssist",
          "description": "Sensores de estacionamiento delanteros y traseros.",
          "price": 0,
          "standard": true,
          "sources": [
            "serie"
          ]
        },
        {
          "id": "camara",
          "label": "ParkAssist con cámara",
          "description": "Asistencia delantera y trasera con cámara de retroceso.",
          "price": 870,
          "standard": false,
          "sources": [
            "serie",
            "der-911"
          ]
        },
        {
          "id": "surround",
          "label": "Surround View",
          "description": "Integra la cámara trasera y otras tres para ofrecer una vista de 360°.",
          "price": 1750,
          "standard": false,
          "sources": [
            "der-911"
          ]
        }
      ]
    },
    {
      "id": "asistencia",
      "title": "Asistencias",
      "kind": "equipment",
      "mode": "multiple",
      "options": [
        {
          "id": "crucero-adaptativo",
          "label": "Crucero adaptativo",
          "description": "Control de velocidad con regulación de distancia.",
          "price": 1850,
          "standard": false,
          "sources": [
            "der-911",
            "serie"
          ]
        },
        {
          "id": "innodrive",
          "label": "Porsche InnoDrive",
          "description": "Integra el crucero adaptativo y el guiado activo de carril. Ajusta la marcha según el recorrido.",
          "price": 3370,
          "standard": false,
          "sources": [
            "der-911",
            "opciones"
          ],
          "includes": [
            "crucero-adaptativo"
          ]
        },
        {
          "id": "cambio-carril",
          "label": "Cambio de carril",
          "description": "Asistente de cambio de carril con vigilancia del ángulo muerto.",
          "price": 1120,
          "standard": false,
          "sources": [
            "aschaffenburg",
            "der-911"
          ]
        },
        {
          "id": "mantenimiento-carril",
          "label": "Mantenimiento de carril",
          "description": "Asistente de mantenimiento de carril con reconocimiento de señales.",
          "price": 1200,
          "standard": false,
          "sources": [
            "serie",
            "der-911"
          ]
        },
        {
          "id": "vision-nocturna",
          "label": "Visión nocturna",
          "description": "Asistencia con cámara infrarroja para detectar peatones y animales grandes.",
          "price": 2950,
          "standard": false,
          "sources": [
            "der-911"
          ]
        }
      ]
    }
  ],
  "visuals": {}
}
`,Dl={"porsche-911":{reference:`911 Carrera Coupé PDK (992.1)`,source:`https://newsroom.porsche.com/en_AU/2019/products/porsche-911-carrera-coupe-cabriolet-eighth-generation-18248.html`,description:`El seis cilindros bóxer va detrás del eje trasero. En este Carrera, dos turbos lo llevan a 385 CV y la caja PDK reparte sus ocho marchas entre aceleraciones cortas y cruceros de ruta.`,engine:`3.0 bóxer biturbo de seis cilindros`,fuel:`Nafta`,power:385,transmission:`Automática PDK de 8 marchas`,drive:`Trasera`,performance:[{label:`Par máximo`,value:`450 Nm entre 1.950 y 5.000 rpm`}],technology:[{label:`Pantalla central`,value:`Táctil de 10,9 pulgadas`},{label:`Asistencia en piso mojado`,value:`Porsche Wet Mode`}]},"audi-rs3":{reference:`Sedán 2.5 TFSI quattro (8Y)`,source:`https://www.audi-mediacenter.com/en/high-performance-redefined-audi-rs-3-sportback-and-rs-3-sedan-2021-14310`,description:`El cinco cilindros turbo distingue al RS 3 por su sonido y por la forma en que entrega el par. El sistema RS Torque Splitter puede repartir el empuje entre las dos ruedas traseras al salir de una curva.`,engine:`2.5 TFSI turbo de cinco cilindros`,fuel:`Nafta`,power:400,transmission:`Automática S tronic de 7 marchas`,drive:`Integral quattro`,performance:[{label:`Par máximo`,value:`500 Nm`},{label:`0 a 100 km/h`,value:`3,8 segundos`}],exterior:[{label:`Iluminación`,value:`Faros LED. Matrix LED opcionales`}],technology:[{label:`Instrumental`,value:`Audi virtual cockpit plus de 12,3 pulgadas`}]},"mercedes-a200":{reference:`Progressive Hatchback 7G-DCT (W177)`,source:`https://media.mercedes-benz.com/en/article/46d77873-b7d6-4e3f-b0ab-48d0c58f10c3`,description:`Este Clase A combina un motor turbo transversal y una caja de doble embrague. A carga parcial puede desactivar dos de sus cuatro cilindros para reducir el consumo.`,engine:`1.33 M 282 turbo de cuatro cilindros`,fuel:`Nafta`,power:163,transmission:`Automática 7G-DCT de 7 marchas`,drive:`Delantera`,performance:[{label:`Par máximo`,value:`250 Nm`}],technology:[{label:`Motor`,value:`Desactivación de cilindros a carga parcial`},{label:`Alimentación`,value:`Inyección directa`}]},"bmw-x2":{reference:`X2 sDrive20i M Sport (F39)`,source:`https://www.press.bmwgroup.com/global/article/attachment/T0275174EN/442040#page=4`,description:`La primera generación del X2 combina el portón y las cinco puertas de un SUV compacto con una línea de techo baja. En la variante sDrive20i, el cuatro cilindros turbo entrega 280 Nm al eje delantero.`,engine:`2.0 TwinPower Turbo de cuatro cilindros`,fuel:`Nafta`,power:192,transmission:`Automática Steptronic de 7 marchas`,drive:`Delantera`,performance:[{label:`Par máximo`,value:`280 Nm`}],dimensions:[{label:`Baúl`,value:`470 litros`}]},"bmw-serie-1":{reference:`118i M Sport Steptronic (F40)`,source:`https://www.press.bmwgroup.com/global/article/attachment/T0296071EN/441777#page=1`,description:`El 118i de tercera generación lleva el motor por delante del habitáculo y transmite la potencia a las ruedas delanteras. En la configuración Steptronic, su tres cilindros turbo trabaja con una caja de doble embrague.`,engine:`1.5 TwinPower Turbo de tres cilindros`,fuel:`Nafta`,power:140,transmission:`Automática Steptronic de 7 marchas`,drive:`Delantera`,tractionControl:!0,performance:[{label:`Par máximo`,value:`220 Nm`}],dimensions:[{label:`Baúl`,value:`380 litros`},{label:`Distancia entre ejes`,value:`2.670 mm`}]}},Ol={"lexus-ls300h":{version:null,reference:`Versión pendiente de identificación`,source:`https://pressroom.lexus.com/whats-new-for-2022/`,description:`La ilustración muestra una berlina Lexus con la parrilla en forma de huso. La placa dice «LS 300h». La documentación de Lexus distingue el LS 500h del ES 300h, por lo que la versión de la imagen queda pendiente de identificación.`},"ford-mustang":{version:`GT Performance`,reference:`GT Performance 5.0 V8`,source:`https://www.ford.com.ar/autos/mustang/gt-performance/`,description:`El Mustang de séptima generación conserva el V8 Coyote atmosférico y la tracción trasera. La versión GT Performance de Ford Argentina combina suspensión adaptativa y una caja de diez marchas con levas.`,engine:`5.0 Coyote V8 atmosférico`,fuel:`Nafta`,power:492,transmission:`Automática de 10 marchas`,drive:`Trasera`,performance:[{label:`Par máximo`,value:`567 Nm`},{label:`0 a 100 km/h`,value:`4,3 segundos`}],technology:[{label:`Suspensión`,value:`Adaptativa MagneRide`},{label:`Multimedia`,value:`SYNC 4 con pantalla de 13,2 pulgadas`}]},"alfa-stelvio":{reference:`Veloce 2.0 Turbo Q4`,source:`https://www.media.stellantis.com/gr-el/alfa-romeo/press/h-alfa-romeo-stelvio-prices-2021`,description:`En el Stelvio Veloce, el cuatro cilindros turbo se combina con una caja automática de ocho marchas y tracción integral Q4.`,engine:`2.0 turbo de cuatro cilindros`,fuel:`Nafta`,power:280,transmission:`Automática de 8 marchas`,drive:`Integral Q4`,performance:[{label:`Par máximo`,value:`400 Nm`},{label:`0 a 100 km/h`,value:`5,7 segundos`}]},"ds-4":{reference:`Performance Line 215 AT8`,source:`https://www.media.stellantis.com/uploads/ar/attachment/ft_ds4-62fe67d154450.pdf`,description:`En la versión Performance Line para Argentina, el DS 4 combina tapizado de Alcantara y cuero con una pantalla central de 10 pulgadas y climatización automática de dos zonas.`,engine:`1.6 naftero de 1.598 cm³`,fuel:`Nafta`,power:215,transmission:`Automática de 8 marchas`,tractionControl:!0,steering:`Eléctrica variable`,performance:[{label:`Par máximo`,value:`300 Nm`},{label:`0 a 100 km/h`,value:`8,7 segundos`}],safety:[{label:`Frenado automático`,value:`Active Safety Brake`},{label:`Airbags`,value:`6`}]},"jeep-compass":{reference:`Limited T270 AT6 4×2`,source:`https://www.media.stellantis.com/uploads/ar/attachment/jeepcompassft-665493aa5f68c.pdf`,description:`El Compass Limited para Argentina combina el motor T270 con una caja automática y tracción delantera. El equipamiento incluye techo panorámico y control crucero adaptativo.`,engine:`1.3 T270 turbo de cuatro cilindros`,fuel:`Nafta`,power:175,transmission:`Automática AT6 de 6 marchas`,drive:`Delantera`,tractionControl:!0,steering:`Eléctrica`,seats:5,performance:[{label:`Par máximo`,value:`270 Nm`}],safety:[{label:`Punto ciego`,value:`Detector con alerta de tráfico cruzado`}],technology:[{label:`Multimedia`,value:`Uconnect de 10,1 pulgadas`}]}},kl={...Dl,...Ol},Al=[[`porsche-911`,`porsche`,`911`,`Coupé`,`Plateado`,`Carrera`,2,2022,23800,178500],[`audi-rs3`,`audi`,`RS 3`,`Berlina`,`Gris grafito`,`Sedán quattro`,4,2023,19500,94500],[`mercedes-a200`,`mercedes-benz`,`A 200`,`Compacto`,`Blanco`,`Progressive`,5,2021,38600,36500],[`bmw-x2`,`bmw`,`X2`,`SUV`,`Azul`,`sDrive20i M Sport`,5,2020,49700,42e3],[`lexus-ls300h`,`lexus`,`LS 300h`,`Berlina`,`Gris`,null,4,2021,34200,59500],[`ford-mustang`,`ford`,`Mustang`,`Coupé`,`Azul`,`GT Performance`,2,2025,7600,89500],[`alfa-stelvio`,`alfa-romeo`,`Stelvio`,`SUV`,`Rojo`,`Veloce`,5,2021,31500,53e3],[`bmw-serie-1`,`bmw`,`Serie 1`,`Compacto`,`Azul oscuro`,`118i M Sport`,5,2020,46500,33e3],[`ds-4`,`ds`,`DS 4`,`Compacto`,`Gris`,`Performance Line`,5,2023,25700,39e3],[`jeep-compass`,`jeep`,`Compass`,`SUV`,`Blanco`,`Limited`,5,2024,18400,34e3]].map(([e,t,n,r,i,a,o,s,c,l])=>({id:e,brand:t,name:n,category:r,color:i,version:a,doors:o,demo:!0,year:s,mileage:c,price:l,currency:`USD`,...kl[e]})),jl=e=>`./media/${e}`,Ml=[[`porsche`,`Porsche`,`porsche.svg`],[`lexus`,`Lexus`,`lexus.svg`],[`mercedes-benz`,`Mercedes-Benz`,`mercedes-benz.svg`],[`alfa-romeo`,`Alfa Romeo`,`alfa-romeo.svg`],[`bmw`,`BMW`,`bmw.svg`],[`volvo`,`Volvo`,`volvo.svg`],[`ds`,`DS Automobiles`,`ds.svg`],[`audi`,`Audi`,`audi.svg`],[`jeep`,`Jeep`,`jeep.svg`],[`ford`,`Ford`,`ford.svg`],[`toyota`,`Toyota`,`toyota.svg`],[`volkswagen`,`Volkswagen`,`volkswagen.svg`]].map(([e,t,n])=>({id:e,name:t,logo:n&&jl(`brands/`+n)})),Nl=new Map(Object.entries(Object.assign({"../shared/configurators/alfa-stelvio.json":_l,"../shared/configurators/audi-rs3.json":vl,"../shared/configurators/bmw-serie-1.json":yl,"../shared/configurators/bmw-x2.json":bl,"../shared/configurators/ds-4.json":xl,"../shared/configurators/ford-mustang.json":Sl,"../shared/configurators/jeep-compass.json":Cl,"../shared/configurators/mercedes-a200-progressive.json":wl,"../shared/configurators/mercedes-a200.json":Tl,"../shared/configurators/porsche-911.json":El})).map(([e,t])=>[e.split(`/`).pop().slice(0,-5),t]));function Pl(e){let t=Nl.get(e);if(typeof t!=`string`)return t;let n=JSON.parse(t);return Nl.set(e,n),n}var Fl=e=>`#autos/ficha/`+encodeURIComponent(e)+`/configurar`,Il=Al.map(e=>{let{id:t,brand:n,name:r}=e;return{...e,condition:`new`,mileage:0,configuratorUrl:Nl.has(t)?Fl(t):null,images:[{src:jl(`catalog/studio/`+t+`-1600.webp`),small:jl(`catalog/studio/`+t+`-800.webp`),width:1600,height:800,alt:Ml.find(e=>e.id===n).name+` `+r+`, vista de tres cuartos.`}]}}),Ll=`mercedes-a200-progressive`,Rl=Pl(Ll);Il.push({id:Ll,brand:`mercedes-benz`,name:`A 200`,version:Rl.version,condition:`new`,year:Rl.year,mileage:0,category:`Compacto`,demo:!0,currency:Rl.currency,price:Rl.basePrice,doors:5,images:[],description:`Configuración de demostración del hatchback argentino.`,configuratorUrl:Fl(Ll)});var zl=!!document.querySelector(`meta[name="carsmotion-inventory"][content="connected"]`)||location.protocol!==`file:`&&![`localhost`,`127.0.0.1`,`[::1]`,``].includes(location.hostname);async function Bl(e,t){let n=await fetch(`/api/public/`+e,{signal:t,cache:`no-store`,credentials:`omit`});if(!n.ok){let e=Error(`No se pudo cargar el inventario.`);throw e.status=n.status,e}return n.json()}async function Vl(e){return(await Bl(`brands`,e)).map(e=>({...e,logo:e.logo||Ml.find(t=>t.id===e.id)?.logo}))}async function Hl(e){let t=new Map;for(let n=1;;n++){let r=await Bl(`vehicles?limit=100&page=`+n,e);for(let e of r.items)t.set(e.id,e);if(r.items.length<r.limit||n*r.limit>=r.total)return[...t.values()]}}function Ul(e){if(!e.offer)return``;if(!(Number.isFinite(e.price)&&Number.isFinite(e.previousPrice)&&e.previousPrice>e.price))return`Oferta`;let t=Math.floor(100*(e.previousPrice-e.price)/e.previousPrice);return t?`Oferta · `+t+`% de descuento`:`Oferta`}function Wl(e,t){return t+` `+e.toLocaleString(`es-AR`,{maximumFractionDigits:2})}function Gl(e,t,n){let r=document.querySelector(`#seleccion`),i=r.querySelector(`.vehicle-grid`),a=r.querySelector(`.filter-bar`),o=r.querySelector(`.selection-footer p`),s=document.querySelector(`#menu-brands`),c=document.querySelector(`.footer [data-whatsapp]`);r.querySelector(`.section-heading p`).hidden=!0,r.querySelector(`h2`).textContent=`Selección destacada`,i.replaceChildren(),a.replaceChildren(),o.textContent=`Cargando selección…`;let l;function u(e){let n=e.map(e=>{let t=document.createElement(`a`);t.className=`vehicle-tile inventory-tile`,t.href=`#autos/ficha/`+e.id,t.dataset.category=e.category||``,t.innerHTML=`<span class="tile-media"><span class="tile-expand" aria-hidden="true">↗</span></span><span class="tile-caption"><span></span><span></span></span>`;let n=t.querySelector(`.tile-media`),r=e.images[0];if(r){let e=document.createElement(`img`);e.loading=`lazy`,e.src=r.small,e.alt=r.alt,n.prepend(e)}else{let e=document.createElement(`span`);e.className=`cm-photo-empty`,e.textContent=`Sin imagen`,n.prepend(e)}return t.querySelector(`.tile-caption span`).textContent=e.brandName+` `+e.name,t.querySelector(`.tile-caption span:last-child`).textContent=e.version||``,t});i.replaceChildren(...n);let r=[...new Set(e.map(e=>e.category).filter(Boolean))];if(a.replaceChildren(),r.length>1)for(let e of[null,...r]){let r=document.createElement(`button`);r.type=`button`,r.className=e?`filter`:`filter active`,r.textContent=e||`Todos`,r.setAttribute(`aria-pressed`,String(!e)),r.onclick=()=>{for(let e of a.children)e.classList.toggle(`active`,e===r),e.setAttribute(`aria-pressed`,String(e===r));for(let t of n)t.hidden=!!(e&&t.dataset.category!==e);t()},a.append(r)}o.textContent=e.length?``:`Todavía no hay destacados publicados.`,t()}function d(e){n(e),s.replaceChildren();for(let t of e){let e=document.createElement(`a`);e.href=`#autos/`+t.id;let n=document.createElement(`span`);n.className=`motion-underline`,n.textContent=t.name,e.append(n),s.append(e)}}function f(e){let t=e.whatsapp||e.branches?.find(e=>e.whatsapp)?.whatsapp;return t?(c.href=`https://wa.me/`+t.slice(1),c.removeAttribute(`aria-disabled`),c.querySelector(`small`).textContent=``):(c.removeAttribute(`href`),c.setAttribute(`aria-disabled`,`true`),c.querySelector(`small`).textContent=`Sin configurar`),c.getAttribute(`href`)}async function p(){l?.abort(),l=new AbortController;let e=l.signal;await Promise.allSettled([Bl(`vehicles?featured=true&limit=6`,e).then(e=>u(e.items)).catch(()=>{e.aborted||(u([]),o.textContent=`No se pudo cargar la selección.`)}),Vl(e).then(d).catch(()=>{e.aborted||d([])}),Bl(`contact`,e).then(f).catch(()=>{e.aborted||f({})})])}return e.addEventListener(`abort`,()=>l?.abort(),{once:!0}),{refresh:p,async contact(){return f(await Bl(`contact`,e))}}}function Kl(e,t,n){let r=new IntersectionObserver(e=>{let t=0;for(let n of e){if(!n.isIntersecting)continue;let e=n.target;e.style.setProperty(`--arrival-delay`,t++*45+`ms`),e.classList.add(`is-arriving`),r.unobserve(e)}},{threshold:.2});t.addEventListener(`abort`,()=>r.disconnect(),{once:!0});let i;return function(t){let a=[];for(let e of Ml){let n=t.find(t=>t.id===e.id)||t.find(t=>t.name.trim().toLowerCase()===e.name.toLowerCase());n&&a.push({emblem:e,brand:n})}let o=JSON.stringify(a.map(({emblem:e,brand:t})=>[e.id,t.id]));o!==i&&(i=o,r.disconnect(),e.style.setProperty(`--brand-count`,String(a.length||1)),e.replaceChildren(...a.map(({emblem:e,brand:t})=>{let n=document.createElement(`a`);n.href=`#autos/`+encodeURIComponent(t.id),n.dataset.page=t.id,n.dataset.emblem=e.id,n.className=`brand-button`,n.setAttribute(`aria-label`,`Ver autos `+e.name);let i=document.createElement(`img`);return i.src=e.logo,i.alt=``,n.append(i),r.observe(n),n})),e.closest(`.brand-strip`).hidden=a.length===0,n())}}function ql(e,t={}){return J.from(e,{y:34,opacity:0,duration:.85,ease:`power3.out`,...t})}function Jl(e=document){let t=`.pill-button, .nav-contact, .filter, .footer-up, .dialog-close, [data-motion-round], [data-motion-icon]`;for(let n of e.querySelectorAll(t+`, `+`.navigation > :not(.nav-contact), .text-link, .footer-links > :not(#motion-toggle), [data-motion-plain]`)){let e=n.matches(t);n.classList.toggle(`roll-button`,e);for(let t of Array.from(n.childNodes)){if(t.nodeType!==Node.TEXT_NODE||!t.textContent.trim())continue;let n=document.createElement(`span`);if(n.className=e?`roll-label`:`motion-underline`,t.replaceWith(n),!e){n.append(t);continue}let r=document.createElement(`span`);r.className=`roll-line`;let i=document.createElement(`span`);i.className=`roll-echo`,i.setAttribute(`aria-hidden`,`true`),i.dataset.copy=t.textContent.trim(),r.append(t,i),n.append(r)}}}var Yl={offer:`En oferta`,singleOwner:`Único dueño`,condition:`Condición`,brand:`Marca`,name:`Modelo`,category:`Carrocería`,version:`Versión`,priceMin:`Precio mínimo`,priceMax:`Precio máximo`,yearMin:`Año desde`,yearMax:`Año hasta`,mileageMin:`Kilómetros desde`,mileageMax:`Kilómetros hasta`,fuel:`Combustible`,tractionControl:`Control de tracción`,doors:`Puertas`,transmission:`Transmisión`,steering:`Dirección`},Xl={priceMin:`price`,priceMax:`price`,yearMin:`year`,yearMax:`year`,mileageMin:`mileage`,mileageMax:`mileage`},Zl={new:`Nuevo (0 km)`,used:`Usado`},Ql=new Intl.Collator(`es-AR`,{numeric:!0,sensitivity:`base`}),$l=e=>String(e??``).normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).toLowerCase().trim(),eu=e=>e!=null&&e!==``&&(typeof e!=`number`||Number.isFinite(e)),tu=e=>[`ARS`,`USD`].includes(e.currency)&&Number.isFinite(e.price)&&e.price>=0;function nu(e,t,n){return e===`brand`?n.get(t)||t:e===`condition`?Zl[t]:t===`true`?`Sí`:t===`false`?`No`:e.startsWith(`mileage`)?Number(t).toLocaleString(`es-AR`)+` km`:String(t)}function ru(e,t,n){return Object.entries(t).every(([t,r])=>{let i=Xl[t];if(i){if(i===`price`&&(!tu(e)||e.currency!==n))return!1;let a=e[i];return Number.isFinite(a)&&(t.endsWith(`Min`)?a>=Number(r):a<=Number(r))}return t===`singleOwner`&&e.condition!==`used`?!1:eu(e[t])&&String(e[t])===r})}var iu={heart:`<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>`,search:`<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>`,"sliders-horizontal":`<path d="M10 5H3"/><path d="M12 19H3"/><path d="M14 3v4"/><path d="M16 17v4"/><path d="M21 12h-9"/><path d="M21 19h-5"/><path d="M21 5h-7"/><path d="M8 10v4"/><path d="M8 12H3"/>`,"arrow-up-right":`<path d="M7 7h10v10"/><path d="M7 17 17 7"/>`,"arrow-right":`<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>`,"chevron-left":`<path d="m15 18-6-6 6-6"/>`,"chevron-right":`<path d="m9 18 6-6-6-6"/>`,x:`<path d="M18 6 6 18"/><path d="m6 6 12 12"/>`,"chevron-down":`<path d="m6 9 6 6 6-6"/>`,"arrow-left":`<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>`,check:`<path d="M20 6 9 17l-5-5"/>`,expand:`<path d="m15 15 6 6"/><path d="m15 9 6-6"/><path d="M21 16v5h-5"/><path d="M21 8V3h-5"/><path d="M3 16v5h5"/><path d="m3 21 6-6"/><path d="M3 8V3h5"/><path d="M9 9 3 3"/>`,"layout-grid":`<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>`};function au(e){return`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iu[e]}</svg>`}var ou=[`mercedes-a200-progressive`,`porsche-911`,`ford-mustang`],su={"mercedes-a200":`El carácter del Clase A, en formato compacto.`,"porsche-911":`La silueta del Carrera. El carácter de un bóxer.`,"ford-mustang":`La presencia de un gran turismo americano.`};function cu(e,t,n){let r=e.filter(e=>e.images?.[0]?.src||e.configuratorUrl),i=n&&(r.find(e=>e.id===ou[0]&&e.condition===`new`&&e.configuratorUrl)||r.find(e=>e.configuratorUrl&&e.condition===`new`&&t(e).toLowerCase().includes(`mercedes`)&&/^a\s*200\b/i.test(e.name)&&/progressive/i.test(e.version||``))),a=n?r.filter(e=>e.featured&&e!==i):[];return(n?[...new Set([i,...a,...r].filter(Boolean))].slice(0,3):ou.map(e=>Il.find(t=>t.id===e))).map(e=>{let r=Il.includes(e),i=r?Ml.find(t=>t.id===e.brand).name:t(e);return{photo:e.images?.[0],configurator:e.condition===`new`&&e.configuratorUrl,cutout:r,brand:i,model:[e.name,e.version].filter(Boolean).join(` `),text:su[e.id]||e.category||``,href:`#autos/`+(n&&r?`referencia/`:`ficha/`)+encodeURIComponent(e.id),specs:[[`Potencia`,e.power?e.power+` CV`:``],[`Tracción`,e.drive],[`Transmisión`,e.transmission?.includes(`7G-DCT`)?`7G-DCT`:e.transmission],[`Carrocería`,e.category],[`Puertas`,e.doors]].filter(([,e])=>e).slice(0,3)}})}function lu(e,t,n,r,i){let a=cu(n,r,i),o=e.querySelector(`.cm-hero`);o.innerHTML=`
    <h1 class="cm-title" tabindex="-1">MÁS VENDIDOS</h1>
    <div class="cm-scene"></div>
    <div class="cm-hero-content">
      <div class="cm-identity"><p class="cm-show-brand"></p><h2 class="cm-show-model"></h2><p class="cm-show-caption"></p></div>
      <div class="cm-hero-actions"><a class="pill-button button-dark cm-config">Configurar ${au(`arrow-right`)}</a>
        <a class="text-link cm-feature-model">Ver ficha técnica ${au(`arrow-up-right`)}</a></div>
    </div>
    <dl class="cm-show-specs"></dl>`;let s=e=>o.querySelector(e),c=s(`.cm-scene`),l=a.map(({photo:e,cutout:t},n)=>{let r=document.createElement(`picture`);if(r.className=t?`cm-slide cm-slide-cutout`:`cm-slide`,r.dataset.visible=String(n===0),!e){let e=Ml.find(e=>e.name===a[n].brand)?.logo;if(e){let t=document.createElement(`img`);t.className=`cm-brand-preview`,t.src=e,t.alt=``,r.append(t)}return c.append(r),r}let i=document.createElement(`source`);i.media=`(max-width:600px)`,i.srcset=e.small||e.src;let o=document.createElement(`img`);return o.alt=e.alt||``,o.src=e.src,r.append(i,o),c.append(r),r}),u=s(`.cm-show-specs`);function d(e){let t=a[e];s(`.cm-show-brand`).textContent=t.brand,s(`.cm-show-model`).textContent=t.model,s(`.cm-show-caption`).textContent=t.text,s(`.cm-feature-model`).href=t.href;let n=s(`.cm-config`);n.hidden=!t.configurator,t.configurator?n.href=t.configurator:n.removeAttribute(`href`),u.replaceChildren(...t.specs.map(([e,t])=>{let n=document.createElement(`div`),r=document.createElement(`dt`),i=document.createElement(`dd`);return r.textContent=e,i.textContent=t,n.append(r,i),n}))}if(a.length)d(0);else return o.innerHTML=`<h1 class="cm-title" tabindex="-1">Autos</h1>`,{show(){},hide(){},destroy(){}};let f=matchMedia(`(prefers-reduced-motion: reduce)`),p=()=>f.matches||document.documentElement.classList.contains(`motion-paused`),m=0,h,g,_,v=!1,y=new Set;function b(){clearTimeout(h),a.length>1&&!p()&&!e.hidden&&v&&!document.hidden&&!S.matches(`:focus-within, :hover`)&&(h=setTimeout(()=>x(1),3800))}function x(e,t=!0){g?.progress(1).kill();let n=l[m];m=(m+e+a.length)%a.length;let r=l[m];r.dataset.visible=`true`,d(m),p()||!t?n.dataset.visible=`false`:(g=J.timeline({onComplete:()=>{n.dataset.visible=`false`,J.set([n,r],{clearProps:`transform,opacity`})}}),g.to(n,{xPercent:9,opacity:0,duration:.2,ease:`power2.in`},0),g.fromTo(r,{xPercent:-16,opacity:0},{xPercent:0,opacity:1,duration:.4,ease:`power3.out`},.05),g.fromTo([s(`.cm-identity`),...u.children],{y:8,opacity:0},{y:0,opacity:1,stagger:.035,duration:.3,ease:`power3.out`,clearProps:`opacity,transform`},.04)),b()}let S=s(`.cm-hero-actions`);S.addEventListener(`pointerenter`,b),S.addEventListener(`pointerleave`,b),o.addEventListener(`focusin`,b),o.addEventListener(`focusout`,()=>queueMicrotask(b));let C=new IntersectionObserver(([e])=>{v=e.isIntersecting,b()});C.observe(o);let w=new IntersectionObserver(e=>{for(let t of e){if(!t.isIntersecting||(w.unobserve(t.target),p()))continue;let e=ql(t.target.firstElementChild,{clearProps:`opacity,transform`,onComplete:()=>y.delete(e)});y.add(e)}},{threshold:.14});for(let e of t.values())w.observe(e);function T(){if(p()){g?.progress(1),_?.progress(1);for(let e of y)e.progress(1)}b()}let E=new MutationObserver(T);return E.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]}),f.addEventListener(`change`,T),document.addEventListener(`visibilitychange`,b),{show(e){e&&m!==0&&x(-m,!1),l.length&&e&&!p()&&(_=J.from(l[m],{xPercent:-9,opacity:0,duration:.62,ease:`power3.out`,clearProps:`opacity,transform`})),b()},hide(){clearTimeout(h),g?.progress(1).kill(),_?.progress(1).kill()},destroy(){this.hide();for(let e of y)e.progress(1).kill();w.disconnect(),C.disconnect(),E.disconnect(),f.removeEventListener(`change`,T),document.removeEventListener(`visibilitychange`,b)}}}function uu(e,t,n){let r=document.createElement(e);return r.className=t,n&&(r.textContent=n),r}function du(e,t){let n=e.images?.[0],r=uu(`article`,`catalog-card`);r.dataset.id=e.id;let i=uu(`a`,`cm-card-link`);i.href=`#autos/ficha/`+e.id,i.setAttribute(`aria-label`,`Ver ficha de `+t+` `+e.name);let a=uu(`div`,`cm-card-frame`);if(n){let e=uu(`img`,`cm-photo`);e.src=n.small||n.src,e.srcset=(n.small||n.src)+` 800w, `+n.src+` 1600w`,e.sizes=`(min-width: 1450px) 22vw, (min-width: 901px) 32vw, (min-width: 620px) 45vw, 95vw`,e.alt=n.alt,e.loading=`lazy`,e.decoding=`async`,e.style.objectPosition=n.position||`50% 50%`,a.append(e)}else a.append(uu(`span`,`cm-photo-empty`,`Sin imagen`));let o=uu(`div`,`cm-card-info`);o.append(uu(`p`,`cm-maker`,t),uu(`h3`,`cm-model`,e.name)),e.version&&o.append(uu(`p`,`cm-version`,e.version));let s=[e.transmission||(e.demo?`Transmisión a confirmar`:``),e.doors&&e.doors+` puertas`].filter(Boolean).join(` · `);if(s&&o.append(uu(`p`,`cm-category`,s)),!e.demo){let t=[e.year,e.condition===`used`&&Number.isFinite(e.mileage)&&e.mileage.toLocaleString(`es-AR`)+` km`,e.availability===`out_of_stock`&&e.availabilityLabel].filter(Boolean);t.length&&o.append(uu(`p`,`cm-category`,t.join(` · `))),tu(e)&&o.append(uu(`strong`,`cm-unit-price`,Wl(e.price,e.currency)+(e.priceIllustrative?` · Demo`:``))),e.offer&&o.append(uu(`span`,`cm-offer`,Ul(e)))}if(i.append(a,o),r.append(i),e.condition===`new`&&e.configuratorUrl){let n=uu(`a`,`cm-card-config text-link`,`Configurar`);n.href=`#autos/ficha/`+encodeURIComponent(e.id)+`/configurar`,n.setAttribute(`aria-label`,`Configurar `+[t,e.name,e.version,e.year].filter(Boolean).join(` `)),n.insertAdjacentHTML(`beforeend`,au(`arrow-right`)),r.append(n)}return r}function fu(e,{navigateBrand:t,brands:n,vehicles:r,connected:i,initialState:a}){let o=new Map(n.map(e=>[e.id,e.name])),s=e=>e.brandName||o.get(e.brand)||e.brand,c=e=>s(e)+` `+e.name,l={...a?.filters},u,d=matchMedia(`(max-width: 900px)`);e.innerHTML=`
    <header class="cm-hero"></header>
    <div class="cm-content"><div class="cm-layout">
      <section class="cm-results" aria-labelledby="cm-models">
        <header class="cm-result-head"><div><h2 id="cm-models">Modelos</h2><span class="cm-count" role="status"></span></div>
          <label class="cm-order"><span>Ordenar por</span><select id="catalog-order"><option value="featured">Destacados</option><option value="asc">Marca A–Z</option><option value="desc">Marca Z–A</option></select></label>
        </header>
        <div class="cm-search-row">
          <label class="cm-search">${au(`search`)}<span class="sr-only">Buscar marca o modelo</span><input type="search" placeholder="Buscar marca o modelo" autocomplete="off"></label>
          <button type="button" class="cm-open-filters cm-filter-open pill-button button-dark" aria-haspopup="dialog" aria-controls="cm-dialog">${au(`sliders-horizontal`)} Filtrar <span data-filter-count>0</span></button>
        </div>
        <div class="cm-active cm-chips" role="group" aria-label="Filtros activos" hidden><button type="button" class="cm-clear text-link">Limpiar filtros</button></div>
        <div class="cm-grid"></div>
        <div class="catalog-empty" hidden><h3></h3><p></p><button class="pill-button button-dark" type="button" data-catalog-reset>Ver todos los modelos ${au(`arrow-right`)}</button></div>
      </section>
      <aside class="cm-sidebar" aria-label="Filtrar catálogo"><div class="cm-filter-panel">
        <div class="cm-panel-head"><h2 id="cm-filter-title">Filtros</h2>
          <button type="button" data-motion-icon class="cm-close-filters button-light" aria-label="Cerrar filtros">${au(`x`)}</button></div>
        <div class="cm-filter-groups"></div>
        <button type="button" class="cm-filter-done pill-button button-dark">Ver resultados <span data-mobile-results></span> ${au(`arrow-right`)}</button>
      </div></aside>
    </div></div>
    <dialog id="cm-dialog" class="cm-filter-dialog" aria-labelledby="cm-filter-title"></dialog>`;let f=t=>e.querySelector(t),p=new Map(r.map(e=>{let t=du(e,s(e));return Jl(t),[e.id,t]})),m=lu(e,p,r,s,i),h=f(`.cm-grid`),g=f(`input[type=search]`),_=f(`#catalog-order`);g.value=a?.search||``,_.value=a?.order||`featured`;let v=f(`.cm-active`),y=f(`.cm-clear`),b=f(`.cm-filter-dialog`),x=f(`.cm-filter-panel`),S=new Map;function C(e,t=!1){let n=uu(`details`,`cm-filter-group cm-group`);n.open=t;let r=uu(`summary`,``,e);r.insertAdjacentHTML(`beforeend`,au(`chevron-down`));let i=uu(`div`,`cm-fields`);return n.append(r,i),f(`.cm-filter-groups`).append(n),i}function w(e,t,n){let r=uu(`div`,t===`brand`?`cm-brands`:`cm-conditions`);r.setAttribute(`role`,`group`),r.setAttribute(`aria-label`,Yl[t]);for(let{id:e,name:i,logo:a}of n){let n=uu(`button`,t===`brand`?`cm-brand`:`cm-choice`);if(n.type=`button`,n.dataset[t]=e,n.setAttribute(`aria-label`,i),a){let e=uu(`img`,``);e.alt=``,e.src=a,n.title=i,n.append(e)}else n.textContent=i,n.dataset.motionPlain=``;n.onclick=()=>F(t,e===`all`?``:e),r.append(n)}e.append(r)}function T(e,t){let n=uu(`label`,`cm-field`),r=uu(`select`,``);r.id=t===`category`?`catalog-body`:`catalog-`+t,r.setAttribute(`aria-label`,Yl[t]),r.onchange=()=>F(t,r.value),n.append(uu(`span`,``,Yl[t]),r),e.append(n),S.set(t,r)}function E(e,t,n){let r=uu(`div`,`cm-range`);for(let e of[t,n]){let t=uu(`label`,`cm-field`),n=uu(`input`,``);n.type=`number`,n.min=`0`,n.step=Xl[e]===`price`?`any`:`1`,n.inputMode=Xl[e]===`price`?`decimal`:`numeric`,n.placeholder=`Sin límite`,n.oninput=()=>{n.validity.valid?F(e,n.value):n.reportValidity()},t.append(uu(`span`,``,Yl[e]),n),r.append(t),S.set(e,n)}e.append(r)}let D=C(`Condición`,!0);w(D,`condition`,[{id:`all`,name:`Todos`},{id:`new`,name:i?`Nuevos`:`0 km`},{id:`used`,name:`Usados`}]),!i&&!r.some(e=>Zl[e.condition])&&D.append(uu(`p`,`cm-filter-note`,`Los modelos de referencia todavía no tienen condición publicada.`)),i&&(T(D,`offer`),r.some(e=>e.condition===`used`&&eu(e.singleOwner))&&T(D,`singleOwner`));let O=C(`Marca y modelo`,!0);w(O,`brand`,[{id:`all`,name:`Todas`},...n]);for(let e of[`name`,`category`,`version`])T(O,e);let k=C(`Precio, año y kilómetros`),A=[...new Set(r.filter(tu).map(e=>e.currency))],j=A.includes(`ARS`)?`ARS`:A[0]||`ARS`;if(A.length>1){let e=uu(`label`,`cm-field`,`Moneda del precio`),t=uu(`select`,``);for(let e of A)t.add(new Option(e,e));t.value=j,t.onchange=()=>{j=t.value,I()},e.append(t),k.append(e)}E(k,`priceMin`,`priceMax`),E(k,`yearMin`,`yearMax`),E(k,`mileageMin`,`mileageMax`);let M=C(`Características técnicas`);for(let e of[`fuel`,`tractionControl`,`doors`,`transmission`,`steering`])T(M,e);function N(){let e=l.brand?r.filter(e=>e.brand===l.brand):r;for(let[t,n]of S){if(Xl[t]){n.placeholder=Xl[t]===`price`?j:`Sin límite`,n.value!==(l[t]||``)&&(n.value=l[t]||``);continue}let i=r;t===`singleOwner`&&(i=r.filter(e=>e.condition===`used`)),t===`name`&&(i=e),t===`version`&&(i=e.filter(e=>!l.name||e.name===l.name));let a=[...new Set(i.map(e=>e[t]).filter(eu).map(String))].sort(Ql.compare),s=JSON.stringify(a);if(n.dataset.options!==s){n.replaceChildren(new Option(a.length?`Todos`:`Sin datos publicados`,``));for(let e of a)n.add(new Option(nu(t,e,o),e));n.dataset.options=s}n.disabled=!a.length,n.value=l[t]||``}for(let e of x.querySelectorAll(`[data-brand], [data-condition]`)){let t=e.hasAttribute(`data-brand`)?`brand`:`condition`;e.setAttribute(`aria-pressed`,String(e.dataset[t]===(l[t]||`all`)))}}function P(e){(l.brand||``)!==e&&(delete l.name,delete l.version),e?l.brand=e:delete l.brand}function F(e,n){e===`brand`?(P(n),t(n||`all`)):n?l[e]=n:delete l[e],e===`name`&&delete l.version,I(!Xl[e])}function ee(){v.querySelectorAll(`.cm-chip`).forEach(e=>e.remove());let e=Object.entries(l).map(([e,t])=>[e,Yl[e]+` · `+nu(e,t,o)+(Xl[e]===`price`?` `+j:``)]);g.value.trim()&&e.push([`search`,g.value.trim()]);for(let[t,n]of e){let e=uu(`button`,`cm-chip`,n);e.type=`button`,e.setAttribute(`aria-label`,`Quitar filtro `+n),e.insertAdjacentHTML(`beforeend`,au(`x`)),e.onclick=()=>{t===`search`?g.value=``:F(t,``),t===`search`&&I(!0),(v.querySelector(`.cm-chip`)||g).focus({preventScroll:!0})},v.insertBefore(e,y)}v.hidden=!e.length,f(`[data-filter-count]`).textContent=e.length}function I(t=!1){N(),ee();let n=$l(g.value).split(/\s+/).filter(Boolean),a=r.filter(e=>ru(e,l,j)&&n.every(t=>$l(c(e)+` `+e.category+` `+(e.version||``)).includes(t)));if(i&&_.value===`featured`&&a.sort((e,t)=>Number(t.featured)-Number(e.featured)),_.value!==`featured`){let e=_.value===`asc`?1:-1;a.sort((t,n)=>e*Ql.compare(c(t),c(n)))}u?.progress(1).kill();let o=t&&!e.hidden&&!matchMedia(`(prefers-reduced-motion: reduce)`).matches&&!document.documentElement.classList.contains(`motion-paused`),s=a.map(e=>p.get(e.id)).filter(e=>h.contains(e)),d=o&&s.length?gl.getState(s):null;h.replaceChildren(...a.map(e=>p.get(e.id))),d&&(u=gl.from(d,{targets:s,duration:.5,ease:`power2.inOut`})),f(`.cm-count`).textContent=a.length===1?`1 modelo`:a.length+` modelos`,f(`[data-mobile-results]`).textContent=`(`+a.length+`)`;let m=f(`.catalog-empty`);m.hidden=a.length>0,a.length||(m.querySelector(`h3`).textContent=r.length?`Sin resultados para esta selección.`:`Todavía no hay vehículos publicados.`,m.querySelector(`p`).hidden=m.querySelector(`button`).hidden=!r.length,m.querySelector(`p`).textContent=`Quitá un filtro o probá con otra búsqueda.`)}function L(){Object.keys(l).forEach(e=>delete l[e]),g.value=``,_.value=`featured`}function R(){L(),t(`all`),I(!0),g.focus({preventScroll:!0})}function z(){!d.matches&&b.open&&b.close();let e=d.matches?b:f(`.cm-sidebar`);x.parentElement!==e&&e.append(x)}return z(),d.addEventListener(`change`,z),f(`.cm-open-filters`).onclick=()=>b.showModal(),f(`.cm-close-filters`).onclick=f(`.cm-filter-done`).onclick=()=>b.close(),b.onclick=e=>{e.target===b&&b.close()},g.oninput=()=>I(),_.onchange=()=>I(!0),y.onclick=f(`[data-catalog-reset]`).onclick=R,Jl(e),{getState(){return{filters:{...l},search:g.value,order:_.value}},show(e,t){t&&L(),P(o.has(e)?e:``),I(),m.show(t)},hide(){m.hide()},destroy(){m.destroy(),d.removeEventListener(`change`,z),b.open&&b.close(),u?.kill(),e.replaceChildren()}}}function pu(e){return e.stages.flatMap(e=>e.options.filter(e=>e.standard).map(e=>e.id))}function mu(e,t){let n=new Set,r=new Set(t);for(let t of r)for(let i of e.get(t)?.includes||[])n.add(i),r.add(i);return{effective:r,included:n}}function hu(e,t){let n=new Map(e.stages.flatMap(e=>e.options.map(e=>[e.id,e])));if(new Set(t).size!==t.length||t.some(e=>!n.has(e)))throw Error(`Revisá las opciones seleccionadas.`);let{effective:r,included:i}=mu(n,t),a=[],o=0;for(let t of e.stages){let e=t.options.filter(e=>r.has(e.id));if(t.mode===`single`&&e.length!==1)throw Error(`Revisá `+t.title+`.`);if(t.mode===`multiple`&&t.options.some(e=>e.standard&&!r.has(e.id)))throw Error(`Conservá el equipamiento de serie de `+t.title+`.`);for(let s of e){if(s.available===!1)throw Error(s.label+` está fuera de disponibilidad.`);let e=s.requires?.find(e=>!r.has(e));if(e)throw Error(s.label+` requiere `+n.get(e).label+`.`);let c=s.excludes?.find(e=>r.has(e));if(c)throw Error(s.label+` es incompatible con `+n.get(c).label+`.`);let l=i.has(s.id)?0:s.price;o+=Math.round(l*100),a.push({stageId:t.id,optionId:s.id,label:s.label,price:l,included:i.has(s.id)||s.standard})}}return{basePrice:e.basePrice,currency:e.currency,estimated:e.estimated,extras:o/100,total:(Math.round(e.basePrice*100)+o)/100,lines:a}}function gu(e,t,n,r){let i=new Set(t);if(n.mode===`multiple`&&i.has(r.id)){if(r.standard)throw Error(`Incluido de serie.`);i.delete(r.id)}else n.mode===`single`&&n.options.forEach(e=>i.delete(e.id)),i.add(r.id);let{included:a}=mu(new Map(e.stages.flatMap(e=>e.options.map(e=>[e.id,e]))),i);for(let t of e.stages.filter(e=>e.mode===`single`))if(t.options.filter(e=>a.has(e.id)).length){if(t===n&&!a.has(r.id))throw Error(`Otra opción seleccionada determina este componente.`);t.options.forEach(e=>i.delete(e.id))}else t.options.some(e=>i.has(e.id))||i.add(t.options.find(e=>e.standard).id);let o=[...i];return hu(e,o),o}var _u=window.matchMedia(`(orientation: portrait), (max-width: 960px) and (max-height: 500px)`);function vu(e,t,{x:n,y:r,scale:i,tabletX:a}){let o=e.clientWidth,s=e.clientHeight,c=Math.max(o/t.naturalWidth,s/t.naturalHeight),l=t.naturalWidth*c,u=t.naturalHeight*c;if(Object.assign(t.style,{width:l+`px`,height:u+`px`}),_u.matches){let t=e.closest(`.cfg-shell`),n=t.querySelector(`.cfg-top`),r=t.querySelector(`.cfg-identity`),i=t.querySelector(`.cfg-dock`),a=Math.max(n.offsetTop+n.offsetHeight,r.offsetTop+r.offsetHeight)+12,s=Math.max(1,i.offsetTop-12-a),c=Math.min(o/l,s/u);return{transformOrigin:`0 0`,scale:c,x:(o-l*c)/2,y:a+(s-u*c)/2}}let d=o/s<=1.5,f=d?a??n:n,p=d?1:i,m=(e,t,n)=>J.utils.clamp(n-t,0,n/2-e*t);return{transformOrigin:`0 0`,scale:p,x:m(f/100,l*p,o),y:m(r/100,u*p,s)}}var yu={duration:.68,ease:`power2.inOut`};function bu(e,t){let n=document.createElement(`div`);n.className=`cfg-reveal`,t.replaceWith(n),n.append(t);let r=Math.ceil(Math.hypot(n.clientWidth,n.clientHeight)/2);return J.fromTo(n,{clipPath:`circle(0px at 50% 50%)`},{clipPath:`circle(${r}px at 50% 50%)`,...yu,onComplete(){e.remove(),n.replaceWith(t)}})}function xu(e,t,n,r){let i=document.createElement(`div`);i.className=`cfg-summary-slide`,t.replaceWith(i),i.append(t);let a=J.timeline({onComplete(){e.remove(),i.replaceWith(t),J.set(n,{clearProps:`transform,opacity,visibility,clipPath`}),r&&J.set(r,{clearProps:`transform`})}});if(a.fromTo([i,n],{clipPath:`inset(0% 0% 0% 100%)`},{clipPath:`inset(0% 0% 0% 0%)`,duration:1.04,ease:`power3.inOut`},0),a.to(e,{xPercent:-7,duration:1.04,ease:`power3.inOut`},0),r){let e=(i.clientWidth+r.offsetWidth)/2+16;a.fromTo(r,{x:e},{x:0,duration:1.36,ease:`power2.out`},.18)}return a.fromTo(n,{x:22,autoAlpha:0},{x:0,autoAlpha:1,duration:.52,ease:`power2.out`},.62),a}function Su(e,t,n){let r=document.createElement(`div`);return r.className=`cfg-reveal`,t.replaceWith(r),r.append(t),J.timeline({defaults:{ease:`power3.inOut`,duration:.87},onComplete:()=>{e.remove(),r.replaceWith(t)}}).to(e,{xPercent:-16*n,scale:1.34},0).fromTo(r,{clipPath:n>0?`inset(0 0 0 100%)`:`inset(0 100% 0 0)`,scale:1.12,xPercent:13*n},{scale:1,xPercent:0,clipPath:`inset(0% 0% 0% 0%)`},0)}var Cu=1200,wu=1280,Tu=600,Eu=515,Du=(e,t)=>Array.from({length:e},(e,n)=>t(n)).join(``),Ou=(e,t,n=`none`,r=1)=>`<path d="${e}" fill="${t}" stroke="${n}" stroke-width="${r}"/>`,ku=(e,t,n=`none`,r=1)=>`<circle r="${e}" fill="${t}" stroke="${n}" stroke-width="${r}"/>`;function Au(e){let[t,n,r,i]=e.dimensions,a=Cu/t,o=e.diameters.map((t,n)=>{let r=t*a/2;return{x:40+(e.front+n*i)*a,y:Eu-r,radius:r}}),s={width:wu,height:Math.ceil(n*a+78)};return{...e,technical:!0,src:e.identity.join(`-`),overhead:{src:`roof-`+e.identity.join(`-`)},geometry:{width:wu,height:Tu,hubs:o,headlight:e.light,overhead:s},centerY:Eu-r*a/2,fit:wu/(r*a+75)}}function ju(){let e=(e,t,n=`x1="0" y1="0" x2="0" y2="1"`)=>`<linearGradient id="${e}" ${n}>${t.map(([e,t,n=1])=>`<stop offset="${e}" stop-color="${t}" stop-opacity="${n}"/>`).join(``)}</linearGradient>`;return e(`metal`,[[0,`#fff`,.52],[.04,`#040817`,.28],[.18,`#fff`,.23],[.32,`#fff`,.02],[.4,`#1e293b`,.27],[.47,`#fff`,.34],[.49,`#fff`,.63],[.505,`#fff`,.08],[.59,`#141820`,.1],[.81,`#131926`,.46],[.91,`#101420`,.32],[.96,`#fff`,.31],[1,`#151821`,.57]])+e(`glass`,[[0,`#10151b`],[.33,`#363e46`],[.48,`#505c61`],[.52,`#343d42`],[1,`#0a1119`]],`x1="0" y1="0" x2=".42" y2="1"`)+e(`alloy`,[[0,`#5d656a`],[.23,`#e8eaec`],[.35,`#6d777f`],[.58,`#c4c9cc`],[.85,`#727678`],[1,`#fafbff`]],`x1="0" y1="0" x2="1" y2=".35"`)+e(`dark`,[[0,`#101316`],[.54,`#42474a`],[.65,`#151719`],[1,`#07090b`]])+e(`lens`,[[0,`#11161b`],[.45,`#777f8b`],[.53,`#ecf6fb`],[.61,`#353b44`],[1,`#090c14`]])+e(`roof`,[[0,`#090e19`,.48],[.12,`white`,.36],[.17,`white`,.09],[.38,`#152034`,.18],[.66,`#141621`,.05],[.92,`#fff`,.4],[1,`#141621`,.05]])}function Mu(e,t,n,r){let[i,a,o,s]=n,c=Array.isArray(i)?i[t]:i,l=e.radius,u=c*12.7*e.units,d=s||`url(#alloy)`,f=o===`hole`?`<ellipse cx="0" cy="-38" rx="19" ry="20" fill="#161a1f" stroke="#a3a6a8"/>`:Ou(o===`y`?`M-5 1L-5 -34L-16 -62L-10 -62L0 -42L10 -62L16 -62L5 -34L5 1Z`:o===`twin`?`M-7 -6L-15 -62L-8 -62L-2 -12H2L8 -62L15 -62L7 -6Z`:`M-5 -5L-4 -62H4L5 -5Z`,d,`#ffffff75`,.65);return`<g transform="translate(${e.x} ${e.y})">
    ${ku(l,`#111214`,`#0b0d10`,2)}${ku(l*.965,`url(#dark)`,`#34363a`,1)}
    ${ku(l*.914,`#16171a`,`#090b0c`,2)}${ku(l*.89,`none`,`#2b2d32`)}
    <g transform="scale(${u/62})">
    ${ku(64,`#0c0e11`,d,2)}${ku(49,`#505459`,`#161a1c`,2)}
    ${Du(12,e=>ku(47-1.9*e,`none`,`#20252855`,.8))}
    ${r?`<rect x="30" y="-22" width="19" height="44" rx="6" fill="${r}" stroke="#1118"/>`:``}
    <g class="cfg-profile-wheel cfg-drawn-wheel">
    ${ku(61,o===`hole`?d:`none`,d,3)}
    ${a?``:`<circle r="54" fill="none" stroke="url(#alloy)" stroke-width="6" stroke-dasharray="3 2"/>`}
    ${Du(a,e=>`<g transform="rotate(${360*e/a})">${f}</g>`)}
    ${ku(16,d,`#21272c`,1)}
    ${Du(5,e=>`<circle transform="rotate(${72*e})" cy="-11.5" r="2.2" fill="#22262d" stroke="none"/>`)}
    ${ku(8,`#212429`,`url(#alloy)`,1.5)}
    </g></g></g>`}function Nu(e,t){let{body:n,glass:r,pillars:i,doors:a,lamp:o,tail:s,trim:c,geometry:{hubs:l}}=e,u=Object.keys(e.rims).find(e=>t.has(e)),d=e.rims[u]||Object.values(e.rims)[0],f=Object.keys(e.brakes||{}).find(e=>t.has(e)),[p,m]=e.mirror,h=[`espejos-negros`,`espejos-carbono`,`6fq`].some(e=>t.has(e))?`#161a1f`:t.has(`6fc`)?`url(#alloy)`:`currentColor`,g=t.has(`cristales-privacy`)||t.has(e.shadeId)?`#0b0f14`:`url(#glass)`;return`<clipPath id="body">${Ou(n,`white`)}</clipPath>
    ${Ou(n,`currentColor`,`#131c2955`,1.5)}${Ou(n,`url(#metal)`)}
    <g clip-path="url(#body)">
    ${Ou(e.flank,`#ffffff26`,`#ffffff66`,1)}
    ${Ou(c,`url(#dark)`)}
    ${e.roofLine?Ou(e.roofLine,`#1a1d24`):``}
    ${Ou(a,`none`,`#151b2399`,1.4)}
    ${Ou(r,g,`#0c0f12`,6)}${Ou(r,`none`,`#a4b0b6`,1)}
    ${Ou(i,`#171a1e`)}
    ${Ou(o,t.has(`pdls-negro`)||t.has(`matrix-negro`)?`url(#dark)`:`url(#lens)`,`#161a22`,2)}
    ${Ou(s,`#961425`,`#421920`,2)}
    ${e.handles.map(([e,t])=>`<g transform="translate(${e},${t})"><rect width="55" height="10" rx="5" fill="#10161b77"/><rect width="54" height="7" rx="4" fill="currentColor" stroke="#ffffff70"/></g>`).join(``)}
    <g transform="translate(${p} ${m})">
      ${Ou(`M0 4L-6 -12Q-4 -27 24 -27Q58 -27 55 -4L49 2H19L6 12Z`,`url(#dark)`)}
      ${Ou(`M-5 -13Q-3 -27 24 -27Q55 -27 55 -10Z`,h,`#ffffffaa`)}
    </g>
    ${l.map(({x:e,y:t,radius:n})=>`<g transform="translate(${e},${t})">${ku(n+9,`#0c0d0e`,`#ffffff52`,3)}${ku(n+17,`none`,`#ffffff35`,6)}</g>`).join(``)}
    </g>
    ${l.map((t,n)=>Mu({...t,units:Cu/e.dimensions[0]},n,d,e.brakes?.[f]||e.caliper)).join(``)}`}function Pu(e,t){let[n,r,i,a,o,s]=e.plan,c=e.geometry.overhead.height/2,l=c-39,[u,d]=e.geometry.hubs,f=`M40 0 Q40 ${-l+o} ${40+o} ${-l+14} Q${u.x} ${-l-6} ${n} ${-l+9} Q650 ${-l+22} ${d.x} ${-l} Q${1240-s} ${-l} 1224 ${-l+s} Q1240 ${-l*.55} 1240 0`,p=`M${n} 0 Q${n} ${-l*.51} ${n+42} ${-l*.76} L${r+12} ${-l*.64} Q${r-23} ${-l*.4} ${r-22} 0`,m=`M${i} 0 L${i-23} ${-l*.65} L${a-20} ${-l*.71} Q${a} ${-l*.58} ${a} 0`,h=`M${n+42} ${-l*.81} Q${r+74} ${-l*.95} ${i-37} ${-l*.88} Q${a-17} ${-l*.83} ${a-44} ${-l*.77} L${i-24} ${-l*.68} L${r+15} ${-l*.67}Z`,g=`M${n+70} ${-l*.82} q-40 -69 5 -62 l11 62Z`,_=`M94 ${-l+o*.8} Q126 ${-l+31} ${o+86} ${-l+31} Q${o+67} ${-l+61} 94 ${-l+o*.8}`,v=[Ou(f,`currentColor`),Ou(f,`url(#roof)`),Ou(h,`url(#glass)`,`#0c141a`,3),Ou(p,`url(#glass)`,`#0d151a`,4),Ou(m,`url(#glass)`,`#13191f`,3),Ou(g,`currentColor`,`#16202b88`,2),Ou(_,`url(#lens)`,`#161b2077`,2),Ou(`M1180 ${-l+36} Q1238 ${-l+60} 1227 -2 L1219 -2 Q1222 ${-l+66} 1167 ${-l+36}Z`,`#a51426`),Ou(`M143 ${-l*.59} L${n+15} ${-l*.62} L${n-12} ${-l*.54} Z`,`#ffffff65`),Ou(`M${r+30} ${-l*.58} L${i-35} ${-l*.58} L${i-25} ${-l*.55}Z`,`#ffffff77`)].join(``),y=Object.entries(e.stripes||{}).find(([e])=>t.has(e)),b=y?[[46,n-50],[r-19,i-r+15],[a+1,1231-a]].map(([e,t])=>[-1,1].map(n=>`<rect x="${e}" y="${n===1?4:-48}" width="${t}" height="44" fill="${y[1]}"/>`).join(``)).join(``):``;return`<g transform="translate(0 ${c})">${v}<g transform="scale(1 -1)">${v}</g>${e.blackRoof||t.has(e.blackRoofId)?`<rect x="${r-20}" y="${-l*.68}" width="${i-r+18}" height="${l*1.36}" rx="26" fill="#15171c"/>`:``}${t.has(e.glassRoofId)||e.glassRoof?`<rect x="${r}" y="${-l*.57}" width="${i-r-38}" height="${l*1.14}" rx="15" fill="url(#glass)"/>`:``}${b}</g>`}var Fu=0;function Iu(e,t,n){let{width:r,height:i}=t?e.geometry.overhead:e.geometry,a=document.createElement(`div`);a.className=`cfg-carrier cfg-profile-plane cfg-technical`+(t?` cfg-overhead-plane`:``),a.style.aspectRatio=r+` / `+i,a.setAttribute(`role`,`img`),a.setAttribute(`aria-label`,(t?`Plano cenital de `:`Perfil de `)+e.label);for(let[t,n]of e.geometry.hubs.entries())a.style.setProperty(`--hub`+t,n.x*100/r+`%`);let o=`cm-car-`+ ++Fu+`-`,s=t?Pu(e,n):Nu(e,n);a.innerHTML=`<svg viewBox="0 0 ${r} ${i}" aria-hidden="true">
    <defs>${ju()}<clipPath id="wipe"><circle cx="${r/2}" cy="${i/2}" r="0"/></clipPath></defs>
    <g id="drawing">${s}</g><use href="#drawing" clip-path="url(#wipe)"/></svg>`.replaceAll(`id="`,`id="`+o).replaceAll(`url(#`,`url(#`+o).replace(`href="#`,`href="#`+o);let c=Array.from(a.querySelectorAll(`.cfg-drawn-wheel`),(t,n)=>({radius:e.geometry.hubs[n].radius,setRotation:e=>t.setAttribute(`transform`,`rotate(${e} 0 0)`)})),l=a.querySelector(`clipPath circle`),u=a.querySelector(`use`),d,f;function p(e,t){let n=/^#[a-f0-9]{6}$/i.test(e)?e:`#b9bfc4`;if(d===n)return;f?.progress(1).kill();let o=!t&&d;d=n,o?(u.style.color=d,f=J.fromTo(l,{attr:{r:0}},{attr:{r:Math.ceil(Math.hypot(r,i)/2)},...yu,onComplete(){a.style.color=d,l.setAttribute(`r`,`0`)}})):a.style.color=d}return{plane:a,wheels:c,setPaint:p,ready:Promise.resolve(),settle:()=>f?.progress(1).kill()}}var Lu=Au({identity:[`alfa-romeo`,`Stelvio`,`Veloce`,2021,`Grecia`],label:`Stelvio Veloce Q4`,dimensions:[4687,1903,1671,2818],front:861,diameters:[730,730],plan:[425,635,984,1147,106,70],light:{x:128,y:270,span:135},body:`M41 308Q57 247 124 237Q266 211 416 200Q525 95 695 87Q918 78 1109 126L1094 140L1197 235Q1231 265 1222 305L1240 374L1226 425L1120 449L284 465Q129 474 50 436L55 393Z`,glass:`M454 220Q551 117 688 111Q907 102 1038 171L1071 198Q956 222 454 220Z`,pillars:`M749 110L780 111L782 216L744 217Z M937 136L953 140L989 207L967 210Z`,lamp:`M57 268Q125 235 205 263L134 283L53 288Z`,tail:`M1096 247Q1160 221 1219 247L1224 286L1154 276Z`,trim:`M42 333L133 355L103 412L199 451L192 476L34 438Z M347 447L936 415L928 461L345 474Z M1061 421L1255 375L1249 456L1064 465Z`,doors:`M451 218Q400 291 412 446L868 425Q907 332 972 291L971 214 M767 218L734 429`,flank:`M112 297L479 254Q735 275 1106 228L871 271Z M395 420Q787 343 897 355L676 413Z`,mirror:[487,232],handles:[[671,261],[892,251]],glassRoofId:`techo-electrico`,rims:{"rueda-3ef":[20,5,`twin`,`#55585e`],"rueda-3eh":[20,5,`straight`],"rueda-3ej":[20,5,`straight`,`#3f444b`],"rueda-3er":[21,0,`neutral`],"rueda-3et":[21,0,`neutral`,`#3e424c`]},brakes:{"pinza-negra":`#161719`,"pinza-roja":`#ba1728`,"pinza-amarilla":`#f9bf18`}}),Ru=Au({identity:[`audi`,`RS 3`,`Sedán quattro`,2023,`Alemania`],label:`RS 3 Sedán 8Y`,dimensions:[4542,1851,1412,2631],front:914,diameters:[641.6,654.1],plan:[389,562,889,1085,101,61],light:{x:125,y:304,span:128},body:`M41 333Q47 295 118 275Q209 252 380 238Q513 147 627 141Q852 122 1050 232L1226 244L1214 259L1219 321L1240 372L1238 433L1193 460L1030 469L289 481L40 469L52 455L46 387Z`,glass:`M423 253Q518 167 650 160Q841 152 989 237L922 245L537 255Z`,pillars:`M713 159L748 165L739 250L705 250Z M876 192L886 195L911 244L901 244Z`,lamp:`M59 315L183 281L162 316L95 333Z`,tail:`M1080 266L1215 263L1215 297L1110 294Z`,trim:`M39 349L130 362L161 436L96 452L178 466L40 482Z M365 457L895 437L921 464L364 481Z M1076 430L1253 410L1237 465L1102 469Z`,doors:`M428 255L401 327L412 458L866 439L939 322L912 244 M724 252L703 445`,flank:`M182 305L946 254L1110 267L620 296Z M395 420L891 383L647 418Z`,mirror:[472,263],handles:[[625,283],[836,277]],rims:{"52u":[19,10,`y`,`#949699`],"52w":[19,5,`y`,`#242629`],"52v":[19,5,`y`,`#50555b`]},brakes:{acero:`#111216`,pc2:`#992129`,pc6:`#383a3c`,pc8:`#2447a8`,pc9:`#9e1029`},glassRoofId:`3fb`,blackRoofId:`6h4`,shadeId:`ql5`,stitches:{"n1h-rojo":`#b7322f`,"n1h-verde":`#74a022`}}),zu=Au({identity:[`bmw`,`Serie 1`,`118i M Sport`,2020,`Reino Unido`],label:`118i F40`,dimensions:[4319,1799,1434,2670],front:857,diameters:[637.2,637.2],plan:[365,568,1030,1162,96,54],light:{x:119,y:303,span:125},body:`M41 314Q42 278 178 252L372 230Q515 120 660 116Q860 109 1116 142L1100 154L1189 243Q1223 259 1216 323L1240 375L1234 442L1132 465L282 480Q99 485 40 457L54 431L43 415Z`,glass:`M417 254Q499 165 630 146Q815 123 998 176L1060 213L1021 220L1032 234L531 254Z`,pillars:`M751 142L780 143L772 248L738 248Z M980 175L991 177L1015 232L1003 232Z`,lamp:`M58 299 Q113 272 186 281L157 309L69 320Z`,tail:`M1094 260L1210 247L1219 289L1145 302Z`,trim:`M34 375L139 354L112 439L170 464L45 453Z M367 460L938 437L913 465L366 479Z M1093 442L1252 393L1245 455L1115 479Z`,doors:`M412 256Q375 386 411 461L900 441Q922 359 1004 305L1008 235M754 250L730 447`,flank:`M133 333L1090 252Q865 296 715 295Z M347 448L926 358L856 400Z`,mirror:[469,262],handles:[[660,283],[912,279]],glassRoofId:`techo`,shadeId:`solar`,rims:{"819m":[18,5,`twin`,`#93969a`],"552m":[19,5,`twin`],"554m":[18,5,`y`,`#555e69`]},stitches:{"negro-gris":`#acafb3`,"negro-azul":`#28599b`}}),Bu=Au({identity:[`bmw`,`X2`,`sDrive20i M Sport`,2020,`Reino Unido`],label:`X2 F39`,dimensions:[4360,1824,1526,2670],front:854,diameters:[685.1,685.1],plan:[395,570,989,1150,96,72],light:{x:129,y:275,span:124},body:`M40 280Q65 247 171 230L363 216Q520 100 651 99Q825 87 1106 131L1089 144L1174 230L1210 245L1218 321L1241 349L1230 406L1184 439L1095 450L206 469L57 452L44 437L51 376Z`,glass:`M425 233 Q535 134 643 124Q803 110 976 151L1066 208L997 213L1023 225L523 237Z`,pillars:`M728 124L762 125L755 234L721 234Z M953 145L967 148L991 220L975 222Z`,lamp:`M71 268L192 249L150 286L89 292Z`,tail:`M1094 249L1207 241L1215 283L1121 275Z`,trim:`M45 330L137 342L90 415L124 446L28 432Z M371 447L932 414L950 461L360 477Z M1100 407L1251 359L1241 448L1107 459Z`,doors:`M418 236Q393 362 424 446L878 432Q935 325 977 297L977 225M744 232L737 437`,flank:`M122 314L1104 227Q984 273 610 284Z M378 407L838 321L657 392Z`,mirror:[465,245],handles:[[655,271],[887,262]],glassRoofId:`techo`,shadeId:`solar`,rims:{"715m":[19,5,`twin`,`#83888a`],"715m-performance":[19,5,`twin`,`#83888a`],"716m":[20,5,`twin`,`#5a6266`]},stitches:{"negro-gris":`#acafb3`,"negro-azul":`#28599b`}}),Vu=Au({identity:[`ds`,`DS 4`,`Performance Line`,2023,`Argentina`],label:`DS 4 Performance Line`,dimensions:[4400,1830,1470,2675],front:925,diameters:[704.7,704.7],plan:[408,586,951,1135,102,57],light:{x:128,y:281,span:135},body:`M41 314L67 261Q119 244 395 222Q546 110 690 115Q879 109 1099 154L1081 171L1189 255L1221 264L1235 362L1228 446L1084 461L303 480L48 447L56 391Z`,glass:`M441 238Q544 146 654 136Q867 128 1017 187L967 224L570 246Z`,pillars:`M731 139L764 139L759 239L717 239Z M935 169L947 170L967 224L949 227Z`,lamp:`M45 271L213 262L155 289L85 291L66 361Z`,tail:`M1084 250L1219 269L1221 296L1141 282Z`,trim:`M40 324L91 384L153 409L101 431L207 453L209 480L36 451Z M365 453L940 390L965 463L377 488Z M1097 411L1254 371L1245 467L1098 468Z`,doors:`M443 238L402 296L422 450L864 411L941 308L960 224M748 236L722 418`,flank:`M129 309L460 261L589 304L948 237L759 323Z M431 407L932 314L835 369Z`,mirror:[482,252],handles:[[653,273],[872,259]],rims:{"aleacion-18":[18,0,`neutral`]}}),Hu=Au({identity:[`ford`,`Mustang`,`GT Performance`,2025,`Argentina`],label:`Mustang GT Performance S650`,dimensions:[4794,1916,1393,2720],front:973,diameters:[686.6,702.6],plan:[477,653,871,1096,86,76],light:{x:113,y:313,span:128},body:`M41 290L62 267Q185 243 472 248L640 178Q732 144 864 185L1093 258L1228 247L1235 278L1220 326L1240 374L1225 435L1080 458L192 478L42 457L64 422L44 333Z`,glass:`M509 258L647 191Q757 161 859 202L983 264L558 265Z`,pillars:`M786 183L805 184L803 268L785 269Z M547 263L626 203L644 195L566 265Z`,lamp:`M43 300L196 302L162 322L50 329Z`,tail:`M1165 284L1228 272L1219 332L1160 318Z`,trim:`M42 355L120 383L102 435L200 454L205 487L35 468Z M371 451L888 435L897 466L369 483Z M1076 438L1259 392L1250 465L1086 466Z`,doors:`M515 264L480 294L471 452L804 444L856 318L820 268 M421 256L291 258`,flank:`M90 349L461 310L706 327L1056 274L820 342Z M376 430L877 371L798 411Z`,mirror:[557,274],handles:[[763,303]],stripes:{"vinilo-blanco":`#f6f6f5`,"vinilo-negro":`#111316`,"vinilo-mate":`#1b212550`,"vinilo-completo":`#121416`},rims:{"cromadas-19":[19,0,`neutral`]},caliper:`#1a1d21`}),Uu=Au({identity:[`jeep`,`Compass`,`Limited`,2024,`Argentina`],label:`Compass Limited T270`,dimensions:[4404,1819,1632,2570],front:911,diameters:[694.1,694.1],plan:[405,555,1068,1186,65,56],light:{x:122,y:245,span:132},glassRoof:!0,blackRoof:!0,roofLine:`M389 193Q514 85 598 72L1155 62L1241 263L1093 219L1002 140L619 119Z`,body:`M40 247L63 219Q171 201 393 194Q534 73 643 74L1133 83L1157 100L1146 118L1212 232L1229 263L1239 394L1215 436L1069 451L202 461L47 430L55 363Z`,glass:`M443 215Q566 99 649 101L1033 108L1110 196L996 217Z`,pillars:`M728 100H771L763 223H720Z M945 106L970 107L988 221H961Z`,lamp:`M56 234L201 230L175 261L51 268Z`,tail:`M1092 241L1229 238L1233 289L1121 282Z`,trim:`M46 331L178 362L189 450L38 443Z M362 418L931 408L938 467L361 469Z M1070 383L1244 362L1245 463L1076 469Z`,doors:`M441 218Q392 276 410 419L880 409L976 300L966 220 M746 219L735 411`,flank:`M141 293Q633 252 1195 256L800 285Z M405 391L888 349L867 384Z`,mirror:[482,221],handles:[[637,253],[866,250]],rims:{"aleacion-19":[19,0,`neutral`]}}),Wu={identity:[`mercedes-benz`,`A 200`,`Progressive`,2023,`Argentina`],label:`A 200 Progressive`,geometry:{width:1774,height:887,hubs:[{x:361,y:640,radius:144.5},{x:1477,y:640,radius:144.5}],headlight:{x:146,y:481},overhead:{width:1500,height:614}},standardPaint:`#f2f3ef`,src:`./media/configurator/a200-profile.webp`,outline:`M37 469 Q42 450 99 426 Q243 366 466 340 L517 346
  C605 298 731 212 787 195 C911 147 1275 151 1458 185 L1573 209 Q1583 215 1556 224
  Q1560 239 1570 247 L1660 321 Q1719 364 1710 402 Q1711 460 1734 484
  Q1758 506 1744 598 Q1757 629 1721 656 L1634 682 L1613 679
  C1578 805 1395 824 1345 701 L1307 699 Q959 698 522 709 L488 708
  C434 810 293 811 234 707 L198 711 Q63 695 31 665 Q28 657 41 643
  L32 616 L36 557 Q24 520 39 483 Z`,exclusions:[`M567 377 C578 354 642 295 763 240 Q851 190 1042 187 Q1271 187 1347 221 Q1450 275 1454 344 Q1117 338 711 362 Q706 376 684 372 L681 387 Q647 392 638 383 L637 371Z`,`M516 345 Q691 232 783 195 L798 202 Q706 241 579 327 L545 344Z`,`M1002 662 L1286 651 L1307 651 L1307 655 L523 680 L523 676Z M1639 680 Q1708 650 1746 600 L1764 656 L1640 695Z`,`M1456 193 Q1509 195 1580 209 L1555 224 Q1578 265 1669 332 L1621 329 Q1537 270 1456 193Z`,`M65 479 C73 466 145 446 184 447 Q219 446 240 468 Q126 506 81 530 Q69 512 65 479Z`,`M1607 371 Q1616 349 1668 352 Q1703 355 1713 379 Q1718 419 1683 431 Q1659 434 1606 384Z`,`M204 708 Q185 599 245 521 C322 434 455 460 502 561 Q532 631 521 715 L520 800 L190 800Z`,`M1308 704 Q1303 600 1349 533 C1409 455 1528 455 1592 530 Q1645 590 1640 680 L1635 795 L1308 795Z`,`M75 589 Q76 565 100 574 Q119 582 142 637 Q151 663 114 654 Q102 652 79 611 Q73 600 75 589Z`,`M31 479 L45 492 L47 557 L35 567Z M33 576 L43 574 L44 628 L31 628Z M1735 524 L1748 517 L1747 530 L1734 534Z`],wheelFace:115,centerY:470,inclusions:`M638 351 Q633 324 674 312 Q704 301 709 321 L712 342 Q680 339 638 354Z`,overhead:{src:`./media/configurator/a200-overhead.webp`,mask:`./media/configurator/a200-overhead-paint.webp`},interior:{src:`./media/configurator/a200-cabin-seats.webp`,alt:`Vista ilustrativa de los asientos delanteros con tapizado negro de tela y símil cuero`,rights:`Representación ilustrativa del habitáculo`,focus:{x:68,y:45,scale:1.02,tabletX:57}},equipment:{src:`./media/configurator/a200-w177-cockpit.webp`,alt:`Tablero y puesto de conducción del Mercedes-Benz A 200 W177`,rights:`Tablero de referencia · A 200 W177 (2018)`,caption:`Tablero de referencia del W177 de 2018.`,focus:{x:43,y:43,scale:1.01,tabletX:35},credits:[[`Alexander Migl`,`https://commons.wikimedia.org/wiki/File:Mercedes-Benz_A_200_Monrepos_2018_IMG_0081.jpg`],[`CC BY-SA 4.0`,`https://creativecommons.org/licenses/by-sa/4.0/`]],adaptation:`Recorte`}},Gu=Au({identity:[`mercedes-benz`,`A 200`,`Progressive`,2021,`Argentina`],label:`A 200 W177`,dimensions:[4419,1796,1440,2729],front:914,diameters:[657.3,657.3],plan:[376,586,1022,1175,111,63],light:{x:123,y:326,span:115},body:`M40 357 Q52 310 138 284 Q216 262 373 246 Q501 151 588 135 Q804 103 1112 156 L1090 166 Q1142 227 1185 254 Q1216 278 1210 321 L1240 369 L1235 446 Q1170 470 1116 468 L182 479 Q39 473 42 451 L51 431Z`,glass:`M422 266 Q517 182 597 163 Q746 129 952 166 Q1046 181 1059 251 L536 265Z`,pillars:`M752 151L779 152L771 258L737 261Z M938 163L952 165L978 252L965 252Z`,lamp:`M62 327Q122 291 188 308L78 346Z`,tail:`M1136 272 Q1186 257 1210 279L1204 319Q1167 316 1136 272Z`,trim:`M41 390L96 399L118 452L43 441Z M366 461L951 451L959 460L369 475Z M1167 452L1253 399L1247 478L1178 474Z`,doors:`M415 263Q388 357 420 462L906 452Q918 384 966 318L966 252 M748 262L726 455`,flank:`M179 315Q805 281 1123 302L540 313Z M370 426L921 374L702 409Z`,mirror:[473,275],handles:[[655,299],[886,294]],rims:{"aleacion-17":[17,5,`twin`,`#92979c`]}}),Ku=Au({identity:[`porsche`,`911`,`Carrera`,2022,`Alemania`],label:`911 Carrera 992.1`,dimensions:[4519,1852,1298,2450],front:1e3,diameters:[670.6,714.5],plan:[398,599,843,1063,115,59],light:{x:170,y:321,span:95},body:`M41 396 Q49 379 113 349 Q158 315 214 294 Q268 274 411 273
    Q465 270 512 243 C650 161 710 157 869 183 C953 196 1055 243 1176 273
    L1209 283 L1206 300 Q1244 314 1238 350 L1226 417 Q1237 439 1190 450
    Q1117 465 1004 464 L373 482 Q185 485 51 468 L60 455 L49 412Z`,glass:`M441 282 L545 225 Q633 174 748 193 C825 198 925 224 968 249
    Q986 264 939 267 L530 286Z`,pillars:`M760 196L773 198L755 275L742 276Z M525 277L606 207L614 208L545 286Z`,lamp:`M123 351 Q151 309 202 298 Q180 336 123 351Z`,tail:`M1094 310L1211 299L1229 311L1125 321Z`,trim:`M41 387L110 389L119 455L209 458L215 494H35Z M379 469L873 459L888 488H379Z
    M1034 444L1197 428L1230 401L1240 462L1046 469Z M1156 355L1240 343L1230 360L1150 369Z`,doors:`M538 284Q487 313 510 464L706 457Q761 451 784 360Q795 310 763 274 M997 315L1163 301`,flank:`M172 371Q401 311 534 321Q799 340 909 296Q671 343 549 345Z`,mirror:[580,286],handles:[[703,329]],caliper:`#111216`,glassRoofId:`techo-cristal`,rims:{"carrera-19-20":[[19,20],5,`twin`],"carrera-s":[[20,21],10,`straight`],"rs-spyder":[[20,21],0,`neutral`],"carrera-exclusive":[[20,21],0,`neutral`],"exclusive-aurum":[[20,21],0,`neutral`,`#bc9b61`],"turbo-20-21":[[20,21],0,`neutral`],"carrera-s-jet":[[20,21],10,`straight`,`#1c1d21`],"carrera-classic":[[20,21],5,`twin`]}}),qu=Object.values([Lu,Ru,zu,Bu,Vu,Hu,Uu,Wu,Gu,Ku]),Ju=e=>String(e??``).toLowerCase().replace(/[\s-]/g,``);function Yu(e,t){let n=[e.brand,e.name,t.version,t.year,t.market];return qu.find(e=>e.identity.every((e,t)=>Ju(e)===Ju(n[t])))}var Xu=0;function Zu(e,t=!1,n=new Set){if(e.technical)return Iu(e,t,n);let{geometry:r,src:i,outline:a,exclusions:o=[],inclusions:s=``}=e,{width:c,height:l,hubs:u}=r,{src:d,mask:f}=e.overhead||{},p=t?d:i,{width:m,height:h}=t?r.overhead:r,g=document.createElement(`div`);g.className=`cfg-carrier cfg-profile-plane`+(t?` cfg-overhead-plane`:``),g.style.aspectRatio=m+` / `+h;let _=new Image;_.alt=(t?`Vista cenital`:`Vista lateral`)+` ilustrativa · `+e.label,_.src=p,_.decoding=`async`,g.append(_);let v=`cfg-finish-`+ ++Xu,y=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);y.setAttribute(`viewBox`,`0 0 `+m+` `+h),y.setAttribute(`aria-hidden`,`true`),y.setAttribute(`class`,`cfg-profile-finish`);let b=t?`<image href="${f}" width="${m}" height="${h}"/>`:`
      <rect width="${m}" height="${h}" fill="white"/>
      <path fill="black" d="${o.join(` `)}"/>
      <path fill="white" d="${s}"/>`,x=e=>`
    <filter id="${v}-tone-${e}" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncR type="table"/><feFuncG type="table"/><feFuncB type="table"/></feComponentTransfer>
    </filter>`;y.innerHTML=`<defs>
    <clipPath id="${v}-outline" clipPathUnits="objectBoundingBox"><path transform="scale(${1/m} ${1/h})" d="${a||``}"/></clipPath>
    <clipPath id="${v}-reveal"><circle cx="${m/2}" cy="${h/2}" r="0"/></clipPath>
    ${x(0)}${x(1)}
    <mask id="${v}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${m}" height="${h}">${b}</mask>
    </defs>
    <g mask="url(#${v}-mask)">
      <image href="${p}" width="${m}" height="${h}"/>
      <image href="${p}" width="${m}" height="${h}" clip-path="url(#${v}-reveal)"/>
    </g>`,g.append(y),!t&&a&&(_.style.clipPath=y.style.clipPath=`url(#`+v+`-outline)`);let S=y.querySelectorAll(`g image`),C=y.querySelector(`circle`),w=y.querySelectorAll(`feComponentTransfer`),T=(t?[]:u).map(t=>{let n=document.createElement(`span`);n.className=`cfg-profile-wheel`;let r=t.face??e.wheelFace,a=r*2;return Object.assign(n.style,{width:a/c*100+`%`,left:(t.x-r)/c*100+`%`,top:(t.y-r)/l*100+`%`,backgroundImage:`url("`+i+`")`,backgroundSize:c/a*100+`% auto`,backgroundPosition:(t.x-r)/(c-a)*100+`% `+(t.y-r)/(l-a)*100+`%`}),g.append(n),{rotor:n,radius:t.radius}}),E,D;function O(t,n){let r=S[t];if(!/^#[a-f0-9]{6}$/i.test(n||``)||n.toLowerCase()===e.standardPaint)r.removeAttribute(`filter`);else{for(let[e,r]of[1,3,5].entries()){let i=parseInt(n.slice(r,r+2),16)/255,a=[0,i*.22,i*.5,i*.85,i*1.08+.055,1];w[t].children[e].setAttribute(`tableValues`,a.map(e=>Math.min(1,e).toFixed(3)).join(` `))}r.setAttribute(`filter`,`url(#`+v+`-tone-`+t+`)`)}}function k(e,t){if(E===e)return;D?.kill();let n=E;E=e,t||!n?(O(0,E),C.setAttribute(`r`,`0`)):(O(0,n),O(1,E),D=J.fromTo(C,{attr:{r:0}},{attr:{r:Math.ceil(Math.hypot(m,h)/2)},...yu}))}return{plane:g,ready:_.decode(),wheels:T,setPaint:k,settle:()=>D?.progress(1).kill()}}function Qu(e,t,n,r){let{width:i,height:a,hubs:o,headlight:s}=r.geometry,c=e.clientWidth,l=e.clientHeight,u=e.closest(`.cfg-shell`),d=u.querySelector(`.cfg-top`),f=u.querySelector(n===`summary`?`.cfg-summary`:`.cfg-dock`),p=d.offsetTop+d.offsetHeight,m=Math.max(32,f.offsetTop-p),h=n===`wheels`,g=n===`lighting`,_=h?o[0]:g?s:{x:i/2,y:n===`summary`?a/2:r.centerY??a/2},v=h?Math.min(c*.68,m*.73,535):Math.min(c*.44,m*.33,318),y=p+m*(g?.39:.5);!h&&!g&&(t.style.maxWidth=m*(n===`summary`?.84*r.geometry.overhead.width/r.geometry.overhead.height:r.fit??2.48)+`px`);let b=h||g?v/(h?o[0].radius*2:s.span??180)*i/t.offsetWidth:1;return{transformOrigin:`50% 50%`,scale:b,x:(.5-_.x/i)*t.offsetWidth*b-(g?c*.12:0),y:(.5-_.y/a)*t.offsetHeight*b+y-l/2}}var $u={carbono:[`carbon`,`#3f4345`],"7tn":[`carbon`,`#44484a`],"5mb":[`carbon`,`#343638`],aluminio:[`metal`,`#9da3a6`],cepillado:[`metal`,`#a2a5a6`],diamar:[`metal`,`#5d626a`],nogal:[`wood`,`#684337`],roble:[`wood`,`#6e6056`],paldao:[`wood`,`#705743`],fineline:[`wood`,`#5f4737`],brillo:[`gloss`,`#17181c`]},ed={"negro-burdeos":`#191b20`,"negro-island":`#151719`,"negro-mojave":`#171619`,"pizarra-tiza":`#50555b`,"pizarra-ventilado":`#50555b`},td={"cuero-negro-tiza":`#eee9dc`,"sport-tex":`#efeade`,"cuero-gt":`#b9b9b9`};function nd(e,t,n,r){if(t?.kind!==`interior`)return;let i=t.options.find(e=>r.has(e.id)),a=i&&$u[i.id],o=[`tapizado`,`tapizados`,`habitaculo`,`asientos`].includes(t.id);if(!a&&!o)return;let s=n.stages.find(e=>e.kind===`interior`&&e.options.some(e=>e.swatch))?.options.find(e=>r.has(e.id)),c=s?.id||i?.id,l=a?.[0]||([`fleron`,`sport-tex`,`alcantara-cuero`,`n7s`].includes(c)?`fabric`:`leather`),u=a?.[1]||s?.swatch||`#333537`,d=e.stitches?.[c]||td[c],f=(a?i:s||i)?.label||t.title,p=document.createElement(`div`);p.className=`cfg-carrier cfg-cabin-plane cfg-material`,p.dataset.surface=l,p.setAttribute(`role`,`img`),p.setAttribute(`aria-label`,`Muestra orientativa de material · `+f),p.style.setProperty(`--sample`,u),p.style.setProperty(`--bolster`,ed[c]||u),d&&p.style.setProperty(`--seam`,d),(c?.includes(`ventilado`)||e.stitches?.[c]&&c.startsWith(`negro-`))&&p.classList.add(`cfg-perforated`),p.innerHTML=`<div class="cfg-grain"></div><div class="cfg-seam"></div>`;let m=!a&&(!s?.swatch||t.id===`asientos`);return{plane:p,key:t.id+`/`+c+`/`+i?.id,note:m?`Muestra ilustrativa · Falta la vista exacta del asiento.`:`Muestra ilustrativa · Tono y textura orientativos.`}}function rd(e,t,n,r,i,a){let o=n.map(({rotor:t,radius:n,setRotation:i})=>{let a=r/n*180/Math.PI;return i?(i(a),{rotate:i,radius:n}):(e.set(t,{rotation:a}),{rotate:e.quickSetter(t,`rotation`,`deg`),radius:n})});return e.fromTo(t,{x:r},{x:0,duration:i,delay:.2,ease:`power2.inOut`,overwrite:`auto`,onUpdate(){let n=Number(e.getProperty(t,`x`));for(let e of o)e.rotate(n/e.radius*180/Math.PI)},onComplete(){for(let e of o)e.rotate(0);a?.()}})}var id=[`model`,`exterior`,`colors`,`wheels`,`lighting`,`packages`],ad=e=>({model:`exterior`,colors:`exterior`,packages:`equipment`,summary:`exterior`})[e]||e;function od(e,t,n){let r=e.match||[];return r.every(e=>t.has(e))&&n.every(e=>r.includes(e))}function sd(e,t,n){return e.stages.filter(e=>n.includes(e.kind)&&e.options.length>1).flatMap(e=>e.options.filter(e=>t.has(e.id)).map(e=>e.id))}function cd(e){let t=new Image;return t.alt=e.alt,t.decoding=`async`,t.src=e.src.startsWith(`/media/`)&&location.protocol===`file:`?`.`+e.src:e.src,t}function ld(e,t,n){if(![`wheels`,`lighting`,`interior`,`equipment`,`packages`].includes(t.kind))return;let r=e.visuals[ad(t.kind)]?.find(e=>e.match?.length===1&&e.match[0]===n.id);if(!r)return;let i=cd(r);return i.alt=``,i.loading=`lazy`,i.className=`cfg-thumbnail`,i.addEventListener(`error`,()=>i.remove(),{once:!0}),i}function ud(e,t,n=()=>null){let r=e.querySelector(`.cfg-viewport`),i=e.querySelector(`.cfg-plate`),a=e.querySelector(`.cfg-sample`),o=e.querySelector(`.cfg-image-note`),s=e.closest(`.cfg-shell`)?.querySelector(`.cfg-summary`),c,l,u,d=0,f,p,m=!1,h,g,_,v=new Set;function y(e){if(v.has(e))return;v.add(e);let t=new Image;t.fetchPriority=`low`,t.src=e,t.decode().catch(()=>{})}function b(e,t){let n=t.wheels[0],i=e.offsetLeft+e.offsetWidth*n.x/t.width,a=e.offsetTop+e.offsetHeight*n.y/t.height,o=2.3;return{transformOrigin:`50% 50%`,scale:o,x:(r.clientWidth/2-i)*o,y:(r.clientHeight/2-a)*o}}function x(){f?.progress(1).kill(),p?.progress(1).kill(),h?.settle(),e.classList.remove(`cfg-arriving`,`cfg-summary-pending`)}let S=new MutationObserver(()=>{t()&&x()});S.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]});let C=r.clientWidth,w=r.clientHeight,T=new ResizeObserver(()=>{let e=r.clientWidth,t=r.clientHeight;(e!==C||t!==w)&&(C=e,w=t,p&&p.progress()<1&&p.progress(1),g&&(f?.progress(1).kill(),J.set(_||c,g())))});T.observe(r);async function E(v,S,C){let w=++d,T=S?.kind||`summary`,E=ad(T),D=new Set(C.lines.map(e=>e.optionId)),O=S?S.options.filter(e=>D.has(e.id)):[],k=v.stages.find(e=>e.kind===`colors`)?.options.find(e=>D.has(e.id)),A=E===`exterior`,j=sd(v,D,id),M=sd(v,D,[T]),N=n(),P=v.visuals.rig,F=P?[P.body,...P.wheels.map(e=>e.asset)]:[],ee=F.flatMap(e=>e.match||[]),I=P&&od({match:ee},D,j),L=(e,t)=>(e||[]).filter(e=>od(e,D,t)).sort((e,t)=>(t.match?.length||0)-(e.match?.length||0))[0],R=T===`summary`&&L(v.visuals.overhead,j),z=R||L(v.visuals[E],A?j:M),B=!R&&I&&(A||T===`wheels`&&!z);B&&(z=P.body);let te=!z&&N&&!P&&!v.visuals[E]?.length,V=te&&N.technical&&nd(N,S,v,D),ne=!V&&te&&(N.technical||(A||T===`wheels`||T===`lighting`)&&(T===`colors`||!M.length||T===`summary`)),re=te&&N[E];te&&T===`lighting`&&N.interior&&!v.visuals.interior?.length&&y(N.interior.src),re&&M.length===0&&(z=re,T===`interior`&&N.equipment&&!v.visuals.equipment?.length&&y(N.equipment.src),T!==`interior`&&N.overhead&&(y(N.overhead.src),y(N.overhead.mask)));let ie=!!z&&(E===`interior`||E===`equipment`),H=S?.id||`summary`,U=H!==u;u=H,x(),T===`summary`&&c&&U&&!t()&&e.classList.add(`cfg-summary-pending`),e.dataset.scene=E,e.classList.remove(`cfg-art-missing`),o.textContent=``,i.hidden=!0;let ae=O[0],W=S?ae?.label||S.title:v.model,oe=ae?.facts?.slice(0,3)||[];function se(){e.classList.remove(`cfg-summary-pending`),c?.remove(),c=l=void 0,i.hidden=!1,e.classList.add(`cfg-art-missing`),a.hidden=![`colors`,`summary`].includes(T)||!k?.swatch,a.hidden||(a.style.backgroundColor=k.swatch),i.querySelector(`.cfg-plate-title`).textContent=W,i.querySelector(`.cfg-plate-meta`).textContent=oe.length?oe.join(`   ·   `):S?ae?.description||``:[v.version,k?.label].filter(Boolean).join(` · `),o.textContent=a.hidden?`Fotografía de esta configuración pendiente.`:`Muestra de color orientativa. Fotografía de esta combinación pendiente.`,!t()&&U&&(f=J.fromTo(i,{y:14},{y:0,duration:.42,ease:`power3.out`}))}if(e.classList.toggle(`cfg-show-profile`,ne),g=_=null,V){let e=`material:`+V.key;if(e!==l){let n=c;c=document.createElement(`div`),c.className=`cfg-layer`,c.append(V.plane),r.append(c),n&&!t()?f=bu(n,c):n?.remove(),l=e}o.textContent=V.note,m=!0;return}if(ne){let n=c,i=N.technical&&(S?.id===`bandas`||S?.id===`techo`||O.some(e=>[N.glassRoofId,N.blackRoofId].includes(e.id))),a=(T===`summary`||i)&&!!N.overhead,u=N.technical?[...D].filter(e=>Object.hasOwn(N.rims,e)||Object.hasOwn(N.brakes||{},e)||[N.glassRoofId,N.blackRoofId,N.shadeId,`cristales-privacy`,`espejos-negros`,`espejos-carbono`,`6fc`,`6fq`,`pdls-negro`,`matrix-negro`].includes(e)||Object.hasOwn(N.stripes||{},e)).join(`/`):``,_=(T===`summary`?`summary:`:``)+(a?N.overhead.src:N.src)+u;if(!h||l!==_){let n=Zu(N,a,D),i=document.createElement(`div`);i.className=`cfg-layer`,i.append(n.plane),!m&&!t()&&e.classList.add(`cfg-arriving`);try{await n.ready}catch{w===d&&(e.classList.remove(`cfg-arriving`),se());return}if(w!==d)return;r.append(i),h=n,c=i,l=_}h.setPaint(k?.swatch,t());let v=h.plane;g=()=>Qu(r,v,T,N);let y=g();if(n!==c){if(J.set(c,y),n&&!t()){if(a)f=T===`summary`?xu(n,c,s,v):bu(n,c);else if(n.querySelector(`.cfg-cabin-plane`))f=bu(n,c);else{let e=document.createElement(`div`);e.className=`cfg-lift`,r.append(e),e.append(c),f=J.timeline({onComplete:()=>{e.replaceWith(c),n.remove()}}),f.to(n,{scale:1.15,yPercent:6,duration:.7,ease:`power2.inOut`},0).fromTo(e,{clipPath:`inset(0 0 100% 0)`},{clipPath:`inset(0 0 0% 0)`,duration:.73,ease:`power3.inOut`},0).fromTo(c,{scale:y.scale*.9},{scale:y.scale,duration:.82,ease:`power3.out`},0)}}else n?.remove();if(e.classList.remove(`cfg-summary-pending`),!a&&!m&&!t()&&v.offsetWidth>0){let t=v.offsetWidth/N.geometry.width;p=rd(J,v,h.wheels.map(e=>({...e,radius:e.radius*t})),((r.clientWidth+v.offsetWidth)/2+40)*(N.direction===`right`?-1:1),1.35,()=>e.classList.remove(`cfg-arriving`))}else e.classList.remove(`cfg-arriving`)}else t()?J.set(c,y):f=J.to(c,{...y,duration:.82,ease:`power3.inOut`});if(N.technical){let e=T!==`colors`&&!(T===`wheels`&&O.some(e=>N.rims[e.id]?.[1]||N.brakes?.[e.id]));o.textContent=e?`Esquema orientativo · Sin imagen exacta de la selección.`:`Ilustración técnica · Colores y detalles orientativos.`,!k?.swatch&&T===`colors`&&(o.textContent=`Tono ilustrativo · Pintura exacta pendiente.`)}else o.textContent=`Representación ilustrativa · `+N.label;m=!0;return}if(!z){m=!0,se();return}let ce=(T===`summary`?`summary:`:``)+(B?`rig`:R?`overhead`:ie?`cabin`:`shot`)+`:`+(B?JSON.stringify(P):z.src),le=!B&&z.focus||{x:50,y:50,scale:1},ue={transformOrigin:le.x+`% `+le.y+`%`,scale:le.scale,x:0,y:0},de=[...new Set((B?F:[z]).map(e=>e.rights))].join(` · `),fe=()=>{o.textContent=de;for(let[e,t]of z.credits||[]){let n=document.createElement(`a`);n.textContent=e,n.href=t,n.target=`_blank`,n.rel=`noopener noreferrer`,o.append(` · `,n)}z.adaptation&&o.append(` · `,z.adaptation)},pe=B&&T===`wheels`;if(c&&ce===l){_=ie?c.querySelector(`img`):c,g=()=>ie?vu(r,_,le):pe?b(c.firstElementChild,P):ue;let e=g();t()?J.set(_,e):f=J.to(_,{...e,duration:.76,ease:`power3.inOut`}),fe();return}let me=document.createElement(`div`);me.className=`cfg-layer`;let G=document.createElement(`div`);G.className=ie?`cfg-carrier cfg-cabin-plane cfg-cabin-`+T:`cfg-carrier`,R&&G.classList.add(`cfg-overhead-photo`);let he=cd(z);G.append(he);let K=[he],ge=[];if(B){G.classList.add(`cfg-rig`),G.style.aspectRatio=P.width+` / `+P.height,G.style.setProperty(`--rig-ratio`,P.width/P.height);for(let e of P.wheels){let t=cd(e.asset);t.className=`cfg-rotor`,t.alt=``;let n=document.createElement(`div`);n.className=`cfg-wheel-plane`,Object.assign(n.style,{left:(e.x-e.radius)*100/P.width+`%`,top:(e.y-e.radius)*100/P.height+`%`,width:e.radius*200/P.width+`%`,transform:`scaleX(`+(e.radiusX||e.radius)/e.radius+`)`}),n.append(t),G.append(n),K.push(t),ge.push(t)}}me.append(G);try{await Promise.all(K.map(e=>e.decode()))}catch{w===d&&(m=!0,se());return}if(w!==d)return;let _e=c;if(c=me,l=ce,r.append(me),_=ie?he:me,g=()=>ie?vu(r,he,le):pe?b(G,P):ue,J.set(_,g()),!t()&&_e?f=T===`summary`&&s?xu(_e,me,s,R?G:null):ie||_e.querySelector(`.cfg-cabin-plane`)?bu(_e,me):Su(_e,me,E===`equipment`?1:-1):_e?.remove(),e.classList.remove(`cfg-summary-pending`),!m&&B&&!t()){let e=ge.map(e=>({rotor:e,radius:e.parentElement.getBoundingClientRect().height/2}));e.every(e=>e.radius>0)&&(p=rd(J,G,e,(r.clientWidth+40)*(P.direction===`right`?-1:1),1.65))}m=!0,fe()}return{show:E,destroy(){d++,x(),S.disconnect(),T.disconnect(),r.replaceChildren()}}}function dd(e,t,n,r,i){let a=document.createElement(`span`);if(a.className=`cfg-picture`,a.setAttribute(`aria-hidden`,`true`),n?.swatch)return a.classList.add(`cfg-swatch`),a.style.setProperty(`--swatch`,n.swatch),a;if(!n)return;let o=ld(e,t,n);if(o)return a.append(o),a;if(!i||!i.technical&&t.options.length!==1||e.visuals.rig||e.visuals[t.kind===`model`?`exterior`:t.kind]?.length)return;let s=t.kind,{hubs:c,headlight:l,width:u,height:d}=i.geometry,f=s===`wheels`?c[0]:s===`lighting`?l:null;if(i.technical&&s===`wheels`&&!Object.hasOwn(i.rims,n.id))return;let p=s===`wheels`?i.src:i[s]?.src;if(a.dataset.part=s,s===`model`||s===`lighting`||i.technical&&s===`wheels`){let e=Zu(i,!1,new Set([n.id]));if(e.ready.catch(()=>a.remove()),e.setPaint(r,!0),a.append(e.plane),s===`model`)return a}else if(p){let e=new Image;e.alt=``,e.src=p,f||(e.className=`cfg-thumbnail`),a.append(e)}else return;if(f){let e=f.x*100/u,t=f.y*100/d,n=u*96/(f.radius?2*f.radius:f.span??200);Object.assign(a.firstChild.style,{width:n+`%`,left:`50%`,top:`50%`,transform:`translate(-`+e+`%,-`+t+`%)`})}return a}function fd(e){let t=document.createElement(`dl`);t.className=`cfg-stats`;for(let[n,r]of[[`Cilindrada`,`cm³`],[`Potencia`,`CV`],[`Torque`,`Nm`]]){let i=e?.join(` `).match(RegExp(`[0-9.]+ `+r));if(!i)continue;let a=document.createElement(`div`),o=document.createElement(`dt`),s=document.createElement(`dd`);o.textContent=n,s.textContent=i[0],a.append(o,s),t.append(a)}if(t.childElementCount)return t}function pd(e,t){let n=e.querySelector(`.cfg-price-label`),r=e.querySelector(`.cfg-price-delta`),i=e.querySelector(`strong`),a=e.querySelector(`[role="status"]`),o,s,c;function l(e,t){s=e,i.textContent=Wl(e/100,t)}function u(){c&&(c.kill(),c=null,e.classList.remove(`cfg-price-gain`,`cfg-price-loss`),J.set([n,r],{clearProps:`transform,opacity,visibility`}),r.textContent=``)}function d(){u(),n.textContent=o.title,l(o.cents,o.currency)}function f(){u(),e.setAttribute(`aria-busy`,`true`),n.textContent=s==null?`Calculando…`:`Actualizando…`}function p(){u(),o=s=void 0,n.textContent=`Sin cotización`,i.textContent=`—`,a.textContent=``,e.setAttribute(`aria-busy`,`false`)}function m(i,u){let f=o,{currency:p,total:m,estimated:h}=i,g=Math.round(m*100),_=h?`Total estimado`:`Precio configurado`,v=f?.currency===p?g-f.cents:0,y=s??g;if(o={cents:g,currency:p,title:_},e.setAttribute(`aria-busy`,`false`),a.textContent=_+` `+Wl(m,p),!u||!v||t()){d();return}let b=Math.sign(v),x=b>0,S=b*6;if(n.textContent=_,r.textContent=(x?`+ `:`− `)+Wl(Math.abs(v)/100,p),e.classList.add(x?`cfg-price-gain`:`cfg-price-loss`),c=J.timeline({defaults:{ease:`power2.out`},onComplete:d}),c.to(n,{y:-S,autoAlpha:0,duration:.16},0),c.fromTo(r,{y:S,autoAlpha:0},{y:0,autoAlpha:1,duration:.24},.07),c.to(r,{y:-S,autoAlpha:0,duration:.22},.78),c.fromTo(n,{y:S,autoAlpha:0},{y:0,autoAlpha:1,duration:.24,immediateRender:!1},.9),b*(g-y)<=0){l(g,p);return}let C=y%100||g%100?1:100,w=x?Math.floor:Math.ceil,T={cents:y};c.to(T,{cents:g,duration:.8,onUpdate:()=>l(w(T.cents/C)*C,p)},0)}let h=new MutationObserver(()=>{t()&&c&&d()});return h.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]}),{pending:f,confirm:m,unavailable:p,destroy(){h.disconnect(),u()}}}function md(e,t,n){let r=document.createElement(e);return t&&(r.className=t),n!=null&&(r.textContent=n),r}function hd(e,t,{connected:n,reduced:r}){let i=`vehicles/`+encodeURIComponent(t.id)+`/configurator`,a,o,s,c=[],l=[],u=0,d,f,p,m;e.innerHTML=`<div class="cfg-shell">
    <section class="cfg-art" aria-label="Vista de la configuración">
      <div class="cfg-viewport"></div>
      <div class="cfg-plate" hidden><span class="cfg-sample" hidden></span>
        <strong class="cfg-plate-title"></strong><p class="cfg-plate-meta"></p></div>
      <p class="cfg-image-note"></p>
    </section>
    <div class="cfg-top">
      <div class="cfg-brand"><a class="cfg-back" data-motion-icon aria-label="Volver a la ficha" title="Volver a la ficha">${au(`arrow-left`)}</a>
        <a href="#inicio" aria-label="CarsMotion, inicio"><img alt="CarsMotion" src="./media/logo.webp"></a>
      </div>
      <nav class="cfg-nav" aria-label="Etapas de configuración"></nav>
      <div class="cfg-price" aria-busy="true">
        <span class="cfg-price-caption" aria-hidden="true">
          <span class="cfg-price-label">Calculando…</span>
          <span class="cfg-price-delta"></span>
        </span>
        <strong aria-hidden="true">—</strong>
        <span class="sr-only" role="status"></span>
      </div>
    </div>
    <p class="cfg-notice" role="status" hidden></p>
    <div class="cfg-work" hidden>
      <div class="cfg-identity"><span class="cfg-maker"></span><h1 tabindex="-1"></h1></div>
      <section class="cfg-choices" aria-labelledby="cfg-stage-title">
        <div class="cfg-dock">
          <div class="cfg-caption">
            <p class="cfg-index"></p><h2 id="cfg-stage-title" tabindex="-1"></h2>
            <p class="cfg-description"></p>
          </div>
          <div class="cfg-options"></div>
          <div class="cfg-controls"><button class="cfg-prev" type="button" data-motion-icon aria-label="Etapa anterior">${au(`arrow-left`)}</button>
            <button class="cfg-next pill-button button-dark" type="button"></button></div>
        </div>
        <div class="cfg-summary" hidden></div>
        <button class="cfg-info" type="button" aria-haspopup="dialog" data-motion-plain>Datos y fuentes</button>
        <dialog class="cfg-sources" aria-labelledby="cfg-info-title">
          <form method="dialog"><h3 id="cfg-info-title">Datos y fuentes</h3>
            <button type="submit" aria-label="Cerrar" data-motion-icon>${au(`x`)}</button></form>
          <p class="cfg-edition"></p><div class="cfg-specs"></div><ul></ul>
        </dialog>
      </section>
    </div></div>`;let h=t=>e.querySelector(t),g=ud(h(`.cfg-art`),r,()=>o),_=pd(h(`.cfg-price`),r);h(`.cfg-back`).href=`#autos/ficha/`+encodeURIComponent(t.id),h(`h1`).textContent=[t.name,t.version].filter(Boolean).join(` `),h(`.cfg-maker`).textContent=t.brandName||Ml.find(e=>e.id===t.brand)?.name||t.brand;let v=h(`.cfg-notice`),y=h(`.cfg-nav`),b=h(`.cfg-options`);for(let e of[y,b])e.addEventListener(`wheel`,t=>{t.ctrlKey||t.shiftKey||t.deltaX||e.scrollWidth<=e.clientWidth||(t.preventDefault(),e.scrollLeft+=t.deltaY)},{passive:!1});let x=h(`.cfg-summary`),S=h(`.cfg-sources`);h(`.cfg-info`).onclick=()=>S.showModal();let C=e=>Wl(e,a.currency);function w(e,t,n=`Reintentar`){if(v.replaceChildren(),v.hidden=!e,e&&(v.append(document.createTextNode(e+` `)),t)){let e=md(`button`,`text-link`,n);e.type=`button`,e.onclick=t,v.append(e)}}function T(){let e=x.querySelector(`.cfg-contact`);if(!e)return;let t=d?.whatsappUrl&&/^https:\/\/wa\.me\/\d+\?text=/.test(d.whatsappUrl),n=md(`a`,`pill-button button-dark`,`Consultar por WhatsApp`);if(t){let e=new URL(d.whatsappUrl);if(location.protocol===`https:`&&!/^(localhost|127\.|\[::1\]|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname)){let t=new URL(h(`.cfg-back`).hash,location.origin+location.pathname);e.searchParams.set(`text`,e.searchParams.get(`text`)+`
`+t.href)}n.href=e.href,n.target=`_blank`,n.rel=`noopener noreferrer`}let r=d?`WhatsApp no disponible`:`Calculando…`;e.replaceChildren(t?n:md(`p`,`cfg-unavailable`,r)),Jl(e)}async function E(e=!1){f?.abort();let t=new AbortController;f=t,d=null,w(``),_.pending(),T();try{if(n){let e=await fetch(`/api/public/`+i+`/quote`,{method:`POST`,credentials:`omit`,cache:`no-store`,signal:t.signal,headers:{"Content-Type":`application/json`},body:JSON.stringify({revision:s,selected:l})});if(t.signal.aborted)return;if(!e.ok){if(e.status===409||e.status===404){_.unavailable(),w(`La publicación cambió. Actualizá sus opciones para continuar.`,j,`Actualizar`);return}throw Error(`No se pudo validar la cotización.`)}let n=await e.json();if(t.signal.aborted)return;d=n}else d=hu(a,l);_.confirm(d,e),u===c.length&&D(d),T()}catch{t.signal.aborted||(_.unavailable(),w(`No se pudo validar la cotización.`,E))}}function D(t){x.replaceChildren();let r=md(`div`,`cfg-breakdown`),i=a.stages.find(e=>e.kind===`colors`)?.options.find(e=>t.lines.some(t=>t.optionId===e.id));for(let[n,s]of c.entries()){let c=t.lines.filter(e=>e.stageId===s.id);if(!c.length)continue;let l=s.options.some(e=>!e.standard&&e.available!==!1),u=md(l?`button`:`div`,`cfg-review`),d=e.classList.contains(`cfg-extended`)?s.title:{model:`Versión`,wheels:`Llantas`,colors:`Pintura`}[s.kind]||s.title;u.append(md(`span`,`cfg-review-heading`,d));let f=s.options.find(e=>e.id===c[0]?.optionId),p=dd(a,s,f,i?.swatch,o);p&&u.append(p);for(let e of c){let t=md(`span`,`cfg-review-line`,e.label);e.price&&t.append(md(`small`,``,`+ `+C(e.price))),u.append(t)}l&&(u.type=`button`,u.setAttribute(`aria-label`,`Editar `+s.title),u.onclick=()=>O(n)),r.append(u)}r.classList.toggle(`cfg-scroll`,r.childElementCount>5||!!r.querySelector(`.cfg-review-line + .cfg-review-line`));let s=md(`dl`,`cfg-bill`),l=t.extras?[[`Precio base`,t.basePrice],[`Adicionales`,t.extras]]:[];l.push([t.estimated?`Total estimado`:`Total`,t.total]);for(let[e,t]of l){let r=md(`div`);r.append(md(`dt`,``,e),md(`dd`,``,d||!n?C(t):`Calculando…`)),s.append(r)}let u=md(`div`,`cfg-finish`);u.append(s,md(`div`,`cfg-contact`)),r.childElementCount&&x.append(r),x.append(u),T()}function O(t){S.open&&S.close(),u=Math.max(0,Math.min(t,c.length)),A(!0),(u===c.length?y.children[u]:h(`#cfg-stage-title`)).focus({preventScroll:!0}),e.getBoundingClientRect().top<-40&&e.scrollIntoView({block:`start`,behavior:r()?`instant`:`smooth`})}h(`.cfg-prev`).onclick=()=>u?O(u-1):h(`.cfg-back`).click(),h(`.cfg-next`).onclick=()=>O(u+1);function k(e,t,n){let r=e.kind===`model`&&fd(t.facts);if(r){b.append(r);return}let i=dd(a,e,t,n?.swatch,o);i&&b.append(i);let s=md(`div`,`cfg-included`);s.insertAdjacentHTML(`beforeend`,au(`check`)),s.append(`Incluido de serie`),b.append(s)}function A(t=!1){let n=c[u],i=d||hu(a,l);Array.from(y.children).forEach((e,t)=>t===u?e.setAttribute(`aria-current`,`step`):e.removeAttribute(`aria-current`));let s=y.children[u];s&&y.scrollWidth>y.clientWidth&&y.scrollTo({left:s.offsetLeft-y.offsetLeft-(y.clientWidth-s.offsetWidth)/2,behavior:r()?`instant`:`smooth`});let f=[`interior`,`equipment`,`packages`],p=f.includes(e.dataset.kind)||f.includes(n?.kind);e.dataset.kind=n?.kind||`summary`;let _=a.stages.find(e=>e.kind===`colors`)?.options.find(e=>i.lines.some(t=>t.optionId===e.id));e.style.setProperty(`--cfg-paint`,_?.swatch||`#dde0db`);let v=n?.options.find(e=>i.lines.some(t=>t.optionId===e.id)),S=n?.mode===`single`,w=n?.kind===`model`,O=f.includes(n?.kind)&&n.options.every(e=>e.standard),j=w?h(`.cfg-maker`).textContent:n?.title||`Resumen`;h(`.cfg-index`).textContent=O?j+` · De serie`:j,h(`#cfg-stage-title`).textContent=n?S&&v?v.label:n.title:`Tu configuración`,h(`.cfg-description`).textContent=w?[a.market,a.year,`0 km`].join(` · `):S&&v?v.description:``,n?.kind===`equipment`&&O&&o?.equipment?.caption&&!a.visuals.equipment?.length&&!a.visuals.rig&&(h(`.cfg-description`).textContent=o.equipment.caption);let M=h(`.cfg-prev`);M.setAttribute(`aria-label`,u?`Etapa anterior`:`Volver a la ficha`),M.hidden=!u;let N=h(`.cfg-next`);N.replaceChildren(u===c.length-1?`Ver resumen`:`Continuar`),N.insertAdjacentHTML(`beforeend`,au(`arrow-right`)),Jl(h(`.cfg-controls`)),h(`.cfg-dock`).hidden=!n,h(`.cfg-info`).hidden=!n,x.replaceChildren(),b.replaceChildren(),b.classList.toggle(`cfg-strip`,!!n&&(n.options.length>7||n.options.length>1&&n.kind!==`colors`)),b.classList.toggle(`cfg-many`,!!n&&n.options.length>1&&n.kind!==`colors`),x.hidden=!!n;let P=h(`.cfg-sources ul`),F=h(`.cfg-specs`);if(F.replaceChildren(),P.replaceChildren(),!n)D(i);else{let e=new Set;for(let t of a.stages.filter(e=>!c.includes(e)))for(let n of t.options.filter(e=>e.standard)){n.sources.forEach(t=>e.add(t));let t=md(`div`,`cfg-option-facts`);t.append(md(`strong`,``,n.label));for(let e of[n.description,...n.facts||[]].filter(Boolean))t.append(md(`p`,``,e));F.append(t)}for(let t of n.options){t.sources.forEach(t=>e.add(t));let o=i.lines.some(e=>e.optionId===t.id),s=md(`button`,`cfg-option`);s.type=`button`,s.dataset.option=t.id,s.setAttribute(`aria-pressed`,String(o));let c=i.lines.find(e=>e.optionId===t.id)?.included&&!t.standard,u=t.standard?`De serie`:c?`Incluido en el paquete`:t.price?`+ `+C(t.price):`Sin adicional`,f;try{if(t.available===!1)throw Error(`Sin disponibilidad`);if(c&&!l.includes(t.id))throw Error(`Incluido en el paquete`);f=gu(a,l,n,t)}catch(e){s.disabled=!0,u=e.message}let p=S&&n.options.length===1;if(s.setAttribute(`aria-label`,t.label+` · `+u),t.swatch&&n.kind===`colors`)s.classList.add(`cfg-color`),s.style.setProperty(`--swatch`,t.swatch),s.title=t.label+` · `+u,s.innerHTML=`<span class="cfg-swatch"></span>`,o&&(h(`.cfg-description`).textContent=[u,t.description].filter(Boolean).join(` · `));else{let e=ld(a,n,t);e?s.append(e):t.swatch&&s.append(dd(a,n,t)),s.append(md(`strong`,``,t.label),md(`small`,``,u))}if(s.disabled&&!o&&(s.title=u),o&&(t.description||t.facts?.length)){let e=md(`div`,`cfg-option-facts`);e.append(md(`strong`,``,t.label)),t.description&&e.append(md(`p`,``,t.description));for(let n of t.facts||[])e.append(md(`p`,``,n));F.append(e)}s.onclick=()=>{if(!f||n.mode===`single`&&o)return;l=f,d=null;let e=b.scrollLeft;A(),r()||J.fromTo(h(`.cfg-caption`),{opacity:.4,y:4},{opacity:1,y:0,duration:.32,overwrite:!0}),b.scrollLeft=e,Array.from(b.children).find(e=>e.dataset.option===t.id)?.focus({preventScroll:!0}),E(!0)},O||(p?k(n,t,_):b.append(s))}for(let t of a.sources.filter(t=>e.has(t.id))){let e=md(`a`,``,t.title);e.href=t.url,e.target=`_blank`,e.rel=`noopener noreferrer`;let n=md(`li`);n.append(e,` · `+t.market+` · `+t.consulted),P.append(n)}}b.hidden=!b.childElementCount,t&&(b.scrollLeft=0),g.show(a,n,i),T(),m?.progress(1).kill(),t&&n&&!r()&&(m=J.fromTo([h(`.cfg-caption`),b],{y:12,opacity:0},{y:0,opacity:1,delay:p?.46:.18,duration:.47,ease:`power3.out`,clearProps:`transform,opacity`}))}async function j(){p?.abort(),f?.abort();let r=new AbortController;p=r,d=null,_.pending(),T(),a||(h(`.cfg-work`).hidden=!0),a||w(`Cargando configuración…`);try{let d=n?await Bl(i,r.signal):{revision:1,definition:Pl(t.id)};if(!d?.definition)throw Error(`Configuración inexistente.`);if(r.signal.aborted)return;if(a&&s===d.revision){E();return}let f=a,p=new Set(l),m=c[u]?.id;if(a=d.definition,o=Yu(t,a),c=a.stages.filter(e=>e.kind!==`model`||e.options.some(e=>!e.standard&&e.available!==!1)),s=d.revision,l=pu(a),f){for(let e of a.stages)for(let t of e.options)if(p.has(t.id)&&!l.includes(t.id))try{l=gu(a,l,e,t)}catch{}u=m?Math.max(0,c.findIndex(e=>e.id===m)):c.length}h(`.cfg-edition`).textContent=[a.market,a.year,`0 km`].join(` · `);let g=c.length>6||c.some((e,t)=>c.findIndex(t=>e.kind===t.kind)!==t);e.classList.toggle(`cfg-extended`,g),h(`.cfg-maker`).textContent=[t.brandName||Ml.find(e=>e.id===t.brand)?.name||t.brand,a.market,a.year].join(` · `),y.replaceChildren(...[...c.map(e=>e.title),`Resumen`].map((e,t)=>{let n=md(`button`,``,g?e:{model:`Versión`,colors:`Pintura`,wheels:`Llantas`,lighting:`Luces`,interior:`Interior`,equipment:`Equipo`,packages:`Paquetes`}[c[t]?.kind]||e);return n.setAttribute(`aria-label`,e),n.type=`button`,n.onclick=()=>O(t),n})),h(`.cfg-work`).hidden=!1,A(),E()}catch(e){if(r.signal.aborted)return;_.unavailable(),w(e.status===404?`Esta configuración dejó de estar disponible.`:`No se pudo cargar la configuración.`,j)}}return Jl(e),j(),{refresh:j,destroy(){f?.abort(),p?.abort(),m?.kill(),_.destroy(),S.open&&S.close(),g.destroy(),e.replaceChildren()}}}function gd(e=``){return e.trim().split(` `).filter(e=>!!e.trim())}function _d(e){Object.keys(e).forEach(t=>{try{e[t]=null}catch{}try{delete e[t]}catch{}})}function vd(e,t=0){return setTimeout(e,t)}function yd(){return Date.now()}function bd(e){return window.getComputedStyle(e,null)}function xd(e,t=`x`){let n=bd(e),r=n.transform||n.webkitTransform;if(!r||r===`none`)return 0;let i=new DOMMatrixReadOnly(r);return t===`x`?i.m41:i.m42}function Sd(e){return typeof e==`object`&&!!e&&!!e.constructor&&Object.prototype.toString.call(e).slice(8,-1)===`Object`}function Cd(e){return typeof HTMLElement<`u`&&e instanceof HTMLElement||!!e&&typeof e==`object`&&(e.nodeType===1||e.nodeType===11)}function wd(e,...t){let n=Object(e);for(let e=0;e<t.length;e+=1){let r=t[e];if(r==null||Cd(r))continue;let i=r,a=Object.keys(Object(i));for(let e=0,t=a.length;e<t;e+=1){let t=a[e];if(t===`__proto__`||t===`constructor`||t===`prototype`)continue;let r=Object.getOwnPropertyDescriptor(i,t);if(!r||!r.enumerable)continue;let o=i[t];Sd(n[t])&&Sd(o)?o.__swiper__?n[t]=o:wd(n[t],o):!Sd(n[t])&&Sd(o)?(n[t]={},o.__swiper__?n[t]=o:wd(n[t],o)):n[t]=o}}return n}function Td(e,t,n){e.style.setProperty(t,n)}function Ed(e,t=``){let n=[...e.children];return e instanceof HTMLSlotElement&&n.push(...e.assignedElements()),t?n.filter(e=>e.matches(t)):n}function Dd(e,t){let n=[t];for(;n.length>0;){let t=n.shift();if(e===t)return!0;n.push(...t.children,...t.shadowRoot?t.shadowRoot.children:[],...t.assignedElements?t.assignedElements():[])}return!1}function Od(e,t){let n=t.contains(e);return!n&&t instanceof HTMLSlotElement&&(n=[...t.assignedElements()].includes(e),n||=Dd(e,t)),n}function kd(e){try{console.warn(e)}catch{}}function Ad(e,t=[]){let n=document.createElement(e);return n.classList.add(...Array.isArray(t)?t:gd(t)),n}function jd(e,t){let n=[],r=e.previousElementSibling;for(;r;)(!t||r.matches(t))&&n.push(r),r=r.previousElementSibling;return n}function Md(e,t){let n=[],r=e.nextElementSibling;for(;r;)(!t||r.matches(t))&&n.push(r),r=r.nextElementSibling;return n}function Nd(e,t){return window.getComputedStyle(e,null).getPropertyValue(t)}function Pd(e){if(e&&e.parentNode)return[...e.parentNode.children].indexOf(e)}function Fd(e,t){let n=[],r=e.parentElement;for(;r;)(!t||r.matches(t))&&n.push(r),r=r.parentElement;return n}function Id(e,t,n){{let n=window.getComputedStyle(e,null);return e[t===`width`?`offsetWidth`:`offsetHeight`]+parseFloat(n.getPropertyValue(t===`width`?`margin-right`:`margin-top`))+parseFloat(n.getPropertyValue(t===`width`?`margin-left`:`margin-bottom`))}}var Ld;function Rd(){return typeof window>`u`?{touch:!1}:{touch:`ontouchstart`in window||navigator.maxTouchPoints>0}}function zd(){return Ld||=Rd(),Ld}var Bd;function Vd({userAgent:e}={}){if(typeof window>`u`)return{ios:!1,android:!1};let t=zd(),n=navigator.platform,r=e||navigator.userAgent,i={ios:!1,android:!1},a=/(Android);?[\s/]+([\d.]+)?/.test(r),o=/(iPhone\sOS|iOS|iPod)/.test(r),s=/iPad/.test(r),c=n===`MacIntel`&&t.touch&&navigator.maxTouchPoints>1,l=s||c;return a&&n!==`Win32`&&(i.os=`android`,i.android=!0),(l||o)&&(i.os=`ios`,i.ios=!0),i}function Hd(e={}){return Bd||=Vd(e),Bd}var Ud;function Wd(){if(typeof window>`u`)return{isSafari:!1,isWebView:!1,need3dFix:!1};let e=Hd(),t=navigator.userAgent,n=t.toLowerCase(),r=n.includes(`safari`)&&!n.includes(`chrome`)&&!n.includes(`android`),i=/(iPhone|iPod|iPad).*AppleWebKit(?!.*Safari)/i.test(t);return{isSafari:r,isWebView:i,need3dFix:r||i&&e.ios}}function Gd(){return Ud||=Wd(),Ud}var Kd=(e,t)=>{if(!e||e.destroyed||!e.params||!e.params.lazyPreload)return;let n=t.closest(e.isElement?`swiper-slide`:`.${e.params.slideClass}`);if(n){let t=n.querySelector(`.${e.params.lazyPreloaderClass}`);!t&&e.isElement&&(n.shadowRoot?t=n.shadowRoot.querySelector(`.${e.params.lazyPreloaderClass}`):requestAnimationFrame(()=>{if(n.shadowRoot){let t=n.shadowRoot.querySelector(`.${e.params.lazyPreloaderClass}`);t&&!t.lazyPreloaderManaged&&t.remove()}})),t&&!t.lazyPreloaderManaged&&t.remove()}},qd=(e,t)=>{if(!e.slides[t])return;let n=e.slides[t].querySelector(`[loading="lazy"]`);n&&n.removeAttribute(`loading`)},Jd=e=>{if(!e||e.destroyed||!e.params||!e.params.lazyPreload)return;let t=e.params.lazyPreloadPrevNext,n=e.slides.length;if(!n||!t||t<0)return;t=Math.min(t,n);let r=e.params.slidesPerView===`auto`?e.slidesPerViewDynamic():Math.ceil(e.params.slidesPerView),i=e.activeIndex;if(e.params.grid&&(e.params.grid.rows??1)>1){let n=i,a=[n-t];a.push(...Array.from({length:t}).map((e,t)=>n+r+t)),e.slides.forEach((t,n)=>{t.column!==void 0&&a.includes(t.column)&&qd(e,n)});return}let a=i+r-1;if(e.params.rewind||e.params.loop)for(let r=i-t;r<=a+t;r+=1){let t=(r%n+n)%n;(t<i||t>a)&&qd(e,t)}else for(let r=Math.max(i-t,0);r<=Math.min(a+t,n-1);r+=1)r!==i&&(r>a||r<i)&&qd(e,r)};function Yd(e,t=`window`,n){if(!e||t===`container`&&!n)return;let r=!1,i=t===`window`?window.innerHeight:n.clientHeight,a=Object.keys(e).map(e=>{if(typeof e==`string`&&e.indexOf(`@`)===0){let t=parseFloat(e.substr(1));return{value:i*t,point:e}}return{value:e,point:e}});a.sort((e,t)=>parseInt(String(e.value),10)-parseInt(String(t.value),10));for(let e=0;e<a.length;e+=1){let{point:i,value:o}=a[e];t===`window`?window.matchMedia(`(min-width: ${o}px)`).matches&&(r=i):o<=n.clientWidth&&(r=i)}return r||`max`}var Xd=(e,t)=>!!(e.grid&&t.grid&&t.grid.rows>1);function Zd(){let e=this,{realIndex:t,initialized:n,params:r,el:i}=e,a=r.breakpoints;if(!a||a&&Object.keys(a).length===0)return;let o=r.breakpointsBase===`window`||!r.breakpointsBase?r.breakpointsBase:`container`,s=[`window`,`container`].includes(r.breakpointsBase)||!r.breakpointsBase?e.el:document.querySelector(r.breakpointsBase),c=e.getBreakpoint(a,o,s);if(!c||e.currentBreakpoint===c)return;let l=a,u=(c in l?l[c]:void 0)||e.originalParams,d=Xd(e,r),f=Xd(e,u),p=e.params.grabCursor,m=u.grabCursor,h=r.enabled;d&&!f?(i.classList.remove(`${r.containerModifierClass}grid`,`${r.containerModifierClass}grid-column`),e.emitContainerClasses()):!d&&f&&(i.classList.add(`${r.containerModifierClass}grid`),(u.grid.fill&&u.grid.fill===`column`||!u.grid.fill&&r.grid.fill===`column`)&&i.classList.add(`${r.containerModifierClass}grid-column`),e.emitContainerClasses()),p&&!m?e.unsetGrabCursor():!p&&m&&e.setGrabCursor();let g=(e,t)=>e[t];[`navigation`,`pagination`,`scrollbar`].forEach(t=>{let n=g(u,t);if(n===void 0)return;let i=g(r,t),a=typeof i==`object`&&!!i&&i.enabled,o=typeof n==`object`&&!!n&&n.enabled,s=e[t];a&&!o&&s?.disable?.(),!a&&o&&s?.enable?.()});let _=u.direction&&u.direction!==r.direction,v=r.loop&&(u.slidesPerView!==r.slidesPerView||_),y=r.loop;_&&n&&e.changeDirection(),wd(e.params,u);let b=e.params.enabled,x=e.params.loop;Object.assign(e,{allowTouchMove:e.params.allowTouchMove,allowSlideNext:e.params.allowSlideNext,allowSlidePrev:e.params.allowSlidePrev}),h&&!b?e.disable():!h&&b&&e.enable(),e.currentBreakpoint=c,e.emit(`_beforeBreakpoint`,u),n&&(v?(e.loopDestroy(),e.updateSlides(),e.loopCreate(t)):!y&&x?(e.updateSlides(),e.loopCreate(t)):y&&!x&&e.loopDestroy()),e.emit(`breakpoint`,u)}var Qd={setBreakpoint:Zd,getBreakpoint:Yd};function $d(){let e=this,{isLocked:t,params:n}=e,{slidesOffsetBefore:r}=n;if(r){let t=e.slides.length-1,n=e.slidesGrid[t]+e.slidesSizesGrid[t]+r*2;e.isLocked=e.size>n}else e.isLocked=e.snapGrid.length===1;n.allowSlideNext===!0&&(e.allowSlideNext=!e.isLocked),n.allowSlidePrev===!0&&(e.allowSlidePrev=!e.isLocked),t&&t!==e.isLocked&&(e.isEnd=!1),t!==e.isLocked&&e.emit(e.isLocked?`lock`:`unlock`)}var ef={checkOverflow:$d};function tf(e,t){let n=[];return e.forEach(e=>{typeof e==`object`?Object.keys(e).forEach(r=>{e[r]&&n.push(t+r)}):typeof e==`string`&&n.push(t+e)}),n}function nf(){let e=this,{classNames:t,params:n,rtl:r,el:i,device:a}=e,o=tf([`initialized`,n.direction,{"free-mode":e.params.freeMode&&n.freeMode.enabled},{autoheight:n.autoHeight},{rtl:r},{grid:n.grid&&n.grid.rows>1},{"grid-column":n.grid&&n.grid.rows>1&&n.grid.fill===`column`},{android:a.android},{ios:a.ios},{"css-mode":n.cssMode},{centered:n.cssMode&&n.centeredSlides},{"watch-progress":n.watchSlidesProgress}],n.containerModifierClass);t.push(...o),i.classList.add(...t),e.emitContainerClasses()}function rf(){let e=this,{el:t,classNames:n}=e;t&&typeof t!=`string`&&(t.classList.remove(...n),e.emitContainerClasses())}var af={addClasses:nf,removeClasses:rf},of={init:!0,direction:`horizontal`,oneWayMovement:!1,swiperElementNodeName:`SWIPER-CONTAINER`,touchEventsTarget:`wrapper`,initialSlide:0,speed:300,cssMode:!1,updateOnWindowResize:!0,resizeObserver:!0,nested:!1,createElements:!1,eventsPrefix:`swiper`,enabled:!0,focusableElements:`input, select, option, textarea, button, video, label`,width:null,height:null,preventInteractionOnTransition:!1,userAgent:null,url:null,edgeSwipeDetection:!1,edgeSwipeThreshold:20,autoHeight:!1,setWrapperSize:!1,virtualTranslate:!1,effect:`slide`,breakpoints:void 0,breakpointsBase:`window`,spaceBetween:0,slidesPerView:1,slidesPerGroup:1,slidesPerGroupSkip:0,slidesPerGroupAuto:!1,centeredSlides:!1,centeredSlidesBounds:!1,slidesOffsetBefore:0,slidesOffsetAfter:0,normalizeSlideIndex:!0,centerInsufficientSlides:!1,snapToSlideEdge:!1,watchOverflow:!0,roundLengths:!1,touchRatio:1,touchAngle:45,simulateTouch:!0,shortSwipes:!0,longSwipes:!0,longSwipesRatio:.5,longSwipesMs:300,followFinger:!0,allowTouchMove:!0,threshold:5,touchMoveStopPropagation:!1,touchStartPreventDefault:!0,touchStartForcePreventDefault:!1,touchReleaseOnEdges:!1,uniqueNavElements:!0,resistance:!0,resistanceRatio:.85,watchSlidesProgress:!1,grabCursor:!1,preventClicks:!0,preventClicksPropagation:!0,slideToClickedSlide:!1,loop:!1,loopAddBlankSlides:!0,loopAdditionalSlides:0,loopPreventsSliding:!0,rewind:!1,allowSlidePrev:!0,allowSlideNext:!0,swipeHandler:null,noSwiping:!0,noSwipingClass:`swiper-no-swiping`,noSwipingSelector:null,passiveListeners:!0,maxBackfaceHiddenSlides:10,containerModifierClass:`swiper-`,slideClass:`swiper-slide`,slideBlankClass:`swiper-slide-blank`,slideActiveClass:`swiper-slide-active`,slideVisibleClass:`swiper-slide-visible`,slideFullyVisibleClass:`swiper-slide-fully-visible`,slideNextClass:`swiper-slide-next`,slidePrevClass:`swiper-slide-prev`,wrapperClass:`swiper-wrapper`,lazyPreload:!0,lazyPreloaderClass:`swiper-lazy-preloader`,lazyPreloadPrevNext:0,runCallbacksOnInit:!0,_emitClasses:!1},sf={on(e,t,n){let r=this;if(!r.eventsListeners||r.destroyed||typeof t!=`function`)return r;let i=n?`unshift`:`push`;return e.split(` `).forEach(e=>{r.eventsListeners[e]||(r.eventsListeners[e]=[]),r.eventsListeners[e][i](t)}),r},once(e,t,n){let r=this;if(!r.eventsListeners||r.destroyed||typeof t!=`function`)return r;let i=function(...n){r.off(e,i),i.__emitterProxy&&delete i.__emitterProxy,t.apply(r,n)};return i.__emitterProxy=t,r.on(e,i,n)},onAny(e,t){let n=this;if(!n.eventsListeners||n.destroyed||typeof e!=`function`)return n;let r=t?`unshift`:`push`;return n.eventsAnyListeners.indexOf(e)<0&&n.eventsAnyListeners[r](e),n},offAny(e){let t=this;if(!t.eventsListeners||t.destroyed||!t.eventsAnyListeners)return t;let n=t.eventsAnyListeners.indexOf(e);return n>=0&&t.eventsAnyListeners.splice(n,1),t},off(e,t){let n=this;return!n.eventsListeners||n.destroyed||!n.eventsListeners||e.split(` `).forEach(e=>{t===void 0?n.eventsListeners[e]=[]:n.eventsListeners[e]&&n.eventsListeners[e].forEach((r,i)=>{(r===t||r.__emitterProxy&&r.__emitterProxy===t)&&n.eventsListeners[e].splice(i,1)})}),n},emit(...e){let t=this;if(!t.eventsListeners||t.destroyed||!t.eventsListeners)return t;let n,r,i;if(typeof e[0]==`string`||Array.isArray(e[0]))n=e[0],r=e.slice(1,e.length),i=t;else{let a=e[0];n=a.events,r=a.data??[],i=a.context||t}return r.unshift(i),(Array.isArray(n)?n:n.split(` `)).forEach(e=>{t.eventsAnyListeners&&t.eventsAnyListeners.length&&t.eventsAnyListeners.forEach(t=>{t.apply(i,[e,...r])}),t.eventsListeners&&t.eventsListeners[e]&&t.eventsListeners[e].forEach(e=>{e.apply(i,r)})}),t}};function cf(e){let t=this;t.destroyed||t.enabled&&(t.allowClick||(t.params.preventClicks&&e.preventDefault(),t.params.preventClicksPropagation&&t.animating&&(e.stopPropagation(),e.stopImmediatePropagation())))}function lf(){let e=this;e.destroyed||e.documentTouchHandlerProceeded||(e.documentTouchHandlerProceeded=!0,e.params.touchReleaseOnEdges&&(e.el.style.touchAction=`auto`))}function uf(e){let t=this;t.destroyed||(Kd(t,e.target),e.type===`error`||t.params.cssMode||t.params.slidesPerView!==`auto`&&!t.params.autoHeight||t.update())}function df(){let e=this,{params:t,el:n}=e;if(n&&n.offsetWidth===0)return;t.breakpoints&&e.setBreakpoint();let{allowSlideNext:r,allowSlidePrev:i,snapGrid:a}=e,o=e.virtual&&e.params.virtual?.enabled;e.allowSlideNext=!0,e.allowSlidePrev=!0,e.updateSize(),e.updateSlides(),e.updateSlidesClasses();let s=o&&t.loop;if((t.slidesPerView===`auto`||t.slidesPerView>1)&&e.isEnd&&!e.isBeginning&&!e.params.centeredSlides&&!s){let t=o?e.virtual.slides.length:e.slides.length;e.slideTo(t-1,0,!1,!0)}else e.params.loop&&!o?e.slideToLoop(e.realIndex,0,!1,!0):e.slideTo(e.activeIndex,0,!1,!0);if(e.autoplay&&e.autoplay.running&&e.autoplay.paused){let t=e.autoplay;clearTimeout(t.resizeTimeout),t.resizeTimeout=setTimeout(()=>{e.autoplay&&e.autoplay.running&&e.autoplay.paused&&e.autoplay.resume()},500)}e.allowSlidePrev=i,e.allowSlideNext=r,e.params.watchOverflow&&a!==e.snapGrid&&e.checkOverflow()}function ff(){let e=this;if(e.destroyed)return;let{wrapperEl:t,rtlTranslate:n,enabled:r}=e;if(!r)return;e.previousTranslate=e.translate,e.translate=e.isHorizontal()?-t.scrollLeft:-t.scrollTop,e.translate===0&&(e.translate=0),e.updateActiveIndex(),e.updateSlidesClasses();let i,a=e.maxTranslate()-e.minTranslate();i=a===0?0:(e.translate-e.minTranslate())/a,i!==e.progress&&e.updateProgress(n?-e.translate:e.translate),e.emit(`setTranslate`,e.translate,!1)}function pf(e){let t=this;if(t.destroyed)return;let n=t.touchEventsData,r=e.originalEvent??e;if(r.type!==`touchend`&&r.type!==`touchcancel`){if(n.touchId!==null||r.pointerId!==n.pointerId)return}else{let e=[...r.changedTouches].find(e=>e.identifier===n.touchId);if(!e||e.identifier!==n.touchId)return}if([`pointercancel`,`pointerout`,`pointerleave`,`contextmenu`].includes(r.type)&&!([`pointercancel`,`contextmenu`].includes(r.type)&&(t.browser.isSafari||t.browser.isWebView)))return;n.pointerId=null,n.touchId=null,n.startEventPath=void 0,n.lastMoveEvent=void 0;let{params:i,touches:a,rtlTranslate:o,slidesGrid:s,enabled:c}=t;if(!c||!i.simulateTouch&&r.pointerType===`mouse`)return;if(n.allowTouchCallbacks&&t.emit(`touchEnd`,r),n.allowTouchCallbacks=!1,!n.isTouched){n.isMoved&&i.grabCursor&&t.setGrabCursor(!1),n.isMoved=!1,n.startMoving=!1;return}i.grabCursor&&n.isMoved&&n.isTouched&&(t.allowSlideNext===!0||t.allowSlidePrev===!0)&&t.setGrabCursor(!1);let l=yd(),u=l-n.touchStartTime;if(t.allowClick){let e=r.path??(r.composedPath&&r.composedPath());t.updateClickedSlide(e&&e[0],e),t.emit(`tap click`,r),u<300&&l-n.lastClickTime<300&&t.emit(`doubleTap doubleClick`,r)}if(n.lastClickTime=yd(),vd(()=>{t.destroyed||(t.allowClick=!0)}),!n.isTouched||!n.isMoved||!t.swipeDirection||a.diff===0&&!n.loopSwapReset||n.currentTranslate===n.startTranslate&&!n.loopSwapReset){n.isTouched=!1,n.isMoved=!1,n.startMoving=!1;return}n.isTouched=!1,n.isMoved=!1,n.startMoving=!1;let d;if(d=i.followFinger?o?t.translate:-t.translate:-(n.currentTranslate??0),i.cssMode)return;if(i.freeMode&&i.freeMode.enabled){t.freeMode.onTouchEnd({currentPos:d});return}let f=d>=-t.maxTranslate()&&!t.params.loop,p=0,m=t.slidesSizesGrid[0];for(let e=0;e<s.length;e+=e<i.slidesPerGroupSkip?1:i.slidesPerGroup){let t=e<i.slidesPerGroupSkip-1?1:i.slidesPerGroup;s[e+t]===void 0?(f||d>=s[e])&&(p=e,m=s[s.length-1]-s[s.length-2]):(f||d>=s[e]&&d<s[e+t])&&(p=e,m=s[e+t]-s[e])}let h=null,g=null;i.rewind&&(t.isBeginning?g=i.virtual?.enabled&&t.virtual?t.virtual.slides.length-1:t.slides.length-1:t.isEnd&&(h=0));let _=(d-s[p])/m,v=p<i.slidesPerGroupSkip-1?1:i.slidesPerGroup;if(u>i.longSwipesMs){if(!i.longSwipes){t.slideTo(t.activeIndex);return}t.swipeDirection===`next`&&(_>=i.longSwipesRatio?t.slideTo(i.rewind&&t.isEnd?h:p+v):t.slideTo(p)),t.swipeDirection===`prev`&&(_>1-i.longSwipesRatio?t.slideTo(p+v):g!==null&&_<0&&Math.abs(_)>i.longSwipesRatio?t.slideTo(g):t.slideTo(p))}else{if(!i.shortSwipes){t.slideTo(t.activeIndex);return}!t.navigation||r.target!==t.navigation.nextEl&&r.target!==t.navigation.prevEl?(t.swipeDirection===`next`&&t.slideTo(h===null?p+v:h),t.swipeDirection===`prev`&&t.slideTo(g===null?p:g)):r.target===t.navigation.nextEl?t.slideTo(p+v):t.slideTo(p)}}function mf(e){let t=this;if(t.destroyed)return;let n=t.touchEventsData,{params:r,touches:i,rtlTranslate:a,enabled:o}=t;if(!o||!r.simulateTouch&&e.pointerType===`mouse`)return;let s=e,c=s.originalEvent??s;if(c.type===`pointermove`&&(n.touchId!==null||c.pointerId!==n.pointerId))return;let l;if(c.type===`touchmove`){let e=[...c.changedTouches].find(e=>e.identifier===n.touchId);if(!e||e.identifier!==n.touchId)return;l=e}else l=c;if(!n.isTouched){n.startMoving&&n.isScrolling&&t.emit(`touchMoveOpposite`,c);return}if(n.lastMoveEvent===c)return;n.lastMoveEvent=c;for(let r of n.startEventPath??[]){if(r===t.el)break;let n=r.swiper;n&&n!==t&&!n.destroyed&&n.params.nested&&n.touchEventsData.isTouched&&n.onTouchMove(e)}let u=l.pageX,d=l.pageY;if(c.preventedByNestedSwiper){i.startX=u,i.startY=d;return}if(!t.allowTouchMove){c.target.matches(n.focusableElements)||(t.allowClick=!1),n.isTouched&&(Object.assign(i,{startX:u,startY:d,currentX:u,currentY:d}),n.touchStartTime=yd());return}if(r.touchReleaseOnEdges&&!r.loop){if(t.isVertical()){if(d<i.startY&&t.translate<=t.maxTranslate()||d>i.startY&&t.translate>=t.minTranslate()){n.isTouched=!1,n.isMoved=!1;return}}else if(a&&(u>i.startX&&-t.translate<=t.maxTranslate()||u<i.startX&&-t.translate>=t.minTranslate()))return;else if(!a&&(u<i.startX&&t.translate<=t.maxTranslate()||u>i.startX&&t.translate>=t.minTranslate()))return}if(document.activeElement&&document.activeElement.matches(n.focusableElements)&&document.activeElement!==c.target&&c.pointerType!==`mouse`&&document.activeElement.blur(),document.activeElement&&c.target===document.activeElement&&c.target.matches(n.focusableElements)){n.isMoved=!0,t.allowClick=!1;return}n.allowTouchCallbacks&&t.emit(`touchMove`,c),i.previousX=i.currentX,i.previousY=i.currentY,i.currentX=u,i.currentY=d;let f=i.currentX-i.startX,p=i.currentY-i.startY;if(t.params.threshold&&Math.sqrt(f**2+p**2)<t.params.threshold)return;if(n.isScrolling===void 0){let e;t.isHorizontal()&&i.currentY===i.startY||t.isVertical()&&i.currentX===i.startX?n.isScrolling=!1:f*f+p*p>=25&&(e=Math.atan2(Math.abs(p),Math.abs(f))*180/Math.PI,n.isScrolling=t.isHorizontal()?e>r.touchAngle:90-e>r.touchAngle)}if(n.isScrolling&&t.emit(`touchMoveOpposite`,c),n.startMoving===void 0&&(i.currentX!==i.startX||i.currentY!==i.startY)&&(n.startMoving=!0),n.isScrolling||c.type===`touchmove`&&n.preventTouchMoveFromPointerMove){n.isTouched=!1;return}if(!n.startMoving)return;t.allowClick=!1,!r.cssMode&&c.cancelable&&c.preventDefault(),r.touchMoveStopPropagation&&!r.nested&&c.stopPropagation();let m=t.isHorizontal()?f:p,h=t.isHorizontal()?i.currentX-i.previousX:i.currentY-i.previousY;r.oneWayMovement&&(m=Math.abs(m)*(a?1:-1),h=Math.abs(h)*(a?1:-1)),i.diff=m,m*=r.touchRatio,a&&(m=-m,h=-h);let g=t.touchesDirection;t.swipeDirection=m>0?`prev`:`next`,t.touchesDirection=h>0?`prev`:`next`;let _=t.params.loop&&!r.cssMode,v=t.touchesDirection===`next`&&t.allowSlideNext||t.touchesDirection===`prev`&&t.allowSlidePrev;if(!n.isMoved){if(_&&v&&t.loopFix({direction:t.swipeDirection}),n.startTranslate=t.getTranslate(),t.setTransition(0),t.animating){let e=new window.CustomEvent(`transitionend`,{bubbles:!0,cancelable:!0,detail:{bySwiperTouchMove:!0}});t.wrapperEl.dispatchEvent(e)}n.allowMomentumBounce=!1,r.grabCursor&&(t.allowSlideNext===!0||t.allowSlidePrev===!0)&&t.setGrabCursor(!0),t.emit(`sliderFirstMove`,c)}if(new Date().getTime(),r._loopSwapReset!==!1&&n.isMoved&&n.allowThresholdMove&&g!==t.touchesDirection&&_&&v&&Math.abs(m)>=1){Object.assign(i,{startX:u,startY:d,currentX:u,currentY:d,startTranslate:n.currentTranslate}),n.loopSwapReset=!0,n.startTranslate=n.currentTranslate;return}t.emit(`sliderMove`,c),n.isMoved=!0;let y=n.startTranslate??0;n.currentTranslate=m+y;let b=!0,x=r.resistanceRatio;if(r.touchReleaseOnEdges&&(x=0),m>0?(_&&v&&n.allowThresholdMove&&n.currentTranslate>(r.centeredSlides?t.minTranslate()-t.slidesSizesGrid[t.activeIndex+1]-(r.slidesPerView!==`auto`&&t.slides.length-r.slidesPerView>=2?t.slidesSizesGrid[t.activeIndex+1]+t.params.spaceBetween:0)-t.params.spaceBetween:t.minTranslate())&&t.loopFix({direction:`prev`,setTranslate:!0,activeSlideIndex:0}),n.currentTranslate>t.minTranslate()&&(b=!1,r.resistance&&(n.currentTranslate=t.minTranslate()-1+(-t.minTranslate()+y+m)**x))):m<0&&(_&&v&&n.allowThresholdMove&&n.currentTranslate<(r.centeredSlides?t.maxTranslate()+t.slidesSizesGrid[t.slidesSizesGrid.length-1]+t.params.spaceBetween+(r.slidesPerView!==`auto`&&t.slides.length-r.slidesPerView>=2?t.slidesSizesGrid[t.slidesSizesGrid.length-1]+t.params.spaceBetween:0):t.maxTranslate())&&t.loopFix({direction:`next`,setTranslate:!0,activeSlideIndex:t.slides.length-(r.slidesPerView===`auto`?t.slidesPerViewDynamic():Math.ceil(parseFloat(String(r.slidesPerView))))}),n.currentTranslate<t.maxTranslate()&&(b=!1,r.resistance&&(n.currentTranslate=t.maxTranslate()+1-(t.maxTranslate()-y-m)**x))),b&&(c.preventedByNestedSwiper=!0),!t.allowSlideNext&&t.swipeDirection===`next`&&(n.currentTranslate??0)<y&&(n.currentTranslate=y),!t.allowSlidePrev&&t.swipeDirection===`prev`&&(n.currentTranslate??0)>y&&(n.currentTranslate=y),!t.allowSlidePrev&&!t.allowSlideNext&&(n.currentTranslate=y),r.threshold>0){if(Math.abs(m)>r.threshold||n.allowThresholdMove){if(!n.allowThresholdMove){n.allowThresholdMove=!0,i.startX=i.currentX,i.startY=i.currentY,n.currentTranslate=n.startTranslate,i.diff=t.isHorizontal()?i.currentX-i.startX:i.currentY-i.startY;return}}else{n.currentTranslate=n.startTranslate;return}}r.followFinger&&!r.cssMode&&((r.freeMode&&r.freeMode.enabled&&t.freeMode||r.watchSlidesProgress)&&(t.updateActiveIndex(),t.updateSlidesClasses()),r.freeMode&&r.freeMode.enabled&&t.freeMode&&t.freeMode.onTouchMove(),t.updateProgress(n.currentTranslate),t.setTranslate(n.currentTranslate??0))}function hf(e,t){function n(t){if(!t||t===document||t===window)return null;let r=t;r.assignedSlot&&(r=r.assignedSlot);let i=r.closest(e);if(!i&&!r.getRootNode)return null;let a=r.getRootNode();return i||n(a.host)}return n(t)}function gf(e,t,n){let{params:r}=e,i=r.edgeSwipeDetection,a=r.edgeSwipeThreshold;return i&&(n<=a||n>=window.innerWidth-a)?i===`prevent`&&(t.preventDefault(),!0):!0}function _f(e){let t=this;if(t.destroyed)return;let n=e.originalEvent??e,r=t.touchEventsData;if(n.type===`pointerdown`){let e=n;if(r.pointerId!==null&&r.pointerId!==e.pointerId)return;r.pointerId=e.pointerId}else n.type===`touchstart`&&n.targetTouches.length===1&&(r.touchId=n.targetTouches[0].identifier);if(n.type===`touchstart`){gf(t,n,n.targetTouches[0].pageX);return}let{params:i,touches:a,enabled:o}=t;if(!o||!i.simulateTouch&&n.pointerType===`mouse`||t.animating&&i.preventInteractionOnTransition)return;!t.animating&&i.cssMode&&i.loop&&t.loopFix();let s=n.target;if(i.touchEventsTarget===`wrapper`&&!Od(s,t.wrapperEl))return;let c=n;if(typeof c.which==`number`&&c.which===3||typeof c.button==`number`&&c.button>0||r.isTouched&&r.isMoved)return;let l=!!i.noSwipingClass&&i.noSwipingClass!==``,u=n.composedPath?n.composedPath():n.path;l&&n.target&&n.target.shadowRoot&&u&&(s=u[0]);let d=i.noSwipingSelector?i.noSwipingSelector:`.${i.noSwipingClass}`,f=!!(n.target&&n.target.shadowRoot);if(i.noSwiping&&(f?hf(d,s):s.closest(d))){t.allowClick=!0;return}if(i.swipeHandler&&typeof i.swipeHandler==`string`&&!s.closest(i.swipeHandler))return;let p=n;a.currentX=p.pageX,a.currentY=p.pageY;let m=a.currentX,h=a.currentY;if(!gf(t,n,m))return;Object.assign(r,{isTouched:!0,isMoved:!1,allowTouchCallbacks:!0,isScrolling:void 0,startMoving:void 0}),a.startX=m,a.startY=h,r.touchStartTime=yd(),r.startEventPath=u,t.allowClick=!0,t.updateSize(),t.swipeDirection=void 0,i.threshold>0&&(r.allowThresholdMove=!1);let g=!0;s.matches(r.focusableElements)&&(g=!1,s.nodeName===`SELECT`&&(r.isTouched=!1)),document.activeElement&&document.activeElement.matches(r.focusableElements)&&document.activeElement!==s&&(p.pointerType===`mouse`||p.pointerType!==`mouse`&&!s.matches(r.focusableElements))&&document.activeElement.blur();let _=g&&t.allowTouchMove&&i.touchStartPreventDefault;(i.touchStartForcePreventDefault||_)&&!s.isContentEditable&&n.preventDefault(),i.freeMode&&i.freeMode.enabled&&t.freeMode&&t.animating&&!i.cssMode&&t.freeMode.onTouchStart(),t.emit(`touchStart`,n)}var vf=(e,t)=>{let{params:n,el:r,wrapperEl:i,device:a}=e,o=!!n.nested,s=t===`on`?`addEventListener`:`removeEventListener`,c=t;if(!r||typeof r==`string`)return;document[s](`touchstart`,e.onDocumentTouchStart,{passive:!1,capture:o}),r[s](`touchstart`,e.onTouchStart,{passive:!1}),r[s](`pointerdown`,e.onTouchStart,{passive:!1}),document[s](`touchmove`,e.onTouchMove,{passive:!1,capture:o}),document[s](`pointermove`,e.onTouchMove,{passive:!1,capture:o}),document[s](`touchend`,e.onTouchEnd,{passive:!0}),document[s](`pointerup`,e.onTouchEnd,{passive:!0}),document[s](`pointercancel`,e.onTouchEnd,{passive:!0}),document[s](`touchcancel`,e.onTouchEnd,{passive:!0}),document[s](`pointerout`,e.onTouchEnd,{passive:!0}),document[s](`pointerleave`,e.onTouchEnd,{passive:!0}),document[s](`contextmenu`,e.onTouchEnd,{passive:!0}),(n.preventClicks||n.preventClicksPropagation)&&r[s](`click`,e.onClick,!0),n.cssMode&&i[s](`scroll`,e.onScroll);let l=t=>{e[c](t,df,!0)};n.updateOnWindowResize?l(a.ios||a.android?`resize orientationchange observerUpdate`:`resize observerUpdate`):l(`observerUpdate`),n.lazyPreload&&(r[s](`load`,e.onLoad,{capture:!0}),r[s](`error`,e.onLoad,{capture:!0}))};function yf(){let e=this,{params:t}=e;e.onTouchStart=_f.bind(e),e.onTouchMove=mf.bind(e),e.onTouchEnd=pf.bind(e),e.onDocumentTouchStart=lf.bind(e),t.cssMode&&(e.onScroll=ff.bind(e)),e.onClick=cf.bind(e),e.onLoad=uf.bind(e),vf(e,`on`)}function bf(){vf(this,`off`)}var xf={attachEvents:yf,detachEvents:bf};function Sf(e){let t=this;if(!t.params.simulateTouch||t.params.watchOverflow&&t.isLocked||t.params.cssMode)return;let n=t.params.touchEventsTarget===`container`?t.el:t.wrapperEl;t.isElement&&(t.__preventObserver__=!0),n.style.cursor=`move`,n.style.cursor=e?`grabbing`:`grab`,t.isElement&&requestAnimationFrame(()=>{t.__preventObserver__=!1})}function Cf(){let e=this;e.params.watchOverflow&&e.isLocked||e.params.cssMode||(e.isElement&&(e.__preventObserver__=!0),e[e.params.touchEventsTarget===`container`?`el`:`wrapperEl`].style.cursor=``,e.isElement&&requestAnimationFrame(()=>{e.__preventObserver__=!1}))}var wf={setGrabCursor:Sf,unsetGrabCursor:Cf};function Tf(e,t){let n=this,{params:r,slidesEl:i}=n;if(!r.loop||n.virtual&&n.params.virtual?.enabled)return;let a=()=>{Ed(i,`.${r.slideClass}, swiper-slide`).forEach((e,t)=>{e.setAttribute(`data-swiper-slide-index`,String(t))})},o=()=>{let e=Ed(i,`.${r.slideBlankClass}`);e.forEach(e=>{e.remove()}),e.length>0&&(n.recalcSlides(),n.updateSlides())},s=n.grid&&r.grid&&r.grid.rows>1;r.loopAddBlankSlides&&(r.slidesPerGroup>1||s)&&o();let c=r.slidesPerGroup*(s?r.grid.rows:1),l=n.slides.length%c!==0,u=s&&n.slides.length%r.grid.rows!==0,d=e=>{for(let t=0;t<e;t+=1){let e=n.isElement?Ad(`swiper-slide`,[r.slideBlankClass]):Ad(`div`,[r.slideClass,r.slideBlankClass]);n.slidesEl.append(e)}};l?(r.loopAddBlankSlides?(d(c-n.slides.length%c),n.recalcSlides(),n.updateSlides()):kd(`Swiper Loop Warning: The number of slides is not even to slidesPerGroup, loop mode may not function properly. You need to add more slides (or make duplicates, or empty slides)`),a()):(u&&(r.loopAddBlankSlides?(d(r.grid.rows-n.slides.length%r.grid.rows),n.recalcSlides(),n.updateSlides()):kd(`Swiper Loop Warning: The number of slides is not even to grid.rows, loop mode may not function properly. You need to add more slides (or make duplicates, or empty slides)`)),a());let f=r.centeredSlides||!!r.slidesOffsetBefore||!!r.slidesOffsetAfter;n.loopFix({slideRealIndex:e,direction:f?void 0:`next`,initial:t})}function Ef(){let e=this,{params:t,slidesEl:n}=e;if(!t.loop||!n||e.virtual&&e.params.virtual?.enabled)return;e.recalcSlides();let r=[];e.slides.forEach(e=>{let t=e,n=t.swiperSlideIndex===void 0?Number(e.getAttribute(`data-swiper-slide-index`)):t.swiperSlideIndex;r[n]=e}),e.slides.forEach(e=>{e.removeAttribute(`data-swiper-slide-index`)}),r.forEach(e=>{n.append(e)}),e.recalcSlides(),e.slideTo(e.realIndex,0)}function Df(e={}){let{slideRealIndex:t,slideTo:n=!0,direction:r,setTranslate:i,activeSlideIndex:a,initial:o,byController:s,byMousewheel:c}=e,l=a,u=this;if(!u.params.loop||u.params.watchOverflow&&u.isLocked)return;u.emit(`beforeLoopFix`),u.__loopFixInProgress__=!0;let{slides:d,allowSlidePrev:f,allowSlideNext:p,slidesEl:m,params:h}=u,{centeredSlides:g,slidesOffsetBefore:_,slidesOffsetAfter:v,initialSlide:y}=h,b=g||!!_||!!v;if(u.allowSlidePrev=!0,u.allowSlideNext=!0,u.virtual&&h.virtual?.enabled){if(n){let e=u.virtual.slides.length,t=u.virtual.slidesBefore??0;!b&&u.snapIndex===0?u.slideTo(e,0,!1,!0):b&&u.snapIndex<h.slidesPerView?u.slideTo(e+u.snapIndex,0,!1,!0):u.snapIndex===u.snapGrid.length-1&&u.slideTo(t,0,!1,!0)}u.allowSlidePrev=f,u.allowSlideNext=p,u.__loopFixInProgress__=!1,u.emit(`loopFix`);return}let x=h.slidesPerView;x===`auto`?x=u.slidesPerViewDynamic():(x=Math.ceil(parseFloat(String(h.slidesPerView))),b&&x%2==0&&(x+=1));let S=h.slidesPerGroupAuto?x:h.slidesPerGroup,C=e=>(typeof e==`function`?e.call(u):e)||0,w=u.slidesGrid.length>1?(u.slidesGrid[u.slidesGrid.length-1]-u.slidesGrid[0])/(u.slidesGrid.length-1):u.size,T=w>0?C(_)/w:0,E=w>0?C(v)/w:0,D=b?Math.max(S,(g?Math.ceil(x/2):0)+Math.ceil(Math.max(T,E))):S;D%S!==0&&(D+=S-D%S),D+=h.loopAdditionalSlides,u.loopedSlides=D;let O=u.grid&&h.grid&&h.grid.rows>1;d.length<x+D||u.params.effect===`cards`&&d.length<x+D*2?kd(`Swiper Loop Warning: The number of slides is not enough for loop mode, it will be disabled or not function properly. You need to add more slides (or make duplicates) or lower the values of slidesPerView and slidesPerGroup parameters`):O&&h.grid.fill===`row`&&kd("Swiper Loop Warning: Loop mode is not compatible with grid.fill = `row`");let k=[],A=[],j=O?Math.ceil(d.length/h.grid.rows):d.length,M=o&&j-y<x&&!b,N=M?y:u.activeIndex;l===void 0?l=u.getSlideIndex(d.find(e=>e.classList.contains(h.slideActiveClass))):N=l;let P=r===`next`||!r,F=r===`prev`||!r,ee=0,I=0,L=(O?d[l].column??0:l)+(b&&i===void 0?(g?-x/2+.5:0)-T:0);if(L<D){ee=Math.max(D-L,S);for(let e=0;e<D-L;e+=1){let t=e-Math.floor(e/j)*j;if(O){let e=j-t-1;for(let t=d.length-1;t>=0;--t)d[t].column===e&&k.push(t)}else k.push(j-t-1)}}else if(L+x>j-D){I=Math.max(L-(j-D*2),S),M&&(I=Math.max(I,x-j+y+1));for(let e=0;e<I;e+=1){let t=e-Math.floor(e/j)*j;O?d.forEach((e,n)=>{e.column===t&&A.push(n)}):A.push(t)}}if(u.__preventObserver__=!0,requestAnimationFrame(()=>{u.__preventObserver__=!1}),u.params.effect===`cards`&&d.length<x+D*2&&(A.includes(l)&&A.splice(A.indexOf(l),1),k.includes(l)&&k.splice(k.indexOf(l),1)),F&&k.forEach(e=>{let t=d[e];t.swiperLoopMoveDOM=!0,m.prepend(t),t.swiperLoopMoveDOM=!1}),P&&A.forEach(e=>{let t=d[e];t.swiperLoopMoveDOM=!0,m.append(t),t.swiperLoopMoveDOM=!1}),u.recalcSlides(),h.slidesPerView===`auto`?u.updateSlides():O&&(k.length>0&&F||A.length>0&&P)&&u.slides.forEach((e,t)=>{u.grid.updateSlide(t,e,u.slides)}),h.watchSlidesProgress&&u.updateSlidesOffset(),n){if(k.length>0&&F){if(t===void 0){let e=u.slidesGrid[N],t=u.slidesGrid[N+ee]-e;c?u.setTranslate(u.translate-t):(u.slideTo(N+Math.ceil(ee),0,!1,!0),i&&(u.touchEventsData.startTranslate=u.touchEventsData.startTranslate-t,u.touchEventsData.currentTranslate=u.touchEventsData.currentTranslate-t))}else if(i){let e=O?k.length/h.grid.rows:k.length;u.slideTo(u.activeIndex+e,0,!1,!0),u.touchEventsData.currentTranslate=u.translate}}else if(A.length>0&&P){if(t===void 0){let e=u.slidesGrid[N],t=u.slidesGrid[N-I]-e;c?u.setTranslate(u.translate-t):(u.slideTo(N-I,0,!1,!0),i&&(u.touchEventsData.startTranslate=u.touchEventsData.startTranslate-t,u.touchEventsData.currentTranslate=u.touchEventsData.currentTranslate-t))}else{let e=O?A.length/h.grid.rows:A.length;u.slideTo(u.activeIndex-e,0,!1,!0)}}}u.allowSlidePrev=f,u.allowSlideNext=p;let R=u.controller?.control;if(R&&!s){let e={slideRealIndex:t,direction:r,setTranslate:i,activeSlideIndex:l,byController:!0};Array.isArray(R)?R.forEach(t=>{!t.destroyed&&t.params.loop&&t.loopFix({...e,slideTo:t.params.slidesPerView===h.slidesPerView&&n})}):R instanceof u.constructor&&R.params.loop&&R.loopFix({...e,slideTo:R.params.slidesPerView===h.slidesPerView&&n})}u.__loopFixInProgress__=!1,u.emit(`loopFix`)}var Of={loopCreate:Tf,loopFix:Df,loopDestroy:Ef};function kf(e,t){return function(n={}){let r=Object.keys(n)[0],i=n[r];typeof i!=`object`||!i||(e[r]===!0&&(e[r]={enabled:!0}),r===`navigation`&&e[r]&&e[r].enabled&&!e[r].prevEl&&!e[r].nextEl&&(e[r].auto=!0),[`pagination`,`scrollbar`].indexOf(r)>=0&&e[r]&&e[r].enabled&&!e[r].el&&(e[r].auto=!0),r in e&&`enabled`in i&&(typeof e[r]==`object`&&!(`enabled`in e[r])&&(e[r].enabled=!0),e[r]||(e[r]={enabled:!1}))),wd(t,n)}}var Af=({swiper:e,extendParams:t,on:n})=>{let r=[],i=(t,n={})=>{let i=window.MutationObserver||window.WebkitMutationObserver;if(!i)return;let a=new i(t=>{if(e.__preventObserver__)return;if(t.length===1){e.emit(`observerUpdate`,t[0]);return}let n=function(){e.emit(`observerUpdate`,t[0])};window.requestAnimationFrame?window.requestAnimationFrame(n):window.setTimeout(n,0)});a.observe(t,{attributes:n.attributes===void 0||n.attributes,childList:e.isElement||n.childList===void 0||n.childList,characterData:n.characterData===void 0||n.characterData}),r.push(a)};t({observer:!1,observeParents:!1,observeSlideChildren:!1}),n(`init`,()=>{if(e.params.observer){if(e.params.observeParents){let t=Fd(e.hostEl);for(let e=0;e<t.length;e+=1)i(t[e])}i(e.hostEl,{childList:e.params.observeSlideChildren}),i(e.wrapperEl,{attributes:!1})}}),n(`destroy`,()=>{r.forEach(e=>{e.disconnect()}),r.splice(0,r.length)})},jf=({swiper:e,on:t,emit:n})=>{let r=null,i=null,a=()=>{e&&!e.destroyed&&e.initialized&&(n(`beforeResize`),n(`resize`))},o=()=>{if(!e||e.destroyed||!e.initialized)return;let t=e.width,n=e.height;r=new ResizeObserver(r=>{i=window.requestAnimationFrame(()=>{let i=t,o=n;r.forEach(({contentBoxSize:t,contentRect:n,target:r})=>{if(r&&r!==e.el)return;let a=Array.isArray(t)?t[0]:t;i=n?n.width:a.inlineSize,o=n?n.height:a.blockSize}),(i!==t||o!==n)&&(t=i,n=o,a())})}),r.observe(e.el)},s=()=>{i&&window.cancelAnimationFrame(i),r&&r.unobserve&&e.el&&(r.unobserve(e.el),r=null)},c=()=>{e&&!e.destroyed&&e.initialized&&n(`orientationchange`)};t(`init`,()=>{e.params.resizeObserver&&window.ResizeObserver!==void 0?o():(window.addEventListener(`resize`,a),window.addEventListener(`orientationchange`,c))}),t(`destroy`,()=>{s(),window.removeEventListener(`resize`,a),window.removeEventListener(`orientationchange`,c)})};function Mf(e,t=!0,n){let r=this,{enabled:i,params:a,animating:o}=r;if(!i||r.destroyed)return r;e===void 0&&(e=r.params.speed);let s=a.slidesPerGroup;a.slidesPerView===`auto`&&a.slidesPerGroup===1&&a.slidesPerGroupAuto&&(s=Math.max(r.slidesPerViewDynamic(`current`,!0),1));let c=r.activeIndex<a.slidesPerGroupSkip?1:s,l=r.virtual&&a.virtual?.enabled;if(a.loop){if(o&&!l&&a.loopPreventsSliding)return!1;if(r.loopFix({direction:`next`}),r._clientLeft=r.wrapperEl.clientLeft,r.activeIndex===r.slides.length-1&&a.cssMode)return requestAnimationFrame(()=>{r.slideTo(r.activeIndex+c,e,t,n)}),!0}return a.rewind&&r.isEnd?r.slideTo(0,e,t,n):r.slideTo(r.activeIndex+c,e,t,n)}function Nf(e,t=!0,n){let r=this,{params:i,snapGrid:a,slidesGrid:o,rtlTranslate:s,enabled:c,animating:l}=r;if(!c||r.destroyed)return r;e===void 0&&(e=r.params.speed);let u=r.virtual&&i.virtual?.enabled;if(i.loop){if(l&&!u&&i.loopPreventsSliding)return!1;r.loopFix({direction:`prev`}),r._clientLeft=r.wrapperEl.clientLeft}let d=s?r.translate:-r.translate;function f(e){return e<0?-Math.floor(Math.abs(e)):Math.floor(e)}let p=f(d),m=a.map(e=>f(e)),h=i.freeMode&&i.freeMode.enabled,g=a[m.indexOf(p)-1];if(g===void 0&&(i.cssMode||h)){let e;a.forEach((t,n)=>{p>=t&&(e=n)}),e!==void 0&&(g=h?a[e]:a[e>0?e-1:e])}let _=0;if(g!==void 0&&(_=o.indexOf(g),_<0&&(_=r.activeIndex-1),i.slidesPerView===`auto`&&i.slidesPerGroup===1&&i.slidesPerGroupAuto&&(_=_-r.slidesPerViewDynamic(`previous`,!0)+1,_=Math.max(_,0))),i.rewind&&r.isBeginning){let i=r.params.virtual?.enabled&&r.virtual?r.virtual.slides.length-1:r.slides.length-1;return r.slideTo(i,e,t,n)}return i.loop&&r.activeIndex===0&&i.cssMode?(requestAnimationFrame(()=>{r.slideTo(_,e,t,n)}),!0):r.slideTo(_,e,t,n)}function Pf(e,t=!0,n){let r=this;if(!r.destroyed)return e===void 0&&(e=r.params.speed),r.slideTo(r.activeIndex,e,t,n)}function Ff(e=0,t,n=!0,r,i){typeof e==`string`&&(e=parseInt(e,10));let a=this,o=e;o<0&&(o=0);let{params:s,snapGrid:c,slidesGrid:l,previousIndex:u,activeIndex:d,rtlTranslate:f,wrapperEl:p,enabled:m}=a;if(!m&&!r&&!i||a.destroyed||a.animating&&s.preventInteractionOnTransition)return!1;t===void 0&&(t=a.params.speed);let h=Math.min(a.params.slidesPerGroupSkip,o),g=h+Math.floor((o-h)/a.params.slidesPerGroup);g>=c.length&&(g=c.length-1);let _=-c[g];if(s.normalizeSlideIndex)for(let e=0;e<l.length;e+=1){let t=-Math.floor(_*100),n=Math.floor(l[e]*100),r=Math.floor(l[e+1]*100);l[e+1]===void 0?t>=n&&(o=e):t>=n&&t<r-(r-n)/2?o=e:t>=n&&t<r&&(o=e+1)}if(a.initialized&&o!==d&&(!a.allowSlideNext&&(f?_>a.translate&&_>a.minTranslate():_<a.translate&&_<a.minTranslate())||!a.allowSlidePrev&&_>a.translate&&_>a.maxTranslate()&&(d||0)!==o))return!1;o!==(u||0)&&n&&a.emit(`beforeSlideChangeStart`),a.updateProgress(_);let v;v=o>d?`next`:o<d?`prev`:`reset`;let y=a.virtual&&a.params.virtual?.enabled;if(!(y&&i)&&(f&&-_===a.translate||!f&&_===a.translate))return a.updateActiveIndex(o),s.autoHeight&&a.updateAutoHeight(),a.updateSlidesClasses(),s.effect!==`slide`&&a.setTranslate(_),v!==`reset`&&(a.transitionStart(n,v),a.transitionEnd(n,v)),!1;if(s.cssMode){let e=a.isHorizontal(),n=f?_:-_;return t===0?(y&&(a.wrapperEl.style.scrollSnapType=`none`,a._immediateVirtual=!0),y&&!a._cssModeVirtualInitialSet&&(a.params.initialSlide??0)>0?(a._cssModeVirtualInitialSet=!0,requestAnimationFrame(()=>{p[e?`scrollLeft`:`scrollTop`]=n})):p[e?`scrollLeft`:`scrollTop`]=n,y&&requestAnimationFrame(()=>{a.wrapperEl.style.scrollSnapType=``,a._immediateVirtual=!1})):p.scrollTo({[e?`left`:`top`]:n,behavior:`smooth`}),!0}let b=Gd().isSafari;return y&&!i&&b&&a.isElement&&a.virtual.update(!1,!1,o),a.setTransition(t),a.setTranslate(_),a.updateActiveIndex(o),a.updateSlidesClasses(),a.emit(`beforeTransitionStart`,t,r),a.transitionStart(n,v),t===0?a.transitionEnd(n,v):a.animating||(a.animating=!0,a.onSlideToWrapperTransitionEnd||=function(e){a&&!a.destroyed&&e.target===this&&(a.wrapperEl.removeEventListener(`transitionend`,a.onSlideToWrapperTransitionEnd),a.onSlideToWrapperTransitionEnd=null,delete a.onSlideToWrapperTransitionEnd,a.transitionEnd(n,v))},a.wrapperEl.addEventListener(`transitionend`,a.onSlideToWrapperTransitionEnd)),!0}function If(){let e=this;if(e.destroyed)return;let{params:t,slidesEl:n,clickedSlide:r,clickedIndex:i}=e;if(r===void 0||i===void 0)return;let a=t.slidesPerView===`auto`?e.slidesPerViewDynamic():t.slidesPerView,o=e.getSlideIndexWhenGrid(i),s,c=e.isElement?`swiper-slide`:`.${t.slideClass}`,l=e.grid&&e.params.grid&&e.params.grid.rows>1;if(t.loop){if(e.animating)return;s=parseInt(r.getAttribute(`data-swiper-slide-index`),10),t.centeredSlides?e.slideToLoop(s):o>(l?(e.slides.length-a)/2-(e.params.grid.rows-1):e.slides.length-a)?(e.loopFix(),o=e.getSlideIndex(Ed(n,`${c}[data-swiper-slide-index="${s}"]`)[0]),vd(()=>{e.slideTo(o)})):e.slideTo(o)}else e.slideTo(o)}function Lf(e,t=!0,n,r=.5){let i=this;if(i.destroyed)return;e===void 0&&(e=i.params.speed);let a=i.activeIndex,o=Math.min(i.params.slidesPerGroupSkip,a),s=o+Math.floor((a-o)/i.params.slidesPerGroup),c=i.rtlTranslate?i.translate:-i.translate;if(c>=i.snapGrid[s]){let e=i.snapGrid[s],t=i.snapGrid[s+1];c-e>(t-e)*r&&(a+=i.params.slidesPerGroup)}else{let e=i.snapGrid[s-1],t=i.snapGrid[s];c-e<=(t-e)*r&&(a-=i.params.slidesPerGroup)}return a=Math.max(a,0),a=Math.min(a,i.slidesGrid.length-1),i.slideTo(a,e,t,n)}function Rf(e=0,t,n=!0,r){typeof e==`string`&&(e=parseInt(e,10));let i=this;if(i.destroyed)return;t===void 0&&(t=i.params.speed);let a=i.grid&&i.params.grid&&i.params.grid.rows>1,o=e;if(i.params.loop){if(i.virtual&&i.params.virtual?.enabled)o+=i.virtual.slidesBefore??0;else{let e;if(a){let t=o*i.params.grid.rows;e=i.slides.find(e=>Number(e.getAttribute(`data-swiper-slide-index`))===t)?.column??0}else e=i.getSlideIndexByData(o);let t=a?Math.ceil(i.slides.length/i.params.grid.rows):i.slides.length,{centeredSlides:n,slidesOffsetBefore:s,slidesOffsetAfter:c}=i.params,l=n||!!s||!!c,u;i.params.slidesPerView===`auto`?u=i.slidesPerViewDynamic():(u=Math.ceil(parseFloat(String(i.params.slidesPerView))),l&&u%2==0&&(u+=1));let d=t-e<u;if(l&&(d||=e<Math.ceil(u/2)),r&&l&&i.params.slidesPerView!==`auto`&&!a&&(d=!1),d){let n=l?e<i.activeIndex?`prev`:`next`:e-i.activeIndex-1<i.params.slidesPerView?`next`:`prev`;i.loopFix({direction:n,slideTo:!0,activeSlideIndex:n===`next`?e+1:e-t+1,slideRealIndex:n===`next`?i.realIndex:void 0})}if(a){let e=o*i.params.grid.rows;o=i.slides.find(t=>Number(t.getAttribute(`data-swiper-slide-index`))===e)?.column??0}else o=i.getSlideIndexByData(o)}}return requestAnimationFrame(()=>{i.slideTo(o,t,n,r)}),i}var zf={slideTo:Ff,slideToLoop:Rf,slideNext:Mf,slidePrev:Nf,slideReset:Pf,slideToClosest:Lf,slideToClickedSlide:If};function Bf(e,t){let n=this;n.params.cssMode||(n.wrapperEl.style.transitionDuration=`${e}ms`,n.wrapperEl.style.transitionDelay=e===0?`0ms`:``),n.emit(`setTransition`,e,t)}function Vf({swiper:e,runCallbacks:t,direction:n,step:r}){let{activeIndex:i,previousIndex:a}=e,o=n;o||=i>a?`next`:i<a?`prev`:`reset`,e.emit(`transition${r}`),t&&o===`reset`?e.emit(`slideResetTransition${r}`):t&&i!==a&&(e.emit(`slideChangeTransition${r}`),o===`next`?e.emit(`slideNextTransition${r}`):e.emit(`slidePrevTransition${r}`))}function Hf(e=!0,t){let n=this,{params:r}=n;n.animating=!1,r.cssMode||(n.setTransition(0),Vf({swiper:n,runCallbacks:e,direction:t,step:`End`}))}function Uf(e=!0,t){let n=this,{params:r}=n;r.cssMode||(r.autoHeight&&n.updateAutoHeight(),Vf({swiper:n,runCallbacks:e,direction:t,step:`Start`}))}var Wf={setTransition:Bf,transitionStart:Uf,transitionEnd:Hf};function Gf(e=this.isHorizontal()?`x`:`y`){let t=this,{params:n,rtlTranslate:r,translate:i,wrapperEl:a}=t;if(n.virtualTranslate)return r?-i:i;if(n.cssMode)return i;let o=xd(a,e);return o+=t.cssOverflowAdjustment(),r&&(o=-o),o||0}function Kf(){return-this.snapGrid[this.snapGrid.length-1]}function qf(){return-this.snapGrid[0]}function Jf(e,t){let n=this,{rtlTranslate:r,params:i,wrapperEl:a,progress:o}=n,s=0,c=0;n.isHorizontal()?s=r?-e:e:c=e,i.roundLengths&&(s=Math.floor(s),c=Math.floor(c)),n.previousTranslate=n.translate,n.translate=n.isHorizontal()?s:c,i.cssMode?a[n.isHorizontal()?`scrollLeft`:`scrollTop`]=n.isHorizontal()?-s:-c:i.virtualTranslate||(n.isHorizontal()?s-=n.cssOverflowAdjustment():c-=n.cssOverflowAdjustment(),a.style.transform=`translate3d(${s}px, ${c}px, 0px)`);let l,u=n.maxTranslate()-n.minTranslate();l=u===0?0:(e-n.minTranslate())/u,l!==o&&n.updateProgress(e),n.emit(`setTranslate`,n.translate,t)}function Yf(e=0,t=this.params.speed,n=!0,r=!0,i){let a=this,{params:o,wrapperEl:s}=a;if(a.animating&&o.preventInteractionOnTransition)return!1;let c=a.minTranslate(),l=a.maxTranslate(),u;if(u=r&&e>c?c:r&&e<l?l:e,a.updateProgress(u),o.cssMode){let e=a.isHorizontal();return t===0?s[e?`scrollLeft`:`scrollTop`]=-u:s.scrollTo({[e?`left`:`top`]:-u,behavior:`smooth`}),!0}return t===0?(a.setTransition(0),a.setTranslate(u),n&&(a.emit(`beforeTransitionStart`,t,i),a.emit(`transitionEnd`))):(a.setTransition(t),a.setTranslate(u),n&&(a.emit(`beforeTransitionStart`,t,i),a.emit(`transitionStart`)),a.animating||(a.animating=!0,a.onTranslateToWrapperTransitionEnd||=function(e){a&&!a.destroyed&&e.target===this&&(a.wrapperEl.removeEventListener(`transitionend`,a.onTranslateToWrapperTransitionEnd),a.onTranslateToWrapperTransitionEnd=null,delete a.onTranslateToWrapperTransitionEnd,a.animating=!1,n&&a.emit(`transitionEnd`))},a.wrapperEl.addEventListener(`transitionend`,a.onTranslateToWrapperTransitionEnd))),!0}var Xf={getTranslate:Gf,setTranslate:Jf,minTranslate:qf,maxTranslate:Kf,translateTo:Yf};function Zf(e){let{slidesGrid:t,params:n}=e,r=e.rtlTranslate?e.translate:-e.translate,i;for(let e=0;e<t.length;e+=1)t[e+1]===void 0?r>=t[e]&&(i=e):r>=t[e]&&r<t[e+1]-(t[e+1]-t[e])/2?i=e:r>=t[e]&&r<t[e+1]&&(i=e+1);return n.normalizeSlideIndex&&(i<0||i===void 0)&&(i=0),i}function Qf(e){let t=this,n=t.rtlTranslate?t.translate:-t.translate,{snapGrid:r,params:i,activeIndex:a,realIndex:o,snapIndex:s}=t,c=e,l,u=e=>{let n=t.virtual.slides,r=e-(t.virtual.slidesBefore??0);return r<0&&(r=n.length+r),r>=n.length&&(r-=n.length),r};if(c===void 0&&(c=Zf(t)),r.indexOf(n)>=0)l=r.indexOf(n);else{let e=Math.min(i.slidesPerGroupSkip,c);l=e+Math.floor((c-e)/i.slidesPerGroup)}if(l>=r.length&&(l=r.length-1),c===a&&!t.params.loop){l!==s&&(t.snapIndex=l,t.emit(`snapIndexChange`));return}if(c===a&&t.params.loop&&t.virtual&&t.params.virtual?.enabled){t.realIndex=u(c);return}let d=t.grid&&i.grid&&i.grid.rows>1,f;if(t.virtual&&i.virtual?.enabled)f=i.loop?u(c):c;else if(d){let e=t.slides.find(e=>e.column===c),n=parseInt(e.getAttribute(`data-swiper-slide-index`),10);Number.isNaN(n)&&(n=Math.max(t.slides.indexOf(e),0)),f=Math.floor(n/i.grid.rows)}else if(t.slides[c]){let e=t.slides[c].getAttribute(`data-swiper-slide-index`);f=e?parseInt(e,10):c}else f=c;Object.assign(t,{previousSnapIndex:s,snapIndex:l,previousRealIndex:o,realIndex:f,previousIndex:a,activeIndex:c}),t.initialized&&Jd(t),t.__loopFixInProgress__||(t.emit(`activeIndexChange`),t.emit(`snapIndexChange`),(t.initialized||t.params.runCallbacksOnInit)&&((t.__lastEmittedRealIndex__??o)!==f&&t.emit(`realIndexChange`),t.emit(`slideChange`)),t.__lastEmittedRealIndex__=f)}function $f(e){let t=this,n=[],r=t.virtual&&t.params.virtual?.enabled,i=0,a;typeof e==`number`?t.setTransition(e):e===!0&&t.setTransition(t.params.speed);let o=e=>r?t.slides[t.getSlideIndexByData(e)]:t.slides[e];if(t.params.slidesPerView!==`auto`&&t.params.slidesPerView>1){if(t.params.centeredSlides)(t.visibleSlides||[]).forEach(e=>{n.push(e)});else for(a=0;a<Math.ceil(t.params.slidesPerView);a+=1){let e=t.activeIndex+a;if(e>t.slides.length&&!r)break;let i=o(e);i&&n.push(i)}}else{let e=o(t.activeIndex);e&&n.push(e)}for(a=0;a<n.length;a+=1)if(n[a]!==void 0){let e=n[a].offsetHeight;i=e>i?e:i}(i||i===0)&&(t.wrapperEl.style.height=`${i}px`)}function ep(e,t){let n=this,r=n.params,i=e.closest(`.${r.slideClass}, swiper-slide`);!i&&n.isElement&&t&&t.length>1&&t.includes(e)&&[...t.slice(t.indexOf(e)+1,t.length)].forEach(e=>{!i&&e.matches&&e.matches(`.${r.slideClass}, swiper-slide`)&&(i=e)});let a=!1,o;if(i){for(let e=0;e<n.slides.length;e+=1)if(n.slides[e]===i){a=!0,o=e;break}}if(i&&a)n.clickedSlide=i,n.clickedIndex=n.virtual&&n.params.virtual?.enabled?parseInt(i.getAttribute(`data-swiper-slide-index`),10):o;else{n.clickedSlide=void 0,n.clickedIndex=void 0;return}r.slideToClickedSlide&&n.clickedIndex!==void 0&&n.clickedIndex!==n.activeIndex&&n.slideToClickedSlide()}function tp(e){let t=this;if(e===void 0){let n=t.rtlTranslate?-1:1;e=t&&t.translate&&t.translate*n||0}let n=t.params,r=t.maxTranslate()-t.minTranslate(),{progress:i,isBeginning:a,isEnd:o}=t,s=t.progressLoop,c=a,l=o;if(r===0)i=0,a=!0,o=!0;else{i=(e-t.minTranslate())/r;let n=Math.abs(e-t.minTranslate())<1,s=Math.abs(e-t.maxTranslate())<1;a=n||i<=0,o=s||i>=1,n&&(i=0),s&&(i=1)}if(n.loop){let n=t.getSlideIndexByData(0),r=t.getSlideIndexByData(t.slides.length-1),i=t.slidesGrid[n],a=t.slidesGrid[r],o=t.slidesGrid[t.slidesGrid.length-1],c=Math.abs(e);s=c>=i?(c-i)/o:(c+o-a)/o,s>1&&--s}Object.assign(t,{progress:i,progressLoop:s,isBeginning:a,isEnd:o}),(n.watchSlidesProgress||n.centeredSlides&&n.autoHeight)&&t.updateSlidesProgress(e),a&&!c&&t.emit(`reachBeginning toEdge`),o&&!l&&t.emit(`reachEnd toEdge`),(c&&!a||l&&!o)&&t.emit(`fromEdge`),t.emit(`progress`,i)}function np(){let e=this,t,n,r=e.el;t=e.params.width!==void 0&&e.params.width!==null?e.params.width:r.clientWidth,n=e.params.height!==void 0&&e.params.height!==null?e.params.height:r.clientHeight,t===0&&e.isHorizontal()||n===0&&e.isVertical()||(t=t-parseInt(Nd(r,`padding-left`)||`0`,10)-parseInt(Nd(r,`padding-right`)||`0`,10),n=n-parseInt(Nd(r,`padding-top`)||`0`,10)-parseInt(Nd(r,`padding-bottom`)||`0`,10),Number.isNaN(t)&&(t=0),Number.isNaN(n)&&(n=0),Object.assign(e,{width:t,height:n,size:e.isHorizontal()?t:n}))}function rp(){let e=this;function t(t,n){return parseFloat(t.getPropertyValue(e.getDirectionLabel(n))||`0`)}let n=e.params,{wrapperEl:r,slidesEl:i,rtlTranslate:a,wrongRTL:o}=e,s=!!(e.virtual&&n.virtual?.enabled),c=s?e.virtual.slides.length:e.slides.length,l=Ed(i,`.${e.params.slideClass}, swiper-slide`),u=s?e.virtual.slides.length:l.length,d=[],f=[],p=[],m=t=>typeof t==`function`?t.call(e):t,h=m(n.slidesOffsetBefore),g=m(n.slidesOffsetAfter),_=e.snapGrid.length,v=e.slidesGrid.length,y=e.size-h-g,b=n.spaceBetween,x=-h,S=0,C=0;if(y===void 0)return;typeof b==`string`&&b.indexOf(`%`)>=0?b=parseFloat(b.replace(`%`,``))/100*y:typeof b==`string`&&(b=parseFloat(b)),e.virtualSize=-b-h-g,l.forEach(e=>{a?e.style.marginLeft=``:e.style.marginRight=``,e.style.marginBottom=``,e.style.marginTop=``}),n.centeredSlides&&n.cssMode&&(Td(r,`--swiper-centered-offset-before`,``),Td(r,`--swiper-centered-offset-after`,``)),n.cssMode&&(Td(r,`--swiper-slides-offset-before`,`${h}px`),Td(r,`--swiper-slides-offset-after`,`${g}px`));let w=n.grid&&n.grid.rows>1&&e.grid;w?e.grid.initSlides(l):e.grid&&e.grid.unsetSlides();let T=0,E=n.slidesPerView===`auto`&&n.breakpoints&&Object.keys(n.breakpoints).filter(e=>n.breakpoints[e]?.slidesPerView!==void 0).length>0;for(let r=0;r<u;r+=1){T=0;let i=l[r];if(!(i&&(w&&e.grid.updateSlide(r,i,l),Nd(i,`display`)===`none`))){if(s&&n.slidesPerView===`auto`)n.virtual?.slidesPerViewAutoSlideSize&&(T=n.virtual.slidesPerViewAutoSlideSize),T&&i&&(n.roundLengths&&(T=Math.floor(T)),i.style[e.getDirectionLabel(`width`)]=`${T}px`);else if(n.slidesPerView===`auto`){E&&(i.style[e.getDirectionLabel(`width`)]=``);let r=getComputedStyle(i),a=i.style.transform,o=i.style.webkitTransform;if(a&&(i.style.transform=`none`),o&&(i.style.webkitTransform=`none`),n.roundLengths)T=e.isHorizontal()?Id(i,`width`):Id(i,`height`);else{let e=t(r,`width`),n=t(r,`padding-left`),a=t(r,`padding-right`),o=t(r,`margin-left`),s=t(r,`margin-right`),c=r.getPropertyValue(`box-sizing`);if(c&&c===`border-box`)T=e+o+s;else{let{clientWidth:t,offsetWidth:r}=i;T=e+n+a+o+s+(r-t)}}a&&(i.style.transform=a),o&&(i.style.webkitTransform=o),n.roundLengths&&(T=Math.floor(T))}else T=(y-(n.slidesPerView-1)*b)/n.slidesPerView,n.roundLengths&&(T=Math.floor(T)),i&&(i.style[e.getDirectionLabel(`width`)]=`${T}px`);i&&(i.swiperSlideSize=T),p.push(T),n.centeredSlides?(x=x+T/2+S/2+b,S===0&&r!==0&&(x=x-y/2-b),r===0&&(x=x-y/2-b),Math.abs(x)<1/1e3&&(x=0),n.roundLengths&&(x=Math.floor(x)),C%n.slidesPerGroup===0&&d.push(x),f.push(x)):(n.roundLengths&&(x=Math.floor(x)),(C-Math.min(e.params.slidesPerGroupSkip,C))%e.params.slidesPerGroup===0&&d.push(x),f.push(x),x=x+T+b),e.virtualSize+=T+b,S=T,C+=1}}if(e.virtualSize=Math.max(e.virtualSize,y)+g,a&&o&&(n.effect===`slide`||n.effect===`coverflow`)&&(r.style.width=`${e.virtualSize+b}px`),n.setWrapperSize&&(r.style[e.getDirectionLabel(`width`)]=`${e.virtualSize+b}px`),w&&e.grid.updateWrapperSize(T,d),!n.centeredSlides){let t=n.slidesPerView!==`auto`&&n.slidesPerView%1!=0,r=n.snapToSlideEdge&&!n.loop&&(n.slidesPerView===`auto`||t),i=d.length;if(r){let e;if(n.slidesPerView===`auto`){e=1;let t=0;for(let n=p.length-1;n>=0&&(t+=p[n]+(n<p.length-1?b:0),t<=y);--n)e=p.length-n}else e=Math.floor(n.slidesPerView);i=Math.max(u-e,0)}let a=[];for(let t=0;t<d.length;t+=1){let o=d[t];n.roundLengths&&(o=Math.floor(o)),r?t<=i&&a.push(o):d[t]<=e.virtualSize-y&&a.push(o)}d=a,Math.floor(e.virtualSize-y)-Math.floor(d[d.length-1])>1&&(r||d.push(e.virtualSize-y))}if(s&&n.loop){let t=p[0]+b,r=(e.virtual.slidesBefore??0)+(e.virtual.slidesAfter??0);if(n.slidesPerGroup>1){let e=Math.ceil(r/n.slidesPerGroup),i=t*n.slidesPerGroup;for(let t=0;t<e;t+=1)d.push(d[d.length-1]+i)}for(let i=0;i<r;i+=1)n.slidesPerGroup===1&&d.push(d[d.length-1]+t),f.push(f[f.length-1]+t),e.virtualSize+=t}if(d.length===0&&(d=[0]),b!==0){let t=e.isHorizontal()&&a?`marginLeft`:e.getDirectionLabel(`marginRight`);l.filter((e,t)=>!n.cssMode||n.loop?!0:t!==l.length-1).forEach(e=>{e.style[t]=`${b}px`})}if(n.centeredSlides&&n.centeredSlidesBounds){let e=0;p.forEach(t=>{e+=t+(b||0)}),e-=b;let t=e>y?e-y:0;d=d.map(e=>e<=0?-h:e>t?t+g:e)}if(n.centerInsufficientSlides){let e=0;if(p.forEach(t=>{e+=t+(b||0)}),e-=b,e<y){let t=(y-e)/2;d.forEach((e,n)=>{d[n]=e-t}),f.forEach((e,n)=>{f[n]=e+t})}}if(Object.assign(e,{slides:l,snapGrid:d,slidesGrid:f,slidesSizesGrid:p}),n.centeredSlides&&n.cssMode&&!n.centeredSlidesBounds){Td(r,`--swiper-centered-offset-before`,`${-d[0]}px`),Td(r,`--swiper-centered-offset-after`,`${e.size/2-p[p.length-1]/2}px`);let t=-e.snapGrid[0],n=-e.slidesGrid[0];e.snapGrid=e.snapGrid.map(e=>e+t),e.slidesGrid=e.slidesGrid.map(e=>e+n)}if(u!==c&&e.emit(`slidesLengthChange`),d.length!==_&&(e.params.watchOverflow&&e.checkOverflow(),e.emit(`snapGridLengthChange`)),f.length!==v&&e.emit(`slidesGridLengthChange`),n.watchSlidesProgress&&e.updateSlidesOffset(),e.emit(`slidesUpdated`),!s&&!n.cssMode&&(n.effect===`slide`||n.effect===`fade`)){let t=`${n.containerModifierClass}backface-hidden`,r=e.el.classList.contains(t);u<=n.maxBackfaceHiddenSlides?r||e.el.classList.add(t):r&&e.el.classList.remove(t)}}var ip=(e,t,n)=>{t&&!e.classList.contains(n)?e.classList.add(n):!t&&e.classList.contains(n)&&e.classList.remove(n)};function ap(){let e=this,{slides:t,params:n,slidesEl:r,activeIndex:i}=e,a=!!(e.virtual&&n.virtual?.enabled),o=e.grid&&n.grid&&n.grid.rows>1,s=e=>Ed(r,`.${n.slideClass}${e}, swiper-slide${e}`)[0],c,l,u;if(a){if(n.loop){let t=e.virtual.slides,n=i-(e.virtual.slidesBefore??0);n<0&&(n=t.length+n),n>=t.length&&(n-=t.length),c=s(`[data-swiper-slide-index="${n}"]`)}else c=s(`[data-swiper-slide-index="${i}"]`)}else o?(c=t.find(e=>e.column===i),u=t.find(e=>e.column===i+1),l=t.find(e=>e.column===i-1)):c=t[i];c&&(o||(u=Md(c,`.${n.slideClass}, swiper-slide`)[0],n.loop&&!u&&(u=t[0]),l=jd(c,`.${n.slideClass}, swiper-slide`)[0],n.loop)),t.forEach(e=>{ip(e,e===c,n.slideActiveClass),ip(e,e===u,n.slideNextClass),ip(e,e===l,n.slidePrevClass)}),e.emitSlidesClasses()}function op(){let e=this,t=e.slides,n=e.isElement?e.isHorizontal()?e.wrapperEl.offsetLeft:e.wrapperEl.offsetTop:0;for(let r=0;r<t.length;r+=1)t[r].swiperSlideOffset=(e.isHorizontal()?t[r].offsetLeft:t[r].offsetTop)-n-e.cssOverflowAdjustment()}var sp=(e,t,n)=>{t&&!e.classList.contains(n)?e.classList.add(n):!t&&e.classList.contains(n)&&e.classList.remove(n)};function cp(e=this&&this.translate||0){let t=this,n=t.params,{slides:r,rtlTranslate:i,snapGrid:a}=t;if(r.length===0)return;r[0].swiperSlideOffset===void 0&&t.updateSlidesOffset();let o=-e;i&&(o=e),t.visibleSlidesIndexes=[],t.visibleSlides=[];let s=n.spaceBetween;typeof s==`string`&&s.indexOf(`%`)>=0?s=parseFloat(s.replace(`%`,``))/100*t.size:typeof s==`string`&&(s=parseFloat(s));for(let e=0;e<r.length;e+=1){let c=r[e],l=c.swiperSlideOffset??0;n.cssMode&&n.centeredSlides&&(l-=r[0].swiperSlideOffset??0);let u=c.swiperSlideSize??0,d=(o+(n.centeredSlides?t.minTranslate():0)-l)/(u+s),f=(o-a[0]+(n.centeredSlides?t.minTranslate():0)-l)/(u+s),p=-(o-l),m=p+t.slidesSizesGrid[e],h=p>=0&&p<=t.size-t.slidesSizesGrid[e],g=p>=0&&p<t.size-1||m>1&&m<=t.size||p<=0&&m>=t.size;g&&(t.visibleSlides.push(c),t.visibleSlidesIndexes.push(e)),sp(c,g,n.slideVisibleClass),sp(c,h,n.slideFullyVisibleClass),c.progress=i?-d:d,c.originalProgress=i?-f:f}}var lp={eventsEmitter:sf,update:{updateSize:np,updateSlides:rp,updateAutoHeight:$f,updateSlidesOffset:op,updateSlidesProgress:cp,updateProgress:tp,updateSlidesClasses:ap,updateActiveIndex:Qf,updateClickedSlide:ep},translate:Xf,transition:Wf,slide:zf,loop:Of,grabCursor:wf,events:xf,breakpoints:Qd,checkOverflow:ef,classes:af},up={},dp=class e{static extendedDefaults;static defaults;constructor(...t){let n,r;if(t.length===1&&t[0]!==null&&typeof t[0]==`object`&&Object.prototype.toString.call(t[0]).slice(8,-1)===`Object`?r=t[0]:[n,r]=t,r||={},r=wd({},r),n&&!r.el&&(r.el=n),r.el&&typeof r.el==`string`&&typeof document<`u`&&document.querySelectorAll(r.el).length>1){let t=[];return document.querySelectorAll(r.el).forEach(n=>{let i=wd({},r,{el:n});t.push(new e(i))}),t}let i=this;i.__swiper__=!0,i.support=zd(),i.device=Hd({userAgent:r.userAgent??void 0}),i.browser=Gd(),i.eventsListeners={},i.eventsAnyListeners=[],i.modules=[...i.__modules__||[]],r.modules&&Array.isArray(r.modules)&&r.modules.forEach(e=>{let t=e;typeof t==`function`&&i.modules.indexOf(t)<0&&i.modules.push(t)});let a={};if(i.modules.forEach(e=>{e({params:r,swiper:i,extendParams:kf(r,a),on:i.on.bind(i),once:i.once.bind(i),off:i.off.bind(i),emit:i.emit.bind(i)})}),i.params=wd({},wd({},of,a),up,r),i.originalParams=wd({},i.params),i.passedParams=wd({},r),i.params&&i.params.on){let e=i.params.on;Object.keys(e).forEach(t=>{let n=e[t];n&&i.on(t,n)})}return i.params&&i.params.onAny&&i.onAny(i.params.onAny),Object.assign(i,{enabled:i.params.enabled,el:n,classNames:[],slides:[],slidesGrid:[],snapGrid:[],slidesSizesGrid:[],isHorizontal(){return i.params.direction===`horizontal`},isVertical(){return i.params.direction===`vertical`},activeIndex:0,realIndex:0,isBeginning:!0,isEnd:!1,translate:0,previousTranslate:0,progress:0,velocity:0,animating:!1,cssOverflowAdjustment(){return Math.trunc(this.translate/2**23)*2**23},allowSlideNext:i.params.allowSlideNext,allowSlidePrev:i.params.allowSlidePrev,touchEventsData:{isTouched:void 0,isMoved:void 0,allowTouchCallbacks:void 0,touchStartTime:void 0,isScrolling:void 0,currentTranslate:void 0,startTranslate:void 0,allowThresholdMove:void 0,focusableElements:i.params.focusableElements,lastClickTime:0,clickTimeout:void 0,velocities:[],allowMomentumBounce:void 0,startMoving:void 0,pointerId:null,touchId:null},allowClick:!0,allowTouchMove:i.params.allowTouchMove,touches:{startX:0,startY:0,currentX:0,currentY:0,diff:0},imagesToLoad:[],imagesLoaded:0}),i.emit(`_swiper`),i.params.init&&i.init(),i}getDirectionLabel(e){return this.isHorizontal()?e:{width:`height`,"margin-top":`margin-left`,"margin-bottom ":`margin-right`,"margin-left":`margin-top`,"margin-right":`margin-bottom`,"padding-left":`padding-top`,"padding-right":`padding-bottom`,marginRight:`marginBottom`}[e]}isHorizontal(){return this.params.direction===`horizontal`}isVertical(){return this.params.direction===`vertical`}cssOverflowAdjustment(){return Math.trunc(this.translate/2**23)*2**23}getSlideIndex(e){let{slidesEl:t,params:n}=this,r=Pd(Ed(t,`.${n.slideClass}, swiper-slide`)[0]);return Pd(e)-(r??0)}getSlideIndexByData(e){return this.getSlideIndex(this.slides.find(t=>Number(t.getAttribute(`data-swiper-slide-index`))===e))}getSlideIndexWhenGrid(e){return this.grid&&this.params.grid&&this.params.grid.rows>1&&(this.params.grid.fill===`column`?e=Math.floor(e/this.params.grid.rows):this.params.grid.fill===`row`&&(e%=Math.ceil(this.slides.length/this.params.grid.rows))),e}recalcSlides(){let{slidesEl:e,params:t}=this;this.slides=Ed(e,`.${t.slideClass}, swiper-slide`)}enable(){this.enabled||(this.enabled=!0,this.params.grabCursor&&this.setGrabCursor(),this.emit(`enable`))}disable(){this.enabled&&(this.enabled=!1,this.params.grabCursor&&this.unsetGrabCursor(),this.emit(`disable`))}setProgress(e,t){e=Math.min(Math.max(e,0),1);let n=this.minTranslate(),r=(this.maxTranslate()-n)*e+n;this.translateTo(r,t===void 0?0:t),this.updateActiveIndex(),this.updateSlidesClasses()}emitContainerClasses(){if(!this.params._emitClasses||!this.el)return;let e=this.el.className.split(` `).filter(e=>e.indexOf(`swiper`)===0||e.indexOf(this.params.containerModifierClass)===0);this.emit(`_containerClasses`,e.join(` `))}getSlideClasses(e){return this.destroyed?``:e.className.split(` `).filter(e=>e.indexOf(`swiper-slide`)===0||e.indexOf(this.params.slideClass)===0).join(` `)}emitSlidesClasses(){if(!this.params._emitClasses||!this.el)return;let e=[];this.slides.forEach(t=>{let n=this.getSlideClasses(t);e.push({slideEl:t,classNames:n}),this.emit(`_slideClass`,t,n)}),this.emit(`_slideClasses`,e)}slidesPerViewDynamic(e=`current`,t=!1){let{params:n,slides:r,slidesGrid:i,slidesSizesGrid:a,size:o,activeIndex:s}=this,c=1;if(typeof n.slidesPerView==`number`)return n.slidesPerView;if(!o)return c;if(n.centeredSlides){let e=r[s]?Math.ceil(r[s].swiperSlideSize??0):0,t=!1;for(let n=s+1;n<r.length;n+=1)r[n]&&!t&&(e+=Math.ceil(r[n].swiperSlideSize??0),c+=1,e>o&&(t=!0));for(let n=s-1;n>=0;--n)r[n]&&!t&&(e+=r[n].swiperSlideSize??0,c+=1,e>o&&(t=!0))}else if(e===`current`)for(let e=s+1;e<r.length;e+=1)(t?i[e]+a[e]-i[s]<o:i[e]-i[s]<o)&&(c+=1);else for(let e=s-1;e>=0;--e)i[s]-i[e]<o&&(c+=1);return c}update(){let e=this;if(!e||e.destroyed)return;let{snapGrid:t,params:n}=e;n.breakpoints&&e.setBreakpoint(),n.lazyPreload&&[...e.el.querySelectorAll(`[loading="lazy"]`)].forEach(t=>{t.complete&&Kd(e,t)}),e.updateSize(),e.updateSlides(),e.updateProgress(),e.updateSlidesClasses();function r(){let t=e.rtlTranslate?e.translate*-1:e.translate,n=Math.min(Math.max(t,e.maxTranslate()),e.minTranslate());e.setTranslate(n),e.updateActiveIndex(),e.updateSlidesClasses()}let i;if(n.freeMode?.enabled&&!n.cssMode)r(),n.autoHeight&&e.updateAutoHeight();else{if((n.slidesPerView===`auto`||n.slidesPerView>1)&&e.isEnd&&!n.centeredSlides){let t=e.virtual&&n.virtual?.enabled?e.virtual.slides.length:e.slides.length;i=e.slideTo(t-1,0,!1,!0)}else i=e.slideTo(e.activeIndex,0,!1,!0);i||r()}n.watchOverflow&&t!==e.snapGrid&&e.checkOverflow(),e.emit(`update`)}changeDirection(e,t=!0){let n=this,r=n.params.direction;return e||=r===`horizontal`?`vertical`:`horizontal`,e===r||e!==`horizontal`&&e!==`vertical`||(n.el.classList.remove(`${n.params.containerModifierClass}${r}`),n.el.classList.add(`${n.params.containerModifierClass}${e}`),n.emitContainerClasses(),n.params.direction=e,n.rtlTranslate=e===`horizontal`&&n.rtl,n.slides.forEach(t=>{e===`vertical`?t.style.width=``:t.style.height=``}),n.emit(`changeDirection`),t&&n.update()),n}changeLanguageDirection(e){let t=this;t.rtl&&e===`rtl`||!t.rtl&&e===`ltr`||(t.rtl=e===`rtl`,t.rtlTranslate=t.params.direction===`horizontal`&&t.rtl,t.rtl?(t.el.classList.add(`${t.params.containerModifierClass}rtl`),t.el.dir=`rtl`):(t.el.classList.remove(`${t.params.containerModifierClass}rtl`),t.el.dir=`ltr`),t.update())}mount(e){let t=this;if(t.mounted)return!0;if(typeof document>`u`)return!1;let n=e??t.params.el,r=null;if(typeof n==`string`?r=document.querySelector(n):n instanceof HTMLElement&&(r=n),!r)return!1;r.swiper=t;let i=r.parentNode;i&&i.host&&i.host.nodeName===t.params.swiperElementNodeName.toUpperCase()&&(t.isElement=!0);let a=()=>`.${(t.params.wrapperClass||``).trim().split(` `).join(`.`)}`,o=r&&r.shadowRoot?r.shadowRoot.querySelector(a()):Ed(r,a())[0];!o&&t.params.createElements&&(o=Ad(`div`,t.params.wrapperClass),r.append(o),Ed(r,`.${t.params.slideClass}`).forEach(e=>{o.append(e)}));let s=t.isElement?r.parentNode.host:null;return Object.assign(t,{el:r,wrapperEl:o,slidesEl:t.isElement&&!s.slideSlots?s:o,hostEl:t.isElement?s:r,mounted:!0,rtl:r.dir.toLowerCase()===`rtl`||Nd(r,`direction`)===`rtl`,rtlTranslate:t.params.direction===`horizontal`&&(r.dir.toLowerCase()===`rtl`||Nd(r,`direction`)===`rtl`),wrongRTL:Nd(o,`display`)===`-webkit-box`}),!0}init(e){let t=this;if(t.initialized||t.mount(e)===!1)return t;if(t.emit(`beforeInit`),t.params.breakpoints&&t.setBreakpoint(),t.addClasses(),t.updateSize(),t.updateSlides(),t.params.watchOverflow&&t.checkOverflow(),t.params.grabCursor&&t.enabled&&t.setGrabCursor(),t.params.loop&&t.virtual&&t.params.virtual?.enabled?t.slideTo((t.params.initialSlide??0)+(t.virtual.slidesBefore??0),0,t.params.runCallbacksOnInit,!1,!0):t.slideTo(t.params.initialSlide,0,t.params.runCallbacksOnInit,!1,!0),t.params.loop&&t.loopCreate(void 0,!0),t.attachEvents(),t.params.lazyPreload){let e=[...t.el.querySelectorAll(`[loading="lazy"]`)];t.isElement&&e.push(...t.hostEl.querySelectorAll(`[loading="lazy"]`)),e.forEach(e=>{e.complete&&Kd(t,e)})}return t.initialized=!0,Jd(t),t.emit(`init`),t.emit(`afterInit`),t}destroy(e=!0,t=!0){let n=this,{params:r,el:i,wrapperEl:a,slides:o}=n;return n.params===void 0||n.destroyed||(n.emit(`beforeDestroy`),n.initialized=!1,n.detachEvents(),r.loop&&n.loopDestroy(),t&&(n.removeClasses(),i&&typeof i!=`string`&&i.removeAttribute(`style`),a&&a.removeAttribute(`style`),o&&o.length&&o.forEach(e=>{e.classList.remove(r.slideVisibleClass,r.slideFullyVisibleClass,r.slideActiveClass,r.slideNextClass,r.slidePrevClass),e.removeAttribute(`style`),e.removeAttribute(`data-swiper-slide-index`)})),n.emit(`destroy`),Object.keys(n.eventsListeners).forEach(e=>{n.off(e)}),e!==!1&&(n.el&&typeof n.el!=`string`&&(n.el.swiper=null),_d(n)),n.destroyed=!0),null}static extendDefaults(e){wd(up,e)}static installModule(t){e.prototype.__modules__||(e.prototype.__modules__=[]);let n=e.prototype.__modules__;typeof t==`function`&&n.indexOf(t)<0&&n.push(t)}static use(t){return Array.isArray(t)?(t.forEach(t=>e.installModule(t)),e):(e.installModule(t),e)}};Object.defineProperty(dp,"extendedDefaults",{get(){return up}}),Object.defineProperty(dp,"defaults",{get(){return of}});var fp=lp,pp=dp.prototype;Object.keys(fp).forEach(e=>{let t=fp[e];Object.keys(t).forEach(e=>{pp[e]=t[e]})}),dp.use([jf,Af]);function mp(e,t,n){let r=document.createElement(e);return r.className=t,n&&(r.textContent=n),r}function hp(e,t){if(e.replaceChildren(),e.hidden=!t.credit,!t.credit)return;let n=mp(`a`,``,t.credit);n.href=t.source;let r=mp(`a`,``,`CC BY-SA 4.0`);r.href=t.licenseUrl;for(let e of[n,r])e.target=`_blank`,e.rel=`noopener noreferrer`;e.append(`Fotografía de `,n,` · `,r)}function gp(){return matchMedia(`(prefers-reduced-motion: reduce)`).matches||document.documentElement.classList.contains(`motion-paused`)}var _p=new Intl.NumberFormat(`es-AR`,{maximumFractionDigits:2});function vp(e){return typeof e==`boolean`?e?`Sí`:`No`:typeof e==`number`&&Number.isFinite(e)?_p.format(e):typeof e==`string`?e.trim():``}function yp(e,t){return Number.isFinite(e)&&e>=0?_p.format(e)+` `+t:``}function bp(e){let t=mp(`dl`,`vd-facts`);for(let[n,r]of e){let e=vp(r);if(!e)continue;let i=mp(`div`,`vd-fact`);i.append(mp(`dt`,``,n),mp(`dd`,``,e)),t.append(i)}return t}function xp(e){if(typeof e!=`string`||!e.trim())return null;try{let t=new URL(e);return t.protocol===`https:`&&!t.username&&!t.password?t.href:null}catch{return null}}function Sp(e,t){e.replaceChildren();let n=[];t.demo&&n.push([`Unidad de ejemplo`,[[`Año`,String(t.year)],[`Kilometraje`,yp(t.mileage,`km`)]]]),t.condition===`used`&&n.push([`Estado e historial`,[[`Año`,t.year?.toString()],[`Kilometraje`,yp(t.mileage,`km`)],[`Estado de la unidad`,t.unitState],[`Mantenimiento`,t.maintenance],[`Services registrados`,t.serviceRecords],[`Único dueño`,t.singleOwner],[`Garantía`,t.warranty]]]),n.push([`Especificaciones`,[[`Carrocería`,t.category],[t.condition?`Color`:`Color de la imagen`,t.color],[`Combustible`,t.fuel],[`Motor`,t.engine],[`Potencia`,yp(t.power,`CV`)],[`Transmisión`,t.transmission],[`Tracción`,t.drive],[`Control de tracción`,t.tractionControl],[`Dirección`,t.steering],[`Torque`,t.torque],[`Consumo`,t.consumption],[`Puertas`,t.doors],[`Plazas`,t.seats]]]);for(let[e,r]of[[`Rendimiento`,`performance`],[`Equipamiento exterior`,`exterior`],[`Equipamiento interior`,`interior`],[`Seguridad`,`safety`],[`Tecnología`,`technology`],[`Dimensiones`,`dimensions`]])Array.isArray(t[r])&&n.push([e,t[r].map(e=>[e.label,e.value])]);n.push([`Información comercial`,[[`Año`,t.condition===`new`?t.year?.toString():null],[`Garantía`,t.condition===`new`?t.warranty:null],[`Disponibilidad`,t.availabilityLabel],[`Sucursal`,t.location],[`Financiación`,t.financing],[`Entrega inmediata`,t.immediate]]]);for(let[t,r]of n){let n=bp(r);if(!n.childElementCount)continue;let i=mp(`section`,`vd-spec-group`);i.append(mp(`h2`,``,t),n),e.append(i)}if(t.source){let n=mp(`a`,`vd-source text-link`,`Ver documentación del fabricante`);n.href=t.source,n.target=`_blank`,n.rel=`noopener noreferrer`,n.insertAdjacentHTML(`beforeend`,au(`arrow-up-right`)),e.append(n)}}function Cp(e,{back:t,contact:n}){e.innerHTML=`
    <div class="vd-shell">
      <div class="vd-nav">
        <a class="vd-back" href="#autos">${au(`arrow-left`)}<span class="motion-underline">Volver a Autos</span></a>
      </div>
      <div class="vd-layout">
        <h1 class="vd-heading" tabindex="-1"><span class="vd-maker"><img alt=""><span></span></span><span class="vd-name"></span><span class="vd-version"></span></h1>
        <p class="vd-photo-empty" hidden>Sin imagen</p>
        <section class="vd-gallery" aria-label="Fotografías del modelo" aria-roledescription="carrusel">
          <div class="vd-frame">
            <div class="swiper vd-slider" tabindex="0" aria-label="Galería del modelo">
              <div class="swiper-wrapper"></div>
            </div>
            <button type="button" class="vd-expand vd-icon" data-motion-round aria-label="Ampliar fotografía">${au(`expand`)}</button>
          </div>
          <div class="vd-strip">
            <div class="vd-thumbs" aria-label="Seleccionar fotografía" role="group"></div>
            <div class="vd-page-controls">
              <button class="vd-icon vd-prev" type="button" aria-label="Fotografía anterior">${au(`chevron-left`)}</button>
              <span class="vd-counter" aria-live="polite" aria-atomic="true"></span>
              <button class="vd-icon vd-next" type="button" aria-label="Fotografía siguiente">${au(`chevron-right`)}</button>
            </div>
          </div>
          <small class="vd-credit"></small>
        </section>
        <div class="vd-info">
          <p class="vd-condition"></p>
          <div class="vd-price"><span class="vd-price-label"></span><strong aria-hidden="true"></strong><span class="sr-only"></span></div>
          <p class="vd-offer"></p>
          <p class="vd-description"></p>
          <div class="vd-actions"></div>
        </div>
      </div>
      <div class="vd-specs"></div>
    </div>
    <dialog class="vd-lightbox" aria-labelledby="vd-view-title">
      <div class="vd-light-inner">
        <div class="vd-light-bar"><h2 id="vd-view-title"></h2>
          <button class="vd-icon vd-close" type="button" aria-label="Cerrar fotografía">${au(`x`)}</button>
        </div>
        <img class="vd-light-photo" alt=""/>
        <div class="vd-light-bottom">
          <small class="vd-light-credit"></small>
          <div class="vd-light-controls">
            <button type="button" class="vd-icon vd-light-prev" aria-label="Fotografía anterior">${au(`chevron-left`)}</button>
            <span class="vd-light-counter" aria-live="polite"></span>
            <button type="button" class="vd-icon vd-light-next" aria-label="Fotografía siguiente">${au(`chevron-right`)}</button>
          </div>
        </div>
      </div>
    </dialog>`;let r=t=>e.querySelector(t),i=r(`.vd-lightbox`),a=r(`.swiper-wrapper`),o=r(`.vd-thumbs`),s=r(`.vd-expand`),c,l,u;function d(e){let t=c.images[e],n=`${e+1} / ${c.images.length}`;r(`.vd-counter`).textContent=n,Array.from(o.children).forEach((t,n)=>t.setAttribute(`aria-pressed`,String(n===e))),hp(r(`.vd-credit`),t),i.open&&(r(`.vd-light-photo`).src=t.src,r(`.vd-light-photo`).alt=t.alt,r(`.vd-light-counter`).textContent=n,hp(r(`.vd-light-credit`),t))}function f(e){if(!l)return;let t=c.images.length;l.slideTo((e+t)%t,gp()?0:320)}o.addEventListener(`click`,e=>{let t=e.target.closest(`button`);t&&f(Number(t.dataset.index))});for(let e of[`.vd-prev`,`.vd-light-prev`])r(e).onclick=()=>f(l.activeIndex-1);for(let e of[`.vd-next`,`.vd-light-next`])r(e).onclick=()=>f(l.activeIndex+1);for(let e of[r(`.vd-gallery`),i])e.addEventListener(`keydown`,e=>{(e.key===`ArrowLeft`||e.key===`ArrowRight`)&&(e.preventDefault(),f(l.activeIndex+(e.key===`ArrowRight`?1:-1)))});s.onclick=()=>{i.showModal(),d(l.activeIndex),r(`.vd-close`).focus({preventScroll:!0})},r(`.vd-close`).onclick=()=>i.close(),r(`.vd-back`).onclick=e=>{e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||(e.preventDefault(),t())};function p(){u?.kill(),i.open&&i.close(),l?.destroy(!0,!0),l=void 0,c=void 0}function m(t,i){p(),c=t;let s=i.find(e=>e.id===c.brand),f=t.brandName||s?.name||t.brand;r(`.vd-maker img`).hidden=!s?.logo,s?.logo&&(r(`.vd-maker img`).src=s.logo),r(`.vd-maker span`).textContent=f,r(`.vd-name`).textContent=c.name,r(`#vd-view-title`).textContent=f+` `+c.name;let m=c.condition===`new`,h=c.condition===`used`,g=m||h,_=c.reference||c.version;r(`.vd-version`).textContent=_||``,r(`.vd-version`).hidden=!_,r(`.vd-condition`).textContent=g?[m?`Nuevo`:`Usado`,c.availabilityLabel].filter(Boolean).join(` · `):`Modelo de referencia`;let v=r(`.vd-price`);if(v.hidden=!((c.demo||g)&&Number.isFinite(c.price)&&c.price>=0&&[`ARS`,`USD`].includes(c.currency)),!v.hidden){let e=v.querySelector(`strong`),n=e=>t.currency+` `+_p.format(e),r=n(t.price);if(v.querySelector(`.vd-price-label`).textContent=c.demo||c.priceIllustrative?`Precio de ejemplo`:m?`Precio base`:`Precio`,v.querySelector(`.sr-only`).textContent=r,e.textContent=r,!gp()){let i={value:0};e.textContent=n(0),u=J.to(i,{value:t.price,duration:.82,ease:`power3.out`,onUpdate(){gp()?(e.textContent=r,this.kill()):e.textContent=n(Math.round(i.value))},onComplete(){e.textContent=r}})}}let y=r(`.vd-offer`);if(y.hidden=!c.offer,y.textContent=Ul(c),c.offer&&!v.hidden&&c.previousPrice>c.price){let e=mp(`del`,``,Wl(c.previousPrice,c.currency));y.append(` · Antes `,e)}let b=r(`.vd-description`);b.textContent=c.description||(g?``:`La imagen presenta el modelo. Consultá por unidades, precios y disponibilidad.`),b.hidden=!b.textContent;let x=r(`.vd-actions`);x.replaceChildren();function S(e,t){let n=xp(t);if(!n)return!1;let r=mp(`a`,x.childElementCount?`vd-secondary text-link`:`pill-button button-dark`,e);return r.href=n,r.insertAdjacentHTML(`beforeend`,au(`arrow-up-right`)),x.append(r),!0}let C=xp(c.actions?.consult);if(m&&c.configuratorUrl){let e=mp(`a`,`pill-button button-dark`,`Configurar vehículo`);e.href=`#autos/ficha/`+encodeURIComponent(c.id)+`/configurar`,e.insertAdjacentHTML(`beforeend`,au(`arrow-right`)),x.append(e)}else if(m&&c.configurations?.length){let e=document.createElement(`select`),t=mp(`label`,`vd-configuration`,`Configurar vehículo`);e.add(new Option(`Elegí una combinación`,``));for(let t of c.configurations)e.add(new Option(t,t));t.append(e),x.append(t),e.onchange=()=>{if(!C)return;let t=new URL(C);e.value&&t.searchParams.set(`text`,(t.searchParams.get(`text`)||``)+`
Configuración: `+e.value),x.querySelector(`a`).href=t.href}}if(C)S(`Consultar por WhatsApp`,C);else if(g)x.append(mp(`p`,`vd-contact-status`,`WhatsApp sin configurar.`));else{let e=mp(`button`,`vd-contact pill-button button-dark`,`Consultar por este modelo`);e.type=`button`,e.insertAdjacentHTML(`beforeend`,au(`arrow-right`)),e.onclick=()=>n(e,c),x.append(e)}Sp(r(`.vd-specs`),c),Jl(e),a.replaceChildren(),o.replaceChildren();let w=!!c.images?.length;if(r(`.vd-gallery`).hidden=!w,r(`.vd-photo-empty`).hidden=w,r(`.vd-layout`).classList.toggle(`vd-text-only`,!w),!w)return;let T=c.images.length>1;r(`.vd-strip`).hidden=!T,r(`.vd-light-controls`).hidden=!T,r(`.vd-slider`).tabIndex=T?0:-1,c.images.forEach((e,t)=>{let n=mp(`img`,`vd-photo`);n.src=e.src,n.alt=e.alt,n.decoding=`async`,e.width&&e.height&&(n.width=e.width,n.height=e.height);let r=mp(`div`,`swiper-slide`);if(r.setAttribute(`role`,`group`),r.setAttribute(`aria-label`,`Fotografía ${t+1} de ${c.images.length}`),r.append(n),a.append(r),!T)return;let i=mp(`button`,`vd-thumb`);i.type=`button`,i.dataset.index=t,i.setAttribute(`aria-label`,`Mostrar fotografía `+(t+1));let s=mp(`img`,``);s.alt=``,s.src=e.small||e.src,s.style.objectPosition=e.position||`center`,i.append(s),o.append(i)}),l=new dp(r(`.vd-slider`),{slidesPerView:1,speed:gp()?0:320,grabCursor:T,allowTouchMove:T,watchOverflow:!0,on:{touchStart(e){e.params.speed=gp()?0:320},slideChange(e){d(e.activeIndex)}}}),d(0)}function h(){p(),e.replaceChildren()}return{show:m,hide:p,destroy:h}}function wp({signal:e,closeOverlays:t,contact:n,reduced:r,refreshHome:i}){let a=document.querySelector(`#home-content`),o=document.querySelector(`#autos-catalogo`),s=document.querySelector(`#auto-ficha`),c=document.querySelector(`#auto-configurador`),l=[a,o,s,c],u,d=document.title,f=document.querySelector(`.skip-link`),p=document.querySelectorAll(`.navigation a, .menu-primary a`),m,h,g=a,_,v,y,b,x=!1,S=document.createElement(`section`);S.className=`inventory-status`,S.setAttribute(`role`,`status`),S.hidden=!0,o.before(S);let C=e=>e&&e!==`all`?`#autos/`+e:`#autos`;function w(e){location.hash!==e&&(history.replaceState({...history.state,viewScroll:scrollY},``),history.pushState({fromCatalog:g===o},``,e)),E()}function T(e){let t=C(e);location.hash!==t&&history.pushState({},``,t)}async function E({initial:e=!1,restore:C=!1,update:D=!1}={}){let[,O,k,A]=location.hash.split(`/`),j=/^#autos(?:\/|$)/.test(location.hash);v?.abort(),v=new AbortController;let M=v.signal,N=Ml,P=Il,F,ee;x=j;let I=j&&O===`referencia`,L=j&&(O===`ficha`||I),R=L&&!I&&A===`configurar`,z=R?c:L?s:j?o:a,B=D&&z===g&&!z.hidden&&S.hidden;if(B||(S.hidden=!0),e&&z===a)return;if(u&&(z!==c||!B)&&(u.destroy(),u=null),B||t(),g===o&&z!==o&&m?.hide(),g===s&&z!==s&&h?.hide?.(),B||_?.revert(),zl&&j&&!I){if(!B){for(let e of l)e.hidden=!0;S.hidden=!1,S.textContent=`Cargando `+(L?`la ficha…`:`los vehículos…`)}try{let[e,t]=await Promise.all([Vl(M),L?Bl(`vehicles/`+encodeURIComponent(k||``),M):Hl(M)]);if(M.aborted)return;if(N=e,L){F=t;let e=JSON.stringify([N,F]);if(B&&e===b&&!R)return;b=e}else{P=t;let e=JSON.stringify([N,P]);if(B&&e===y)return;e!==y&&(ee=m?.getState(),m?.destroy(),m=void 0),y=e}}catch(e){if(M.aborted)return;let t=e.status===404&&L;if(B&&!t)return;u?.destroy(),u=null;for(let e of l)e.hidden=!0;S.hidden=!1,S.textContent=t?`Esta publicación ya no está disponible. `:`No se pudo conectar con el inventario. `;let n=document.createElement(t?`a`:`button`);n.textContent=t?`Volver a Autos`:`Reintentar`,t?n.href=`#autos`:n.onclick=()=>E(),S.append(n),g=z,document.title=`Inventario | CarsMotion`,window.scrollTo({top:0,behavior:`instant`});return}S.hidden=!0}else if(L&&(F=P.find(e=>e.id===k),I&&F&&(F={...F,demo:!1,condition:null,configuratorUrl:null,year:null,mileage:null,price:null}),!F))return history.replaceState({},``,`#autos`),E();for(let e of l)e.hidden=e!==z;let te=d;if(z===o)m??=fu(o,{navigateBrand:T,brands:N,vehicles:P,connected:zl,initialState:ee}),m.show(N.some(e=>e.id===O)?O:`all`,g===a&&!C),te=`Autos | CarsMotion`;else if(z===c){if(F?.condition!==`new`||!F.configuratorUrl)return history.replaceState(history.state,``,`#autos/ficha/`+encodeURIComponent(F.id)),E();if(B&&u){u.refresh();return}u=hd(c,F,{connected:zl,reduced:r}),te=`Configurar `+F.name+` `+(F.version||``)+` | CarsMotion`}else z===s?(h??=Cp(s,{back:()=>history.state?.fromCatalog?history.back():w(`#autos`),contact:n}),h.show(F,N),te=(F.brandName||N.find(e=>e.id===F.brand)?.name||F.brand)+` `+F.name+` | CarsMotion`):i();if(document.title=te,p.forEach(e=>{(z===a?e.hash===`#inicio`:e.hash===`#autos`)?e.setAttribute(`aria-current`,`page`):e.removeAttribute(`aria-current`)}),f.href=z===a?`#seleccion`:`#`+z.id,f.textContent=z===a?`Saltar a la selección`:`Saltar al contenido`,z!==a&&z!==g&&!C&&!r()){let e=z.querySelector(`h1`);e&&(_=ql(e,{clearProps:`opacity,transform`}))}g=z,B||(e||(z.querySelector(`h1[tabindex="-1"]`)||z).focus({preventScroll:!0}),window.scrollTo({top:C&&history.state?.viewScroll||0,behavior:`instant`}))}if(document.addEventListener(`click`,e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;let t=e.target.closest(`a[href^="#"]`);t&&(t===f&&g!==a?(e.preventDefault(),g.focus()):t.matches(`.footer-up`)&&g!==a?(e.preventDefault(),g.focus({preventScroll:!0}),window.scrollTo({top:0,behavior:r()?`instant`:`smooth`})):(t.hash.startsWith(`#autos`)||t.hash===`#inicio`&&(g!==a||x))&&(e.preventDefault(),w(t.hash)))},{signal:e}),window.addEventListener(`hashchange`,()=>{(x||g!==a||location.hash.startsWith(`#autos`))&&E({restore:!0})},{signal:e}),zl&&typeof BroadcastChannel==`function`){let t=new BroadcastChannel(`carsmotion-inventory`);t.addEventListener(`message`,e=>{e.data===`updated`&&(/^#autos(?:\/|$)/.test(location.hash)?E({update:!0}):i())},{signal:e}),e.addEventListener(`abort`,()=>t.close(),{once:!0})}e.addEventListener(`abort`,()=>{v?.abort(),u?.destroy(),S.remove(),_?.kill(),m?.destroy(),h?.destroy()},{once:!0}),E({initial:!0})}function Tp({gsap:e,reduced:t,signal:n}){let r=document.querySelector(`.hero-car-stage`),i=r?.querySelector(`.hero-car`),a=r?.querySelector(`.hero-car-image`),o=[...r?.querySelectorAll(`.hero-wheel-rotor`)??[]],s=[a,...o].filter(Boolean),c=r?.querySelector(`.hero-fallback`);if(!r||!i||!a)return{refreshMotion(){},dispose(){},readyPromise:Promise.resolve(!1)};let l=new AbortController,u=!1,d=!1,f=!1,p=null,m=null,h=null,g=0;r.dataset.carReady=`loading`;function _(){let e=r.getBoundingClientRect();return e.bottom>0&&e.top<window.innerHeight}function v(){p?.revert(),p=null,m=null}function y(){if(u||!d)return;if(document.hidden){m&&v();return}let n=r.clientWidth,a=h!==null&&Math.abs(n-h)>.5;h=n;let s=t();if((s||a||!_())&&v(),!n||!s&&!_()||(r.dataset.carReady=`true`,c?.setAttribute(`aria-hidden`,`true`),f)||(f=!0,s))return;let l=n+40,g=o.map(e=>({rotor:e,radius:e.closest(`.hero-wheel`).getBoundingClientRect().width/2}));p=e.context(()=>{m=rd(e,i,g,l,window.innerWidth<=900?1.45:1.8,()=>{m=null})},r)}function b(){g||=requestAnimationFrame(()=>{g=0,y()})}function x(){u||(u=!0,l.abort(),S.disconnect(),n?.removeEventListener(`abort`,x),cancelAnimationFrame(g),v(),delete r.dataset.carReady,c?.removeAttribute(`aria-hidden`))}window.addEventListener(`resize`,b,{passive:!0,signal:l.signal}),document.addEventListener(`visibilitychange`,y,{signal:l.signal});let S=new IntersectionObserver(y);S.observe(r),n?.addEventListener(`abort`,x,{once:!0});let C=new Promise(e=>{let t=!1,n=!1;function i(n){t||(t=!0,s.forEach(e=>e.removeEventListener(`load`,o)),l.signal.removeEventListener(`abort`,a),e(n))}function a(){u||(d=!1,r.dataset.carReady=`false`,c?.removeAttribute(`aria-hidden`),v()),i(!1)}async function o(){if(!(t||n||u)&&s.every(e=>e.complete&&e.naturalWidth>0)){n=!0;try{if(await Promise.all(s.map(e=>typeof e.decode==`function`?e.decode():void 0)),u||l.signal.aborted)return i(!1);if(s.some(e=>!e.naturalWidth))return a();d=!0,y(),i(!0)}catch{a()}}}s.forEach(e=>{e.addEventListener(`load`,o,{signal:l.signal}),e.addEventListener(`error`,a,{signal:l.signal})}),l.signal.addEventListener(`abort`,a,{once:!0}),s.some(e=>e.complete&&!e.naturalWidth)?a():o()});return n?.aborted&&x(),{refreshMotion:y,dispose:x,readyPromise:C}}J.registerPlugin($,gl),Jl();var Ep={nosotros:{title:`Nuestra historia, muy pronto.`,description:`Estamos preparando un espacio para que conozcas más de CarsMotion y de nuestra pasión por los automóviles.`,href:null},financiacion:{title:`Financiación`,description:`Próximamente vas a poder consultar acá las opciones de financiación.`,href:null},contacto:{title:`Pronto vamos a estar más cerca.`,description:`Nuestro espacio de contacto está en camino. Muy pronto vas a poder conversar con CarsMotion.`,href:null}},Dp=e=>document.querySelector(e),Op=e=>[...document.querySelectorAll(e)],kp=matchMedia(`(prefers-reduced-motion: reduce)`),Ap=new AbortController,jp=(e,t,n,r={})=>e.addEventListener(t,n,{...r,signal:Ap.signal}),Mp=!1,Np,Pp,Fp,Ip=!1,Lp=!1,Rp=()=>kp.matches||Mp,zp=Dp(`#motion-toggle`),Bp=Tp({gsap:J,reduced:Rp,signal:Ap.signal});function Vp(){Pp?.progress(1).kill(),Pp=null,Np?.revert(),Np=null,Fp=null,Bp.refreshMotion(),document.documentElement.classList.toggle(`motion-paused`,Rp()),zp.setAttribute(`aria-pressed`,String(Rp())),zp.disabled=kp.matches,zp.title=kp.matches?`El movimiento reducido está activado en tu dispositivo.`:``,zp.innerHTML=kp.matches?`Movimiento reducido del sistema <span aria-hidden="true">Ⅱ</span>`:`<span class="motion-underline">${Mp?`Activar animaciones`:`Pausar animaciones`}</span> <span aria-hidden="true">${Mp?`▷`:`Ⅱ`}</span>`,Rp()||(Np=J.context(()=>{!Lp&&!document.hidden&&Dp(`.hero`).getBoundingClientRect().bottom>0&&(J.timeline({defaults:{ease:`power3.out`}}).fromTo(`.title-line>span`,{yPercent:110},{yPercent:0,duration:1.2,stagger:.15},.2).from(`.hero-in`,{y:22,opacity:0,duration:.9,stagger:.1},.55),Lp=!0),Op(`[data-reveal]`).forEach(e=>{ql(e,{scrollTrigger:{trigger:e,start:`top 91%`,toggleActions:`play none none reverse`}})}),J.fromTo(`.photo-back`,{y:90,rotation:-13},{y:-16,rotation:-6,ease:`none`,scrollTrigger:{trigger:`.experience`,start:`top 92%`,end:`bottom 30%`,scrub:1}}),J.fromTo(`.photo-front`,{y:150,rotation:12},{y:-28,rotation:6,ease:`none`,scrollTrigger:{trigger:`.experience`,start:`top 92%`,end:`bottom 30%`,scrub:1.2}}),Ip||(Fp=J.from(`.vehicle-tile`,{y:65,opacity:0,scale:.97,duration:.85,stagger:.11,ease:`power3.out`,clearProps:`transform`,onComplete:()=>{Ip=!0},scrollTrigger:{trigger:`.vehicle-grid`,start:`top 88%`,once:!0}})),J.from(`.value-card`,{y:e=>70+e*26,opacity:0,duration:.9,stagger:.13,ease:`power3.out`,scrollTrigger:{trigger:`.values-grid`,start:`top 88%`,toggleActions:`play none none reverse`}}),J.from(`.closing-panel`,{y:55,scale:.96,duration:1,ease:`power3.out`,scrollTrigger:{trigger:`.closing`,start:`top 88%`,toggleActions:`play none none reverse`}}),J.to(`.closing-image`,{yPercent:8,ease:`none`,scrollTrigger:{trigger:`.closing`,start:`top bottom`,end:`bottom top`,scrub:1}})}),$.refresh())}jp(zp,`click`,()=>{kp.matches||(Mp=!Mp,Vp())}),jp(kp,`change`,Vp),jp(document,`visibilitychange`,()=>{!document.hidden&&!Lp&&Vp()}),Vp();var Hp=()=>{$.refresh()};document.fonts.ready.then(Hp),Op(`img`).forEach(e=>jp(e,`load`,Hp,{once:!0}));var Up=!1,Wp=Dp(`.scroll-progress span`),Gp=Dp(`.header`);function Kp(){let e=document.documentElement.scrollHeight-innerHeight;Wp.style.transform=`scaleX(${e>0?scrollY/e:0})`,Gp.classList.toggle(`has-scrolled`,scrollY>30),Up=!1}jp(window,`scroll`,()=>{Up||(Up=!0,requestAnimationFrame(Kp))},{passive:!0}),jp(window,`resize`,Kp),Kp();var qp=Dp(`.mobile-navigation`),Jp=Dp(`.menu-toggle`),Yp=Dp(`#menu-brands`);for(let e of Ml.filter(e=>e.logo)){let t=e.id,n=document.createElement(`a`);n.href=`#autos/`+t,n.dataset.page=t;let r=document.createElement(`span`);r.className=`motion-underline`,r.textContent=e.name,n.append(r),Yp.append(n)}qp.hidden=!1;var Xp=!1,Zp=``;function Qp(e,t=!0){e!==Xp&&(Xp=e,qp.inert=!e,Jp.setAttribute(`aria-expanded`,String(e)),Jp.setAttribute(`aria-label`,e?`Cerrar menú`:`Abrir menú`),Gp.classList.toggle(`menu-open`,e),qp.classList.toggle(`is-open`,e),Op(`main`).forEach(t=>{t.inert=e}),Dp(`.footer`).inert=e,Dp(`.skip-link`).inert=e,e?(qp.scrollTop=0,Zp=document.body.style.overflow,document.body.style.overflow=`hidden`,Jp.focus({preventScroll:!0})):(document.body.style.overflow=Zp,t&&Jp.focus({preventScroll:!0})))}jp(Jp,`click`,()=>Qp(!Xp)),jp(qp.querySelector(`a`),`click`,()=>Qp(!1)),jp(Dp(`.header .logo-link`),`click`,()=>Qp(!1,!1)),jp(matchMedia(`(width > 1024px)`),`change`,e=>{e.matches&&Xp&&(Qp(!1,!1),Dp(`.header .logo-link`).focus({preventScroll:!0}))}),jp(document,`keydown`,e=>{if(Xp){if(e.key===`Escape`)e.preventDefault(),Qp(!1);else if(e.key===`Tab`){let t=[Dp(`.header .logo-link`),Jp,...qp.querySelectorAll(`a,button`)];e.shiftKey&&document.activeElement===t[0]?(e.preventDefault(),t.at(-1).focus()):!e.shiftKey&&document.activeElement===t.at(-1)&&(e.preventDefault(),t[0].focus())}}});var $p=new WeakMap;function em(e,t){if(e.open)return;let n=Dp(`dialog[open]`);n&&nm(n),$p.set(e,{origin:t,overflow:document.body.style.overflow}),document.body.style.overflow=`hidden`,e.showModal(),e.querySelector(`.dialog-close`).focus({preventScroll:!0})}function tm(e){let t=$p.get(e);t&&($p.delete(e),document.body.style.overflow=t.overflow,t.origin?.isConnected&&!t.origin.closest(`[hidden]`)&&t.origin.focus({preventScroll:!0}))}function nm(e){e.open&&(e.close(),tm(e))}Op(`dialog`).forEach(e=>{jp(e.querySelector(`.dialog-close`),`click`,()=>nm(e)),jp(e,`cancel`,t=>{t.preventDefault(),nm(e)}),jp(e,`close`,()=>tm(e)),jp(e,`click`,t=>{if(t.target!==e)return;let n=e.getBoundingClientRect();(t.clientX<n.left||t.clientX>n.right||t.clientY<n.top||t.clientY>n.bottom)&&nm(e)})});var rm=Dp(`.future-dialog`),im=Dp(`#brand-track`),am=()=>[...im.children],om=Dp(`.brand-prev`),sm=Dp(`.brand-next`);function cm(){let e=im.scrollWidth-im.clientWidth;for(let[t,n]of[[om,im.scrollLeft>1],[sm,im.scrollLeft<e-1]])t.setAttribute(`aria-disabled`,String(!n)),t.tabIndex=n?0:-1}function lm(e){im.scrollBy({left:e*im.clientWidth,behavior:Rp()?`instant`:`smooth`})}var um=Kl(im,Ap.signal,cm);zl||um(Ml),jp(om,`click`,()=>lm(-1)),jp(sm,`click`,()=>lm(1)),jp(im,`scroll`,cm,{passive:!0}),jp(window,`resize`,cm),cm(),jp(im,`keydown`,e=>{let t=am(),n=t.indexOf(e.target);if(n===-1)return;let r={ArrowLeft:n-1,ArrowRight:n+1,Home:0,End:t.length-1};if(!Object.hasOwn(r,e.key))return;e.preventDefault();let i=t[Math.max(0,Math.min(t.length-1,r[e.key]))];i.focus({preventScroll:!0}),i.scrollIntoView({behavior:Rp()?`instant`:`smooth`,block:`nearest`,inline:`nearest`})});async function dm(e,t,n){let r=Ep[e];if(!r)return;let i=qp.contains(t)?Jp:t;if(Qp(!1,!1),zl&&e===`contacto`){let e=`WhatsApp todavía no está configurado.`;try{let e=await gm.contact();if(e){location.assign(e);return}}catch{e=`No se pudo cargar el contacto. Volvé a intentarlo.`}Dp(`#future-title`).textContent=`Contacto`,Dp(`#future-description`).textContent=e,em(rm,i)}else Dp(`#future-title`).textContent=r.title,Dp(`#future-description`).textContent=n?`Próximamente vas a poder consultarnos por el `+n+`.`:r.description,em(rm,i)}Op(`button[data-page]`).forEach(e=>jp(e,`click`,()=>dm(e.dataset.page,e))),jp(Dp(`.future-back`),`click`,()=>nm(rm));var fm=Op(`.vehicle-tile`);Op(`.filter`).forEach(e=>jp(e,`click`,()=>{if(e.getAttribute(`aria-pressed`)===`true`)return;Fp?.progress(1),Fp?.scrollTrigger?.kill(),Fp?.kill(),Fp=null,Ip=!0,Pp?.progress(1).kill(),Pp=null;let t=e.dataset.filter,n=gl.getState(fm.filter(e=>!e.hidden));Op(`.filter`).forEach(t=>{t.classList.toggle(`active`,t===e),t.setAttribute(`aria-pressed`,String(t===e))}),fm.forEach(e=>{e.hidden=t!==`all`&&e.dataset.category!==t});let r=fm.filter(e=>!e.hidden);J.set(r,{opacity:1,clearProps:`transform`}),Rp()||(Pp=gl.from(n,{targets:r,duration:.5,ease:`power2.inOut`,absolute:!1,onComplete:Hp})),Dp(`#filter-status`).textContent=`${r.length} ${r.length===1?`imagen`:`imágenes`} en ${e.textContent}.`,$.refresh()}));var pm=Dp(`.image-dialog`),mm=0;function hm(e){mm=(e+fm.length)%fm.length;let t=fm[mm],n=t.querySelector(`img`);Dp(`#image-title`).textContent=t.querySelector(`.tile-caption>span`).textContent,Dp(`#expanded-image`).src=`./media/${t.dataset.vehicle}-1600.webp`,Dp(`#expanded-image`).alt=n.alt}fm.forEach((e,t)=>jp(e,`click`,()=>{hm(t),em(pm,e)})),jp(Dp(`#image-next`),`click`,()=>hm(mm+1)),jp(pm,`keydown`,e=>{e.key===`ArrowRight`&&(e.preventDefault(),hm(mm+1)),e.key===`ArrowLeft`&&(e.preventDefault(),hm(mm-1))}),Dp(`#year`).textContent=String(new Date().getFullYear());var gm=zl?Gl(Ap.signal,Hp,um):null;gm?.refresh(),wp({signal:Ap.signal,closeOverlays(){Qp(!1,!1),Op(`dialog[open]`).forEach(nm)},contact:(e,t)=>dm(`contacto`,e,t.name),reduced:Rp,refreshHome(){gm?.refresh(),cm(),Hp()}});