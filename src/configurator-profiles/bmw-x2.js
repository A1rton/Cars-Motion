import { technicalProfile } from '../configurator-drawing.js'

export default technicalProfile({
  identity: ['bmw','X2','sDrive20i M Sport',2020,'Reino Unido'],
  label: 'X2 F39',
  dimensions: [4360,1824,1526,2670],
  front: 854,
  diameters: [685.1,685.1],
  plan: [395,570,989,1150,96,72],
  light: {'x':129,'y':275,'span':124},
  body: 'M40 280Q65 247 171 230L363 216Q520 100 651 99Q825 87 1106 131L1089 144L1174 230L1210 245L1218 321L1241 349L1230 406L1184 439L1095 450L206 469L57 452L44 437L51 376Z',
  glass: 'M425 233 Q535 134 643 124Q803 110 976 151L1066 208L997 213L1023 225L523 237Z',
  pillars: 'M728 124L762 125L755 234L721 234Z M953 145L967 148L991 220L975 222Z',
  lamp: 'M71 268L192 249L150 286L89 292Z',
  tail: 'M1094 249L1207 241L1215 283L1121 275Z',
  trim: 'M45 330L137 342L90 415L124 446L28 432Z M371 447L932 414L950 461L360 477Z M1100 407L1251 359L1241 448L1107 459Z',
  doors: 'M418 236Q393 362 424 446L878 432Q935 325 977 297L977 225M744 232L737 437',
  flank: 'M122 314L1104 227Q984 273 610 284Z M378 407L838 321L657 392Z',
  mirror: [465,245],
  handles: [[655,271],[887,262]],
  glassRoofId:'techo', shadeId:'solar',
  rims: {'715m':[19,5,'twin','#83888a'],'715m-performance':[19,5,'twin','#83888a'],'716m':[20,5,'twin','#5a6266']},
  stitches: {'negro-gris':'#acafb3','negro-azul':'#28599b'},
})
