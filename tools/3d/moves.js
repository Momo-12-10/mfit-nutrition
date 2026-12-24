// Two key poses per exercise. Units: metres, degrees. y is up, the figure faces +z, x is mirrored for the right side.
// Muscle ids: 1 chest 2 deltoid 3 biceps 4 triceps 5 forearm 6 abs 7 obliques 8 lats 9 upper back 10 lower back 11 glutes 12 quads 13 hamstrings 14 calves 15 rear deltoid
const m=(a,b)=>{if(b===undefined)return a;if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)){const o={...a};for(const k in b)o[k]=m(a[k],b[k]);return o;}return b;};
const FEET={ball:[.14,.029,.11],yaw:9,heel:0};
const STAND={hip:[0,.95,0],yaw:0,pitch:0,roll:0,spine:[0,0,0],head:0,arm:{at:[.27,.80,.05],pole:[.35,0,-1],palm:[-1,0,.15],curl:.35},leg:FEET};
const st=o=>m(STAND,o);
const DB={at:[.28,.80,.05],pole:[.35,0,-1],palm:[-1,0,.1],curl:1};
const SUP={hip:[0,.115,0],yaw:0,pitch:-90,roll:0,spine:[0,0,0],head:8,arm:{at:[.34,.035,-.02],pole:[.6,.4,-.2],palm:[0,-1,0],grip:0,curl:.1},leg:{ball:[.13,.029,.44],yaw:4,heel:0,knee:[.05,1,.25]}};
const UPARM={at:[.17,.70,-.48],pole:[.5,-.4,.4],palm:[-1,0,0],grip:0,curl:.12};
const PRONE={hip:[0,.43,0],yaw:0,pitch:79,roll:0,spine:[0,0,0],head:-14,arm:{at:[.24,.07,.50],pole:[.6,.2,-1],palm:[0,-1,0],fing:[-.05,0,1],grip:0,curl:.05},leg:{ball:[.09,.029,-.84],yaw:0,heel:78,knee:[0,-1,.2]}};
const HANG={hip:[0,1.115,-.02],yaw:0,pitch:0,roll:0,spine:[0,0,0],head:-8,arm:{at:[.29,2.25,0],pole:[1,-.4,.15],palm:[0,0,1],curl:1,shrug:6},leg:{fk:[6,24,2],foot:25}};
const SIT={hip:[0,.53,0],yaw:0,pitch:-6,roll:0,spine:[0,0,0],head:0,arm:DB,leg:{ball:[.17,.029,.50],yaw:8,heel:0}};
const seat=(p=-6,y=.41)=>{const r=p*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return [{t:'box',s:[.36,.08,.42],at:[0,y-.035,.05],c:'pad'},{t:'box',s:[.34,.78,.08],at:[0,y+.12+c*.40+s*.16,s*.40-c*.17],r:[p,0,0],c:'pad'},{t:'post',at:[0,0,.02],h:y-.07,r:.05}];};
const bar=o=>({t:'barbell',...o}),DBS={t:'dumbbell'},PB={t:'pullbar',y:2.25};
const SQ={hip:[0,.93,.0],spine:[2,0,0],leg:{ball:[.19,.029,.10],yaw:18}},SQB={hip:[0,.50,-.19],pitch:30,spine:[5,0,0],head:-22},SQF={...SQB,arm:{at:[.20,.50,.42]}};
const squat=(arm,props,x={})=>({a:st({...SQ,arm}),b:SQB,props,pri:[12,11],sec:[13,10,6],cam:[52,8],...x});
const FRONT={space:1,at:[.20,.20,.56],pole:[.5,-1,0],palm:[0,-1,0],grip:0,curl:.05};
const HINGE={hip:[0,.93,0],leg:{ball:[.15,.029,.10],yaw:6}};
const WALK=(arm,props)=>({a:st({hip:[0,.925,0],arm,leg:{ball:[.10,.029,.36],yaw:4,heel:-12,toe:0},legR:{ball:[.10,.029,-.20],yaw:4,heel:38,toe:38}}),b:{leg:{ball:[.10,.029,-.20],heel:38,toe:38},legR:{ball:[.10,.029,.36],heel:-12,toe:0}},props,cam:[58,7]});
export const MOVES={
 stand:{a:st({}),b:{spine:[1.5,0,0],arm:{at:[.275,.805,.05]}},cam:[24,6]},
 squat:squat(FRONT,[],{b:SQF}),
 gobletSquat:squat({space:1,at:[.045,.16,.27],pole:[.5,-1,.1],palm:[-1,0,-.2],curl:.7},[{t:'dumbbell',one:'mid'}],{b:{...SQB,pitch:24,arm:{at:[.045,.30,.25]}}}),
 backSquat:squat({space:1,at:[.40,.285,-.10],pole:[.2,-1,-.55],palm:[0,0,1],curl:1},[bar({})]),
 frontSquat:squat({space:1,at:[.25,.27,.165],pole:[.15,-.5,1],palm:[0,.5,-1],curl:.75},[bar({})],{b:{...SQB,pitch:22}}),
 boxSquat:squat(FRONT,[{t:'box',s:[.5,.40,.36],at:[0,.20,-.34]}],{b:{...SQF,hip:[0,.515,-.26],pitch:34}}),
 lunge:{a:st({hip:[0,.86,0],arm:{...DB,at:[.28,.71,.03]},leg:{ball:[.10,.029,.42],yaw:2},legR:{ball:[.10,.029,-.40],yaw:2,heel:44}}),b:{hip:[0,.525,-.01],arm:{at:[.29,.375,.02]},legR:{heel:62}},props:[DBS],pri:[12,11],sec:[13,6],cam:[68,7]},
 bulgarian:{a:st({hip:[0,.87,0],pitch:6,arm:{...DB,at:[.28,.72,.08]},leg:{ball:[.10,.029,.34],yaw:2},legR:{ball:[.10,.475,-.66],yaw:0,heel:158,toe:0,knee:[0,-.6,1]}}),b:{hip:[0,.555,-.06],pitch:14,arm:{at:[.29,.42,.08]}},props:[DBS,{t:'box',s:[.7,.42,.34],at:[0,.21,-.62],c:'pad'}],pri:[12,11],sec:[13,6],cam:[70,7]},
 stepUp:{a:st({hip:[0,.88,-.02],pitch:20,arm:{...DB,at:[.28,.76,.17]},leg:{ball:[.10,.429,.36],yaw:4},legR:{ball:[.10,.029,-.06],yaw:4,heel:18}}),b:{hip:[0,1.35,.24],pitch:2,arm:{at:[.28,1.20,.29]},legR:{ball:[.10,.429,.33],heel:0}},props:[DBS,{t:'box',s:[.6,.4,.44],at:[0,.2,.36]}],pri:[12,11],sec:[14],cam:[66,8]},
 pistol:{a:st({hip:[0,.93,0],arm:FRONT,leg:{ball:[.08,.029,.08],yaw:4},legR:{ball:[.10,.22,.55],yaw:2,heel:-28,toe:0}}),b:{hip:[0,.56,-.21],pitch:28,spine:[8,0,0],head:-20,arm:{at:[.20,.50,.42]},legR:{ball:[.10,.40,.72],heel:-52,toe:0}},props:[{t:'box',s:[.5,.44,.36],at:[0,.22,-.34]}],pri:[12,11],sec:[6,13],cam:[62,8]},
 legPress:{a:{hip:[0,.36,0],yaw:0,pitch:-42,roll:0,spine:[6,0,0],head:12,arm:{at:[.29,.30,-.02],pole:[1,.2,-.6],palm:[-1,0,0],curl:1},leg:{ank:[.15,.66,.36],yaw:8,heel:-128,toe:0,knee:[.35,1,.1]}},b:{leg:{ank:[.15,.90,.66]}},props:[{t:'plate'},{t:'box',s:[.42,.86,.09],at:[0,.53,-.44],r:[-42,0,0],c:'pad'},{t:'box',s:[.42,.09,.36],at:[0,.225,.03],r:[-8,0,0],c:'pad'},{t:'box',s:[.12,.18,.9],at:[0,.09,-.12],c:'iron'}],pri:[12,11],sec:[13],cam:[72,8]},
 legExtension:{a:m(SIT,{pitch:-10,arm:{at:[.235,.47,-.02],palm:[-1,0,0],pole:[.7,0,-1]},leg:undefined}),b:{leg:{fk:[88,8,3],foot:-8}},legs:[88,88,3],props:[...seat(-10),{t:'shinpad',front:1}],pri:[12],cam:[66,7]},
 legCurl:{a:m(SIT,{pitch:-10,arm:{at:[.235,.47,-.02],palm:[-1,0,0],pole:[.7,0,-1]}}),b:{leg:{fk:[86,102,3],foot:5}},legs:[86,14,3],props:[...seat(-10),{t:'shinpad'}],pri:[13],sec:[14],cam:[66,7]},
 rdl:{a:st({...HINGE,arm:{at:[.24,.795,.115],pole:[.7,0,-1],palm:[0,0,-1],curl:1}}),b:{hip:[0,.885,-.21],pitch:72,spine:[4,0,0],head:-18,arm:{at:[.24,.43,.10]}},props:[bar({})],pri:[13,11],sec:[10,9,5],cam:[62,7]},
 deadlift:{a:st({hip:[0,.60,-.27],pitch:55,spine:[4,0,0],head:-18,arm:{at:[.26,.235,.07],pole:[.7,0,-1],palm:[0,0,-1],curl:1},leg:{ball:[.14,.029,.11],yaw:8}}),b:{hip:[0,.945,0],pitch:0,spine:[0,0,0],head:0,arm:{at:[.24,.795,.115]}},props:[bar({})],pri:[11,13,10],sec:[12,9,5],cam:[62,7]},
 hipThrust:{a:m(SUP,{hip:[0,.25,.05],pitch:-60,head:14,arm:{at:[.27,.395,.14],pole:[1,.3,-.4],palm:[0,-1,.3],grip:1,curl:1},leg:{ball:[.17,.029,.53],yaw:8}}),b:{hip:[0,.485,.03],pitch:-94,head:26,arm:{at:[.27,.635,.03]}},props:[bar({}),{t:'box',s:[1.1,.38,.36],at:[0,.19,-.58],c:'pad'}],pri:[11],sec:[13,6,12],cam:[66,9]},
 gluteBridge:{a:SUP,b:{hip:[0,.36,.03],pitch:-117,head:34},pri:[11],sec:[13,6],cam:[66,10]},
 calfRaise:{a:st({hip:[0,1.012,0],arm:{...DB,at:[.28,.87,.05]},leg:{ball:[.10,.129,.11],yaw:4,heel:-14,toe:0}}),b:{hip:[0,1.118,.02],arm:{at:[.28,.975,.07]},leg:{heel:36,toe:36}},props:[DBS,{t:'box',s:[.6,.10,.26],at:[0,.05,.17]}],pri:[14],cam:[120,6]},
 calfRaiseFloor:{a:st({leg:{ball:[.10,.029,.11],yaw:4}}),b:{hip:[0,1.035,.02],leg:{heel:38}},pri:[14],cam:[120,6]},
 bench:{a:{hip:[0,.565,0],yaw:0,pitch:-90,roll:0,spine:[-6,0,0],head:0,arm:{at:[.37,1.195,-.46],pole:[1,-.55,.5],palm:[0,0,1],curl:1},leg:{ball:[.27,.029,.40],yaw:14,knee:[.25,1,.35],heel:0}},b:{arm:{at:[.37,.80,-.35]}},props:[bar({}),{t:'bench',y:.455,z:-.34,len:1.35}],pri:[1],sec:[4,2],cam:[58,16]},
 inclineBench:{a:{hip:[0,.50,.02],yaw:0,pitch:-52,roll:0,spine:[0,0,0],head:6,arm:{at:[.17,1.42,-.22],pole:[1,-.7,.1],palm:[0,.1,1],curl:1},leg:{ball:[.24,.029,.48],yaw:12}},b:{arm:{at:[.38,1.0,-.12]}},props:[DBS,{t:'box',s:[.32,.9,.08],at:[0,.70,-.45],r:[-52,0,0],c:'pad'},{t:'box',s:[.34,.08,.36],at:[0,.365,.08],c:'pad'},{t:'post',at:[0,0,0],h:.33,r:.05}],pri:[1],sec:[2,4],cam:[50,12]},
 chestPress:{a:m(SIT,{arm:{at:[.30,1.02,.20],pole:[1,-.35,-.3],palm:[0,-.5,.85],fing:[0,.85,.5],curl:1}}),b:{arm:{at:[.22,1.05,.52],palm:[0,-.7,.7],fing:[0,.7,.7]}},props:[...seat(),{t:'handles',to:[.46,1.55,-.18]}],pri:[1],sec:[4,2],cam:[52,9]},
 pushUp:{a:PRONE,b:{hip:[0,.225,.0],pitch:86,arm:{pole:[.9,.4,-1]}},pri:[1],sec:[4,2,6],cam:[62,12]},
 inclinePush:{a:m(PRONE,{hip:[0,.70,0],pitch:56,arm:{at:[.23,.49,.44]},leg:{ball:[.09,.029,-.60],heel:60}}),b:{hip:[0,.535,.03],pitch:63,arm:{pole:[.9,.4,-1]}},props:[{t:'box',s:[.8,.42,.42],at:[0,.21,.56]}],pri:[1],sec:[4,2,6],cam:[62,10]},
 scapPush:{a:m(PRONE,{hip:[0,.40,0],pitch:81,arm:{pro:-10}}),b:{hip:[0,.445,0],pitch:78,spine:[5,0,0],arm:{pro:16}},pri:[9,2],sec:[1,6],cam:[62,12]},
 plankHigh:{a:PRONE,b:{hip:[0,.44,0]},pri:[6],sec:[2,12,1],cam:[62,12]},
 pike:{a:m(PRONE,{hip:[0,.875,-.02],pitch:133,head:4,arm:{at:[.24,.07,.60],pole:[.7,.5,-1]},leg:{ball:[.10,.029,-.42],heel:28,knee:[0,-.3,1]}}),b:{hip:[0,.88,-.02],pitch:134},pri:[2],sec:[4,9,6],cam:[70,8]},
 pikePush:{a:m(PRONE,{hip:[0,.875,-.02],pitch:133,head:4,arm:{at:[.26,.07,.60],pole:[.7,.5,-1]},leg:{ball:[.10,.029,-.42],heel:28,knee:[0,-.3,1]}}),b:{hip:[0,.80,.10],pitch:146,head:-10,leg:{heel:40}},pri:[2],sec:[4,1,9],cam:[70,8]},
 handstand:{a:{hip:[0,1.095,.06],yaw:0,pitch:178,roll:0,spine:[0,0,0],head:-14,arm:{at:[.24,.07,.08],pole:[.6,.2,1],palm:[0,-1,0],fing:[0,0,-1],grip:0,curl:.05,shrug:8},leg:{ank:[.06,1.965,-.03],yaw:0,heel:-88,toe:0,knee:[0,0,-1]}},b:{arm:{shrug:12},hip:[0,1.107,.06]},props:[{t:'wall',z:-.21}],pri:[2],sec:[4,9,6],cam:[58,5]},
 fly:{a:st({hip:[0,.93,0],pitch:8,arm:{at:[.68,1.36,.16],pole:[.5,-.6,-1],palm:[-.5,0,1],curl:1},leg:{ball:[.12,.029,.30],yaw:4},legR:{ball:[.12,.029,-.16],yaw:4,heel:18}}),b:{arm:{at:[.075,1.14,.52],palm:[-1,0,.25],pole:[1,-.4,-.4]}},arc:[.12,0,.10],props:[{t:'cable',two:1,to:[1.15,1.75,-.25]},{t:'post',at:[1.15,0,-.25],h:1.8},{t:'post',at:[-1.15,0,-.25],h:1.8}],pri:[1],sec:[2],cam:[30,8],zoom:1.12},
 pulldown:{a:m(SIT,{hip:[0,.53,0],pitch:-6,head:-14,arm:{at:[.42,1.615,.10],pole:[1,-.6,-.1],palm:[0,0,1],curl:1,shrug:4}}),b:{pitch:-15,spine:[-5,0,0],arm:{at:[.38,1.165,.13],shrug:-6}},props:[{t:'cable',to:[0,2.25,.14],handle:1.1},{t:'box',s:[.36,.08,.42],at:[0,.375,.05],c:'pad'},{t:'post',at:[0,0,.02],h:.34,r:.05}],pri:[8],sec:[3,9],cam:[142,8]},
 pullUp:{a:HANG,b:{hip:[0,1.60,-.13],pitch:-8,head:-16,arm:{shrug:-8,pole:[1,-.7,.1]},leg:{fk:[14,42,2]}},props:[PB],pri:[8],sec:[3,9,5],cam:[150,4]},
 scapPull:{a:HANG,b:{hip:[0,1.165,-.05],pitch:-6,spine:[-4,0,0],arm:{shrug:-12}},props:[PB],pri:[8,9],sec:[5],cam:[150,4]},
 activeHang:{a:m(HANG,{hip:[0,1.10,-.02],leg:{ball:[.12,.429,.20],yaw:4,heel:14,fk:undefined}}),b:{hip:[0,1.145,-.04],arm:{shrug:-10}},props:[PB,{t:'box',s:[.6,.4,.4],at:[0,.2,.18]}],pri:[8,5],sec:[9,2],cam:[42,4]},
 kneeRaise:{a:HANG,b:{pitch:-12,spine:[16,0,0],leg:{fk:[100,98,2],foot:15}},props:[PB],pri:[6],sec:[7,5,12],cam:[56,4]},
 ausRow:{a:{hip:[0,.40,.02],yaw:0,pitch:-74,roll:0,spine:[0,0,0],head:12,arm:{at:[.30,1.12,-.42],pole:[1,-.7,.2],palm:[0,.1,1],curl:1},leg:{ank:[.10,.09,.84],yaw:4,heel:-52,toe:0,knee:[0,1,0]}},b:{hip:[0,.625,.03],pitch:-58,arm:{shrug:-6}},props:[{t:'pullbar',y:1.12,z:-.42}],pri:[8,9],sec:[3,15],cam:[60,7]},
 ringRow:{a:{hip:[0,.44,.02],yaw:0,pitch:-68,roll:0,spine:[0,0,0],head:12,arm:{at:[.24,1.16,-.36],pole:[1,-.8,.1],palm:[-1,0,.2],curl:1},leg:{ank:[.10,.09,.82],yaw:4,heel:-52,toe:0,knee:[0,1,0]}},b:{hip:[0,.665,.04],pitch:-52,arm:{shrug:-6}},props:[{t:'rings',y:2.2,z:-.36}],pri:[8,9],sec:[3,15],cam:[60,7]},
 chestRow:{a:{hip:[0,.70,-.16],yaw:0,pitch:52,roll:0,spine:[0,0,0],head:-10,arm:{at:[.24,.37,.27],pole:[.5,.6,-1],palm:[-1,0,.2],curl:1,shrug:2},leg:{ball:[.24,.029,-.42],yaw:8,heel:30}},b:{arm:{at:[.29,.70,.02],shrug:-4}},props:[DBS,{t:'box',s:[.30,.86,.08],at:[0,.74,.155],r:[52,0,0],c:'pad'},{t:'post',at:[0,0,.17],h:.66,r:.04}],pri:[9,8],sec:[3,15],cam:[74,9]},
 cableRow:{a:{hip:[0,.45,0],yaw:0,pitch:16,roll:0,spine:[6,0,0],head:-8,arm:{at:[.06,.87,.70],pole:[.35,-.6,-1],palm:[-1,0,0],curl:1},leg:{ank:[.12,.40,.74],yaw:4,heel:-74,toe:0,knee:[.1,1,0]}},b:{pitch:-6,spine:[-3,0,0],arm:{at:[.08,.80,.24],shrug:-6}},props:[{t:'cable',to:[0,.80,1.25],handle:.12},{t:'box',s:[.34,.08,.6],at:[0,.30,-.02],c:'pad'},{t:'post',at:[0,0,0],h:.27,r:.05},{t:'box',s:[.55,.34,.05],at:[0,.37,.87],r:[-12,0,0],c:'iron'},{t:'post',at:[0,0,1.25],h:1.0,r:.05}],pri:[8,9],sec:[3,15],cam:[68,9]},
 oneArmRow:{a:st({hip:[0,.82,-.24],pitch:66,head:-12,arm:{at:[.22,.42,.28],pole:[.4,.6,-1],palm:[-1,0,0],curl:1,shrug:4},armR:{at:[.24,.525,.40],pole:[.6,.3,-1],palm:[0,-1,0],fing:[0,0,1],grip:0,curl:.05,shrug:0},leg:{ball:[.17,.029,.0],yaw:6},legR:{ball:[.15,.029,-.32],yaw:6,heel:12}}),b:{spine:[0,8,0],arm:{at:[.26,.80,-.02],shrug:-4}},props:[{t:'dumbbell',one:1},{t:'box',s:[.32,.08,1.0],at:[-.26,.44,.42],c:'pad'},{t:'post',at:[-.26,0,.1],h:.4,r:.025},{t:'post',at:[-.26,0,.8],h:.4,r:.025}],pri:[8,9],sec:[3,15],cam:[72,10]},
 press:{a:st({arm:{at:[.33,1.50,.06],pole:[1,-.75,.25],palm:[0,0,1],curl:1}}),b:{arm:{at:[.21,2.09,.03]}},props:[DBS],pri:[2],sec:[4,9],cam:[28,5]},
 lateral:{a:st({arm:{...DB,at:[.25,.80,.07]}}),b:{arm:{at:[.77,1.44,.13],palm:[-.1,-1,0],pole:[.1,.3,-1]}},arc:[.12,-.05,0],props:[DBS],pri:[2],sec:[9],cam:[14,5]},
 reverseFly:{a:st({hip:[0,.89,-.20],pitch:70,head:-12,arm:{at:[.09,.52,.30],pole:[.7,.5,-.7],palm:[-1,0,0],curl:1},leg:{ball:[.15,.029,.08],yaw:6}}),b:{arm:{at:[.68,1.02,.24],palm:[-.1,-1,0],pole:[.2,.6,-1],shrug:-4}},arc:[.10,-.08,0],props:[DBS],pri:[15,9],sec:[8],cam:[150,16]},
 curl:{a:st({arm:{at:[.26,.80,.07],pole:[.1,-.1,-1],palm:[0,0,1],curl:1}}),b:{arm:{at:[.24,1.33,.22],palm:[0,.6,-1]}},arc:[0,0,.17],props:[DBS],pri:[3],sec:[5],cam:[42,5]},
 hammer:{a:st({arm:{at:[.26,.80,.07],pole:[.1,-.1,-1],palm:[-1,0,0],curl:1}}),b:{arm:{at:[.24,1.33,.22]}},arc:[0,0,.17],props:[DBS],pri:[3,5],cam:[46,5]},
 pushdown:{a:st({pitch:7,arm:{at:[.12,1.17,.32],pole:[.15,-.2,-1],palm:[0,-1,.2],curl:1}}),b:{arm:{at:[.14,.83,.24],palm:[0,-.7,-.7]}},arc:[0,0,.06],props:[{t:'cable',to:[0,2.1,.52],handle:.42},{t:'post',at:[0,0,.60],h:2.15,r:.04}],pri:[4],sec:[5],cam:[72,6]},
 overheadExt:{a:st({arm:{at:[.045,1.56,-.20],pole:[.35,.6,1],palm:[-1,.2,0],curl:.8}}),b:{arm:{at:[.045,2.02,.0]}},arc:[0,0,-.10],props:[{t:'dumbbell',one:'mid'}],pri:[4],sec:[2],cam:[70,5]},
 plank:{a:m(PRONE,{hip:[0,.265,0],pitch:85,head:-8,arm:{at:[.15,.05,.76],pole:[.1,-1,-.6],palm:[-1,0,0],curl:.9,fing:[0,0,1]},leg:{heel:80}}),b:{hip:[0,.275,0]},pri:[6],sec:[2,11,12],cam:[64,12]},
 sidePlank:{a:{hip:[0,.17,0],yaw:0,pitch:0,roll:70,spine:[0,0,0],head:0,arm:{abs:1,at:[.0,.33,.12],pole:[0,1,-.6],palm:[0,-1,0],grip:0,curl:.1},armR:{abs:1,at:[-.50,.045,.27],pole:[-.3,-.4,-1],palm:[0,-1,0],grip:0,curl:.2},leg:{fk:[4,88,-2],foot:20},legR:{fk:[4,88,2],foot:20}},b:{hip:[0,.345,0],roll:76,arm:{at:[.0,.52,.13]},leg:{fk:[4,88,-16]},legR:{fk:[4,88,17]}},pri:[7],sec:[6,11,2],cam:[14,12]},
 crunch:{a:m(SUP,{head:14,arm:{space:1,at:[.13,.44,.02],pole:[1,.25,.1],palm:[-1,0,0],grip:0,curl:.3}}),b:{spine:[42,0,0],head:26},pri:[6],sec:[7],cam:[66,10]},
 russianTwist:{a:{hip:[0,.125,0],yaw:0,pitch:-36,roll:0,spine:[20,-42,0],head:8,arm:{space:1,at:[.10,.05,.36],pole:[.8,-.6,-.2],palm:[-1,0,0],curl:.35},leg:{ank:[.10,.10,.58],yaw:4,heel:-18,toe:0,knee:[.1,1,0]}},b:{spine:[20,42,0]},props:[{t:'ball',r:.105}],pri:[7,6],cam:[30,12]},
 deadBug:{a:m(SUP,{arm:UPARM,leg:{fk:[90,90,0],foot:5}}),b:{leg:{fk:[14,10,0]},legR:{fk:[90,90,0]},armR:{...UPARM,at:[.17,.24,-1.0]}},pri:[6],sec:[7,12],cam:[60,12],split:1},
 heelTap:{a:m(SUP,{arm:UPARM,leg:{fk:[90,90,0],foot:5}}),b:{leg:{fk:[46,90,0]}},pri:[6],sec:[7,12],cam:[62,12],split:1},
 march:{a:SUP,b:{leg:{ball:[.13,.19,.38]}},pri:[6],sec:[7],cam:[62,12],split:1},
 pelvicTilt:{a:m(SUP,{hip:[0,.12,0],pitch:-83,spine:[-9,0,0]}),b:{hip:[0,.125,.01],pitch:-101,spine:[9,0,0]},pri:[6],sec:[11],cam:[68,10]},
 hollow:{a:m(SUP,{leg:{fk:[95,110,2],foot:20}}),b:{spine:[30,0,0],head:16,arm:{at:[.33,.20,.08]},leg:{fk:[88,98,2],foot:25}},pri:[6],sec:[7,12],cam:[66,11]},
 birdDog:{a:{hip:[0,.50,0],yaw:0,pitch:87,roll:0,spine:[0,0,0],head:-6,arm:{at:[.19,.07,.50],pole:[.5,.2,-1],palm:[0,-1,0],fing:[0,0,1],grip:0,curl:.05},leg:{ank:[.11,.075,-.42],yaw:0,heel:168,toe:0,knee:[0,-1,.35]}},b:{arm:{at:[.20,.60,1.02],palm:[-1,-.2,0]},legR:{ank:[.11,.53,-.86],heel:120}},pri:[10,6],sec:[11,2],cam:[66,10],split:1},
 lsit:{a:{hip:[0,.335,-.02],yaw:0,pitch:4,roll:0,spine:[6,0,0],head:-4,arm:{at:[.27,.27,.06],pole:[.3,0,-1],palm:[0,-1,0],curl:1,shrug:4},leg:{ank:[.08,.075,.80],yaw:0,heel:-20,toe:0,knee:[0,1,0]}},b:{hip:[0,.38,-.02],arm:{shrug:-8}},props:[{t:'pbars',x:.27,y:.27}],pri:[6,4],sec:[12,2],cam:[58,9]},
 dipHold:{a:{hip:[0,1.0,0],yaw:0,pitch:2,roll:0,spine:[0,0,0],head:0,arm:{at:[.29,.98,.06],pole:[.3,0,-1],palm:[0,-1,0],curl:1,shrug:6},leg:{fk:[12,52,2],foot:20}},b:{hip:[0,1.05,0],arm:{shrug:-8}},props:[{t:'pbars',x:.29,y:.98}],pri:[4,2],sec:[1,9],cam:[46,6]},
 backExtension:{a:{hip:[0,.93,.02],yaw:0,pitch:112,roll:0,spine:[8,0,0],head:0,arm:{space:1,at:[-.07,.13,.15],pole:[1,-.6,.1],palm:[-.2,0,-1],grip:0,curl:.2},leg:{ank:[.11,.33,-.60],yaw:4,heel:28,toe:0,knee:[0,-.4,1]}},b:{pitch:44,spine:[-3,0,0]},props:[{t:'box',s:[.46,.26,.10],at:[0,.76,.05],r:[46,0,0],c:'pad'},{t:'box',s:[.5,.05,.30],at:[0,.25,-.52],r:[28,0,0],c:'iron'},{t:'post',at:[0,0,.02],h:.7,r:.04},{t:'post',at:[0,0,-.5],h:.24,r:.04}],pri:[10],sec:[11,13],cam:[74,8]},
 farmer:{...WALK(DB,[DBS]),pri:[5,9],sec:[6,2]},
 farmerHold:{a:st({arm:DB}),b:{spine:[-2,0,0],arm:{shrug:-4}},props:[DBS],pri:[5],sec:[9,6],cam:[28,6]},
 walk:{...WALK({at:[.27,.84,.10],pole:[.3,0,-1],palm:[-1,0,0],curl:.4},[]),pri:[],sec:[12,14]},
 cmj:{a:st({hip:[0,.62,-.16],pitch:38,spine:[4,0,0],head:-24,arm:{at:[.30,.62,-.42],pole:[.5,.4,-1],palm:[-1,0,0],curl:.3},leg:{ball:[.15,.029,.10],yaw:8}}),b:{hip:[0,1.28,0],pitch:0,spine:[-3,0,0],head:-6,arm:{at:[.22,2.36,.12],pole:[1,.0,.3]},leg:{ball:[.13,.30,.03],heel:52,toe:0}},pri:[12,11],sec:[14,13],cam:[60,6]},
 broad:{a:st({hip:[0,.62,-.30],pitch:44,spine:[4,0,0],head:-26,arm:{at:[.30,.64,-.60],pole:[.5,.4,-1],palm:[-1,0,0],curl:.3},leg:{ball:[.15,.029,-.02],yaw:6,knee:[.1,0,1]}}),b:{hip:[0,1.02,.46],pitch:18,arm:{at:[.24,1.52,.98],pole:[1,-.3,.2]},leg:{ball:[.14,.42,.92],heel:-18,toe:0}},pri:[12,11],sec:[14,13,6],cam:[74,6]},
 pogo:{a:st({hip:[0,.945,0],arm:{at:[.30,.95,.20],pole:[.3,-.4,-1],palm:[-1,0,0],curl:.6},leg:{ball:[.10,.029,.10],yaw:4,heel:14}}),b:{hip:[0,1.11,0],arm:{at:[.30,1.11,.20]},leg:{ball:[.10,.115,.06],heel:42,toe:0}},pri:[14],sec:[12],cam:[62,6]},
 chestPass:{a:st({arm:{at:[.115,1.25,.24],pole:[1,-.6,-.2],palm:[-1,0,.1],fing:[0,.5,1],curl:.12}}),b:{pitch:6,arm:{at:[.115,1.32,.60],fing:[0,.15,1]}},props:[{t:'ball',r:.13}],pri:[1],sec:[4,6],cam:[56,6]},
 rotThrow:{a:st({hip:[0,.86,0],pitch:10,yaw:-14,spine:[4,-46,0],arm:{space:1,at:[.115,-.02,.42],pole:[.8,-.7,-.2],palm:[-1,0,0],curl:.12},leg:{ball:[.22,.029,.10],yaw:14}}),b:{yaw:14,spine:[4,46,0],arm:{at:[.115,.10,.50]}},props:[{t:'ball',r:.13}],pri:[7],sec:[6,2],cam:[22,8]},
 nordic:{a:{hip:[0,.505,0],yaw:0,pitch:0,roll:0,spine:[0,0,0],head:0,arm:{at:[.20,1.02,.34],pole:[.5,-1,0],palm:[0,-.5,1],fing:[0,1,.3],grip:0,curl:.05},leg:{ank:[.10,.08,-.44],yaw:0,heel:70,toe:60,knee:[0,-.7,1]}},b:{hip:[0,.42,.245],pitch:34,arm:{at:[.22,.62,.80],fing:[0,.5,1]}},props:[{t:'box',s:[.6,.05,.5],at:[0,.022,-.06],c:'pad'},{t:'box',s:[.6,.07,.07],at:[0,.165,-.42],c:'pad'}],pri:[13],sec:[11,6],cam:[70,8]},
 fingers:{a:st({arm:{at:[.18,1.12,.30],pole:[.6,-1,-.2],palm:[-.3,-1,0],grip:0,curl:.75}}),b:{arm:{curl:-.05}},props:[{t:'band'}],pri:[5],cam:[30,6]},
 mobility:{a:st({arm:{at:[.30,.90,.22],pole:[.5,-.2,-1],palm:[-1,0,0],grip:0,curl:.1}}),b:{spine:[-6,0,0],head:-8,arm:{at:[.24,2.08,.0],pole:[1,.1,.2]}},arc:[.05,0,.35],pri:[2],sec:[9,5],cam:[40,6]}
};
// seated machine moves use joint angles for the legs
for(const k of ['legExtension','legCurl']){const v=MOVES[k];v.a={...v.a,leg:{fk:v.legs,foot:-8}};}
// one-sided moves: both sides need their own block
for(const k in MOVES){const v=MOVES[k];if(!v.split)continue;v.a={...v.a,legR:v.a.legR||v.a.leg,armR:v.a.armR||v.a.arm};}
const RX=[
 [/finger ext/,'fingers'],[/farmer hold/,'farmer'],[/farmer/,'farmer'],[/rotationswurf|rotation|woodchop/,'rotThrow'],[/brustpass|medizinball/,'chestPass'],
 [/explosiver? liege|erhöht/,'inclinePush'],[/scapular push/,'scapPush'],[/pike push/,'pikePush'],[/pike/,'pike'],[/handstand/,'handstand'],[/handgelenk|beweglich|mobil/,'mobility'],[/lockere bewegung|spazier|gehen/,'walk'],[/regeneration/,'stand'],
 [/liegest|push-?up/,'pushUp'],[/hoher stütz|high plank/,'plankHigh'],[/side plank|seitst/,'sidePlank'],[/plank|unterarmst/,'plank'],[/dip/,'dipHold'],[/l-?sit/,'lsit'],
 [/active hang|aktiv.*häng/,'activeHang'],[/scapular pull/,'scapPull'],[/latzug|lat.?pull/,'pulldown'],[/klimmz|pull-?up|chin-?up/,'pullUp'],[/knee raise|beinheben|leg raise/,'kneeRaise'],
 [/australian|inverted/,'ausRow'],[/ring row/,'ringRow'],[/brustgest/,'chestRow'],[/kabelrudern|cable row/,'cableRow'],[/einarm|kurzhantelrud/,'oneArmRow'],[/rudern|row/,'cableRow'],
 [/becken/,'pelvicTilt'],[/march/,'march'],[/heel tap/,'heelTap'],[/dead bug/,'deadBug'],[/hollow/,'hollow'],[/bird/,'birdDog'],[/crunch|sit-?up/,'crunch'],[/russian/,'russianTwist'],[/back ext|rückenstr/,'backExtension'],
 [/bulgar/,'bulgarian'],[/pistol/,'pistol'],[/goblet/,'gobletSquat'],[/front ?squat|frontkniebeuge/,'frontSquat'],[/box ?squat/,'boxSquat'],[/kniebeuge.*langh|back ?squat|^kniebeuge$/,'backSquat'],[/kniebeuge|squat/,'squat'],
 [/ausfall|lunge/,'lunge'],[/step/,'stepUp'],[/beinpresse|leg press/,'legPress'],[/beinstreck|leg ext/,'legExtension'],[/nordic/,'nordic'],[/beinbeug|leg curl/,'legCurl'],[/rumän|hinge|rdl|good morning/,'rdl'],[/kreuzheb|deadlift/,'deadlift'],[/hip thrust/,'hipThrust'],[/glute|brücke/,'gluteBridge'],[/wadenheben stehend/,'calfRaise'],[/waden|calf/,'calfRaiseFloor'],
 [/schräg|incline/,'inclineBench'],[/bankdr|bench/,'bench'],[/brustpresse|chest press/,'chestPress'],[/reverse|face ?pull|butterfly rev/,'reverseFly'],[/fly|butterfly/,'fly'],[/schulterdr|shoulder press|military|overhead press/,'press'],[/seithe|lateral/,'lateral'],
 [/hammer/,'hammer'],[/überkopf|overhead/,'overheadExt'],[/trizeps|pushdown/,'pushdown'],[/curl|bizeps/,'curl'],[/counterm|sprungkniebeuge|jump squat/,'cmj'],[/weitspr|broad/,'broad'],[/pogo|fußgelenk|seilspr/,'pogo']
];
const BYM={'Brust':[1],'Rücken':[8,9],'oberer Rücken':[9],'unterer Rücken':[10],'Schultern':[2],'hintere Schulter':[15],'Bizeps':[3],'Trizeps':[4],'Unterarme':[5],'Bauch':[6],'Rumpf':[6,7],'Beine':[12,13],'Quadrizeps':[12],'Beinrückseite':[13],'Gesäß':[11],'Waden':[14],'Ganzkörper':[1,8,12]};
export const findMove=n=>{const s=String(n||'').toLowerCase();for(const [r,id] of RX)if(r.test(s))return id;return null;};
export const musclesFor=x=>BYM[x]||[];
