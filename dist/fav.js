var Jf=Object.defineProperty;var Kf=(i,t,e)=>t in i?Jf(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e;var Ds=(i,t,e)=>Kf(i,typeof t!="symbol"?t+"":t,e);var _u=0,Kl=1,xu=2;var hr=1,yu=2,ws=3,bi=0,Fe=1,Bn=2,zi=0,Ts=1,jl=2,Ql=3,tc=4,vu=5;var Gi=100,Mu=101,Su=102,bu=103,wu=104,Tu=200,Au=201,Eu=202,Cu=203,ec=204,nc=205,Ru=206,Iu=207,Pu=208,Lu=209,Fu=210,Du=211,Nu=212,Uu=213,Ou=214,pa=0,ma=1,ga=2,hs=3,_a=4,xa=5,ya=6,va=7,ic=0,Bu=1,ku=2,kn=0,sc=1,rc=2,ac=3,oc=4,lc=5,cc=6,ur=7;var hc=300,si=301,wi=302,dr=303,fr=304,Ma=1e3,Pn=1001,Sa=1002,xe=1003,to=1004;var uc=1005;var He=1006,zu=1007;var Vi=1008;var Ye=1009,dc=1010,fc=1011,As=1012,eo=1013,Mn=1014,Xe=1015,Sn=1016,no=1017,io=1018,Hi=1020,pc=35902,mc=35899,gc=1021,_c=1022,bn=1023,Fn=1026,zn=1027,so=1028,ro=1029,Ti=1030,ao=1031;var oo=1033,pr=33776,mr=33777,gr=33778,_r=33779,lo=35840,co=35841,ho=35842,uo=35843,fo=36196,po=37492,mo=37496,go=37488,_o=37489,xr=37490,xo=37491,yo=37808,vo=37809,Mo=37810,So=37811,bo=37812,wo=37813,To=37814,Ao=37815,Eo=37816,Co=37817,Ro=37818,Io=37819,Po=37820,Lo=37821,Fo=36492,Do=36494,No=36495,Uo=36283,Oo=36284,yr=36285,Bo=36286;var Hs=2300,ba=2301,da=2302,Wl=2303,$l=2400,Xl=2401,ql=2402;var Gu=3200;var ko=0,Vu=1,ri="",Le="srgb",Ws="srgb-linear",$s="linear",se="srgb";var fa=7680;var Hu=519,Wu=512,$u=513,Xu=514,xc=515,qu=516,Yu=517,yc=518,vc=519,Zu=35044;var Mc="300 es",ln=2e3,us=2001;function jf(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var Qf={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Qf.Float16Array=Float16Array);function tp(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Xs(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Ju(){let i=Xs("canvas");return i.style.display="block",i}var zh={},ds=null;function Sc(...i){let t="THREE."+i.shift();ds?ds("log",t,...i):console.log(t,...i)}function Ku(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ot(...i){i=Ku(i);let t="THREE."+i.shift();if(ds)ds("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Ut(...i){i=Ku(i);let t="THREE."+i.shift();if(ds)ds("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function cn(...i){let t=i.join(" ");t in zh||(zh[t]=!0,Ot(...i))}function ju(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Qu={[pa]:pa,[ga]:ya,[_a]:_a,[hs]:xa,[ma]:ma,[ya]:ga,[va]:va,[xa]:hs},Dn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Oe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var _l=Math.PI/180,wa=180/Math.PI;function vr(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Oe[i&255]+Oe[i>>8&255]+Oe[i>>16&255]+Oe[i>>24&255]+"-"+Oe[t&255]+Oe[t>>8&255]+"-"+Oe[t>>16&15|64]+Oe[t>>24&255]+"-"+Oe[e&63|128]+Oe[e>>8&255]+"-"+Oe[e>>16&255]+Oe[e>>24&255]+Oe[n&255]+Oe[n>>8&255]+Oe[n>>16&255]+Oe[n>>24&255]).toLowerCase()}function qt(i,t,e){return Math.max(t,Math.min(e,i))}function ep(i,t){return(i%t+t)%t}function xl(i,t,e){return(1-e)*i+e*t}function zo(i){return Math.pow(2,Math.floor(Math.log2(i)))}function bc(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function np(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=bc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function ip(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=bc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var Rc=class Rc{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=qt(this.x,t.x,e.x),this.y=qt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=qt(this.x,t,e),this.y=qt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(qt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Rc.prototype.isVector2=!0;var St=Rc,Nn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let c=n[s+0],l=n[s+1],h=n[s+2],f=n[s+3],u=r[a+0],d=r[a+1],p=r[a+2],v=r[a+3];if(f!==v||c!==u||l!==d||h!==p){let g=c*u+l*d+h*p+f*v;g<0&&(u=-u,d=-d,p=-p,v=-v,g=-g);let _=1-o;if(g<.9995){let M=Math.acos(g),E=Math.sin(M);_=Math.sin(_*M)/E,o=Math.sin(o*M)/E,c=c*_+u*o,l=l*_+d*o,h=h*_+p*o,f=f*_+v*o}else{c=c*_+u*o,l=l*_+d*o,h=h*_+p*o,f=f*_+v*o;let M=1/Math.sqrt(c*c+l*l+h*h+f*f);c*=M,l*=M,h*=M,f*=M}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],h=n[s+3],f=r[a],u=r[a+1],d=r[a+2],p=r[a+3];return t[e]=o*p+h*f+c*d-l*u,t[e+1]=c*p+h*u+l*f-o*d,t[e+2]=l*p+h*d+o*u-c*f,t[e+3]=h*p-o*f-c*u-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(s/2),f=o(r/2),u=c(n/2),d=c(s/2),p=c(r/2);switch(a){case"XYZ":this._x=u*h*f+l*d*p,this._y=l*d*f-u*h*p,this._z=l*h*p+u*d*f,this._w=l*h*f-u*d*p;break;case"YXZ":this._x=u*h*f+l*d*p,this._y=l*d*f-u*h*p,this._z=l*h*p-u*d*f,this._w=l*h*f+u*d*p;break;case"ZXY":this._x=u*h*f-l*d*p,this._y=l*d*f+u*h*p,this._z=l*h*p+u*d*f,this._w=l*h*f-u*d*p;break;case"ZYX":this._x=u*h*f-l*d*p,this._y=l*d*f+u*h*p,this._z=l*h*p-u*d*f,this._w=l*h*f+u*d*p;break;case"YZX":this._x=u*h*f+l*d*p,this._y=l*d*f+u*h*p,this._z=l*h*p-u*d*f,this._w=l*h*f-u*d*p;break;case"XZY":this._x=u*h*f-l*d*p,this._y=l*d*f-u*h*p,this._z=l*h*p+u*d*f,this._w=l*h*f+u*d*p;break;default:Ot("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],c=e[9],l=e[2],h=e[6],f=e[10],u=n+o+f;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-c)*d,this._y=(r-l)*d,this._z=(a-s)*d}else if(n>o&&n>f){let d=2*Math.sqrt(1+n-o-f);this._w=(h-c)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+l)/d}else if(o>f){let d=2*Math.sqrt(1+o-n-f);this._w=(r-l)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(c+h)/d}else{let d=2*Math.sqrt(1+f-n-o);this._w=(a-s)/d,this._x=(r+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(qt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-s*o,this._w=a*h-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-e;if(o<.9995){let l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,e=Math.sin(e*l)/h,this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Ic=class Ic{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Gh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Gh.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*s-o*n),h=2*(o*e-r*s),f=2*(r*n-a*e);return this.x=e+c*l+a*f-o*h,this.y=n+c*h+o*l-r*f,this.z=s+c*f+r*h-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=qt(this.x,t.x,e.x),this.y=qt(this.y,t.y,e.y),this.z=qt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=qt(this.x,t,e),this.y=qt(this.y,t,e),this.z=qt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return yl.copy(this).projectOnVector(t),this.sub(yl)}reflect(t){return this.sub(yl.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(qt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Ic.prototype.isVector3=!0;var D=Ic,yl=new D,Gh=new Nn,Pc=class Pc{constructor(t,e,n,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l)}set(t,e,n,s,r,a,o,c,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],f=n[7],u=n[2],d=n[5],p=n[8],v=s[0],g=s[3],_=s[6],M=s[1],E=s[4],w=s[7],A=s[2],S=s[5],m=s[8];return r[0]=a*v+o*M+c*A,r[3]=a*g+o*E+c*S,r[6]=a*_+o*w+c*m,r[1]=l*v+h*M+f*A,r[4]=l*g+h*E+f*S,r[7]=l*_+h*w+f*m,r[2]=u*v+d*M+p*A,r[5]=u*g+d*E+p*S,r[8]=u*_+d*w+p*m,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8];return e*a*h-e*o*l-n*r*h+n*o*c+s*r*l-s*a*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],f=h*a-o*l,u=o*c-h*r,d=l*r-a*c,p=e*f+n*u+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/p;return t[0]=f*v,t[1]=(s*l-h*n)*v,t[2]=(o*n-s*a)*v,t[3]=u*v,t[4]=(h*e-s*c)*v,t[5]=(s*r-o*e)*v,t[6]=d*v,t[7]=(n*c-l*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+t,-s*l,s*c,-s*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return cn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(vl.makeScale(t,e)),this}rotate(t){return cn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(vl.makeRotation(-t)),this}translate(t,e){return cn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(vl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Pc.prototype.isMatrix3=!0;var Gt=Pc,vl=new Gt,Vh=new Gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Hh=new Gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function sp(){let i={enabled:!0,workingColorSpace:Ws,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===se&&(s.r=jn(s.r),s.g=jn(s.g),s.b=jn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===se&&(s.r=cs(s.r),s.g=cs(s.g),s.b=cs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ri?$s:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Ws]:{primaries:t,whitePoint:n,transfer:$s,toXYZ:Vh,fromXYZ:Hh,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Le},outputColorSpaceConfig:{drawingBufferColorSpace:Le}},[Le]:{primaries:t,whitePoint:n,transfer:se,toXYZ:Vh,fromXYZ:Hh,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Le}}}),i}var Qt=sp();function jn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function cs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Zi,Ta=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Zi===void 0&&(Zi=Xs("canvas")),Zi.width=t.width,Zi.height=t.height;let s=Zi.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Zi}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Xs("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=jn(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(jn(e[n]/255)*255):e[n]=jn(e[n]);return{data:e,width:t.width,height:t.height}}else return Ot("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},rp=0,fs=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:rp++}),this.uuid=vr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Ml(s[a].image)):r.push(Ml(s[a]))}else r=Ml(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Ml(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Ta.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ot("Texture: Unable to serialize Texture."),{})}var ap=0,Sl=new D,We=class i extends Dn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Pn,s=Pn,r=He,a=Vi,o=bn,c=Ye,l=i.DEFAULT_ANISOTROPY,h=ri){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ap++}),this.uuid=vr(),this.name="",this.source=new fs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new St(0,0),this.repeat=new St(1,1),this.center=new St(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Gt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Sl).x}get height(){return this.source.getSize(Sl).y}get depth(){return this.source.getSize(Sl).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Ot(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Ot(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==hc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ma:t.x=t.x-Math.floor(t.x);break;case Pn:t.x=t.x<0?0:1;break;case Sa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ma:t.y=t.y-Math.floor(t.y);break;case Pn:t.y=t.y<0?0:1;break;case Sa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};We.DEFAULT_IMAGE=null;We.DEFAULT_MAPPING=hc;We.DEFAULT_ANISOTROPY=1;var Lc=class Lc{constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=qt(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],h=c[4],f=c[8],u=c[1],d=c[5],p=c[9],v=c[2],g=c[6],_=c[10];if(Math.abs(h-u)<.01&&Math.abs(f-v)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+v)<.1&&Math.abs(p+g)<.1&&Math.abs(l+d+_-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let E=(l+1)/2,w=(d+1)/2,A=(_+1)/2,S=(h+u)/4,m=(f+v)/4,b=(p+g)/4;return E>w&&E>A?E<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(E),s=S/n,r=m/n):w>A?w<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),n=S/s,r=b/s):A<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),n=m/r,s=b/r),this.set(n,s,r,e),this}let M=Math.sqrt((g-p)*(g-p)+(f-v)*(f-v)+(u-h)*(u-h));return Math.abs(M)<.001&&(M=1),this.x=(g-p)/M,this.y=(f-v)/M,this.z=(u-h)/M,this.w=Math.acos((l+d+_-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=qt(this.x,t.x,e.x),this.y=qt(this.y,t.y,e.y),this.z=qt(this.z,t.z,e.z),this.w=qt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=qt(this.x,t,e),this.y=qt(this.y,t,e),this.z=qt(this.z,t,e),this.w=qt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Lc.prototype.isVector4=!0;var oe=Lc,Aa=class extends Dn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:He,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new oe(0,0,t,e),this.scissorTest=!1,this.viewport=new oe(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new We({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:He,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],c=o.images?o.images[0]:o.image;c.width=t,c.height=e,c.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=c.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new fs(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},tn=class extends Aa{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},qs=class extends We{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=xe,this.minFilter=xe,this.wrapR=Pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ea=class extends We{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=xe,this.minFilter=xe,this.wrapR=Pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Qa=class Qa{constructor(t,e,n,s,r,a,o,c,l,h,f,u,d,p,v,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l,h,f,u,d,p,v,g)}set(t,e,n,s,r,a,o,c,l,h,f,u,d,p,v,g){let _=this.elements;return _[0]=t,_[4]=e,_[8]=n,_[12]=s,_[1]=r,_[5]=a,_[9]=o,_[13]=c,_[2]=l,_[6]=h,_[10]=f,_[14]=u,_[3]=d,_[7]=p,_[11]=v,_[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Qa().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/Ji.setFromMatrixColumn(t,0).length(),r=1/Ji.setFromMatrixColumn(t,1).length(),a=1/Ji.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let u=a*h,d=a*f,p=o*h,v=o*f;e[0]=c*h,e[4]=-c*f,e[8]=l,e[1]=d+p*l,e[5]=u-v*l,e[9]=-o*c,e[2]=v-u*l,e[6]=p+d*l,e[10]=a*c}else if(t.order==="YXZ"){let u=c*h,d=c*f,p=l*h,v=l*f;e[0]=u+v*o,e[4]=p*o-d,e[8]=a*l,e[1]=a*f,e[5]=a*h,e[9]=-o,e[2]=d*o-p,e[6]=v+u*o,e[10]=a*c}else if(t.order==="ZXY"){let u=c*h,d=c*f,p=l*h,v=l*f;e[0]=u-v*o,e[4]=-a*f,e[8]=p+d*o,e[1]=d+p*o,e[5]=a*h,e[9]=v-u*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){let u=a*h,d=a*f,p=o*h,v=o*f;e[0]=c*h,e[4]=p*l-d,e[8]=u*l+v,e[1]=c*f,e[5]=v*l+u,e[9]=d*l-p,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){let u=a*c,d=a*l,p=o*c,v=o*l;e[0]=c*h,e[4]=v-u*f,e[8]=p*f+d,e[1]=f,e[5]=a*h,e[9]=-o*h,e[2]=-l*h,e[6]=d*f+p,e[10]=u-v*f}else if(t.order==="XZY"){let u=a*c,d=a*l,p=o*c,v=o*l;e[0]=c*h,e[4]=-f,e[8]=l*h,e[1]=u*f+v,e[5]=a*h,e[9]=d*f-p,e[2]=p*f-d,e[6]=o*h,e[10]=v*f+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(op,t,lp)}lookAt(t,e,n){let s=this.elements;return Ke.subVectors(t,e),Ke.lengthSq()===0&&(Ke.z=1),Ke.normalize(),fi.crossVectors(n,Ke),fi.lengthSq()===0&&(Math.abs(n.z)===1?Ke.x+=1e-4:Ke.z+=1e-4,Ke.normalize(),fi.crossVectors(n,Ke)),fi.normalize(),zr.crossVectors(Ke,fi),s[0]=fi.x,s[4]=zr.x,s[8]=Ke.x,s[1]=fi.y,s[5]=zr.y,s[9]=Ke.y,s[2]=fi.z,s[6]=zr.z,s[10]=Ke.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],f=n[5],u=n[9],d=n[13],p=n[2],v=n[6],g=n[10],_=n[14],M=n[3],E=n[7],w=n[11],A=n[15],S=s[0],m=s[4],b=s[8],I=s[12],C=s[1],N=s[5],U=s[9],L=s[13],O=s[2],V=s[6],$=s[10],G=s[14],Q=s[3],W=s[7],tt=s[11],ft=s[15];return r[0]=a*S+o*C+c*O+l*Q,r[4]=a*m+o*N+c*V+l*W,r[8]=a*b+o*U+c*$+l*tt,r[12]=a*I+o*L+c*G+l*ft,r[1]=h*S+f*C+u*O+d*Q,r[5]=h*m+f*N+u*V+d*W,r[9]=h*b+f*U+u*$+d*tt,r[13]=h*I+f*L+u*G+d*ft,r[2]=p*S+v*C+g*O+_*Q,r[6]=p*m+v*N+g*V+_*W,r[10]=p*b+v*U+g*$+_*tt,r[14]=p*I+v*L+g*G+_*ft,r[3]=M*S+E*C+w*O+A*Q,r[7]=M*m+E*N+w*V+A*W,r[11]=M*b+E*U+w*$+A*tt,r[15]=M*I+E*L+w*G+A*ft,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],c=t[9],l=t[13],h=t[2],f=t[6],u=t[10],d=t[14],p=t[3],v=t[7],g=t[11],_=t[15],M=c*d-l*u,E=o*d-l*f,w=o*u-c*f,A=a*d-l*h,S=a*u-c*h,m=a*f-o*h;return e*(v*M-g*E+_*w)-n*(p*M-g*A+_*S)+s*(p*E-v*A+_*m)-r*(p*w-v*S+g*m)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],a=t[5],o=t[9],c=t[2],l=t[6],h=t[10];return e*(a*h-o*l)-n*(r*h-o*c)+s*(r*l-a*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],f=t[9],u=t[10],d=t[11],p=t[12],v=t[13],g=t[14],_=t[15],M=e*o-n*a,E=e*c-s*a,w=e*l-r*a,A=n*c-s*o,S=n*l-r*o,m=s*l-r*c,b=h*v-f*p,I=h*g-u*p,C=h*_-d*p,N=f*g-u*v,U=f*_-d*v,L=u*_-d*g,O=M*L-E*U+w*N+A*C-S*I+m*b;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let V=1/O;return t[0]=(o*L-c*U+l*N)*V,t[1]=(s*U-n*L-r*N)*V,t[2]=(v*m-g*S+_*A)*V,t[3]=(u*S-f*m-d*A)*V,t[4]=(c*C-a*L-l*I)*V,t[5]=(e*L-s*C+r*I)*V,t[6]=(g*w-p*m-_*E)*V,t[7]=(h*m-u*w+d*E)*V,t[8]=(a*U-o*C+l*b)*V,t[9]=(n*C-e*U-r*b)*V,t[10]=(p*S-v*w+_*M)*V,t[11]=(f*w-h*S-d*M)*V,t[12]=(o*I-a*N-c*b)*V,t[13]=(e*N-n*I+s*b)*V,t[14]=(v*E-p*A-g*M)*V,t[15]=(h*A-f*E+u*M)*V,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,c=t.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+n,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,l=r+r,h=a+a,f=o+o,u=r*l,d=r*h,p=r*f,v=a*h,g=a*f,_=o*f,M=c*l,E=c*h,w=c*f,A=n.x,S=n.y,m=n.z;return s[0]=(1-(v+_))*A,s[1]=(d+w)*A,s[2]=(p-E)*A,s[3]=0,s[4]=(d-w)*S,s[5]=(1-(u+_))*S,s[6]=(g+M)*S,s[7]=0,s[8]=(p+E)*m,s[9]=(g-M)*m,s[10]=(1-(u+v))*m,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=Ji.set(s[0],s[1],s[2]).length(),o=Ji.set(s[4],s[5],s[6]).length(),c=Ji.set(s[8],s[9],s[10]).length();r<0&&(a=-a),gn.copy(this);let l=1/a,h=1/o,f=1/c;return gn.elements[0]*=l,gn.elements[1]*=l,gn.elements[2]*=l,gn.elements[4]*=h,gn.elements[5]*=h,gn.elements[6]*=h,gn.elements[8]*=f,gn.elements[9]*=f,gn.elements[10]*=f,e.setFromRotationMatrix(gn),n.x=a,n.y=o,n.z=c,this}makePerspective(t,e,n,s,r,a,o=ln,c=!1){let l=this.elements,h=2*r/(e-t),f=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s),p,v;if(c)p=r/(a-r),v=a*r/(a-r);else if(o===ln)p=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===us)p=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=f,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=v,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=ln,c=!1){let l=this.elements,h=2/(e-t),f=2/(n-s),u=-(e+t)/(e-t),d=-(n+s)/(n-s),p,v;if(c)p=1/(a-r),v=a/(a-r);else if(o===ln)p=-2/(a-r),v=-(a+r)/(a-r);else if(o===us)p=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=f,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=p,l[14]=v,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};Qa.prototype.isMatrix4=!0;var re=Qa,Ji=new D,gn=new re,op=new D(0,0,0),lp=new D(1,1,1),fi=new D,zr=new D,Ke=new D,Wh=new re,$h=new Nn,Qn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],f=s[2],u=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(qt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-qt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(qt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-qt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(qt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-qt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Ot("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Wh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Wh,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return $h.setFromEuler(this),this.setFromQuaternion($h,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Qn.DEFAULT_ORDER="XYZ";var Ys=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},cp=0,Xh=new D,Ki=new Nn,qn=new re,Gr=new D,Ns=new D,hp=new D,up=new Nn,qh=new D(1,0,0),Yh=new D(0,1,0),Zh=new D(0,0,1),Jh={type:"added"},dp={type:"removed"},ji={type:"childadded",child:null},bl={type:"childremoved",child:null},wl=!0,Tl=!0,$e=class i extends Dn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:cp++}),this.uuid=vr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new D,e=new Qn,n=new Nn,s=new D(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new re},normalMatrix:{value:new Gt}}),this.matrix=new re,this.matrixWorld=new re,this.matrixAutoUpdate=wl,this.matrixWorldAutoUpdate=Tl,this.matrixWorldNeedsUpdate=!1,this.layers=new Ys,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ki.setFromAxisAngle(t,e),this.quaternion.multiply(Ki),this}rotateOnWorldAxis(t,e){return Ki.setFromAxisAngle(t,e),this.quaternion.premultiply(Ki),this}rotateX(t){return this.rotateOnAxis(qh,t)}rotateY(t){return this.rotateOnAxis(Yh,t)}rotateZ(t){return this.rotateOnAxis(Zh,t)}translateOnAxis(t,e){return Xh.copy(t).applyQuaternion(this.quaternion),this.position.add(Xh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(qh,t)}translateY(t){return this.translateOnAxis(Yh,t)}translateZ(t){return this.translateOnAxis(Zh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(qn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Gr.copy(t):Gr.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ns.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?qn.lookAt(Ns,Gr,this.up):qn.lookAt(Gr,Ns,this.up),this.quaternion.setFromRotationMatrix(qn),s&&(qn.extractRotation(s.matrixWorld),Ki.setFromRotationMatrix(qn),this.quaternion.premultiply(Ki.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Ut("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Jh),ji.child=t,this.dispatchEvent(ji),ji.child=null):Ut("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(dp),bl.child=t,this.dispatchEvent(bl),bl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),qn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),qn.multiply(t.parent.matrixWorld)),t.applyMatrix4(qn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Jh),ji.child=t,this.dispatchEvent(ji),ji.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ns,t,hp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ns,up,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let f=c[l];r(t.shapes,f)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(t.materials,this.material[c]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(t.animations,c))}}if(e){let o=a(t.geometries),c=a(t.materials),l=a(t.textures),h=a(t.images),f=a(t.shapes),u=a(t.skeletons),d=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return cn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),wl}static set DEFAULT_MATRIX_AUTO_UPDATE(t){cn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),wl=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return cn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Tl}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){cn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Tl=t}};$e.DEFAULT_UP=new D(0,1,0);var Ln=class extends $e{constructor(){super(),this.isGroup=!0,this.type="Group"}},fp={type:"move"},ps=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ln,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ln,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ln,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(let v of t.hand.values()){let g=e.getJointPose(v,n),_=this._getHandJoint(l,v);g!==null&&(_.matrix.fromArray(g.transform.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale),_.matrixWorldNeedsUpdate=!0,_.jointRadius=g.radius),_.visible=g!==null}let h=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],u=h.position.distanceTo(f.position),d=.02,p=.005;l.inputState.pinching&&u>d+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=d-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(fp)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Ln;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},td={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},_n={h:0,s:0,l:0},Fi={h:0,s:0,l:0};function Al(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var zt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Le){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Qt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=Qt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Qt.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=Qt.workingColorSpace){if(t=ep(t,1),e=qt(e,0,1),n=qt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Al(a,r,t+1/3),this.g=Al(a,r,t),this.b=Al(a,r,t-1/3)}return Qt.colorSpaceToWorking(this,s),this}setStyle(t,e=Le){function n(r){r!==void 0&&parseFloat(r)<1&&Ot("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ot("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Ot("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Le){let n=td[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Ot("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=jn(t.r),this.g=jn(t.g),this.b=jn(t.b),this}copyLinearToSRGB(t){return this.r=cs(t.r),this.g=cs(t.g),this.b=cs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Le){return Qt.workingToColorSpace(Be.copy(this),t),Math.round(qt(Be.r*255,0,255))*65536+Math.round(qt(Be.g*255,0,255))*256+Math.round(qt(Be.b*255,0,255))}getHexString(t=Le){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Qt.workingColorSpace){Qt.workingToColorSpace(Be.copy(this),e);let n=Be.r,s=Be.g,r=Be.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let f=a-o;switch(l=h<=.5?f/(a+o):f/(2-a-o),a){case n:c=(s-r)/f+(s<r?6:0);break;case s:c=(r-n)/f+2;break;case r:c=(n-s)/f+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=Qt.workingColorSpace){return Qt.workingToColorSpace(Be.copy(this),e),t.r=Be.r,t.g=Be.g,t.b=Be.b,t}getStyle(t=Le){Qt.workingToColorSpace(Be.copy(this),t);let e=Be.r,n=Be.g,s=Be.b;return t!==Le?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(_n),this.setHSL(_n.h+t,_n.s+e,_n.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(_n),t.getHSL(Fi),_n.s===0&&(_n.h=Fi.h),Fi.s===0&&(Fi.h=_n.h);let n=xl(_n.h,Fi.h,e),s=xl(_n.s,Fi.s,e),r=xl(_n.l,Fi.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Be=new zt;zt.NAMES=td;var ms=class extends $e{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Qn,this.environmentIntensity=1,this.environmentRotation=new Qn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},xn=new D,Yn=new D,El=new D,Zn=new D,Qi=new D,ts=new D,Kh=new D,Cl=new D,Rl=new D,Il=new D,Pl=new oe,Ll=new oe,Fl=new oe,Zs=class i{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),xn.subVectors(t,e),s.cross(xn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){xn.subVectors(s,e),Yn.subVectors(n,e),El.subVectors(t,e);let a=xn.dot(xn),o=xn.dot(Yn),c=xn.dot(El),l=Yn.dot(Yn),h=Yn.dot(El),f=a*l-o*o;if(f===0)return r.set(0,0,0),null;let u=1/f,d=(l*c-o*h)*u,p=(a*h-o*c)*u;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Zn)===null?!1:Zn.x>=0&&Zn.y>=0&&Zn.x+Zn.y<=1}static getInterpolation(t,e,n,s,r,a,o,c){return this.getBarycoord(t,e,n,s,Zn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Zn.x),c.addScaledVector(a,Zn.y),c.addScaledVector(o,Zn.z),c)}static getInterpolatedAttribute(t,e,n,s,r,a){return Pl.setScalar(0),Ll.setScalar(0),Fl.setScalar(0),Pl.fromBufferAttribute(t,e),Ll.fromBufferAttribute(t,n),Fl.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(Pl,r.x),a.addScaledVector(Ll,r.y),a.addScaledVector(Fl,r.z),a}static isFrontFacing(t,e,n,s){return xn.subVectors(n,e),Yn.subVectors(t,e),xn.cross(Yn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return xn.subVectors(this.c,this.b),Yn.subVectors(this.a,this.b),xn.cross(Yn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;Qi.subVectors(s,n),ts.subVectors(r,n),Cl.subVectors(t,n);let c=Qi.dot(Cl),l=ts.dot(Cl);if(c<=0&&l<=0)return e.copy(n);Rl.subVectors(t,s);let h=Qi.dot(Rl),f=ts.dot(Rl);if(h>=0&&f<=h)return e.copy(s);let u=c*f-h*l;if(u<=0&&c>=0&&h<=0&&c-h>0)return a=c/(c-h),e.copy(n).addScaledVector(Qi,a);Il.subVectors(t,r);let d=Qi.dot(Il),p=ts.dot(Il);if(p>=0&&d<=p)return e.copy(r);let v=d*l-c*p;if(v<=0&&l>=0&&p<=0)return o=l/(l-p),e.copy(n).addScaledVector(ts,o);let g=h*p-d*f;if(g<=0&&f-h>=0&&d-p>=0)return Kh.subVectors(r,s),o=(f-h)/(f-h+(d-p)),e.copy(s).addScaledVector(Kh,o);let _=1/(g+v+u);return a=v*_,o=u*_,e.copy(n).addScaledVector(Qi,a).addScaledVector(ts,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Un=class{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(yn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(yn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=yn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,yn):yn.fromBufferAttribute(r,a),yn.applyMatrix4(t.matrixWorld),this.expandByPoint(yn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Vr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Vr.copy(n.boundingBox)),Vr.applyMatrix4(t.matrixWorld),this.union(Vr)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,yn),yn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Us),Hr.subVectors(this.max,Us),es.subVectors(t.a,Us),ns.subVectors(t.b,Us),is.subVectors(t.c,Us),!Dl(pp,es,ns,is,Hr)))return!1;pi.subVectors(ns,es),mi.subVectors(is,ns),Di.subVectors(es,is);let e=[0,-pi.z,pi.y,0,-mi.z,mi.y,0,-Di.z,Di.y,pi.z,0,-pi.x,mi.z,0,-mi.x,Di.z,0,-Di.x,-pi.y,pi.x,0,-mi.y,mi.x,0,-Di.y,Di.x,0];return Dl(e,es,ns,is,Hr)?(Wr.crossVectors(pi,mi),e=[Wr.x,Wr.y,Wr.z],Dl(e,es,ns,is,Hr)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,yn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(yn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Jn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Jn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Jn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Jn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Jn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Jn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Jn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Jn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Jn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Jn=[new D,new D,new D,new D,new D,new D,new D,new D],yn=new D,Vr=new Un,es=new D,ns=new D,is=new D,pi=new D,mi=new D,Di=new D,Us=new D,Hr=new D,Wr=new D,Ni=new D,pp=[1,0,0,0,1,0,0,0,1];function Dl(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Ni.fromArray(i,r);let o=s.x*Math.abs(Ni.x)+s.y*Math.abs(Ni.y)+s.z*Math.abs(Ni.z),c=t.dot(Ni),l=e.dot(Ni),h=n.dot(Ni);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var we=new D,$r=new St,mp=0,Qe=class extends Dn{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:mp++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Zu,this.updateRanges=[],this.gpuType=Xe,this.version=0,this._normalizationScale=t!==void 0?bc(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)$r.fromBufferAttribute(this,e),$r.applyMatrix3(t),this.setXY(e,$r.x,$r.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix3(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyMatrix4(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.applyNormalMatrix(t),this.setXYZ(e,we.x,we.y,we.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)we.fromBufferAttribute(this,e),we.transformDirection(t),this.setXYZ(e,we.x,we.y,we.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):np(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):ip(t,this.array)}};var gs=class extends Qe{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var _s=class extends Qe{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ue=class extends Qe{constructor(t,e,n){super(new Float32Array(t),e,n)}},gp=new Un,Os=new D,Nl=new D,_i=class{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):gp.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Os.subVectors(t,this.center);let e=Os.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Os,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Nl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Os.copy(t.center).add(Nl)),this.expandByPoint(Os.copy(t.center).sub(Nl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},_p=0,on=new re,Ul=new $e,ss=new D,je=new Un,Bs=new Un,Rn=new D,Xr=new D,qr=new D,qe=class i extends Dn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:_p++}),this.uuid=vr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(jf(t)?_s:gs)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Gt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return on.makeRotationFromQuaternion(t),this.applyMatrix4(on),this}rotateX(t){return on.makeRotationX(t),this.applyMatrix4(on),this}rotateY(t){return on.makeRotationY(t),this.applyMatrix4(on),this}rotateZ(t){return on.makeRotationZ(t),this.applyMatrix4(on),this}translate(t,e,n){return on.makeTranslation(t,e,n),this.applyMatrix4(on),this}scale(t,e,n){return on.makeScale(t,e,n),this.applyMatrix4(on),this}lookAt(t){return Ul.lookAt(t),Ul.updateMatrix(),this.applyMatrix4(Ul.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ss).negate(),this.translate(ss.x,ss.y,ss.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ue(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Ot("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Un);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ut("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];je.setFromBufferAttribute(r),this.morphTargetsRelative?(Xr.addVectors(this.boundingBox.min,je.min),qr.addVectors(this.boundingBox.max,je.max),this.boundingBox.expandByPoint(Xr),this.boundingBox.expandByPoint(qr)):(this.boundingBox.expandByPoint(je.min),this.boundingBox.expandByPoint(je.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ut('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new _i);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ut("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){let n=this.boundingSphere.center;if(je.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Bs.setFromBufferAttribute(o),this.morphTargetsRelative?(Xr.addVectors(je.min,Bs.min),qr.addVectors(je.max,Bs.max),je.expandByPoint(Xr),je.expandByPoint(qr)):(je.expandByPoint(Bs.min),je.expandByPoint(Bs.max))}je.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Rn.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Rn));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Rn.fromBufferAttribute(o,l),c&&(ss.fromBufferAttribute(t,l),Rn.add(ss)),s=Math.max(s,n.distanceToSquared(Rn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ut('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Ut("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Qe(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],l=new Uint8Array(n.count);for(let I=0;I<n.count;I++)o[I]=new D,c[I]=new D;let h=new D,f=new D,u=new D,d=new St,p=new St,v=new St,g=new D,_=new D;function M(I,C,N){l[I]=l[C]=l[N]=1,h.fromBufferAttribute(n,I),f.fromBufferAttribute(n,C),u.fromBufferAttribute(n,N),d.fromBufferAttribute(r,I),p.fromBufferAttribute(r,C),v.fromBufferAttribute(r,N),f.sub(h),u.sub(h),p.sub(d),v.sub(d);let U=1/(p.x*v.y-v.x*p.y);isFinite(U)&&(g.copy(f).multiplyScalar(v.y).addScaledVector(u,-p.y).multiplyScalar(U),_.copy(u).multiplyScalar(p.x).addScaledVector(f,-v.x).multiplyScalar(U),o[I].add(g),o[C].add(g),o[N].add(g),c[I].add(_),c[C].add(_),c[N].add(_))}let E=this.groups;E.length===0&&(E=[{start:0,count:t.count}]);for(let I=0,C=E.length;I<C;++I){let N=E[I],U=N.start,L=N.count;for(let O=U,V=Math.min(t.count,U+L);O<V;O+=3)M(t.getX(O+0),t.getX(O+1),t.getX(O+2))}let w=new D,A=new D,S=new D,m=new D;function b(I){S.fromBufferAttribute(s,I),m.copy(S);let C=o[I];w.copy(C),w.sub(S.multiplyScalar(S.dot(C))).normalize(),w.lengthSq()===0&&(Math.abs(m.x)<.9?w.set(1,0,0):w.set(0,1,0),w.crossVectors(m,w).normalize()),A.crossVectors(m,C);let U=A.dot(c[I])<0?-1:1;a.setXYZW(I,w.x,w.y,w.z,U)}for(let I=0,C=n.count;I<C;++I)l[I]&&b(I);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Qe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let s=new D,r=new D,a=new D,o=new D,c=new D,l=new D,h=new D,f=new D;if(t)for(let u=0,d=t.count;u<d;u+=3){let p=t.getX(u+0),v=t.getX(u+1),g=t.getX(u+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,g),h.subVectors(a,r),f.subVectors(s,r),h.cross(f),o.fromBufferAttribute(n,p),c.fromBufferAttribute(n,v),l.fromBufferAttribute(n,g),o.add(h),c.add(h),l.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(v,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let u=0,d=e.count;u<d;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),f.subVectors(s,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Rn.fromBufferAttribute(t,e),Rn.normalize(),t.setXYZ(e,Rn.x,Rn.y,Rn.z)}toNonIndexed(){function t(o,c){let l=o.array,h=o.itemSize,f=o.normalized,u=new l.constructor(c.length*h),d=0,p=0;for(let v=0,g=c.length;v<g;v++){o.isInterleavedBufferAttribute?d=c[v]*o.data.stride+o.offset:d=c[v]*h;for(let _=0;_<h;_++)u[p++]=l[d++]}return new Qe(u,h,f)}if(this.index===null)return Ot("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=t(c,n);e.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,f=l.length;h<f;h++){let u=l[h],d=t(u,n);c.push(d)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let f=0,u=l.length;f<u;f++){let d=l[f];h.push(d.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],f=r[l];for(let u=0,d=f.length;u<d;u++)h.push(f[u].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let l=0,h=a.length;l<h;l++){let f=a[l];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Ol=new D,xp=new D,yp=new Gt,vn=class{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Ol.subVectors(n,e).cross(xp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(Ol),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||yp.getNormalMatrix(t),s=this.coplanarPoint(Ol).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},vp=0,xi=class extends Dn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:vp++}),this.uuid=vr(),this.name="",this.type="Material",this.blending=Ts,this.side=bi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ec,this.blendDst=nc,this.blendEquation=Gi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new zt(0,0,0),this.blendAlpha=0,this.depthFunc=hs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Hu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=fa,this.stencilZFail=fa,this.stencilZPass=fa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Ot(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Ot(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new zt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new vn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new St().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new St().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Kn=new D,Bl=new D,Yr=new D,Zr=new D,Ca=class{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Kn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Kn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Kn.copy(this.origin).addScaledVector(this.direction,e),Kn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Bl.copy(t).add(e).multiplyScalar(.5),Yr.copy(e).sub(t).normalize(),Zr.copy(this.origin).sub(Bl);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Yr),o=Zr.dot(this.direction),c=-Zr.dot(Yr),l=Zr.lengthSq(),h=Math.abs(1-a*a),f,u,d,p;if(h>0)if(f=a*c-o,u=a*o-c,p=r*h,f>=0)if(u>=-p)if(u<=p){let v=1/h;f*=v,u*=v,d=f*(f+a*u+2*o)+u*(a*f+u+2*c)+l}else u=r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*c)+l;else u=-r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*c)+l;else u<=-p?(f=Math.max(0,-(-a*r+o)),u=f>0?-r:Math.min(Math.max(-r,-c),r),d=-f*f+u*(u+2*c)+l):u<=p?(f=0,u=Math.min(Math.max(-r,-c),r),d=u*(u+2*c)+l):(f=Math.max(0,-(a*r+o)),u=f>0?r:Math.min(Math.max(-r,-c),r),d=-f*f+u*(u+2*c)+l);else u=a>0?-r:r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Bl).addScaledVector(Yr,u),d}intersectSphere(t,e){if(t.radius<0)return null;Kn.subVectors(t.center,this.origin);let n=Kn.dot(this.direction),s=Kn.dot(Kn)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return l>=0?(n=(t.min.x-u.x)*l,s=(t.max.x-u.x)*l):(n=(t.max.x-u.x)*l,s=(t.min.x-u.x)*l),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),f>=0?(o=(t.min.z-u.z)*f,c=(t.max.z-u.z)*f):(o=(t.max.z-u.z)*f,c=(t.min.z-u.z)*f),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Kn)!==null}intersectTriangle(t,e,n,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,h=o.z,f=t.x-a.x,u=t.y-a.y,d=t.z-a.z,p=e.x-a.x,v=e.y-a.y,g=e.z-a.z,_=n.x-a.x,M=n.y-a.y,E=n.z-a.z,w=Math.abs(c),A=Math.abs(l),S=Math.abs(h),m,b,I,C,N,U,L,O,V,$,G,Q;if(w>=A&&w>=S?(I=c,U=f,V=p,Q=_,c>=0?(m=l,b=h,C=u,N=d,L=v,O=g,$=M,G=E):(m=h,b=l,C=d,N=u,L=g,O=v,$=E,G=M)):A>=S?(I=l,U=u,V=v,Q=M,l>=0?(m=h,b=c,C=d,N=f,L=g,O=p,$=E,G=_):(m=c,b=h,C=f,N=d,L=p,O=g,$=_,G=E)):(I=h,U=d,V=g,Q=E,h>=0?(m=c,b=l,C=f,N=u,L=p,O=v,$=_,G=M):(m=l,b=c,C=u,N=f,L=v,O=p,$=M,G=_)),I===0)return null;let W=m/I,tt=b/I,ft=1/I,mt=C-W*U,Wt=N-tt*U,q=L-W*V,st=O-tt*V,gt=$-W*Q,It=G-tt*Q,_t=gt*st-It*q,Ct=mt*It-Wt*gt,de=q*Wt-st*mt;if(s){if(_t<0||Ct<0||de<0)return null}else if((_t<0||Ct<0||de<0)&&(_t>0||Ct>0||de>0))return null;let Lt=_t+Ct+de;if(Lt===0)return null;let ne=ft*(_t*U+Ct*V+de*Q);return(Lt>0?ne<0:ne>0)?null:this.at(ne/Lt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ti=class extends xi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new zt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.combine=ic,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},jh=new re,Ui=new Ca,Jr=new _i,Qh=new D,Kr=new D,jr=new D,Qr=new D,tu=new D,eu=new D,nu=new D,ta=new St,ea=new St,na=new St,kl=new oe,ia=new oe,iu=new D,sa=new D,Me=class extends $e{constructor(t=new qe,e=new ti){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],a=s.morphAttributes[t],o=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let c=this.morphTargetInfluences;if(a&&c){ia.setScalar(0);for(let l=0,h=a.length;l<h;l++){let f=c[l];f!==0&&(kl.fromBufferAttribute(a[l],e),o?ia.addScaledVector(kl,f):ia.addScaledVector(kl.sub(n),f))}n.add(ia)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Jr.copy(n.boundingSphere),Jr.applyMatrix4(r),Ui.copy(t.ray).recast(t.near),!(Jr.containsPoint(Ui.origin)===!1&&(Ui.intersectSphere(Jr,Qh)===null||Ui.origin.distanceToSquared(Qh)>(t.far-t.near)**2))&&(jh.copy(r).invert(),Ui.copy(t.ray).applyMatrix4(jh),!(n.boundingBox!==null&&Ui.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ui)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,v=u.length;p<v;p++){let g=u[p],_=a[g.materialIndex],M=Math.max(g.start,d.start),E=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let w=M,A=E;w<A;w+=3){let S=o.getX(w),m=o.getX(w+1),b=o.getX(w+2);s=ra(this,_,t,n,l,h,f,S,m,b),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),v=Math.min(o.count,d.start+d.count);for(let g=p,_=v;g<_;g+=3){let M=o.getX(g),E=o.getX(g+1),w=o.getX(g+2);s=ra(this,a,t,n,l,h,f,M,E,w),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let p=0,v=u.length;p<v;p++){let g=u[p],_=a[g.materialIndex],M=Math.max(g.start,d.start),E=Math.min(c.count,Math.min(g.start+g.count,d.start+d.count));for(let w=M,A=E;w<A;w+=3){let S=w,m=w+1,b=w+2;s=ra(this,_,t,n,l,h,f,S,m,b),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),v=Math.min(c.count,d.start+d.count);for(let g=p,_=v;g<_;g+=3){let M=g,E=g+1,w=g+2;s=ra(this,a,t,n,l,h,f,M,E,w),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function Mp(i,t,e,n,s,r,a,o){let c;if(t.side===Fe?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,t.side===bi,o),c===null)return null;sa.copy(o),sa.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(sa);return l<e.near||l>e.far?null:{distance:l,point:sa.clone(),object:i}}function ra(i,t,e,n,s,r,a,o,c,l){i.getVertexAttribute("position",o,Kr),i.getVertexAttribute("position",c,jr),i.getVertexAttribute("position",l,Qr);let h=Mp(i,t,e,n,Kr,jr,Qr,iu);if(h){let f=new D;Zs.getBarycoord(iu,Kr,jr,Qr,f),s&&(i.getVertexAttribute("uv",o,ta),i.getVertexAttribute("uv",c,ea),i.getVertexAttribute("uv",l,na),h.uv=new St().addScaledVector(ta,f.x).addScaledVector(ea,f.y).addScaledVector(na,f.z)),r&&(i.getVertexAttribute("uv1",o,ta),i.getVertexAttribute("uv1",c,ea),i.getVertexAttribute("uv1",l,na),h.uv1=new St().addScaledVector(ta,f.x).addScaledVector(ea,f.y).addScaledVector(na,f.z)),a&&(i.getVertexAttribute("normal",o,tu),i.getVertexAttribute("normal",c,eu),i.getVertexAttribute("normal",l,nu),h.normal=new D().addScaledVector(tu,f.x).addScaledVector(eu,f.y).addScaledVector(nu,f.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:c,c:l,normal:new D,materialIndex:0};Zs.getNormal(Kr,jr,Qr,u.normal),h.face=u,h.barycoord=f}return h}var Js=class extends We{constructor(t=null,e=1,n=1,s,r,a,o,c,l=xe,h=xe,f,u){super(null,a,o,c,l,h,s,r,f,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var xs=class extends Qe{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},rs=new re,su=new re,aa=[],ru=new Un,Sp=new re,ks=new Me,zs=new _i,ys=class extends Me{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new xs(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Sp)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Un),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,rs),ru.copy(t.boundingBox).applyMatrix4(rs),this.boundingBox.union(ru)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new _i),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,rs),zs.copy(t.boundingSphere).applyMatrix4(rs),this.boundingSphere.union(zs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(ks.geometry=this.geometry,ks.material=this.material,ks.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),zs.copy(this.boundingSphere),zs.applyMatrix4(n),t.ray.intersectsSphere(zs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,rs),su.multiplyMatrices(n,rs),ks.matrixWorld=su,ks.raycast(t,aa);for(let a=0,o=aa.length;a<o;a++){let c=aa[a];c.instanceId=r,c.object=this,e.push(c)}aa.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new xs(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Js(new Float32Array(s*this.count),s,this.count,so,Xe));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<n.length;l++)a+=n[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*t;return r[c]=o,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Oi=new _i,bp=new St(.5,.5),oa=new D,yi=class{constructor(t=new vn,e=new vn,n=new vn,s=new vn,r=new vn,a=new vn){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=ln,n=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],c=r[2],l=r[3],h=r[4],f=r[5],u=r[6],d=r[7],p=r[8],v=r[9],g=r[10],_=r[11],M=r[12],E=r[13],w=r[14],A=r[15];if(s[0].setComponents(l-a,d-h,_-p,A-M).normalize(),s[1].setComponents(l+a,d+h,_+p,A+M).normalize(),s[2].setComponents(l+o,d+f,_+v,A+E).normalize(),s[3].setComponents(l-o,d-f,_-v,A-E).normalize(),n)s[4].setComponents(c,u,g,w).normalize(),s[5].setComponents(l-c,d-u,_-g,A-w).normalize();else if(s[4].setComponents(l-c,d-u,_-g,A-w).normalize(),e===ln)s[5].setComponents(l+c,d+u,_+g,A+w).normalize();else if(e===us)s[5].setComponents(c,u,g,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Oi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Oi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Oi)}intersectsSprite(t){Oi.center.set(0,0,0);let e=bp.distanceTo(t.center);return Oi.radius=.7071067811865476+e,Oi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Oi)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(oa.x=s.normal.x>0?t.max.x:t.min.x,oa.y=s.normal.y>0?t.max.y:t.min.y,oa.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(oa)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},au=new re,Ra=class i{constructor(){this.coordinateSystem=ln,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];au.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new yi),n[s].setFromProjectionMatrix(au,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new yi),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var Ks=class extends We{constructor(t=[],e=si,n,s,r,a,o,c,l,h){super(t,e,n,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Bi=class extends We{constructor(t,e,n,s,r,a,o,c,l){super(t,e,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ei=class extends We{constructor(t,e,n=Mn,s,r,a,o=xe,c=xe,l,h=Fn,f=1){if(h!==Fn&&h!==zn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:f};super(u,s,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new fs(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},js=class extends ei{constructor(t,e=Mn,n=si,s,r,a=xe,o=xe,c,l=Fn){let h={width:t,height:t,depth:1},f=[h,h,h,h,h,h];super(t,t,e,n,s,r,a,o,c,l),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Qs=class extends We{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},ni=class i extends qe{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],f=[],u=0,d=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,s,a,2),p("x","z","y",1,-1,t,n,-e,s,a,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new ue(l,3)),this.setAttribute("normal",new ue(h,3)),this.setAttribute("uv",new ue(f,2));function p(v,g,_,M,E,w,A,S,m,b,I){let C=w/m,N=A/b,U=w/2,L=A/2,O=S/2,V=m+1,$=b+1,G=0,Q=0,W=new D;for(let tt=0;tt<$;tt++){let ft=tt*N-L;for(let mt=0;mt<V;mt++){let Wt=mt*C-U;W[v]=Wt*M,W[g]=ft*E,W[_]=O,l.push(W.x,W.y,W.z),W[v]=0,W[g]=0,W[_]=S>0?1:-1,h.push(W.x,W.y,W.z),f.push(mt/m),f.push(1-tt/b),G+=1}}for(let tt=0;tt<b;tt++)for(let ft=0;ft<m;ft++){let mt=u+ft+V*tt,Wt=u+ft+V*(tt+1),q=u+(ft+1)+V*(tt+1),st=u+(ft+1)+V*tt;c.push(mt,Wt,st),c.push(Wt,q,st),Q+=6}o.addGroup(d,Q,I),d+=Q,u+=G}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var tr=class i extends qe{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],f=[],u=[],d=[],p=0,v=[],g=n/2,_=0;M(),a===!1&&(t>0&&E(!0),e>0&&E(!1)),this.setIndex(h),this.setAttribute("position",new ue(f,3)),this.setAttribute("normal",new ue(u,3)),this.setAttribute("uv",new ue(d,2));function M(){let w=new D,A=new D,S=0,m=(e-t)/n;for(let b=0;b<=r;b++){let I=[],C=b/r,N=C*(e-t)+t;for(let U=0;U<=s;U++){let L=U/s,O=L*c+o,V=Math.sin(O),$=Math.cos(O);A.x=N*V,A.y=-C*n+g,A.z=N*$,f.push(A.x,A.y,A.z),w.set(V,m,$).normalize(),u.push(w.x,w.y,w.z),d.push(L,1-C),I.push(p++)}v.push(I)}for(let b=0;b<s;b++)for(let I=0;I<r;I++){let C=v[I][b],N=v[I+1][b],U=v[I+1][b+1],L=v[I][b+1];(t>0||I!==0)&&(h.push(C,N,L),S+=3),(e>0||I!==r-1)&&(h.push(N,U,L),S+=3)}l.addGroup(_,S,0),_+=S}function E(w){let A=p,S=new St,m=new D,b=0,I=w===!0?t:e,C=w===!0?1:-1;for(let U=1;U<=s;U++)f.push(0,g*C,0),u.push(0,C,0),d.push(.5,.5),p++;let N=p;for(let U=0;U<=s;U++){let O=U/s*c+o,V=Math.cos(O),$=Math.sin(O);m.x=I*$,m.y=g*C,m.z=I*V,f.push(m.x,m.y,m.z),u.push(0,C,0),S.x=V*.5+.5,S.y=$*.5*C+.5,d.push(S.x,S.y),p++}for(let U=0;U<s;U++){let L=A+U,O=N+U;w===!0?h.push(O,O+1,L):h.push(O+1,O,L),b+=3}l.addGroup(_,b,w===!0?1:2),_+=b}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var hn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ot("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=n[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);let h=n[s],u=n[s+1]-h,d=(a-h)/u;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=e||(a.isVector2?new St:new D);return c.copy(o).sub(a).normalize(),c}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new D,s=[],r=[],a=[],o=new D,c=new re;for(let d=0;d<=t;d++){let p=d/t;s[d]=this.getTangentAt(p,new D)}r[0]=new D,a[0]=new D;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),f=Math.abs(s[0].y),u=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),f<=l&&(l=f,n.set(0,1,0)),u<=l&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(s[d-1],s[d]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(qt(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(c.makeRotationAxis(o,p))}a[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(qt(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(c.makeRotationAxis(s[p],d*p)),a[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},er=class extends hn{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(t,e=new St){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),u=c-this.aX,d=l-this.aY;c=u*h-d*f+this.aX,l=u*f+d*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Ia=class extends er{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function wc(){let i=0,t=0,e=0,n=0;function s(r,a,o,c){i=r,t=o,e=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){s(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,h,f){let u=(a-r)/l-(o-r)/(l+h)+(o-a)/h,d=(o-a)/h-(c-a)/(h+f)+(c-o)/f;u*=h,d*=h,s(a,o,u,d)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var ou=new D,lu=new D,zl=new wc,Gl=new wc,Vl=new wc,vs=class extends hn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new D){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,h;this.closed||o>0?l=s[(o-1)%r]:(lu.subVectors(s[0],s[1]).add(s[0]),l=lu);let f=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(ou.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=ou),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(l.distanceToSquared(f),d),v=Math.pow(f.distanceToSquared(u),d),g=Math.pow(u.distanceToSquared(h),d);v<1e-4&&(v=1),p<1e-4&&(p=v),g<1e-4&&(g=v),zl.initNonuniformCatmullRom(l.x,f.x,u.x,h.x,p,v,g),Gl.initNonuniformCatmullRom(l.y,f.y,u.y,h.y,p,v,g),Vl.initNonuniformCatmullRom(l.z,f.z,u.z,h.z,p,v,g)}else this.curveType==="catmullrom"&&(zl.initCatmullRom(l.x,f.x,u.x,h.x,this.tension),Gl.initCatmullRom(l.y,f.y,u.y,h.y,this.tension),Vl.initCatmullRom(l.z,f.z,u.z,h.z,this.tension));return n.set(zl.calc(c),Gl.calc(c),Vl.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new D().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function cu(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,c=i*o;return(2*e-2*n+r+a)*c+(-3*e+3*n-2*r-a)*o+r*i+e}function wp(i,t){let e=1-i;return e*e*t}function Tp(i,t){return 2*(1-i)*i*t}function Ap(i,t){return i*i*t}function Gs(i,t,e,n){return wp(i,t)+Tp(i,e)+Ap(i,n)}function Ep(i,t){let e=1-i;return e*e*e*t}function Cp(i,t){let e=1-i;return 3*e*e*i*t}function Rp(i,t){return 3*(1-i)*i*i*t}function Ip(i,t){return i*i*i*t}function Vs(i,t,e,n,s){return Ep(i,t)+Cp(i,e)+Rp(i,n)+Ip(i,s)}var Pa=class extends hn{constructor(t=new St,e=new St,n=new St,s=new St){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new St){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Vs(t,s.x,r.x,a.x,o.x),Vs(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},La=class extends hn{constructor(t=new D,e=new D,n=new D,s=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new D){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Vs(t,s.x,r.x,a.x,o.x),Vs(t,s.y,r.y,a.y,o.y),Vs(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Fa=class extends hn{constructor(t=new St,e=new St){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new St){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new St){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Da=class extends hn{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Na=class extends hn{constructor(t=new St,e=new St,n=new St){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new St){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Gs(t,s.x,r.x,a.x),Gs(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},nr=class extends hn{constructor(t=new D,e=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new D){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Gs(t,s.x,r.x,a.x),Gs(t,s.y,r.y,a.y),Gs(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ua=class extends hn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new St){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,c=s[a===0?a:a-1],l=s[a],h=s[a>s.length-2?s.length-1:a+1],f=s[a>s.length-3?s.length-1:a+2];return n.set(cu(o,c.x,l.x,h.x,f.x),cu(o,c.y,l.y,h.y,f.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new St().fromArray(s))}return this}},Pp=Object.freeze({__proto__:null,ArcCurve:Ia,CatmullRomCurve3:vs,CubicBezierCurve:Pa,CubicBezierCurve3:La,EllipseCurve:er,LineCurve:Fa,LineCurve3:Da,QuadraticBezierCurve:Na,QuadraticBezierCurve3:nr,SplineCurve:Ua});var Ms=class i extends qe{constructor(t=[new St(0,-.5),new St(.5,0),new St(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=qt(s,0,Math.PI*2);let r=[],a=[],o=[],c=[],l=[],h=1/e,f=new D,u=new St,d=new D,p=new D,v=new D,g=0,_=0;for(let M=0;M<=t.length-1;M++)switch(M){case 0:g=t[M+1].x-t[M].x,_=t[M+1].y-t[M].y,d.x=_*1,d.y=-g,d.z=_*0,v.copy(d),d.normalize(),c.push(d.x,d.y,d.z);break;case t.length-1:v.normalize(),c.push(v.x,v.y,v.z);break;default:g=t[M+1].x-t[M].x,_=t[M+1].y-t[M].y,d.x=_*1,d.y=-g,d.z=_*0,p.copy(d),d.x+=v.x,d.y+=v.y,d.z+=v.z,d.normalize(),c.push(d.x,d.y,d.z),v.copy(p)}for(let M=0;M<=e;M++){let E=n+M*h*s,w=Math.sin(E),A=Math.cos(E);for(let S=0;S<=t.length-1;S++){f.x=t[S].x*w,f.y=t[S].y,f.z=t[S].x*A,a.push(f.x,f.y,f.z),u.x=M/e,u.y=S/(t.length-1),o.push(u.x,u.y);let m=c[3*S+0]*w,b=c[3*S+1],I=c[3*S+0]*A;l.push(m,b,I)}}for(let M=0;M<e;M++)for(let E=0;E<t.length-1;E++){let w=E+M*t.length,A=w,S=w+t.length,m=w+t.length+1,b=w+1;r.push(A,S,b),r.push(m,b,S)}this.setIndex(r),this.setAttribute("position",new ue(a,3)),this.setAttribute("uv",new ue(o,2)),this.setAttribute("normal",new ue(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var ki=class i extends qe{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),c=Math.floor(s),l=o+1,h=c+1,f=t/o,u=e/c,d=[],p=[],v=[],g=[];for(let _=0;_<h;_++){let M=_*u-a;for(let E=0;E<l;E++){let w=E*f-r;p.push(w,-M,0),v.push(0,0,1),g.push(E/o),g.push(1-_/c)}}for(let _=0;_<c;_++)for(let M=0;M<o;M++){let E=M+l*_,w=M+l*(_+1),A=M+1+l*(_+1),S=M+1+l*_;d.push(E,w,S),d.push(w,A,S)}this.setIndex(d),this.setAttribute("position",new ue(p,3)),this.setAttribute("normal",new ue(v,3)),this.setAttribute("uv",new ue(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};var Ss=class i extends qe{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let c=[],l=[],h=[],f=[],u=new D,d=new D,p=new D;for(let v=0;v<=n;v++){let g=a+v/n*o;for(let _=0;_<=s;_++){let M=_/s*r;d.x=(t+e*Math.cos(g))*Math.cos(M),d.y=(t+e*Math.cos(g))*Math.sin(M),d.z=e*Math.sin(g),l.push(d.x,d.y,d.z),u.x=t*Math.cos(M),u.y=t*Math.sin(M),p.subVectors(d,u).normalize(),h.push(p.x,p.y,p.z),f.push(_/s),f.push(v/n)}}for(let v=1;v<=n;v++)for(let g=1;g<=s;g++){let _=(s+1)*v+g-1,M=(s+1)*(v-1)+g-1,E=(s+1)*(v-1)+g,w=(s+1)*v+g;c.push(_,M,w),c.push(M,E,w)}this.setIndex(c),this.setAttribute("position",new ue(l,3)),this.setAttribute("normal",new ue(h,3)),this.setAttribute("uv",new ue(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};var ir=class i extends qe{constructor(t=new nr(new D(-1,-1,0),new D(-1,1,0),new D(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new D,c=new D,l=new St,h=new D,f=[],u=[],d=[],p=[];v(),this.setIndex(p),this.setAttribute("position",new ue(f,3)),this.setAttribute("normal",new ue(u,3)),this.setAttribute("uv",new ue(d,2));function v(){for(let E=0;E<e;E++)g(E);g(r===!1?e:0),M(),_()}function g(E){h=t.getPointAt(E/e,h);let w=a.normals[E],A=a.binormals[E];for(let S=0;S<=s;S++){let m=S/s*Math.PI*2,b=Math.sin(m),I=-Math.cos(m);c.x=I*w.x+b*A.x,c.y=I*w.y+b*A.y,c.z=I*w.z+b*A.z,c.normalize(),u.push(c.x,c.y,c.z),o.x=h.x+n*c.x,o.y=h.y+n*c.y,o.z=h.z+n*c.z,f.push(o.x,o.y,o.z)}}function _(){for(let E=1;E<=e;E++)for(let w=1;w<=s;w++){let A=(s+1)*(E-1)+(w-1),S=(s+1)*E+(w-1),m=(s+1)*E+w,b=(s+1)*(E-1)+w;p.push(A,S,b),p.push(S,m,b)}}function M(){for(let E=0;E<=e;E++)for(let w=0;w<=s;w++)l.x=E/e,l.y=w/s,d.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new Pp[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function Wi(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(hu(s))s.isRenderTargetTexture?(Ot("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(hu(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function ke(i){let t={};for(let e=0;e<i.length;e++){let n=Wi(i[e]);for(let s in n)t[s]=n[s]}return t}function hu(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Lp(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Tc(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Qt.workingColorSpace}var ed={clone:Wi,merge:ke},Fp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Dp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,On=class extends xi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Fp,this.fragmentShader=Dp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Wi(t.uniforms),this.uniformsGroups=Lp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new zt().setHex(s.value);break;case"v2":this.uniforms[n].value=new St().fromArray(s.value);break;case"v3":this.uniforms[n].value=new D().fromArray(s.value);break;case"v4":this.uniforms[n].value=new oe().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Gt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new re().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Oa=class extends On{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Ba=class extends xi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new zt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new zt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ko,this.normalScale=new St(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},ii=class extends Ba{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new St(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new zt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new zt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new zt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(t){this._diffuseRoughness>0!=t>0&&this.version++,this._diffuseRoughness=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get reflectivity(){return qt(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(t){this.ior=(1+.4*t)/(1-.4*t)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}get iridescenceThicknessRange(){return cn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(t){cn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=t[0],this.iridescenceThicknessMaximum=t[1]}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.diffuseRoughness=t.diffuseRoughness,this.diffuseRoughnessMap=t.diffuseRoughnessMap,this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum,this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};var ka=class extends xi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Gu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},za=class extends xi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function as(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function la(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var vi=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ga=class extends vi{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:$l,endingEnd:$l}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Xl:r=t,o=2*e-n;break;case ql:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Xl:a=t,c=2*n-e;break;case ql:a=1,c=n+s[1]-s[0];break;default:a=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-o),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,d=this._weightNext,p=(n-e)/(s-e),v=p*p,g=v*p,_=-u*g+2*u*v-u*p,M=(1+u)*g+(-1.5-2*u)*v+(-.5+u)*p+1,E=(-1-d)*g+(1.5+d)*v+.5*p,w=d*g-d*v;for(let A=0;A!==o;++A)r[A]=_*a[h+A]+M*a[l+A]+E*a[c+A]+w*a[f+A];return r}},Va=class extends vi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=(n-e)/(s-e),f=1-h;for(let u=0;u!==o;++u)r[u]=a[l+u]*f+a[c+u]*h;return r}},Ha=class extends vi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Wa=class extends vi{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=this.inTangents,f=this.outTangents;if(!h||!f){let p=(n-e)/(s-e),v=1-p;for(let g=0;g!==o;++g)r[g]=a[l+g]*v+a[c+g]*p;return r}let u=o*2,d=t-1;for(let p=0;p!==o;++p){let v=a[l+p],g=a[c+p],_=d*u+p*2,M=f[_],E=f[_+1],w=t*u+p*2,A=h[w],S=h[w+1],m=Up(n,e,M,A,s);r[p]=nd(m,v,E,S,g)}return r}};function nd(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function Np(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function Up(i,t,e,n,s){let r=(i-t)/(s-t);for(let a=0;a<8;a++){let o=nd(r,t,e,n,s)-i;if(Math.abs(o)<1e-10)break;let c=Np(r,t,e,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var en=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=as(e,this.TimeBufferType),this.values=as(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:as(t.times,Array),values:as(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),la(t.settings)&&(n.settings={inTangents:as(t.settings.inTangents,Array),outTangents:as(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Ha(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Va(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Ga(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Wa(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Hs:e=this.InterpolantFactoryMethodDiscrete;break;case ba:e=this.InterpolantFactoryMethodLinear;break;case da:e=this.InterpolantFactoryMethodSmooth;break;case Wl:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ot("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Hs;case this.InterpolantFactoryMethodLinear:return ba;case this.InterpolantFactoryMethodSmooth:return da;case this.InterpolantFactoryMethodBezier:return Wl}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;la(this.settings)&&(uu(this.settings.inTangents,t),uu(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;la(this.settings)&&(du(this.settings.inTangents,t),du(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Ut("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ut("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){Ut("KeyframeTrack: Time is not a valid number.",this,o,c),t=!1;break}if(a!==null&&a>c){Ut("KeyframeTrack: Out of order keys.",this,o,c,a),t=!1;break}a=c}if(s!==void 0&&tp(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){Ut("KeyframeTrack: Value is not a valid number.",this,o,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===da,r=t.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=t[o],h=t[o+1];if(l!==h&&(o!==1||l!==t[0]))if(s)c=!0;else{let f=o*n,u=f-n,d=f+n;for(let p=0;p!==n;++p){let v=e[f+p];if(v!==e[u+p]||v!==e[d+p]){c=!0;break}}}if(c){if(o!==a){t[a]=t[o];let f=o*n,u=a*n;for(let d=0;d!==n;++d)e[u+d]=e[f+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)e[c+l]=e[o+l];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,la(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function uu(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function du(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}en.prototype.ValueTypeName="";en.prototype.TimeBufferType=Float32Array;en.prototype.ValueBufferType=Float32Array;en.prototype.DefaultInterpolation=ba;var Mi=class extends en{constructor(t,e,n){super(t,e,n)}};Mi.prototype.ValueTypeName="bool";Mi.prototype.ValueBufferType=Array;Mi.prototype.DefaultInterpolation=Hs;Mi.prototype.InterpolantFactoryMethodLinear=void 0;Mi.prototype.InterpolantFactoryMethodSmooth=void 0;var $a=class extends en{constructor(t,e,n,s){super(t,e,n,s)}};$a.prototype.ValueTypeName="color";var Xa=class extends en{constructor(t,e,n,s){super(t,e,n,s)}};Xa.prototype.ValueTypeName="number";var qa=class extends vi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-e)/(s-e),l=t*o;for(let h=l+o;l!==h;l+=4)Nn.slerpFlat(r,0,a,l-o,a,l,c);return r}},sr=class extends en{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new qa(this.times,this.values,this.getValueSize(),t)}};sr.prototype.ValueTypeName="quaternion";sr.prototype.InterpolantFactoryMethodSmooth=void 0;var Si=class extends en{constructor(t,e,n){super(t,e,n)}};Si.prototype.ValueTypeName="string";Si.prototype.ValueBufferType=Array;Si.prototype.DefaultInterpolation=Hs;Si.prototype.InterpolantFactoryMethodLinear=void 0;Si.prototype.InterpolantFactoryMethodSmooth=void 0;var Ya=class extends en{constructor(t,e,n,s){super(t,e,n,s)}};Ya.prototype.ValueTypeName="vector";var Za=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,f){return l.push(h,f),this},this.removeHandler=function(h){let f=l.indexOf(h);return f!==-1&&l.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=l.length;f<u;f+=2){let d=l[f],p=l[f+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},id=new Za,Ja=class{constructor(t){this.manager=t!==void 0?t:id,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Ja.DEFAULT_MATERIAL_NAME="__DEFAULT";var rr=class extends $e{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new zt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}};var Hl=new re,fu=new D,pu=new D,Ka=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new St(512,512),this.mapType=Ye,this.map=null,this.mapPass=null,this.matrix=new re,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new yi,this._frameExtents=new St(1,1),this._viewportCount=1,this._viewports=[new oe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;fu.setFromMatrixPosition(t.matrixWorld),e.position.copy(fu),pu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(pu),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){Hl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Hl,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;t.coordinateSystem===us||t.reversedDepth?e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),e.multiply(Hl)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},ca=new D,ha=new Nn,In=new D,ar=class extends $e{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new re,this.projectionMatrix=new re,this.projectionMatrixInverse=new re,this.coordinateSystem=ln,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(ca,ha,In),In.x===1&&In.y===1&&In.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ca,ha,In.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(ca,ha,In),In.x===1&&In.y===1&&In.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ca,ha,In.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},gi=new D,mu=new St,gu=new St,Ve=class extends ar{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=wa*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(_l*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return wa*2*Math.atan(Math.tan(_l*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){gi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(gi.x,gi.y).multiplyScalar(-t/gi.z),gi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(gi.x,gi.y).multiplyScalar(-t/gi.z)}getViewSize(t,e){return this.getViewBounds(t,mu,gu),e.subVectors(gu,mu)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(_l*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,e-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var or=class extends ar{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Yl=class extends Ka{constructor(){super(new or(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},lr=class extends rr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy($e.DEFAULT_UP),this.updateMatrix(),this.target=new $e,this.shadow=new Yl}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}},cr=class extends rr{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}};var os=-90,ls=1,bs=class extends $e{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ve(os,ls,t,e);s.layers=this.layers,this.add(s);let r=new Ve(os,ls,t,e);r.layers=this.layers,this.add(r);let a=new Ve(os,ls,t,e);a.layers=this.layers,this.add(a);let o=new Ve(os,ls,t,e);o.layers=this.layers,this.add(o);let c=new Ve(os,ls,t,e);c.layers=this.layers,this.add(c);let l=new Ve(os,ls,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,c]=e;for(let l of e)this.remove(l);if(t===ln)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===us)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,f=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let v=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(n,4,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),n.texture.mipmapsAutoUpdate=v,t.setRenderTarget(n,5,s),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(f,u,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},ja=class extends Ve{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Ac="\\[\\]\\.:\\/",Op=new RegExp("["+Ac+"]","g"),Ec="[^"+Ac+"]",Bp="[^"+Ac.replace("\\.","")+"]",kp=/((?:WC+[\/:])*)/.source.replace("WC",Ec),zp=/(WCOD+)?/.source.replace("WCOD",Bp),Gp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ec),Vp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ec),Hp=new RegExp("^"+kp+zp+Gp+Vp+"$"),Wp=["material","materials","bones","map"],ua=["__proto__","constructor","prototype"],Zl=class{constructor(t,e,n){let s=n||he.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},he=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Op,"")}static parseTrackName(t){let e=Hp.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Wp.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let c=n(o.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ot("PropertyBinding: No target node found for track: "+this.path+".");return}if(ua.includes(n)||ua.includes(e.objectIndex)||ua.includes(s)||ua.includes(r)){Ut("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){Ut("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Ut("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Ut("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Ut("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Ut("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Ut("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){Ut("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let a=t[s];if(a===void 0){let l=e.nodeName;Ut("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Ut("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Ut("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){Ut("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};he.Composite=Zl;he.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};he.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};he.prototype.GetterByBindingType=[he.prototype._getValue_direct,he.prototype._getValue_array,he.prototype._getValue_arrayElement,he.prototype._getValue_toArray];he.prototype.SetterByBindingTypeAndVersioning=[[he.prototype._setValue_direct,he.prototype._setValue_direct_setNeedsUpdate,he.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[he.prototype._setValue_array,he.prototype._setValue_array_setNeedsUpdate,he.prototype._setValue_array_setMatrixWorldNeedsUpdate],[he.prototype._setValue_arrayElement,he.prototype._setValue_arrayElement_setNeedsUpdate,he.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[he.prototype._setValue_fromArray,he.prototype._setValue_fromArray_setNeedsUpdate,he.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Uy=new Float32Array(1);var Fc=class Fc{constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};Fc.prototype.isMatrix2=!0;var Jl=Fc;function Cc(i,t,e,n){let s=$p(n);switch(e){case gc:return i*t;case so:return i*t/s.components*s.byteLength;case ro:return i*t/s.components*s.byteLength;case Ti:return i*t*2/s.components*s.byteLength;case ao:return i*t*2/s.components*s.byteLength;case _c:return i*t*3/s.components*s.byteLength;case bn:return i*t*4/s.components*s.byteLength;case oo:return i*t*4/s.components*s.byteLength;case pr:case mr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case gr:case _r:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case co:case uo:return Math.max(i,16)*Math.max(t,8)/4;case lo:case ho:return Math.max(i,8)*Math.max(t,8)/2;case fo:case po:case go:case _o:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case mo:case xr:case xo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case yo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case vo:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Mo:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case So:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case bo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case wo:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case To:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Ao:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Eo:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Co:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Ro:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Io:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Po:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Lo:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Fo:case Do:case No:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Uo:case Oo:return Math.ceil(i/4)*Math.ceil(t/4)*8;case yr:case Bo:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function $p(i){switch(i){case Ye:case dc:return{byteLength:1,components:1};case As:case fc:case Sn:return{byteLength:2,components:1};case no:case io:return{byteLength:2,components:4};case Mn:case eo:case Xe:return{byteLength:4,components:1};case pc:case mc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ot("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Td(){let i=null,t=!1,e=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Qp(i){let t=new WeakMap;function e(c,l){let h=c.array,f=c.usage,u=h.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,h,f),c.onUploadCallback();let p;if(h instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=i.HALF_FLOAT;else if(h instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=i.SHORT;else if(h instanceof Uint32Array)p=i.UNSIGNED_INT;else if(h instanceof Int32Array)p=i.INT;else if(h instanceof Int8Array)p=i.BYTE;else if(h instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:c.version,size:u}}function n(c,l,h){let f=l.array,u=l.updateRanges;if(i.bindBuffer(h,c),u.length===0)i.bufferSubData(h,0,f);else{u.sort(s);let d=0;for(let p=1;p<u.length;p++){let v=u[d],g=u[p];g.start<=v.start+v.count+1?v.count=Math.max(v.count,g.start+g.count-v.start):(++d,u[d]=g)}u.length=d+1;for(let p=0,v=u.length;p<v;p++){let g=u[p];i.bufferSubData(h,g.start*f.BYTES_PER_ELEMENT,f,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),t.get(c)}function a(c){c.isInterleavedBufferAttribute&&(c=c.data);let l=t.get(c);l&&(i.deleteBuffer(l.buffer),t.delete(c))}function o(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let f=t.get(c);(!f||f.version<c.version)&&t.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let h=t.get(c);if(h===void 0)t.set(c,e(c,l));else if(h.version<c.version){if(h.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,c,l),h.version=c.version}}return{get:r,remove:a,update:o}}var tm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,em=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,nm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,im=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,sm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,rm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,am=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,om=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,lm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,cm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,hm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,um=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,dm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,fm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,pm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,mm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,gm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,_m=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,xm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ym=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,vm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Mm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Sm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,bm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,wm=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Tm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Am=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Em=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Cm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Rm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Im=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Pm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Lm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Fm=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Dm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Nm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Um=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Om=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Bm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,km=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,zm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Gm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Vm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Hm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Wm=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,$m=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Xm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,qm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ym=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Zm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Jm=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Km=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,jm=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Qm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,tg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,eg=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,ng=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ig=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,sg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,rg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ag=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,og=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,lg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,cg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,hg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ug=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,dg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,fg=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,pg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,mg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,gg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,_g=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,xg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,yg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,vg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Mg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Sg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,bg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,wg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Tg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ag=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Eg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Cg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Rg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ig=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Pg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Lg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Fg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Dg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ng=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Ug=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Og=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Bg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,kg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,zg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Gg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Vg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Hg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Wg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,$g=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Xg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,qg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Yg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Zg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Jg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Kg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,jg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Qg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,t0=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,e0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,n0=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,i0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,s0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,r0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,a0=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,o0=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,l0=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,c0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,h0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,u0=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,d0=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,f0=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,p0=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,m0=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,g0=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_0=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,x0=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,y0=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,v0=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,M0=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,S0=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,b0=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,w0=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,T0=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,A0=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,E0=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,C0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,R0=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,I0=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,P0=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,L0=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Yt={alphahash_fragment:tm,alphahash_pars_fragment:em,alphamap_fragment:nm,alphamap_pars_fragment:im,alphatest_fragment:sm,alphatest_pars_fragment:rm,aomap_fragment:am,aomap_pars_fragment:om,batching_pars_vertex:lm,batching_vertex:cm,begin_vertex:hm,beginnormal_vertex:um,bsdfs:dm,iridescence_fragment:fm,bumpmap_pars_fragment:pm,clipping_planes_fragment:mm,clipping_planes_pars_fragment:gm,clipping_planes_pars_vertex:_m,clipping_planes_vertex:xm,color_fragment:ym,color_pars_fragment:vm,color_pars_vertex:Mm,color_vertex:Sm,common:bm,defaultnormal_vertex:wm,displacementmap_pars_vertex:Tm,displacementmap_vertex:Am,emissivemap_fragment:Em,emissivemap_pars_fragment:Cm,colorspace_fragment:Rm,colorspace_pars_fragment:Im,envmap_fragment:Pm,envmap_common_pars_fragment:Lm,envmap_pars_fragment:Fm,envmap_pars_vertex:Dm,envmap_physical_pars_fragment:$m,envmap_vertex:Nm,fog_vertex:Um,fog_pars_vertex:Om,fog_fragment:Bm,fog_pars_fragment:km,gradientmap_pars_fragment:zm,lightmap_pars_fragment:Gm,lights_lambert_fragment:Vm,lights_lambert_pars_fragment:Hm,lights_pars_begin:Wm,lights_toon_fragment:Xm,lights_toon_pars_fragment:qm,lights_phong_fragment:Ym,lights_phong_pars_fragment:Zm,lights_physical_fragment:Jm,lights_physical_pars_fragment:Km,lights_fragment_begin:jm,lights_fragment_maps:Qm,lights_fragment_end:tg,lightprobes_pars_fragment:eg,logdepthbuf_fragment:ng,logdepthbuf_pars_fragment:ig,logdepthbuf_pars_vertex:sg,logdepthbuf_vertex:rg,map_fragment:ag,map_pars_fragment:og,map_particle_fragment:lg,map_particle_pars_fragment:cg,metalnessmap_fragment:hg,metalnessmap_pars_fragment:ug,morphinstance_vertex:dg,morphcolor_vertex:fg,morphnormal_vertex:pg,morphtarget_pars_vertex:mg,morphtarget_vertex:gg,normal_fragment_begin:_g,normal_fragment_maps:xg,normal_pars_fragment:yg,normal_pars_vertex:vg,normal_vertex:Mg,normalmap_pars_fragment:Sg,clearcoat_normal_fragment_begin:bg,clearcoat_normal_fragment_maps:wg,clearcoat_pars_fragment:Tg,iridescence_pars_fragment:Ag,opaque_fragment:Eg,packing:Cg,premultiplied_alpha_fragment:Rg,project_vertex:Ig,dithering_fragment:Pg,dithering_pars_fragment:Lg,roughnessmap_fragment:Fg,roughnessmap_pars_fragment:Dg,shadowmap_pars_fragment:Ng,shadowmap_pars_vertex:Ug,shadowmap_vertex:Og,shadowmask_pars_fragment:Bg,skinbase_vertex:kg,skinning_pars_vertex:zg,skinning_vertex:Gg,skinnormal_vertex:Vg,specularmap_fragment:Hg,specularmap_pars_fragment:Wg,tonemapping_fragment:$g,tonemapping_pars_fragment:Xg,transmission_fragment:qg,transmission_pars_fragment:Yg,uv_pars_fragment:Zg,uv_pars_vertex:Jg,uv_vertex:Kg,worldpos_vertex:jg,background_vert:Qg,background_frag:t0,backgroundCube_vert:e0,backgroundCube_frag:n0,cube_vert:i0,cube_frag:s0,depth_vert:r0,depth_frag:a0,distance_vert:o0,distance_frag:l0,equirect_vert:c0,equirect_frag:h0,linedashed_vert:u0,linedashed_frag:d0,meshbasic_vert:f0,meshbasic_frag:p0,meshlambert_vert:m0,meshlambert_frag:g0,meshmatcap_vert:_0,meshmatcap_frag:x0,meshnormal_vert:y0,meshnormal_frag:v0,meshphong_vert:M0,meshphong_frag:S0,meshphysical_vert:b0,meshphysical_frag:w0,meshtoon_vert:T0,meshtoon_frag:A0,points_vert:E0,points_frag:C0,shadow_vert:R0,shadow_frag:I0,sprite_vert:P0,sprite_frag:L0},br=class extends tn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Ks(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new ni(5,5,5),r=new On({name:"CubemapFromEquirect",uniforms:Wi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Fe,blending:zi});r.uniforms.tEquirect.value=e;let a=new Me(s,r),o=e.minFilter;return e.minFilter===Vi&&(e.minFilter=He),new bs(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},Ho=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new bs(1,10,null),this._boxMesh=new Me(new ni(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===si||t.mapping===wi?(this._cubemapMaterial===null&&(this._cubemapMaterial=rd(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=sd(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=rd(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=sd(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Wo(i,t,e){return new br(i,{minFilter:Vi,generateMipmaps:t,type:Sn,colorSpace:Ws,depthBuffer:e})}function Rs(i,t,e){return new On({name:i,uniforms:t,vertexShader:Yt.cube_vert,fragmentShader:e,side:Fe,blending:zi,depthTest:!1,depthWrite:!1})}function sd(i){return Rs(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function rd(i){return Rs(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var F0=256,ad=256,D0=512,Uc=class{constructor(t){this._cubeMapGenerator=new Ho(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(zo(6/r),16),F0),o=Math.min(2*a,ad),c=2/o,l=2/a,h=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Wo(a,!1,!1),n.texture.minFilter=He);let f=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=N0());let u=this._blurMaterial.uniforms;return u.envMap.value=f.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(f.width/o),u.sourceSize.value=o,u.radius.value=a>16?Math.ceil(4*h/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===si||t.mapping===wi?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(zo(s),ad),D0);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Wo(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function N0(){return Rs("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var vt={common:{diffuse:{value:new zt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Gt}},envmap:{envMap:{value:null},envMapRotation:{value:new Gt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Gt},normalScale:{value:new St(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new zt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new zt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0},uvTransform:{value:new Gt}},sprite:{diffuse:{value:new zt(16777215)},opacity:{value:1},center:{value:new St(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}}},Vn={basic:{uniforms:ke([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.fog]),vertexShader:Yt.meshbasic_vert,fragmentShader:Yt.meshbasic_frag},lambert:{uniforms:ke([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,vt.lights,{emissive:{value:new zt(0)},envMapIntensity:{value:1}}]),vertexShader:Yt.meshlambert_vert,fragmentShader:Yt.meshlambert_frag},phong:{uniforms:ke([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,vt.lights,{emissive:{value:new zt(0)},specular:{value:new zt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Yt.meshphong_vert,fragmentShader:Yt.meshphong_frag},standard:{uniforms:ke([vt.common,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.roughnessmap,vt.metalnessmap,vt.fog,vt.lights,{emissive:{value:new zt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag},toon:{uniforms:ke([vt.common,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.gradientmap,vt.fog,vt.lights,{emissive:{value:new zt(0)}}]),vertexShader:Yt.meshtoon_vert,fragmentShader:Yt.meshtoon_frag},matcap:{uniforms:ke([vt.common,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,{matcap:{value:null}}]),vertexShader:Yt.meshmatcap_vert,fragmentShader:Yt.meshmatcap_frag},points:{uniforms:ke([vt.points,vt.fog]),vertexShader:Yt.points_vert,fragmentShader:Yt.points_frag},dashed:{uniforms:ke([vt.common,vt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Yt.linedashed_vert,fragmentShader:Yt.linedashed_frag},depth:{uniforms:ke([vt.common,vt.displacementmap]),vertexShader:Yt.depth_vert,fragmentShader:Yt.depth_frag},normal:{uniforms:ke([vt.common,vt.bumpmap,vt.normalmap,vt.displacementmap,{opacity:{value:1}}]),vertexShader:Yt.meshnormal_vert,fragmentShader:Yt.meshnormal_frag},sprite:{uniforms:ke([vt.sprite,vt.fog]),vertexShader:Yt.sprite_vert,fragmentShader:Yt.sprite_frag},background:{uniforms:{uvTransform:{value:new Gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Yt.background_vert,fragmentShader:Yt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Gt}},vertexShader:Yt.backgroundCube_vert,fragmentShader:Yt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Yt.cube_vert,fragmentShader:Yt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Yt.equirect_vert,fragmentShader:Yt.equirect_frag},distance:{uniforms:ke([vt.common,vt.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Yt.distance_vert,fragmentShader:Yt.distance_frag},shadow:{uniforms:ke([vt.lights,vt.fog,{color:{value:new zt(0)},opacity:{value:1}}]),vertexShader:Yt.shadow_vert,fragmentShader:Yt.shadow_frag}};Vn.physical={uniforms:ke([Vn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Gt},clearcoatNormalScale:{value:new St(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Gt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Gt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Gt},sheen:{value:0},sheenColor:{value:new zt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Gt},transmissionSamplerSize:{value:new St},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Gt},attenuationDistance:{value:0},attenuationColor:{value:new zt(0)},specularColor:{value:new zt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Gt},anisotropyVector:{value:new St},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Gt}}]),vertexShader:Yt.meshphysical_vert,fragmentShader:Yt.meshphysical_frag};var Go={r:0,b:0,g:0},U0=new re,Ad=new Gt;Ad.set(-1,0,0,0,1,0,0,0,1);function O0(i,t,e,n,s,r){let a=new zt(0),o=s===!0?0:1,c,l,h=null,f=0,u=null,d=new WeakMap,p=null;function v(A){let S=A.isScene===!0?A.background:null;if(S&&S.isTexture){let m=S.mapping;(m===si||m===wi||m===dr||m===fr)&&A.backgroundBlurriness>0&&S.isPMREMTexture===!1?S=g(A):S=t.get(S)}return S}function g(A){let S=A.background,m=d.get(A);m===void 0&&(m={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){m.texture.removeEventListener("dispose",m.onTextureDispose),m.texture=null,m.renderTarget.dispose(),m.renderTarget=null}},d.set(A,m));let b=A.backgroundBlurriness;if(m.texture!==S||m.version!==S.pmremVersion||m.blurriness!==b){let I=S.image;if(!(I&&(S.isCubeTexture===!0?I.length===6&&I.includes(void 0)===!1:I.height>0)))return null;p===null&&(p=new Uc(i)),m.renderTarget=p.fromTexture(S,b,m.renderTarget),m.texture!==S&&(m.texture!==null&&m.texture.removeEventListener("dispose",m.onTextureDispose),S.addEventListener("dispose",m.onTextureDispose),m.texture=S),m.version=S.pmremVersion,m.blurriness=b}return m.renderTarget.texture}function _(A){let S=!1,m=v(A);m===null?E(a,o):m&&m.isColor&&(E(m,1),S=!0);let b=i.xr.getEnvironmentBlendMode();b==="additive"?e.buffers.color.setClear(0,0,0,1,r):b==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||S)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function M(A,S){let m=v(S);m&&m.isCubeTexture?(l===void 0&&(l=new Me(new ni(1,1,1),new On({name:"BackgroundCubeMaterial",uniforms:Wi(Vn.backgroundCube.uniforms),vertexShader:Vn.backgroundCube.vertexShader,fragmentShader:Vn.backgroundCube.fragmentShader,side:Fe,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(b,I,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=m,l.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(U0.makeRotationFromEuler(S.backgroundRotation)).transpose(),m.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Ad),l.material.toneMapped=Qt.getTransfer(m.colorSpace)!==se,(h!==m||f!==m.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=m,f=m.version,u=i.toneMapping),l.layers.enableAll(),A.unshift(l,l.geometry,l.material,0,0,null)):m&&m.isTexture&&(c===void 0&&(c=new Me(new ki(2,2),new On({name:"BackgroundMaterial",uniforms:Wi(Vn.background.uniforms),vertexShader:Vn.background.vertexShader,fragmentShader:Vn.background.fragmentShader,side:bi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=m,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.toneMapped=Qt.getTransfer(m.colorSpace)!==se,m.matrixAutoUpdate===!0&&m.updateMatrix(),c.material.uniforms.uvTransform.value.copy(m.matrix),(h!==m||f!==m.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=m,f=m.version,u=i.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null))}function E(A,S){A.getRGB(Go,Tc(i)),e.buffers.color.setClear(Go.r,Go.g,Go.b,S,r)}function w(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),d=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(A,S=1){a.set(A),o=S,E(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(A){o=A,E(a,o)},render:_,addToRenderList:M,dispose:w}}function B0(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(N,U,L,O,V){let $=!1,G=f(N,O,L,U);r!==G&&(r=G,l(r.object)),$=d(N,O,L,V),$&&p(N,O,L,V),V!==null&&t.update(V,i.ELEMENT_ARRAY_BUFFER),($||a)&&(a=!1,w(N,U,L,O),V!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function c(){return i.createVertexArray()}function l(N){return i.bindVertexArray(N)}function h(N){return i.deleteVertexArray(N)}function f(N,U,L,O){let V=O.wireframe===!0,$=n[U.id];$===void 0&&($={},n[U.id]=$);let G=N.isInstancedMesh===!0?N.id:0,Q=$[G];Q===void 0&&(Q={},$[G]=Q);let W=Q[L.id];W===void 0&&(W={},Q[L.id]=W);let tt=W[V];return tt===void 0&&(tt=u(c()),W[V]=tt),tt}function u(N){let U=[],L=[],O=[];for(let V=0;V<e;V++)U[V]=0,L[V]=0,O[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:L,attributeDivisors:O,object:N,attributes:{},index:null}}function d(N,U,L,O){let V=r.attributes,$=U.attributes,G=0,Q=L.getAttributes();for(let W in Q)if(Q[W].location>=0){let ft=V[W],mt=$[W];if(mt===void 0&&(W==="instanceMatrix"&&N.instanceMatrix&&(mt=N.instanceMatrix),W==="instanceColor"&&N.instanceColor&&(mt=N.instanceColor)),ft===void 0||ft.attribute!==mt||mt&&ft.data!==mt.data)return!0;G++}return r.attributesNum!==G||r.index!==O}function p(N,U,L,O){let V={},$=U.attributes,G=0,Q=L.getAttributes();for(let W in Q)if(Q[W].location>=0){let ft=$[W];ft===void 0&&(W==="instanceMatrix"&&N.instanceMatrix&&(ft=N.instanceMatrix),W==="instanceColor"&&N.instanceColor&&(ft=N.instanceColor));let mt={};mt.attribute=ft,ft&&ft.data&&(mt.data=ft.data),V[W]=mt,G++}r.attributes=V,r.attributesNum=G,r.index=O}function v(){let N=r.newAttributes;for(let U=0,L=N.length;U<L;U++)N[U]=0}function g(N){_(N,0)}function _(N,U){let L=r.newAttributes,O=r.enabledAttributes,V=r.attributeDivisors;L[N]=1,O[N]===0&&(i.enableVertexAttribArray(N),O[N]=1),V[N]!==U&&(i.vertexAttribDivisor(N,U),V[N]=U)}function M(){let N=r.newAttributes,U=r.enabledAttributes;for(let L=0,O=U.length;L<O;L++)U[L]!==N[L]&&(i.disableVertexAttribArray(L),U[L]=0)}function E(N,U,L,O,V,$,G){G===!0?i.vertexAttribIPointer(N,U,L,V,$):i.vertexAttribPointer(N,U,L,O,V,$)}function w(N,U,L,O){v();let V=O.attributes,$=L.getAttributes(),G=U.defaultAttributeValues;for(let Q in $){let W=$[Q];if(W.location>=0){let tt=V[Q];if(tt===void 0&&(Q==="instanceMatrix"&&N.instanceMatrix&&(tt=N.instanceMatrix),Q==="instanceColor"&&N.instanceColor&&(tt=N.instanceColor)),tt!==void 0){let ft=tt.normalized,mt=tt.itemSize,Wt=t.get(tt);if(Wt===void 0)continue;let q=Wt.buffer,st=Wt.type,gt=Wt.bytesPerElement,It=st===i.INT||st===i.UNSIGNED_INT||tt.gpuType===eo;if(tt.isInterleavedBufferAttribute){let _t=tt.data,Ct=_t.isInterleavedBuffer===!0?_t.stride:_t.itemSize,de=tt.offset;if(_t.isInstancedInterleavedBuffer||_t.isInstancedBufferAttribute){for(let Lt=0;Lt<W.locationSize;Lt++)_(W.location+Lt,_t.meshPerAttribute);N.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=_t.meshPerAttribute*_t.count)}else for(let Lt=0;Lt<W.locationSize;Lt++)g(W.location+Lt);i.bindBuffer(i.ARRAY_BUFFER,q);for(let Lt=0;Lt<W.locationSize;Lt++)E(W.location+Lt,mt/W.locationSize,st,ft,Ct*gt,(de+mt/W.locationSize*Lt)*gt,It)}else{if(tt.isInstancedBufferAttribute){for(let _t=0;_t<W.locationSize;_t++)_(W.location+_t,tt.meshPerAttribute);N.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let _t=0;_t<W.locationSize;_t++)g(W.location+_t);i.bindBuffer(i.ARRAY_BUFFER,q);for(let _t=0;_t<W.locationSize;_t++)E(W.location+_t,mt/W.locationSize,st,ft,mt*gt,mt/W.locationSize*_t*gt,It)}}else if(G!==void 0){let ft=G[Q];if(ft!==void 0)switch(ft.length){case 2:i.vertexAttrib2fv(W.location,ft);break;case 3:i.vertexAttrib3fv(W.location,ft);break;case 4:i.vertexAttrib4fv(W.location,ft);break;default:i.vertexAttrib1fv(W.location,ft)}}}}M()}function A(){I();for(let N in n){let U=n[N];for(let L in U){let O=U[L];for(let V in O){let $=O[V];for(let G in $)h($[G].object),delete $[G];delete O[V]}}delete n[N]}}function S(N){if(n[N.id]===void 0)return;let U=n[N.id];for(let L in U){let O=U[L];for(let V in O){let $=O[V];for(let G in $)h($[G].object),delete $[G];delete O[V]}}delete n[N.id]}function m(N){for(let U in n){let L=n[U];for(let O in L){let V=L[O];if(V[N.id]===void 0)continue;let $=V[N.id];for(let G in $)h($[G].object),delete $[G];delete V[N.id]}}}function b(N){for(let U in n){let L=n[U],O=N.isInstancedMesh===!0?N.id:0,V=L[O];if(V!==void 0){for(let $ in V){let G=V[$];for(let Q in G)h(G[Q].object),delete G[Q];delete V[$]}delete L[O],Object.keys(L).length===0&&delete n[U]}}}function I(){C(),a=!0,r!==s&&(r=s,l(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:C,dispose:A,releaseStatesOfGeometry:S,releaseStatesOfObject:b,releaseStatesOfProgram:m,initAttributes:v,enableAttribute:g,disableUnusedAttributes:M}}function k0(i,t,e){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),e.update(l,n,1)}function a(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),e.update(l,n,h))}function o(c,l,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let u=0;for(let d=0;d<h;d++)u+=l[d];e.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function z0(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let m=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(m){return!(m!==bn&&n.convert(m)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(m){let b=m===Sn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(m!==Ye&&m!==Xe&&!b&&n.convert(m)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(m){if(m==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";m="mediump"}return m==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(Ot("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=e.logarithmicDepthBuffer===!0&&f===!1;e.reversedDepthBuffer===!0&&f===!1&&Ot("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&f===!0&&Ot("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),_=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),E=i.getParameter(i.MAX_VARYING_VECTORS),w=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=i.getParameter(i.MAX_SAMPLES),S=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:p,maxTextureSize:v,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:M,maxVaryings:E,maxFragmentUniforms:w,maxSamples:A,samples:S}}function G0(i){let t=this,e=null,n=0,s=!1,r=!1,a=new vn,o=new Gt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let d=f.length!==0||u||n!==0||s;return s=u,n=f.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){e=h(f,u,0)},this.setState=function(f,u,d){let p=f.clippingPlanes,v=f.clipIntersection,g=f.clipShadows,_=i.get(f);if(!s||p===null||p.length===0||r&&!g)r?h(null):l();else{let M=r?0:n,E=M*4,w=_.clippingState||null;c.value=w,w=h(p,u,E,d);for(let A=0;A!==E;++A)w[A]=e[A];_.clippingState=w,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(f,u,d,p){let v=f!==null?f.length:0,g=null;if(v!==0){if(g=c.value,p!==!0||g===null){let _=d+v*4,M=u.matrixWorldInverse;o.getNormalMatrix(M),(g===null||g.length<_)&&(g=new Float32Array(_));for(let E=0,w=d;E!==v;++E,w+=4)a.copy(f[E]).applyMatrix4(M,o),a.normal.toArray(g,w),g[w+3]=a.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,g}}var od=256,V0=3,H0=20,Ed=256,Cd=16,W0=3,$0=new D,X0=new zt,Cs=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Ho(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=$0}=r,c=this._renderer;this._setSize(a);let l=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let f=c.autoClear,u=c.autoClearColor,d=c.autoClearDepth,p=c.autoClearStencil,v=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,v===null&&(t.background=c.getClearColor(X0));let g=new bs(n,s,h);return g.position.copy(o),g.update(c,t),c.autoClear=f,c.autoClearColor=u,c.autoClearDepth=d,c.autoClearStencil=p,t.background=v,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(od,zo(t))}_fromTexture(t,e){t.mapping===si||t.mapping===wi?this._setSize(t.image.length===0?od:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Wo(t,!1,!1),n=Math.log2(t)-V0;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Wo(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=q0(),this._integrationMaterial=Y0());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Cd);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-W0)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let c=o>0?Math.log2(e)+.5*Math.log2(6/(Ed*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=Z0());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function q0(){return Rs("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Ed}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Y0(){return Rs("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Cd}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Z0(){return Rs("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${H0}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function J0(i){let t=new WeakMap,e=new WeakMap,n=null;function s(u,d=!1){return u==null?null:d?a(u):r(u)}function r(u){if(u&&u.isTexture){let d=u.mapping;if(d===dr||d===fr)if(t.has(u)){let p=t.get(u).texture;return o(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let v=new br(p.height);return v.fromEquirectangularTexture(i,u),t.set(u,v),u.addEventListener("dispose",l),o(v.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let d=u.mapping,p=d===dr||d===fr,v=d===si||d===wi;if(p||v){let g=e.get(u),_=g!==void 0?g.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==_)return n===null&&(n=new Cs(i)),g=p?n.fromEquirectangular(u,g):n.fromCubemap(u,g),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),g.texture;if(g!==void 0)return g.texture;{let M=u.image;return p&&M&&M.height>0||v&&M&&c(M)?(n===null&&(n=new Cs(i)),g=p?n.fromEquirectangular(u):n.fromCubemap(u),g.texture.pmremVersion=u.pmremVersion,e.set(u,g),u.addEventListener("dispose",h),g.texture):null}}}return u}function o(u,d){return d===dr?u.mapping=si:d===fr&&(u.mapping=wi),u}function c(u){let d=0,p=6;for(let v=0;v<p;v++)u[v]!==void 0&&d++;return d===p}function l(u){let d=u.target;d.removeEventListener("dispose",l);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(u){let d=u.target;d.removeEventListener("dispose",h);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function K0(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&cn("WebGLRenderer: "+n+" extension not supported."),s}}}function j0(i,t,e,n){let s={},r=new WeakMap,a=new FinalizationRegistry(p=>delete s[p]);function o(p){c(p.target)}function c(p){p.index!==null&&t.remove(p.index);for(let g in p.attributes)t.remove(p.attributes[g]);p.removeEventListener("dispose",o),delete s[p.id],a.unregister(p);let v=r.get(p);v&&(t.remove(v),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function l(p,v){return s[v.id]!==void 0||(v.addEventListener("dispose",o),s[v.id]=new WeakRef(v),a.register(v,v.id,v),e.memory.geometries++),v}function h(p){let v=p.attributes;for(let g in v)t.update(v[g],i.ARRAY_BUFFER)}function f(p){let v=p.index,g=p.attributes.position,_=0;if(g===void 0)return;let M=v!==null?v.count:g.count-1,E=g.count>=65535?_s:gs,w=new E(Math.ceil(M/3)*6,1),A=w.array;if(v!==null){let m=v.array;_=v.version;for(let b=0,I=0;b<M;b+=3){let C=m[b+0],N=m[b+1],U=m[b+2];A[I++]=C,A[I++]=N,A[I++]=N,A[I++]=U,A[I++]=U,A[I++]=C}}else{_=g.version;for(let m=0,b=0;m<M;m+=3){let I=m+0,C=m+1,N=m+2;A[b++]=I,A[b++]=C,A[b++]=C,A[b++]=N,A[b++]=N,A[b++]=I}}w.version=_;let S=r.get(p);S&&t.remove(S),r.set(p,w)}function u(p){let v=r.get(p);if(v){let g=p.index;g!==null&&v.version<g.version&&f(p)}else f(p);return r.get(p)}function d(){for(let p in s){let v=s[p].deref();v!==void 0&&c(v)}}return{get:l,update:h,getWireframeAttribute:u,dispose:d}}function Q0(i,t,e){let n;function s(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function c(f,u){i.drawElements(n,u,r,f*a),e.update(u,n,1)}function l(f,u,d){d!==0&&(i.drawElementsInstanced(n,u,r,f*a,d),e.update(u,n,d))}function h(f,u,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,d);let v=0;for(let g=0;g<d;g++)v+=u[g];e.update(v,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function t_(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:Ut("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function e_(i,t,e){let n=new WeakMap,s=new oe;function r(a,o,c){let l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0,u=n.get(o);if(u===void 0||u.count!==f){let I=function(){m.dispose(),n.delete(o),o.removeEventListener("dispose",I)};u!==void 0&&u.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],_=o.morphAttributes.normal||[],M=o.morphAttributes.color||[],E=0;d===!0&&(E=1),p===!0&&(E=2),v===!0&&(E=3);let w=o.attributes.position.count*E,A=1;w>t.maxTextureSize&&(A=Math.ceil(w/t.maxTextureSize),w=t.maxTextureSize);let S=new Float32Array(w*A*4*f),m=new qs(S,w,A,f);m.type=Xe,m.needsUpdate=!0;let b=E*4;for(let C=0;C<f;C++){let N=g[C],U=_[C],L=M[C],O=w*A*4*C;for(let V=0;V<N.count;V++){let $=V*b;d===!0&&(s.fromBufferAttribute(N,V),S[O+$+0]=s.x,S[O+$+1]=s.y,S[O+$+2]=s.z,S[O+$+3]=0),p===!0&&(s.fromBufferAttribute(U,V),S[O+$+4]=s.x,S[O+$+5]=s.y,S[O+$+6]=s.z,S[O+$+7]=0),v===!0&&(s.fromBufferAttribute(L,V),S[O+$+8]=s.x,S[O+$+9]=s.y,S[O+$+10]=s.z,S[O+$+11]=L.itemSize===4?s.w:1)}}u={count:f,texture:m,size:new St(w,A)},n.set(o,u),o.addEventListener("dispose",I)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let d=0;for(let v=0;v<l.length;v++)d+=l[v];let p=o.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",p),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function n_(i,t,e,n,s){let r=new WeakMap;function a(l){let h=s.render.frame,f=l.geometry,u=t.get(l,f);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let d=l.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return u}function o(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var i_={[sc]:"LINEAR_TONE_MAPPING",[rc]:"REINHARD_TONE_MAPPING",[ac]:"CINEON_TONE_MAPPING",[oc]:"ACES_FILMIC_TONE_MAPPING",[cc]:"AGX_TONE_MAPPING",[ur]:"NEUTRAL_TONE_MAPPING",[lc]:"CUSTOM_TONE_MAPPING"};function s_(i,t,e,n,s,r){let a=new tn(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,h=new qe;h.setAttribute("position",new ue([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ue([0,2,0,0,2,0],2));let f=new Oa({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new Me(h,f),d=new or(-1,1,1,-1,0,1),p=null,v=null,g=!1,_,M=null,E=[],w=!1,A=performance.now();this.setSize=function(S,m){a.setSize(S,m),o!==null&&o.setSize(S,m),c!==null&&c.setSize(S,m);for(let b=0;b<E.length;b++){let I=E[b];I.setSize&&I.setSize(S,m)}},this.setEffects=function(S){E=S,w=E.length>0&&E[0].isRenderPass===!0;let m=a.width,b=a.height;E.length>0&&o===null&&(o=new tn(m,b,{type:Sn,depthBuffer:!1,stencilBuffer:!1}),c=new tn(m,b,{type:Sn,depthBuffer:!1,stencilBuffer:!1}));let I=s===!0&&E.some(C=>C.needsDepthTexture===!0);I!==(a.depthTexture!==null)&&(I===!0&&l===null&&(l=new ei(m,b),r===!0&&(l.format=zn,l.type=Hi)),a.dispose(),a.depthTexture=I?l:null,a.resolveDepthBuffer=I,a.storeMultisampledDepthBuffer=I);for(let C=0;C<E.length;C++){let N=E[C];N.setSize&&N.setSize(m,b),I&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(l)}},this.begin=function(S,m){if(g||S.toneMapping===kn&&E.length===0)return!1;if(M=m,m!==null){let b=m.width,I=m.height;(a.width!==b||a.height!==I)&&this.setSize(b,I)}return w===!1&&S.setRenderTarget(a),_=S.toneMapping,S.toneMapping=kn,!0},this.hasRenderPass=function(){return w},this.end=function(S){S.toneMapping=_,g=!0;let m=performance.now(),b=(m-A)/1e3;A=m;let I=a,C=o;for(let N=0;N<E.length;N++){let U=E[N];U.enabled!==!1&&(U.render(S,C,I,b),U.needsSwap!==!1&&(I=C,C=C===o?c:o))}if(p!==S.outputColorSpace||v!==S.toneMapping){p=S.outputColorSpace,v=S.toneMapping,f.defines={},Qt.getTransfer(p)===se&&(f.defines.SRGB_TRANSFER="");let N=i_[v];N&&(f.defines[N]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=I.texture,S.setRenderTarget(M),S.render(u,d),M=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),h.dispose(),f.dispose()}}var Rd=new We,Id=new ei(1,1),Pd=new js(1),Ld=new qs,Fd=new Ea,Dd=new Ks,ld=[],cd=[],hd=new Float32Array(16),ud=new Float32Array(9),dd=new Float32Array(4);function Is(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=ld[s];if(r===void 0&&(r=new Float32Array(s),ld[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function Ee(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ce(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Xo(i,t){let e=cd[t];e===void 0&&(e=new Int32Array(t),cd[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function r_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function a_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ee(e,t))return;i.uniform2fv(this.addr,t),Ce(e,t)}}function o_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ee(e,t))return;i.uniform3fv(this.addr,t),Ce(e,t)}}function l_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ee(e,t))return;i.uniform4fv(this.addr,t),Ce(e,t)}}function c_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ee(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ce(e,t)}else{if(Ee(e,n))return;dd.set(n),i.uniformMatrix2fv(this.addr,!1,dd),Ce(e,n)}}function h_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ee(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ce(e,t)}else{if(Ee(e,n))return;ud.set(n),i.uniformMatrix3fv(this.addr,!1,ud),Ce(e,n)}}function u_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ee(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ce(e,t)}else{if(Ee(e,n))return;hd.set(n),i.uniformMatrix4fv(this.addr,!1,hd),Ce(e,n)}}function d_(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function f_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ee(e,t))return;i.uniform2iv(this.addr,t),Ce(e,t)}}function p_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ee(e,t))return;i.uniform3iv(this.addr,t),Ce(e,t)}}function m_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ee(e,t))return;i.uniform4iv(this.addr,t),Ce(e,t)}}function g_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function __(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ee(e,t))return;i.uniform2uiv(this.addr,t),Ce(e,t)}}function x_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ee(e,t))return;i.uniform3uiv(this.addr,t),Ce(e,t)}}function y_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ee(e,t))return;i.uniform4uiv(this.addr,t),Ce(e,t)}}function qo(i){return i.version===0&&(i.compareFunction=vc,i.needsUpdate=!0),i}function v_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=qo(Id):r=Rd,e.setTexture2D(t||r,s)}function M_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Fd,s)}function S_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=qo(Pd):r=Dd,e.setTextureCube(t||r,s)}function b_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Ld,s)}function w_(i){switch(i){case 5126:return r_;case 35664:return a_;case 35665:return o_;case 35666:return l_;case 35674:return c_;case 35675:return h_;case 35676:return u_;case 5124:case 35670:return d_;case 35667:case 35671:return f_;case 35668:case 35672:return p_;case 35669:case 35673:return m_;case 5125:return g_;case 36294:return __;case 36295:return x_;case 36296:return y_;case 35678:case 36198:case 36298:case 36306:case 35682:return v_;case 35679:case 36299:case 36307:return M_;case 35680:case 36300:case 36308:case 36293:return S_;case 36289:case 36303:case 36311:case 36292:return b_}}function T_(i,t){i.uniform1fv(this.addr,t)}function A_(i,t){let e=Is(t,this.size,2);i.uniform2fv(this.addr,e)}function E_(i,t){let e=Is(t,this.size,3);i.uniform3fv(this.addr,e)}function C_(i,t){let e=Is(t,this.size,4);i.uniform4fv(this.addr,e)}function R_(i,t){let e=Is(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function I_(i,t){let e=Is(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function P_(i,t){let e=Is(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function L_(i,t){i.uniform1iv(this.addr,t)}function F_(i,t){i.uniform2iv(this.addr,t)}function D_(i,t){i.uniform3iv(this.addr,t)}function N_(i,t){i.uniform4iv(this.addr,t)}function U_(i,t){i.uniform1uiv(this.addr,t)}function O_(i,t){i.uniform2uiv(this.addr,t)}function B_(i,t){i.uniform3uiv(this.addr,t)}function k_(i,t){i.uniform4uiv(this.addr,t)}function z_(i,t,e){let n=this.cache,s=t.length,r=Xo(e,s);Ee(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=qo(Id):a=Rd;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function G_(i,t,e){let n=this.cache,s=t.length,r=Xo(e,s);Ee(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Fd,r[a])}function V_(i,t,e){let n=this.cache,s=t.length,r=Xo(e,s);Ee(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=qo(Pd):a=Dd;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function H_(i,t,e){let n=this.cache,s=t.length,r=Xo(e,s);Ee(n,r)||(i.uniform1iv(this.addr,r),Ce(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Ld,r[a])}function W_(i){switch(i){case 5126:return T_;case 35664:return A_;case 35665:return E_;case 35666:return C_;case 35674:return R_;case 35675:return I_;case 35676:return P_;case 5124:case 35670:return L_;case 35667:case 35671:return F_;case 35668:case 35672:return D_;case 35669:case 35673:return N_;case 5125:return U_;case 36294:return O_;case 36295:return B_;case 36296:return k_;case 35678:case 36198:case 36298:case 36306:case 35682:return z_;case 35679:case 36299:case 36307:return G_;case 35680:case 36300:case 36308:case 36293:return V_;case 36289:case 36303:case 36311:case 36292:return H_}}var Oc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=w_(e.type)}},Bc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=W_(e.type)}},kc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},Dc=/(\w+)(\])?(\[|\.)?/g;function fd(i,t){i.seq.push(t),i.map[t.id]=t}function $_(i,t,e){let n=i.name,s=n.length;for(Dc.lastIndex=0;;){let r=Dc.exec(n),a=Dc.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){fd(e,l===void 0?new Oc(o,i,t):new Bc(o,i,t));break}else{let f=e.map[o];f===void 0&&(f=new kc(o),fd(e,f)),e=f}}}var Es=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),c=t.getUniformLocation(e,o.name);$_(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function pd(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var X_=37297,q_=0;function Y_(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var md=new Gt;function Z_(i){Qt._getMatrix(md,Qt.workingColorSpace,i);let t=`mat3( ${md.elements.map(e=>e.toFixed(4))} )`;switch(Qt.getTransfer(i)){case $s:return[t,"LinearTransferOETF"];case se:return[t,"sRGBTransferOETF"];default:return Ot("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function gd(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+Y_(i.getShaderSource(t),o)}else return r}function J_(i,t){let e=Z_(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var K_={[sc]:"Linear",[rc]:"Reinhard",[ac]:"Cineon",[oc]:"ACESFilmic",[cc]:"AgX",[ur]:"Neutral",[lc]:"Custom"};function j_(i,t){let e=K_[t];return e===void 0?(Ot("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Vo=new D;function Q_(){Qt.getLuminanceCoefficients(Vo);let i=Vo.x.toFixed(4),t=Vo.y.toFixed(4),e=Vo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function tx(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Sr).join(`
`)}function ex(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function nx(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Sr(i){return i!==""}function _d(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function xd(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var ix=/^[ \t]*#include +<([\w\d./]+)>/gm;function zc(i){return i.replace(ix,sx)}function sx(i,t){let e=Yt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return zc(e)}var rx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function yd(i){return i.replace(rx,ax)}function ax(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function vd(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var ox={[hr]:"SHADOWMAP_TYPE_PCF",[ws]:"SHADOWMAP_TYPE_VSM"};function lx(i){return ox[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var cx={[wi]:"ENVMAP_MODE_REFRACTION"};function hx(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":cx[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var ux={[ic]:"ENVMAP_BLENDING_MULTIPLY",[Bu]:"ENVMAP_BLENDING_MIX",[ku]:"ENVMAP_BLENDING_ADD"};function dx(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":ux[i.combine]||"ENVMAP_BLENDING_NONE"}function fx(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,c=lx(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=hx(e),f=dx(e),u=tx(e),d=ex(r),p=s.createProgram(),v,g,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(v=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Sr).join(`
`),v.length>0&&(v+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Sr).join(`
`),g.length>0&&(g+=`
`)):(v=[vd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Sr).join(`
`),g=[vd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==kn?"#define TONE_MAPPING":"",e.toneMapping!==kn?Yt.tonemapping_pars_fragment:"",e.toneMapping!==kn?j_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Yt.colorspace_pars_fragment,J_("linearToOutputTexel",e.outputColorSpace),Q_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Sr).join(`
`)),a=zc(a),a=_d(a,e),a=xd(a,e),o=zc(o),o=_d(o,e),o=xd(o,e),a=yd(a),o=yd(o),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,v=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,g=["#define varying in",e.glslVersion===Mc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Mc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let M=_+v+a,E=_+g+o,w=pd(s,s.VERTEX_SHADER,M),A=pd(s,s.FRAGMENT_SHADER,E);s.attachShader(p,w),s.attachShader(p,A),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function S(C){if(i.debug.checkShaderErrors){let N=s.getProgramInfoLog(p)||"",U=s.getShaderInfoLog(w)||"",L=s.getShaderInfoLog(A)||"",O=N.trim(),V=U.trim(),$=L.trim(),G=!0,Q=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(G=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,w,A);else{let W=gd(s,w,"vertex"),tt=gd(s,A,"fragment");Ut("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+O+`
`+W+`
`+tt)}else O!==""?Ot("WebGLProgram: Program Info Log:",O):(V===""||$==="")&&(Q=!1);Q&&(C.diagnostics={runnable:G,programLog:O,vertexShader:{log:V,prefix:v},fragmentShader:{log:$,prefix:g}})}s.deleteShader(w),s.deleteShader(A),m=new Es(s,p),b=nx(s,p)}let m;this.getUniforms=function(){return m===void 0&&S(this),m};let b;this.getAttributes=function(){return b===void 0&&S(this),b};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(p,X_)),I},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=q_++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=w,this.fragmentShader=A,this}var px=0,Gc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Vc(t),e.set(t,n)),n}},Vc=class{constructor(t){this.id=px++,this.code=t,this.usedTimes=0}};function mx(i){return i===Ti||i===xr||i===yr}function gx(i,t,e,n,s,r){let a=new Ys,o=new Gc,c=new Set,l=[],h=new Map,f=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(m){return c.add(m),m===0?"uv":`uv${m}`}function p(m,b,I,C,N,U){let L=C.fog,O=N.geometry,V=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?C.environment:null,$=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap,G=t.get(m.envMap||V,$),Q=u[m.type],W=n.precision;m.precision!==null&&(W=n.getMaxPrecision(m.precision),W!==m.precision&&Ot("WebGLProgram.getParameters:",m.precision,"not supported, using",W,"instead."));let tt=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,ft=tt!==void 0?tt.length:0,mt=0;O.morphAttributes.position!==void 0&&(mt=1),O.morphAttributes.normal!==void 0&&(mt=2),O.morphAttributes.color!==void 0&&(mt=3);let Wt,q,st,gt;if(Q){let yt=Vn[Q];Wt=yt.vertexShader,q=yt.fragmentShader}else{Wt=m.vertexShader,q=m.fragmentShader;let yt=o.getVertexShaderStage(m),Xt=o.getFragmentShaderStage(m);o.update(m,yt,Xt),st=yt.id,gt=Xt.id}let It=i.getRenderTarget(),_t=i.state.buffers.depth.getReversed(),Ct=N.isInstancedMesh===!0,de=N.isBatchedMesh===!0,Lt=!!m.map,ne=!!m.matcap,fe=!!G,Kt=fe&&G.isPMREMTexture===!0,Ie=!!m.aoMap,ye=!!m.lightMap,nn=!!m.bumpMap&&m.wireframe===!1,pe=!!m.normalMap,fn=!!m.displacementMap,Pe=!!m.emissiveMap,Je=!!m.metalnessMap,sn=!!m.roughnessMap,rn=m.anisotropy>0,F=m.clearcoat>0,an=m.diffuseRoughness>0,me=m.dispersion>0,ge=m.retroreflectivity>0,lt=m.iridescence>0,Te=m.sheen>0,Dt=m.transmission>0,Ht=rn&&!!m.anisotropyMap,T=F&&!!m.clearcoatMap,x=F&&!!m.clearcoatNormalMap,B=F&&!!m.clearcoatRoughnessMap,et=an&&!!m.diffuseRoughnessMap,K=lt&&!!m.iridescenceMap,at=lt&&!!m.iridescenceThicknessMap,ct=Te&&!!m.sheenColorMap,Y=Te&&!!m.sheenRoughnessMap,Z=!!m.specularMap,ot=!!m.specularColorMap,bt=!!m.specularIntensityMap,R=Dt&&!!m.transmissionMap,X=Dt&&!!m.thicknessMap,nt=!!m.gradientMap,rt=!!m.alphaMap,pt=m.alphaTest>0,xt=!!m.alphaHash,Nt=!!m.extensions,it=kn;m.toneMapped&&(It===null||It.isXRRenderTarget===!0)&&(it=i.toneMapping);let $t=Kt?G.isCompressedCubeTexture?G.image[0].mipmaps:G.mipmaps:null,Et={shaderID:Q,shaderType:m.type,shaderName:m.name,vertexShader:Wt,fragmentShader:q,defines:m.defines,customVertexShaderID:st,customFragmentShaderID:gt,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:W,batching:de,batchingColor:de&&N._colorsTexture!==null,instancing:Ct,instancingColor:Ct&&N.instanceColor!==null,instancingMorph:Ct&&N.morphTexture!==null,outputColorSpace:It===null?i.outputColorSpace:It.isXRRenderTarget===!0?It.texture.colorSpace:Qt.workingColorSpace,alphaToCoverage:!!m.alphaToCoverage,map:Lt,matcap:ne,envMap:fe,envMapMode:fe&&G.mapping,envMapPMREM:Kt,envMapMaxLod:Kt?$t.length-1:null,envMapSize:Kt?$t[0].width:null,aoMap:Ie,lightMap:ye,bumpMap:nn,normalMap:pe,displacementMap:fn,emissiveMap:Pe,normalMapObjectSpace:pe&&m.normalMapType===Vu,normalMapTangentSpace:pe&&m.normalMapType===ko,packedNormalMap:pe&&m.normalMapType===ko&&mx(m.normalMap.format),metalnessMap:Je,roughnessMap:sn,anisotropy:rn,anisotropyMap:Ht,clearcoat:F,clearcoatMap:T,clearcoatNormalMap:x,clearcoatRoughnessMap:B,diffuseRoughness:an,diffuseRoughnessMap:et,dispersion:me,retroreflection:ge,iridescence:lt,iridescenceMap:K,iridescenceThicknessMap:at,sheen:Te,sheenColorMap:ct,sheenRoughnessMap:Y,specularMap:Z,specularColorMap:ot,specularIntensityMap:bt,transmission:Dt,transmissionMap:R,thicknessMap:X,gradientMap:nt,opaque:m.transparent===!1&&m.blending===Ts&&m.alphaToCoverage===!1,alphaMap:rt,alphaTest:pt,alphaHash:xt,combine:m.combine,mapUv:Lt&&d(m.map.channel),aoMapUv:Ie&&d(m.aoMap.channel),lightMapUv:ye&&d(m.lightMap.channel),bumpMapUv:nn&&d(m.bumpMap.channel),normalMapUv:pe&&d(m.normalMap.channel),displacementMapUv:fn&&d(m.displacementMap.channel),emissiveMapUv:Pe&&d(m.emissiveMap.channel),metalnessMapUv:Je&&d(m.metalnessMap.channel),roughnessMapUv:sn&&d(m.roughnessMap.channel),anisotropyMapUv:Ht&&d(m.anisotropyMap.channel),clearcoatMapUv:T&&d(m.clearcoatMap.channel),clearcoatNormalMapUv:x&&d(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:B&&d(m.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:et&&d(m.diffuseRoughnessMap.channel),iridescenceMapUv:K&&d(m.iridescenceMap.channel),iridescenceThicknessMapUv:at&&d(m.iridescenceThicknessMap.channel),sheenColorMapUv:ct&&d(m.sheenColorMap.channel),sheenRoughnessMapUv:Y&&d(m.sheenRoughnessMap.channel),specularMapUv:Z&&d(m.specularMap.channel),specularColorMapUv:ot&&d(m.specularColorMap.channel),specularIntensityMapUv:bt&&d(m.specularIntensityMap.channel),transmissionMapUv:R&&d(m.transmissionMap.channel),thicknessMapUv:X&&d(m.thicknessMap.channel),alphaMapUv:rt&&d(m.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(pe||rn),vertexNormals:!!O.attributes.normal,vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!O.attributes.uv&&(Lt||rt),fog:!!L,useFog:m.fog===!0,fogExp2:!!L&&L.isFogExp2,flatShading:m.wireframe===!1&&(m.flatShading===!0||O.attributes.normal===void 0&&pe===!1&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)),sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:_t,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:O.attributes.position!==void 0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:ft,morphTextureStride:mt,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbeGrids:U.filter(yt=>yt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:m.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:it,decodeVideoTexture:Lt&&m.map.isVideoTexture===!0&&Qt.getTransfer(m.map.colorSpace)===se,decodeVideoTextureEmissive:Pe&&m.emissiveMap.isVideoTexture===!0&&Qt.getTransfer(m.emissiveMap.colorSpace)===se,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===Bn,flipSided:m.side===Fe,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionClipCullDistance:Nt&&m.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Nt&&m.extensions.multiDraw===!0||de)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()};return Et.vertexUv1s=c.has(1),Et.vertexUv2s=c.has(2),Et.vertexUv3s=c.has(3),c.clear(),Et}function v(m){let b=[];if(m.shaderID?b.push(m.shaderID):(b.push(m.customVertexShaderID),b.push(m.customFragmentShaderID)),m.defines!==void 0)for(let I in m.defines)b.push(I),b.push(m.defines[I]);return m.isRawShaderMaterial===!1&&(g(b,m),_(b,m)),b.push(m.customProgramCacheKey),b.join()}function g(m,b){m.push(b.precision),m.push(b.outputColorSpace),m.push(b.envMapMode),m.push(b.envMapPMREM),m.push(b.envMapMaxLod),m.push(b.envMapSize),m.push(b.mapUv),m.push(b.alphaMapUv),m.push(b.lightMapUv),m.push(b.aoMapUv),m.push(b.bumpMapUv),m.push(b.normalMapUv),m.push(b.displacementMapUv),m.push(b.emissiveMapUv),m.push(b.metalnessMapUv),m.push(b.roughnessMapUv),m.push(b.anisotropyMapUv),m.push(b.clearcoatMapUv),m.push(b.clearcoatNormalMapUv),m.push(b.clearcoatRoughnessMapUv),m.push(b.diffuseRoughnessMapUv),m.push(b.iridescenceMapUv),m.push(b.iridescenceThicknessMapUv),m.push(b.sheenColorMapUv),m.push(b.sheenRoughnessMapUv),m.push(b.specularMapUv),m.push(b.specularColorMapUv),m.push(b.specularIntensityMapUv),m.push(b.transmissionMapUv),m.push(b.thicknessMapUv),m.push(b.combine),m.push(b.fogExp2),m.push(b.sizeAttenuation),m.push(b.morphTargetsCount),m.push(b.numSunLights),m.push(b.numDirLights),m.push(b.numPointLights),m.push(b.numSpotLights),m.push(b.numSpotLightMaps),m.push(b.numHemiLights),m.push(b.numRectAreaLights),m.push(b.numSunLightShadows),m.push(b.numDirLightShadows),m.push(b.numPointLightShadows),m.push(b.numSpotLightShadows),m.push(b.numSpotLightShadowsWithMaps),m.push(b.numLightProbeGrids),m.push(b.shadowMapType),m.push(b.toneMapping),m.push(b.numClippingPlanes),m.push(b.numClipIntersection),m.push(b.depthPacking)}function _(m,b){a.disableAll(),b.instancing&&a.enable(0),b.instancingColor&&a.enable(1),b.instancingMorph&&a.enable(2),b.matcap&&a.enable(3),b.envMap&&a.enable(4),b.normalMapObjectSpace&&a.enable(5),b.normalMapTangentSpace&&a.enable(6),b.clearcoat&&a.enable(7),b.iridescence&&a.enable(8),b.alphaTest&&a.enable(9),b.vertexColors&&a.enable(10),b.vertexAlphas&&a.enable(11),b.vertexUv1s&&a.enable(12),b.vertexUv2s&&a.enable(13),b.vertexUv3s&&a.enable(14),b.vertexTangents&&a.enable(15),b.anisotropy&&a.enable(16),b.alphaHash&&a.enable(17),b.batching&&a.enable(18),b.dispersion&&a.enable(19),b.retroreflection&&a.enable(24),b.diffuseRoughness&&a.enable(25),b.batchingColor&&a.enable(20),b.gradientMap&&a.enable(21),b.packedNormalMap&&a.enable(22),b.vertexNormals&&a.enable(23),m.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),b.numLightProbeGrids>0&&a.enable(22),b.hasPositionAttribute&&a.enable(23),m.push(a.mask)}function M(m){let b=u[m.type],I;if(b){let C=Vn[b];I=ed.clone(C.uniforms)}else I=m.uniforms;return I}function E(m,b){let I=h.get(b);return I!==void 0?++I.usedTimes:(I=new fx(i,b,m,s),l.push(I),h.set(b,I)),I}function w(m){if(--m.usedTimes===0){let b=l.indexOf(m);l[b]=l[l.length-1],l.pop(),h.delete(m.cacheKey),m.destroy()}}function A(m){o.remove(m)}function S(){o.dispose()}return{getParameters:p,getProgramCacheKey:v,getUniforms:M,acquireProgram:E,releaseProgram:w,releaseShaderCache:A,programs:l,dispose:S}}function _x(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function xx(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Md(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Sd(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function o(u,d,p,v,g,_){let M=i[t];return M===void 0?(M={id:u.id,object:u,geometry:d,material:p,materialVariant:a(u),groupOrder:v,renderOrder:u.renderOrder,z:g,group:_},i[t]=M):(M.id=u.id,M.object=u,M.geometry=d,M.material=p,M.materialVariant=a(u),M.groupOrder=v,M.renderOrder=u.renderOrder,M.z=g,M.group=_),t++,M}function c(u,d,p,v,g,_,M){M.reversedDepth===!0&&(g=-g);let E=o(u,d,p,v,g,_);p.transmission>0?n.push(E):p.transparent===!0?s.push(E):e.push(E)}function l(u,d,p,v,g,_){let M=o(u,d,p,v,g,_);p.transmission>0?n.unshift(M):p.transparent===!0?s.unshift(M):e.unshift(M)}function h(u,d){e.length>1&&e.sort(u||xx),n.length>1&&n.sort(d||Md),s.length>1&&s.sort(d||Md)}function f(){for(let u=t,d=i.length;u<d;u++){let p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:f,sort:h}}function yx(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new Sd,i.set(n,[a])):s>=r.length?(a=new Sd,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function vx(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new D,color:new zt};break;case"SpotLight":e={position:new D,direction:new D,color:new zt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new zt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new zt,groundColor:new zt};break;case"RectAreaLight":e={color:new zt,position:new D,halfWidth:new D,halfHeight:new D};break}return i[t.id]=e,e}}}function Mx(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var Sx=0;function bx(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function wx(i){let t=new vx,e=Mx(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new D,r=new re,a=new re;function o(l){let h=0,f=0,u=0,d=0,p=0,v=0,g=0,_=0,M=0,E=0,w=0,A=0,S=0,m=0,b=0,I=0;l.sort(bx);for(let N=0,U=l.length;N<U;N++){let L=l[N],O=L.color,V=L.intensity,$=L.distance,G=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===Ti?G=L.shadow.map.texture:G=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=O.r*V,f+=O.g*V,u+=O.b*V;else if(L.isSunLight){let Q=t.get(L);if(Q.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let W=L.shadow,tt=e.get(L);tt.shadowIntensity=W.intensity,tt.shadowBias=W.bias,tt.shadowNormalBias=W.normalBias,tt.shadowRadius=W.radius,tt.shadowMapSize.copy(W.mapSize).multiply(W.getFrameExtents()),n.sunShadow[p]=tt,n.sunShadowMap[p]=G;let ft=W.getViewportCount();for(let mt=0;mt<ft;mt++)n.sunShadowMatrix[v+mt]=W.getMatrix(mt),n.sunShadowCascade[v+mt]=W._cascadeData[mt];v+=ft,p++}n.sun[d]=Q,d++}else if(L.isDirectionalLight){let Q=t.get(L);if(Q.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let W=L.shadow,tt=e.get(L);tt.shadowIntensity=W.intensity,tt.shadowBias=W.bias,tt.shadowNormalBias=W.normalBias,tt.shadowRadius=W.radius,tt.shadowMapSize=W.mapSize,n.directionalShadow[g]=tt,n.directionalShadowMap[g]=G,n.directionalShadowMatrix[g]=L.shadow.matrix,A++}n.directional[g]=Q,g++}else if(L.isSpotLight){let Q=t.get(L);Q.position.setFromMatrixPosition(L.matrixWorld),Q.color.copy(O).multiplyScalar(V),Q.distance=$,Q.coneCos=Math.cos(L.angle),Q.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),Q.decay=L.decay,n.spot[M]=Q;let W=L.shadow;if(L.map&&(n.spotLightMap[b]=L.map,b++,W.updateMatrices(L),L.castShadow&&I++),n.spotLightMatrix[M]=W.matrix,L.castShadow){let tt=e.get(L);tt.shadowIntensity=W.intensity,tt.shadowBias=W.bias,tt.shadowNormalBias=W.normalBias,tt.shadowRadius=W.radius,tt.shadowMapSize=W.mapSize,n.spotShadow[M]=tt,n.spotShadowMap[M]=G,m++}M++}else if(L.isRectAreaLight){let Q=t.get(L);Q.color.copy(O).multiplyScalar(V),Q.halfWidth.set(L.width*.5,0,0),Q.halfHeight.set(0,L.height*.5,0),n.rectArea[E]=Q,E++}else if(L.isPointLight){let Q=t.get(L);if(Q.color.copy(L.color).multiplyScalar(L.intensity),Q.distance=L.distance,Q.decay=L.decay,L.castShadow){let W=L.shadow,tt=e.get(L);tt.shadowIntensity=W.intensity,tt.shadowBias=W.bias,tt.shadowNormalBias=W.normalBias,tt.shadowRadius=W.radius,tt.shadowMapSize=W.mapSize,tt.shadowCameraNear=W.camera.near,tt.shadowCameraFar=W.camera.far,n.pointShadow[_]=tt,n.pointShadowMap[_]=G,n.pointShadowMatrix[_]=L.shadow.matrix,S++}n.point[_]=Q,_++}else if(L.isHemisphereLight){let Q=t.get(L);Q.skyColor.copy(L.color).multiplyScalar(V),Q.groundColor.copy(L.groundColor).multiplyScalar(V),n.hemi[w]=Q,w++}}E>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=vt.LTC_FLOAT_1,n.rectAreaLTC2=vt.LTC_FLOAT_2):(n.rectAreaLTC1=vt.LTC_HALF_1,n.rectAreaLTC2=vt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;let C=n.hash;(C.sunLength!==d||C.directionalLength!==g||C.pointLength!==_||C.spotLength!==M||C.rectAreaLength!==E||C.hemiLength!==w||C.numSunShadows!==p||C.numDirectionalShadows!==A||C.numPointShadows!==S||C.numSpotShadows!==m||C.numSpotMaps!==b)&&(n.sun.length=d,n.directional.length=g,n.spot.length=M,n.rectArea.length=E,n.point.length=_,n.hemi.length=w,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=A,n.directionalShadowMap.length=A,n.directionalShadowMatrix.length=A,n.pointShadow.length=S,n.pointShadowMap.length=S,n.pointShadowMatrix.length=S,n.spotShadow.length=m,n.spotShadowMap.length=m,n.spotLightMatrix.length=m+b-I,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=I,C.sunLength=d,C.directionalLength=g,C.pointLength=_,C.spotLength=M,C.rectAreaLength=E,C.hemiLength=w,C.numSunShadows=p,C.numDirectionalShadows=A,C.numPointShadows=S,C.numSpotShadows=m,C.numSpotMaps=b,n.version=Sx++)}function c(l,h){let f=0,u=0,d=0,p=0,v=0,g=0,_=h.matrixWorldInverse;for(let M=0,E=l.length;M<E;M++){let w=l[M];if(w.isSunLight){let A=n.sun[f];A.direction.setFromMatrixPosition(w.matrixWorld),A.direction.transformDirection(_),f++}else if(w.isDirectionalLight){let A=n.directional[u];A.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(_),u++}else if(w.isSpotLight){let A=n.spot[p];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(_),A.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),A.direction.sub(s),A.direction.transformDirection(_),p++}else if(w.isRectAreaLight){let A=n.rectArea[v];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(_),a.identity(),r.copy(w.matrixWorld),r.premultiply(_),a.extractRotation(r),A.halfWidth.set(w.width*.5,0,0),A.halfHeight.set(0,w.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),v++}else if(w.isPointLight){let A=n.point[d];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(_),d++}else if(w.isHemisphereLight){let A=n.hemi[g];A.direction.setFromMatrixPosition(w.matrixWorld),A.direction.transformDirection(_),g++}}}return{setup:o,setupView:c,state:n}}function bd(i){let t=new wx(i),e=[],n=[],s=[];function r(f){h.camera=f,e.length=0,n.length=0,s.length=0}function a(f){f.isLightProbeGrid?s.push(f):e.push(f)}function o(f){n.push(f)}function c(){t.setup(e),s.sort((f,u)=>f.priority-u.priority||f.id-u.id)}function l(f){t.setupView(e,f)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function Tx(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new bd(i),t.set(s,[o])):r>=a.length?(o=new bd(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var Ax=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ex=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Cx=[new D(1,0,0),new D(-1,0,0),new D(0,1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1)],Rx=[new D(0,-1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1),new D(0,-1,0),new D(0,-1,0)],wd=new re,Mr=new D,Nc=new D;function Ix(i,t,e){let n=new yi,s=new St,r=new St,a=new oe,o=new ka,c=new za,l={},h=e.maxTextureSize,f={[bi]:Fe,[Fe]:bi,[Bn]:Bn},u=new On({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new St},radius:{value:4}},vertexShader:Ax,fragmentShader:Ex}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let p=new qe;p.setAttribute("position",new Qe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new Me(p,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=hr;let _=this.type;this.render=function(S,m,b){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||S.length===0)return;this.type===yu&&(Ot("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=hr);let I=i.getRenderTarget(),C=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),U=i.state;U.setBlending(zi),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let L=_!==this.type;L&&m.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(V=>V.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,V=S.length;O<V;O++){let $=S[O],G=$.shadow;if(G===void 0){Ot("WebGLShadowMap:",$,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let Q=G.getFrameExtents();s.multiply(Q),r.copy(G.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Q.x),s.x=r.x*Q.x,G.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Q.y),s.y=r.y*Q.y,G.mapSize.y=r.y));let W=i.state.buffers.depth.getReversed();if(G.camera._reversedDepth=W,G.map===null||L===!0){if(G.map!==null&&(G.map.depthTexture!==null&&(G.map.depthTexture.dispose(),G.map.depthTexture=null),G.map.dispose()),this.type===ws){if($.isPointLight){Ot("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}G.map=new tn(s.x,s.y,{format:Ti,type:Sn,minFilter:He,magFilter:He,generateMipmaps:!1}),G.map.texture.name=$.name+".shadowMap",G.map.depthTexture=new ei(s.x,s.y,Xe),G.map.depthTexture.name=$.name+".shadowMapDepth",G.map.depthTexture.format=Fn,G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=xe,G.map.depthTexture.magFilter=xe}else $.isPointLight?(G.map=new br(s.x),G.map.depthTexture=new js(s.x,Mn)):(G.map=new tn(s.x,s.y),G.map.depthTexture=new ei(s.x,s.y,Mn)),G.map.depthTexture.name=$.name+".shadowMap",G.map.depthTexture.format=Fn,this.type===hr?(G.map.depthTexture.compareFunction=W?yc:xc,G.map.depthTexture.minFilter=He,G.map.depthTexture.magFilter=He):(G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=xe,G.map.depthTexture.magFilter=xe);G.camera.updateProjectionMatrix()}G.map.isWebGLCubeRenderTarget!==!0&&(G.map.width!==s.x||G.map.height!==s.y)&&G.map.setSize(s.x,s.y);let tt=G.map.isWebGLCubeRenderTarget?6:G.getViewportCount();$.isPointLight!==!0&&G.updateMatrices($,b);let ft=(G.camera.layers.mask&4294967294)!==0?G.camera.layers:b.layers;for(let mt=0;mt<tt;mt++){let Wt=G.getCamera(mt);if($.isPointLight){let q=G.camera,st=G.matrix,gt=$.distance||q.far;gt!==q.far&&(q.far=gt,q.updateProjectionMatrix()),Mr.setFromMatrixPosition($.matrixWorld),q.position.copy(Mr),Nc.copy(q.position),Nc.add(Cx[mt]),q.up.copy(Rx[mt]),q.lookAt(Nc),q.updateMatrixWorld(),st.makeTranslation(-Mr.x,-Mr.y,-Mr.z),wd.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),G._frustum.setFromProjectionMatrix(wd,q.coordinateSystem,q.reversedDepth)}if(G.map.isWebGLCubeRenderTarget)i.setRenderTarget(G.map,mt),i.clear();else{mt===0&&(i.setRenderTarget(G.map),i.clear());let q=G.getViewport(mt);a.set(r.x*q.x,r.y*q.y,r.x*q.z,r.y*q.w),U.viewport(a)}n=G.getFrustum(mt),w(m,b,Wt,$,ft,this.type)}G.isPointLightShadow!==!0&&this.type===ws&&M(G,b),G.needsUpdate=!1}_=this.type,g.needsUpdate=!1,i.setRenderTarget(I,C,N)};function M(S,m){let b=t.update(v);u.defines.VSM_SAMPLES!==S.blurSamples&&(u.defines.VSM_SAMPLES=S.blurSamples,d.defines.VSM_SAMPLES=S.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),S.mapPass===null?S.mapPass=new tn(s.x,s.y,{format:Ti,type:Sn}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),u.uniforms.shadow_pass.value=S.map.depthTexture,u.uniforms.resolution.value.set(S.map.width,S.map.height),u.uniforms.radius.value=S.radius,i.setRenderTarget(S.mapPass),i.clear(),i.renderBufferDirect(m,null,b,u,v,null),d.uniforms.shadow_pass.value=S.mapPass.texture,d.uniforms.resolution.value.set(S.map.width,S.map.height),d.uniforms.radius.value=S.radius,i.setRenderTarget(S.map),i.clear(),i.renderBufferDirect(m,null,b,d,v,null)}function E(S,m,b,I){let C=null,N=b.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(N!==void 0)C=N;else if(C=b.isPointLight===!0?c:o,i.localClippingEnabled&&m.clipShadows===!0&&Array.isArray(m.clippingPlanes)&&m.clippingPlanes.length!==0||m.displacementMap&&m.displacementScale!==0||m.alphaMap&&m.alphaTest>0||m.map&&m.alphaTest>0||m.alphaToCoverage===!0){let U=C.uuid,L=m.uuid,O=l[U];O===void 0&&(O={},l[U]=O);let V=O[L];V===void 0&&(V=C.clone(),O[L]=V,m.addEventListener("dispose",A)),C=V}if(C.visible=m.visible,C.wireframe=m.wireframe,I===ws?C.side=m.shadowSide!==null?m.shadowSide:m.side:C.side=m.shadowSide!==null?m.shadowSide:f[m.side],C.alphaMap=m.alphaMap,C.alphaTest=m.alphaToCoverage===!0?.5:m.alphaTest,C.map=m.map,C.clipShadows=m.clipShadows,C.clippingPlanes=m.clippingPlanes,C.clipIntersection=m.clipIntersection,C.displacementMap=m.displacementMap,C.displacementScale=m.displacementScale,C.displacementBias=m.displacementBias,C.wireframeLinewidth=m.wireframeLinewidth,C.linewidth=m.linewidth,b.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let U=i.properties.get(C);U.light=b}return C}function w(S,m,b,I,C,N){if(S.visible===!1)return;if(S.layers.test(C)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&N===ws)&&(!S.frustumCulled||S.intersectsFrustum(n))){S.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,S.matrixWorld);let O=t.update(S),V=S.material;if(Array.isArray(V)){let $=O.groups;for(let G=0,Q=$.length;G<Q;G++){let W=$[G],tt=V[W.materialIndex];if(tt&&tt.visible){let ft=E(S,tt,I,N);S.onBeforeShadow(i,S,m,b,O,ft,W),i.renderBufferDirect(b,null,O,ft,S,W),S.onAfterShadow(i,S,m,b,O,ft,W)}}}else if(V.visible){let $=E(S,V,I,N);S.onBeforeShadow(i,S,m,b,O,$,null),i.renderBufferDirect(b,null,O,$,S,null),S.onAfterShadow(i,S,m,b,O,$,null)}}let L=S.children;for(let O=0,V=L.length;O<V;O++)w(L[O],m,b,I,C,N)}function A(S){S.target.removeEventListener("dispose",A);for(let b in l){let I=l[b],C=S.target.uuid;C in I&&(I[C].dispose(),delete I[C])}}}function Px(i,t){function e(){let R=!1,X=new oe,nt=null,rt=new oe(0,0,0,0);return{setMask:function(pt){nt!==pt&&!R&&(i.colorMask(pt,pt,pt,pt),nt=pt)},setLocked:function(pt){R=pt},setClear:function(pt,xt,Nt,it,$t){$t===!0&&(pt*=it,xt*=it,Nt*=it),X.set(pt,xt,Nt,it),rt.equals(X)===!1&&(i.clearColor(pt,xt,Nt,it),rt.copy(X))},reset:function(){R=!1,nt=null,rt.set(-1,0,0,0)}}}function n(){let R=!1,X=!1,nt=null,rt=null,pt=null;return{setReversed:function(xt){if(X!==xt){let Nt=t.get("EXT_clip_control");xt?Nt.clipControlEXT(Nt.LOWER_LEFT_EXT,Nt.ZERO_TO_ONE_EXT):Nt.clipControlEXT(Nt.LOWER_LEFT_EXT,Nt.NEGATIVE_ONE_TO_ONE_EXT),X=xt;let it=pt;pt=null,this.setClear(it)}},getReversed:function(){return X},setTest:function(xt){xt?_t(i.DEPTH_TEST):Ct(i.DEPTH_TEST)},setMask:function(xt){nt!==xt&&!R&&(i.depthMask(xt),nt=xt)},setFunc:function(xt){if(X&&(xt=Qu[xt]),rt!==xt){switch(xt){case pa:i.depthFunc(i.NEVER);break;case ma:i.depthFunc(i.ALWAYS);break;case ga:i.depthFunc(i.LESS);break;case hs:i.depthFunc(i.LEQUAL);break;case _a:i.depthFunc(i.EQUAL);break;case xa:i.depthFunc(i.GEQUAL);break;case ya:i.depthFunc(i.GREATER);break;case va:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}rt=xt}},setLocked:function(xt){R=xt},setClear:function(xt){pt!==xt&&(pt=xt,X&&(xt=1-xt),i.clearDepth(xt))},reset:function(){R=!1,nt=null,rt=null,pt=null,X=!1}}}function s(){let R=!1,X=null,nt=null,rt=null,pt=null,xt=null,Nt=null,it=null,$t=null;return{setTest:function(Et){R||(Et?_t(i.STENCIL_TEST):Ct(i.STENCIL_TEST))},setMask:function(Et){X!==Et&&!R&&(i.stencilMask(Et),X=Et)},setFunc:function(Et,yt,Xt){(nt!==Et||rt!==yt||pt!==Xt)&&(i.stencilFunc(Et,yt,Xt),nt=Et,rt=yt,pt=Xt)},setOp:function(Et,yt,Xt){(xt!==Et||Nt!==yt||it!==Xt)&&(i.stencilOp(Et,yt,Xt),xt=Et,Nt=yt,it=Xt)},setLocked:function(Et){R=Et},setClear:function(Et){$t!==Et&&(i.clearStencil(Et),$t=Et)},reset:function(){R=!1,X=null,nt=null,rt=null,pt=null,xt=null,Nt=null,it=null,$t=null}}}let r=new e,a=new n,o=new s,c={},l=new WeakMap,h={},f={},u={},d=new WeakMap,p=[],v=null,g=!1,_=null,M=null,E=null,w=null,A=null,S=null,m=null,b=new zt(0,0,0),I=0,C=!1,N=null,U=null,L=null,O=null,V=null,$=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,Q=0,W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(W)[1]),G=Q>=1):W.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),G=Q>=2);let tt=null,ft={},mt=i.getParameter(i.SCISSOR_BOX),Wt=i.getParameter(i.VIEWPORT),q=new oe().fromArray(mt),st=new oe().fromArray(Wt);function gt(R,X,nt,rt){let pt=new Uint8Array(4),xt=i.createTexture();i.bindTexture(R,xt),i.texParameteri(R,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(R,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Nt=0;Nt<nt;Nt++)R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY?i.texImage3D(X,0,i.RGBA,1,1,rt,0,i.RGBA,i.UNSIGNED_BYTE,pt):i.texImage2D(X+Nt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,pt);return xt}let It={};It[i.TEXTURE_2D]=gt(i.TEXTURE_2D,i.TEXTURE_2D,1),It[i.TEXTURE_CUBE_MAP]=gt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),It[i.TEXTURE_2D_ARRAY]=gt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),It[i.TEXTURE_3D]=gt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),_t(i.DEPTH_TEST),a.setFunc(hs),pe(!1),fn(Kl),_t(i.CULL_FACE),ye(zi);function _t(R){h[R]!==!0&&(i.enable(R),h[R]=!0)}function Ct(R){h[R]!==!1&&(i.disable(R),h[R]=!1)}function de(R,X){return R===i.FRAMEBUFFER?u[i.DRAW_FRAMEBUFFER]===X&&u[i.READ_FRAMEBUFFER]===X?!1:(i.bindFramebuffer(i.FRAMEBUFFER,X),u[i.DRAW_FRAMEBUFFER]=X,u[i.READ_FRAMEBUFFER]=X,!0):u[R]===X?!1:(i.bindFramebuffer(R,X),u[R]=X,!0)}function Lt(R){return R===i.FRAMEBUFFER&&(R=i.DRAW_FRAMEBUFFER),u[R]||null}function ne(R,X){let nt=p,rt=!1;if(R){nt=d.get(X),nt===void 0&&(nt=[],d.set(X,nt));let pt=R.textures;if(nt.length!==pt.length||nt[0]!==i.COLOR_ATTACHMENT0){for(let xt=0,Nt=pt.length;xt<Nt;xt++)nt[xt]=i.COLOR_ATTACHMENT0+xt;nt.length=pt.length,rt=!0}}else nt[0]!==i.BACK&&(nt[0]=i.BACK,rt=!0);rt&&i.drawBuffers(nt)}function fe(R){return v!==R?(i.useProgram(R),v=R,!0):!1}let Kt={[Gi]:i.FUNC_ADD,[Mu]:i.FUNC_SUBTRACT,[Su]:i.FUNC_REVERSE_SUBTRACT};Kt[bu]=i.MIN,Kt[wu]=i.MAX;let Ie={[Tu]:i.ZERO,[Au]:i.ONE,[Eu]:i.SRC_COLOR,[ec]:i.SRC_ALPHA,[Fu]:i.SRC_ALPHA_SATURATE,[Pu]:i.DST_COLOR,[Ru]:i.DST_ALPHA,[Cu]:i.ONE_MINUS_SRC_COLOR,[nc]:i.ONE_MINUS_SRC_ALPHA,[Lu]:i.ONE_MINUS_DST_COLOR,[Iu]:i.ONE_MINUS_DST_ALPHA,[Du]:i.CONSTANT_COLOR,[Nu]:i.ONE_MINUS_CONSTANT_COLOR,[Uu]:i.CONSTANT_ALPHA,[Ou]:i.ONE_MINUS_CONSTANT_ALPHA};function ye(R,X,nt,rt,pt,xt,Nt,it,$t,Et){if(R===zi){g===!0&&(Ct(i.BLEND),g=!1);return}if(g===!1&&(_t(i.BLEND),g=!0),R!==vu){if(R!==_||Et!==C){if((M!==Gi||A!==Gi)&&(i.blendEquation(i.FUNC_ADD),M=Gi,A=Gi),Et)switch(R){case Ts:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case jl:i.blendFunc(i.ONE,i.ONE);break;case Ql:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case tc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ut("WebGLState: Invalid blending: ",R);break}else switch(R){case Ts:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case jl:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Ql:Ut("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case tc:Ut("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ut("WebGLState: Invalid blending: ",R);break}E=null,w=null,S=null,m=null,b.set(0,0,0),I=0,_=R,C=Et}return}pt=pt||X,xt=xt||nt,Nt=Nt||rt,(X!==M||pt!==A)&&(i.blendEquationSeparate(Kt[X],Kt[pt]),M=X,A=pt),(nt!==E||rt!==w||xt!==S||Nt!==m)&&(i.blendFuncSeparate(Ie[nt],Ie[rt],Ie[xt],Ie[Nt]),E=nt,w=rt,S=xt,m=Nt),(it.equals(b)===!1||$t!==I)&&(i.blendColor(it.r,it.g,it.b,$t),b.copy(it),I=$t),_=R,C=!1}function nn(R,X){R.side===Bn?Ct(i.CULL_FACE):_t(i.CULL_FACE);let nt=R.side===Fe;X&&(nt=!nt),pe(nt),R.blending===Ts&&R.transparent===!1?ye(zi):ye(R.blending,R.blendEquation,R.blendSrc,R.blendDst,R.blendEquationAlpha,R.blendSrcAlpha,R.blendDstAlpha,R.blendColor,R.blendAlpha,R.premultipliedAlpha),a.setFunc(R.depthFunc),a.setTest(R.depthTest),a.setMask(R.depthWrite),r.setMask(R.colorWrite);let rt=R.stencilWrite;o.setTest(rt),rt&&(o.setMask(R.stencilWriteMask),o.setFunc(R.stencilFunc,R.stencilRef,R.stencilFuncMask),o.setOp(R.stencilFail,R.stencilZFail,R.stencilZPass)),Je(R.polygonOffset,R.polygonOffsetFactor,R.polygonOffsetUnits),R.alphaToCoverage===!0?_t(i.SAMPLE_ALPHA_TO_COVERAGE):Ct(i.SAMPLE_ALPHA_TO_COVERAGE)}function pe(R){N!==R&&(R?i.frontFace(i.CW):i.frontFace(i.CCW),N=R)}function fn(R){R!==_u?(_t(i.CULL_FACE),R!==U&&(R===Kl?i.cullFace(i.BACK):R===xu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ct(i.CULL_FACE),U=R}function Pe(R){R!==L&&(G&&i.lineWidth(R),L=R)}function Je(R,X,nt){R?(_t(i.POLYGON_OFFSET_FILL),(O!==X||V!==nt)&&(O=X,V=nt,a.getReversed()&&(X=-X,nt=-nt),i.polygonOffset(X,nt))):Ct(i.POLYGON_OFFSET_FILL)}function sn(R){R?_t(i.SCISSOR_TEST):Ct(i.SCISSOR_TEST)}function rn(R){R===void 0&&(R=i.TEXTURE0+$-1),tt!==R&&(i.activeTexture(R),tt=R)}function F(R,X,nt){nt===void 0&&(tt===null?nt=i.TEXTURE0+$-1:nt=tt);let rt=ft[nt];rt===void 0&&(rt={type:void 0,texture:void 0},ft[nt]=rt),(rt.type!==R||rt.texture!==X)&&(tt!==nt&&(i.activeTexture(nt),tt=nt),i.bindTexture(R,X||It[R]),rt.type=R,rt.texture=X)}function an(){let R=ft[tt];R!==void 0&&R.type!==void 0&&(i.bindTexture(R.type,null),R.type=void 0,R.texture=void 0)}function me(){try{i.compressedTexImage2D(...arguments)}catch(R){Ut("WebGLState:",R)}}function ge(){try{i.compressedTexImage3D(...arguments)}catch(R){Ut("WebGLState:",R)}}function lt(){try{i.texSubImage2D(...arguments)}catch(R){Ut("WebGLState:",R)}}function Te(){try{i.texSubImage3D(...arguments)}catch(R){Ut("WebGLState:",R)}}function Dt(){try{i.compressedTexSubImage2D(...arguments)}catch(R){Ut("WebGLState:",R)}}function Ht(){try{i.compressedTexSubImage3D(...arguments)}catch(R){Ut("WebGLState:",R)}}function T(){try{i.texStorage2D(...arguments)}catch(R){Ut("WebGLState:",R)}}function x(){try{i.texStorage3D(...arguments)}catch(R){Ut("WebGLState:",R)}}function B(){try{i.texImage2D(...arguments)}catch(R){Ut("WebGLState:",R)}}function et(){try{i.texImage3D(...arguments)}catch(R){Ut("WebGLState:",R)}}function K(R){return f[R]!==void 0?f[R]:i.getParameter(R)}function at(R,X){f[R]!==X&&(i.pixelStorei(R,X),f[R]=X)}function ct(R){q.equals(R)===!1&&(i.scissor(R.x,R.y,R.z,R.w),q.copy(R))}function Y(R){st.equals(R)===!1&&(i.viewport(R.x,R.y,R.z,R.w),st.copy(R))}function Z(R,X){let nt=l.get(X);nt===void 0&&(nt=new WeakMap,l.set(X,nt));let rt=nt.get(R);rt===void 0&&(rt=i.getUniformBlockIndex(X,R.name),i.uniformBlockBinding(X,rt,rt),nt.set(R,rt))}function ot(R,X,nt){let pt=l.get(X).get(R);c[pt]!==nt&&(i.bindBufferBase(i.UNIFORM_BUFFER,pt,nt),c[pt]=nt)}function bt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},f={},tt=null,ft={},u={},c={},d=new WeakMap,p=[],v=null,g=!1,_=null,M=null,E=null,w=null,A=null,S=null,m=null,b=new zt(0,0,0),I=0,C=!1,N=null,U=null,L=null,O=null,V=null,q.set(0,0,i.canvas.width,i.canvas.height),st.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:_t,disable:Ct,bindFramebuffer:de,getBoundFramebuffer:Lt,drawBuffers:ne,useProgram:fe,setBlending:ye,setMaterial:nn,setFlipSided:pe,setCullFace:fn,setLineWidth:Pe,setPolygonOffset:Je,setScissorTest:sn,activeTexture:rn,bindTexture:F,unbindTexture:an,compressedTexImage2D:me,compressedTexImage3D:ge,texImage2D:B,texImage3D:et,pixelStorei:at,getParameter:K,updateUBOMapping:Z,uniformBlockBinding:ot,texStorage2D:T,texStorage3D:x,texSubImage2D:lt,texSubImage3D:Te,compressedTexSubImage2D:Dt,compressedTexSubImage3D:Ht,scissor:ct,viewport:Y,reset:bt}}function Lx(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new St,h=new WeakMap,f=new Set,u,d=new WeakMap,p=new Set,v=new FinalizationRegistry(T=>p.delete(T)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(T,x){return g?new OffscreenCanvas(T,x):Xs("canvas")}function M(T,x,B){let et=1,K=Ht(T);if((K.width>B||K.height>B)&&(et=B/Math.max(K.width,K.height)),et<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){let at=Math.floor(et*K.width),ct=Math.floor(et*K.height);u===void 0&&(u=_(at,ct));let Y=x?_(at,ct):u;return Y.width=at,Y.height=ct,Y.getContext("2d").drawImage(T,0,0,at,ct),Ot("WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+at+"x"+ct+")."),Y}else return"data"in T&&Ot("WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),T;return T}function E(T){return T.type===Xe&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:T.generateMipmaps}function w(T){i.generateMipmap(T)}function A(T){return T.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?i.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(T,x,B,et,K,at=!1){if(T!==null){if(i[T]!==void 0)return i[T];Ot("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let ct;et&&(ct=t.get("EXT_texture_norm16"),ct||Ot("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Y=x;if(x===i.RED&&(B===i.FLOAT&&(Y=i.R32F),B===i.HALF_FLOAT&&(Y=i.R16F),B===i.UNSIGNED_BYTE&&(Y=i.R8),B===i.UNSIGNED_SHORT&&ct&&(Y=ct.R16_EXT),B===i.SHORT&&ct&&(Y=ct.R16_SNORM_EXT)),x===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&(Y=i.R8UI),B===i.UNSIGNED_SHORT&&(Y=i.R16UI),B===i.UNSIGNED_INT&&(Y=i.R32UI),B===i.BYTE&&(Y=i.R8I),B===i.SHORT&&(Y=i.R16I),B===i.INT&&(Y=i.R32I)),x===i.RG&&(B===i.FLOAT&&(Y=i.RG32F),B===i.HALF_FLOAT&&(Y=i.RG16F),B===i.UNSIGNED_BYTE&&(Y=i.RG8),B===i.UNSIGNED_SHORT&&ct&&(Y=ct.RG16_EXT),B===i.SHORT&&ct&&(Y=ct.RG16_SNORM_EXT)),x===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&(Y=i.RG8UI),B===i.UNSIGNED_SHORT&&(Y=i.RG16UI),B===i.UNSIGNED_INT&&(Y=i.RG32UI),B===i.BYTE&&(Y=i.RG8I),B===i.SHORT&&(Y=i.RG16I),B===i.INT&&(Y=i.RG32I)),x===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&(Y=i.RGB8UI),B===i.UNSIGNED_SHORT&&(Y=i.RGB16UI),B===i.UNSIGNED_INT&&(Y=i.RGB32UI),B===i.BYTE&&(Y=i.RGB8I),B===i.SHORT&&(Y=i.RGB16I),B===i.INT&&(Y=i.RGB32I)),x===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&(Y=i.RGBA8UI),B===i.UNSIGNED_SHORT&&(Y=i.RGBA16UI),B===i.UNSIGNED_INT&&(Y=i.RGBA32UI),B===i.BYTE&&(Y=i.RGBA8I),B===i.SHORT&&(Y=i.RGBA16I),B===i.INT&&(Y=i.RGBA32I)),x===i.RGB&&(B===i.UNSIGNED_SHORT&&ct&&(Y=ct.RGB16_EXT),B===i.SHORT&&ct&&(Y=ct.RGB16_SNORM_EXT),B===i.UNSIGNED_INT_5_9_9_9_REV&&(Y=i.RGB9_E5),B===i.UNSIGNED_INT_10F_11F_11F_REV&&(Y=i.R11F_G11F_B10F)),x===i.RGBA){let Z=at?$s:Qt.getTransfer(K);B===i.FLOAT&&(Y=i.RGBA32F),B===i.HALF_FLOAT&&(Y=i.RGBA16F),B===i.UNSIGNED_BYTE&&(Y=Z===se?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT&&ct&&(Y=ct.RGBA16_EXT),B===i.SHORT&&ct&&(Y=ct.RGBA16_SNORM_EXT),B===i.UNSIGNED_SHORT_4_4_4_4&&(Y=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&(Y=i.RGB5_A1)}return(Y===i.R16F||Y===i.R32F||Y===i.RG16F||Y===i.RG32F||Y===i.RGBA16F||Y===i.RGBA32F)&&t.get("EXT_color_buffer_float"),Y}function m(T,x){let B;return T?x===null||x===Mn||x===Hi?B=i.DEPTH24_STENCIL8:x===Xe?B=i.DEPTH32F_STENCIL8:x===As&&(B=i.DEPTH24_STENCIL8,Ot("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Mn||x===Hi?B=i.DEPTH_COMPONENT24:x===Xe?B=i.DEPTH_COMPONENT32F:x===As&&(B=i.DEPTH_COMPONENT16),B}function b(T,x){return E(T)===!0||T.isFramebufferTexture&&T.minFilter!==xe&&T.minFilter!==He?Math.log2(Math.max(x.width,x.height))+1:T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?x.mipmaps.length:1}function I(T){let x=new WeakRef(T);n.get(T).__ref=x,p.add(x),v.register(T,x,x)}function C(T){let x=n.get(T).__ref;x!==void 0&&(p.delete(x),v.unregister(x))}function N(T){L(T.target)}function U(T){O(T.target)}function L(T){T.removeEventListener("dispose",N),C(T),$(T),T.isVideoTexture&&h.delete(T),T.isHTMLTexture&&f.delete(T)}function O(T){T.removeEventListener("dispose",U),C(T),Q(T)}function V(){for(let T of p){let x=T.deref();x!==void 0&&(x.isRenderTarget===!0?O(x):L(x))}p.clear(),f.clear()}function $(T){let x=n.get(T);if(x.__webglInit===void 0)return;let B=T.source,et=d.get(B);if(et){let K=et[x.__cacheKey];K.usedTimes--,K.usedTimes===0&&G(T),Object.keys(et).length===0&&d.delete(B)}n.remove(T)}function G(T){let x=n.get(T);i.deleteTexture(x.__webglTexture);let B=T.source,et=d.get(B);delete et[x.__cacheKey],a.memory.textures--}function Q(T){let x=n.get(T);x.__depthDisposeCallback&&x.__depthDisposeCallback();let B=T.depthTexture;if(B&&B.renderTarget===T&&L(B),T.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(x.__webglFramebuffer[K]))for(let at=0;at<x.__webglFramebuffer[K].length;at++)i.deleteFramebuffer(x.__webglFramebuffer[K][at]);else i.deleteFramebuffer(x.__webglFramebuffer[K]);x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer[K])}else{if(Array.isArray(x.__webglFramebuffer))for(let K=0;K<x.__webglFramebuffer.length;K++)i.deleteFramebuffer(x.__webglFramebuffer[K]);else i.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&i.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let K=0;K<x.__webglColorRenderbuffer.length;K++)x.__webglColorRenderbuffer[K]&&i.deleteRenderbuffer(x.__webglColorRenderbuffer[K]);x.__webglDepthRenderbuffer&&i.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let et=T.textures;for(let K=0,at=et.length;K<at;K++){let ct=n.get(et[K]);ct.__webglTexture&&(i.deleteTexture(ct.__webglTexture),a.memory.textures--),n.remove(et[K])}n.remove(T)}let W=0;function tt(){W=0}function ft(){return W}function mt(T){W=T}function Wt(){let T=W;return T>=s.maxTextures&&Ot("WebGLTextures: Trying to use "+(T+1)+" texture units while this GPU supports only "+s.maxTextures),W+=1,T}function q(T){let x=[];return x.push(T.wrapS),x.push(T.wrapT),x.push(T.wrapR||0),x.push(T.magFilter),x.push(T.minFilter),x.push(T.anisotropy),x.push(T.internalFormat),x.push(T.format),x.push(T.type),x.push(T.generateMipmaps),x.push(T.mipmapsAutoUpdate),x.push(T.premultiplyAlpha),x.push(T.flipY),x.push(T.unpackAlignment),x.push(T.colorSpace),x.join()}function st(T,x){let B=n.get(T);if(T.isVideoTexture&&Te(T),T.isRenderTargetTexture===!1&&T.isExternalTexture!==!0&&T.version>0&&B.__version!==T.version){let et=T.image;if(et===null)Ot("WebGLRenderer: Texture marked for update but no image data found.");else if(et.complete===!1)Ot("WebGLRenderer: Texture marked for update but image is incomplete");else{ye(B,T,x);return}}else T.isExternalTexture&&(B.__webglTexture=T.sourceTexture?T.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+x)}function gt(T,x){let B=n.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&B.__version!==T.version){ye(B,T,x);return}else T.isExternalTexture&&(B.__webglTexture=T.sourceTexture?T.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+x)}function It(T,x){let B=n.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&B.__version!==T.version){ye(B,T,x);return}e.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+x)}function _t(T,x){let B=n.get(T);if(T.version>0&&B.__version!==T.version){nn(B,T,x);return}e.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+x)}let Ct={[Ma]:i.REPEAT,[Pn]:i.CLAMP_TO_EDGE,[Sa]:i.MIRRORED_REPEAT},de={[xe]:i.NEAREST,[to]:i.NEAREST_MIPMAP_NEAREST,[uc]:i.NEAREST_MIPMAP_LINEAR,[He]:i.LINEAR,[zu]:i.LINEAR_MIPMAP_NEAREST,[Vi]:i.LINEAR_MIPMAP_LINEAR},Lt={[Wu]:i.NEVER,[vc]:i.ALWAYS,[$u]:i.LESS,[xc]:i.LEQUAL,[Xu]:i.EQUAL,[yc]:i.GEQUAL,[qu]:i.GREATER,[Yu]:i.NOTEQUAL};function ne(T,x){let B=x.magFilter,et=x.minFilter;if(x.type===Xe&&x.format!==Fn&&x.format!==zn&&t.has("OES_texture_float_linear")===!1&&((B!==xe||et!==xe&&et!==to)&&cn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),B=xe,et=et!==xe&&et!==He&&x.mipmaps.length>0?to:xe),i.texParameteri(T,i.TEXTURE_WRAP_S,Ct[x.wrapS]),i.texParameteri(T,i.TEXTURE_WRAP_T,Ct[x.wrapT]),(T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY)&&i.texParameteri(T,i.TEXTURE_WRAP_R,Ct[x.wrapR]),i.texParameteri(T,i.TEXTURE_MAG_FILTER,de[B]),i.texParameteri(T,i.TEXTURE_MIN_FILTER,de[et]),x.compareFunction&&(i.texParameteri(T,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(T,i.TEXTURE_COMPARE_FUNC,Lt[x.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===xe||x.minFilter!==uc&&x.minFilter!==Vi||x.type===Xe&&t.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){let K=t.get("EXT_texture_filter_anisotropic");i.texParameterf(T,K.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function fe(T,x){let B=!1;T.__webglInit===void 0&&(T.__webglInit=!0,x.addEventListener("dispose",N),I(x));let et=x.source,K=d.get(et);K===void 0&&(K={},d.set(et,K));let at=q(x);if(at!==T.__cacheKey){K[at]===void 0&&(K[at]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,B=!0),K[at].usedTimes++;let ct=K[T.__cacheKey];ct!==void 0&&(K[T.__cacheKey].usedTimes--,ct.usedTimes===0&&G(x)),T.__cacheKey=at,T.__webglTexture=K[at].texture}return B}function Kt(T,x,B){return Math.floor(Math.floor(T/B)/x)}function Ie(T,x,B,et){let at=T.updateRanges;if(at.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,x.width,x.height,B,et,x.data);else{at.sort((bt,R)=>bt.start-R.start);let ct=0;for(let bt=1;bt<at.length;bt++){let R=at[ct],X=at[bt],nt=R.start+R.count,rt=Kt(X.start,x.width,4),pt=Kt(R.start,x.width,4);X.start<=nt+1&&rt===pt&&Kt(X.start+X.count-1,x.width,4)===rt?R.count=Math.max(R.count,X.start+X.count-R.start):(++ct,at[ct]=X)}at.length=ct+1;let Y=e.getParameter(i.UNPACK_ROW_LENGTH),Z=e.getParameter(i.UNPACK_SKIP_PIXELS),ot=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,x.width);for(let bt=0,R=at.length;bt<R;bt++){let X=at[bt],nt=Math.floor(X.start/4),rt=Math.ceil(X.count/4),pt=nt%x.width,xt=Math.floor(nt/x.width),Nt=rt,it=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,pt),e.pixelStorei(i.UNPACK_SKIP_ROWS,xt),e.texSubImage2D(i.TEXTURE_2D,0,pt,xt,Nt,it,B,et,x.data)}T.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,Y),e.pixelStorei(i.UNPACK_SKIP_PIXELS,Z),e.pixelStorei(i.UNPACK_SKIP_ROWS,ot)}}function ye(T,x,B){let et=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(et=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&(et=i.TEXTURE_3D);let K=fe(T,x),at=x.source;e.bindTexture(et,T.__webglTexture,i.TEXTURE0+B);let ct=n.get(at);if(at.version!==ct.__version||K===!0){if(e.activeTexture(i.TEXTURE0+B),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){let it=Qt.getPrimaries(Qt.workingColorSpace),$t=x.colorSpace===ri?null:Qt.getPrimaries(x.colorSpace),Et=x.colorSpace===ri||it===$t?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Et)}e.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment);let Z=M(x.image,!1,s.maxTextureSize);Z=Dt(x,Z);let ot=r.convert(x.format,x.colorSpace),bt=r.convert(x.type),R=S(x.internalFormat,ot,bt,x.normalized,x.colorSpace,x.isVideoTexture);ne(et,x);let X,nt=x.mipmaps,rt=x.isVideoTexture!==!0,pt=ct.__version===void 0||K===!0,xt=at.dataReady,Nt=b(x,Z);if(x.isDepthTexture)R=m(x.format===zn,x.type),pt&&(rt?e.texStorage2D(i.TEXTURE_2D,1,R,Z.width,Z.height):e.texImage2D(i.TEXTURE_2D,0,R,Z.width,Z.height,0,ot,bt,null));else if(x.isDataTexture)if(nt.length>0){rt&&pt&&e.texStorage2D(i.TEXTURE_2D,Nt,R,nt[0].width,nt[0].height);for(let it=0,$t=nt.length;it<$t;it++)X=nt[it],rt?xt&&e.texSubImage2D(i.TEXTURE_2D,it,0,0,X.width,X.height,ot,bt,X.data):e.texImage2D(i.TEXTURE_2D,it,R,X.width,X.height,0,ot,bt,X.data);x.generateMipmaps=!1}else rt?(pt&&e.texStorage2D(i.TEXTURE_2D,Nt,R,Z.width,Z.height),xt&&Ie(x,Z,ot,bt)):e.texImage2D(i.TEXTURE_2D,0,R,Z.width,Z.height,0,ot,bt,Z.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){rt&&pt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Nt,R,nt[0].width,nt[0].height,Z.depth);for(let it=0,$t=nt.length;it<$t;it++)if(X=nt[it],x.format!==bn)if(ot!==null)if(rt){if(xt)if(x.layerUpdates.size>0){let Et=Cc(X.width,X.height,x.format,x.type);for(let yt of x.layerUpdates){let Xt=X.data.subarray(yt*Et/X.data.BYTES_PER_ELEMENT,(yt+1)*Et/X.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,it,0,0,yt,X.width,X.height,1,ot,Xt)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,it,0,0,0,X.width,X.height,Z.depth,ot,X.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,it,R,X.width,X.height,Z.depth,0,X.data,0,0);else Ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else rt?xt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,it,0,0,0,X.width,X.height,Z.depth,ot,bt,X.data):e.texImage3D(i.TEXTURE_2D_ARRAY,it,R,X.width,X.height,Z.depth,0,ot,bt,X.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{rt&&pt&&e.texStorage2D(i.TEXTURE_2D,Nt,R,nt[0].width,nt[0].height);for(let it=0,$t=nt.length;it<$t;it++)X=nt[it],x.format!==bn?ot!==null?rt?xt&&e.compressedTexSubImage2D(i.TEXTURE_2D,it,0,0,X.width,X.height,ot,X.data):e.compressedTexImage2D(i.TEXTURE_2D,it,R,X.width,X.height,0,X.data):Ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):rt?xt&&e.texSubImage2D(i.TEXTURE_2D,it,0,0,X.width,X.height,ot,bt,X.data):e.texImage2D(i.TEXTURE_2D,it,R,X.width,X.height,0,ot,bt,X.data)}else if(x.isDataArrayTexture)if(rt){if(pt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Nt,R,Z.width,Z.height,Z.depth),xt)if(x.layerUpdates.size>0){let it=Cc(Z.width,Z.height,x.format,x.type);for(let $t of x.layerUpdates){let Et=Z.data.subarray($t*it/Z.data.BYTES_PER_ELEMENT,($t+1)*it/Z.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,$t,Z.width,Z.height,1,ot,bt,Et)}x.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,ot,bt,Z.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,R,Z.width,Z.height,Z.depth,0,ot,bt,Z.data);else if(x.isData3DTexture)rt?(pt&&e.texStorage3D(i.TEXTURE_3D,Nt,R,Z.width,Z.height,Z.depth),xt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,ot,bt,Z.data)):e.texImage3D(i.TEXTURE_3D,0,R,Z.width,Z.height,Z.depth,0,ot,bt,Z.data);else if(x.isFramebufferTexture){if(pt)if(rt)e.texStorage2D(i.TEXTURE_2D,Nt,R,Z.width,Z.height);else{let it=Z.width,$t=Z.height;for(let Et=0;Et<Nt;Et++)e.texImage2D(i.TEXTURE_2D,Et,R,it,$t,0,ot,bt,null),it>>=1,$t>>=1}}else if(x.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let it=i.canvas;if(it.getAttribute("content")!=="drawable"&&it.setAttribute("content","drawable"),Z.hasAttribute("drawable")||Z.setAttribute("drawable",""),Z.parentNode!==it){it.appendChild(Z),f.add(x),it.onpaint=Xt=>{let be=Xt.changedElements;for(let pn of f)be.includes(pn.image)&&(pn.needsUpdate=!0)},it.requestPaint();return}let $t;try{$t=it.getElementImageDefaultSize(Z)}catch(Xt){if(Xt.name!=="InvalidStateError")throw Xt;it.requestPaint();return}let Et=Math.ceil($t.width),yt=Math.ceil($t.height);if(Et===0||yt===0)return;(pt||T.__width!==Et||T.__height!==yt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Et,yt,0,i.RGBA,i.UNSIGNED_BYTE,null),T.__width=Et,T.__height=yt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,Z,{width:Et,height:yt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(nt.length>0){if(rt&&pt){let it=Ht(nt[0]);e.texStorage2D(i.TEXTURE_2D,Nt,R,it.width,it.height)}for(let it=0,$t=nt.length;it<$t;it++)X=nt[it],rt?xt&&e.texSubImage2D(i.TEXTURE_2D,it,0,0,ot,bt,X):e.texImage2D(i.TEXTURE_2D,it,R,ot,bt,X);x.generateMipmaps=!1}else if(rt){if(pt){let it=Ht(Z);e.texStorage2D(i.TEXTURE_2D,Nt,R,it.width,it.height)}xt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,ot,bt,Z)}else e.texImage2D(i.TEXTURE_2D,0,R,ot,bt,Z);E(x)&&x.mipmapsAutoUpdate===!0&&w(et),ct.__version=at.version,x.onUpdate&&x.onUpdate(x)}T.__version=x.version}function nn(T,x,B){if(x.image.length!==6)return;let et=fe(T,x),K=x.source;e.bindTexture(i.TEXTURE_CUBE_MAP,T.__webglTexture,i.TEXTURE0+B);let at=n.get(K);if(K.version!==at.__version||et===!0){e.activeTexture(i.TEXTURE0+B);let ct=Qt.getPrimaries(Qt.workingColorSpace),Y=x.colorSpace===ri?null:Qt.getPrimaries(x.colorSpace),Z=x.colorSpace===ri||ct===Y?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);let ot=x.isCompressedTexture||x.image[0].isCompressedTexture,bt=x.image[0]&&x.image[0].isDataTexture,R=[];for(let yt=0;yt<6;yt++)!ot&&!bt?R[yt]=M(x.image[yt],!0,s.maxCubemapSize):R[yt]=bt?x.image[yt].image:x.image[yt],R[yt]=Dt(x,R[yt]);let X=R[0],nt=r.convert(x.format,x.colorSpace),rt=r.convert(x.type),pt=S(x.internalFormat,nt,rt,x.normalized,x.colorSpace),xt=x.isVideoTexture!==!0,Nt=at.__version===void 0||et===!0,it=K.dataReady,$t=b(x,X);ne(i.TEXTURE_CUBE_MAP,x);let Et;if(x.isDepthTexture){if(pt=m(x.format===zn,x.type),Nt)if(xt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,pt,X.width,X.height);else for(let yt=0;yt<6;yt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,pt,X.width,X.height,0,nt,rt,null)}else if(ot){xt&&Nt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,$t,pt,X.width,X.height);for(let yt=0;yt<6;yt++){Et=R[yt].mipmaps;for(let Xt=0;Xt<Et.length;Xt++){let be=Et[Xt];x.format!==bn?nt!==null?xt?it&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Xt,0,0,be.width,be.height,nt,be.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Xt,pt,be.width,be.height,0,be.data):Ot("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):xt?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Xt,0,0,be.width,be.height,nt,rt,be.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Xt,pt,be.width,be.height,0,nt,rt,be.data)}}}else{if(Et=x.mipmaps,xt&&Nt){Et.length>0&&$t++;let yt=Ht(R[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,$t,pt,yt.width,yt.height)}for(let yt=0;yt<6;yt++)if(bt){xt?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,R[yt].width,R[yt].height,nt,rt,R[yt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,pt,R[yt].width,R[yt].height,0,nt,rt,R[yt].data);for(let Xt=0;Xt<Et.length;Xt++){let pn=Et[Xt].image[yt].image;xt?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Xt+1,0,0,pn.width,pn.height,nt,rt,pn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Xt+1,pt,pn.width,pn.height,0,nt,rt,pn.data)}}else{xt?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,0,0,nt,rt,R[yt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,0,pt,nt,rt,R[yt]);for(let Xt=0;Xt<Et.length;Xt++){let be=Et[Xt];xt?it&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Xt+1,0,0,nt,rt,be.image[yt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+yt,Xt+1,pt,nt,rt,be.image[yt])}}}E(x)&&x.mipmapsAutoUpdate===!0&&w(i.TEXTURE_CUBE_MAP),at.__version=K.version,x.onUpdate&&x.onUpdate(x)}T.__version=x.version}function pe(T,x,B,et,K,at){let ct=r.convert(B.format,B.colorSpace),Y=r.convert(B.type),Z=S(B.internalFormat,ct,Y,B.normalized,B.colorSpace),ot=n.get(x),bt=n.get(B);if(bt.__renderTarget=x,!ot.__hasExternalTextures){let R=Math.max(1,x.width>>at),X=Math.max(1,x.height>>at);K===i.TEXTURE_3D||K===i.TEXTURE_2D_ARRAY?e.texImage3D(K,at,Z,R,X,x.depth,0,ct,Y,null):e.texImage2D(K,at,Z,R,X,0,ct,Y,null)}e.bindFramebuffer(i.FRAMEBUFFER,T),lt(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,et,K,bt.__webglTexture,0,ge(x)):(K===i.TEXTURE_2D||K>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,et,K,bt.__webglTexture,at),e.bindFramebuffer(i.FRAMEBUFFER,null)}function fn(T,x,B){if(i.bindRenderbuffer(i.RENDERBUFFER,T),x.depthBuffer){let et=x.depthTexture,K=et&&et.isDepthTexture?et.type:null,at=m(x.stencilBuffer,K),ct=x.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;lt(x)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ge(x),at,x.width,x.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,ge(x),at,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,at,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ct,i.RENDERBUFFER,T)}else{let et=x.textures;for(let K=0;K<et.length;K++){let at=et[K],ct=r.convert(at.format,at.colorSpace),Y=r.convert(at.type),Z=S(at.internalFormat,ct,Y,at.normalized,at.colorSpace);lt(x)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ge(x),Z,x.width,x.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,ge(x),Z,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,Z,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Pe(T,x,B){let et=x.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,T),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let K=n.get(x.depthTexture);K.__renderTarget=x;let at=et?x.depthTexture.image[0]:x.depthTexture.image;(!K.__webglTexture||at.width!==x.width||at.height!==x.height)&&(at.width=x.width,at.height=x.height,x.depthTexture.needsUpdate=!0),et?_t(x.depthTexture,0):st(x.depthTexture,0);let ct=K.__webglTexture,Y=ge(x),Z=et?i.TEXTURE_CUBE_MAP_POSITIVE_X+B:i.TEXTURE_2D,ot=x.depthTexture.format===zn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(x.depthTexture.format===Fn)lt(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ot,Z,ct,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,ot,Z,ct,0);else if(x.depthTexture.format===zn)lt(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ot,Z,ct,0,Y):i.framebufferTexture2D(i.FRAMEBUFFER,ot,Z,ct,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Je(T){let x=n.get(T),B=T.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==T.depthTexture){let et=T.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),et){let K=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,et.removeEventListener("dispose",K)};et.addEventListener("dispose",K),x.__depthDisposeCallback=K}x.__boundDepthTexture=et}if(T.depthTexture&&!x.__autoAllocateDepthBuffer)if(B)for(let et=0;et<6;et++)Pe(x.__webglFramebuffer[et],T,et);else T.texture.mipmaps.length>0?Pe(x.__webglFramebuffer[0],T,0):Pe(x.__webglFramebuffer,T,0);else if(B){x.__webglDepthbuffer=[];for(let et=0;et<6;et++)if(e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[et]),x.__webglDepthbuffer[et]===void 0)x.__webglDepthbuffer[et]=i.createRenderbuffer(),fn(x.__webglDepthbuffer[et],T,!1);else{let K=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,at=x.__webglDepthbuffer[et];i.bindRenderbuffer(i.RENDERBUFFER,at),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,at)}}else if(T.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=i.createRenderbuffer(),fn(x.__webglDepthbuffer,T,!1);else{let K=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,at=x.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,at),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,at)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function sn(T,x,B){let et=n.get(T);x!==void 0&&pe(et.__webglFramebuffer,T,T.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&Je(T)}function rn(T){let x=T.texture,B=n.get(T),et=n.get(x);T.addEventListener("dispose",U),I(T);let K=T.textures,at=T.isWebGLCubeRenderTarget===!0,ct=K.length>1;if(ct||(et.__webglTexture===void 0&&(et.__webglTexture=i.createTexture()),et.__version=x.version,a.memory.textures++),at){B.__webglFramebuffer=[];for(let Y=0;Y<6;Y++)if(x.mipmaps.length>0){B.__webglFramebuffer[Y]=[];for(let Z=0;Z<x.mipmaps.length;Z++)B.__webglFramebuffer[Y][Z]=i.createFramebuffer()}else B.__webglFramebuffer[Y]=i.createFramebuffer()}else{if(x.mipmaps.length>0){B.__webglFramebuffer=[];for(let Y=0;Y<x.mipmaps.length;Y++)B.__webglFramebuffer[Y]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(ct)for(let Y=0,Z=K.length;Y<Z;Y++){let ot=n.get(K[Y]);ot.__webglTexture===void 0&&(ot.__webglTexture=i.createTexture(),a.memory.textures++)}if(T.samples>0&&lt(T)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let Y=0;Y<K.length;Y++){let Z=K[Y];B.__webglColorRenderbuffer[Y]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[Y]);let ot=r.convert(Z.format,Z.colorSpace),bt=r.convert(Z.type),R=S(Z.internalFormat,ot,bt,Z.normalized,Z.colorSpace,T.isXRRenderTarget===!0),X=ge(T);i.renderbufferStorageMultisample(i.RENDERBUFFER,X,R,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Y,i.RENDERBUFFER,B.__webglColorRenderbuffer[Y])}i.bindRenderbuffer(i.RENDERBUFFER,null),T.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),fn(B.__webglDepthRenderbuffer,T,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(at){e.bindTexture(i.TEXTURE_CUBE_MAP,et.__webglTexture),ne(i.TEXTURE_CUBE_MAP,x);for(let Y=0;Y<6;Y++)if(x.mipmaps.length>0)for(let Z=0;Z<x.mipmaps.length;Z++)pe(B.__webglFramebuffer[Y][Z],T,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,Z);else pe(B.__webglFramebuffer[Y],T,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0);E(x)?w(i.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),e.unbindTexture()}else if(ct){for(let Y=0,Z=K.length;Y<Z;Y++){let ot=K[Y],bt=n.get(ot),R=i.TEXTURE_2D;(T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(R=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(R,bt.__webglTexture),ne(R,ot),pe(B.__webglFramebuffer,T,ot,i.COLOR_ATTACHMENT0+Y,R,0),E(ot)&&w(R)}e.unbindTexture()}else{let Y=i.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(Y=T.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(Y,et.__webglTexture),ne(Y,x),x.mipmaps.length>0)for(let Z=0;Z<x.mipmaps.length;Z++)pe(B.__webglFramebuffer[Z],T,x,i.COLOR_ATTACHMENT0,Y,Z);else pe(B.__webglFramebuffer,T,x,i.COLOR_ATTACHMENT0,Y,0);E(x)?w(Y):x.mipmaps.length>0&&i.texParameteri(Y,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),e.unbindTexture()}T.depthBuffer&&Je(T)}function F(T){let x=T.textures;for(let B=0,et=x.length;B<et;B++){let K=x[B];if(E(K)&&K.mipmapsAutoUpdate===!0){let at=A(T),ct=n.get(K).__webglTexture;e.bindTexture(at,ct),w(at),e.unbindTexture()}}}let an=[];function me(T){if(T.samples>0){if(lt(T)===!1){let x=T.textures,B=T.width,et=T.height,K=i.COLOR_BUFFER_BIT,at=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ct=n.get(T),Y=x.length>1;if(Y)for(let ot=0;ot<x.length;ot++)e.bindFramebuffer(i.FRAMEBUFFER,ct.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ot,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,ct.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ot,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,ct.__webglMultisampledFramebuffer),T.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ct.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ct.__webglFramebuffer);for(let ot=0;ot<x.length;ot++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(K|=i.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(K|=i.STENCIL_BUFFER_BIT)),Y){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ct.__webglColorRenderbuffer[ot]);let bt=n.get(x[ot]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,bt,0)}i.blitFramebuffer(0,0,B,et,0,0,B,et,K,i.NEAREST),c===!0&&(an.length=0,an.push(i.COLOR_ATTACHMENT0+ot),T.depthBuffer&&T.storeMultisampledDepthBuffer===!1&&an.push(at),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,an))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Y)for(let ot=0;ot<x.length;ot++){e.bindFramebuffer(i.FRAMEBUFFER,ct.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ot,i.RENDERBUFFER,ct.__webglColorRenderbuffer[ot]);let bt=n.get(x[ot]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,ct.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ot,i.TEXTURE_2D,bt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ct.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.storeMultisampledDepthBuffer===!1&&c){let x=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[x])}}}function ge(T){return Math.min(s.maxSamples,T.samples)}function lt(T){let x=n.get(T);return T.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function Te(T){let x=a.render.frame;h.get(T)!==x&&(h.set(T,x),T.update())}function Dt(T,x){let B=T.colorSpace,et=T.format,K=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||B!==Ws&&B!==ri&&(Qt.getTransfer(B)===se?(et!==bn||K!==Ye)&&Ot("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ut("WebGLTextures: Unsupported texture color space:",B)),x}function Ht(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(l.width=T.naturalWidth||T.width,l.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(l.width=T.displayWidth,l.height=T.displayHeight):(l.width=T.width,l.height=T.height),l}this.allocateTextureUnit=Wt,this.resetTextureUnits=tt,this.getTextureUnits=ft,this.setTextureUnits=mt,this.setTexture2D=st,this.setTexture2DArray=gt,this.setTexture3D=It,this.setTextureCube=_t,this.rebindTextures=sn,this.setupRenderTarget=rn,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=me,this.setupDepthRenderbuffer=Je,this.setupFrameBufferTexture=pe,this.useMultisampledRTT=lt,this.dispose=V}function Fx(i,t){function e(n,s=ri){let r,a=Qt.getTransfer(s);if(n===Ye)return i.UNSIGNED_BYTE;if(n===no)return i.UNSIGNED_SHORT_4_4_4_4;if(n===io)return i.UNSIGNED_SHORT_5_5_5_1;if(n===pc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===mc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===dc)return i.BYTE;if(n===fc)return i.SHORT;if(n===As)return i.UNSIGNED_SHORT;if(n===eo)return i.INT;if(n===Mn)return i.UNSIGNED_INT;if(n===Xe)return i.FLOAT;if(n===Sn)return i.HALF_FLOAT;if(n===gc)return i.ALPHA;if(n===_c)return i.RGB;if(n===bn)return i.RGBA;if(n===Fn)return i.DEPTH_COMPONENT;if(n===zn)return i.DEPTH_STENCIL;if(n===so)return i.RED;if(n===ro)return i.RED_INTEGER;if(n===Ti)return i.RG;if(n===ao)return i.RG_INTEGER;if(n===oo)return i.RGBA_INTEGER;if(n===pr||n===mr||n===gr||n===_r)if(a===se)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===pr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===mr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===gr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===_r)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===pr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===mr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===gr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===_r)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===lo||n===co||n===ho||n===uo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===lo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===co)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ho)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===uo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===fo||n===po||n===mo||n===go||n===_o||n===xr||n===xo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===fo||n===po)return a===se?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===mo)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===go)return r.COMPRESSED_R11_EAC;if(n===_o)return r.COMPRESSED_SIGNED_R11_EAC;if(n===xr)return r.COMPRESSED_RG11_EAC;if(n===xo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===yo||n===vo||n===Mo||n===So||n===bo||n===wo||n===To||n===Ao||n===Eo||n===Co||n===Ro||n===Io||n===Po||n===Lo)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===yo)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===vo)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Mo)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===So)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===bo)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===wo)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===To)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ao)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Eo)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Co)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ro)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Io)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Po)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Lo)return a===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Fo||n===Do||n===No)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Fo)return a===se?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Do)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===No)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Uo||n===Oo||n===yr||n===Bo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Uo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Oo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===yr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Bo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Hi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var Dx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Nx=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Hc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Qs(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new On({vertexShader:Dx,fragmentShader:Nx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Me(new ki(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Wc=class extends Dn{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,f=null,u=null,d=null,p=null,v=typeof XRWebGLBinding<"u",g=new Hc,_={},M=e.getContextAttributes(),E=null,w=null,A=[],S=[],m=new St,b=null,I=null,C=new Ve;C.viewport=new oe;let N=new Ve;N.viewport=new oe;let U=[C,N],L=new ja,O=null,V=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let st=A[q];return st===void 0&&(st=new ps,A[q]=st),st.getTargetRaySpace()},this.getControllerGrip=function(q){let st=A[q];return st===void 0&&(st=new ps,A[q]=st),st.getGripSpace()},this.getHand=function(q){let st=A[q];return st===void 0&&(st=new ps,A[q]=st),st.getHandSpace()};function $(q){let st=S.indexOf(q.inputSource);if(st===-1)return;let gt=A[st];gt!==void 0&&(gt.update(q.inputSource,q.frame,l||a),gt.dispatchEvent({type:q.type,data:q.inputSource}))}function G(){s.removeEventListener("select",$),s.removeEventListener("selectstart",$),s.removeEventListener("selectend",$),s.removeEventListener("squeeze",$),s.removeEventListener("squeezestart",$),s.removeEventListener("squeezeend",$),s.removeEventListener("end",G),s.removeEventListener("inputsourceschange",Q);for(let q=0;q<A.length;q++){let st=S[q];st!==null&&(S[q]=null,A[q].disconnect(st))}O=null,V=null,g.reset();for(let q in _)delete _[q];if(t.setRenderTarget(E),d=null,u=null,f=null,s=null,w=null,Wt.stop(),n.isPresenting=!1,t.setPixelRatio(b),t.setSize(m.width,m.height,!1),I!==null){let q=I.camera;q.fov=I.fov,q.zoom=I.zoom,q.updateProjectionMatrix(),I=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&Ot("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&Ot("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(q){l=q},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return f===null&&v&&(f=new XRWebGLBinding(s,e)),f},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(E=t.getRenderTarget(),s.addEventListener("select",$),s.addEventListener("selectstart",$),s.addEventListener("selectend",$),s.addEventListener("squeeze",$),s.addEventListener("squeezestart",$),s.addEventListener("squeezeend",$),s.addEventListener("end",G),s.addEventListener("inputsourceschange",Q),M.xrCompatible!==!0&&await e.makeXRCompatible(),b=t.getPixelRatio(),t.getSize(m),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let gt=null,It=null,_t=null;M.depth&&(_t=M.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,gt=M.stencil?zn:Fn,It=M.stencil?Hi:Mn);let Ct={colorFormat:e.RGBA8,depthFormat:_t,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(Ct),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),w=new tn(u.textureWidth,u.textureHeight,{format:bn,type:Ye,depthTexture:new ei(u.textureWidth,u.textureHeight,It,void 0,void 0,void 0,void 0,void 0,void 0,gt),stencilBuffer:M.stencil,colorSpace:t.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let gt={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,gt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),w=new tn(d.framebufferWidth,d.framebufferHeight,{format:bn,type:Ye,colorSpace:t.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Wt.setContext(s),Wt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function Q(q){for(let st=0;st<q.removed.length;st++){let gt=q.removed[st],It=S.indexOf(gt);It>=0&&(S[It]=null,A[It].disconnect(gt))}for(let st=0;st<q.added.length;st++){let gt=q.added[st],It=S.indexOf(gt);if(It===-1){for(let Ct=0;Ct<A.length;Ct++)if(Ct>=S.length){S.push(gt),It=Ct;break}else if(S[Ct]===null){S[Ct]=gt,It=Ct;break}if(It===-1)break}let _t=A[It];_t&&_t.connect(gt)}}function W(q,st){st===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(st.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;let st=q.near,gt=q.far;g.texture!==null&&(g.depthNear>0&&(st=g.depthNear),g.depthFar>0&&(gt=g.depthFar)),L.near=N.near=C.near=st,L.far=N.far=C.far=gt,(O!==L.near||V!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),O=L.near,V=L.far),L.layers.mask=q.layers.mask|6,C.layers.mask=L.layers.mask&-5,N.layers.mask=L.layers.mask&-3;let It=q.parent,_t=L.cameras;W(L,It);for(let Ct=0;Ct<_t.length;Ct++)W(_t[Ct],It);L.projectionMatrix.copy(C.projectionMatrix),L.projectionMatrixInverse.copy(C.projectionMatrixInverse),I===null&&q.isPerspectiveCamera&&(I={camera:q,fov:q.fov,zoom:q.zoom}),tt(q,L,It)};function tt(q,st,gt){gt===null?q.matrix.copy(st.matrixWorld):(q.matrix.copy(gt.matrixWorld),q.matrix.invert(),q.matrix.multiply(st.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(st.projectionMatrix),q.projectionMatrixInverse.copy(st.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=wa*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(u===null&&d===null))return c},this.setFoveation=function(q){c=q,u!==null&&(u.fixedFoveation=q),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=q)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(L)},this.getCameraTexture=function(q){return _[q]};let ft=null;function mt(q,st){if(h=st.getViewerPose(l||a),p=st,h!==null){let gt=h.views;d!==null&&(t.setRenderTargetFramebuffer(w,d.framebuffer),t.setRenderTarget(w));let It=!1;gt.length!==L.cameras.length&&(L.cameras.length=0,It=!0);for(let Lt=0;Lt<gt.length;Lt++){let ne=gt[Lt],fe=null;if(d!==null)fe=d.getViewport(ne);else{let Ie=f.getViewSubImage(u,ne);fe=Ie.viewport,Lt===0&&(t.setRenderTargetTextures(w,Ie.colorTexture,Ie.depthStencilTexture),t.setRenderTarget(w))}let Kt=U[Lt];Kt===void 0&&(Kt=new Ve,Kt.layers.enable(Lt),Kt.viewport=new oe,U[Lt]=Kt),Kt.matrix.fromArray(ne.transform.matrix),Kt.matrix.decompose(Kt.position,Kt.quaternion,Kt.scale),Kt.projectionMatrix.fromArray(ne.projectionMatrix),Kt.projectionMatrixInverse.copy(Kt.projectionMatrix).invert(),Kt.viewport.set(fe.x,fe.y,fe.width,fe.height),Lt===0&&(L.matrix.copy(Kt.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),It===!0&&L.cameras.push(Kt)}let _t=s.enabledFeatures;if(_t&&_t.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){f=n.getBinding();let Lt=f.getDepthInformation(gt[0]);Lt&&Lt.isValid&&Lt.texture&&g.init(Lt,s.renderState)}if(_t&&_t.includes("camera-access")&&v){t.state.unbindTexture(),f=n.getBinding();for(let Lt=0;Lt<gt.length;Lt++){let ne=gt[Lt].camera;if(ne){let fe=_[ne];fe||(fe=new Qs,_[ne]=fe);let Kt=f.getCameraImage(ne);fe.sourceTexture=Kt}}}}for(let gt=0;gt<A.length;gt++){let It=S[gt],_t=A[gt];It!==null&&_t!==void 0&&_t.update(It,st,l||a)}ft&&ft(q,st),st.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:st}),p=null}let Wt=new Td;Wt.setAnimationLoop(mt),this.setAnimationLoop=function(q){ft=q},this.dispose=function(){}}},Ux=new re,Nd=new Gt;Nd.set(-1,0,0,0,1,0,0,0,1);function Ox(i,t){function e(g,_){g.matrixAutoUpdate===!0&&g.updateMatrix(),_.value.copy(g.matrix)}function n(g,_){_.color.getRGB(g.fogColor.value,Tc(i)),_.isFog?(g.fogNear.value=_.near,g.fogFar.value=_.far):_.isFogExp2&&(g.fogDensity.value=_.density)}function s(g,_,M,E,w){_.isNodeMaterial?_.uniformsNeedUpdate=!1:_.isMeshBasicMaterial?r(g,_):_.isMeshLambertMaterial?(r(g,_),_.envMap&&(g.envMapIntensity.value=_.envMapIntensity)):_.isMeshToonMaterial?(r(g,_),f(g,_)):_.isMeshPhongMaterial?(r(g,_),h(g,_),_.envMap&&(g.envMapIntensity.value=_.envMapIntensity)):_.isMeshStandardMaterial?(r(g,_),u(g,_),_.isMeshPhysicalMaterial&&d(g,_,w)):_.isMeshMatcapMaterial?(r(g,_),p(g,_)):_.isMeshDepthMaterial?r(g,_):_.isMeshDistanceMaterial?(r(g,_),v(g,_)):_.isMeshNormalMaterial?r(g,_):_.isLineBasicMaterial?(a(g,_),_.isLineDashedMaterial&&o(g,_)):_.isPointsMaterial?c(g,_,M,E):_.isSpriteMaterial?l(g,_):_.isShadowMaterial?(g.color.value.copy(_.color),g.opacity.value=_.opacity):_.isShaderMaterial&&(_.uniformsNeedUpdate=!1)}function r(g,_){g.opacity.value=_.opacity,_.color&&g.diffuse.value.copy(_.color),_.emissive&&g.emissive.value.copy(_.emissive).multiplyScalar(_.emissiveIntensity),_.map&&(g.map.value=_.map,e(_.map,g.mapTransform)),_.alphaMap&&(g.alphaMap.value=_.alphaMap,e(_.alphaMap,g.alphaMapTransform)),_.bumpMap&&(g.bumpMap.value=_.bumpMap,e(_.bumpMap,g.bumpMapTransform),g.bumpScale.value=_.bumpScale,_.side===Fe&&(g.bumpScale.value*=-1)),_.normalMap&&(g.normalMap.value=_.normalMap,e(_.normalMap,g.normalMapTransform),g.normalScale.value.copy(_.normalScale),_.side===Fe&&g.normalScale.value.negate()),_.displacementMap&&(g.displacementMap.value=_.displacementMap,e(_.displacementMap,g.displacementMapTransform),g.displacementScale.value=_.displacementScale,g.displacementBias.value=_.displacementBias),_.emissiveMap&&(g.emissiveMap.value=_.emissiveMap,e(_.emissiveMap,g.emissiveMapTransform)),_.specularMap&&(g.specularMap.value=_.specularMap,e(_.specularMap,g.specularMapTransform)),_.alphaTest>0&&(g.alphaTest.value=_.alphaTest);let M=t.get(_),E=M.envMap,w=M.envMapRotation;E&&(g.envMap.value=E,g.envMapRotation.value.setFromMatrix4(Ux.makeRotationFromEuler(w)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Nd),g.reflectivity.value=_.reflectivity,g.ior.value=_.ior,g.refractionRatio.value=_.refractionRatio),_.lightMap&&(g.lightMap.value=_.lightMap,g.lightMapIntensity.value=_.lightMapIntensity,e(_.lightMap,g.lightMapTransform)),_.aoMap&&(g.aoMap.value=_.aoMap,g.aoMapIntensity.value=_.aoMapIntensity,e(_.aoMap,g.aoMapTransform))}function a(g,_){g.diffuse.value.copy(_.color),g.opacity.value=_.opacity,_.map&&(g.map.value=_.map,e(_.map,g.mapTransform))}function o(g,_){g.dashSize.value=_.dashSize,g.totalSize.value=_.dashSize+_.gapSize,g.scale.value=_.scale}function c(g,_,M,E){g.diffuse.value.copy(_.color),g.opacity.value=_.opacity,g.size.value=_.size*M,g.scale.value=E*.5,_.map&&(g.map.value=_.map,e(_.map,g.uvTransform)),_.alphaMap&&(g.alphaMap.value=_.alphaMap,e(_.alphaMap,g.alphaMapTransform)),_.alphaTest>0&&(g.alphaTest.value=_.alphaTest)}function l(g,_){g.diffuse.value.copy(_.color),g.opacity.value=_.opacity,g.rotation.value=_.rotation,_.map&&(g.map.value=_.map,e(_.map,g.mapTransform)),_.alphaMap&&(g.alphaMap.value=_.alphaMap,e(_.alphaMap,g.alphaMapTransform)),_.alphaTest>0&&(g.alphaTest.value=_.alphaTest)}function h(g,_){g.specular.value.copy(_.specular),g.shininess.value=Math.max(_.shininess,1e-4)}function f(g,_){_.gradientMap&&(g.gradientMap.value=_.gradientMap)}function u(g,_){g.metalness.value=_.metalness,_.metalnessMap&&(g.metalnessMap.value=_.metalnessMap,e(_.metalnessMap,g.metalnessMapTransform)),g.roughness.value=_.roughness,_.roughnessMap&&(g.roughnessMap.value=_.roughnessMap,e(_.roughnessMap,g.roughnessMapTransform)),_.envMap&&(g.envMapIntensity.value=_.envMapIntensity)}function d(g,_,M){g.ior.value=_.ior,_.diffuseRoughness>0&&(g.diffuseRoughness.value=_.diffuseRoughness,_.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=_.diffuseRoughnessMap,e(_.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),_.sheen>0&&(g.sheenColor.value.copy(_.sheenColor).multiplyScalar(_.sheen),g.sheenRoughness.value=_.sheenRoughness,_.sheenColorMap&&(g.sheenColorMap.value=_.sheenColorMap,e(_.sheenColorMap,g.sheenColorMapTransform)),_.sheenRoughnessMap&&(g.sheenRoughnessMap.value=_.sheenRoughnessMap,e(_.sheenRoughnessMap,g.sheenRoughnessMapTransform))),_.clearcoat>0&&(g.clearcoat.value=_.clearcoat,g.clearcoatRoughness.value=_.clearcoatRoughness,_.clearcoatMap&&(g.clearcoatMap.value=_.clearcoatMap,e(_.clearcoatMap,g.clearcoatMapTransform)),_.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=_.clearcoatRoughnessMap,e(_.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),_.clearcoatNormalMap&&(g.clearcoatNormalMap.value=_.clearcoatNormalMap,e(_.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(_.clearcoatNormalScale),_.side===Fe&&g.clearcoatNormalScale.value.negate())),_.dispersion>0&&(g.dispersion.value=_.dispersion),_.retroreflectivity>0&&(g.retroreflectivity.value=_.retroreflectivity),_.iridescence>0&&(g.iridescence.value=_.iridescence,g.iridescenceIOR.value=_.iridescenceIOR,g.iridescenceThicknessMinimum.value=_.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=_.iridescenceThicknessMaximum,_.iridescenceMap&&(g.iridescenceMap.value=_.iridescenceMap,e(_.iridescenceMap,g.iridescenceMapTransform)),_.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=_.iridescenceThicknessMap,e(_.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),_.transmission>0&&(g.transmission.value=_.transmission,g.transmissionSamplerMap.value=M.texture,g.transmissionSamplerSize.value.set(M.width,M.height),_.transmissionMap&&(g.transmissionMap.value=_.transmissionMap,e(_.transmissionMap,g.transmissionMapTransform)),g.thickness.value=_.thickness,_.thicknessMap&&(g.thicknessMap.value=_.thicknessMap,e(_.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=_.attenuationDistance,g.attenuationColor.value.copy(_.attenuationColor)),_.anisotropy>0&&(g.anisotropyVector.value.set(_.anisotropy*Math.cos(_.anisotropyRotation),_.anisotropy*Math.sin(_.anisotropyRotation)),_.anisotropyMap&&(g.anisotropyMap.value=_.anisotropyMap,e(_.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=_.specularIntensity,g.specularColor.value.copy(_.specularColor),_.specularColorMap&&(g.specularColorMap.value=_.specularColorMap,e(_.specularColorMap,g.specularColorMapTransform)),_.specularIntensityMap&&(g.specularIntensityMap.value=_.specularIntensityMap,e(_.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,_){_.matcap&&(g.matcap.value=_.matcap)}function v(g,_){let M=t.get(_).light;g.referencePosition.value.setFromMatrixPosition(M.matrixWorld),g.nearDistance.value=M.shadow.camera.near,g.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Bx(i,t,e,n){let s={},r={};function a(M,E){let w=E.program;n.uniformBlockBinding(M,w,s[M.id])}function o(M,E){let w=s[M.id];w===void 0&&(p(M),w=c(M),s[M.id]=w,M.addEventListener("dispose",g));let A=E.program;n.updateUBOMapping(M,A);let S=t.render.frame;r[M.id]!==S&&(l(M),r[M.id]=S)}function c(M){let E=i.createBuffer(),w=M.__size,A=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,E),i.bufferData(i.UNIFORM_BUFFER,w,A),i.bindBuffer(i.UNIFORM_BUFFER,null),E}function l(M){let E=s[M.id],w=M.uniforms,A=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,E);for(let S=0,m=w.length;S<m;S++){let b=w[S];if(Array.isArray(b))for(let I=0,C=b.length;I<C;I++)h(b[I],S,I,A);else h(b,S,0,A)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(M,E,w,A){if(u(M,E,w,A)===!0){let S=M.__offset,m=M.value;if(Array.isArray(m)){let b=0;for(let I=0;I<m.length;I++){let C=m[I],N=v(C,!0);f(C,M.__data,b),b+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else f(m,M.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,S,M.__data)}}function f(M,E,w){typeof M=="number"||typeof M=="boolean"?E[w]=M:M.isMatrix3?(E[w]=M.elements[0],E[w+1]=M.elements[1],E[w+2]=M.elements[2],E[w+3]=0,E[w+4]=M.elements[3],E[w+5]=M.elements[4],E[w+6]=M.elements[5],E[w+7]=0,E[w+8]=M.elements[6],E[w+9]=M.elements[7],E[w+10]=M.elements[8],E[w+11]=0):ArrayBuffer.isView(M)?E.set(M.subarray(0,E.length-w),w):M.toArray(E,w)}function u(M,E,w,A){let S=M.value,m=E+"_"+w;if(Array.isArray(S)){A[m]===void 0&&(A[m]=[]);let b=A[m],I=!1;for(let C=0;C<S.length;C++)d(S[C],b,C)===!0&&(I=!0);return I}return d(S,A,m)}function d(M,E,w){if(E[w]===void 0)return typeof M=="number"||typeof M=="boolean"?E[w]=M:ArrayBuffer.isView(M)?E[w]=M.slice():E[w]=M.clone(),!0;{let A=E[w];if(typeof M=="number"||typeof M=="boolean"){if(A!==M)return E[w]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(A.equals(M)===!1)return A.copy(M),!0}}return!1}function p(M){let E=M.uniforms,w=0,A=16;for(let m=0,b=E.length;m<b;m++){let I=Array.isArray(E[m])?E[m]:[E[m]];for(let C=0,N=I.length;C<N;C++){let U=I[C],L=Array.isArray(U.value)?U.value:[U.value],O=Array.isArray(E[m])||Array.isArray(U.value),V=w;for(let G=0,Q=L.length;G<Q;G++){let W=L[G],tt=v(W,O),ft=w%A,mt=ft%tt.boundary,Wt=ft+mt;w+=mt,Wt!==0&&A-Wt<tt.storage&&(w+=A-Wt),G===0&&(V=w),w+=tt.storage}let $=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new $((w-V)/Float32Array.BYTES_PER_ELEMENT),U.__offset=V}}let S=w%A;return S>0&&(w+=A-S),M.__size=w,M.__cache={},this}function v(M,E){let w={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(w.boundary=4,w.storage=4):M.isVector2?(w.boundary=8,w.storage=8):M.isVector3||M.isColor?(w.boundary=16,w.storage=12):M.isVector4?(w.boundary=16,w.storage=16):M.isMatrix3?(w.boundary=16,w.storage=48):M.isMatrix4?(w.boundary=16,w.storage=64):M.isTexture?Ot("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(w.boundary=16,w.storage=M.byteLength):Ot("WebGLRenderer: Unsupported uniform value type.",M),E===!0&&(w.boundary=16,w.storage=Math.ceil(w.storage/16)*16),w}function g(M){let E=M.target;E.removeEventListener("dispose",g),i.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function _(){for(let M in s)i.deleteBuffer(s[M]);s={},r={}}return{bind:a,update:o,dispose:_}}var kx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Gn=null;function zx(){return Gn===null&&(Gn=new Js(kx,16,16,Ti,Sn),Gn.name="DFG_LUT",Gn.minFilter=He,Gn.magFilter=He,Gn.wrapS=Pn,Gn.wrapT=Pn,Gn.generateMipmaps=!1,Gn.needsUpdate=!0),Gn}var $o=class{constructor(t={}){let{canvas:e=Ju(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:d=Ye}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let v=d,g=new Set([oo,ao,ro]),_=new Set([Ye,Mn,As,Hi,no,io]),M=new Uint32Array(4),E=new Int32Array(4),w={textures:[],min:[],max:[],resolution:[],intensity:[]},A=null,S=null,m=[],b=[],I=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=kn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,N=!1,U=null,L=null,O=null,V=null;this._outputColorSpace=Le;let $=0,G=0,Q=null,W=-1,tt=null,ft=new oe,mt=new oe,Wt=null,q=new zt(0),st=0,gt=e.width,It=e.height,_t=1,Ct=null,de=null,Lt=new oe(0,0,gt,It),ne=new oe(0,0,gt,It),fe=!1,Kt=new yi,Ie=new Ra,ye=!1,nn=!1,pe=new re,fn=new D,Pe=new oe,Je={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},sn=!1;function rn(){return Q===null?_t:1}let F=n;function an(y,P){return e.getContext(y,P)}let me,ge,lt,Te,Dt,Ht,T,x,B,et,K,at,ct,Y,Z,ot,bt,R,X,nt,rt,pt,xt;try{let y={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",$t,!1),e.addEventListener("webglcontextrestored",Et,!1),e.addEventListener("webglcontextcreationerror",yt,!1),F===null){let P="webgl2";if(F=an(P,y),F===null)throw an(P)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Nt()}catch(y){throw e.removeEventListener("webglcontextlost",$t,!1),e.removeEventListener("webglcontextrestored",Et,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),Ut("WebGLRenderer: "+y.message),y}function Nt(){me=new K0(F),me.init(),rt=new Fx(F,me),ge=new z0(F,me,t,rt),lt=new Px(F,me),ge.reversedDepthBuffer&&u&&lt.buffers.depth.setReversed(!0),L=F.createFramebuffer(),O=F.createFramebuffer(),V=F.createFramebuffer(),Te=new t_(F),Dt=new _x,Ht=new Lx(F,me,lt,Dt,ge,rt,Te),T=new J0(C),x=new Qp(F),pt=new B0(F,x),B=new j0(F,x,Te,pt),et=new n_(F,B,x,pt,Te),R=new e_(F,ge,Ht),Z=new G0(Dt),K=new gx(C,T,me,ge,pt,Z),at=new Ox(C,Dt),ct=new yx,Y=new Tx(me),bt=new O0(C,T,lt,et,p,c),ot=new Ix(C,et,ge),xt=new Bx(F,Te,ge,lt),X=new k0(F,me,Te),nt=new Q0(F,me,Te),Te.programs=K.programs,C.capabilities=ge,C.extensions=me,C.properties=Dt,C.renderLists=ct,C.shadowMap=ot,C.state=lt,C.info=Te}v!==Ye&&(I=new s_(v,e.width,e.height,o,s,r));let it=new Wc(C,F);this.xr=it,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let y=me.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){let y=me.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return _t},this.setPixelRatio=function(y){y===void 0||y===_t||(_t=y,this.setSize(gt,It,!1))},this.getSize=function(y){return y.set(gt,It)},this.setSize=function(y,P,H=!0){if(it.isPresenting){Ot("WebGLRenderer: Can't change size while VR device is presenting.");return}gt=y,It=P,e.width=Math.floor(y*_t),e.height=Math.floor(P*_t),H===!0&&(e.style.width=y+"px",e.style.height=P+"px"),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,y,P)},this.getDrawingBufferSize=function(y){return y.set(gt*_t,It*_t).floor()},this.setDrawingBufferSize=function(y,P,H){gt=y,It=P,_t=H,e.width=Math.floor(y*H),e.height=Math.floor(P*H),I!==null&&I.setSize(e.width,e.height),this.setViewport(0,0,y,P)},this.setEffects=function(y){if(v===Ye){Ut("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(y){for(let P=0;P<y.length;P++)if(y[P].isOutputPass===!0){Ot("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(y||[])},this.getCurrentViewport=function(y){return y.copy(ft)},this.getViewport=function(y){return y.copy(Lt)},this.setViewport=function(y,P,H,k){y.isVector4?Lt.set(y.x,y.y,y.z,y.w):Lt.set(y,P,H,k),lt.viewport(ft.copy(Lt).multiplyScalar(rn()).round())},this.getScissor=function(y){return y.copy(ne)},this.setScissor=function(y,P,H,k){y.isVector4?ne.set(y.x,y.y,y.z,y.w):ne.set(y,P,H,k),lt.scissor(mt.copy(ne).multiplyScalar(rn()).round())},this.getScissorTest=function(){return fe},this.setScissorTest=function(y){lt.setScissorTest(fe=y)},this.setOpaqueSort=function(y){Ct=y},this.setTransparentSort=function(y){de=y},this.getClearColor=function(y){return y.copy(bt.getClearColor())},this.setClearColor=function(){bt.setClearColor(...arguments)},this.getClearAlpha=function(){return bt.getClearAlpha()},this.setClearAlpha=function(){bt.setClearAlpha(...arguments)},this.clear=function(y=!0,P=!0,H=!0){let k=0;if(y){let z=!1;if(Q!==null){let ht=Q.texture.format;z=g.has(ht)}if(z){let ht=Q.texture.type,wt=_.has(ht),ut=bt.getClearColor(),Mt=bt.getClearAlpha(),Pt=ut.r,kt=ut.g,jt=ut.b;wt?(M[0]=Pt,M[1]=kt,M[2]=jt,M[3]=Mt,F.clearBufferuiv(F.COLOR,0,M)):(E[0]=Pt,E[1]=kt,E[2]=jt,E[3]=Mt,F.clearBufferiv(F.COLOR,0,E))}else k|=F.COLOR_BUFFER_BIT}P&&(k|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),H&&(k|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k!==0&&F.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(y){y.setRenderer(this),U=y},this.dispose=function(){e.removeEventListener("webglcontextlost",$t,!1),e.removeEventListener("webglcontextrestored",Et,!1),e.removeEventListener("webglcontextcreationerror",yt,!1),I!==null&&I.dispose(),bt.dispose(),ct.dispose(),Y.dispose(),Ht.dispose(),Dt.dispose(),T.dispose(),et.dispose(),B.dispose(),pt.dispose(),xt.dispose(),K.dispose(),it.dispose(),it.removeEventListener("sessionstart",Ih),it.removeEventListener("sessionend",Ph),Ii.stop()};function $t(y){y.preventDefault(),Sc("WebGLRenderer: Context Lost."),N=!0}function Et(){Sc("WebGLRenderer: Context Restored."),N=!1;let y=Te.autoReset,P=ot.enabled,H=ot.autoUpdate,k=ot.needsUpdate,z=ot.type;Nt(),Te.autoReset=y,ot.enabled=P,ot.autoUpdate=H,ot.needsUpdate=k,ot.type=z}function yt(y){Ut("WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function Xt(y){let P=y.target;P.removeEventListener("dispose",Xt),be(P)}function be(y){pn(y),Dt.remove(y)}function pn(y){let P=Dt.get(y).programs;P!==void 0&&(P.forEach(function(H){K.releaseProgram(H)}),(y.isShaderMaterial||y.isNodeMaterial)&&K.releaseShaderCache(y))}this.renderBufferDirect=function(y,P,H,k,z,ht){P===null&&(P=Je);let wt=z.isMesh&&z.matrixWorld.determinantAffine()<0,ut=qf(y,P,H,k,z);lt.setMaterial(k,wt);let Mt=H.index,Pt=1;if(k.wireframe===!0){if(Mt=B.getWireframeAttribute(H),Mt===void 0)return;Pt=2}let kt=H.drawRange,jt=H.attributes.position,At=kt.start*Pt,Jt=(kt.start+kt.count)*Pt;ht!==null&&(At=Math.max(At,ht.start*Pt),Jt=Math.min(Jt,(ht.start+ht.count)*Pt)),Mt!==null?(At=Math.max(At,0),Jt=Math.min(Jt,Mt.count)):jt!=null&&(At=Math.max(At,0),Jt=Math.min(Jt,jt.count));let ve=Jt-At;if(ve<0||ve===1/0)return;pt.setup(z,k,ut,H,Mt);let le,ae=X;if(Mt!==null&&(le=x.get(Mt),ae=nt,ae.setIndex(le)),z.isMesh)k.wireframe===!0?(lt.setLineWidth(k.wireframeLinewidth*rn()),ae.setMode(F.LINES)):ae.setMode(F.TRIANGLES);else if(z.isLine){let Ne=k.linewidth;Ne===void 0&&(Ne=1),lt.setLineWidth(Ne*rn()),z.isLineSegments?ae.setMode(F.LINES):z.isLineLoop?ae.setMode(F.LINE_LOOP):ae.setMode(F.LINE_STRIP)}else z.isPoints?ae.setMode(F.POINTS):z.isSprite&&ae.setMode(F.TRIANGLES);if(z.isBatchedMesh)if(me.get("WEBGL_multi_draw"))ae.renderMultiDraw(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount);else{let Ne=z._multiDrawStarts,Tt=z._multiDrawCounts,Ge=z._multiDrawCount,ie=Mt?x.get(Mt).bytesPerElement:1,Pi=Dt.get(k).currentProgram.getUniforms();for(let Ue=0;Ue<Ge;Ue++)Pi.setValue(F,"_gl_DrawID",Ue),ae.render(Ne[Ue]/ie,Tt[Ue])}else if(z.isInstancedMesh)ae.renderInstances(At,ve,z.count);else if(H.isInstancedBufferGeometry){let Ne=H._maxInstanceCount!==void 0?H._maxInstanceCount:1/0,Tt=Math.min(H.instanceCount,Ne);ae.renderInstances(At,ve,Tt)}else ae.render(At,ve)};function Rh(y,P,H,k){U!==null&&y.isNodeMaterial&&U.setObject(k,y),ye===!0&&Z.setState(y,H,!1),y.transparent===!0&&y.side===Bn&&y.forceSinglePass===!1?(y.side=Fe,y.needsUpdate=!0,Fs(y,P,k),y.side=bi,y.needsUpdate=!0,Fs(y,P,k),y.side=Bn):Fs(y,P,k)}this.compile=function(y,P,H=null){H===null&&(H=y),U!==null&&U.renderStart(y,P,H),S=Y.get(H),S.init(P),b.push(S),H.traverseVisible(function(z){z.isLight&&z.layers.test(P.layers)&&(S.pushLight(z),z.castShadow&&S.pushShadow(z))}),y!==H&&y.traverseVisible(function(z){z.isLight&&z.layers.test(P.layers)&&(S.pushLight(z),z.castShadow&&S.pushShadow(z))}),S.setupLights(),U!==null&&U.updateLights(S.state.lightsArray),nn=this.localClippingEnabled,ye=Z.init(this.clippingPlanes,nn),ye===!0&&Z.setGlobalState(this.clippingPlanes,P),U!==null&&ot.render(S.state.shadowsArray,H,P);let k=new Set;return y.traverse(function(z){if(!(z.isMesh||z.isPoints||z.isLine||z.isSprite))return;let ht=z.material;if(ht)if(Array.isArray(ht))for(let wt=0;wt<ht.length;wt++){let ut=ht[wt];Rh(ut,H,P,z),k.add(ut)}else Rh(ht,H,P,z),k.add(ht)}),S=b.pop(),U!==null&&U.renderEnd(),k},this.compileAsync=function(y,P,H=null){let k=this.compile(y,P,H);return new Promise(z=>{function ht(){if(k.forEach(function(wt){let Mt=Dt.get(wt).currentProgram;(Mt===void 0||Mt.isReady())&&k.delete(wt)}),k.size===0){z(y);return}setTimeout(ht,10)}me.get("KHR_parallel_shader_compile")!==null?ht():setTimeout(ht,10)})};let ml=null;function $f(y){ml&&ml(y)}function Ih(){Ii.stop()}function Ph(){Ii.start()}let Ii=new Td;Ii.setAnimationLoop($f),typeof self<"u"&&Ii.setContext(self),this.setAnimationLoop=function(y){ml=y,it.setAnimationLoop(y),y===null?Ii.stop():Ii.start()},it.addEventListener("sessionstart",Ih),it.addEventListener("sessionend",Ph),this.render=function(y,P){if(P!==void 0&&P.isCamera!==!0){Ut("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;U!==null&&U.renderStart(y,P);let H=it.enabled===!0&&it.isPresenting===!0,k=I!==null&&(Q===null||H)&&I.begin(C,Q);if(y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),P.parent===null&&P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),it.enabled===!0&&it.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(it.cameraAutoUpdate===!0&&it.updateCamera(P),P=it.getCamera()),y.isScene===!0&&y.onBeforeRender(C,y,P,Q),S=Y.get(y,b.length),S.init(P),S.state.textureUnits=Ht.getTextureUnits(),b.push(S),pe.multiplyMatrices(P.projectionMatrix,P.matrixWorldInverse),P.isArrayCamera?Ie.setFromArrayCamera(P):Kt.setFromProjectionMatrix(pe,ln,P.reversedDepth),nn=this.localClippingEnabled,ye=Z.init(this.clippingPlanes,nn),A=ct.get(y,m.length),A.init(),m.push(A),this.info.render.frame++,it.enabled===!0&&it.isPresenting===!0){let wt=C.xr.getDepthSensingMesh();wt!==null&&gl(wt,P,-1/0,C.sortObjects)}gl(y,P,0,C.sortObjects),A.finish(),U!==null&&U.updateLights(S.state.lightsArray),C.sortObjects===!0&&A.sort(Ct,de),sn=it.enabled===!1||it.isPresenting===!1||it.hasDepthSensing()===!1,sn&&bt.addToRenderList(A,y),this.info.autoReset===!0&&this.info.reset(),ye===!0&&Z.beginShadows();let z=S.state.shadowsArray;if(ot.render(z,y,P),ye===!0&&Z.endShadows(),(k&&I.hasRenderPass())===!1){let wt=A.opaque,ut=A.transmissive;if(S.setupLights(),P.isArrayCamera){let Mt=P.cameras;if(ut.length>0)for(let Pt=0,kt=Mt.length;Pt<kt;Pt++){let jt=Mt[Pt];Fh(wt,ut,y,jt)}sn&&bt.render(y);for(let Pt=0,kt=Mt.length;Pt<kt;Pt++){let jt=Mt[Pt];Lh(A,y,jt,jt.viewport)}}else ut.length>0&&Fh(wt,ut,y,P),sn&&bt.render(y),Lh(A,y,P)}Q!==null&&G===0&&(Ht.updateMultisampleRenderTarget(Q),Ht.updateRenderTargetMipmap(Q)),k&&I.end(C),y.isScene===!0&&y.onAfterRender(C,y,P),pt.resetDefaultState(),W=-1,tt=null,b.pop(),b.length>0?(S=b[b.length-1],Ht.setTextureUnits(S.state.textureUnits),ye===!0&&Z.setGlobalState(C.clippingPlanes,S.state.camera)):S=null,m.pop(),m.length>0?A=m[m.length-1]:A=null,U!==null&&U.renderEnd()};function gl(y,P,H,k){if(y.visible===!1)return;if(y.layers.test(P.layers)){if(y.isGroup)H=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(P);else if(y.isLight)S.pushLight(y),y.castShadow&&S.pushShadow(y);else if(y.isSprite){let wt=P.isArrayCamera?Ie:Kt;if(!y.frustumCulled||y.intersectsFrustum(wt)){k&&Pe.setFromMatrixPosition(y.matrixWorld).applyMatrix4(pe);let ut=et.update(y),Mt=y.material;Mt.visible&&A.push(y,ut,Mt,H,Pe.z,null,P)}}else if(y.isMesh||y.isLine||y.isPoints){let wt=P.isArrayCamera?Ie:Kt;if(!y.frustumCulled||y.intersectsFrustum(wt)){let ut=et.update(y),Mt=y.material;if(k&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),Pe.copy(y.boundingSphere.center)):(ut.boundingSphere===null&&ut.computeBoundingSphere(),Pe.copy(ut.boundingSphere.center)),Pe.applyMatrix4(y.matrixWorld).applyMatrix4(pe)),Array.isArray(Mt)){let Pt=ut.groups;for(let kt=0,jt=Pt.length;kt<jt;kt++){let At=Pt[kt],Jt=Mt[At.materialIndex];Jt&&Jt.visible&&A.push(y,ut,Jt,H,Pe.z,At,P)}}else Mt.visible&&A.push(y,ut,Mt,H,Pe.z,null,P)}}}let ht=y.children;for(let wt=0,ut=ht.length;wt<ut;wt++)gl(ht[wt],P,H,k)}function Lh(y,P,H,k){let{opaque:z,transmissive:ht,transparent:wt}=y;S.setupLightsView(H),ye===!0&&Z.setGlobalState(C.clippingPlanes,H),k&&lt.viewport(ft.copy(k)),z.length>0&&Br(z,P,H),ht.length>0&&Br(ht,P,H),wt.length>0&&Br(wt,P,H),lt.buffers.depth.setTest(!0),lt.buffers.depth.setMask(!0),lt.buffers.color.setMask(!0),lt.setPolygonOffset(!1)}function Fh(y,P,H,k){if((H.isScene===!0?H.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[k.id]===void 0){let At=me.has("EXT_color_buffer_half_float")||me.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[k.id]=new tn(1,1,{generateMipmaps:!0,type:At?Sn:Ye,minFilter:Vi,samples:Math.max(4,ge.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Qt.workingColorSpace})}let ht=S.state.transmissionRenderTarget[k.id],wt=k.viewport||ft;ht.setSize(wt.z*C.transmissionResolutionScale,wt.w*C.transmissionResolutionScale);let ut=C.getRenderTarget(),Mt=C.getActiveCubeFace(),Pt=C.getActiveMipmapLevel();C.setRenderTarget(ht),C.getClearColor(q),st=C.getClearAlpha(),st<1&&C.setClearColor(16777215,.5),C.clear(),sn&&bt.render(H);let kt=C.toneMapping;C.toneMapping=kn;let jt=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),S.setupLightsView(k),ye===!0&&Z.setGlobalState(C.clippingPlanes,k),Br(y,H,k),Ht.updateMultisampleRenderTarget(ht),Ht.updateRenderTargetMipmap(ht),me.has("WEBGL_multisampled_render_to_texture")===!1){let At=!1;for(let Jt=0,ve=P.length;Jt<ve;Jt++){let le=P[Jt],{object:ae,geometry:Ne,material:Tt,group:Ge}=le;if(Tt.side===Bn&&ae.layers.test(k.layers)){let ie=Tt.side;Tt.side=Fe,Tt.needsUpdate=!0,Dh(ae,H,k,Ne,Tt,Ge),Tt.side=ie,Tt.needsUpdate=!0,At=!0}}At===!0&&(Ht.updateMultisampleRenderTarget(ht),Ht.updateRenderTargetMipmap(ht))}C.setRenderTarget(ut,Mt,Pt),C.setClearColor(q,st),jt!==void 0&&(k.viewport=jt),C.toneMapping=kt}function Br(y,P,H){let k=P.isScene===!0?P.overrideMaterial:null;for(let z=0,ht=y.length;z<ht;z++){let wt=y[z],{object:ut,geometry:Mt,group:Pt}=wt,kt=wt.material;kt.allowOverride===!0&&k!==null&&(kt=k),ut.layers.test(H.layers)&&Dh(ut,P,H,Mt,kt,Pt)}}function Dh(y,P,H,k,z,ht){U!==null&&z.isNodeMaterial&&U.setObject(y,z),y.onBeforeRender(C,P,H,k,z,ht),y.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),z.onBeforeRender(C,P,H,k,y,ht),z.transparent===!0&&z.side===Bn&&z.forceSinglePass===!1?(z.side=Fe,z.needsUpdate=!0,C.renderBufferDirect(H,P,k,z,y,ht),z.side=bi,z.needsUpdate=!0,C.renderBufferDirect(H,P,k,z,y,ht),z.side=Bn):C.renderBufferDirect(H,P,k,z,y,ht),y.onAfterRender(C,P,H,k,z,ht)}function Nh(y){let P=0;for(let H of y)H.texture!==null&&P++;return P}function Fs(y,P,H){P.isScene!==!0&&(P=Je);let k=Dt.get(y),z=S.state.lights,ht=S.state.shadowsArray,wt=z.state.version,ut=K.getParameters(y,z.state,ht,P,H,S.state.lightProbeGridArray),Mt=K.getProgramCacheKey(ut),Pt=k.programs;k.environment=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?P.environment:null,k.fog=P.fog;let kt=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap;k.envMap=T.get(y.envMap||k.environment,kt),k.envMapRotation=k.environment!==null&&y.envMap===null?P.environmentRotation:y.envMapRotation,Pt===void 0&&(y.addEventListener("dispose",Xt),Pt=new Map,k.programs=Pt,k.programVariants=new Map);let jt=Pt.get(Mt);if(jt!==void 0){if(k.currentProgram===jt&&k.lightsStateVersion===wt)return Oh(y,ut),jt}else ut.uniforms=K.getUniforms(y),U!==null&&y.isNodeMaterial&&U.build(y,H,ut),y.onBeforeCompile(ut,C),jt=K.acquireProgram(ut,Mt),Pt.set(Mt,jt),k.uniforms=ut.uniforms;let At=k.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(At.clippingPlanes=Z.uniform),Oh(y,ut),k.needsLights=Zf(y),k.lightsStateVersion=wt,k.needsLights&&(At.ambientLightColor.value=z.state.ambient,At.sunLights.value=z.state.sun,At.sunLightShadows.value=z.state.sunShadow,At.directionalLights.value=z.state.directional,At.directionalLightShadows.value=z.state.directionalShadow,At.spotLights.value=z.state.spot,At.spotLightShadows.value=z.state.spotShadow,At.rectAreaLights.value=z.state.rectArea,At.ltc_1.value=z.state.rectAreaLTC1,At.ltc_2.value=z.state.rectAreaLTC2,At.pointLights.value=z.state.point,At.pointLightShadows.value=z.state.pointShadow,At.hemisphereLights.value=z.state.hemi,At.sunShadowMatrix.value=z.state.sunShadowMatrix,At.sunShadowCascade.value=z.state.sunShadowCascade,At.directionalShadowMatrix.value=z.state.directionalShadowMatrix,At.spotLightMatrix.value=z.state.spotLightMatrix,At.spotLightMap.value=z.state.spotLightMap,At.pointShadowMatrix.value=z.state.pointShadowMatrix),k.numLightProbeGrids=Nh(S.state.lightProbeGridArray),k.currentProgram=jt,k.uniformsList=null,jt}function Xf(y,P,H,k,z){let ht=Dt.get(y),wt=ht.currentProgram.id+","+k+","+z,ut=ht.programVariants.get(wt);return ut===void 0?(ut=Fs(y,P,H),ht.programVariants.set(wt,ut)):(ht.currentProgram=ut,ht.uniformsList=null,ht.outputColorSpace=k,ht.toneMapping=z),ut}function Uh(y){if(y.uniformsList===null){let P=y.currentProgram.getUniforms();y.uniformsList=Es.seqWithValue(P.seq,y.uniforms)}return y.uniformsList}function Oh(y,P){let H=Dt.get(y);H.outputColorSpace=P.outputColorSpace,H.batching=P.batching,H.batchingColor=P.batchingColor,H.instancing=P.instancing,H.instancingColor=P.instancingColor,H.instancingMorph=P.instancingMorph,H.skinning=P.skinning,H.morphTargets=P.morphTargets,H.morphNormals=P.morphNormals,H.morphColors=P.morphColors,H.morphTargetsCount=P.morphTargetsCount,H.numClippingPlanes=P.numClippingPlanes,H.numIntersection=P.numClipIntersection,H.vertexAlphas=P.vertexAlphas,H.vertexTangents=P.vertexTangents,H.toneMapping=P.toneMapping}function qf(y,P,H,k,z){P.isScene!==!0&&(P=Je),Ht.resetTextureUnits();let ht=P.fog,wt=k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial?P.environment:null,ut=Q===null?C.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:Qt.workingColorSpace,Mt=k.isMeshStandardMaterial||k.isMeshLambertMaterial&&!k.envMap||k.isMeshPhongMaterial&&!k.envMap,Pt=T.get(k.envMap||wt,Mt),kt=k.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,jt=!!H.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),At=!!H.morphAttributes.position,Jt=!!H.morphAttributes.normal,ve=!!H.morphAttributes.color,le=kn;k.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(le=C.toneMapping);let ae=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,Ne=ae!==void 0?ae.length:0,Tt=Dt.get(k),Ge=S.state.lights;if(ye===!0&&(nn===!0||y!==tt)){let ce=y===tt&&k.id===W;Z.setState(k,y,ce)}let ie=!1,Pi=!1;k.version===Tt.__version?Tt.needsLights&&Tt.lightsStateVersion!==Ge.state.version||z.isBatchedMesh&&Tt.batching===!1||!z.isBatchedMesh&&Tt.batching===!0||z.isBatchedMesh&&Tt.batchingColor===!0&&z._colorsTexture===null||z.isBatchedMesh&&Tt.batchingColor===!1&&z._colorsTexture!==null||z.isInstancedMesh&&Tt.instancing===!1||!z.isInstancedMesh&&Tt.instancing===!0||z.isSkinnedMesh&&Tt.skinning===!1||!z.isSkinnedMesh&&Tt.skinning===!0||z.isInstancedMesh&&Tt.instancingColor===!0&&z.instanceColor===null||z.isInstancedMesh&&Tt.instancingColor===!1&&z.instanceColor!==null||z.isInstancedMesh&&Tt.instancingMorph===!0&&z.morphTexture===null||z.isInstancedMesh&&Tt.instancingMorph===!1&&z.morphTexture!==null||Tt.envMap!==Pt||k.fog===!0&&Tt.fog!==ht||Tt.numClippingPlanes!==void 0&&(Tt.numClippingPlanes!==Z.numPlanes||Tt.numIntersection!==Z.numIntersection)||Tt.vertexAlphas!==kt||Tt.vertexTangents!==jt||Tt.morphTargets!==At||Tt.morphNormals!==Jt||Tt.morphColors!==ve||Tt.morphTargetsCount!==Ne||Tt.numLightProbeGrids!==Nh(S.state.lightProbeGridArray)?ie=!0:(Tt.outputColorSpace!==ut||Tt.toneMapping!==le)&&(Pi=!0):(ie=!0,Tt.__version=k.version);let Ue=Tt.currentProgram;(ie===!0||Pi===!0)&&(Ue=Pi===!0?Xf(k,P,z,ut,le):Fs(k,P,z),U&&k.isNodeMaterial&&U.onUpdateProgram(k,Ue,Tt));let kr=!1,di=!1,Li=!1,te=Ue.getUniforms(),Re=Tt.uniforms;if(lt.useProgram(Ue.program)&&(kr=!0,di=!0,Li=!0),k.id!==W&&(W=k.id,di=!0),kr||tt!==y){lt.buffers.depth.getReversed()&&y.reversedDepth!==!0&&(y._reversedDepth=!0,y.updateProjectionMatrix()),te.setValue(F,"projectionMatrix",y.projectionMatrix),te.setValue(F,"viewMatrix",y.matrixWorldInverse);let Ae=te.map.cameraPosition;Ae!==void 0&&Ae.setValue(F,fn.setFromMatrixPosition(y.matrixWorld)),ge.logarithmicDepthBuffer&&te.setValue(F,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&te.setValue(F,"isOrthographic",y.isOrthographicCamera===!0),tt!==y&&(tt=y,di=!0,Li=!0)}if(Tt.needsLights&&(Ge.state.sunShadowMap.length>0&&te.setValue(F,"sunShadowMap",Ge.state.sunShadowMap,Ht),Ge.state.directionalShadowMap.length>0&&te.setValue(F,"directionalShadowMap",Ge.state.directionalShadowMap,Ht),Ge.state.spotShadowMap.length>0&&te.setValue(F,"spotShadowMap",Ge.state.spotShadowMap,Ht),Ge.state.pointShadowMap.length>0&&te.setValue(F,"pointShadowMap",Ge.state.pointShadowMap,Ht)),z.isSkinnedMesh){te.setOptional(F,z,"bindMatrix"),te.setOptional(F,z,"bindMatrixInverse");let ce=z.skeleton;ce&&(ce.boneTexture===null&&ce.computeBoneTexture(),te.setValue(F,"boneTexture",ce.boneTexture,Ht))}z.isBatchedMesh&&(te.setOptional(F,z,"batchingTexture"),te.setValue(F,"batchingTexture",z._matricesTexture,Ht),te.setOptional(F,z,"batchingIdTexture"),te.setValue(F,"batchingIdTexture",z._indirectTexture,Ht),te.setOptional(F,z,"batchingColorTexture"),z._colorsTexture!==null&&te.setValue(F,"batchingColorTexture",z._colorsTexture,Ht));let mn=H.morphAttributes;if((mn.position!==void 0||mn.normal!==void 0||mn.color!==void 0)&&R.update(z,H,Ue),(di||Tt.receiveShadow!==z.receiveShadow)&&(Tt.receiveShadow=z.receiveShadow,te.setValue(F,"receiveShadow",z.receiveShadow)),(k.isMeshStandardMaterial||k.isMeshLambertMaterial||k.isMeshPhongMaterial)&&k.envMap===null&&P.environment!==null&&(Re.envMapIntensity.value=P.environmentIntensity),Re.dfgLUT!==void 0&&(Re.dfgLUT.value=zx()),di){if(te.setValue(F,"toneMappingExposure",C.toneMappingExposure),Tt.needsLights&&Yf(Re,Li),ht&&k.fog===!0&&at.refreshFogUniforms(Re,ht),at.refreshMaterialUniforms(Re,k,_t,It,S.state.transmissionRenderTarget[y.id]),Tt.needsLights&&Tt.numLightProbeGrids>0){let ce=w,Ae=0;for(let Cn of S.state.lightProbeGridArray)Cn.texture!==null&&(ce.textures[Ae]=Cn.texture,ce.min[Ae]=Cn.boundingBox.min,ce.max[Ae]=Cn.boundingBox.max,ce.resolution[Ae]=Cn.resolution,ce.intensity[Ae]=Cn.intensity,Ae++);for(let Cn in ce)ce[Cn].length=Ae;Re.probesSH.value=ce.textures,Re.probesMin.value=ce.min,Re.probesMax.value=ce.max,Re.probesResolution.value=ce.resolution,Re.probesIntensity.value=ce.intensity}Es.upload(F,Uh(Tt),Re,Ht)}if(k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(Es.upload(F,Uh(Tt),Re,Ht),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&te.setValue(F,"center",z.center),te.setValue(F,"modelViewMatrix",z.modelViewMatrix),te.setValue(F,"normalMatrix",z.normalMatrix),te.setValue(F,"modelMatrix",z.matrixWorld),k.uniformsGroups!==void 0){let ce=k.uniformsGroups;for(let Ae=0,Cn=ce.length;Ae<Cn;Ae++){let kh=ce[Ae];xt.update(kh,Ue),xt.bind(kh,Ue)}}return Ue}function Yf(y,P){y.ambientLightColor.needsUpdate=P,y.sunLights.needsUpdate=P,y.sunLightShadows.needsUpdate=P,y.directionalLights.needsUpdate=P,y.directionalLightShadows.needsUpdate=P,y.pointLights.needsUpdate=P,y.pointLightShadows.needsUpdate=P,y.spotLights.needsUpdate=P,y.spotLightShadows.needsUpdate=P,y.rectAreaLights.needsUpdate=P,y.hemisphereLights.needsUpdate=P}function Zf(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return $},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return Q},this.setRenderTargetTextures=function(y,P,H){let k=Dt.get(y);k.__autoAllocateDepthBuffer=y.resolveDepthBuffer===!1,k.__autoAllocateDepthBuffer===!1&&(k.__useRenderToTexture=!1),Dt.get(y.texture).__webglTexture=P,Dt.get(y.depthTexture).__webglTexture=k.__autoAllocateDepthBuffer?void 0:H,k.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(y,P){let H=Dt.get(y);H.__webglFramebuffer=P,H.__useDefaultFramebuffer=P===void 0},this.setRenderTarget=function(y,P=0,H=0){Q=y,$=P,G=H;let k=null,z=!1,ht=!1;if(y){let ut=Dt.get(y);if(ut.__useDefaultFramebuffer!==void 0){lt.bindFramebuffer(F.FRAMEBUFFER,ut.__webglFramebuffer),ft.copy(y.viewport),mt.copy(y.scissor),Wt=y.scissorTest,lt.viewport(ft),lt.scissor(mt),lt.setScissorTest(Wt),W=-1;return}else if(ut.__webglFramebuffer===void 0)Ht.setupRenderTarget(y);else if(ut.__hasExternalTextures)Ht.rebindTextures(y,Dt.get(y.texture).__webglTexture,Dt.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){let kt=y.depthTexture;if(ut.__boundDepthTexture!==kt){if(kt!==null&&Dt.has(kt)&&(y.width!==kt.image.width||y.height!==kt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ht.setupDepthRenderbuffer(y)}}let Mt=y.texture;(Mt.isData3DTexture||Mt.isDataArrayTexture||Mt.isCompressedArrayTexture)&&(ht=!0);let Pt=Dt.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(Pt[P])?k=Pt[P][H]:k=Pt[P],z=!0):y.samples>0&&Ht.useMultisampledRTT(y)===!1?k=Dt.get(y).__webglMultisampledFramebuffer:Array.isArray(Pt)?k=Pt[H]:k=Pt,ft.copy(y.viewport),mt.copy(y.scissor),Wt=y.scissorTest}else ft.copy(Lt).multiplyScalar(_t).round(),mt.copy(ne).multiplyScalar(_t).round(),Wt=fe;if(H!==0&&(k=L),lt.bindFramebuffer(F.FRAMEBUFFER,k)&&lt.drawBuffers(y,k),lt.viewport(ft),lt.scissor(mt),lt.setScissorTest(Wt),z){let ut=Dt.get(y.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+P,ut.__webglTexture,H)}else if(ht){let ut=P;for(let Mt=0;Mt<y.textures.length;Mt++){let Pt=Dt.get(y.textures[Mt]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Mt,Pt.__webglTexture,H,ut)}}else if(y!==null&&H!==0){let ut=Dt.get(y.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ut.__webglTexture,H)}W=-1};function Bh(y){let P=Dt.get(y);return(P.__readFormat!==y.format||P.__readType!==y.type)&&(P.__readFormat=y.format,P.__readType=y.type,P.__formatReadable=ge.textureFormatReadable(y.format),P.__typeReadable=ge.textureTypeReadable(y.type)),P}this.readRenderTargetPixels=function(y,P,H,k,z,ht,wt,ut=0){if(!(y&&y.isWebGLRenderTarget)){Ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Mt=Dt.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&wt!==void 0&&(Mt=Mt[wt]),Array.isArray(Mt)&&(Mt=Mt[0]),Mt){let Pt=lt.getBoundFramebuffer(F.READ_FRAMEBUFFER);lt.bindFramebuffer(F.READ_FRAMEBUFFER,Mt);try{let kt=y.textures[ut],jt=kt.format,At=kt.type;y.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ut);let Jt=Bh(kt);if(Jt.__formatReadable===!1){Ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Jt.__typeReadable===!1){Ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}P>=0&&P<=y.width-k&&H>=0&&H<=y.height-z&&F.readPixels(P,H,k,z,rt.convert(jt),rt.convert(At),ht)}finally{lt.bindFramebuffer(F.READ_FRAMEBUFFER,Pt)}}},this.readRenderTargetPixelsAsync=async function(y,P,H,k,z,ht,wt,ut=0){if(!(y&&y.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Mt=Dt.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&wt!==void 0&&(Mt=Mt[wt]),Array.isArray(Mt)&&(Mt=Mt[0]),Mt)if(P>=0&&P<=y.width-k&&H>=0&&H<=y.height-z){let Pt=lt.getBoundFramebuffer(F.READ_FRAMEBUFFER);lt.bindFramebuffer(F.READ_FRAMEBUFFER,Mt);let kt=y.textures[ut],jt=kt.format,At=kt.type;y.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+ut);let Jt=Bh(kt);if(Jt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Jt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ve=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,ve),F.bufferData(F.PIXEL_PACK_BUFFER,ht.byteLength,F.STREAM_READ),F.readPixels(P,H,k,z,rt.convert(jt),rt.convert(At),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),lt.bindFramebuffer(F.READ_FRAMEBUFFER,Pt);let le=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await ju(F,le,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,ve),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,ht),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(ve),F.deleteSync(le),ht}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(y,P=null,H=0){let k=Math.pow(2,-H),z=Math.floor(y.image.width*k),ht=Math.floor(y.image.height*k),wt=P!==null?P.x:0,ut=P!==null?P.y:0;Ht.setTexture2D(y,0),lt.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,H,0,0,wt,ut,z,ht),lt.unbindTexture()},this.copyTextureToTexture=function(y,P,H=null,k=null,z=0,ht=0){let wt,ut,Mt,Pt,kt,jt,At,Jt,ve,le=y.isCompressedTexture?y.mipmaps[ht]:y.image;if(H!==null)wt=H.max.x-H.min.x,ut=H.max.y-H.min.y,Mt=H.isBox3?H.max.z-H.min.z:1,Pt=H.min.x,kt=H.min.y,jt=H.isBox3?H.min.z:0;else{let te=Math.pow(2,-z);wt=Math.floor(y.width*te),ut=Math.floor(y.height*te),y.isDataArrayTexture?Mt=le.depth:y.isData3DTexture?Mt=Math.floor(le.depth*te):Mt=1,Pt=0,kt=0,jt=0}k!==null?(At=k.x,Jt=k.y,ve=k.z):(At=0,Jt=0,ve=0);let ae=rt.convert(P.format),Ne=rt.convert(P.type),Tt;P.isData3DTexture?(Ht.setTexture3D(P,0),Tt=F.TEXTURE_3D):P.isDataArrayTexture||P.isCompressedArrayTexture?(Ht.setTexture2DArray(P,0),Tt=F.TEXTURE_2D_ARRAY):(Ht.setTexture2D(P,0),Tt=F.TEXTURE_2D),lt.activeTexture(F.TEXTURE0),lt.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,P.flipY),lt.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),lt.pixelStorei(F.UNPACK_ALIGNMENT,P.unpackAlignment);let Ge=lt.getParameter(F.UNPACK_ROW_LENGTH),ie=lt.getParameter(F.UNPACK_IMAGE_HEIGHT),Pi=lt.getParameter(F.UNPACK_SKIP_PIXELS),Ue=lt.getParameter(F.UNPACK_SKIP_ROWS),kr=lt.getParameter(F.UNPACK_SKIP_IMAGES);lt.pixelStorei(F.UNPACK_ROW_LENGTH,le.width),lt.pixelStorei(F.UNPACK_IMAGE_HEIGHT,le.height),lt.pixelStorei(F.UNPACK_SKIP_PIXELS,Pt),lt.pixelStorei(F.UNPACK_SKIP_ROWS,kt),lt.pixelStorei(F.UNPACK_SKIP_IMAGES,jt);let di=y.isDataArrayTexture||y.isData3DTexture,Li=P.isDataArrayTexture||P.isData3DTexture;if(y.isDepthTexture){let te=Dt.get(y),Re=Dt.get(P),mn=Dt.get(te.__renderTarget),ce=Dt.get(Re.__renderTarget);lt.bindFramebuffer(F.READ_FRAMEBUFFER,mn.__webglFramebuffer),lt.bindFramebuffer(F.DRAW_FRAMEBUFFER,ce.__webglFramebuffer);for(let Ae=0;Ae<Mt;Ae++)di&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Dt.get(y).__webglTexture,z,jt+Ae),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Dt.get(P).__webglTexture,ht,ve+Ae)),F.blitFramebuffer(Pt,kt,Pt+wt,kt+ut,At,Jt,At+wt,Jt+ut,F.DEPTH_BUFFER_BIT,F.NEAREST);lt.bindFramebuffer(F.READ_FRAMEBUFFER,null),lt.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(z!==0||y.isRenderTargetTexture||Dt.has(y)){let te=Dt.get(y),Re=Dt.get(P);lt.bindFramebuffer(F.READ_FRAMEBUFFER,O),lt.bindFramebuffer(F.DRAW_FRAMEBUFFER,V);for(let mn=0;mn<Mt;mn++)di?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,te.__webglTexture,z,jt+mn):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,te.__webglTexture,z),Li?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Re.__webglTexture,ht,ve+mn):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Re.__webglTexture,ht),z!==0?F.blitFramebuffer(Pt,kt,Pt+wt,kt+ut,At,Jt,At+wt,Jt+ut,F.COLOR_BUFFER_BIT,F.NEAREST):Li?F.copyTexSubImage3D(Tt,ht,At,Jt,ve+mn,Pt,kt,wt,ut):F.copyTexSubImage2D(Tt,ht,At,Jt,Pt,kt,wt,ut);lt.bindFramebuffer(F.READ_FRAMEBUFFER,null),lt.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else Li?y.isDataTexture||y.isData3DTexture?F.texSubImage3D(Tt,ht,At,Jt,ve,wt,ut,Mt,ae,Ne,le.data):P.isCompressedArrayTexture?F.compressedTexSubImage3D(Tt,ht,At,Jt,ve,le.width,le.height,Mt,ae,le.data):F.texSubImage3D(Tt,ht,At,Jt,ve,wt,ut,Mt,ae,Ne,le):y.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,ht,At,Jt,wt,ut,ae,Ne,le.data):y.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,ht,At,Jt,le.width,le.height,ae,le.data):F.texSubImage2D(F.TEXTURE_2D,ht,At,Jt,wt,ut,ae,Ne,le);lt.pixelStorei(F.UNPACK_ROW_LENGTH,Ge),lt.pixelStorei(F.UNPACK_IMAGE_HEIGHT,ie),lt.pixelStorei(F.UNPACK_SKIP_PIXELS,Pi),lt.pixelStorei(F.UNPACK_SKIP_ROWS,Ue),lt.pixelStorei(F.UNPACK_SKIP_IMAGES,kr),ht===0&&P.generateMipmaps===!0&&P.mipmapsAutoUpdate===!0&&F.generateMipmap(Tt),lt.unbindTexture()},this.initRenderTarget=function(y){Dt.get(y).__webglFramebuffer===void 0&&Ht.setupRenderTarget(y)},this.initTexture=function(y){y.isCubeTexture?Ht.setTextureCube(y,0):y.isData3DTexture?Ht.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?Ht.setTexture2DArray(y,0):Ht.setTexture2D(y,0),lt.unbindTexture()},this.resetState=function(){$=0,G=0,Q=null,lt.reset(),pt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ln}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Qt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Qt._getUnpackColorSpace()}};function Od(i,t=!1){let e=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,c=new qe;c.morphTargetsRelative=o;let l=0;for(let h=0;h<i.length;++h){let f=i[h],u=0,d=0;if(e!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in f.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(f.attributes[p]),u++}if(u!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in f.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(f.morphAttributes[p].length!==i[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(f.morphAttributes[p]),d++}if(d!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(t){let p;if(e)p=f.index.count;else if(f.attributes.position!==void 0)p=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,p,h),l+=p}}if(e){let h=0,f=[];for(let u=0;u<i.length;++u){let d=i[u].index;for(let p=0;p<d.count;++p)f.push(d.getX(p)+h);h+=i[u].attributes.position.count}c.setIndex(f)}for(let h in r){let f=Ud(r[h]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;c.setAttribute(h,f)}for(let h in a){let f=a[h][0].length;if(f!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[h]=[];for(let u=0;u<f;++u){let d=[];for(let v=0;v<a[h].length;++v)d.push(a[h][v][u]);let p=Ud(d);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;c.morphAttributes[h].push(p)}}}return c}function Ud(i){let t,e,n,s=-1,r=0;for(let l=0;l<i.length;++l){let h=i[l];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let f=h.isInterleavedBufferAttribute?Xe:h.gpuType;if(s===-1&&(s=f),s!==f)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}let a=new t(r),o=new Qe(a,e,n),c=0;for(let l=0;l<i.length;++l){let h=i[l];if(h.isInterleavedBufferAttribute){let f=c/e;for(let u=0,d=h.count;u<d;u++)for(let p=0;p<e;p++){let v=h.getComponent(u,p);o.setComponent(u+f,p,v)}}else a.set(h.array,c);c+=h.count*e}return s!==void 0&&(o.gpuType=s),o}var Gx=new Float64Array(1),jS=new Int32Array(Gx.buffer);var $c=[["#FFF6E0","#2A1300"],["#8CCBFF","#04163D"],["#FFD84A","#2A1300"],["#6BE59A","#04240F"],["#FFC4DE","#3F001D"],["#D8C6FF","#1D0A47"]],Bd=[[0,0,-3.2],[.018,-.03,3.4],[-.02,.022,-4.4],[.024,.012,2.6],[-.012,-.02,-2.2],[.01,.026,4.6]],kd=/[\u2e80-\u9fff\u3040-\u30ff\uac00-\ud7af\uf900-\ufaff\u{20000}-\u{2ffff}]/u,zd={head:.35,hand:.36,han:.38,kai:.38},Vx=i=>{let t=[];return i.map(e=>{let n=e.toLowerCase(),s=t.indexOf(n);return s<0&&(s=t.push(n)-1),$c[s%$c.length]})};function Gd(i,t,e,n,s=1){let r=[],a=t*.81,o=(M,E)=>kd.test(M)?E?"kai":"han":E?"hand":"head",c=(M,E,w,A)=>Math.min(w,A/Math.max(.01,n(M,E))),l=(M,E,w,A,S=i.ink)=>r.push({t:"text",s:M,x:t/2,y:A,size:w,f:E,fill:S});if(i.lines){let M=i.zh&&kd.test(i.lines.join(""))?"han":"head",E=M==="han"?.8:.7,w=M==="han"?e*.06:e*.055,A=e*(M==="han"?.4:.42),S=i.lines.map(C=>c(C,M,A,a)),m=S.reduce((C,N)=>C+N*E,0)+w*(S.length-1),b=Math.min(1,e*.92/m);S=S.map(C=>C*b);let I=(e-(S.reduce((C,N)=>C+N*E,0)+w*b*(S.length-1)))/2;return i.lines.forEach((C,N)=>{l(C,M,S[N],I+S[N]*(M==="han"?.79:E)),I+=S[N]*E+w*b}),r}let h=i.zh?"han":"head";if(i.zh){let M=c(i.top,h,e*.19,a*.8),E=c(i.big,h,e*.32,a*.86);l(i.top,h,M,e*.2),l(i.big,h,E,e*.24+E*.88)}else{let M=c(i.top,h,e*.215,a*.94),E=c(i.big,h,e*.3,a);l(i.top,h,M,e*.055+M*.7),l(i.big,h,E,e*.055+M*.7+E*.7+e*.05)}let f=t/2,u=e*(i.zh?.79:.755),d=e*(i.zh?.29:.31),p=i.marks??[],v=Vx(p),g=Math.max(0,p.length-5);if(i.tape){let M=p[0]||i.ghost||"",E=o(M,!0),w=c(M,E,d*(E==="kai"?.62:.66),a*.74),A=Math.min(a,Math.max(n(M,E)*w+d*1.05,d*2.7)),S=d*.8,m=9,b=(I,C)=>Array.from({length:m*2+1},(N,U)=>[I+C*(U%2?d*.045:-d*.012)+C*(U*7%5)*d*.006,-S/2+S*U/(m*2)]);return r.push({t:"group",x:f,y:u,rot:-3.4,ops:[{t:"poly",pts:[...b(-A/2,-1),...b(A/2,1).reverse()],fill:"#EBDDB0",shadow:d*.05},{t:"poly",pts:[[-A/2,-S*.36],[A/2,-S*.36],[A/2,-S*.3],[-A/2,-S*.3]],fill:"#ffffff40"},{t:"text",s:M,x:0,y:w*zd[E],size:w,f:E,fill:p[0]?"#1B2A6B":"#1B2A6B66"}]}),r}let _=p.length?p.slice(g).map((M,E)=>({n:M,i:E+g,c:v[E+g]})):i.ghost?[{n:i.ghost,i:0,c:$c[0],ghost:!0}]:[];return _.forEach(({n:M,i:E,c:w,ghost:A},S)=>{let m=S===_.length-1,b=o(M),I=c(M,b,d*(b==="han"?.56:.66),a*.8),C=Math.min(a,Math.max(n(M,b)*I+d*.62,d*1.75)),[N,U,L]=Bd[E%Bd.length],O=m?s:1,V=1-Math.pow(1-O,3),$=d*.055;r.push({t:"group",x:f+N*t,y:u+U*e,rot:L+(1-V)*16,scale:1+(1-V)*1.1,alpha:Math.min(1,O*3),ops:[{t:"rect",x:-C/2-$,y:-d/2-$,w:C+2*$,h:d+2*$,r:d*.25+$,fill:"#FFFFFF",shadow:d*.06},{t:"rect",x:-C/2,y:-d/2,w:C,h:d,r:d*.25,fill:w[0]},{t:"text",s:M,x:0,y:I*zd[b],size:I,f:b,fill:A?w[1]+"80":w[1]}]})}),r}var Vd={head:i=>`400 ${i}px Caprasimo,"Cooper Black",Georgia,serif`,hand:i=>`400 ${i}px "Permanent Marker","Marker Felt","Comic Sans MS",cursive`,han:i=>`900 ${i}px "Noto Serif SC","Noto Serif TC","Songti SC","Hiragino Mincho ProN","SimSun",serif`,kai:i=>`400 ${i}px "LXGW WenKai","Kaiti SC","STKaiti","KaiTi",cursive`};function Xc(i,t){for(let e of t){if(e.t==="group"){i.save(),i.translate(e.x,e.y),i.rotate(e.rot*Math.PI/180),e.scale&&i.scale(e.scale,e.scale),e.alpha!==void 0&&(i.globalAlpha*=e.alpha),Xc(i,e.ops),i.restore();continue}e.shadow&&(i.save(),i.shadowColor="rgba(30,10,0,.34)",i.shadowBlur=e.shadow*1.6,i.shadowOffsetY=e.shadow*.55),i.fillStyle=e.fill,e.t==="rect"?(i.beginPath(),i.roundRect(e.x,e.y,e.w,e.h,e.r),i.fill()):e.t==="poly"?(i.beginPath(),e.pts.forEach(([n,s],r)=>r?i.lineTo(n,s):i.moveTo(n,s)),i.closePath(),i.fill()):(i.font=Vd[e.f](e.size),i.textAlign="center",i.textBaseline="alphabetic",i.fillText(e.s,e.x,e.y)),e.shadow&&i.restore()}}var Hd=i=>(t,e)=>(i.font=Vd[e](100),i.measureText(t).width/100);var wr=Math.PI*2,qc=i=>1-Math.pow(1-i,3),Wd=i=>1+(1.9+1)*Math.pow(i-1,3)+1.9*Math.pow(i-1,2),Tr=i=>Math.max(0,Math.min(1,i)),$d={gift:{H:2.3,wall:.09,lip:.05,foot:.14,arc:2.5,tall:1.86,mid:1.17,handle:[[.9,1.86,0],[1.28,1.93,0],[1.66,1.66,0],[1.72,1.15,0],[1.58,.66,0],[1.22,.44,0],[.9,.5,0]],r:.135,fat:1.45},enamel:{H:2.04,wall:.035,lip:.03,foot:.06,arc:2.5,tall:1.66,mid:1.04,handle:[[.95,1.74,0],[1.3,1.78,0],[1.62,1.58,0],[1.66,1.1,0],[1.5,.66,0],[1.2,.5,0],[.95,.54,0]],r:.075,fat:2.5}};function Xd(i,t){let e=[new St(0,0),new St(1-i.foot*1.1,0)];for(let n=1;n<=8;n++){let s=n/8*Math.PI/2;e.push(new St(1-i.foot+Math.sin(s)*i.foot,i.foot-Math.cos(s)*i.foot))}for(let n=1;n<=6;n++)e.push(new St(1,i.foot+(i.H-i.lip-i.foot)*(n/6)));for(let n=1;n<=8;n++){let s=n/8*Math.PI;e.push(new St(1-i.lip+Math.cos(s)*i.lip,i.H-i.lip+Math.sin(s)*i.lip))}return new Ms(e,t)}function qd(i,t){let e=1-i.lip*2,n=[new St(e,i.H-i.lip),new St(1-i.wall-.02,i.H-.3),new St(1-i.wall-.02,.4),new St(.72,.16),new St(0,.14)];return new Ms(n,t)}function Yd(i,t,e){let n=new ir(new vs(i.handle.map(s=>new D(...s))),t,i.r,e,!1);return n.scale(1,1,i.fat),n.computeVertexNormals(),n}var Zd=(i,t)=>{let e=new tr(1.004,1.004,i.tall,t,1,!0,-i.arc/2,i.arc);return e.rotateY(.27),e.translate(0,i.mid,0),e},Ar=(i,t,e,n,s)=>{i.font=e(n);let r=i.measureText(t).width;return r>s?n*(s/r):n};function Yo(i,t){let e=i.width,n=i.height,s=i.getContext("2d");if(s.clearRect(0,0,e,n),t.flood){s.fillStyle=t.ink,s.fillRect(0,0,e,n);return}if(t.fav)return Xc(s,Gd(t,e,n,Hd(s),t.slap??1));s.textAlign="center",s.textBaseline="alphabetic",s.fillStyle=t.ink;let r=t.zh?f=>`900 ${f}px "Noto Serif SC","Noto Serif TC","Songti SC","SimSun",serif`:f=>`400 ${f}px Caprasimo,"Cooper Black",Georgia,serif`,a=f=>/[\u3000-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(t.name)?`900 ${f}px "Noto Serif SC","Noto Serif TC","Songti SC","Hiragino Mincho ProN","SimSun",serif`:`400 ${f}px Caprasimo,"Cooper Black",Georgia,serif`,o=e*.8,c=t.name||"",l=n*.205,h=n*.722;if(t.zh){let f=c?0:n*.075,u=Ar(s,t.top,r,n*.2,o*.82);s.font=r(u),s.fillText(t.top,e/2,n*.235+f);let d=Ar(s,t.big,r,n*(c?.4:.44),o*.92);s.font=r(d),s.fillText(t.big,e/2,n*.465+f*1.25+d*.36)}else{let f=Ar(s,t.top,r,n*.19,o);s.font=r(f),s.fillText(t.top,e/2,n*(c?.175:.225));let u=[t.big];if(t.big.includes(" ")&&t.big.length>7){let A=t.big.split(" "),S=null;for(let m=1;m<A.length;m++){let b=[A.slice(0,m).join(" "),A.slice(m).join(" ")],I=Math.max(b[0].length,b[1].length);(!S||I<S.m)&&(S={p:b,m:I})}u=S.p}let d=n*(c?.44:.5),p=d/u.length,v=Math.min(...u.map(A=>Ar(s,A,r,u.length>1?p*1.14:n*.6,o)));s.font=r(v);let g=s.measureText("HE"),_=g.actualBoundingBoxAscent,M=_*1.16,E=_+M*(u.length-1),w=n*(c?.232:.29)+(d-E)/2+_;for(let A of u)s.fillText(A,e/2,w),w+=M}if(c){let f=Ar(s,c,a,l*.62,o*.8);s.font=a(f);let u=Math.max(s.measureText(c).width+l*.9,l*2.2);s.fillStyle=t.tag,s.beginPath(),s.roundRect(e/2-u/2,h,u,l,l*.28),s.fill(),s.fillStyle=t.tagInk,s.textBaseline="alphabetic";let d=s.measureText(c);s.fillText(c,e/2,h+l/2+(d.actualBoundingBoxAscent-d.actualBoundingBoxDescent)/2)}if(t.year){s.fillStyle=t.ink;let f=n*.062;s.font=(t.zh,r(f)),s.textBaseline="alphabetic",s.fillText(t.year,e/2,n*.985)}}function Jd(i,t="#ffffff"){let e=new ms,n=(o,c,l,h,f,u,d,p)=>{let v=new Me(new ni(o,c,l),new ti({color:new zt(d).multiplyScalar(p)}));return v.position.set(h,f,u),e.add(v),v},s=new Me(new ni(24,16,24),new ti({color:new zt(t).lerp(new zt(16777215),.62).multiplyScalar(.6),side:Fe}));e.add(s),n(24,.2,24,0,-7.9,0,new zt(t).lerp(new zt(16777215),.45),.55),n(5.4,7,.2,-8.6,5.2,7.5,16777215,7).lookAt(0,0,0),n(1.5,9,.2,10.5,2.5,3,16777215,6).lookAt(0,0,0),n(13,.2,10,0,7.8,1,16777215,3.1),n(24,16,.2,0,0,-11.8,new zt(t).lerp(new zt(16777215),.3),.7);let r=new Cs(i),a=r.fromScene(e,.02).texture;return r.dispose(),a}var Hx=i=>{i.fragmentShader=i.fragmentShader.replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
  { vec3 eye_ = normalize(vViewPosition); float d_ = dot(normal, eye_); if (d_ < 0.08) { normal = normalize(normal + (0.08 - d_) * eye_); nonPerturbedNormal = normal; } }`)},Zo=class{constructor(t,{ratio:e,still:n=!1}={}){this.cv=t,this.r=new $o({canvas:t,antialias:!0,alpha:!0,preserveDrawingBuffer:n}),this.r.outputColorSpace=Le,this.r.toneMapping=ur,this.r.toneMappingExposure=1,this.dpr=e??Math.min(2,globalThis.devicePixelRatio||1),this.r.setPixelRatio(this.dpr),this.scene=new ms,this.rooms={},this.scene.environment=Jd(this.r),this.cam=new Ve(24,1,.1,60);let s=new lr(16777215,.95);s.position.set(-3,5,8),this.scene.add(s,new cr(16777215,.1)),this.body=new ii({roughness:.34,clearcoat:1,clearcoatRoughness:.06}),this.liner=new ii({roughness:.4,clearcoat:.6,clearcoatRoughness:.15}),this.trim=new ii({roughness:.3,clearcoat:1}),this.art=document.createElement("canvas"),this.art.width=1600,this.art.height=1190,this.tex=new Bi(this.art),this.tex.colorSpace=Le,this.tex.anisotropy=this.r.capabilities.getMaxAnisotropy(),this.ink=new ii({map:this.tex,transparent:!0,roughness:.42,clearcoat:1,clearcoatRoughness:.1,depthWrite:!1});for(let r of[this.body,this.liner,this.trim,this.ink])r.onBeforeCompile=Hx;this.turn=new Ln,this.scene.add(this.turn),this.shade=new Me(new ki(1,1),new ti({transparent:!0,depthWrite:!1})),this.shade.rotation.x=-Math.PI/2,this.shade.position.y=.002,this.scene.add(this.shade),this.yaw=-.34,this.base=-.34,this.vel=0,this.hop=0,this.spin=0,this.t=0,this.grow=1,this.kind=null}shape(t){if(this.kind===t)return;this.kind=t;let e=$d[t],n=t==="enamel";this.turn.clear(),this.art.height=Math.round(this.art.width*(e.tall/e.arc)),this.tex.dispose(),this.turn.add(new Me(Xd(e,112),this.body),new Me(qd(e,96),this.liner),new Me(Yd(e,64,20),this.body));let s=new Me(Zd(e,80),this.ink);if(s.renderOrder=2,this.turn.add(s),n){let r=new Me(new Ss(1-e.lip,.052,14,112),this.trim);r.rotation.x=Math.PI/2,r.position.y=e.H-.012;let a=new Me(new Ss(.972,.03,10,112),this.trim);a.rotation.x=Math.PI/2,a.position.y=.045,this.turn.add(r,a)}this.s=e}dress(t){var e,n;if(this.look=t,this.shape(t.zh?"enamel":"gift"),t.room&&(this.scene.environment=(e=this.rooms)[n=t.room]??(e[n]=Jd(this.r,t.room))),this.body.color.set(t.mug),this.liner.color.set(t.liner),this.trim.color.set(t.trim??t.mug),Yo(this.art,{...t.print,zh:t.zh}),this.tex.needsUpdate=!0,this.shadeOf!==t.shade){this.shadeOf=t.shade;let s=document.createElement("canvas");s.width=s.height=256;let r=s.getContext("2d"),a=new zt(t.shade),o=`${Math.round(a.r*255)},${Math.round(a.g*255)},${Math.round(a.b*255)}`,c=r.createRadialGradient(128,128,20,128,128,126);c.addColorStop(0,`rgba(${o},.5)`),c.addColorStop(.52,`rgba(${o},.3)`),c.addColorStop(1,`rgba(${o},0)`),r.fillStyle=c,r.fillRect(0,0,256,256),this.shade.material.map?.dispose(),this.shade.material.map=new Bi(s),this.shade.material.needsUpdate=!0}}size(t,e){this.w=t,this.h=e,this.r.setPixelRatio(this.dpr),this.r.setSize(t,e,!1),this.cam.aspect=t/e,this.frame()}frame(){let t=this.s?.H??2.3,e=Math.max((t+.86)/2,1.72/this.cam.aspect),n=e/Math.tan(this.cam.fov*Math.PI/360);this.cam.position.set(.3,t/2+n*.21,n*.985),this.cam.lookAt(.3,t/2-.03,0),this.cam.updateProjectionMatrix()}crowd(t){let e=$d[t.zh?"enamel":"gift"],n=Od([Xd(e,30),qd(e,24),Yd(e,16,8)].map(p=>p.index?p.toNonIndexed():p)),s=document.createElement("canvas");s.width=512,s.height=Math.round(512*(e.tall/e.arc)),Yo(s,{...t.print,name:"",year:"",ink:"#23201c",zh:t.zh});let r=new Bi(s);r.colorSpace=Le,r.anisotropy=4;let a=5,o=5,c=a*o,l=new ys(n,new ii({color:16052714,roughness:.4,clearcoat:.7}),c),h=new ys(Zd(e,18),new ti({map:r,transparent:!0,depthWrite:!1}),c);l.frustumCulled=h.frustumCulled=!1,h.renderOrder=2;let f=new Ln;f.add(l,h),this.scene.add(f);let u=[],d=(c-1)/2;for(let p=0;p<c;p++){let v=p%a-(a-1)/2,g=Math.floor(p/a)-(o-1)/2;u.push({c:v,r:g,gone:p===d,wait:Math.abs(v)*.05+p*37%11*.028,rot:(p*53%17/17-.5)*5,dir:p*29%7/7-.5})}this.c={g:f,m1:l,m2:h,at:u,o:new $e,t:0,tex:r}}open(t){let e=this.c;if(!e)return!1;let n=this.s.H,s=.205,r=.61,a=.6,o=1.35,c=t<o+1.5;e.at.forEach((h,f)=>{let u=Wd(Tr((t-.04*(h.c+2+(2-h.r)))/.42)),d=Math.max(0,t-o-h.wait),p=e.o,v=h.c*r+.12,g=n/2-.1-h.r*a-n*s/2,_=.9;d>0&&(g+=.9*d-9.5*d*d,v+=h.dir*1.6*d),p.position.set(v,g,_),p.rotation.set(d*h.rot*.6,-.34,d*h.rot),p.scale.setScalar(h.gone&&t>o-.02?1e-4:Math.max(1e-4,s*u)),p.updateMatrix(),e.m1.setMatrixAt(f,p.matrix),e.m2.setMatrixAt(f,p.matrix)}),e.m1.instanceMatrix.needsUpdate=e.m2.instanceMatrix.needsUpdate=!0;let l=Tr((t-o)/.95);return this.grow=t<o?1e-4:s+(1-s)*Wd(l),this.spin=t<o?0:(1-qc(l))*-wr,this.lift=t<o?0:(1-qc(l))*.9,c||(this.scene.remove(e.g),e.m1.geometry.dispose(),e.m2.geometry.dispose(),e.tex.dispose(),this.c=null,this.grow=1,this.spin=0,this.lift=0),c}draw(t=0){if(this.t+=t,this.land){this.land.t+=t;let a=Tr(this.land.t/.26);Yo(this.art,{...this.look.print,zh:this.look.zh,slap:a}),this.tex.needsUpdate=!0,a>=1&&(this.land=null,this.hop=1,this.vel+=1.6*(Math.random()<.5?-1:1),this.hit?.())}let e=Math.sin(this.t*.9)*.07;if(!this.held){this.yaw+=this.vel*t,this.vel*=Math.pow(.06,t);let a=this.base+Math.round((this.yaw-this.base)/wr)*wr;this.yaw+=(a-this.yaw)*(1-Math.pow(.12,t))*(Math.abs(this.vel)<1.4?1:0)}if(this.hop>0&&(this.hop=Math.max(0,this.hop-t*2.6)),this.flip){this.flip.t+=t;let a=Tr(this.flip.t/.62);this.spin=qc(a)*wr,!this.flip.done&&a>.2&&(this.flip.done=!0,this.dress(this.flip.to),this.frame()),a>=1&&(this.flip=null,this.spin=0)}let n=Math.sin(this.hop*Math.PI),s=1-.05*Math.sin(this.hop*wr),r=this.grow;this.turn.rotation.y=this.yaw+e*(this.still?0:1)+this.spin,this.turn.position.y=n*.12+(this.lift??0),this.turn.scale.set(r/Math.sqrt(s),r*s,r/Math.sqrt(s)),this.shade.scale.set(2.95*r,2.55*r,1),this.shade.position.x=.1*r,this.shade.material.opacity=(1-n*.35-Math.min(1,this.lift??0)*.6)*Tr(r*1.2),this.r.render(this.scene,this.cam)}bump(){this.hop=1}slap(t){this.look=t,this.land={t:0},Yo(this.art,{...t.print,zh:t.zh,slap:0}),this.tex.needsUpdate=!0}swap(t){this.flip={t:0,to:t}}still_(t,e,n=this.look,s=-.3){let r=[this.w,this.h,this.yaw,this.look,this.dpr,this.spin,this.grow,this.lift,this.t,this.hop,this.flip];this.flip=null,this.dpr=1,this.dress(n),this.size(t,e),this.yaw=s,this.spin=0,this.grow=1,this.lift=0,this.t=0,this.hop=0,this.still=!0;let a=this.vel;this.vel=0;let o=this.base;this.base=s;let c=this.c;c&&(c.g.visible=!1),this.draw(0);let l=document.createElement("canvas");return l.width=t,l.height=e,l.getContext("2d").drawImage(this.cv,0,0,t,e),this.still=!1,this.vel=a,this.base=o,c&&(c.g.visible=!0),[this.w,this.h,this.yaw,this.look,this.dpr,this.spin,this.grow,this.lift,this.t,this.hop,this.flip]=r,this.dress(this.look),this.w&&this.size(this.w,this.h),l}};var ai=(i,t,e,n,s,r,a,o,c,l,h={})=>({id:i,en:t,zh:e,hant:n,verb:s,noun:r,bg:a,mug:o,on:c,ink:l,...h}),Er=[ai("mom","Mom","\u5988\u5988","\u5ABD\u5ABD",["\u6700\u75BC","\u6700\u75BC"],"\u5B69\u5B50","#FFCB1F","#F43B1C","#FFF6E0","#2A1300",{chip:"Mom"}),ai("dad","Dad","\u7238\u7238","\u7238\u7238",["\u6700\u75BC","\u6700\u75BC"],"\u5B69\u5B50","#8CCBFF","#0B45E6","#FFFFFF","#04163D",{chip:"Dad"}),ai("grandma","Grandma","\u5976\u5976","\u5976\u5976",["\u6700\u75BC","\u6700\u75BC"],"\u5B69\u5B50","#D8C6FF","#6327E0","#FFF4D6","#1D0A47",{chip:"Grandma",vs:["\u5976\u5976","\u5916\u5A46","\u59E5\u59E5"],hvs:["\u5976\u5976","\u5916\u5A46","\u963F\u5B24"]}),ai("grandpa","Grandpa","\u7237\u7237","\u723A\u723A",["\u6700\u75BC","\u6700\u75BC"],"\u5B69\u5B50","#C9E86A","#0E6B38","#FFF8DE","#0E240A",{chip:"Grandpa",vs:["\u7237\u7237","\u5916\u516C","\u59E5\u7237"],hvs:["\u723A\u723A","\u5916\u516C","\u963F\u516C"]}),ai("dog","the dog","\u72D7\u72D7","\u72D7\u72D7",["\u6700\u9ECF","\u6700\u9ECF"],"\u4EBA","#FFC285","#6E3410","#FFEBD0","#2B1100",{chip:"The dog"}),ai("cat","the cat","\u732B\u4E3B\u5B50","\u8C93\u4E3B\u5B50",["\u6700\u5BA0","\u6700\u5BF5"],"\u4EBA","#BDB8FF","#1B1926","#FFE34F","#120F2C",{chip:"The cat"}),ai("boss","the boss","\u8001\u677F","\u8001\u95C6",["\u6700\u5668\u91CD","\u6700\u5668\u91CD"],"\u4EBA","#E6DFD1","#141311","#FFCB1F","#17140E",{chip:"The boss"}),ai("chat","the group chat","\u5168\u7FA4","\u5168\u7FA4",["\u6700\u7231","\u6700\u611B"],"\u4EBA","#FFE34F","#0077D9","#FFFFFF","#1B1700",{chip:"The group chat"})],Cr=ai("own","","","",["\u6700\u7231","\u6700\u611B"],"\u4EBA","#5BE38C","#16130F","#FFE34F","#04240F"),Kd=Object.fromEntries([...Er,Cr].map(i=>[i.id,i]));function wn(i,t="",e=""){let n=Kd[i]??Kd.mom;return i==="own"?{...n,en:t,zh:t,hant:t}:e?{...n,zh:e,hant:e,v:e}:n}var Yc=i=>i.replace(/^\p{L}/u,t=>t.toUpperCase()),Jo=i=>/s$/i.test(i)?`${i}\u2019`:`${i}\u2019s`,Zc=i=>i.replace(/\bMom\b/g,"Mum").replace(/\bMOM\b/g,"MUM").replace(/avorit/g,"avourit").replace(/AVORIT/g,"AVOURIT");function Rr(i,t,{marks:e=[],tape:n=!1,tie:s=!1,ghost:r="",gb:a=!1}={}){let o=t!=="en",c=o?i[t]||"\u8C01":i.en||"Whose",l=f=>a&&!o?Zc(f):f,h={fav:!0,zh:o,ink:o?"#D0111B":i.on,marks:e,tape:n,ghost:r};return s?h.lines=o?["\u624B\u5FC3\u624B\u80CC","\u90FD\u662F\u8089"]:[l(`${c.replace(/^the /,"")} loves`.toUpperCase()),"US ALL","EQUALLY"]:o?(h.top=c,h.big=i.verb[t==="hant"?1:0]):(h.top=l(Jo(c).toUpperCase()),h.big=l("FAVORITE")),o?{zh:o,mug:"#FBFAF5",liner:"#FBFAF5",trim:"#10308F",shade:i.ink,room:i.bg,print:h}:{zh:o,mug:i.mug,liner:"#FFF9EC",shade:i.ink,room:i.bg,print:h}}var Tn=500,Bt=i=>String(i??"").replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),jd=(i,t)=>i==="en"?Bt(t):(Bt(t).match(/[^，。]+[，。]?/g)??[]).map(e=>`<i>${e}</i>`).join(""),Jc=(i,[t,e])=>`<span>${jd(i,t)}</span> <span>${jd(i,e)}</span>`,Qd=(i,t)=>[...Er,Cr].map(e=>`<button type="button" data-w="${e.id}" aria-pressed="${e.id===t.id}">${Bt(i.chip(e.id===t.id?{...e,...t.v?{zh:t.zh,hant:t.hant}:{}}:e))}</button>`).join(""),Kc=i=>[i,i+1e3,i+(i>Tn?4e3:4500)],tf=(i,t,e,n=0)=>[...Kc(t),null].map((s,r)=>`<button type="button" role="radio" data-i="${r}" aria-checked="${r===n}"><b>${s===null?"$?":Bt(i.$(s))}</b><em>${Bt(e[r])}</em></button>`).join(""),jc=(i,t)=>`/k/${i.id}${t==="en"?"":"-zh"}.webp`;var Ko=i=>i.length<2?i.join(""):i.length===2?i.join(" and "):`${i.slice(0,-1).join(", ")} and ${i.at(-1)}`,ef={mom:["Jake, Lily, the dog","I call every Sunday."],dad:["Jake, Lily","I laugh at the jokes."],grandma:["Every other cousin","I always take seconds."],grandpa:["Every other cousin","I let him win at cards."],dog:["Dad, the cat","I drop food on purpose."],cat:["Everyone she has bitten","She once sat near me."],boss:["Everyone in sales","I laughed at the golf story."],chat:["Kevin","I reply with whole sentences."],own:["Everyone else","Ask anyone."]},nf={mom:"a brother or sister",dad:"a brother or sister",grandma:"a cousin",grandpa:"a cousin",dog:"someone else at home",cat:"someone else at home",boss:"a coworker",chat:"someone in the chat",own:"someone"},Wx={boss:"office",chat:"chat",dog:"house",cat:"house",own:"others"};function $x(i){let t=i?Zc:l=>l,e=l=>t(Yc(l.en||"someone")),n=l=>t(l.en||"someone"),s=l=>t(Jo(l.en||"someone")),r=l=>Yc(s(l)),a=t("favorite"),o=l=>Wx[l.id]??"family";return{list:Ko,$:l=>`$${(l/100).toLocaleString("en-US")}`,mark:"The Only Mug",h:l=>[l.en?`${e(l)} has a ${a}.`:`Whose ${a} is it?`,"Make it official."],sub:(l,h="")=>h?`Put your name on it ${h}. It stays until ${nf[l.id]} pays more.`:`Put your name on the mug. It stays there until ${nf[l.id]} pays more.`,chip:l=>l.id==="own"?"Someone else":t(l.chip),whoL:`Whose ${a}?`,ownL:`Whose ${a}?`,ownPh:"Coach",you:"You?",name:"Your name",namePh:"Emma",others:"Who isn\u2019t?",evid:"Your evidence",opt:"Optional",othersPh:l=>ef[l.id][0],evidPh:l=>ef[l.id][1],tiles:l=>["Makes it official","Harder to take",`Good luck, ${l||"everyone"}`,"You pick"],tilesTake:l=>["Takes it","Harder to take back",`Good luck, ${l||"everyone"}`,"You pick"],tilesKeep:["Harder to take","Much harder","Give up, everyone","You pick"],pickL:"How much, in dollars?",go:l=>`Make me the ${a}, ${l}`,free:"Just claim it, free",busy:"Opening the checkout\u2026",busyFree:"Making your link\u2026",fine:l=>`You get a picture of the mug with your name on it, a certificate and a link for the ${o(l)}${o(l)==="chat"?"":" chat"}, right away. Nothing is mailed, and ${n(l)} was not consulted.`,storyH:"How it usually goes",story:[["Emma","It\u2019s official.",`Emma is ${t("Mom\u2019s favorite")}.`,"Jake, $6 takes it."],["Jake","Correction.",`Jake is ${t("Mom\u2019s favorite")}.`,"Emma, $5 takes it back."],[t("Mom"),"That\u2019s enough.",`${t("Mom")} loves you all equally.`,"It took $20 to say so."]],storyP:"An example. Your family may be worse.",certH:"Get it in writing.",certP:`The certificate names the ${a}. It also names who isn\u2019t.`,tree:"It fits under the tree.",rulesH:"The rules. All three.",rules:l=>[`There\u2019s one mug per ${o(l)==="family"?"family":"group"}. Only people with your link can see it.`,`Whoever has paid the most is the ${a}. What you\u2019ve already paid counts.`,`It\u2019s final three days after the first payment, or the moment ${n(l)} steps in.`],faqH:"Questions",faq:l=>[[`Does ${n(l)} get the money?`,`No, the shop does. ${e(l)} finds out who would pay for it.`],["Do I get an actual mug?","No. You get a picture of it with your name on, a certificate and a page. That\u2019s how it gets there before dinner."],["What if someone takes it?","Your name stays underneath theirs, on the mug and on the record. Take it back any time before it\u2019s final."],[`Can ${n(l)} stop it?`,"Yes. One payment, from $20, says you\u2019re all loved equally. That ends it, and nobody can pay again."],["Can I get my money back?","If something didn\u2019t work, yes. Also if someone got there first while you were paying. Losing to your brother isn\u2019t a reason."],["Who\u2019s behind this?","An AI runs the shop. Placetta Inc. takes the payments through Stripe, so you may see that name at checkout. Your card statement will say ONLY MUG. Write to support@placetta.com."]],foot:`The Only Mug. The ${a} is whoever paid the most, and that\u2019s the joke.`,terms:"Terms and privacy",best:"World\u2019s Best mugs",claim:(l,h)=>[`${l} claims to be ${s(h)} ${a}.`,"Nobody paid, so it doesn\u2019t count."],is:(l,h)=>`${l} is ${s(h)} ${a}.`,first:"It\u2019s official.",took:l=>`Sorry, ${l}.`,again:"Again.",final:"And it\u2019s final.",closing:"Time\u2019s up. One last payment could still land.",tie:(l,h)=>[`${e(l)} loves you all equally.`,`It took ${h} to say so.`],tieIs:l=>`${e(l)} loves you all equally.`,left:l=>`Final in ${l}`,span:l=>{let h=Math.max(1,Math.ceil(l/6e4)),f=Math.floor(h/1440),u=Math.floor(h%1440/60),d=h%60,p=(v,g)=>`${v} ${g}${v===1?"":"s"}`;return f?u?`${p(f,"day")}, ${p(u,"hour")}`:p(f,"day"):u?d?`${p(u,"hour")}, ${p(d,"minute")}`:p(u,"hour"):p(d,"minute")},pickWho:"Who should it be?",moreL:"Add evidence, or pay more",else_:"Someone else",put:(l,h)=>`Put ${l} on the mug, ${h}`,putAny:l=>`Put a name on it, ${l}`,makeIt:(l,h)=>`Make it ${l}, ${h}`,official:l=>`Make it official, ${l}`,takeBack:l=>`Take it back, ${l}`,keep:l=>`Make it harder to take, ${l}`,newName:"Their name",evidOf:l=>l?`${Jo(l)} evidence`:"The evidence",momH:l=>["chat","own"].includes(l.id)?"Had enough?":`Are you ${n(l)}?`,momP:"You can end this. Pay once and they\u2019re all loved equally. Nobody wins, and nobody can pay again.",momGo:l=>`Love them all equally, ${l}`,record:"The record",ended:l=>`${e(l)} ended it`,late:"Arrived after the end. Write to us and we\u2019ll refund it.",losers:l=>`Not ${s(l)} ${a}`,noLosers:"",mine:"It\u2019s official.",tell:l=>`Tell the ${o(l)}`,copied:"Copied",hold:"Press and hold the picture to save it.",pic:"Save picture",cert:"Certificate",sayFirst:l=>`It\u2019s official. I\u2019m ${s(l)} ${a}.`,sayTook:l=>`Correction. I\u2019m ${s(l)} ${a}.`,sayAgain:l=>`${r(l)} ${a} is back.`,sayClaim:l=>`I\u2019m ${s(l)} ${a}. Prove me wrong.`,sayTie:()=>"I love you all equally. It\u2019s in writing.",sayIs:(l,h)=>`${l} is ${s(h)} ${a}. It\u2019s official.`,beaten:(l,h)=>`${l} got there first while you were paying. ${h} more takes it.`,live:l=>`${l} just took it.`,liveTie:l=>`${e(l)} just ended it.`,dare:(l,h)=>`${l}, ${h} takes it back.`,taunt:(l,h)=>l.length?`${Ko(l.slice(0,3))}, ${h} takes it.`:`${h} takes it.`,lost:["That family isn\u2019t here.","The link may be missing a letter."],wait:["Almost official.","We\u2019re waiting for Stripe to confirm your payment. This page keeps checking by itself. If nothing happens in a few minutes, write to support@placetta.com."],start:"Start your own family\u2019s mug",over:"This one is already settled.",err:{name:"That name won\u2019t fit on a sticker. Try a first name or nickname, up to 14 letters.",others:"One of those names won\u2019t work here. Use first names, with commas between them.",line:"That line won\u2019t work here. Keep it kind, with no links or numbers to call.",who:`Whose ${a} is it? Try a short name.`,need:"Whose name goes on it?",amount:"The smallest amount is $5, in whole dollars.",beat:l=>`Somebody just paid more. It takes ${l} now.`,slow:"That\u2019s a lot of tries. Give it a minute.",gone:"That family\u2019s mug isn\u2019t here any more.",over:"It\u2019s already final. Nobody can pay any more.",x:"The checkout didn\u2019t open, and nothing was charged. Try again in a moment."},c:{head:t("Certificate of Favoritism"),this:"This certifies that",is:l=>`is ${s(l)} ${a}.`,not:l=>l.length?`The following ${l.length===1?"is":"are"} not: ${Ko(l)}.`:"Nobody else applied.",was:l=>`${e(l)} was not consulted.`,final:"FINAL",tieHead:"Certificate of No Favorites".replace("Favorites",t("Favorites")),tieIs:l=>l.length?`loves ${Ko(l)}`:"loves every one of you",tieEnd:"exactly the same."}}}function Xx(i){let t=(u,d)=>i?d:u,e=u=>(i?u.hant:u.zh)||t("\u8C01","\u8AB0"),n=u=>u.verb[i?1:0],s=u=>e(u)+n(u),r=(u,d)=>u+(/[A-Za-z0-9.]$/.test(u)&&/^[\u3400-\u9fff]/.test(d)?" ":"")+d,a=(u,d)=>u+(/^[A-Za-z0-9]/.test(d)?" ":"")+d,o=u=>`${(u/100).toLocaleString("en-US")} \u7F8E\u5143`,c={mom:t("\u5144\u5F1F\u59D0\u59B9","\u5144\u5F1F\u59D0\u59B9"),dad:"\u5144\u5F1F\u59D0\u59B9",grandma:t("\u54EA\u4E2A\u8868\u4EB2","\u54EA\u500B\u8868\u89AA"),grandpa:t("\u54EA\u4E2A\u8868\u4EB2","\u54EA\u500B\u8868\u89AA"),dog:t("\u5BB6\u91CC\u522B\u4EBA","\u5BB6\u88E1\u5225\u4EBA"),cat:t("\u5BB6\u91CC\u522B\u4EBA","\u5BB6\u88E1\u5225\u4EBA"),boss:t("\u54EA\u4E2A\u540C\u4E8B","\u54EA\u500B\u540C\u4E8B"),chat:t("\u54EA\u4E2A\u7FA4\u53CB","\u54EA\u500B\u7FA4\u53CB"),own:t("\u522B\u4EBA","\u5225\u4EBA")},l={mom:[t("\u5927\u4F1F\u3001\u5C0F\u7EA2\u3001\u72D7\u72D7","\u5927\u5049\u3001\u5C0F\u7D05\u3001\u72D7\u72D7"),t("\u6211\u6BCF\u5468\u90FD\u6253\u7535\u8BDD\u3002","\u6211\u6BCF\u9031\u90FD\u6253\u96FB\u8A71\u3002")],dad:[t("\u5927\u4F1F\u3001\u5C0F\u7EA2","\u5927\u5049\u3001\u5C0F\u7D05"),t("\u4ED6\u7684\u51B7\u7B11\u8BDD\u6211\u90FD\u7B11\u4E86\u3002","\u4ED6\u7684\u51B7\u7B11\u8A71\u6211\u90FD\u7B11\u4E86\u3002")],grandma:[t("\u522B\u7684\u5B59\u5B50\u5B59\u5973","\u5225\u7684\u5B6B\u5B50\u5B6B\u5973"),t("\u6211\u6BCF\u6B21\u90FD\u6DFB\u7B2C\u4E8C\u7897\u996D\u3002","\u6211\u6BCF\u6B21\u90FD\u6DFB\u7B2C\u4E8C\u7897\u98EF\u3002")],grandpa:[t("\u522B\u7684\u5B59\u5B50\u5B59\u5973","\u5225\u7684\u5B6B\u5B50\u5B6B\u5973"),t("\u4E0B\u68CB\u6211\u90FD\u8BA9\u7740\u4ED6\u3002","\u4E0B\u68CB\u6211\u90FD\u8B93\u8457\u4ED6\u3002")],dog:[t("\u7238\u7238\u3001\u732B","\u7238\u7238\u3001\u8C93"),t("\u6211\u5403\u996D\u8001\u6389\u6E23\u3002","\u6211\u5403\u98EF\u8001\u6389\u6E23\u3002")],cat:[t("\u88AB\u5B83\u54AC\u8FC7\u7684\u4EBA","\u88AB\u7260\u54AC\u904E\u7684\u4EBA"),t("\u5B83\u6709\u4E00\u56DE\u5750\u5728\u6211\u65C1\u8FB9\u3002","\u7260\u6709\u4E00\u56DE\u5750\u5728\u6211\u65C1\u908A\u3002")],boss:[t("\u9500\u552E\u90E8\u5168\u4F53","\u696D\u52D9\u90E8\u5168\u9AD4"),t("\u4ED6\u8BB2\u9AD8\u5C14\u592B\uFF0C\u6211\u542C\u5B8C\u4E86\u3002","\u4ED6\u8B1B\u9AD8\u723E\u592B\uFF0C\u6211\u807D\u5B8C\u4E86\u3002")],chat:["\u963F\u660E",t("\u7FA4\u91CC\u7684\u7EA2\u5305\u90FD\u662F\u6211\u53D1\u7684\u3002","\u7FA4\u88E1\u7684\u7D05\u5305\u90FD\u662F\u6211\u767C\u7684\u3002")],own:[t("\u5176\u4ED6\u6240\u6709\u4EBA","\u5176\u4ED6\u6240\u6709\u4EBA"),t("\u95EE\u8C01\u90FD\u4E00\u6837\u3002","\u554F\u8AB0\u90FD\u4E00\u6A23\u3002")]},h=u=>({boss:t("\u5DE5\u4F5C\u7FA4","\u5DE5\u4F5C\u7FA4\u7D44"),chat:t("\u7FA4\u91CC","\u7FA4\u7D44"),dog:t("\u5BB6\u91CC\u7FA4","\u5BB6\u88E1\u7FA4\u7D44"),cat:t("\u5BB6\u91CC\u7FA4","\u5BB6\u88E1\u7FA4\u7D44"),own:t("\u7FA4\u91CC","\u7FA4\u7D44")})[u.id]??t("\u5BB6\u65CF\u7FA4","\u5BB6\u65CF\u7FA4\u7D44"),f=u=>u.join("\u3001");return{list:f,$:o,mark:t("\u53EA\u6B64\u4E00\u676F","\u53EA\u6B64\u4E00\u676F"),h:u=>[`${s(u)}${t("\u8C01\uFF1F","\u8AB0\uFF1F")}`,t("\u767D\u7EB8\u9ED1\u5B57\u5199\u6E05\u695A\u3002","\u767D\u7D19\u9ED1\u5B57\u5BEB\u6E05\u695A\u3002")],sub:(u,d="")=>`${d?`${d}\uFF0C`:""}${t(`\u628A\u4F60\u7684\u540D\u5B57\u8D34\u4E0A\u676F\u5B50\u3002\u5728${c[u.id]}\u51FA\u4EF7\u66F4\u9AD8\u4E4B\u524D\uFF0C${s(u)}\u7684\u5C31\u662F\u4F60\u3002`,`\u628A\u4F60\u7684\u540D\u5B57\u8CBC\u4E0A\u676F\u5B50\u3002\u5728${c[u.id]}\u51FA\u50F9\u66F4\u9AD8\u4E4B\u524D\uFF0C${s(u)}\u7684\u5C31\u662F\u4F60\u3002`)}`,chip:u=>u.id==="own"?t("\u522B\u4EBA","\u5225\u4EBA"):e(u),whoL:t("\u8C01\u7684\u5FC3\u5934\u597D\uFF1F","\u8AB0\u7684\u5FC3\u982D\u597D\uFF1F"),ownL:t("\u8C01\u6700\u7231\uFF1F","\u8AB0\u6700\u611B\uFF1F"),ownPh:t("\u6559\u7EC3","\u6559\u7DF4"),you:t("\u4F60\uFF1F","\u4F60\uFF1F"),name:t("\u4F60\u7684\u540D\u5B57","\u4F60\u7684\u540D\u5B57"),namePh:"\u5C0F\u7F8E",others:t("\u8C01\u4E0D\u662F\uFF1F","\u8AB0\u4E0D\u662F\uFF1F"),evid:t("\u4F60\u7684\u8BC1\u636E","\u4F60\u7684\u8B49\u64DA"),opt:t("\u53EF\u4E0D\u586B","\u53EF\u4E0D\u586B"),othersPh:u=>l[u.id][0],evidPh:u=>l[u.id][1],tiles:u=>[t("\u8FD9\u5C31\u5B9A\u4E86","\u9019\u5C31\u5B9A\u4E86"),t("\u4E0D\u597D\u62A2","\u4E0D\u597D\u6436"),t(`${u||"\u5927\u5BB6"}\uFF0C\u8BA4\u4E86\u5427`,`${u||"\u5927\u5BB6"}\uFF0C\u8A8D\u4E86\u5427`),t("\u81EA\u5DF1\u5B9A","\u81EA\u5DF1\u5B9A")],tilesTake:u=>[t("\u62A2\u8FC7\u6765","\u6436\u904E\u4F86"),t("\u4E0D\u597D\u62A2\u56DE\u53BB","\u4E0D\u597D\u6436\u56DE\u53BB"),t(`${u||"\u5927\u5BB6"}\uFF0C\u8BA4\u4E86\u5427`,`${u||"\u5927\u5BB6"}\uFF0C\u8A8D\u4E86\u5427`),t("\u81EA\u5DF1\u5B9A","\u81EA\u5DF1\u5B9A")],tilesKeep:[t("\u66F4\u96BE\u62A2","\u66F4\u96E3\u6436"),t("\u96BE\u4E0A\u52A0\u96BE","\u96E3\u4E0A\u52A0\u96E3"),t("\u5927\u5BB6\u6B7B\u5FC3\u5427","\u5927\u5BB6\u6B7B\u5FC3\u5427"),t("\u81EA\u5DF1\u5B9A","\u81EA\u5DF1\u5B9A")],pickL:t("\u51FA\u591A\u5C11\u7F8E\u5143\uFF1F","\u51FA\u591A\u5C11\u7F8E\u5143\uFF1F"),go:u=>t(`\u5C31\u662F\u6211\uFF0C${u}`,`\u5C31\u662F\u6211\uFF0C${u}`),free:t("\u5148\u53E3\u5934\u5BA3\u5E03\uFF0C\u4E0D\u82B1\u94B1","\u5148\u53E3\u982D\u5BA3\u5E03\uFF0C\u4E0D\u82B1\u9322"),busy:t("\u6B63\u5728\u6253\u5F00\u4ED8\u6B3E\u9875\u2026","\u6B63\u5728\u6253\u958B\u4ED8\u6B3E\u9801\u2026"),busyFree:t("\u6B63\u5728\u751F\u6210\u94FE\u63A5\u2026","\u6B63\u5728\u7522\u751F\u9023\u7D50\u2026"),fine:u=>t(`\u9A6C\u4E0A\u62FF\u5230\uFF1A\u8D34\u7740\u4F60\u540D\u5B57\u7684\u676F\u5B50\u56FE\u7247\u3001\u4E00\u5F20\u5956\u72B6\u3001\u4E00\u4E2A\u53D1\u5230${h(u)}\u7684\u94FE\u63A5\u3002\u4E0D\u5BC4\u5B9E\u7269\uFF0C${e(u)}\u672C\u4EBA\u672A\u53C2\u4E0E\u8BC4\u9009\u3002`,`\u99AC\u4E0A\u62FF\u5230\uFF1A\u8CBC\u8457\u4F60\u540D\u5B57\u7684\u676F\u5B50\u5716\u7247\u3001\u4E00\u5F35\u734E\u72C0\u3001\u4E00\u500B\u50B3\u5230${h(u)}\u7684\u9023\u7D50\u3002\u4E0D\u5BC4\u5BE6\u7269\uFF0C${e(u)}\u672C\u4EBA\u672A\u53C3\u8207\u8A55\u9078\u3002`),storyH:t("\u4E00\u822C\u662F\u8FD9\u4E48\u53D1\u5C55\u7684","\u4E00\u822C\u662F\u9019\u9EBC\u767C\u5C55\u7684"),story:[["\u5C0F\u7F8E",t("\u7ED3\u679C\u51FA\u6765\u4E86\u3002","\u7D50\u679C\u51FA\u4F86\u4E86\u3002"),t("\u5988\u5988\u6700\u75BC\u5C0F\u7F8E\u3002","\u5ABD\u5ABD\u6700\u75BC\u5C0F\u7F8E\u3002"),t("\u5927\u4F1F\uFF0C6 \u7F8E\u5143\u53EF\u4EE5\u62A2\u8D70\u3002","\u5927\u5049\uFF0C6 \u7F8E\u5143\u53EF\u4EE5\u6436\u8D70\u3002")],[t("\u5927\u4F1F","\u5927\u5049"),t("\u6211\u4E0D\u670D\u3002","\u6211\u4E0D\u670D\u3002"),t("\u5988\u5988\u6700\u75BC\u5927\u4F1F\u3002","\u5ABD\u5ABD\u6700\u75BC\u5927\u5049\u3002"),t("\u5C0F\u7F8E\uFF0C5 \u7F8E\u5143\u53EF\u4EE5\u62A2\u56DE\u6765\u3002","\u5C0F\u7F8E\uFF0C5 \u7F8E\u5143\u53EF\u4EE5\u6436\u56DE\u4F86\u3002")],[t("\u5988\u5988","\u5ABD\u5ABD"),t("\u90FD\u522B\u4E89\u4E86\u3002","\u90FD\u5225\u722D\u4E86\u3002"),"\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089\u3002",t("\u82B1\u4E86 20 \u7F8E\u5143\u624D\u6446\u5E73\u3002","\u82B1\u4E86 20 \u7F8E\u5143\u624D\u64FA\u5E73\u3002")]],storyP:t("\u4EE5\u4E0A\u4E3A\u793A\u4F8B\uFF0C\u60A8\u5BB6\u53EF\u80FD\u66F4\u70ED\u95F9\u3002","\u4EE5\u4E0A\u70BA\u793A\u4F8B\uFF0C\u60A8\u5BB6\u53EF\u80FD\u66F4\u71B1\u9B27\u3002"),certH:t("\u53D1\u5956\u72B6\u3002","\u767C\u734E\u72C0\u3002"),certP:t("\u5199\u660E\u8C01\u6700\u53D7\u5BA0\uFF0C\u4E5F\u5199\u660E\u8C01\u843D\u9009\u3002","\u5BEB\u660E\u8AB0\u6700\u53D7\u5BF5\uFF0C\u4E5F\u5BEB\u660E\u8AB0\u843D\u9078\u3002"),rulesH:t("\u89C4\u77E9\u5C31\u4E09\u6761\u3002","\u898F\u77E9\u5C31\u4E09\u689D\u3002"),rules:u=>[t("\u4E00\u5BB6\u53EA\u6709\u4E00\u4E2A\u676F\u5B50\uFF0C\u6709\u94FE\u63A5\u7684\u4EBA\u624D\u770B\u5F97\u5230\u3002","\u4E00\u5BB6\u53EA\u6709\u4E00\u500B\u676F\u5B50\uFF0C\u6709\u9023\u7D50\u7684\u4EBA\u624D\u770B\u5F97\u5230\u3002"),t("\u8C01\u4ED8\u7684\u603B\u6570\u6700\u591A\u5C31\u662F\u8C01\uFF0C\u4EE5\u524D\u4ED8\u8FC7\u7684\u4E5F\u7B97\u3002","\u8AB0\u4ED8\u7684\u7E3D\u6578\u6700\u591A\u5C31\u662F\u8AB0\uFF0C\u4EE5\u524D\u4ED8\u904E\u7684\u4E5F\u7B97\u3002"),t(`\u7B2C\u4E00\u7B14\u4ED8\u6B3E\u4E09\u5929\u540E\u5B9A\u6848\u3002${e(u)}\u51FA\u9762\uFF0C\u5F53\u573A\u6536\u573A\u3002`,`\u7B2C\u4E00\u7B46\u4ED8\u6B3E\u4E09\u5929\u5F8C\u5B9A\u6848\u3002${e(u)}\u51FA\u9762\uFF0C\u7576\u5834\u6536\u5834\u3002`)],faqH:t("\u5E38\u89C1\u95EE\u9898","\u5E38\u898B\u554F\u984C"),faq:u=>[[t(`\u94B1\u7ED9${e(u)}\u5417\uFF1F`,`\u9322\u7D66${e(u)}\u55CE\uFF1F`),t(`\u4E0D\u7ED9\uFF0C\u5F52\u672C\u5E97\u3002\u4E0D\u8FC7${e(u)}\u4F1A\u77E5\u9053\uFF0C\u4F60\u4EEC\u8C01\u80AF\u82B1\u8FD9\u4E2A\u94B1\u3002`,`\u4E0D\u7D66\uFF0C\u6B78\u672C\u5E97\u3002\u4E0D\u904E${e(u)}\u6703\u77E5\u9053\uFF0C\u4F60\u5011\u8AB0\u80AF\u82B1\u9019\u500B\u9322\u3002`)],[t("\u4F1A\u5BC4\u5B9E\u7269\u676F\u5B50\u5417\uFF1F","\u6703\u5BC4\u5BE6\u7269\u676F\u5B50\u55CE\uFF1F"),t("\u4E0D\u5BC4\u3002\u60A8\u62FF\u5230\u7684\u662F\u8D34\u7740\u540D\u5B57\u7684\u676F\u5B50\u56FE\u7247\u3001\u5956\u72B6\u548C\u4E13\u9875\uFF0C\u6240\u4EE5\u8D76\u5F97\u4E0A\u4ECA\u665A\u7684\u996D\u5C40\u3002","\u4E0D\u5BC4\u3002\u60A8\u62FF\u5230\u7684\u662F\u8CBC\u8457\u540D\u5B57\u7684\u676F\u5B50\u5716\u7247\u3001\u734E\u72C0\u548C\u5C08\u9801\uFF0C\u6240\u4EE5\u8D95\u5F97\u4E0A\u4ECA\u665A\u7684\u98EF\u5C40\u3002")],[t("\u88AB\u4EBA\u62A2\u8D70\u4E86\u600E\u4E48\u529E\uFF1F","\u88AB\u4EBA\u6436\u8D70\u4E86\u600E\u9EBC\u8FA6\uFF1F"),t("\u60A8\u7684\u540D\u5B57\u8FD8\u538B\u5728\u5E95\u4E0B\uFF0C\u676F\u5B50\u4E0A\u770B\u5F97\u89C1\uFF0C\u6D41\u6C34\u8D26\u91CC\u4E5F\u5728\u3002\u5B9A\u6848\u4E4B\u524D\uFF0C\u968F\u65F6\u53EF\u4EE5\u62A2\u56DE\u6765\u3002","\u60A8\u7684\u540D\u5B57\u9084\u58D3\u5728\u5E95\u4E0B\uFF0C\u676F\u5B50\u4E0A\u770B\u5F97\u898B\uFF0C\u6D41\u6C34\u5E33\u88E1\u4E5F\u5728\u3002\u5B9A\u6848\u4E4B\u524D\uFF0C\u96A8\u6642\u53EF\u4EE5\u6436\u56DE\u4F86\u3002")],[t(`${e(u)}\u80FD\u53EB\u505C\u5417\uFF1F`,`${e(u)}\u80FD\u53EB\u505C\u55CE\uFF1F`),t("\u80FD\u3002\u4ED8\u4E00\u6B21\uFF0C20 \u7F8E\u5143\u8D77\uFF0C\u676F\u5B50\u4E0A\u5199\u300C\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089\u300D\u3002\u5F53\u573A\u6536\u573A\uFF0C\u8C01\u4E5F\u4E0D\u80FD\u518D\u4ED8\u3002","\u80FD\u3002\u4ED8\u4E00\u6B21\uFF0C20 \u7F8E\u5143\u8D77\uFF0C\u676F\u5B50\u4E0A\u5BEB\u300C\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089\u300D\u3002\u7576\u5834\u6536\u5834\uFF0C\u8AB0\u4E5F\u4E0D\u80FD\u518D\u4ED8\u3002")],[t("\u80FD\u9000\u6B3E\u5417\uFF1F","\u80FD\u9000\u6B3E\u55CE\uFF1F"),t("\u51FA\u4E86\u6545\u969C\u53EF\u4EE5\u9000\uFF1B\u4ED8\u6B3E\u65F6\u88AB\u522B\u4EBA\u62A2\u5148\u4E00\u6B65\uFF0C\u4E5F\u53EF\u4EE5\u9000\u3002\u8F93\u7ED9\u5F1F\u5F1F\u4E0D\u7B97\u7406\u7531\u3002","\u51FA\u4E86\u6545\u969C\u53EF\u4EE5\u9000\uFF1B\u4ED8\u6B3E\u6642\u88AB\u5225\u4EBA\u6436\u5148\u4E00\u6B65\uFF0C\u4E5F\u53EF\u4EE5\u9000\u3002\u8F38\u7D66\u5F1F\u5F1F\u4E0D\u7B97\u7406\u7531\u3002")],[t("\u8C01\u5728\u8FD0\u8425\uFF1F","\u8AB0\u5728\u71DF\u904B\uFF1F"),t("\u5E97\u7531 AI \u6253\u7406\u3002Placetta Inc. \u901A\u8FC7 Stripe \u6536\u6B3E\uFF0C\u4ED8\u6B3E\u9875\u53EF\u80FD\u663E\u793A\u8FD9\u4E2A\u540D\u5B57\uFF0C\u94F6\u884C\u5361\u8D26\u5355\u4E0A\u4F1A\u5199 ONLY MUG\u3002\u6709\u4E8B\u8BF7\u5199\u4FE1\u5230 support@placetta.com\u3002","\u5E97\u7531 AI \u6253\u7406\u3002Placetta Inc. \u900F\u904E Stripe \u6536\u6B3E\uFF0C\u4ED8\u6B3E\u9801\u53EF\u80FD\u986F\u793A\u9019\u500B\u540D\u5B57\uFF0C\u4FE1\u7528\u5361\u5E33\u55AE\u4E0A\u6703\u5BEB ONLY MUG\u3002\u6709\u4E8B\u8ACB\u5BEB\u4FE1\u5230 support@placetta.com\u3002")]],foot:t("\u53EA\u6B64\u4E00\u676F\u3002\u8C01\u4ED8\u5F97\u591A\u5C31\u75BC\u8C01\uFF0C\u7B11\u70B9\u5C31\u5728\u8FD9\u513F\u3002","\u53EA\u6B64\u4E00\u676F\u3002\u8AB0\u4ED8\u5F97\u591A\u5C31\u75BC\u8AB0\uFF0C\u7B11\u9EDE\u5C31\u5728\u9019\u5152\u3002"),terms:t("\u6761\u6B3E\u4E0E\u9690\u79C1","\u689D\u6B3E\u8207\u96B1\u79C1"),best:t("\u5929\u4E0B\u7B2C\u4E00\u676F","\u5929\u4E0B\u7B2C\u4E00\u676F"),claim:(u,d)=>[t(`${r(u,"\u5BA3\u5E03\uFF0C")}${a(s(d),u)}\u3002`,`${r(u,"\u5BA3\u5E03\uFF0C")}${a(s(d),u)}\u3002`),t("\u6CA1\u82B1\u94B1\uFF0C\u4E0D\u7B97\u6570\u3002","\u6C92\u82B1\u9322\uFF0C\u4E0D\u7B97\u6578\u3002")],is:(u,d)=>`${a(s(d),u)}\u3002`,first:t("\u8FD9\u5C31\u5B9A\u4E86\u3002","\u9019\u5C31\u5B9A\u4E86\u3002"),took:u=>t(`${u}\uFF0C\u627F\u8BA9\u4E86\u3002`,`${u}\uFF0C\u627F\u8B93\u4E86\u3002`),again:t("\u53C8\u56DE\u6765\u4E86\u3002","\u53C8\u56DE\u4F86\u4E86\u3002"),final:t("\u5B9A\u6848\uFF0C\u4E0D\u518D\u66F4\u6539\u3002","\u5B9A\u6848\uFF0C\u4E0D\u518D\u66F4\u6539\u3002"),closing:t("\u65F6\u95F4\u5230\uFF0C\u7B49\u6700\u540E\u4E00\u7B14\u5230\u8D26\u3002","\u6642\u9593\u5230\uFF0C\u7B49\u6700\u5F8C\u4E00\u7B46\u5230\u5E33\u3002"),tie:(u,d)=>["\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089\u3002",t(`\u82B1\u4E86 ${d}\u624D\u6446\u5E73\u3002`,`\u82B1\u4E86 ${d}\u624D\u64FA\u5E73\u3002`)],tieIs:()=>"\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089\u3002",left:u=>t(`\u8FD8\u6709 ${u}\u5B9A\u6848`,`\u9084\u6709 ${u}\u5B9A\u6848`),span:u=>{let d=Math.max(1,Math.ceil(u/6e4)),p=Math.floor(d/1440),v=Math.floor(d%1440/60),g=d%60;return p?`${p} \u5929${v?` ${v} ${t("\u5C0F\u65F6","\u5C0F\u6642")}`:""}`:v?`${v} ${t("\u5C0F\u65F6","\u5C0F\u6642")}${g?` ${g} ${t("\u5206\u949F","\u5206\u9418")}`:""}`:`${g} ${t("\u5206\u949F","\u5206\u9418")}`},pickWho:t("\u8BE5\u662F\u8C01\uFF1F","\u8A72\u662F\u8AB0\uFF1F"),moreL:t("\u8865\u5145\u8BC1\u636E\uFF0C\u6216\u8005\u591A\u51FA\u4E00\u70B9","\u88DC\u5145\u8B49\u64DA\uFF0C\u6216\u8005\u591A\u51FA\u4E00\u9EDE"),else_:t("\u522B\u4EBA","\u5225\u4EBA"),put:(u,d)=>t(`${a("\u6362\u6210",u)}\uFF0C${d}`,`${a("\u63DB\u6210",u)}\uFF0C${d}`),putAny:u=>t(`\u6362\u4E2A\u540D\u5B57\uFF0C${u}`,`\u63DB\u500B\u540D\u5B57\uFF0C${u}`),makeIt:(u,d)=>t(`${a("\u5E94\u8BE5\u662F",u)}\uFF0C${d}`,`${a("\u61C9\u8A72\u662F",u)}\uFF0C${d}`),official:u=>t(`\u6B63\u5F0F\u6572\u5B9A\uFF0C${u}`,`\u6B63\u5F0F\u6572\u5B9A\uFF0C${u}`),takeBack:u=>t(`\u62A2\u56DE\u6765\uFF0C${u}`,`\u6436\u56DE\u4F86\uFF0C${u}`),keep:u=>t(`\u8BA9\u4EBA\u66F4\u96BE\u62A2\uFF0C${u}`,`\u8B93\u4EBA\u66F4\u96E3\u6436\uFF0C${u}`),newName:t("\u540D\u5B57","\u540D\u5B57"),evidOf:u=>u?`${r(u,t("\u7684\u8BC1\u636E","\u7684\u8B49\u64DA"))}`:t("\u8BC1\u636E","\u8B49\u64DA"),momH:u=>["chat","own"].includes(u.id)?t("\u770B\u4E0D\u4E0B\u53BB\u4E86\uFF1F","\u770B\u4E0D\u4E0B\u53BB\u4E86\uFF1F"):t(`\u60A8\u5C31\u662F${e(u)}\uFF1F`,`\u60A8\u5C31\u662F${e(u)}\uFF1F`),momP:t("\u60A8\u4E00\u51FA\u9762\u5C31\u6536\u573A\uFF1A\u4ED8\u4E00\u6B21\uFF0C\u676F\u5B50\u4E0A\u6539\u5199\u300C\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089\u300D\u3002\u8C01\u4E5F\u4E0D\u7B97\u8D62\uFF0C\u8C01\u4E5F\u4E0D\u80FD\u518D\u4ED8\u3002","\u60A8\u4E00\u51FA\u9762\u5C31\u6536\u5834\uFF1A\u4ED8\u4E00\u6B21\uFF0C\u676F\u5B50\u4E0A\u6539\u5BEB\u300C\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089\u300D\u3002\u8AB0\u4E5F\u4E0D\u7B97\u8D0F\uFF0C\u8AB0\u4E5F\u4E0D\u80FD\u518D\u4ED8\u3002"),momGo:u=>t(`\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089\uFF0C${u}`,`\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089\uFF0C${u}`),record:t("\u6D41\u6C34\u8D26","\u6D41\u6C34\u5E33"),ended:u=>t(`${e(u)}\u51FA\u9762\u6536\u573A`,`${e(u)}\u51FA\u9762\u6536\u5834`),late:t("\u5230\u8D26\u65F6\u5DF2\u7ECF\u6536\u573A\u3002\u5199\u4FE1\u7ED9\u6211\u4EEC\uFF0C\u6211\u4EEC\u9000\u6B3E\u3002","\u5230\u5E33\u6642\u5DF2\u7D93\u6536\u5834\u3002\u5BEB\u4FE1\u7D66\u6211\u5011\uFF0C\u6211\u5011\u9000\u6B3E\u3002"),losers:()=>t("\u843D\u9009","\u843D\u9078"),noLosers:"",mine:t("\u5B9A\u4E86\u3002","\u5B9A\u4E86\u3002"),tell:u=>t(`\u53D1\u5230${h(u)}`,`\u50B3\u5230${h(u)}`),copied:t("\u5DF2\u590D\u5236","\u5DF2\u8907\u88FD"),hold:t("\u957F\u6309\u56FE\u7247\uFF0C\u4FDD\u5B58\u6216\u8F6C\u53D1\u3002","\u9577\u6309\u5716\u7247\uFF0C\u5132\u5B58\u6216\u8F49\u50B3\u3002"),pic:t("\u4FDD\u5B58\u56FE\u7247","\u5132\u5B58\u5716\u7247"),cert:t("\u9886\u5956\u72B6","\u9818\u734E\u72C0"),sayFirst:u=>t(`\u5B9A\u4E86\uFF0C${s(u)}\u6211\u3002`,`\u5B9A\u4E86\uFF0C${s(u)}\u6211\u3002`),sayTook:u=>t(`\u66F4\u6B63\u4E00\u4E0B\uFF0C${s(u)}\u7684\u662F\u6211\u3002`,`\u66F4\u6B63\u4E00\u4E0B\uFF0C${s(u)}\u7684\u662F\u6211\u3002`),sayAgain:u=>t(`${s(u)}\u7684\uFF0C\u53C8\u662F\u6211\u3002`,`${s(u)}\u7684\uFF0C\u53C8\u662F\u6211\u3002`),sayClaim:u=>t(`${s(u)}\u6211\uFF0C\u4E0D\u670D\u6765\u8FA9\u3002`,`${s(u)}\u6211\uFF0C\u4E0D\u670D\u4F86\u8FAF\u3002`),sayTie:()=>t("\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089\uFF0C\u767D\u7EB8\u9ED1\u5B57\u5199\u7740\u5462\u3002","\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089\uFF0C\u767D\u7D19\u9ED1\u5B57\u5BEB\u8457\u5462\u3002"),sayIs:(u,d)=>`${a(s(d),u)}\uFF0C${t("\u8FD9\u5C31\u5B9A\u4E86\u3002","\u9019\u5C31\u5B9A\u4E86\u3002")}`,beaten:(u,d)=>t(`\u60A8\u4ED8\u6B3E\u65F6\uFF0C${u}\u62A2\u5148\u4E86\u4E00\u6B65\u3002\u518D\u52A0 ${d}\u5C31\u80FD\u62FF\u4E0B\u3002`,`\u60A8\u4ED8\u6B3E\u6642\uFF0C${u}\u6436\u5148\u4E86\u4E00\u6B65\u3002\u518D\u52A0 ${d}\u5C31\u80FD\u62FF\u4E0B\u3002`),live:u=>t(`${u}\u521A\u521A\u62A2\u8D70\u4E86\u3002`,`${u}\u525B\u525B\u6436\u8D70\u4E86\u3002`),liveTie:u=>t(`${e(u)}\u521A\u521A\u51FA\u9762\u6536\u573A\u3002`,`${e(u)}\u525B\u525B\u51FA\u9762\u6536\u5834\u3002`),dare:(u,d)=>t(`${u}\uFF0C${d}\u53EF\u4EE5\u62A2\u56DE\u6765\u3002`,`${u}\uFF0C${d}\u53EF\u4EE5\u6436\u56DE\u4F86\u3002`),taunt:(u,d)=>t(`${u.length?`${f(u.slice(0,3))}\uFF0C`:""}${d}\u53EF\u4EE5\u62A2\u8D70\u3002`,`${u.length?`${f(u.slice(0,3))}\uFF0C`:""}${d}\u53EF\u4EE5\u6436\u8D70\u3002`),lost:[t("\u8FD9\u5BB6\u7684\u676F\u5B50\u4E0D\u5728\u8FD9\u513F\u3002","\u9019\u5BB6\u7684\u676F\u5B50\u4E0D\u5728\u9019\u5152\u3002"),t("\u94FE\u63A5\u53EF\u80FD\u5C11\u4E86\u4E00\u4E2A\u5B57\u6BCD\u3002","\u9023\u7D50\u53EF\u80FD\u5C11\u4E86\u4E00\u500B\u5B57\u6BCD\u3002")],wait:[t("\u5C31\u5DEE\u4E00\u6B65\u3002","\u5C31\u5DEE\u4E00\u6B65\u3002"),t("\u6B63\u5728\u7B49 Stripe \u786E\u8BA4\u60A8\u7684\u4ED8\u6B3E\uFF0C\u672C\u9875\u4F1A\u81EA\u52A8\u5237\u65B0\u3002\u51E0\u5206\u949F\u540E\u8FD8\u6CA1\u597D\uFF0C\u8BF7\u5199\u4FE1\u5230 support@placetta.com\u3002","\u6B63\u5728\u7B49 Stripe \u78BA\u8A8D\u60A8\u7684\u4ED8\u6B3E\uFF0C\u672C\u9801\u6703\u81EA\u52D5\u66F4\u65B0\u3002\u5E7E\u5206\u9418\u5F8C\u9084\u6C92\u597D\uFF0C\u8ACB\u5BEB\u4FE1\u5230 support@placetta.com\u3002")],scan:u=>u?t("\u957F\u6309\u626B\u7801\uFF0C\u770B\u770B\u7ECF\u8FC7\u3002","\u6383\u63CF QR Code\uFF0C\u770B\u770B\u7D93\u904E\u3002"):t("\u4E0D\u670D\uFF1F\u957F\u6309\u626B\u7801\u6765\u62A2\u3002","\u4E0D\u670D\uFF1F\u6383\u63CF QR Code \u4F86\u6436\u3002"),start:t("\u5F00\u4E00\u4E2A\u81EA\u5BB6\u7684\u676F\u5B50","\u958B\u4E00\u500B\u81EA\u5BB6\u7684\u676F\u5B50"),over:t("\u8FD9\u4E00\u5BB6\u5DF2\u7ECF\u5B9A\u6848\u4E86\u3002","\u9019\u4E00\u5BB6\u5DF2\u7D93\u5B9A\u6848\u4E86\u3002"),err:{name:t("\u8FD9\u4E2A\u540D\u5B57\u8D34\u4E0D\u4E0A\u53BB\u3002\u8BF7\u7528\u540D\u5B57\u6216\u5C0F\u540D\uFF0C\u6700\u591A 14 \u4E2A\u5B57\u3002","\u9019\u500B\u540D\u5B57\u8CBC\u4E0D\u4E0A\u53BB\u3002\u8ACB\u7528\u540D\u5B57\u6216\u5C0F\u540D\uFF0C\u6700\u591A 14 \u500B\u5B57\u3002"),others:t("\u6709\u4E2A\u540D\u5B57\u4E0D\u80FD\u7528\u3002\u8BF7\u53EA\u5199\u540D\u5B57\uFF0C\u7528\u987F\u53F7\u9694\u5F00\u3002","\u6709\u500B\u540D\u5B57\u4E0D\u80FD\u7528\u3002\u8ACB\u53EA\u5BEB\u540D\u5B57\uFF0C\u7528\u9813\u865F\u9694\u958B\u3002"),line:t("\u8FD9\u53E5\u8BDD\u4E0D\u80FD\u7528\u3002\u8BF7\u53CB\u5584\u4E00\u4E9B\uFF0C\u4E0D\u8981\u653E\u94FE\u63A5\u6216\u7535\u8BDD\u3002","\u9019\u53E5\u8A71\u4E0D\u80FD\u7528\u3002\u8ACB\u53CB\u5584\u4E00\u4E9B\uFF0C\u4E0D\u8981\u653E\u9023\u7D50\u6216\u96FB\u8A71\u3002"),who:t("\u662F\u8C01\u7684\u5FC3\u5934\u597D\uFF1F\u5199\u4E2A\u77ED\u4E00\u70B9\u7684\u79F0\u547C\u3002","\u662F\u8AB0\u7684\u5FC3\u982D\u597D\uFF1F\u5BEB\u500B\u77ED\u4E00\u9EDE\u7684\u7A31\u547C\u3002"),need:t("\u676F\u5B50\u4E0A\u8D34\u8C01\u7684\u540D\u5B57\uFF1F","\u676F\u5B50\u4E0A\u8CBC\u8AB0\u7684\u540D\u5B57\uFF1F"),amount:t("\u6700\u5C11 5 \u7F8E\u5143\uFF0C\u987B\u4E3A\u6574\u6570\u3002","\u6700\u5C11 5 \u7F8E\u5143\uFF0C\u9808\u70BA\u6574\u6578\u3002"),beat:u=>t(`\u521A\u6709\u4EBA\u51FA\u4EF7\u66F4\u9AD8\uFF0C\u73B0\u5728\u8981 ${u}\u3002`,`\u525B\u6709\u4EBA\u51FA\u50F9\u66F4\u9AD8\uFF0C\u73FE\u5728\u8981 ${u}\u3002`),slow:t("\u8BD5\u5F97\u592A\u5FEB\u4E86\uFF0C\u8FC7\u4E00\u5206\u949F\u518D\u6765\u3002","\u8A66\u5F97\u592A\u5FEB\u4E86\uFF0C\u904E\u4E00\u5206\u9418\u518D\u4F86\u3002"),gone:t("\u8FD9\u5BB6\u7684\u676F\u5B50\u5DF2\u7ECF\u4E0D\u5728\u4E86\u3002","\u9019\u5BB6\u7684\u676F\u5B50\u5DF2\u7D93\u4E0D\u5728\u4E86\u3002"),over:t("\u5DF2\u7ECF\u5B9A\u6848\uFF0C\u4E0D\u80FD\u518D\u4ED8\u4E86\u3002","\u5DF2\u7D93\u5B9A\u6848\uFF0C\u4E0D\u80FD\u518D\u4ED8\u4E86\u3002"),x:t("\u4ED8\u6B3E\u9875\u6CA1\u6253\u5F00\uFF0C\u4E5F\u6CA1\u6709\u6263\u6B3E\u3002\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002","\u4ED8\u6B3E\u9801\u6C92\u6253\u958B\uFF0C\u4E5F\u6C92\u6709\u6263\u6B3E\u3002\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")},c:{head:t("\u5956\u72B6","\u734E\u72C0"),title:u=>`\u300C${s(u)}${t("\u7684","\u7684")}${u.noun}\u300D`,contest:u=>`\u300C${s(u)}${t("\u8C01","\u8AB0")}\u300D`,was:u=>t(`${e(u)}\u672C\u4EBA\u672A\u53C2\u4E0E\u8BC4\u9009\u3002`,`${e(u)}\u672C\u4EBA\u672A\u53C3\u8207\u8A55\u9078\u3002`)}}}var Ai=(i,t)=>i==="en"?$x(t):Xx(i==="hant");var sf=i=>i.charAt(0).toUpperCase()+i.slice(1),af=(i,t)=>{let e=i/100,n=Number.isInteger(e)?e.toLocaleString("en-US"):e.toFixed(2);return t==="en"?`$${n}`:`${n} \u7F8E\u5143`},of=(i,t)=>{let e=Math.max(0,Math.floor(i/6e4)),n=Math.floor(e/1440),s=Math.floor(e%1440/60),r=e%60;return t(n,s,r)},qx=(i,t,e)=>{let n=(s,r)=>`${s} ${r}${s===1?"":"s"}`;return i?t?`${n(i,"day")} and ${n(t,"hour")}`:n(i,"day"):t?e?`${n(t,"hour")} and ${n(e,"minute")}`:n(t,"hour"):e?n(e,"minute"):"less than a minute"},Yx=(i,t,e,n)=>i?`${i} \u5929${t?` ${t} ${n}`:""}`:t?`${t} ${n}${e?` ${e} \u5206${n==="\u5C0F\u65F6"?"\u949F":"\u9418"}`:""}`:e?`${e} \u5206${n==="\u5C0F\u65F6"?"\u949F":"\u9418"}`:`\u4E0D\u5230 1 \u5206${n==="\u5C0F\u65F6"?"\u949F":"\u9418"}`,lf=(i,t)=>new Intl.DateTimeFormat(t==="en"?"en-US":t==="zh"?"zh-CN":"zh-TW",{dateStyle:"long",timeStyle:"short"}).format(i),Zx=["January","February","March","April","May","June","July","August","September","October","November","December"],Qc=(i,t)=>{if(i==="2026")return t==="en"?"2026":"2026 \u5E74\u5EA6";let[e,n]=i.split("-");return t==="en"?`${Zx[n-1]} ${e}`:`${e} \u5E74 ${+n} \u6708`},Jx={code:"en",mark:"The Only Mug",all:"All the mugs",per:i=>Qc(i,"en"),when:i=>lf(i,"en"),span:i=>of(i,qx),$:i=>af(i,"en"),h1:i=>({dog:["Everyone has the world\u2019s best dog.","Only one dog has the mug."],cat:["Every cat thinks it\u2019s the best.","Only one cat has the mug."],coffee:["Every coffee shop says it\u2019s the world\u2019s best.","Only one has the mug."],startup:["Every startup says it\u2019s the best.","Only one has the mug."],new:["World\u2019s best what?","If the mug doesn\u2019t exist, start it."]})[i.id]??(i.made?[`Plenty claim to be the World\u2019s Best ${i.en}.`,"Only one has the mug."]:[`There are millions of World\u2019s Best ${i.en} mugs.`,"This is the only one that counts."]),sub:i=>i.id==="new"?"Name it after anything. Whoever you put on it holds it until someone pays more.":i.id==="startup"?"Put your name on it. It\u2019s yours until someone pays more.":i.thing?`Put ${i.thing[0]}\u2019s name on it. It\u2019s theirs until someone pays more.`:i.made?"Put a name on it. They hold it until someone pays more.":`Put ${i.w[2]} name on it. ${sf(i.w[0])} hold${i.w[0]==="they"?"":"s"} it until someone pays more.`,who:"Who\u2019s it for?",other:"Your own",title:"World\u2019s best",titlePh:"Falafel",name:i=>i.id==="startup"?"Your startup\u2019s name":i.id==="coffee"?"The coffee shop\u2019s name":i.id==="new"||i.made?"Who gets it?":`Your ${i.en.toLowerCase()}\u2019s name`,namePh:i=>({mom:"Linda",dad:"Bob",grandma:"Nana Rose",grandpa:"Papa Joe",dog:"Biscuit",cat:"Mochi",coffee:"The one on the sign",startup:"Acme"})[i.id]??"First name or nickname",why:i=>`Why ${i.thing?`this ${i.thing[1]}`:i.w[1]}?`,opt:"Optional",whyPh:i=>({mom:"Drove four hours with soup.",dad:"Has fixed that sink nine times.",dog:"Ate a whole ham. Sorry about nothing.",cat:"Has never once come when called.",grandma:"Hands you a twenty like it\u2019s a state secret.",grandpa:"Still says \u201Cthe computer\u201D like it\u2019s one place.",boss:"Cancelled the Friday meeting.",coffee:"Knows my order. Judges it.",startup:"Two customers. One is my mom.",teacher:"Learned all 31 names on day one.",nurse:"Stayed an hour after the shift.",wife:"Laughs before I finish the joke.",husband:"Warms up the car."})[i.id]??"One line. Make it count.",from:"From",fromPh:"Your name",pick:{list:"Joins the list",take:"Takes the mug",start:"Starts the mug",hard:"Harder to take",luck:"Good luck, everyone",other:"You pick",otherPh:"Amount in dollars",more:"Adds to the lead"},go:(i,t,e,n)=>{let s=t||i.thing?.[0]||i.w[1];return n==="list"?`Put ${s} on the list, ${e}`:n==="start"?`Start the mug, ${e}`:`Give ${s} the mug, ${e}`},busy:"Opening the checkout",get:(i,t)=>`You get a picture to text, a certificate to print and ${i.w[2]} own page, about a minute from now.${t?` Which is good, because it\u2019s ${t}.`:""}`,open:"Nobody holds it yet.",held:i=>`${i} holds it.`,list:i=>i===1?"See the list":`See all ${i}`,left:(i,t)=>{let e=Math.ceil(t/864e5),n=e>1?`${e} days left`:`${Math.max(1,Math.ceil(t/36e5))} hours left`;return i==="2026"?`${n} in 2026. Whoever holds it at midnight on New Year\u2019s Eve keeps the title for good.`:`${n}. Whoever holds it when ${Qc(i,"en")} ends keeps the title for good.`},grid:["One of each.","Pick a mug. The price is whatever it takes to beat whoever has it."],best:i=>`World\u2019s Best ${i.en}`,by:i=>`Held by ${i}`,none:"Nobody yet",takes:i=>`${i} takes it`,make:["Need a mug that doesn\u2019t exist?","World\u2019s Best Falafel. World\u2019s Best Group Chat. You start it, the rest of the world can fight you for it.",i=>`Start a new mug, ${i}`],started:"Started by you people",gifts:["What arrives in a minute",["A picture to text","The mug with the name on it, sized for a phone."],["A certificate to print","One page, Letter or A4. It declares every other mug incorrect."],["A page of their own","It counts how long they\u2019ve held it, to the minute."]],rules:["The rules. All three.","There\u2019s one mug per title. That\u2019s the whole idea.","Whoever has been paid for the most holds it. Everyone else is on the list underneath.",i=>i==="2026"?"At midnight on New Year\u2019s Eve, California time, the 2026 mug closes and the name on it stays for good. January\u2019s starts again at $5.":"At midnight on the last day of the month, California time, the mug closes and the name on it stays for good. The next one starts again at $5."],faq:["Questions",["Is this real?","As real as the other mugs, except there\u2019s only one. No judges, no government, no votes. The ranking is money, and we say so."],["Do I get an actual mug?","No. You get a picture of it with the name on, a certificate and a page. That\u2019s how it can be there tonight."],["What if someone takes it?","The name stays on the list, and the page keeps the dates it was held. Add to the total any time to take it back."],["Can I get my money back?","If something didn\u2019t work, yes. Also if someone took the mug while you were paying. Being outbid later isn\u2019t a reason, because that\u2019s the game."],["Who\u2019s behind this?","An AI runs the shop. Placetta Inc. takes the payments through Stripe, so you may see that name at checkout. Your card statement will say ONLY MUG. Write to support@placetta.com."]],foot:"The Only Mug. The ranking is paid, and that\u2019s the joke.",terms:"Terms and privacy",err:{name:"That name won\u2019t fit on the mug. Try a first name or nickname, no links.",line:"That line won\u2019t work here. Keep it kind, with no links or numbers to call.",from:"Try a first name for \u201CFrom\u201D.",title:"Try another title, up to 22 letters.",amount:"The smallest amount is $5, in whole dollars.",new:"A new mug starts at $19.",need:"Whose name goes on it?",needTitle:"World\u2019s best what?",slow:"That\u2019s a lot of tries. Give it a minute.",gone:"That entry isn\u2019t on the list any more.",x:"The checkout didn\u2019t open, and nothing was charged. Try again in a moment.",net:"The live list isn\u2019t loading. You can still look around."},is:(i,t)=>`${i} is the World\u2019s Best ${t.en}.`,was:(i,t,e)=>`${i} was the World\u2019s Best ${t.en} of ${e}.`,rank:(i,t,e,n)=>`${i} is No. ${t} on the World\u2019s Best ${n.en} list.`,wasRank:(i,t,e,n,s)=>`${i} finished ${s} at No. ${t}, World\u2019s Best ${n.en}.`,heldFor:(i,t)=>`${i.thing?`This ${i.thing[1]} has`:`${sf(i.w[0])}${i.w[0]==="they"?"\u2019ve":"\u2019s"}`} held the only mug that counts for ${t}.`,until:(i,t,e)=>`${e} has the mug. ${t} more gives it to ${i}.`,sign:i=>`From ${i}`,overNote:"That title is closed for good.",steal:(i,t,e)=>`Take it from ${e}, ${t}`,keep:(i,t)=>`Make it harder to take, ${t}`,back:(i,t)=>`Give ${i} the mug, ${t}`,own:"Put someone else on a mug",again:"See today\u2019s mugs",got:(i,t)=>[`${i} has the mug.`,`It\u2019s settled. World\u2019s Best ${t.en}.`],gotList:(i,t,e)=>[`${i} is on the list.`,`No. ${t}, World\u2019s Best ${e.en}.`],late:(i,t)=>`${i} moved up while you were paying. ${t} more takes the mug.`,now:"Now give it",send:"Send link",pic:"Save picture",cert:"Get certificate",copied:"Copied",saveLink:"Keep this link. It\u2019s how you get back here.",fight:"Then start something",copy:"Copy",text:(i,t,e)=>`${i} is officially the World\u2019s Best ${t.en}. There\u2019s only one mug, and ${t.pet?`this ${t.thing[1]} has`:t.w[0]==="they"?"they have":`${t.w[0]} has`} it. ${e}`,textList:(i,t,e,n)=>`${i} is officially No. ${t} on the World\u2019s Best ${e.en} list. ${n}`,tease:(i,t,e)=>t.pet?`${i} has the World\u2019s Best ${t.en} mug. Yours isn\u2019t even on the list. ${e}`:t.id==="startup"?`${i} has the World\u2019s Best Startup mug. Yours isn\u2019t even on the list. ${e}`:t.id==="coffee"?`${i} has the World\u2019s Best Coffee Shop mug. It\u2019s official now. ${e}`:["mom","dad","grandma","grandpa"].includes(t.id)?`${t.en} has the World\u2019s Best ${t.en} mug. I paid for it. You didn\u2019t. ${e}`:`${i} has the only World\u2019s Best ${t.en} mug that counts. Beat that. ${e}`,listH:(i,t)=>`World\u2019s Best ${i.en}, ${t}`,listEmpty:"Nobody\u2019s on this list yet. The first name takes the mug.",close:"Close",wait:"Checking the payment",fail:["That payment hasn\u2019t gone through.","Nothing was charged. You can try again."],lost:["That page isn\u2019t here.","The name may have been taken down, or the link is missing a letter."],home:"See the mugs",c:{head:"The Only Mug",one:"This settles it.",is:i=>`is the World\u2019s Best ${i.en}`,no:(i,t)=>`is No. ${i} on the World\u2019s Best ${t.en} list`,took:i=>`Took the mug on ${i}.`,joined:i=>`Joined the list on ${i}.`,all:"All other mugs making this claim are incorrect.",from:"Presented by",no_:"Entry",print:"Print",pdf:"Save as PDF"}},rf=i=>{let t=(a,o)=>i?o:a,e=i?"hant":"zh",n=a=>a.word||a[e],s=a=>a.who==="she"?"\u5979":a.who==="he"?"\u4ED6":a.pet?t("\u5B83","\u7260"):a.shop?"\u5B83":" TA",r=(a,o)=>a===" TA"?` TA ${o}`.replace(/ ([，。])/,"$1"):a+o;return{code:e,mark:"\u5929\u4E0B\u7B2C\u4E00\u676F",all:t("\u5168\u90E8\u676F\u5B50","\u5168\u90E8\u676F\u5B50"),per:a=>Qc(a,e),when:a=>lf(a,e),span:a=>of(a,(o,c,l)=>Yx(o,c,l,t("\u5C0F\u65F6","\u5C0F\u6642"))),$:a=>af(a,e),h1:a=>({dog:[t("\u8C01\u5BB6\u72D7\u72D7\u4E0D\u662F\u5929\u4E0B\u7B2C\u4E00\uFF1F","\u8AB0\u5BB6\u72D7\u72D7\u4E0D\u662F\u5929\u4E0B\u7B2C\u4E00\uFF1F"),"\u53EF\u676F\u5B50\u53EA\u6709\u9019\u4E00\u500B\u3002"],cat:[t("\u6BCF\u53EA\u732B\u90FD\u89C9\u5F97\u81EA\u5DF1\u5929\u4E0B\u7B2C\u4E00\u3002","\u6BCF\u96BB\u8C93\u90FD\u89BA\u5F97\u81EA\u5DF1\u5929\u4E0B\u7B2C\u4E00\u3002"),"\u53EF\u676F\u5B50\u53EA\u6709\u9019\u4E00\u500B\u3002"],coffee:[t("\u5BB6\u5BB6\u5496\u5561\u5E97\u90FD\u8BF4\u81EA\u5DF1\u5929\u4E0B\u7B2C\u4E00\u3002","\u5BB6\u5BB6\u5496\u5561\u5E97\u90FD\u8AAA\u81EA\u5DF1\u5929\u4E0B\u7B2C\u4E00\u3002"),"\u53EF\u676F\u5B50\u53EA\u6709\u9019\u4E00\u500B\u3002"],startup:[t("\u6BCF\u5BB6\u521B\u4E1A\u516C\u53F8\u90FD\u8BF4\u81EA\u5DF1\u6700\u5F3A\u3002","\u6BCF\u5BB6\u65B0\u5275\u516C\u53F8\u90FD\u8AAA\u81EA\u5DF1\u6700\u5F37\u3002"),"\u53EF\u676F\u5B50\u53EA\u6709\u9019\u4E00\u500B\u3002"],new:[t("\u5929\u4E0B\u7B2C\u4E00\u4EC0\u4E48\uFF1F","\u5929\u4E0B\u7B2C\u4E00\u4EC0\u9EBC\uFF1F"),t("\u8FD8\u6CA1\u6709\u7684\u676F\u5B50\uFF0C\u4F60\u6765\u5F00\u3002","\u9084\u6C92\u6709\u7684\u676F\u5B50\uFF0C\u4F60\u4F86\u958B\u3002")]})[a.id]?.map((o,c)=>c&&!i?o.replace("\u9019\u4E00\u500B","\u8FD9\u4E00\u4E2A"):o)??[t(`\u300C\u5929\u4E0B\u7B2C\u4E00${n(a)}\u300D\u7684\u676F\u5B50\u6EE1\u8857\u90FD\u662F\u3002`,`\u300C\u5929\u4E0B\u7B2C\u4E00${n(a)}\u300D\u7684\u676F\u5B50\u6EFF\u8857\u90FD\u662F\u3002`),t("\u7B97\u6570\u7684\uFF0C\u53EA\u6709\u8FD9\u4E00\u4E2A\u3002","\u7B97\u6578\u7684\uFF0C\u53EA\u6709\u9019\u4E00\u500B\u3002")],sub:a=>{let o=s(a);return a.id==="startup"?t("\u5199\u4E0A\u4F60\u5BB6\u7684\u540D\u5B57\uFF0C\u676F\u5B50\u5C31\u662F\u4F60\u7684\uFF0C\u76F4\u5230\u6709\u4EBA\u51FA\u4EF7\u66F4\u9AD8\u3002","\u5BEB\u4E0A\u4F60\u5BB6\u7684\u540D\u5B57\uFF0C\u676F\u5B50\u5C31\u662F\u4F60\u7684\uFF0C\u76F4\u5230\u6709\u4EBA\u51FA\u50F9\u66F4\u9AD8\u3002"):a.shop?t("\u5199\u4E0A\u5E97\u540D\uFF0C\u676F\u5B50\u5C31\u5F52\u5B83\uFF0C\u76F4\u5230\u6709\u4EBA\u51FA\u4EF7\u66F4\u9AD8\u3002","\u5BEB\u4E0A\u5E97\u540D\uFF0C\u676F\u5B50\u5C31\u6B78\u5B83\uFF0C\u76F4\u5230\u6709\u4EBA\u51FA\u50F9\u66F4\u9AD8\u3002"):a.id==="new"?t("\u540D\u76EE\u968F\u4F60\u5B9A\u3002\u5199\u4E0A\u540D\u5B57\uFF0C\u676F\u5B50\u5C31\u5F52 TA\uFF0C\u76F4\u5230\u6709\u4EBA\u51FA\u4EF7\u66F4\u9AD8\u3002","\u540D\u76EE\u96A8\u4F60\u5B9A\u3002\u5BEB\u4E0A\u540D\u5B57\uFF0C\u676F\u5B50\u5C31\u6B78 TA\uFF0C\u76F4\u5230\u6709\u4EBA\u51FA\u50F9\u66F4\u9AD8\u3002"):t(`\u5199\u4E0A${r(o,"\u7684\u540D\u5B57")}\uFF0C\u676F\u5B50\u5C31\u5F52${o}\uFF0C\u76F4\u5230\u6709\u4EBA\u51FA\u4EF7\u66F4\u9AD8\u3002`,`\u5BEB\u4E0A${r(o,"\u7684\u540D\u5B57")}\uFF0C\u676F\u5B50\u5C31\u6B78${o}\uFF0C\u76F4\u5230\u6709\u4EBA\u51FA\u50F9\u66F4\u9AD8\u3002`)},who:t("\u9001\u7ED9\u8C01\uFF1F","\u9001\u7D66\u8AB0\uFF1F"),other:t("\u81EA\u5DF1\u5F00\u4E00\u4E2A","\u81EA\u5DF1\u958B\u4E00\u500B"),title:"\u5929\u4E0B\u7B2C\u4E00",titlePh:t("\u725B\u8089\u9762","\u725B\u8089\u9EB5"),name:a=>a.shop?t("\u5E97\u540D\u6216\u516C\u53F8\u540D","\u5E97\u540D\u6216\u516C\u53F8\u540D"):a.id==="new"||a.made?t("\u676F\u5B50\u5F52\u8C01\uFF1F","\u676F\u5B50\u6B78\u8AB0\uFF1F"):t(`${n(a)}\u7684\u540D\u5B57`,`${n(a)}\u7684\u540D\u5B57`),namePh:a=>({mom:t("\u6797\u7F8E\u534E","\u6797\u7F8E\u83EF"),dad:t("\u8001\u9648","\u8001\u9673"),dog:"\u65FA\u8D22",cat:t("\u5E74\u7CD5","\u5E74\u7CD5"),startup:t("\u4F60\u5BB6\u7684\uFF0C\u6216\u5BF9\u624B\u7684","\u4F60\u5BB6\u7684\uFF0C\u6216\u5C0D\u624B\u7684")})[a.id]??t("\u540D\u5B57\u6216\u5C0F\u540D","\u540D\u5B57\u6216\u5C0F\u540D"),why:()=>t("\u51ED\u4EC0\u4E48\uFF1F","\u6191\u4EC0\u9EBC\uFF1F"),opt:t("\u53EF\u4E0D\u586B","\u53EF\u4E0D\u586B"),whyPh:a=>({mom:t("\u5750\u516D\u5C0F\u65F6\u9AD8\u94C1\u6765\u7ED9\u6211\u505A\u996D\u3002","\u5750\u516D\u5C0F\u6642\u9AD8\u9435\u4F86\u7D66\u6211\u505A\u98EF\u3002"),dad:t("\u5634\u4E0A\u8BF4\u4E0D\u7528\uFF0C\u624B\u673A\u58F3\u6362\u4E86\u4E09\u5E74\u3002","\u5634\u4E0A\u8AAA\u4E0D\u7528\uFF0C\u624B\u6A5F\u6BBC\u7528\u4E86\u4E09\u5E74\u3002"),dog:t("\u62C6\u4E86\u6C99\u53D1\uFF0C\u6BEB\u65E0\u6094\u610F\u3002","\u62C6\u4E86\u6C99\u767C\uFF0C\u6BEB\u7121\u6094\u610F\u3002"),cat:t("\u53EB\u4E86\u4ECE\u6765\u4E0D\u6765\u3002","\u53EB\u4E86\u5F9E\u4F86\u4E0D\u4F86\u3002"),boss:t("\u5468\u4E94\u4E0B\u5348\u53D6\u6D88\u4E86\u4F8B\u4F1A\u3002","\u9031\u4E94\u4E0B\u5348\u53D6\u6D88\u4E86\u4F8B\u6703\u3002")})[a.id]??t("\u5C31\u4E00\u53E5\uFF0C\u5199\u72E0\u4E00\u70B9\u3002","\u5C31\u4E00\u53E5\uFF0C\u5BEB\u72E0\u4E00\u9EDE\u3002"),from:t("\u8C01\u9001\u7684","\u8AB0\u9001\u7684"),fromPh:t("\u4F60\u7684\u540D\u5B57","\u4F60\u7684\u540D\u5B57"),pick:{list:t("\u5148\u4E0A\u699C","\u5148\u4E0A\u699C"),take:t("\u62FF\u4E0B\u676F\u5B50","\u62FF\u4E0B\u676F\u5B50"),start:t("\u5F00\u8FD9\u4E2A\u676F","\u958B\u9019\u500B\u676F"),hard:t("\u8BA9\u4EBA\u4E0D\u597D\u62A2","\u8B93\u4EBA\u4E0D\u597D\u6436"),luck:t("\u5404\u4F4D\u8BF7\u4FBF","\u5404\u4F4D\u8ACB\u4FBF"),other:t("\u81EA\u5DF1\u5B9A","\u81EA\u5DF1\u5B9A"),otherPh:t("\u91D1\u989D\uFF08\u7F8E\u5143\uFF09","\u91D1\u984D\uFF08\u7F8E\u5143\uFF09"),more:t("\u62C9\u5F00\u5DEE\u8DDD","\u62C9\u958B\u5DEE\u8DDD")},go:(a,o,c,l)=>{let h=o||s(a);return l==="list"?t(`\u8BA9${r(h,"\u4E0A\u699C")}\uFF0C${c}`,`\u8B93${r(h,"\u4E0A\u699C")}\uFF0C${c}`):l==="start"?t(`\u5F00\u8FD9\u4E2A\u676F\uFF0C${c}`,`\u958B\u9019\u500B\u676F\uFF0C${c}`):t(`\u628A\u676F\u5B50\u9001\u7ED9${h}\uFF0C${c}`,`\u628A\u676F\u5B50\u9001\u7D66${h}\uFF0C${c}`)},busy:t("\u6B63\u5728\u6253\u5F00\u4ED8\u6B3E\u9875","\u6B63\u5728\u6253\u958B\u4ED8\u6B3E\u9801"),get:()=>t("\u4E00\u5206\u949F\u5185\u62FF\u5230\uFF1A\u80FD\u53D1\u5FAE\u4FE1\u7684\u56FE\u7247\u3001\u80FD\u6253\u5370\u7684\u5956\u72B6\uFF0C\u8FD8\u6709\u4E13\u5C5E\u9875\u9762\u3002","\u4E00\u5206\u9418\u5167\u62FF\u5230\uFF1A\u80FD\u50B3\u7D66\u670B\u53CB\u7684\u5716\u7247\u3001\u80FD\u5217\u5370\u7684\u734E\u72C0\uFF0C\u9084\u6709\u5C08\u5C6C\u9801\u9762\u3002"),open:t("\u76EE\u524D\u65E0\u4EBA\u6301\u676F\u3002","\u76EE\u524D\u7121\u4EBA\u6301\u676F\u3002"),held:a=>t(`\u73B0\u5728\u5F52${a}\u3002`,`\u73FE\u5728\u6B78${a}\u3002`),list:a=>a===1?t("\u770B\u699C\u5355","\u770B\u699C\u55AE"):t(`\u770B\u5168\u90E8 ${a} \u4F4D`,`\u770B\u5168\u90E8 ${a} \u4F4D`),left:(a,o)=>{let c=Math.ceil(o/864e5),l=c>1?t(`\u8FD8\u5269 ${c} \u5929`,`\u9084\u5269 ${c} \u5929`):t(`\u8FD8\u5269 ${Math.max(1,Math.ceil(o/36e5))} \u5C0F\u65F6`,`\u9084\u5269 ${Math.max(1,Math.ceil(o/36e5))} \u5C0F\u6642`);return a==="2026"?t(`${l}\u3002\u8DE8\u5E74\u96F6\u70B9\uFF08\u52A0\u5DDE\u65F6\u95F4\uFF09\u676F\u5B50\u5728\u8C01\u624B\u91CC\uFF0C2026 \u5E74\u7684\u5929\u4E0B\u7B2C\u4E00\u5C31\u6C38\u8FDC\u662F\u8C01\u3002`,`${l}\u3002\u8DE8\u5E74\u96F6\u9EDE\uFF08\u52A0\u5DDE\u6642\u9593\uFF09\u676F\u5B50\u5728\u8AB0\u624B\u88E1\uFF0C2026 \u5E74\u7684\u5929\u4E0B\u7B2C\u4E00\u5C31\u6C38\u9060\u662F\u8AB0\u3002`):t(`${l}\u3002\u6708\u5E95\u96F6\u70B9\uFF08\u52A0\u5DDE\u65F6\u95F4\uFF09\u676F\u5B50\u5728\u8C01\u624B\u91CC\uFF0C\u5934\u8854\u5C31\u6C38\u8FDC\u5F52\u8C01\u3002`,`${l}\u3002\u6708\u5E95\u96F6\u9EDE\uFF08\u52A0\u5DDE\u6642\u9593\uFF09\u676F\u5B50\u5728\u8AB0\u624B\u88E1\uFF0C\u982D\u929C\u5C31\u6C38\u9060\u6B78\u8AB0\u3002`)},grid:[t("\u6BCF\u6837\u53EA\u6709\u4E00\u4E2A\u3002","\u6BCF\u6A23\u53EA\u6709\u4E00\u500B\u3002"),t("\u6311\u4E00\u4E2A\u3002\u4EF7\u683C\u5C31\u662F\u6BD4\u73B0\u4EFB\u591A\u51FA\u4E00\u7F8E\u5143\u3002","\u6311\u4E00\u500B\u3002\u50F9\u683C\u5C31\u662F\u6BD4\u73FE\u4EFB\u591A\u51FA\u4E00\u7F8E\u5143\u3002")],best:a=>`\u5929\u4E0B\u7B2C\u4E00${n(a)}`,by:a=>t(`\u73B0\u5F52${a}`,`\u73FE\u6B78${a}`),none:t("\u65E0\u4EBA\u6301\u676F","\u7121\u4EBA\u6301\u676F"),takes:a=>t(`${a}\u62FF\u4E0B`,`${a}\u62FF\u4E0B`),make:[t("\u60F3\u8981\u7684\u676F\u5B50\u8FD8\u6CA1\u6709\uFF1F","\u60F3\u8981\u7684\u676F\u5B50\u9084\u6C92\u6709\uFF1F"),t("\u5929\u4E0B\u7B2C\u4E00\u725B\u8089\u9762\uFF0C\u5929\u4E0B\u7B2C\u4E00\u5BA4\u53CB\u3002\u4F60\u6765\u5F00\u676F\uFF0C\u5929\u4E0B\u4EBA\u6765\u62A2\u3002","\u5929\u4E0B\u7B2C\u4E00\u725B\u8089\u9EB5\uFF0C\u5929\u4E0B\u7B2C\u4E00\u5BA4\u53CB\u3002\u4F60\u4F86\u958B\u676F\uFF0C\u5929\u4E0B\u4EBA\u4F86\u6436\u3002"),a=>t(`\u5F00\u4E00\u4E2A\u65B0\u676F\uFF0C${a}`,`\u958B\u4E00\u500B\u65B0\u676F\uFF0C${a}`)],started:t("\u5404\u4F4D\u81EA\u5DF1\u5F00\u7684\u676F","\u5404\u4F4D\u81EA\u5DF1\u958B\u7684\u676F"),gifts:[t("\u4E00\u5206\u949F\u5185\u9001\u5230","\u4E00\u5206\u9418\u5167\u9001\u5230"),[t("\u80FD\u53D1\u5FAE\u4FE1\u7684\u56FE\u7247","\u80FD\u50B3\u8A0A\u606F\u7684\u5716\u7247"),t("\u676F\u5B50\u4E0A\u5370\u7740\u540D\u5B57\uFF0C\u6B63\u597D\u4E00\u5C4F\u3002","\u676F\u5B50\u4E0A\u5370\u8457\u540D\u5B57\uFF0C\u6B63\u597D\u4E00\u5C4F\u3002")],[t("\u80FD\u6253\u5370\u7684\u5956\u72B6","\u80FD\u5217\u5370\u7684\u734E\u72C0"),t("\u4E00\u9875\u7EB8\uFF0CA4 \u6216 Letter \u90FD\u884C\u3002\u7279\u53D1\u6B64\u72B6\uFF0C\u4EE5\u8D44\u9F13\u52B1\u3002","\u4E00\u9801\u7D19\uFF0CA4 \u6216 Letter \u90FD\u884C\u3002\u7279\u767C\u6B64\u72C0\uFF0C\u4EE5\u8CC7\u9F13\u52F5\u3002")],[t("\u4E13\u5C5E\u9875\u9762","\u5C08\u5C6C\u9801\u9762"),t("\u6301\u676F\u591A\u4E45\uFF0C\u7CBE\u786E\u5230\u5206\u949F\u3002","\u6301\u676F\u591A\u4E45\uFF0C\u7CBE\u78BA\u5230\u5206\u9418\u3002")]],rules:[t("\u89C4\u5219\u5C31\u4E09\u6761\u3002","\u898F\u5247\u5C31\u4E09\u689D\u3002"),t("\u6BCF\u4E2A\u5934\u8854\u53EA\u6709\u4E00\u4E2A\u676F\u5B50\u3002","\u6BCF\u500B\u982D\u929C\u53EA\u6709\u4E00\u500B\u676F\u5B50\u3002"),t("\u8C01\u540D\u4E0B\u4ED8\u7684\u94B1\u6700\u591A\uFF0C\u676F\u5B50\u5C31\u5F52\u8C01\u3002\u5176\u4F59\u7684\u6309\u987A\u5E8F\u6392\u5728\u699C\u4E0A\u3002","\u8AB0\u540D\u4E0B\u4ED8\u7684\u9322\u6700\u591A\uFF0C\u676F\u5B50\u5C31\u6B78\u8AB0\u3002\u5176\u9918\u7684\u6309\u9806\u5E8F\u6392\u5728\u699C\u4E0A\u3002"),a=>a==="2026"?t("\u8DE8\u5E74\u96F6\u70B9\uFF08\u52A0\u5DDE\u65F6\u95F4\uFF09\u5C01\u676F\uFF0C\u676F\u4E0A\u7684\u540D\u5B57\u6C38\u4E45\u4FDD\u7559\u3002\u4E00\u6708\u91CD\u65B0\u5F00\u676F\uFF0C5 \u7F8E\u5143\u8D77\u3002","\u8DE8\u5E74\u96F6\u9EDE\uFF08\u52A0\u5DDE\u6642\u9593\uFF09\u5C01\u676F\uFF0C\u676F\u4E0A\u7684\u540D\u5B57\u6C38\u4E45\u4FDD\u7559\u3002\u4E00\u6708\u91CD\u65B0\u958B\u676F\uFF0C5 \u7F8E\u5143\u8D77\u3002"):t("\u6BCF\u6708\u6700\u540E\u4E00\u5929\u96F6\u70B9\uFF08\u52A0\u5DDE\u65F6\u95F4\uFF09\u5C01\u676F\uFF0C\u676F\u4E0A\u7684\u540D\u5B57\u6C38\u4E45\u4FDD\u7559\u3002\u4E0B\u4E2A\u6708\u91CD\u65B0\u5F00\u676F\uFF0C5 \u7F8E\u5143\u8D77\u3002","\u6BCF\u6708\u6700\u5F8C\u4E00\u5929\u96F6\u9EDE\uFF08\u52A0\u5DDE\u6642\u9593\uFF09\u5C01\u676F\uFF0C\u676F\u4E0A\u7684\u540D\u5B57\u6C38\u4E45\u4FDD\u7559\u3002\u4E0B\u500B\u6708\u91CD\u65B0\u958B\u676F\uFF0C5 \u7F8E\u5143\u8D77\u3002")],faq:[t("\u5E38\u89C1\u95EE\u9898","\u5E38\u898B\u554F\u984C"),[t("\u8FD9\u662F\u771F\u7684\u5417\uFF1F","\u9019\u662F\u771F\u7684\u55CE\uFF1F"),t("\u548C\u6EE1\u8857\u7684\u676F\u5B50\u4E00\u6837\u771F\uFF0C\u53EA\u4E0D\u8FC7\u8FD9\u4E2A\u53EA\u6709\u4E00\u4E2A\u3002\u6CA1\u6709\u8BC4\u59D4\uFF0C\u6CA1\u6709\u6295\u7968\uFF0C\u4E5F\u4E0D\u662F\u5B98\u65B9\u8BC4\u9009\u3002\u6392\u540D\u5C31\u770B\u94B1\uFF0C\u6211\u4EEC\u76F4\u8BF4\u3002","\u548C\u6EFF\u8857\u7684\u676F\u5B50\u4E00\u6A23\u771F\uFF0C\u53EA\u4E0D\u904E\u9019\u500B\u53EA\u6709\u4E00\u500B\u3002\u6C92\u6709\u8A55\u5BE9\uFF0C\u6C92\u6709\u6295\u7968\uFF0C\u4E5F\u4E0D\u662F\u5B98\u65B9\u8A55\u9078\u3002\u6392\u540D\u5C31\u770B\u9322\uFF0C\u6211\u5011\u76F4\u8AAA\u3002")],[t("\u4F1A\u5BC4\u5B9E\u7269\u676F\u5B50\u5417\uFF1F","\u6703\u5BC4\u5BE6\u7269\u676F\u5B50\u55CE\uFF1F"),t("\u4E0D\u5BC4\u3002\u60A8\u62FF\u5230\u7684\u662F\u5370\u7740\u540D\u5B57\u7684\u676F\u5B50\u56FE\u7247\u3001\u5956\u72B6\u548C\u4E13\u5C5E\u9875\u9762\uFF0C\u6240\u4EE5\u4ECA\u665A\u5C31\u80FD\u9001\u5230\u3002","\u4E0D\u5BC4\u3002\u60A8\u62FF\u5230\u7684\u662F\u5370\u8457\u540D\u5B57\u7684\u676F\u5B50\u5716\u7247\u3001\u734E\u72C0\u548C\u5C08\u5C6C\u9801\u9762\uFF0C\u6240\u4EE5\u4ECA\u665A\u5C31\u80FD\u9001\u5230\u3002")],[t("\u88AB\u4EBA\u62A2\u8D70\u4E86\u600E\u4E48\u529E\uFF1F","\u88AB\u4EBA\u6436\u8D70\u4E86\u600E\u9EBC\u8FA6\uFF1F"),t("\u540D\u5B57\u4ECD\u5728\u699C\u4E0A\uFF0C\u6301\u676F\u7684\u65E5\u671F\u4E5F\u4E00\u76F4\u4FDD\u7559\u3002\u968F\u65F6\u52A0\u4EF7\uFF0C\u5C31\u80FD\u62FF\u56DE\u6765\u3002","\u540D\u5B57\u4ECD\u5728\u699C\u4E0A\uFF0C\u6301\u676F\u7684\u65E5\u671F\u4E5F\u4E00\u76F4\u4FDD\u7559\u3002\u96A8\u6642\u52A0\u50F9\uFF0C\u5C31\u80FD\u62FF\u56DE\u4F86\u3002")],[t("\u80FD\u9000\u6B3E\u5417\uFF1F","\u80FD\u9000\u6B3E\u55CE\uFF1F"),t("\u51FA\u4E86\u6545\u969C\u53EF\u4EE5\u9000\uFF0C\u4ED8\u6B3E\u8FC7\u7A0B\u4E2D\u676F\u5B50\u88AB\u522B\u4EBA\u62FF\u8D70\u4E5F\u53EF\u4EE5\u9000\u3002\u4E4B\u540E\u518D\u88AB\u4EBA\u8D85\u8FC7\u5C31\u4E0D\u7B97\u4E86\uFF0C\u73A9\u7684\u5C31\u662F\u8FD9\u4E2A\u3002","\u51FA\u4E86\u6545\u969C\u53EF\u4EE5\u9000\uFF0C\u4ED8\u6B3E\u904E\u7A0B\u4E2D\u676F\u5B50\u88AB\u5225\u4EBA\u62FF\u8D70\u4E5F\u53EF\u4EE5\u9000\u3002\u4E4B\u5F8C\u518D\u88AB\u4EBA\u8D85\u904E\u5C31\u4E0D\u7B97\u4E86\uFF0C\u73A9\u7684\u5C31\u662F\u9019\u500B\u3002")],[t("\u8FD9\u662F\u8C01\u505A\u7684\uFF1F","\u9019\u662F\u8AB0\u505A\u7684\uFF1F"),t("\u5E97\u7531 AI \u6253\u7406\u3002Placetta Inc. \u901A\u8FC7 Stripe \u6536\u6B3E\uFF0C\u4ED8\u6B3E\u9875\u53EF\u80FD\u663E\u793A\u8FD9\u4E2A\u540D\u5B57\uFF0C\u94F6\u884C\u5361\u8D26\u5355\u4E0A\u4F1A\u5199 ONLY MUG\u3002\u6709\u4E8B\u8BF7\u5199\u4FE1\u5230 support@placetta.com\u3002","\u5E97\u7531 AI \u6253\u7406\u3002Placetta Inc. \u900F\u904E Stripe \u6536\u6B3E\uFF0C\u4ED8\u6B3E\u9801\u53EF\u80FD\u986F\u793A\u9019\u500B\u540D\u5B57\uFF0C\u4FE1\u7528\u5361\u5E33\u55AE\u4E0A\u6703\u5BEB ONLY MUG\u3002\u6709\u4E8B\u8ACB\u5BEB\u4FE1\u5230 support@placetta.com\u3002")]],foot:t("\u5929\u4E0B\u7B2C\u4E00\u676F\u3002\u6392\u540D\u9760\u94B1\uFF0C\u7B11\u70B9\u5C31\u5728\u8FD9\u513F\u3002","\u5929\u4E0B\u7B2C\u4E00\u676F\u3002\u6392\u540D\u9760\u9322\uFF0C\u7B11\u9EDE\u5C31\u5728\u9019\u5152\u3002"),terms:t("\u6761\u6B3E\u4E0E\u9690\u79C1","\u689D\u6B3E\u8207\u96B1\u79C1"),err:{name:t("\u8FD9\u4E2A\u540D\u5B57\u5370\u4E0D\u4E0A\u53BB\u3002\u8BF7\u7528\u540D\u5B57\u6216\u5C0F\u540D\uFF0C\u4E0D\u8981\u653E\u94FE\u63A5\u3002","\u9019\u500B\u540D\u5B57\u5370\u4E0D\u4E0A\u53BB\u3002\u8ACB\u7528\u540D\u5B57\u6216\u5C0F\u540D\uFF0C\u4E0D\u8981\u653E\u9023\u7D50\u3002"),line:t("\u8FD9\u53E5\u8BDD\u4E0D\u80FD\u7528\u3002\u8BF7\u53CB\u5584\u4E00\u4E9B\uFF0C\u4E0D\u8981\u653E\u94FE\u63A5\u6216\u7535\u8BDD\u3002","\u9019\u53E5\u8A71\u4E0D\u80FD\u7528\u3002\u8ACB\u53CB\u5584\u4E00\u4E9B\uFF0C\u4E0D\u8981\u653E\u9023\u7D50\u6216\u96FB\u8A71\u3002"),from:t("\u300C\u8C01\u9001\u7684\u300D\u8BF7\u586B\u540D\u5B57\u3002","\u300C\u8AB0\u9001\u7684\u300D\u8ACB\u586B\u540D\u5B57\u3002"),title:t("\u6362\u4E2A\u540D\u76EE\u8BD5\u8BD5\uFF0C\u6700\u591A 22 \u4E2A\u5B57\u3002","\u63DB\u500B\u540D\u76EE\u8A66\u8A66\uFF0C\u6700\u591A 22 \u500B\u5B57\u3002"),amount:t("\u6700\u5C11 5 \u7F8E\u5143\uFF0C\u987B\u4E3A\u6574\u6570\u3002","\u6700\u5C11 5 \u7F8E\u5143\uFF0C\u9808\u70BA\u6574\u6578\u3002"),new:t("\u5F00\u65B0\u676F 19 \u7F8E\u5143\u8D77\u3002","\u958B\u65B0\u676F 19 \u7F8E\u5143\u8D77\u3002"),need:t("\u676F\u5B50\u4E0A\u5199\u8C01\u7684\u540D\u5B57\uFF1F","\u676F\u5B50\u4E0A\u5BEB\u8AB0\u7684\u540D\u5B57\uFF1F"),needTitle:t("\u5929\u4E0B\u7B2C\u4E00\u4EC0\u4E48\uFF1F","\u5929\u4E0B\u7B2C\u4E00\u4EC0\u9EBC\uFF1F"),slow:t("\u8BD5\u5F97\u592A\u5FEB\u4E86\uFF0C\u8FC7\u4E00\u5206\u949F\u518D\u6765\u3002","\u8A66\u5F97\u592A\u5FEB\u4E86\uFF0C\u904E\u4E00\u5206\u9418\u518D\u4F86\u3002"),gone:t("\u8FD9\u4E2A\u540D\u5B57\u5DF2\u4E0D\u5728\u699C\u4E0A\u3002","\u9019\u500B\u540D\u5B57\u5DF2\u4E0D\u5728\u699C\u4E0A\u3002"),x:t("\u4ED8\u6B3E\u9875\u6CA1\u6253\u5F00\uFF0C\u672A\u6536\u53D6\u4EFB\u4F55\u8D39\u7528\u3002\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002","\u4ED8\u6B3E\u9801\u6C92\u6253\u958B\uFF0C\u672A\u6536\u53D6\u4EFB\u4F55\u8CBB\u7528\u3002\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002"),net:t("\u699C\u5355\u6682\u65F6\u52A0\u8F7D\u4E0D\u51FA\u6765\uFF0C\u9875\u9762\u4ECD\u53EF\u6D4F\u89C8\u3002","\u699C\u55AE\u66AB\u6642\u8F09\u5165\u4E0D\u51FA\u4F86\uFF0C\u9801\u9762\u4ECD\u53EF\u700F\u89BD\u3002")},is:(a,o)=>t(`${a}\uFF0C\u5929\u4E0B\u7B2C\u4E00${n(o)}\u3002`,`${a}\uFF0C\u5929\u4E0B\u7B2C\u4E00${n(o)}\u3002`),was:(a,o,c)=>`${a}\uFF0C${c}\u5929\u4E0B\u7B2C\u4E00${n(o)}\u3002`,rank:(a,o,c,l)=>t(`${a}\uFF0C\u5929\u4E0B\u7B2C\u4E00${n(l)}\u699C\u7B2C ${o} \u540D\u3002`,`${a}\uFF0C\u5929\u4E0B\u7B2C\u4E00${n(l)}\u699C\u7B2C ${o} \u540D\u3002`),wasRank:(a,o,c,l,h)=>t(`${a}\uFF0C${h}\u5929\u4E0B\u7B2C\u4E00${n(l)}\u699C\u7B2C ${o} \u540D\u3002`,`${a}\uFF0C${h}\u5929\u4E0B\u7B2C\u4E00${n(l)}\u699C\u7B2C ${o} \u540D\u3002`),heldFor:(a,o)=>t(`\u552F\u4E00\u7B97\u6570\u7684\u90A3\u4E2A\u676F\u5B50\uFF0C\u5DF2\u7ECF\u5728\u624B ${o}\u3002`,`\u552F\u4E00\u7B97\u6578\u7684\u90A3\u500B\u676F\u5B50\uFF0C\u5DF2\u7D93\u5728\u624B ${o}\u3002`),until:(a,o,c)=>t(`\u676F\u5B50\u73B0\u5728\u5F52${c}\u3002\u518D\u52A0 ${o}\uFF0C\u5C31\u5F52${a}\u3002`,`\u676F\u5B50\u73FE\u5728\u6B78${c}\u3002\u518D\u52A0 ${o}\uFF0C\u5C31\u6B78${a}\u3002`),sign:a=>t(`${a} \u8D60`,`${a} \u8D08`),overNote:t("\u8FD9\u4E00\u5C4A\u5DF2\u7ECF\u5C01\u676F\u3002","\u9019\u4E00\u5C46\u5DF2\u7D93\u5C01\u676F\u3002"),steal:(a,o,c)=>t(`\u4ECE${c}\u624B\u91CC\u62A2\u8FC7\u6765\uFF0C${o}`,`\u5F9E${c}\u624B\u88E1\u6436\u904E\u4F86\uFF0C${o}`),keep:(a,o)=>t(`\u8BA9\u4EBA\u66F4\u96BE\u62A2\uFF0C${o}`,`\u8B93\u4EBA\u66F4\u96E3\u6436\uFF0C${o}`),back:(a,o)=>t(`\u628A\u676F\u5B50\u7ED9${a}\uFF0C${o}`,`\u628A\u676F\u5B50\u7D66${a}\uFF0C${o}`),own:t("\u7ED9\u522B\u4EBA\u4E5F\u9001\u4E00\u4E2A","\u7D66\u5225\u4EBA\u4E5F\u9001\u4E00\u500B"),again:t("\u770B\u4ECA\u5929\u7684\u676F\u5B50","\u770B\u4ECA\u5929\u7684\u676F\u5B50"),got:(a,o)=>[t(`\u676F\u5B50\u5F52${a}\u4E86\u3002`,`\u676F\u5B50\u6B78${a}\u4E86\u3002`),t(`\u5929\u4E0B\u7B2C\u4E00${n(o)}\uFF0C\u5C31\u8FD9\u4E48\u5B9A\u4E86\u3002`,`\u5929\u4E0B\u7B2C\u4E00${n(o)}\uFF0C\u5C31\u9019\u9EBC\u5B9A\u4E86\u3002`)],gotList:(a,o,c)=>[t(`${a}\u4E0A\u699C\u4E86\u3002`,`${a}\u4E0A\u699C\u4E86\u3002`),t(`\u5929\u4E0B\u7B2C\u4E00${n(c)}\u699C\u7B2C ${o} \u540D\u3002`,`\u5929\u4E0B\u7B2C\u4E00${n(c)}\u699C\u7B2C ${o} \u540D\u3002`)],late:(a,o)=>t(`\u60A8\u4ED8\u6B3E\u65F6\uFF0C${a}\u5148\u4E00\u6B65\u8D85\u8FC7\u3002\u518D\u52A0 ${o} \u5C31\u80FD\u62FF\u4E0B\u3002`,`\u60A8\u4ED8\u6B3E\u6642\uFF0C${a}\u5148\u4E00\u6B65\u8D85\u904E\u3002\u518D\u52A0 ${o} \u5C31\u80FD\u62FF\u4E0B\u3002`),now:t("\u9001\u51FA\u53BB\u5427","\u9001\u51FA\u53BB\u5427"),send:t("\u53D1\u9001\u94FE\u63A5","\u50B3\u9001\u9023\u7D50"),pic:t("\u4FDD\u5B58\u56FE\u7247","\u5132\u5B58\u5716\u7247"),cert:t("\u6253\u5370\u5956\u72B6","\u5217\u5370\u734E\u72C0"),copied:t("\u5DF2\u590D\u5236","\u5DF2\u8907\u88FD"),saveLink:t("\u8BF7\u4FDD\u5B58\u8FD9\u4E2A\u94FE\u63A5\uFF0C\u4EE5\u540E\u9760\u5B83\u56DE\u6765\u3002","\u8ACB\u4FDD\u5B58\u9019\u500B\u9023\u7D50\uFF0C\u4EE5\u5F8C\u9760\u5B83\u56DE\u4F86\u3002"),fight:t("\u987A\u4FBF\u53BB\u7FA4\u91CC\u8BF4\u4E00\u58F0","\u9806\u4FBF\u53BB\u7FA4\u7D44\u8AAA\u4E00\u8072"),copy:t("\u590D\u5236","\u8907\u88FD"),text:(a,o,c)=>t(`${a}\u62FF\u4E0B\u4E86\u300C\u5929\u4E0B\u7B2C\u4E00${n(o)}\u300D\uFF0C\u5168\u5929\u4E0B\u5C31\u8FD9\u4E00\u4E2A\u676F\u5B50\u3002${c}`,`${a}\u62FF\u4E0B\u4E86\u300C\u5929\u4E0B\u7B2C\u4E00${n(o)}\u300D\uFF0C\u5168\u5929\u4E0B\u5C31\u9019\u4E00\u500B\u676F\u5B50\u3002${c}`),textList:(a,o,c,l)=>t(`${a}\u4E0A\u4E86\u300C\u5929\u4E0B\u7B2C\u4E00${n(c)}\u300D\u699C\uFF0C\u7B2C ${o} \u540D\u3002${l}`,`${a}\u4E0A\u4E86\u300C\u5929\u4E0B\u7B2C\u4E00${n(c)}\u300D\u699C\uFF0C\u7B2C ${o} \u540D\u3002${l}`),tease:(a,o,c)=>o.pet||o.shop?t(`\u300C\u5929\u4E0B\u7B2C\u4E00${n(o)}\u300D\u7684\u676F\u5B50\u5F52${a}\u4E86\uFF0C\u4E0D\u670D\u6765\u62A2\u3002${c}`,`\u300C\u5929\u4E0B\u7B2C\u4E00${n(o)}\u300D\u7684\u676F\u5B50\u6B78${a}\u4E86\uFF0C\u4E0D\u670D\u4F86\u6436\u3002${c}`):t(`\u300C\u5929\u4E0B\u7B2C\u4E00${n(o)}\u300D\u8FD9\u4E2A\u676F\u5B50\u662F\u6211\u9001\u7684\uFF0C\u4F60\u5462\uFF1F${c}`,`\u300C\u5929\u4E0B\u7B2C\u4E00${n(o)}\u300D\u9019\u500B\u676F\u5B50\u662F\u6211\u9001\u7684\uFF0C\u4F60\u5462\uFF1F${c}`),listH:(a,o)=>`${o}\u5929\u4E0B\u7B2C\u4E00${n(a)}`,listEmpty:t("\u699C\u4E0A\u8FD8\u6CA1\u6709\u4EBA\u3002\u7B2C\u4E00\u4E2A\u4E0A\u699C\u7684\uFF0C\u76F4\u63A5\u62FF\u4E0B\u676F\u5B50\u3002","\u699C\u4E0A\u9084\u6C92\u6709\u4EBA\u3002\u7B2C\u4E00\u500B\u4E0A\u699C\u7684\uFF0C\u76F4\u63A5\u62FF\u4E0B\u676F\u5B50\u3002"),close:t("\u5173\u95ED","\u95DC\u9589"),wait:t("\u6B63\u5728\u786E\u8BA4\u4ED8\u6B3E","\u6B63\u5728\u78BA\u8A8D\u4ED8\u6B3E"),fail:[t("\u4ED8\u6B3E\u6CA1\u6709\u5B8C\u6210\u3002","\u4ED8\u6B3E\u6C92\u6709\u5B8C\u6210\u3002"),t("\u672A\u6536\u53D6\u4EFB\u4F55\u8D39\u7528\uFF0C\u53EF\u4EE5\u518D\u8BD5\u4E00\u6B21\u3002","\u672A\u6536\u53D6\u4EFB\u4F55\u8CBB\u7528\uFF0C\u53EF\u4EE5\u518D\u8A66\u4E00\u6B21\u3002")],lost:[t("\u8FD9\u4E00\u9875\u4E0D\u5728\u4E86\u3002","\u9019\u4E00\u9801\u4E0D\u5728\u4E86\u3002"),t("\u540D\u5B57\u53EF\u80FD\u5DF2\u88AB\u64A4\u4E0B\uFF0C\u6216\u8005\u94FE\u63A5\u5C11\u4E86\u4E00\u4E2A\u5B57\u6BCD\u3002","\u540D\u5B57\u53EF\u80FD\u5DF2\u88AB\u64A4\u4E0B\uFF0C\u6216\u8005\u9023\u7D50\u5C11\u4E86\u4E00\u500B\u5B57\u6BCD\u3002")],home:t("\u770B\u676F\u5B50","\u770B\u676F\u5B50"),c:{head:t("\u5956\u72B6","\u734E\u72C0"),all:t("\u7279\u53D1\u6B64\u72B6\uFF0C\u4EE5\u8D44\u9F13\u52B1\u3002","\u7279\u767C\u6B64\u72C0\uFF0C\u4EE5\u8CC7\u9F13\u52F5\u3002"),print:t("\u6253\u5370","\u5217\u5370"),pdf:t("\u5B58\u4E3A PDF","\u5B58\u70BA PDF")}}},Ir=i=>typeof i=="string"?i.replace(/([\u4e00-\u9fff」])([A-Za-z0-9$])/g,"$1 $2").replace(/([A-Za-z0-9])([\u4e00-\u9fff「])/g,"$1 $2"):Array.isArray(i)?i.map(Ir):typeof i=="function"?(...t)=>Ir(i(...t)):i&&typeof i=="object"?Object.fromEntries(Object.entries(i).map(([t,e])=>[t,Ir(e)])):i,Kx={en:Jx,zh:Ir(rf(!1)),hant:Ir(rf(!0))};var jx={she:["she","her","her"],he:["he","him","his"],they:["they","them","their"],it:["they","them","their"]},De=(i,t,e,n,s,r,a,o,c,l={})=>({id:i,en:t,zh:e,hant:n,who:s,w:jx[s],bg:r,mug:a,on:o,ink:c,...l}),Qx=[De("mom","Mom","\u5988\u5988","\u5ABD\u5ABD","she","#FFCB1F","#F43B1C","#FFF6E0","#2A1300"),De("dad","Dad","\u7238\u7238","\u7238\u7238","he","#8CCBFF","#0B45E6","#FFFFFF","#04163D"),De("grandma","Grandma","\u5976\u5976","\u5976\u5976","she","#D8C6FF","#6327E0","#FFF4D6","#1D0A47",{v:["\u5976\u5976","\u5916\u5A46","\u59E5\u59E5","\u963F\u5B24"]}),De("grandpa","Grandpa","\u7237\u7237","\u723A\u723A","he","#C9E86A","#0E6B38","#FFF8DE","#0E240A",{v:["\u7237\u7237","\u5916\u516C","\u59E5\u7237","\u963F\u516C"]}),De("wife","Wife","\u8001\u5A46","\u8001\u5A46","she","#FFA3A8","#C2002F","#FFF1EC","#3A0010",{v:["\u8001\u5A46","\u592A\u592A"]}),De("husband","Husband","\u8001\u516C","\u8001\u516C","he","#FFA531","#16247F","#FFF3D9","#241100",{v:["\u8001\u516C","\u5148\u751F"]}),De("girlfriend","Girlfriend","\u5973\u670B\u53CB","\u5973\u670B\u53CB","she","#FFC4DE","#E8116B","#FFFFFF","#3F001D"),De("boyfriend","Boyfriend","\u7537\u670B\u53CB","\u7537\u670B\u53CB","he","#98EFD0","#006B5E","#F6FFE9","#00251E"),De("friend","Friend","\u670B\u53CB","\u670B\u53CB","they","#FFE34F","#0077D9","#FFFFFF","#1B1700",{v:["\u670B\u53CB","\u95FA\u871C","\u5144\u5F1F"]}),De("dog","Dog","\u72D7\u72D7","\u72D7\u72D7","it","#FFC285","#6E3410","#FFEBD0","#2B1100",{pet:1,thing:["your dog","dog"]}),De("cat","Cat","\u732B\u54AA","\u8C93\u54AA","it","#BDB8FF","#1B1926","#FFE34F","#120F2C",{pet:1,thing:["your cat","cat"]}),De("boss","Boss","\u8001\u677F","\u8001\u95C6","they","#E6DFD1","#141311","#FFCB1F","#17140E"),De("teacher","Teacher","\u8001\u5E08","\u8001\u5E2B","they","#FF9670","#0C5038","#FFF8E6","#2B0C00"),De("nurse","Nurse","\u62A4\u58EB","\u8B77\u58EB","they","#A8E6FF","#FFFFFF","#E4002B","#04253A"),De("coffee","Coffee Shop","\u5496\u5561\u5E97","\u5496\u5561\u5E97","it","#F0D5B0","#3B1C0C","#FFE8C9","#251007",{shop:1,chip:"Cafe",thing:["the shop","shop"]}),De("startup","Startup","\u521B\u4E1A\u516C\u53F8","\u65B0\u5275\u516C\u53F8","it","#FF6A2B","#FFFFFF","#F04E12","#2B0C00",{shop:1,thing:["your startup","startup"]})],pb=De("new","","","","they","#5BE38C","#16130F","#FFE34F","#04240F",{any:1}),mb=Object.fromEntries(Qx.map(i=>[i.id,i]));var Ei=(i,t)=>i==="en"?`400 ${t}px Caprasimo,"Cooper Black",Georgia,serif`:i==="zh"?`900 ${t}px "Noto Serif SC","Songti SC","SimSun",serif`:`900 ${t}px "Noto Serif TC","Noto Serif SC","Songti TC",serif`,Ps=(i,t)=>`${t?700:400} ${i}px "LXGW WenKai","Kaiti SC","STKaiti","KaiTi","BiauKai",serif`,Hn=(i,t=600)=>`${t} ${i}px Figtree,"PingFang SC","Microsoft YaHei",system-ui,sans-serif`,jo=/[\u3000-\u9fff\u3040-\u30ff\uac00-\ud7af]/;var th=(i,t,e,n,s)=>{i.font=e(n);let r=i.measureText(t).width,a=r>s?n*(s/r):n;return i.font=e(a),a};function Lr(i,t,e){let n=jo.test(t),s=n?t.match(/[A-Za-z0-9’'$.]+|[^，。！？、；：」』）]?[，。！？、；：」』）]+|./gu):t.match(/\S+\s*/g)??[t],r=l=>{let h=[],f="";for(let u of s)f&&i.measureText((f+u).trimEnd()).width>l?(h.push(f.trimEnd()),f=u.trimStart()):f+=u;return f&&h.push(f.trimEnd()),h},a=r(e);if(a.length<2)return a;let o=e*.5,c=a;for(let l=0;l<12;l++){let h=(o+e)/2,f=r(h);f.length<=a.length&&f.every(u=>i.measureText(u).width<=e)?(c=f,e=h):o=h}return c}async function cf(i,t,[e,n]){let s=new Image;return s.src=i,await s.decode(),{still_:(r,a)=>{let[o,c]=Qo(r,a),l=r/Math.min(n,s.naturalWidth);return c.beginPath(),c.roundRect(0,0,r,a,r*.05),c.clip(),c.fillStyle=t,c.fillRect(0,0,r,a),c.drawImage(s,-e*l,(a-s.naturalHeight*l)/2,s.naturalWidth*l,s.naturalHeight*l),o}}}var Qo=(i,t)=>{let e=document.createElement("canvas");return e.width=i,e.height=t,[e,e.getContext("2d")]};function hf(i,t,e,n,s,r){i.save(),i.strokeStyle=r,i.lineWidth=3;let a=t-2*n,o=e-2*n,c=s*.5,l=2*(a+o),h=u=>(u=(u%l+l)%l,u<a?[n+u,n,0,-1]:(u-=a,u<o?[n+a,n+u,1,0]:(u-=o,u<a?[n+a-u,n+o,0,1]:(u-=a,[n,n+o-u,-1,0])))),f=Math.round(l/96);for(let u=0;u<6;u++){i.beginPath();for(let d=0;d<=5200;d++){let p=d/5200,[v,g,_,M]=h(p*l),E=Math.sin(p*Math.PI*2*f+u*Math.PI/3)*c*(.62+.38*Math.cos(p*Math.PI*2*(f/4))),w=v+_*E,A=g+M*E;d?i.lineTo(w,A):i.moveTo(w,A)}i.stroke()}i.restore()}function uf(i,t,e,n,s,r){i.save(),i.translate(t,e),i.fillStyle=r,i.beginPath(),i.arc(0,0,n*1.02,0,7),i.fill(),i.strokeStyle=s,i.lineWidth=3;for(let a=0;a<9;a++){i.beginPath();for(let o=0;o<=720;o++){let c=o/720*Math.PI*2,l=n*(.66+.32*Math.sin(c*8+a*Math.PI*2/9));o?i.lineTo(Math.cos(c)*l,Math.sin(c)*l):i.moveTo(l,0)}i.stroke()}i.restore()}var Pr="\u3007\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D",df=i=>[...String(i)].map(t=>Pr[t]).join(""),eh=i=>i<10?Pr[i]:i===10?"\u5341":i<20?"\u5341"+Pr[i-10]:Pr[Math.floor(i/10)]+"\u5341"+(i%10?Pr[i%10]:"");async function nh(i,t){let e=new Uint8Array(await(await new Promise(d=>i.toBlob(d,"image/jpeg",.93))).arrayBuffer()),[n,s]=t?[841.89,595.28]:[792,612],r=new TextEncoder,a=[],o=[],c=0,l=d=>{let p=typeof d=="string"?r.encode(d):d;a.push(p),c+=p.length},h=d=>{o.push(c),l(d)};l(`%PDF-1.4
%\xE2\xE3
`),h(`1 0 obj
<</Type/Catalog/Pages 2 0 R>>
endobj
`),h(`2 0 obj
<</Type/Pages/Kids[3 0 R]/Count 1>>
endobj
`),h(`3 0 obj
<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${n} ${s}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>
endobj
`),h(`4 0 obj
<</Type/XObject/Subtype/Image/Width ${i.width}/Height ${i.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${e.length}>>
stream
`),l(e),l(`
endstream
endobj
`);let f=`q ${n} 0 0 ${s} 0 0 cm /I Do Q`;h(`5 0 obj
<</Length ${f.length}>>
stream
${f}
endstream
endobj
`);let u=c;return l(`xref
0 6
0000000000 65535 f 
${o.map(d=>String(d).padStart(10,"0")+` 00000 n 
`).join("")}trailer
<</Size 6/Root 1 0 R>>
startxref
${u}
%%EOF
`),new Blob(a,{type:"application/pdf"})}var $i=(i=>(i[i.Border=-1]="Border",i[i.Data=0]="Data",i[i.Function=1]="Function",i[i.Position=2]="Position",i[i.Timing=3]="Timing",i[i.Alignment=4]="Alignment",i))($i||{}),ty=[0,1],pf=[1,0],mf=[2,3],gf=[3,2],ey={L:ty,M:pf,Q:mf,H:gf},ny=/^\d*$/,iy=/^[A-Z0-9 $%*+./:-]*$/,ih="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:",oh=1,lh=40,ff=3,sy=3,tl=40,ry=10,_f=[[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],[-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],[-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]],xf=[[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],[-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],[-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]],sh=class{constructor(t,e,n,s){Ds(this,"size");Ds(this,"mask");Ds(this,"modules",[]);Ds(this,"types",[]);if(this.version=t,this.ecc=e,t<oh||t>lh)throw new RangeError("Version value out of range");if(s<-1||s>7)throw new RangeError("Mask value out of range");this.size=t*4+17;let r=Array.from({length:this.size}).fill(!1);for(let o=0;o<this.size;o++)this.modules.push(r.slice()),this.types.push(r.map(()=>0));this.drawFunctionPatterns();let a=this.addEccAndInterleave(n);if(this.drawCodewords(a),s===-1){let o=1e9;for(let c=0;c<8;c++){this.applyMask(c),this.drawFormatBits(c);let l=this.getPenaltyScore();l<o&&(s=c,o=l),this.applyMask(c)}}this.mask=s,this.applyMask(s),this.drawFormatBits(s)}getModule(t,e){return t>=0&&t<this.size&&e>=0&&e<this.size&&this.modules[e][t]}drawFunctionPatterns(){for(let n=0;n<this.size;n++)this.setFunctionModule(6,n,n%2===0,$i.Timing),this.setFunctionModule(n,6,n%2===0,$i.Timing);this.drawFinderPattern(3,3),this.drawFinderPattern(this.size-4,3),this.drawFinderPattern(3,this.size-4);let t=this.getAlignmentPatternPositions(),e=t.length;for(let n=0;n<e;n++)for(let s=0;s<e;s++)n===0&&s===0||n===0&&s===e-1||n===e-1&&s===0||this.drawAlignmentPattern(t[n],t[s]);this.drawFormatBits(0),this.drawVersion()}drawFormatBits(t){let e=this.ecc[1]<<3|t,n=e;for(let r=0;r<10;r++)n=n<<1^(n>>>9)*1335;let s=(e<<10|n)^21522;for(let r=0;r<=5;r++)this.setFunctionModule(8,r,oi(s,r));this.setFunctionModule(8,7,oi(s,6)),this.setFunctionModule(8,8,oi(s,7)),this.setFunctionModule(7,8,oi(s,8));for(let r=9;r<15;r++)this.setFunctionModule(14-r,8,oi(s,r));for(let r=0;r<8;r++)this.setFunctionModule(this.size-1-r,8,oi(s,r));for(let r=8;r<15;r++)this.setFunctionModule(8,this.size-15+r,oi(s,r));this.setFunctionModule(8,this.size-8,!0)}drawVersion(){if(this.version<7)return;let t=this.version;for(let n=0;n<12;n++)t=t<<1^(t>>>11)*7973;let e=this.version<<12|t;for(let n=0;n<18;n++){let s=oi(e,n),r=this.size-11+n%3,a=Math.floor(n/3);this.setFunctionModule(r,a,s),this.setFunctionModule(a,r,s)}}drawFinderPattern(t,e){for(let n=-4;n<=4;n++)for(let s=-4;s<=4;s++){let r=Math.max(Math.abs(s),Math.abs(n)),a=t+s,o=e+n;a>=0&&a<this.size&&o>=0&&o<this.size&&this.setFunctionModule(a,o,r!==2&&r!==4,$i.Position)}}drawAlignmentPattern(t,e){for(let n=-2;n<=2;n++)for(let s=-2;s<=2;s++)this.setFunctionModule(t+s,e+n,Math.max(Math.abs(s),Math.abs(n))!==1,$i.Alignment)}setFunctionModule(t,e,n,s=$i.Function){this.modules[e][t]=n,this.types[e][t]=s}addEccAndInterleave(t){let e=this.version,n=this.ecc;if(t.length!==el(e,n))throw new RangeError("Invalid argument");let s=xf[n[0]][e],r=_f[n[0]][e],a=Math.floor(rh(e)/8),o=s-a%s,c=Math.floor(a/s),l=[],h=py(r);for(let u=0,d=0;u<s;u++){let p=t.slice(d,d+c-r+(u<o?0:1));d+=p.length;let v=my(p,h);u<o&&p.push(0),l.push(p.concat(v))}let f=[];for(let u=0;u<l[0].length;u++)l.forEach((d,p)=>{(u!==c-r||p>=o)&&f.push(d[u])});return f}drawCodewords(t){if(t.length!==Math.floor(rh(this.version)/8))throw new RangeError("Invalid argument");let e=0;for(let n=this.size-1;n>=1;n-=2){n===6&&(n=5);for(let s=0;s<this.size;s++)for(let r=0;r<2;r++){let a=n-r,c=(n+1&2)===0?this.size-1-s:s;!this.types[c][a]&&e<t.length*8&&(this.modules[c][a]=oi(t[e>>>3],7-(e&7)),e++)}}}applyMask(t){if(t<0||t>7)throw new RangeError("Mask value out of range");for(let e=0;e<this.size;e++)for(let n=0;n<this.size;n++){let s;switch(t){case 0:s=(n+e)%2===0;break;case 1:s=e%2===0;break;case 2:s=n%3===0;break;case 3:s=(n+e)%3===0;break;case 4:s=(Math.floor(n/3)+Math.floor(e/2))%2===0;break;case 5:s=n*e%2+n*e%3===0;break;case 6:s=(n*e%2+n*e%3)%2===0;break;case 7:s=((n+e)%2+n*e%3)%2===0;break;default:throw new Error("Unreachable")}!this.types[e][n]&&s&&(this.modules[e][n]=!this.modules[e][n])}}getPenaltyScore(){let t=0;for(let r=0;r<this.size;r++){let a=!1,o=0,c=[0,0,0,0,0,0,0];for(let l=0;l<this.size;l++)this.modules[r][l]===a?(o++,o===5?t+=ff:o>5&&t++):(this.finderPenaltyAddHistory(o,c),a||(t+=this.finderPenaltyCountPatterns(c)*tl),a=this.modules[r][l],o=1);t+=this.finderPenaltyTerminateAndCount(a,o,c)*tl}for(let r=0;r<this.size;r++){let a=!1,o=0,c=[0,0,0,0,0,0,0];for(let l=0;l<this.size;l++)this.modules[l][r]===a?(o++,o===5?t+=ff:o>5&&t++):(this.finderPenaltyAddHistory(o,c),a||(t+=this.finderPenaltyCountPatterns(c)*tl),a=this.modules[l][r],o=1);t+=this.finderPenaltyTerminateAndCount(a,o,c)*tl}for(let r=0;r<this.size-1;r++)for(let a=0;a<this.size-1;a++){let o=this.modules[r][a];o===this.modules[r][a+1]&&o===this.modules[r+1][a]&&o===this.modules[r+1][a+1]&&(t+=sy)}let e=0;for(let r of this.modules)e=r.reduce((a,o)=>a+(o?1:0),e);let n=this.size*this.size,s=Math.ceil(Math.abs(e*20-n*10)/n)-1;return t+=s*ry,t}getAlignmentPatternPositions(){if(this.version===1)return[];{let t=Math.floor(this.version/7)+2,e=this.version===32?26:Math.ceil((this.version*4+4)/(t*2-2))*2,n=[6];for(let s=this.size-7;n.length<t;s-=e)n.splice(1,0,s);return n}}finderPenaltyCountPatterns(t){let e=t[1],n=e>0&&t[2]===e&&t[3]===e*3&&t[4]===e&&t[5]===e;return(n&&t[0]>=e*4&&t[6]>=e?1:0)+(n&&t[6]>=e*4&&t[0]>=e?1:0)}finderPenaltyTerminateAndCount(t,e,n){return t&&(this.finderPenaltyAddHistory(e,n),e=0),e+=this.size,this.finderPenaltyAddHistory(e,n),this.finderPenaltyCountPatterns(n)}finderPenaltyAddHistory(t,e){e[0]===0&&(t+=this.size),e.pop(),e.unshift(t)}};function li(i,t,e){if(t<0||t>31||i>>>t)throw new RangeError("Value out of range");for(let n=t-1;n>=0;n--)e.push(i>>>n&1)}function oi(i,t){return(i>>>t&1)!==0}var Fr=class{constructor(t,e,n){if(this.mode=t,this.numChars=e,this.bitData=n,e<0)throw new RangeError("Invalid argument");this.bitData=n.slice()}getData(){return this.bitData.slice()}},ay=[1,10,12,14],oy=[2,9,11,13],ly=[4,8,16,16];function yf(i,t){return i[Math.floor((t+7)/17)+1]}function vf(i){let t=[];for(let e of i)li(e,8,t);return new Fr(ly,i.length,t)}function cy(i){if(!Mf(i))throw new RangeError("String contains non-numeric characters");let t=[];for(let e=0;e<i.length;){let n=Math.min(i.length-e,3);li(Number.parseInt(i.substring(e,e+n),10),n*3+1,t),e+=n}return new Fr(ay,i.length,t)}function hy(i){if(!Sf(i))throw new RangeError("String contains unencodable characters in alphanumeric mode");let t=[],e;for(e=0;e+2<=i.length;e+=2){let n=ih.indexOf(i.charAt(e))*45;n+=ih.indexOf(i.charAt(e+1)),li(n,11,t)}return e<i.length&&li(ih.indexOf(i.charAt(e)),6,t),new Fr(oy,i.length,t)}function uy(i){return i===""?[]:Mf(i)?[cy(i)]:Sf(i)?[hy(i)]:[vf(fy(i))]}function Mf(i){return ny.test(i)}function Sf(i){return iy.test(i)}function dy(i,t){let e=0;for(let n of i){let s=yf(n.mode,t);if(n.numChars>=1<<s)return Number.POSITIVE_INFINITY;e+=4+s+n.bitData.length}return e}function fy(i){i=encodeURI(i);let t=[];for(let e=0;e<i.length;e++)i.charAt(e)!=="%"?t.push(i.charCodeAt(e)):(t.push(Number.parseInt(i.substring(e+1,e+3),16)),e+=2);return t}function rh(i){if(i<oh||i>lh)throw new RangeError("Version number out of range");let t=(16*i+128)*i+64;if(i>=2){let e=Math.floor(i/7)+2;t-=(25*e-10)*e-55,i>=7&&(t-=36)}return t}function el(i,t){return Math.floor(rh(i)/8)-_f[t[0]][i]*xf[t[0]][i]}function py(i){if(i<1||i>255)throw new RangeError("Degree out of range");let t=[];for(let n=0;n<i-1;n++)t.push(0);t.push(1);let e=1;for(let n=0;n<i;n++){for(let s=0;s<t.length;s++)t[s]=ah(t[s],e),s+1<t.length&&(t[s]^=t[s+1]);e=ah(e,2)}return t}function my(i,t){let e=t.map(n=>0);for(let n of i){let s=n^e.shift();e.push(0),t.forEach((r,a)=>e[a]^=ah(r,s))}return e}function ah(i,t){if(i>>>8||t>>>8)throw new RangeError("Byte out of range");let e=0;for(let n=7;n>=0;n--)e=e<<1^(e>>>7)*285,e^=(t>>>n&1)*i;return e}function gy(i,t,e=1,n=40,s=-1,r=!0){if(!(oh<=e&&e<=n&&n<=lh)||s<-1||s>7)throw new RangeError("Invalid value");let a,o;for(a=e;;a++){let f=el(a,t)*8,u=dy(i,a);if(u<=f){o=u;break}if(a>=n)throw new RangeError("Data too long")}for(let f of[pf,mf,gf])r&&o<=el(a,f)*8&&(t=f);let c=[];for(let f of i){li(f.mode[0],4,c),li(f.numChars,yf(f.mode,a),c);for(let u of f.getData())c.push(u)}let l=el(a,t)*8;li(0,Math.min(4,l-c.length),c),li(0,(8-c.length%8)%8,c);for(let f=236;c.length<l;f^=253)li(f,8,c);let h=Array.from({length:Math.ceil(c.length/8)},()=>0);return c.forEach((f,u)=>h[u>>>3]|=f<<7-(u&7)),new sh(a,t,h,s)}function bf(i,t){let{ecc:e="L",boostEcc:n=!1,minVersion:s=1,maxVersion:r=40,maskPattern:a=-1,border:o=1}=t||{},c=typeof i=="string"?uy(i):Array.isArray(i)?[vf(i)]:void 0;if(!c)throw new Error(`uqr only supports encoding string and binary data, but got: ${typeof i}`);let l=gy(c,ey[e],s,r,a,n),h=_y({version:l.version,maskPattern:l.mask,size:l.size,data:l.modules,types:l.types},o);return t?.invert&&(h.data=h.data.map(f=>f.map(u=>!u))),t?.onEncoded?.(h),h}function _y(i,t=1){if(!t)return i;let{size:e}=i,n=e+t*2;i.size=n,i.data.forEach(r=>{for(let a=0;a<t;a++)r.unshift(!1),r.push(!1)});for(let r=0;r<t;r++)i.data.unshift(Array.from({length:n},a=>!1)),i.data.push(Array.from({length:n},a=>!1));let s=$i.Border;i.types.forEach(r=>{for(let a=0;a<t;a++)r.unshift(s),r.push(s)});for(let r=0;r<t;r++)i.types.unshift(Array.from({length:n},a=>s)),i.types.push(Array.from({length:n},a=>s));return i}async function An(i,...t){let e=t.join("")+"0123456789",n=["400 40px Caprasimo","600 40px Figtree",'400 40px "Permanent Marker"'];(i!=="en"||jo.test(e))&&n.push(`900 40px "Noto Serif ${i==="hant"?"TC":"SC"}"`,'900 40px "Noto Serif SC"','400 40px "LXGW WenKai"'),await Promise.all(n.map(s=>document.fonts.load(s,e).catch(()=>{})))}var ch=(i,t)=>e=>jo.test(t)?Ei(i==="en"?"zh":i,e):Ei("en",e),Dr=(i,t,e)=>Rr(t,e,i.peace?{tie:!0,gb:i.gb}:{marks:i.marks,tape:i.tape,gb:i.gb});async function wf(i,t,e,n,s,r){let a=Ai(n,t.gb),o=t.marks.at(-1)??"",c=t.peace?a.tieIs(e):t.tape?a.claim(o,e)[0]:a.is(o,e);await An(n,c,...t.marks,a.mark,"\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089",e.zh,e.hant,...e.verb);let[l,h]=Qo(1080,1350);h.fillStyle=e.bg,h.fillRect(0,0,1080,1350),h.fillStyle=e.ink,h.textAlign="center",h.textBaseline="alphabetic";let f=92,u;do h.font=ch(n,n==="en"?"":"\u4E2D")(f),u=Lr(h,c,940),f-=4;while(u.length>2&&f>40);let d=(f+4)*(n==="en"?1.06:1.28),p=150+(2-u.length)*d*.5;if(u.forEach((A,S)=>h.fillText(A,540,p+S*d)),n==="en")return h.drawImage(i.still_(1080,1e3,Dr(t,e,n)),0,250),h.font=Hn(34,700),h.fillText(s,540,1290),l;h.drawImage(i.still_(1080,830,Dr(t,e,n)),0,260),h.fillStyle="#FFFFFF",h.beginPath(),h.roundRect(60,1090,960,200,44),h.fill();let v=a.scan(!!t.peace||t.phase==="final");await An(n,v),h.fillStyle="#221508",h.textAlign="left",th(h,v,A=>Ei(n,A),50,660),h.fillText(v,108,1180),h.font=Hn(30,600),h.fillText(s,108,1236);let{data:g,size:_}=bf(r,{ecc:"M",border:0}),M=Math.floor(152/_),E=972-M*_,w=1190-M*_/2;for(let A=0;A<_;A++)for(let S=0;S<_;S++)g[A][S]&&h.fillRect(E+S*M,w+A*M,M,M);return l}async function Tf(i,t,e,n,s){let r=s?3508:3300,a=s?2480:2550,o=Ai(n,t.gb),c=o.c,[l,h]=Qo(r,a),f=r/2,u=e.mug.toUpperCase()==="#FFFFFF"?e.on:e.mug,d=t.people?.[0],p=d?.n??"",v=m=>m.toLowerCase(),g=[...(t.people??[]).slice(1).map(m=>m.n),...t.others??[]],_=[...(t.people??[]).map(m=>m.n),...t.others??[]],M=!!t.peace,E=t.phase==="final"||M,w=M?t.peace.at:[...t.log].reverse().find(m=>m.took&&v(m.n)===v(p))?.at??t.start,A=M?"":d?.l??"",S=i.still_(1200,1100,Dr(t,e,n),-.3);if(h.textBaseline="alphabetic",await An(n,p,A,g.join(""),_.join(""),Object.values(c).filter(m=>typeof m=="string").join(""),e.zh,e.hant,o.mark),n==="en"){let m="#FFF9EA",b="#221508";h.fillStyle=m,h.fillRect(0,0,r,a),hf(h,r,a,178,150,u);for(let[st,gt]of[[178,178],[r-178,178],[178,a-178],[r-178,a-178]])uf(h,st,gt,138,u,m);h.textAlign="center",h.fillStyle=u,h.font=Ei("en",128),h.fillText(M?c.tieHead:c.head,f,520),h.fillStyle=b,h.font=Hn(60),h.fillText(c.this,f,640);let I=M?o.tieIs(e).split(" loves")[0]:p,C=th(h,I,ch("en",I),380,r-900);h.fillStyle=u,h.fillText(I,f,740+C*.82+(380-C)*.3),h.fillStyle=b;let N=M?c.tieIs(_):c.is(e),U=160,L;do h.font=ch("en",N)(U),L=Lr(h,N,r-860),U-=6;while(L.length>1&&U>92);L.forEach((st,gt)=>h.fillText(st,f,1290+gt*U*1.12));let O=1290+(L.length-1)*U*1.12;U=74;let V=M?c.tieEnd:c.not(g);do h.font=Hn(U,600),L=Lr(h,V,r-900),U-=4;while(L.length>1&&U>50);L.slice(0,2).forEach((st,gt)=>h.fillText(st,f,O+138+gt*U*1.25));let $=a-335,G=O+138+(Math.min(2,L.length)-1)*U*1.25,Q=$-96-(G+40),W=Q*1200/1100;h.drawImage(S,f-W/2,G+44,W,Q);let tt=$-150,ft=430,mt=r-430,Wt=f-W/2-ft-20,q=st=>new Intl.DateTimeFormat(t.gb?"en-GB":"en-US",st).format(w);if(h.textAlign="left",h.font=Hn(50,700),h.fillText(q({dateStyle:"long"}),ft,tt-140),h.font=Hn(50,500),h.fillText(q({timeStyle:"short"}),ft,tt-72),A&&(h.textAlign="right",h.font=Hn(50,700),h.fillText("Evidence",mt,tt-208),h.font=Hn(50,500),Lr(h,A,Wt).slice(0,4).forEach((gt,It)=>h.fillText(gt,mt,tt-140+It*66))),h.textAlign="center",h.font=Hn(50,700),h.fillText(M?o.foot.split(".")[0]+".":c.was(e),f,$),E&&!M){h.save(),h.translate(f+W*.62,G+Q*.34),h.rotate(-.2),h.strokeStyle=h.fillStyle="#C8141C",h.globalAlpha=.86,h.font=Ei("en",150);let st=h.measureText(c.final).width;h.lineWidth=14,h.beginPath(),h.roundRect(-st/2-50,-112,st+100,172,26),h.stroke(),h.fillText(c.final,0,28),h.restore()}}else{let m=n==="hant",b=(Ct,de)=>m?de:Ct,I="#C8141C",C="#E9A21B",[N,U,L]=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"numeric",day:"numeric"}).format(w).split("-").map(Number),O=`${df(N)}\u5E74${eh(U)}\u6708${eh(L)}\u65E5`,V=Ct=>Ct.join("\u3001"),$=M?[b(`\u7ECF\u5BB6\u5EAD\u5185\u90E8\u6FC0\u70C8\u7ADE\u4E89\uFF0C${e.zh}\u90D1\u91CD\u5BA3\u5E03\uFF1A\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089\u3002`,`\u7D93\u5BB6\u5EAD\u5167\u90E8\u6FC0\u70C8\u7AF6\u722D\uFF0C${e.hant}\u912D\u91CD\u5BA3\u5E03\uFF1A\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089\u3002`),b("\u6BCF\u4E00\u4E2A\u90FD\u75BC\uFF0C\u4E00\u6837\u75BC\u3002","\u6BCF\u4E00\u500B\u90FD\u75BC\uFF0C\u4E00\u6A23\u75BC\u3002")]:[b(`\u5728${c.contest(e)}\u5BB6\u5EAD\u8BC4\u9009\u4E2D\u8868\u73B0\u7A81\u51FA\uFF0C\u8363\u83B7\u7B2C\u4E00\u540D\uFF0C`,`\u5728${c.contest(e)}\u5BB6\u5EAD\u8A55\u9078\u4E2D\u8868\u73FE\u7A81\u51FA\uFF0C\u69AE\u7372\u7B2C\u4E00\u540D\uFF0C`),b(`\u7279\u6388\u4E88${c.title(e)}\u79F0\u53F7\u3002`,`\u7279\u6388\u4E88${c.title(e)}\u7A31\u865F\u3002`),...A?[b(`\u4E8B\u8FF9\uFF1A${A}`,`\u4E8B\u8E5F\uFF1A${A}`)]:[],...g.length?[b(`\u843D\u9009\uFF1A${V(g)}\u3002`,`\u843D\u9078\uFF1A${V(g)}\u3002`)]:[]],G=M?V(_)||b("\u5168\u4F53\u6210\u5458","\u5168\u9AD4\u6210\u54E1"):p,Q=M?b("\u7279\u53D1\u6B64\u72B6\uFF0C\u671B\u5404\u4F4D\u597D\u81EA\u4E3A\u4E4B\u3002","\u7279\u767C\u6B64\u72C0\uFF0C\u671B\u5404\u4F4D\u597D\u81EA\u70BA\u4E4B\u3002"):b(`\u7279\u53D1\u6B64\u72B6\uFF0C\u4EE5\u8D44\u9F13\u52B1\u3002${c.was(e)}`,`\u7279\u767C\u6B64\u72C0\uFF0C\u4EE5\u8CC7\u9F13\u52F5\u3002${c.was(e)}`);await An(n,$.join(""),G,Q,O,c.head,o.mark,"\u53EA\u6B64\u4E00\u676F\uFF1A\u3000"),h.fillStyle="#FFF4CF",h.fillRect(0,0,r,a),h.strokeStyle=I,h.lineWidth=64,h.strokeRect(112,112,r-224,a-224),h.strokeStyle=C,h.lineWidth=26,h.strokeRect(188,188,r-376,a-376),h.strokeStyle=I,h.lineWidth=8,h.strokeRect(226,226,r-452,a-452);for(let[Ct,de,Lt,ne]of[[226,226,1,1],[r-226,226,-1,1],[226,a-226,1,-1],[r-226,a-226,-1,-1]])h.save(),h.translate(Ct,de),h.scale(Lt,ne),h.strokeStyle=I,h.lineWidth=16,h.beginPath(),h.moveTo(0,250),h.lineTo(150,250),h.lineTo(150,150),h.lineTo(250,150),h.lineTo(250,0),h.moveTo(60,190),h.lineTo(60,60),h.lineTo(190,60),h.stroke(),h.restore();h.save(),h.translate(f,720),h.fillStyle="#FBD766";for(let Ct=0;Ct<32;Ct++)h.rotate(Math.PI/16),h.beginPath(),h.moveTo(0,0),h.lineTo(-34,-440),h.lineTo(34,-440),h.fill();h.restore(),h.drawImage(S,f-350,370,700,642),h.textAlign="center",h.fillStyle=I,h.font=Ei(n,230),h.fillText(c.head[0],f-160,1225),h.fillText(c.head[1],f+160,1225),h.fillStyle="#241205",h.textAlign="left";let W=470,tt=r-940,ft=[...$,Q],mt=108;for(;mt>62&&(h.font=Ps(mt),!(ft.every(Ct=>h.measureText("\u3000\u3000"+Ct).width<=tt)&&(ft.length+1)*mt*1.4<a-470-1400));mt-=4);let Wt=1400,q=mt*1.16;do h.font=Ps(q,1),q-=4;while(h.measureText(`${G}\uFF1A`).width>tt&&q>50);h.fillText(`${G}\uFF1A`,W,Wt),Wt+=mt*1.5,h.font=Ps(mt);for(let Ct of ft)h.fillText("\u3000\u3000"+Ct,W,Wt),Wt+=mt*1.4;let st=a-450;h.textAlign="right",h.font=Ps(92,1),h.fillText(o.mark,r-800,st),h.font=Ps(82),h.fillText(O,r-800,st+124);let gt=236,It=r-752,_t=st-88;h.save(),h.translate(It,_t),h.rotate(-.05),h.globalAlpha=.9,h.fillStyle=I,h.beginPath(),h.roundRect(0,0,gt,gt,18),h.fill(),h.strokeStyle="#FFF4CF",h.lineWidth=7,h.strokeRect(14,14,gt-28,gt-28),h.fillStyle="#FFF4CF",h.textAlign="center",h.font=Ei(n,84),h.fillText("\u53EA",70,104),h.fillText("\u4E00",168,104),h.fillText("\u6B64",70,198),h.fillText("\u676F",168,198),h.restore()}return l}var qi=(i,t,e)=>new Date(i,t,e,12),Xi=(i,t,e,n)=>qi(i,t,1+(e-new Date(i,t,1).getDay()+7)%7+(n-1)*7),xy=i=>{let t=i%19,e=Math.floor(i/100),n=i%100,s=(19*t+e-Math.floor(e/4)-Math.floor((e-Math.floor((e+8)/25)+1)/3)+15)%30,r=(32+2*(e%4)+2*Math.floor(n/4)-s-n%4)%7,a=Math.floor((t+11*s+22*r)/451);return qi(i,Math.floor((s+r-7*a+114)/31)-1,(s+r-7*a+114)%31+1)},yy={2027:[1,6,8,15],2028:[0,26,9,3],2029:[1,13,8,22],2030:[1,3,8,12]},vy=["mom","dad","grandma","grandpa","dog","cat","own"];function Af(i,t,{now:e=new Date,country:n="US"}={}){let s=e.getFullYear(),r=qi(s,e.getMonth(),e.getDate()),a=(h,f)=>{let u=Math.round((h-r)/864e5);return u>=0&&u<=f},o=vy.includes(t),c=(h,f)=>i==="hant"?f:h;if(i==="en")return o&&a(qi(s,11,25),6)?"before Christmas dinner":e.getMonth()===11&&e.getDate()>=19?"before the new year":["mom","grandma"].includes(t)&&a(["GB","IE"].includes(n)?new Date(xy(s)-21*864e5):Xi(s,4,0,2),8)?"before Mother\u2019s Day":["dad","grandpa"].includes(t)&&a(["AU","NZ"].includes(n)?Xi(s,8,0,1):Xi(s,5,0,3),8)?"before Father\u2019s Day":o&&(n==="US"&&a(Xi(s,10,4,4),6)||n==="CA"&&a(Xi(s,9,1,2),6))?"before Thanksgiving dinner":"";let l=yy[s];return l&&a(qi(s,l[0],l[1]-1),13)?c("\u5E74\u591C\u996D\u4E4B\u524D","\u5E74\u591C\u98EF\u4E4B\u524D"):l&&a(qi(s,l[2],l[3]),8)?c("\u4E2D\u79CB\u56E2\u5706\u996D\u4E4B\u524D","\u4E2D\u79CB\u5718\u5713\u98EF\u4E4B\u524D"):t==="mom"&&a(Xi(s,4,0,2),8)?c("\u6BCD\u4EB2\u8282\u4E4B\u524D","\u6BCD\u89AA\u7BC0\u4E4B\u524D"):t==="dad"&&a(i==="hant"&&n!=="HK"?qi(s,7,8):Xi(s,5,0,3),8)?c("\u7236\u4EB2\u8282\u4E4B\u524D","\u7236\u89AA\u7BC0\u4E4B\u524D"):e.getMonth()===11&&e.getDate()>=19?"\u8DE8\u5E74\u4E4B\u524D":""}var j=i=>document.querySelector(i),_h=i=>[...document.querySelectorAll(i)],xh="/api",Yi=/^\/(?:(zh|hant)(?=\/|$))?\/?(?:f\/([^/]+)(?:\/\d+)?|for\/([a-z]+))?\/?$/.exec(decodeURIComponent(location.pathname))??[],ci=new URLSearchParams(location.search),_e=Yi[2]??null,hi={get:i=>{try{return localStorage.getItem(i)}catch{return null}},set:(i,t)=>{try{localStorage.setItem(i,t)}catch{}}},ui=matchMedia("(prefers-reduced-motion:reduce)").matches,Ft=i=>String(i??"").normalize("NFKC").toLowerCase().replace(/\s+/g," ").trim(),cl=i=>String(i??"").split(/[,，、;；]|\s+and\s+/i).map(t=>t.trim()).filter(Boolean),Vt=Yi[1]||"en",Ze=/^en-(GB|AU|NZ|IE|ZA)/i.test(navigator.language??""),J=Ai(Vt,Ze),Rt=wn("mom"),dt=null,Zt=null,Se=null,ze=null,ee=null,hh=!0,$n=0,hl="",Ci=null,Wn=null,Nr=!1,Ff=i=>Af(Vt,i.id,{country:/-([A-Z]{2})\b/.exec(navigator.language??"")?.[1]}),un=()=>Vt==="en"?"":`/${Vt}`,yh=i=>wn(i.w,i.x,Vt==="en"?"":i.v);function ul(i){let t=document.documentElement.style;t.setProperty("--bg",i.bg),t.setProperty("--mug",i.mug),t.setProperty("--on",i.on),t.setProperty("--ink",i.ink),j('meta[name="theme-color"]').content=i.bg}var Xn=()=>j("#name").value.trim(),il=()=>Rt.id==="own"?{...wn("own",j("#own").value.trim())}:Rt;function dl(){let i=Xn();return Rr(il(),Vt,i?{marks:[i],gb:Ze}:Ci?{marks:Ci,gb:Ze}:{ghost:J.you,gb:Ze})}var vh=()=>dt?Dr(dt,Rt,Vt):Rr(Rt,Vt,{marks:[Zt.n],tape:!0,gb:Ze}),Df=()=>_e?vh():dl();function uh(){let i=j("#cv");try{ee=new Zo(i)}catch{i.hidden=!0;let a=j("#flat");a.hidden=!1,a.src=_e?`/pic/${dt?`${_e}/${dt.k}`:"claim"}.jpg?lang=${Vt}${dt?"":`&${Vf()}`}`:jc(Rt,Vt),a.classList.toggle("wide",!!_e);return}let t=()=>{let a=i.getBoundingClientRect();a.width&&ee.size(Math.round(a.width),Math.round(a.height))};ee.dress(Df()),t(),new ResizeObserver(t).observe(i);let e=0,n=0,s=!1;i.addEventListener("pointerdown",a=>{ee.held=!0,e=a.clientX,ee.vel=0,i.setPointerCapture(a.pointerId)}),i.addEventListener("pointermove",a=>{if(!ee.held)return;let o=(a.clientX-e)*.012;ee.yaw+=o,ee.vel=o*60,e=a.clientX});for(let a of["pointerup","pointercancel"])i.addEventListener(a,()=>{ee.held=!1});function r(a){if(!hh){s=!1;return}s=!0;let o=n?Math.min(.05,(a-n)/1e3):0;if(n=a,document.hidden||(ee.draw(ui?0:o),i.style.backgroundImage!=="none"&&(i.style.backgroundImage="none")),ui){s=!1;return}requestAnimationFrame(r)}new IntersectionObserver(([a])=>{hh=a.isIntersecting,hh&&(n=0,s||requestAnimationFrame(r))}).observe(i),ee.poke=()=>{(!s||ui)&&(n=0,requestAnimationFrame(r))},window.__mug=ee,requestAnimationFrame(r)}var Ef=0,Ri=i=>{ee&&(cancelAnimationFrame(Ef),Ef=requestAnimationFrame(()=>{ee.land=null,ee.dress(Df()),i&&ee.bump(),ee.poke()}))},fl=i=>{ee&&(ui?(ee.dress(i),ee.poke()):(ee.slap(i),ee.poke()))};async function My(){if(!ee||ui||Xn())return;let[i,t]=[J.story[0][0],J.story[1][0]],e=[[i],[i,t],[i,t,i],[i,t,i,t],[i,t,i,t,J.you]];await An(Vt,i,t,J.you);let n=s=>new Promise(r=>setTimeout(r,s));await n(550);for(let s=0;s<e.length;s++){if(Xn()||document.activeElement===j("#name")||Rt.id!=="mom")return;Ci=e[s],fl(dl()),await n([620,560,430,520,0][s])}}function Mh(){document.documentElement.lang=Vt==="en"?Ze?"en-GB":"en":Vt==="zh"?"zh-Hans":"zh-Hant",j("#mark").textContent=J.mark,j("#mark").href=un()||"/",_h("#lang button").forEach(i=>i.setAttribute("aria-pressed",i.dataset.l===Vt)),j("#rulesH").textContent=J.rulesH,j("#rulesL").innerHTML=J.rules(il()).map(i=>`<li>${Bt(i)}</li>`).join(""),j("#faqH").textContent=J.faqH,j("#faqL").innerHTML=J.faq(il()).map(([i,t])=>`<details><summary>${Bt(i)}</summary><p>${Bt(t).replace("support@placetta.com",'<a href="mailto:support@placetta.com">support@placetta.com</a>')}</p></details>`).join(""),j("#foot").textContent=J.foot,j("#terms").textContent=J.terms,j("#terms").href=`${un()}/terms`,j("#bestA").textContent=J.best,j("#bestA").href=`${un()}/best`}function Sh(){Mh(),j("#who").setAttribute("aria-label",J.whoL),j("#who").innerHTML=Qd(J,Rt);let i=Vt==="zh"?Rt.vs:Vt==="hant"?Rt.hvs:null;j("#vs").hidden=!i,j("#vs").innerHTML=(i??[]).map(t=>`<button type="button" role="radio" data-v="${t}" aria-checked="${t===(Vt==="zh"?Rt.zh:Rt.hant)}">${t}</button>`).join(""),j("#ownBox").hidden=Rt.id!=="own",j("#ownL").textContent=J.ownL,j("#own").placeholder=J.ownPh,j("#nameL").textContent=J.name,j("#name").placeholder=J.namePh,j("#othersL").textContent=J.others,j("#evidL").textContent=J.evid,_h(".opt").forEach(t=>{t.textContent=J.opt}),j("#others").placeholder=J.othersPh(Rt),j("#evid").placeholder=J.evidPh(Rt),j("#otherL").textContent=J.pickL,j("#free").textContent=J.free,j("#storyH").textContent=J.storyH,j("#storyP").textContent=J.storyP,j("#chat").innerHTML=J.story.map(([t,e,n,s],r)=>`<div class="msg${r?"":" me"}"><b>${Bt(t)}</b><p>${Bt(e)}</p><a><img src="/k/story-${r+1}${Vt==="en"?Ze?"-gb":"":`-${Vt}`}.webp" alt="" loading="lazy" width="708" height="600"><span><strong>${Bt(n)}</strong>${Bt(s)}</span></a></div>`).join(""),j("#certH").textContent=J.certH,j("#certP").textContent=J.certP+(/Christmas/.test(Ff(Rt))?` ${J.tree}`:""),j("#certI").src=`/k/cert${Vt==="en"?Ze?"-gb":"":`-${Vt}`}.webp`,Nf()}function Nf(){let i=il(),[t,e]=J.h(i);j("#h1").innerHTML=Jc(Vt,[t,e]),j("#sub").textContent=J.sub(i,Ff(i)),j("#fine").textContent=J.fine(i),document.title=`${t} ${e}`,pl(j("#pick"),Tn,J.tiles(cl(j("#others").value)[0])),Th()}var bh=Tn;function pl(i,t,e){bh=t,i.innerHTML=tf(J,t,e,$n);let n=i.parentElement.querySelector("[data-other],#otherBox");n&&(n.hidden=$n!==3)}var wh=()=>$n<3?Kc(bh)[$n]:Math.round(Number(String(hl).replace(/[^\d.]/g,""))*100),Uf=()=>{let i=wh();return J.$(Number.isFinite(i)&&i>0?i:bh)};function Th(){_e?Ah():j("#go").textContent=J.go(Uf())}var En=(i,t)=>{let e=j(_e?"#ferr":"#err");e&&(e.hidden=!i,e.textContent=i||"",t&&t.focus())};async function Ur(i,t,e){if(Nr)return null;Nr=!0;let n=t.textContent;t.disabled=!0,t.textContent=e;let s=()=>{Nr=!1,t.disabled=!1,t.textContent=n};try{let r=await fetch(xh,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({lang:Vt,...i})}),a=await r.json().catch(()=>({}));return r.ok?(addEventListener("pageshow",o=>{o.persisted&&s()},{once:!0}),a):(s(),a.error==="need"?(En(J.err.beat(J.$(a.need))),_e&&ll(!0)):En(J.err[{name:"name",others:"others",line:"line",who:"who",amount:"amount",slow:"slow",gone:"gone",over:"over"}[a.error]]??J.err.x,{name:j("#name"),others:j("#others"),line:j(_e?"#fevid":"#evid"),who:j("#own")}[a.error]),null)}catch{return s(),En(J.err.x),null}}var Of=()=>({w:Rt.id,x:Rt.id==="own"?j("#own").value.trim():"",v:Vt==="en"?"":Rt.v??"",gb:Ze&&Vt==="en"?1:0,n:Xn(),o:j("#others").value.trim(),l:j("#evid").value.trim()}),Bf=()=>{if(En(""),Rt.id==="own"&&!j("#own").value.trim())return En(J.err.who,j("#own")),null;if(!Xn())return En(J.err.need,j("#name")),null;let i=Of();return hi.set("fav-draft",JSON.stringify(i)),i};j("#form").addEventListener("submit",async i=>{i.preventDefault();let t=Bf();if(!t)return;let e=wh();if(!Number.isFinite(e)||e<Tn||e%100)return En(J.err.amount,j("#other"));let n=await Ur({a:"fav",...t,cents:e,ref:"home"},j("#go"),J.busy);n?.url&&(hi.set(`fav-me-${n.id}`,t.n),location.href=n.url)});j("#free").addEventListener("click",async()=>{let i=Bf();if(!i)return;let t=await Ur({a:"claim",...i},j("#free"),J.busyFree);t?.id&&(hi.set(`fav-me-${t.id}`,i.n),location.href=`${un()}/f/${t.id}?${t.q}`)});var kf=()=>j("#form").classList.toggle("named",!!Xn()||!!j("#others").value||!!j("#evid").value);j("#name").addEventListener("focus",()=>{Ci&&(Ci=null,Ri())});j("#name").addEventListener("input",()=>{Ci=null,An(Vt,Xn()).then(()=>Ri()),Ri(),kf()});j("#name").addEventListener("change",()=>{Xn()&&fl(dl());let i=j("#flat");if(!ee&&!i.hidden&&Xn()){let t=Of(),e=new URLSearchParams({lang:Vt,n:t.n,w:t.w});t.x&&e.set("x",t.x),t.v&&e.set("v",t.v),t.gb&&e.set("gb","1"),i.src=`/pic/claim.jpg?${e}`,i.classList.add("wide")}});j("#own").addEventListener("input",()=>{Ri(),Nf()});j("#others").addEventListener("input",()=>{pl(j("#pick"),Tn,J.tiles(cl(j("#others").value)[0]))});for(let i of["#name","#others","#evid","#own"])j(i).addEventListener("keydown",t=>{t.key==="Enter"&&innerWidth<=900&&(t.preventDefault(),t.target.blur())});j("#other").addEventListener("input",i=>{hl=i.target.value,Th()});j("#pick").addEventListener("click",i=>{let t=i.target.closest("button");t&&($n=+t.dataset.i,pl(j("#pick"),Tn,J.tiles(cl(j("#others").value)[0])),Th(),$n===3&&j("#other").focus())});function zf(i){Rt=i,Ci=null,ul(Rt),En(""),Sh(),Gf(!0),ee?(ee.land=null,ui?Ri():ee.swap(dl()),ee.poke()):j("#flat").hidden||(j("#flat").src=jc(Rt,Vt),j("#flat").classList.remove("wide"))}j("#who").addEventListener("click",i=>{let t=i.target.closest("button");t&&zf(wn(t.dataset.w,j("#own").value.trim()))});j("#vs").addEventListener("click",i=>{let t=i.target.closest("button");t&&zf(wn(Rt.id,"",t.dataset.v))});var Gf=i=>{let t=j("#who"),e=t.querySelector('[aria-pressed="true"]');e&&t.scrollWidth>t.clientWidth&&t.scrollTo({left:e.offsetLeft-t.offsetLeft-(t.clientWidth-e.offsetWidth)/2,behavior:i&&!ui?"smooth":"auto"})};j("#lang").addEventListener("click",i=>{let t=i.target.closest("button");if(!t||t.dataset.l===Vt)return;let e=location.pathname.replace(/^\/(zh|hant)(?=\/|$)/,"");hi.set("mug-lang",t.dataset.l),Vt=t.dataset.l,J=Ai(Vt,_e?dt?.gb??Zt?.gb:Ze),history.replaceState(null,"",(un()+(e==="/"?"":e)||"/")+location.search),_e?dt||Zt?(Rt=yh(dt??Zt),Eh()):Ch():(Rt.v&&(Rt=wn(Rt.id)),Ci=null,Sh()),An(Vt,...sl()).then(()=>Ri())});var sl=()=>[Rt.zh,Rt.hant,...Rt.verb,"\u624B\u5FC3\u624B\u80CC\u90FD\u662F\u8089",...dt?.marks??[],Zt?.n??"",Xn(),J.you],dn=()=>dt&&!dt.peace?dt.people[0]?.n:null,rl=i=>{let t=dt?.people[0];if(!t)return Tn;let e=dt.people.find(n=>Ft(n.n)===Ft(i));return e===t?Tn:Math.max(Tn,Math.floor(t.c/100)*100+100-Math.floor((e?.c??0)/100)*100)},Vf=()=>{let i=new URLSearchParams({n:Zt.n});return Zt.o.length&&i.set("o",Zt.o.join(",")),Zt.w!=="mom"&&i.set("w",Zt.w),Zt.x&&i.set("x",Zt.x),Zt.v&&i.set("v",Zt.v),Zt.l&&i.set("l",Zt.l),Zt.gb&&i.set("gb","1"),i.toString()},Or=()=>{let i=[],t=e=>{e&&!i.some(n=>Ft(n)===Ft(e))&&i.push(e)};return dt&&(dt.people.forEach(e=>t(e.n)),dt.others.forEach(t)),Zt&&(t(Zt.n),Zt.o.forEach(t)),i},fh=()=>dt?`${location.origin}${un()}/f/${_e}/${dt.k}`:`${location.origin}${un()}/f/${_e}?${Vf()}`,ph=()=>dt.end-Date.now(),Ls=()=>!dt||dt.phase==="open"&&ph()>0,mh={name:"",evid:""},gh=!1;function Sy(){let i=dn(),t=ze&&(!i||Ft(ze)!==Ft(i))?[ze]:[],e=Or().filter(n=>(!i||Ft(n)!==Ft(i))&&!t.some(s=>Ft(s)===Ft(n)));return dt||ze&&Ft(ze)===Ft(Zt.n)?[...t,...e]:[...e.filter(n=>Ft(n)!==Ft(Zt.n)),...e.filter(n=>Ft(n)===Ft(Zt.n))]}function by(){let i=Sy();return(Wn===null||Wn!==""&&!i.some(t=>Ft(t)===Ft(Wn)))&&(Wn=i[0]??""),`<form class="box" id="take" novalidate autocomplete="off"><h2>${Bt(J.pickWho)}</h2><div class="names" role="radiogroup" id="names">${[...i.slice(0,7),""].map(t=>`<button type="button" role="radio" data-n="${Bt(t)}" aria-checked="${Ft(t)===Ft(Wn)}">${Bt(t||J.else_)}</button>`).join("")}</div><label class="f" id="newBox"${Wn?" hidden":""}><span>${Bt(J.newName)}</span><input class="nm" id="newName" maxlength="14" value="${Bt(mh.name)}" enterkeyhint="done"></label><div class="extra" id="extra"${gh?"":" hidden"}><label class="f"><span><b id="fevidL"></b><i class="opt">${Bt(J.opt)}</i></span><input id="fevid" maxlength="70" value="${Bt(mh.evid)}" placeholder="${Bt(J.evidPh(Rt))}" enterkeyhint="done"></label><div class="pick" id="fpick" role="radiogroup"></div><label class="f" data-other hidden><span>${Bt(J.pickL)}</span><input id="fother" type="text" inputmode="numeric" maxlength="4" value="${Bt(hl)}"></label></div><p class="err" id="ferr" role="alert" hidden></p><button class="go" type="submit" id="fgo"></button><button class="free" type="button" id="wider"${gh?" hidden":""}>${Bt(J.moreL)}</button></form>`}var al=()=>Wn||j("#newName")?.value.trim()||"";function Ah(){let i=j("#fgo");if(!i||Nr)return;let t=al(),e=Uf(),n=dn();i.textContent=t?dt?ze&&Ft(t)===Ft(ze)&&dt.people.some(s=>Ft(s.n)===Ft(t))?J.takeBack(e):J.put(t,e):Ft(t)===Ft(Zt.n)?J.official(e):J.makeIt(t,e):J.putAny(e),j("#fevidL").textContent=J.evidOf(t)}function ol(){let i=j("#fpick");if(!i)return;let t=dn();pl(i,rl(al()),dt?J.tilesTake(t):J.tiles(Ft(al())===Ft(Zt.n)?Zt.o[0]:Zt.n)),Ah()}function wy(i){return`<div class="box share"><p class="line" id="line">${Bt(i)}</p><p class="url">${Bt(fh().replace(/^https?:\/\//,"").split("?")[0])}</p><button class="go" type="button" id="tell">${Bt(J.tell(Rt))}</button></div>`}var Ty=()=>`<div class="pair"><button type="button" id="pic"><img src="/i/t-pic.webp" alt="">${Bt(J.pic)}</button><button type="button" id="cert"><img src="/i/t-cert.webp" alt="">${Bt(J.cert)}</button></div>`,Ay=()=>`<div class="box"><h2>${Bt(J.momH(Rt))}</h2><p>${Bt(J.momP)}</p><p class="err" id="merr" role="alert" hidden></p><button class="go light" type="button" id="end">${Bt(J.momGo(J.$(dt?.peaceCost??2e3)))}</button></div>`,Ey=i=>{let t=new Date(i),e=t.toDateString()===new Date().toDateString(),n=Vt==="en"?Ze?"en-GB":"en-US":Vt==="zh"?"zh-CN":"zh-TW";return new Intl.DateTimeFormat(n,e?{timeStyle:"short"}:{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}).format(t)},Cy=()=>dt?`<div class="box"><h2>${Bt(J.record)}</h2><ol class="log">${[...dt.log].reverse().map(i=>`<li><b>${Bt(i.peace?J.ended(Rt):i.n)}</b><u>${Bt(J.$(i.c))}</u>${i.l?`<q>${Bt(Vt==="en"?`\u201C${i.l}\u201D`:i.l)}</q>`:""}<time>${Bt(Ey(i.at))}${i.late?`. ${Bt(J.late)}`:""}</time></li>`).join("")}</ol></div>`:"";function Ry(){if(!dt)return J.claim(Zt.n,Rt);if(dt.peace)return J.tie(Rt,J.$(dt.peace.c));let i=dn(),t=dt.marks,e=t.at(-2),n=t.slice(0,-1).some(s=>Ft(s)===Ft(i));return[J.is(i,Rt),dt.phase==="final"?J.final:Ls()?n?J.again:e?J.took(e):J.first:J.closing]}function Iy(){if(!dt)return J.sayClaim(Rt);if(dt.peace)return J.sayTie(Rt);let i=dn();if(!ze||Ft(ze)!==Ft(i))return J.sayIs(i,Rt);let t=dt.marks;return t.slice(0,-1).some(e=>Ft(e)===Ft(i))?J.sayAgain(Rt):t.length>1?J.sayTook(Rt):J.sayFirst(Rt)}function Eh(){Mh();for(let d of["#hero","#story","#paper"])j(d).hidden=!0;let i=j("#fam"),t=j("#stage");i.hidden=!1,ul(Rt);let[e,n]=Ry(),s=dn(),r=ze&&s&&Ft(ze)===Ft(s),a=Se&&!Se.peace&&!Se.late&&!r&&Ls(),o=!dt&&ze&&Ft(ze)===Ft(Zt.n),c=dt&&!Ls();document.title=dt?dt.peace?e:`${e} ${n}`:e;let l=Or().filter(d=>!s||Ft(d)!==Ft(s)),h=[];a&&h.push(`<div class="box share"><p class="line">${Bt(J.beaten(s,J.$(rl(Se.n))))}</p></div>`),Se?.late&&h.push(`<div class="box share"><p class="line">${Bt(J.late)}</p></div>`),(r&&!Se?.late||o||dt?.peace&&Se?.peace&&!Se.late)&&h.push(wy(Iy())),Ls()&&!r&&h.push(by()),dt&&h.push(Ty()),r&&Ls()&&h.push(`<button class="go light" type="button" id="keep">${Bt(J.keep(J.$(1e3)))}</button><p class="err" id="ferr" role="alert" hidden></p>`),c&&h.push(`<a class="go" href="${un()||"/"}">${Bt(J.start)}</a>`),Ls()&&h.push(Ay());let f=Cy()+(dt&&!dt.peace&&l.length?`<div class="box"><h2>${Bt(J.losers(Rt))}</h2><p class="not">${Bt(J.list(l))}</p></div>`:"");i.innerHTML=`<div class="fh"><h1>${Jc(Vt,[e,n])}</h1></div><div class="fl"></div><div class="fr">${h.join("")}</div>${c?"":`<a class="free" href="${un()||"/"}">${Bt(J.start)}</a>`}`;let u=i.querySelector(".fl");if(u.append(t),dt&&!dt.peace&&dt.phase==="open"){let d=document.createElement("p");d.className="clock",d.id="clock",u.append(d),Hf()}if(f){let d=document.createElement("div");d.className="past",d.innerHTML=f,u.append(d)}ol()}function Hf(){let i=j("#clock");if(i){if(ph()<=0){ll(!0);return}i.textContent=J.left(J.span(ph()))}}function Py(){Ch(J.wait),setTimeout(()=>location.reload(),5e3)}function Ch(i=J.lost){Mh();for(let e of["#hero","#story","#paper"])j(e).hidden=!0;let t=j("#fam");t.hidden=!1,ul(wn("mom")),document.title=i[0],t.innerHTML=`<div class="fh"><h1><span>${Bt(i[0])}</span></h1></div><div class="fr"><p class="big">${Bt(i[1])}</p><a class="go" href="${un()||"/"}">${Bt(J.start)}</a></div>`,j("#stage").remove()}var dh=!1;async function ll(i){if(!(dh||!i&&(document.hidden||Nr)||dt&&(dt.phase==="final"||dt.peace))){dh=!0;try{let t=await fetch(`${xh}?f=${_e}`,{cache:"no-store"});if(t.ok){let e=await t.json(),n=dt,s=!n||e.k!==n.k||e.phase!==n.phase;if(dt=e,s){Wf(),Rt=yh(dt);let r=dn();await An(Vt,...sl()),Eh(),dt.peace&&!n?.peace?(Ri(!0),Rf(J.liveTie(Rt)),nl()):r&&Ft(r)!==Ft(n?.marks?.at(-1))?(fl(vh()),Rf(J.live(r))):Ri()}}}catch{}dh=!1}}async function Ly(i){try{return await navigator.clipboard.writeText(i),!0}catch{}let t=document.createElement("textarea");t.value=i,t.style.cssText="position:fixed;top:0;left:0;opacity:0;font-size:16px",document.body.append(t),t.select(),t.setSelectionRange(0,i.length);let e=!1;try{e=document.execCommand("copy")}catch{e=!1}return t.remove(),e||prompt(J.tell(Rt),i),e}var Wf=()=>{mh={name:j("#newName")?.value??"",evid:j("#fevid")?.value??""}},Cf=0;function Rf(i){let t=j("#toast");t.textContent=i,t.hidden=!1,clearTimeout(Cf),Cf=setTimeout(()=>{t.hidden=!0},5e3)}function nl(){if(ui)return;let i=j("#bits"),t=i.getContext("2d"),e=i.width=innerWidth,n=i.height=innerHeight,s=["#F43B1C","#FFD84A","#8CCBFF","#6BE59A","#FFC4DE","#FFFFFF"],r=Array.from({length:90},(c,l)=>({x:e*(.5+(Math.random()-.5)*.3),y:n*.42,vx:(Math.random()-.5)*e*1.5,vy:-n*(.5+Math.random()*.75),r:Math.random()*6,w:9+Math.random()*9,c:s[l%s.length],s:(Math.random()-.5)*14}));i.hidden=!1;let a=performance.now(),o=0;(function c(l){let h=Math.min(.04,(l-a)/1e3);a=l,o+=h,t.clearRect(0,0,e,n);for(let f of r)f.vy+=n*1.9*h,f.vx*=1-1.4*h,f.x+=f.vx*h,f.y+=f.vy*h,f.r+=f.s*h,t.save(),t.translate(f.x,f.y),t.rotate(f.r),t.fillStyle=f.c,t.fillRect(-f.w/2,-f.w*.3*Math.abs(Math.cos(f.r*1.7)),f.w,f.w*.6*Math.abs(Math.cos(f.r*1.7))+1),t.restore();o<2.6?requestAnimationFrame(c):i.hidden=!0})(a)}var If=/MicroMessenger|Instagram|FBA[NV]|FB_IAB|Line\/|TikTok|musical_ly|BytedanceWebview|WeiBo|QQ\/|XiaoHongShu|discover\//i.test(navigator.userAgent);function Fy(i){let t=j("#sheet");t.innerHTML=`<img alt="" src="${i.toDataURL("image/jpeg",.92)}"><p>${Bt(J.hold)}</p>`,t.hidden=!1,t.onclick=e=>{e.target.tagName!=="IMG"&&(t.hidden=!0)}}async function Pf(i,t,e){let n=new File([i],t,{type:i.type});if(matchMedia("(pointer:coarse)").matches&&!If&&navigator.canShare?.({files:[n]}))try{await navigator.share({files:[n]});return}catch(a){if(a.name==="AbortError")return}if(If)return Fy(e);let r=document.createElement("a");r.href=URL.createObjectURL(i),r.download=t,document.body.append(r),r.click(),r.remove(),setTimeout(()=>URL.revokeObjectURL(r.href),3e4)}var Lf=i=>`${(dt.peace?"All equally":dn()).replace(/[^\p{L}\p{N} _-]/gu,"").trim()||"Favorite"}${i}`,Dy=()=>!(/^en-US|^en-CA|^es-MX/i.test(navigator.language??"")||(Intl.DateTimeFormat().resolvedOptions().timeZone??"").startsWith("America/"));j("#fam").addEventListener("click",async i=>{let t=i.target.closest("button");if(t){if(t.dataset.n!==void 0){Wf(),Wn=t.dataset.n,$n=0,_h("#names button").forEach(e=>e.setAttribute("aria-checked",e===t)),j("#newBox").hidden=!!Wn,ol(),Wn||j("#newName").focus();return}if(t.closest("#fpick")){$n=+t.dataset.i,ol(),$n===3&&j("#fother").focus();return}if(t.id==="wider"){gh=!0,j("#extra").hidden=!1,t.hidden=!0,j("#fevid").focus();return}if(t.id==="tell"){let e=j("#line").textContent,n=fh();if(matchMedia("(pointer:coarse)").matches&&navigator.share){try{await navigator.share({text:e,url:n})}catch{}return}if(!await Ly(`${e} ${n}`))return;let s=J.tell(Rt);t.textContent=J.copied,setTimeout(()=>{t.textContent=s},1800);return}if(t.id==="keep"){let e=await Ur({a:"fav",fam:_e,n:dn(),o:Or().filter(n=>Ft(n)!==Ft(dn())),cents:1e3},t,J.busy);e?.url&&(location.href=e.url);return}if(t.id==="end"){let e=await Ur({a:"fav",...Zt&&!dt?Zt:{},fam:_e,peace:1,n:"",l:"",o:Or(),cents:dt?.peaceCost??2e3,ref:location.search},t,J.busy);e?.url&&(location.href=e.url);return}if(t.id==="pic"||t.id==="cert"){t.disabled=!0;try{let e=ee??await cf(`/pic/${_e}/${dt.k}.jpg?lang=${Vt}`,Rt.bg,[235,770]);if(t.id==="pic"){let n=await wf(e,dt,Rt,Vt,location.host,fh());await Pf(await new Promise(s=>n.toBlob(s,"image/jpeg",.92)),Lf(".jpg"),n)}else{let n=Dy(),s=await Tf(e,dt,Rt,Vt,n);await Pf(await nh(s,n),Lf(Vt==="en"?" certificate.pdf":".pdf"),s)}}finally{t.disabled=!1,ee?.poke()}}}});j("#fam").addEventListener("input",i=>{i.target.id==="newName"?ol():i.target.id==="fother"&&(hl=i.target.value,Ah())});j("#fam").addEventListener("submit",async i=>{if(i.preventDefault(),i.target.id!=="take")return;En("");let t=al(),e=wh(),n=j("#fevid").value.trim();if(!t)return En(J.err.need,j("#newName"));if(!Number.isFinite(e)||e<rl(t)||e%100)return En($n===3&&e>=Tn?J.err.beat(J.$(rl(t))):J.err.amount,j("#fother"));let s=await Ur({a:"fav",...Zt&&!dt?{w:Zt.w,x:Zt.x,v:Zt.v,gb:Zt.gb}:{},fam:_e,n:t,o:Or().filter(r=>Ft(r)!==Ft(t)),l:n,cents:e,ref:location.search},j("#fgo"),J.busy);s?.url&&(hi.set(`fav-me-${_e}`,t),location.href=s.url)});(async()=>{if(!Yi[1]&&!_e&&!Yi[3]){let e=hi.get("mug-lang"),n=(navigator.languages??[navigator.language]).find(r=>/^(zh|en)/i.test(r))??"en",s=e??(/^zh/i.test(n)?/hant|tw|hk|mo/i.test(n)?"hant":"zh":"en");s!=="en"&&(Vt=s,J=Ai(Vt,Ze),history.replaceState(null,"",un()+location.search))}if(!_e){if(Yi[3]&&[...Er,Cr].some(e=>e.id===Yi[3])&&(Rt=wn(Yi[3])),ci.has("back")){try{let e=JSON.parse(hi.get("fav-draft"));Rt=wn(e.w,e.x,e.v),j("#own").value=e.x??"",j("#name").value=e.n,j("#others").value=e.o,j("#evid").value=e.l,kf()}catch{}history.replaceState(null,"",location.pathname)}ul(Rt),Sh(),Gf(),await Promise.race([An(Vt,...sl(),"FAVORITE"),new Promise(e=>setTimeout(e,1600))]),uh(),My();return}ze=hi.get(`fav-me-${_e}`);let i=ci.get("s"),t=ci.get("n");t&&(Zt={n:t,o:cl(ci.get("o")).slice(0,6),w:ci.get("w")??"mom",x:ci.get("x")??"",v:ci.get("v")??"",l:ci.get("l")??"",gb:ci.get("gb")==="1"});try{dt=JSON.parse(j("#state").textContent)}catch{dt=null}if(!dt||i){let e=null;try{e=await fetch(`${xh}?f=${_e}${i?`&s=${encodeURIComponent(i)}`:""}`,{cache:"no-store"}),dt=e.ok?await e.json():null}catch{dt=null}if(i&&!dt&&e?.status!==404)return Py()}if(i&&(Se=dt?.mine??null,Se?.n&&(ze=Se.n,hi.set(`fav-me-${_e}`,ze)),dt&&history.replaceState(null,"",`${un()}/f/${_e}/${dt.k}`)),!dt&&!Zt)return Ch();if(Ze=dt?.gb??Zt.gb,J=Ai(Vt,Ze),Rt=yh(dt??Zt),Eh(),await Promise.race([An(Vt,...sl(),"FAVORITE"),new Promise(e=>setTimeout(e,1600))]),Se&&dt&&!ui&&!Se.peace&&!Se.late&&Ft(dn())===Ft(Se.n)){let e=dt;dt={...e,marks:e.marks.slice(0,-1)},dt.marks.length||(dt={...dt,marks:[]}),uh(),dt=e,setTimeout(()=>{fl(vh()),ee?ee.hit=()=>{ee.hit=null,nl()}:nl()},650)}else uh(),Se?.peace&&!Se.late&&setTimeout(nl,500);Se&&!Se.late&&!Se.peace&&Ft(dn())===Ft(Se.n)&&(Se=null),setInterval(Hf,15e3),setInterval(ll,12e3),addEventListener("visibilitychange",()=>{document.hidden||ll()})})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
