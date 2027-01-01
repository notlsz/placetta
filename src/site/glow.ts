/* The glow round a light, for the Earth behind /ask and the city under it: the picture made smaller three times, each a little softer,
   and put together again on the way up. */
export const HEAD = `#version 300 es
precision highp float;in vec2 v;out vec4 o;`;
export const DOWN = HEAD + `uniform sampler2D F;uniform vec2 S;void main(){vec3 a=texture(F,v+S*vec2(-1,-1)).rgb+texture(F,v+S*vec2(1,-1)).rgb+texture(F,v+S*vec2(-1,1)).rgb+texture(F,v+S*vec2(1,1)).rgb,b=texture(F,v+S*vec2(-2,0)).rgb+texture(F,v+S*vec2(2,0)).rgb+texture(F,v+S*vec2(0,-2)).rgb+texture(F,v+S*vec2(0,2)).rgb,c=texture(F,v).rgb;o=vec4(a*.15+b*.07+c*.12,1.);}`;
export const UP = HEAD + `uniform sampler2D F,G;uniform vec2 S;void main(){vec3 r=texture(F,v).rgb*4.;r+=(texture(F,v+S*vec2(-1,0)).rgb+texture(F,v+S*vec2(1,0)).rgb+texture(F,v+S*vec2(0,-1)).rgb+texture(F,v+S*vec2(0,1)).rgb)*2.;r+=texture(F,v+S*vec2(-1,-1)).rgb+texture(F,v+S*vec2(1,-1)).rgb+texture(F,v+S*vec2(-1,1)).rgb+texture(F,v+S*vec2(1,1)).rgb;o=vec4(r/16.+texture(G,v).rgb,1.);}`;
