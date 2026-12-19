// Coordinates are metres on the Market Street elevation. The caller clips
// the light to the actual receiving surfaces and adds it to the night scene.
export const projectionArt=`
 uniform vec3 artColors[3];
 uniform vec3 artLayers[3];
 uniform vec3 artTouch,artPulse;

 vec3 artLinear(vec3 c){
  vec3 light=c*(c*(.305306*c+.682171)+.012523);
  return light/(.48+.52*max(max(light.r,light.g),light.b));
 }
 float artLine(float d,float width,float px){
  // Keep the energy of the fine tracery when the camera pulls back.
  float w=max(width,.58*px);
  return (width/w)*exp2(-d*d/(w*w));
 }
 float artHash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }

 // A soft luminous band, a sharp lip and a fainter parallel filament.
 vec2 artBand(float phase,float footprint){
  float s=sin(.5*phase);
  float f=.5*footprint;
  float lip=artLine(s,.085,f)+.52*artLine(sin(.5*phase+.39),.045,f);
  float body=1.-.5*(1.-cos(phase-.68));
  return vec2(body*body*body,lip)*(1.-smoothstep(1.3,3.1,footprint));
 }

 // A field of slow four-point flares. Each flare stays inside its own
 // moving cell, so crossing a cell boundary never switches a light on.
 vec2 artStars(vec2 p,float t,float n,float phase,float px){
  float scale=90./(n+5.);
  vec2 q=(p+vec2(1.1*t,1.45*t))/scale+vec2(phase,phase*.5);
  vec2 cell=floor(q);
  float a=artHash(cell),b=artHash(cell+17.5);
  vec2 d=fract(q)-.5+.38*(vec2(a,b)-.5);
  d+=.045*vec2(sin(t+6.28*a),cos(.7*t+6.28*b));
  float pulse=.73+.27*sin(t*(.62+b)+a*6.28);
  d*=scale;
  float r=length(d);
  float size=scale*(.12+.12*b);
  float fade=1.-smoothstep(size*.42,size,r);
  float ray=artLine(min(abs(d.x),abs(d.y)),.097,px);
  float core=artLine(r,.16+.14*a,px);
  return fade*pulse*vec2(.65*exp2(-5.*r*r/(size*size)),ray+1.9*core);
 }

 // Trace the crowns of the three great windows, the two smaller ones
 // and the repeating 4.4 m bays using the dimensions of the pinned model.
 float artArcade(vec2 p,float px){
  float x=abs(p.x);
  float dx=x<4.6?x:x<13.8?x-9.2:x<21.6?x-17.6:mod(x-21.6,4.4)-2.2;
  float spring=x<13.8?8.65:x<21.6?5.78:9.45;
  float radius=x<13.8?3.62:x<21.6?2.28:1.92;
  float d=length(vec2(dx,max(0.,p.y-spring)))-radius;
  return artLine(d,.16,px)*smoothstep(spring-4.,spring,p.y);
 }

 vec3 projectedArt(vec2 p,float t,float edge){
  float px=max(.02,max(fwidth(p.x),fwidth(p.y)));
  float seed=6.2831853*artTouch.z;
  float sweep=artTouch.x;
  float lift=artTouch.y-.5;
  float x=abs(p.x);
  vec2 dial=p-vec2(0.,36.19);
  float radius=length(dial);
  float angle=atan(dial.y,dial.x+.0001);
  vec3 ink=artLinear(artColors[0]);
  vec3 silk=artLinear(artColors[1]);
  vec3 fire=artLinear(artColors[2]);
  vec3 glint=mix(fire,vec3(1.),.43);

  // Turn the vertical current down the tower and send it out along both
  // cornices. A lateral gesture pulls the two sides out of symmetry.
  float wing=1.-smoothstep(13.,22.,p.y);
  float run=x+min(0.,12.-p.y);
  float drift=run-sweep*(7.+.15*p.x);
  float across=mix(p.x-4.*sweep,p.y-8.-9.*lift,wing);
  float tide=sin(.143*drift-.86*t+seed)+.48*cos(.31*drift+.49*t);
  float surge=.5+.5*cos(.19*drift-1.46*t+seed);
  vec3 light=ink*(.095+.09*surge);
  float layers=0.;
  for(int i=0;i<3;i++){
   vec3 layer=artLayers[i];
   if(layer.x<.5)continue;
   float n=layer.y,phase=layer.z+seed;
   float freq=.16+.051*n;
   vec2 shape;
   if(layer.x<1.5){
    // Ripples originate on the clock glass and bend towards the hand.
    float r=radius+smoothstep(5.,29.,radius)*(.85*tide-.19*p.x*sweep+lift*7.);
    shape=artBand(r*freq-1.42*t+phase,px*freq);
   }else if(layer.x<2.5){
    // Interfering wavefronts make the stone look like refracting water.
    vec2 q=vec2(drift,across)*freq;
    float a=sin(.64*q.x+1.34*sin(.48*q.y+.48*t)+phase-.66*t);
    float b=cos(.93*q.y+1.28*cos(.56*q.x-.57*t+phase)+.54*t);
    float field=a+b+.52*cos(.39*q.x+.72*q.y+.53*t);
    shape=artBand(2.32*field+phase,px*freq*2.5);
   }else if(layer.x<3.5){
    // A pleated ribbon folds back on itself along the length of the pier.
    float bend=sin(.18*drift-.91*t+phase)+.42*cos(.29*drift+.61*t-phase);
    float fold=across-3.2*bend;
    float pleat=fold*(.48+.074*n)+1.36*sin(.22*drift+.36*fold-.72*t+phase);
    shape=artBand(pleat+phase,px*(.93+.074*n));
    shape*=.27+.92*exp2(-fold*fold*.055);
   }else if(layer.x<4.5){
    shape=artStars(p-vec2(sweep*9.,lift*8.),t,n,phase,px);
   }else{
    // The tower and both original side sprouts are three vortex centres.
    float side=smoothstep(9.,33.,x);
    vec2 q=mix(dial,vec2(x-54.-sweep*13.,p.y-10.7-lift*8.),side);
    float r=length(q);
    float theta=atan(q.y,q.x+.0001);
    float winding=.55*r+n*theta+phase-1.21*t;
    float footprint=px*(.55+n/max(.1,r));
    shape=artBand(winding,footprint)+vec2(.63,1.05)*artLine(r,.83,px);
   }
   float hue=.5+.5*sin(.087*drift+.22*across+.75*tide+phase+float(i)*2.094+.32*t);
   vec3 ribbon=mix(ink,silk,smoothstep(.03,.69,hue));
   ribbon=mix(ribbon,fire,smoothstep(.68,.99,hue));
   vec3 thread=mix(ribbon,glint,.35+.22*surge);
   light+=ribbon*shape.x*.77+thread*shape.y*1.44;
   layers+=1.;
  }
  light*=inversesqrt(max(layers,1.));

  // A moving glissando picks out each arch and the underlying stone cuts.
  float crest=surge*surge*surge;
  float carving=smoothstep(.014,.21,edge);
  light+=mix(silk,fire,surge)*(.11+.58*crest)*carving;
  light+=mix(silk,glint,crest)*(.24+.96*crest)*artArcade(p,px);

  // Leave the hands readable inside the 3.3 m rim. Two orbiting glints
  // sweep the hour marks while a breathing rosette lights the belfry.
  float orbit=.5+.5*cos(2.*angle-.91*t+seed+sweep*3.);
  float petal=.5+.5*cos(12.*angle);
  float iris=3.84+petal*(.48+.29*sin(.73*t+seed));
  float rim=artLine(radius-3.37,.145,px);
  float corona=artLine(radius-iris,.12,px);
  float rays=artLine(radius-4.28,.84,px)*petal*petal;
  light*=.07+.93*smoothstep(3.15,3.66,radius);
  light+=mix(silk,glint,orbit)*(1.62*rim+(.67+orbit)*corona+.59*rays);
  // The light thrown by a meeting of two strokes hits the stone.
  if(artPulse.z<3.){
   float age=artPulse.z;
   float d=distance(p,artPulse.xy)-age*43.;
   float ring=artLine(d,1.7+age,px)+.62*artLine(d+7.,.75,px);
   light+=(silk+glint)*ring*(1.-smoothstep(.0,3.,age));
  }
  return light;
 }
`
