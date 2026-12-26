// Props written as short drawings. One line for each: id | what it is | tags | shapes. The base stands on y 0.
//   r x y w h round colour   a box          o x y rx ry colour   an oval        p x,y x,y ... colour   a polygon    c x,y ... colour   a smooth shape
//   l width x,y ... colour   a line         f x y w h round colour   a flat box   d x y r colour   a flat dot   t x y size colour words   letters   g x y r colour   light
//   An m before a shape draws it on both sides. Colours: the letters below, or #rrggbb.
import { at, box, curve, glow, oval } from "./stage.js";
const COLOUR = { w: "#fbfbff", k: "#33405f", b: "#8a5a3c", B: "#c98a52", r: "#e0564a", y: "#ffc540", g: "#5fb05a", s: "#5fa3e0", m: "#9aa3b6", p: "#ff8fae", o: "#f28c3c", v: "#7a5aa6", c: "#fff3dc", n: "#2a1a35", G: "#2f7a4c", t: "#3fa7a0", S: "#bfe3ff", M: "#5a6478" };
export const MORE = `
mug|Mug|food|l 13 40,-62 66,-54 62,-26 38,-20 w;r -42 -84 84 84 14 w;f -42 -58 84 16 0 r
plate|Plate of food|food|o 0 -10 92 18 w;o -26 -28 34 22 o;o 28 -26 36 18 g;o 4 -40 24 16 y
rice|Bowl of rice|food india|o 0 -62 62 30 w;c -72,-58 72,-58 44,0 -44,0 r
thali|Thali|food india|o 0 -12 112 22 m;o -56 -22 26 14 o;o 0 -28 30 16 w;o 56 -22 26 14 g;o 20 -12 22 9 y
samosa|Samosas|food india|p -84,0 -8,0 -46,-66 B;p 8,0 84,0 46,-66 B;p -40,-20 40,-20 0,-88 #e0a45c
pizza|Pizza slice|food|p -70,-96 70,-96 0,0 y;c -76,-92 -40,-112 40,-112 76,-92 40,-86 -40,-86 B;d -22 -74 12 r;d 22 -72 12 r;d 0 -40 11 r
burger|Burger|food|r -72 -26 144 26 12 B;r -78 -42 156 18 8 b;p -80,-42 80,-42 50,-58 -50,-58 g;c -74,-56 -58,-104 0,-120 58,-104 74,-56 B;d -20 -96 4 c;d 18 -100 4 c;d 0 -84 4 c
bread|Bread|food|c -88,0 -96,-52 -50,-80 50,-80 96,-52 88,0 B;l 6 -40,-66 -28,-34 b;l 6 0,-70 12,-36 b;l 6 40,-66 52,-34 b
apple|Apple|food nature|c 0,-6 -46,-8 -54,-56 -22,-78 0,-70 22,-78 54,-56 46,-8 r;l 7 0,-70 6,-98 b;c 6,-88 34,-104 44,-84 20,-76 g
banana|Bananas|food nature|c -70,-70 -40,-22 30,-10 80,-46 60,2 -10,18 -72,-16 y;d -70 -70 9 b
mango|Mango|food india nature|c -58,-40 -30,-92 40,-96 62,-46 28,-4 -34,-4 o;l 7 8,-92 14,-112 b;c 14,-110 44,-124 60,-104 34,-98 g
icecream|Ice cream|food|p -34,-74 34,-74 0,0 B;o 0 -96 42 38 p;o 0 -136 30 28 c;d 0 -168 9 r
milk|Glass of milk|food|p -36,-104 36,-104 28,0 -28,0 S;p -32,-80 32,-80 26,-6 -26,-6 w
juice|Juice|food|l 8 14,-90 34,-140 r;p -36,-108 36,-108 28,0 -28,0 o;o 0 -108 36 9 y
bottle|Water bottle|food daily|r -14 -152 28 24 6 s;c -32,0 -34,-90 -14,-128 14,-128 34,-90 32,0 S;f -33 -76 66 32 0 s
teapot|Teapot|food|l 14 -56,-70 -96,-88 -106,-110 r;l 12 54,-84 92,-80 88,-34 54,-26 r;c -60,-6 -72,-62 -34,-102 34,-102 72,-62 60,-6 r;o 0 -106 34 10 y;d 0 -120 9 y
ladle|Ladle|food work|l 11 0,0 0,-122 m;o 0 6 28 18 m
pan|Frying pan|food work|r 54 -26 116 16 8 k;c -78,-34 78,-34 58,0 -58,0 k;o 0 -34 78 16 M;o -6 -38 36 9 w;d -6 -40 12 y
knife|Kitchen knife|food work|r -84 -30 70 22 8 k;p -14,-34 92,-34 64,-6 -14,-6 m
fridge|Fridge|home food|r -72 -262 144 262 16 S;l 5 -72,-166 72,-166 n;r 40 -232 12 46 5 m;r 40 -144 12 60 5 m
stove|Stove|home food|r -88 -118 176 118 10 w;r -66 -88 132 68 8 k;f -88 -118 176 14 4 M;d -52 -104 6 r;d -20 -104 6 r;d 12 -104 6 r;d 44 -104 6 r
sofa|Sofa|home seat|r -168 -128 336 90 26 t;mr -186 -96 48 88 20 t;r -142 -74 284 50 14 #56bdb6;mr -150 -26 22 26 4 b
armchair|Armchair|home seat|r -84 -148 168 110 28 r;mr -104 -92 44 84 18 r;r -62 -72 124 48 12 #ee7a6e;mr -82 -14 18 14 3 b
chair|Chair|home seat|r -46 -188 92 84 12 B;mr -46 -110 12 110 3 b;r -56 -92 112 20 8 B
stool|Stool|home seat|mr -46 -70 12 70 3 b;o 0 -74 62 15 B
charpai|Charpai|home india seat|mr -170 -86 18 86 5 b;r -176 -72 352 18 7 B;f -160 -86 320 16 4 c;l 4 -120,-86 -96,-70 o;l 4 -40,-86 -16,-70 o;l 4 40,-86 64,-70 o;l 4 110,-86 134,-70 o
television|Television|home tech|r -142 -190 284 162 12 k;f -128 -178 256 138 6 S;p -128,-40 -40,-110 40,-60 90,-120 128,-70 128,-40 g;r -40 -28 80 14 4 M;r -70 -14 140 14 5 M
mirror|Mirror|home|r -66 -252 132 252 60 B;r -52 -238 104 224 48 S;l 7 -26,-190 14,-226 w;l 7 -26,-150 34,-206 w
shelf|Bookshelf|home school|r -104 -262 208 262 8 b;f -90 -246 180 66 2 n;f -90 -168 180 66 2 n;f -90 -90 180 72 2 n;r -84 -240 24 60 2 r;r -58 -232 20 52 2 s;r -34 -238 26 58 2 y;r 20 -234 22 54 2 g;r -80 -160 28 58 2 v;r -48 -156 20 54 2 o;r 10 -160 26 58 2 t;r 40 -152 34 50 2 c;r -80 -80 60 58 4 p;r 10 -84 22 62 2 s;r 36 -78 22 56 2 r
bathtub|Bathtub|home water|c -140,-86 140,-86 116,-10 -116,-10 w;r -152 -98 304 18 9 w;o -60 -102 34 18 S;o -20 -110 40 22 w;o 30 -104 36 18 S;mr -106 -12 22 14 5 m
sink|Sink|home water|r -16 -96 32 96 6 w;c -76,-128 76,-128 48,-84 -48,-84 w;l 11 0,-128 0,-164 28,-164 28,-148 m
toothbrush|Toothbrush|home health|r -100 -20 150 16 8 s;r 46 -24 54 20 8 s;f 50 -42 44 20 3 w
soap|Soap|home health|r -52 -40 104 40 18 p;o -22 -54 15 15 S;o 14 -62 20 20 S;o 40 -48 11 11 S
bucket|Bucket|home water|l 6 -52,-92 0,-142 52,-92 m;p -56,-92 56,-92 42,0 -42,0 s;o 0 -92 56 12 S
broom|Broom|home work|r -6 -230 12 170 4 B;p -18,-66 18,-66 52,0 -52,0 y;l 4 -14,-50 -28,-4 b;l 4 14,-50 28,-4 b;l 4 0,-50 0,-4 b
fan|Fan|home|r -9 -104 18 104 5 M;r -52 -14 104 14 7 M;o 0 -156 70 70 S;c -8,-156 -50,-206 0,-214 8,-160 s;c 0,-150 58,-176 58,-118 6,-148 s;c -4,-150 -56,-124 -20,-100 6,-152 s;o 0 -156 13 13 k
curtain|Curtains|home|r -150 -330 300 14 6 b;mp -146,-318 -60,-318 -96,-160 -130,0 -150,0 r;ml 5 -120,-310 -122,-20 #b03a34
rug|Rug|home|c -150,-6 0,-26 150,-6 0,16 r;c -104,-6 0,-18 104,-6 0,8 y
cradle|Cradle|home family|l 10 -106,-8 0,14 106,-8 b;r -90 -92 180 78 16 B;o -44 -92 34 20 w;c -90,-92 -70,-168 -6,-162 -26,-92 p
toybear|Toy bear|kids|mo -26 -92 12 12 B;o 0 -72 36 32 B;o 0 -26 34 30 B;mo -28 -6 16 10 B;d -11 -76 4 n;d 11 -76 4 n;o 0 -64 12 9 c;d 0 -67 4 n
ball|Ball|kids sport|o 0 -40 40 40 r;l 7 -36,-52 0,-34 36,-52 w;l 7 -30,-18 0,-34 30,-18 w
kite|Kite|kids sky|p 0,-220 62,-140 0,-50 -62,-140 r;p 0,-220 62,-140 0,-140 y;l 4 0,-50 18,-24 -8,0 n;p 14,-34 34,-24 14,-14 s
blocks|Toy blocks|kids|r -66 -60 60 60 6 r;r 6 -60 60 60 6 s;r -30 -120 60 60 6 y;t -36 -30 34 w A;t 36 -30 34 w B;t 0 -90 34 w C
swing|Swing|kids park|ml 12 -130,0 -100,-290 b;r -112 -300 224 16 6 b;ml 4 -40,-286 -40,-70 m;r -56 -74 112 14 5 r
slide|Slide|kids park|r -126 -220 12 220 3 M;r -76 -220 12 220 3 M;l 7 -120,-50 -70,-50 M;l 7 -120,-100 -70,-100 M;l 7 -120,-150 -70,-150 M;c -80,-224 -40,-214 90,-30 160,-16 160,0 84,-6 -56,-190 y
bell|Bell|school temple alarm|r -78 -176 156 16 6 b;mr -78 -170 14 170 5 b;mr -92 -12 42 12 5 b;l 8 0,-160 0,-140 k;o 0 -36 13 13 o;c -14,-146 14,-146 34,-112 40,-66 56,-46 -56,-46 -40,-66 -34,-112 y;r -60 -54 120 14 7 o
net|Hunter's net|forest trap story|l 10 -188,0 -171,-174 -102,-310 0,-362 102,-310 171,-174 188,0 B;l 6 -183,-87 -102,0 B;l 6 -171,-174 -14,0 B;l 6 -142,-244 72,0 B;l 6 -96,-313 151,0 B;l 6 -20,-357 177,-107 B;l 6 183,-87 102,0 B;l 6 171,-174 14,0 B;l 6 142,-244 -72,0 B;l 6 96,-313 -151,0 B;l 6 20,-357 -177,-107 B;o 0 -365 19 14 b;o -188 -9 18 13 m;o 188 -9 18 13 m;o -96 -6 16 12 m;o 96 -6 16 12 m;o 0 -6 16 12 m
woodenpaw|Carved wooden lion paw|jungle clue mystery|r -13 -92 26 92 11 b;l 4 -9,-22 9,-28 #5f3a22;l 4 -9,-36 9,-42 #5f3a22;c -52,-104 -44,-148 0,-162 44,-148 52,-104 26,-82 -26,-82 B;mp -50,-178 -38,-184 -56,-214 #f1dfb8;mp -20,-200 -6,-202 -14,-234 #f1dfb8;mo -43 -164 18 22 B;mo -15 -184 17 22 B;o 0 -116 27 19 b;mo -43 -160 9 11 b;mo -15 -180 9 11 b;l 3 -34,-136 -10,-144 #a87440;l 3 14,-142 36,-132 #a87440
matka|Clay water pot|home village water india|c -34,-158 34,-158 40,-132 92,-96 96,-44 52,0 -52,0 -96,-44 -92,-96 -40,-132 #c96f3e;o 0 -160 46 13 #dd8a55;o 0 -160 32 6 #6a3420;l 5 -84,-88 -40,-76 0,-90 40,-76 84,-88 c;l 5 -92,-58 -46,-46 0,-60 46,-46 92,-58 c
pebbles|Pebbles|nature river|o -58 -14 26 16 m;o -14 -12 22 14 #b8a48c;o 32 -15 28 17 #8f8a9c;o 74 -10 18 12 #c4b49c;o 8 -34 24 15 #a8a2b4
bandleft|Half of a friendship band, left|friends secret thread story|l 14 -46,-56 -74,-50 -100,-34 -122,-12 -128,6 r;l 5 -46,-56 -74,-50 -100,-34 -122,-12 -128,6 y;l 5 -122,-8 -142,8 y;p -18,-98 -33,-89 -42,-74 -46,-56 -42,-38 -33,-23 -18,-14 0,-10 -6,-26 6,-40 -6,-56 6,-72 -6,-88 0,-102 B;d -28 -56 8 b;l 5 -20,-80 -30,-74 b;l 5 -20,-32 -30,-38 b
bandright|Half of a friendship band, right|friends secret thread story|l 14 46,-56 74,-50 100,-34 122,-12 128,6 r;l 5 46,-56 74,-50 100,-34 122,-12 128,6 y;l 5 122,-8 142,8 y;p 18,-98 33,-89 42,-74 46,-56 42,-38 33,-23 18,-14 0,-10 -6,-26 6,-40 -6,-56 6,-72 -6,-88 0,-102 B;d 28 -56 8 b;l 5 20,-80 30,-74 b;l 5 20,-32 30,-38 b
drum|Dhol|music india festival|r -70 -92 140 78 24 r;o -72 -53 17 40 c;o 72 -53 17 40 c;l 4 -56,-86 -20,-18 20,-86 56,-18 y
guitar|Guitar|music|r -8 -226 16 110 3 b;r -17 -246 34 26 6 b;c -30,-120 30,-120 26,-84 48,-46 36,0 -36,0 -48,-46 -26,-84 B;o 0 -62 15 15 n;l 2 0,-220 0,-26 w
microphone|Microphone|music show|r -5 -196 10 184 3 M;o 0 -6 48 10 M;r -11 -226 22 48 8 k;o 0 -236 21 25 m
speaker|Loudspeaker|music show|r -60 -200 120 200 12 k;o 0 -142 34 34 M;o 0 -142 13 13 m;o 0 -56 44 44 M;o 0 -56 18 18 m
tablapair|Tabla|music india|c -96,0 -90,-78 -12,-78 -8,0 b;o -52 -80 40 13 c;d -52 -80 15 n;c 8,0 0,-68 88,-68 84,0 m;o 45 -70 44 14 c;d 45 -70 17 n
camera|Camera|tech travel|r -56 -78 112 74 12 k;r -22 -94 44 20 6 k;o 0 -40 28 28 m;o 0 -40 17 17 s;d 40 -64 6 y
mobile|Mobile phone|tech daily|r -26 -96 52 96 9 k;f -21 -86 42 72 4 S;d 0 -7 4 w
tablet|Tablet|tech|r -72 -106 144 106 12 k;f -60 -95 120 84 4 S;f -44 -80 50 10 3 w;f -44 -60 88 8 3 w;f -44 -42 70 8 3 w
gamepad|Game controller|tech kids|c -78,-10 -66,-72 -30,-78 30,-78 66,-72 78,-10 46,-14 24,-34 -24,-34 -46,-14 k;f -48 -62 24 8 2 w;f -40 -70 8 24 2 w;d 34 -66 6 r;d 48 -54 6 y
satellite|Satellite|space tech|r -28 -96 56 66 8 m;mr -136 -86 96 44 3 s;ml 6 -40,-64 -28,-64 M;o 0 -112 26 12 w;l 5 0,-112 0,-136 M
telescope|Telescope|space learn|l 9 0,-96 -52,0 b;l 9 0,-96 52,0 b;l 9 0,-96 0,0 b;p -76,-92 -66,-68 84,-128 70,-164 v;p 66,-170 90,-128 100,-134 78,-174 y
globe|Globe|learn travel|r -42 -14 84 14 6 b;r -5 -40 10 28 2 b;o 0 -92 54 54 s;c -34,-120 -6,-130 4,-100 -22,-88 g;c 8,-84 40,-96 34,-58 14,-54 g;l 6 -44,-134 -66,-92 -40,-46 y
bag|School bag|school daily|r -56 -124 112 124 26 r;r -40 -58 80 48 10 #f27a6a;l 9 -20,-124 0,-150 20,-124 k;d 0 -38 6 y
suitcase|Suitcase|travel|l 9 -24,-128 -24,-154 24,-154 24,-128 k;r -84 -128 168 122 14 B;l 7 -44,-126 -44,-8 b;l 7 44,-126 44,-8 b;md -60 -4 7 k
passport|Passport|travel|r -40 -104 80 104 7 v;o 0 -62 20 20 y;f -20 -30 40 6 2 y
ticket|Ticket|travel show|r -78 -64 156 64 8 y;l 4 34,-60 34,-6 b;f -60 -48 70 9 2 b;f -60 -28 50 7 2 b;d 56 -32 9 r
compass|Compass|travel|o 0 -58 58 58 y;o 0 -58 44 44 c;p 0,-94 11,-58 -11,-58 r;p 0,-22 11,-58 -11,-58 k
treasuremap|Treasure map|travel story|c -92,0 -84,-92 -30,-104 30,-94 88,-108 94,-10 40,-2 -34,-10 #eed39a;l 6 -60,-30 -28,-62 10,-40 40,-70 b;l 7 48,-84 68,-62 r;l 7 68,-84 48,-62 r
bicycle|Bicycle|vehicle travel|mo -76 -46 46 46 k;mo -76 -46 36 36 S;l 8 -76,-46 -24,-112 48,-112 0,-46 -76,-46 r;l 8 0,-46 -24,-112 r;l 8 76,-46 44,-134 66,-140 r;r -44 -128 40 11 5 k
scooter|Scooter|vehicle travel india|o -86 -26 27 27 k;o 92 -26 27 27 k;c -120,-46 -116,-88 -30,-94 -14,-44 60,-42 70,-128 92,-128 108,-44 60,-22 -60,-22 t;r -112 -108 96 18 8 k;l 8 78,-126 70,-156 40,-160 k;d 84 -140 9 y
motorbike|Motorbike|vehicle travel|mo -86 -38 38 38 k;mo -86 -38 17 17 m;c -96,-66 -30,-86 10,-108 58,-96 62,-60 20,-34 -40,-40 r;r -98 -96 84 15 7 k;l 9 86,-40 54,-122 30,-128 m;o 70 -108 13 13 y
autorickshaw|Auto-rickshaw|vehicle travel india|c -128,-30 -128,-150 -96,-176 40,-176 84,-120 112,-90 116,-30 y;r -122 -78 236 46 8 G;c -100,-84 -100,-150 -6,-152 -6,-84 S;p 12,-152 40,-152 72,-104 72,-84 12,-84 S;mo -84 -26 27 27 k;o 84 -26 25 25 k;mo -84 -26 11 11 m
bus|Bus|vehicle city travel|r -216 -202 432 172 20 r;f -216 -84 432 14 0 y;r -196 -180 66 72 6 S;r -118 -180 66 72 6 S;r -40 -180 66 72 6 S;r 38 -180 66 72 6 S;r 122 -180 68 142 6 S;mo -132 -28 32 32 k;mo -132 -28 13 13 m
truck|Truck|vehicle work|r -186 -178 236 140 8 o;f -170 -120 204 12 0 y;c 58,-36 58,-132 120,-132 160,-86 176,-74 176,-36 s;p 76,-118 112,-118 142,-82 76,-82 S;o -126 -28 30 30 k;o -56 -28 30 30 k;o 122 -28 30 30 k
taxi|Taxi|vehicle city|c -150,-32 -146,-82 -96,-92 -70,-146 38,-146 90,-92 148,-80 152,-32 y;p -76,-94 -56,-132 -10,-132 -10,-94 S;p 4,-132 34,-132 68,-94 4,-94 S;r -24 -168 48 20 5 k;t 0 -158 14 y TAXI;mo -88 -28 28 28 k;mo -88 -28 11 11 m;f -140 -66 280 9 0 k
train|Train|vehicle travel|r -230 -214 420 178 14 s;c 186,-214 236,-190 252,-110 252,-36 186,-36 s;f -230 -96 480 16 0 w;r -210 -190 72 70 6 S;r -124 -190 72 70 6 S;r -38 -190 72 70 6 S;r 48 -190 72 70 6 S;p 196,-186 222,-176 236,-124 196,-124 S;o -170 -24 25 25 k;o -100 -24 25 25 k;o 110 -24 25 25 k;o 180 -24 25 25 k
aeroplane|Aeroplane|vehicle travel sky|c -170,-70 -120,-104 90,-108 160,-84 172,-66 90,-46 -130,-48 w;p -168,-80 -196,-150 -150,-150 -110,-96 r;p -20,-70 -76,-8 -30,-8 52,-66 m;p -10,-100 -50,-140 -20,-140 40,-102 m;f -80 -88 12 14 4 s;f -50 -88 12 14 4 s;f -20 -88 12 14 4 s;f 10 -88 12 14 4 s;f 40 -88 12 14 4 s;p 120,-94 150,-82 118,-80 s
helicopter|Helicopter|vehicle sky|l 8 -130,-184 130,-184 M;l 9 0,-184 0,-156 M;l 14 -60,-100 -186,-118 r;o -186 -118 24 24 m;c -78,-60 -72,-140 30,-158 92,-110 84,-52 r;c 14,-142 72,-120 78,-84 14,-84 S;l 8 -70,-14 74,-14 M;ml 6 -36,-50 -40,-14 M
ship|Ship|vehicle sea|p -190,-76 190,-76 146,0 -150,0 r;r -110 -128 200 54 5 w;r -80 -176 120 50 5 w;r -46 -232 38 58 4 y;f -46 -218 38 13 0 k;d -80 -100 9 s;d -40 -100 9 s;d 0 -100 9 s;d 40 -100 9 s
tractor|Tractor|vehicle farm work|r -50 -120 130 70 10 r;r -92 -196 90 14 4 r;ml 7 -84,-186 -84,-110 k;l 7 -8,-186 -8,-110 k;r 52 -164 11 46 3 k;o -58 -50 50 50 k;o -58 -50 24 24 y;o 74 -30 30 30 k;o 74 -30 13 13 y
ambulance|Ambulance|vehicle health|c -164,-34 -164,-176 56,-176 100,-108 160,-96 164,-34 w;f -164 -86 328 14 0 r;p 62,-160 92,-112 62,-112 S;r -110 -152 60 60 6 w;f -86 -148 14 52 0 r;f -105 -129 52 14 0 r;r -30 -192 40 17 5 s;mo -100 -28 29 29 k;mo -100 -28 11 11 m
stethoscope|Stethoscope|health work|l 9 -34,-140 -34,-84 0,-52 34,-84 34,-140 k;l 9 0,-52 0,-24 44,-14 k;o 58 -16 18 18 m;d 58 -16 9 w
syringe|Syringe|health|r -58 -46 90 30 5 S;f -52 -40 46 18 2 s;r -90 -36 34 10 3 m;r -98 -48 10 34 3 m;l 4 32,-31 84,-31 M
pills|Medicine|health|r -72 -76 58 76 9 o;r -76 -94 66 22 6 w;f -72 -54 58 26 0 w;r 6 -28 62 26 13 r;f 36 -28 32 26 13 w;o 30 -46 17 13 y
hospitalbed|Hospital bed|health|mr -186 -112 10 112 3 m;r -180 -72 360 14 4 m;r -172 -100 350 32 10 w;r -166 -128 96 36 14 S;r -60 -112 236 40 10 t
wheelchair|Wheelchair|health seat|r -52 -176 14 100 5 k;r -46 -96 96 16 6 s;l 9 50,-90 60,-24 92,-20 k;o -20 -52 52 52 k;o -20 -52 43 43 S;o -20 -52 8 8 k;o 62 -16 16 16 k
weights|Weights|sport health|r -80 -46 160 12 4 M;mr -104 -82 26 82 6 k;mr -126 -66 20 52 5 k
cricketbat|Cricket bat and ball|sport india|l 14 -20,-210 -20,-150 k;r -42 -152 44 150 8 #eccf96;o 46 -22 22 22 r;l 3 32,-32 60,-12 w
football|Football|sport|o 0 -42 42 42 w;p 0,-62 18,-48 11,-28 -11,-28 -18,-48 k;ml 4 -18,-48 -38,-56 k;ml 4 -11,-28 -22,-8 k
goal|Goal|sport|l 4 -120,-100 120,-100 m;l 4 -120,-50 120,-50 m;l 4 -60,-150 -60,0 m;l 4 0,-150 0,0 m;l 4 60,-150 60,0 m;l 13 -140,0 -140,-162 140,-162 140,0 w
wickets|Wickets|sport india|r -40 -150 14 150 5 #eccf96;r -7 -150 14 150 5 #eccf96;r 26 -150 14 150 5 #eccf96;r -42 -160 84 11 5 B
medal|Medal|sport reward|p -34,-150 -8,-150 14,-74 -10,-70 r;p 34,-150 8,-150 -14,-74 10,-70 s;o 0 -42 40 40 y;t 0 -40 40 b 1
cash|Cash|money|r -82 -30 164 30 4 G;r -76 -48 152 30 4 g;r -82 -78 164 42 4 #8fd08a;o 0 -57 16 16 c;t 0 -56 22 G ₹
wallet|Wallet|money daily|r -66 -84 132 84 12 b;r -58 -100 108 30 5 g;r 20 -56 52 30 9 B;d 40 -41 6 y
creditcard|Bank card|money|r -80 -98 160 98 12 s;f -80 -76 160 18 0 k;f -62 -42 34 22 4 y;f -10 -26 66 8 2 w
atm|Cash machine|money city|r -66 -244 132 244 12 s;r -48 -222 96 64 6 k;f -42 -216 84 52 3 S;f -30 -144 60 10 2 k;r -40 -122 80 44 5 m;p -26,-140 26,-140 22,-112 -22,-112 g
cashregister|Cash register|money work|r -80 -60 160 60 8 r;p -66,-60 66,-60 52,-118 -52,-118 k;r -30 -152 72 34 6 S;d -34 -96 6 w;d -10 -96 6 w;d 14 -96 6 w;d -34 -76 6 y;d -10 -76 6 y;d 14 -76 6 y;f -20 -32 40 8 3 c
scale|Scales|money law|r -6 -200 12 190 3 y;r -52 -14 104 14 6 y;l 9 -96,-180 96,-200 y;l 3 -96,-180 -126,-100 y;l 3 -96,-180 -66,-100 y;l 3 96,-200 66,-120 y;l 3 96,-200 126,-120 y;c -132,-100 -60,-100 -78,-78 -114,-78 y;c 60,-120 132,-120 114,-98 78,-98 y
gavel|Gavel|law|r -66 -18 132 18 7 b;p 6,-60 96,-122 104,-110 14,-46 B;p -44,-54 -14,-100 28,-72 -2,-26 b
letter|Letter|daily story|r -78 -98 156 98 6 c;l 5 -76,-94 0,-40 76,-94 b;o 0 -40 14 14 r
postbox|Post box|city daily|r -44 -176 88 176 10 r;c -52,-172 -44,-214 44,-214 52,-172 r;f -28 -150 56 11 3 n;f -24 -112 48 30 3 w
newspaper|Newspaper|daily news|r -68 -104 136 104 4 w;f -56 -92 112 18 0 n;f -56 -64 50 44 0 m;f 4 -64 52 6 0 m;f 4 -50 52 6 0 m;f 4 -36 52 6 0 m;f -56 -14 112 5 0 m
document|Papers|work|r -50 -122 100 122 5 w;f -36 -104 60 9 0 n;f -36 -84 72 6 0 m;f -36 -68 72 6 0 m;f -36 -52 72 6 0 m;f -36 -36 46 6 0 m;d 28 -20 11 r
parcel|Parcel|daily work|r -72 -100 144 100 5 B;f -14 -100 28 100 0 #eed39a;r 26 -46 36 26 2 w
bricks|Bricks|work city|r -90 -34 58 32 3 r;r -29 -34 58 32 3 #c94a3e;r 32 -34 58 32 3 r;r -60 -68 58 32 3 #c94a3e;r 2 -68 58 32 3 r;r -29 -102 58 32 3 r
hammer|Hammer|work|r -8 -132 18 132 6 B;c -50,-126 -50,-156 -14,-160 44,-158 44,-128 M
toolbox|Toolbox|work|l 10 -34,-80 -34,-112 34,-112 34,-80 M;r -84 -82 168 82 8 r;f -84 -52 168 9 0 k;r -14 -62 28 24 4 y
ladder|Ladder|work|ml 11 -46,0 -34,-260 B;l 9 -44,-40 44,-40 B;l 9 -42,-90 42,-90 B;l 9 -40,-140 40,-140 B;l 9 -38,-190 38,-190 B;l 9 -36,-236 36,-236 B
crane|Crane|work city|r -14 -330 28 330 3 y;r -90 -344 270 20 3 y;l 4 0,-376 -88,-340 k;l 4 0,-376 178,-340 k;r -5 -376 10 40 2 k;l 4 140,-324 140,-220 k;r 116 -222 48 36 3 r;r -90 -328 40 40 3 M
cone|Traffic cone|city work|r -48 -14 96 14 5 o;p -32,-14 32,-14 10,-110 -10,-110 o;p -25,-40 25,-40 18,-66 -18,-66 w
trafficlight|Traffic light|city travel|r -6 -160 12 160 2 M;r -30 -292 60 140 12 k;o 0 -264 16 16 r;o 0 -222 16 16 y;o 0 -180 16 16 g
busstop|Bus stop|city travel|r -120 -232 12 232 3 M;r 108 -232 12 232 3 M;c -148,-232 0,-252 148,-232 140,-218 -140,-218 r;f -106 -216 212 130 0 #dff1fa;r -84 -62 168 16 5 B;mr -70 -46 10 46 2 M;r 128 -262 52 44 6 s;t 154 -240 20 w BUS
fence|Fence|farm garden|mr -118 -100 24 100 5 B;r -42 -100 24 100 5 B;r 18 -100 24 100 5 B;r -132 -78 264 15 3 B;r -132 -40 264 15 3 B
haystack|Haystack|farm|c -100,0 -88,-72 -40,-128 0,-140 40,-128 88,-72 100,0 y;l 4 -50,-20 -30,-70 b;l 4 10,-30 20,-90 b;l 4 50,-18 44,-56 b
cow|Cow|farm animal|mr -76 -56 22 56 6 w;c -106,-60 -100,-130 60,-136 96,-108 92,-58 w;c -60,-128 -20,-132 -10,-96 -54,-90 n;c 24,-90 64,-94 58,-62 30,-60 n;l 8 -104,-112 -124,-60 w;c 70,-150 128,-150 134,-104 100,-84 72,-110 w;o 114 -104 22 15 p;l 7 80,-150 72,-170 c;l 7 116,-150 126,-170 c;d 96 -130 6 n
hen|Hen|farm animal|c -62,-46 -40,-76 10,-66 26,-104 56,-96 44,-30 0,-12 -46,-20 w;p 54,-88 74,-82 54,-76 y;c 28,-104 34,-122 44,-108 52,-120 54,-98 r;d 44 -90 4 n;l 5 -8,-14 -8,0 o;l 5 14,-14 14,0 o
wheat|Wheat|farm food|l 5 -34,0 -48,-150 y;l 5 0,0 0,-170 y;l 5 34,0 48,-150 y;o -48 -158 11 30 y;o 0 -180 12 32 y;o 48 -158 11 30 y
pumpkin|Pumpkin|farm food spooky|mo -44 -42 36 40 o;mo -20 -44 34 44 o;o 0 -44 30 46 #f59a4c;l 11 0,-86 10,-108 G
scarecrow|Scarecrow|farm spooky|r -6 -230 12 230 3 b;r -96 -164 192 12 3 b;c -60,-172 60,-172 48,-76 -48,-76 r;mr -100 -172 44 30 4 r;o 0 -204 32 30 #eed39a;p -46,-222 46,-222 22,-268 -22,-262 b;md -11 -208 4 n;l 4 -12,-192 12,-192 n
nest|Nest|nature animal|c -76,-42 76,-42 48,0 -48,0 b;o -24 -48 17 22 S;o 8 -50 17 22 c;o 36 -46 17 20 S;l 4 -72,-32 60,-14 B
snowman|Snowman|winter kids|o 0 -48 56 50 w;o 0 -128 42 40 w;o 0 -194 32 32 w;md -10 -200 4 n;p 0,-194 34,-188 0,-184 o;r -34 -166 68 14 6 r;r -26 -248 52 28 3 k;r -40 -224 80 9 3 k
christmastree|Christmas tree|festival winter|r -14 -34 28 34 3 b;p -96,-30 96,-30 0,-140 G;p -76,-96 76,-96 0,-196 G;p -54,-156 54,-156 0,-250 G;d -44 -46 9 r;d 20 -54 9 y;d 50 -42 9 s;d -20 -108 9 y;d 26 -116 9 r;d 0 -170 9 s;o 0 -252 15 15 y;g 0 -252 60 #ffd45a
rangoli|Rangoli|festival india|c -130,0 0,-34 130,0 0,34 v;c -98,0 0,-25 98,0 0,25 p;c -66,0 0,-17 66,0 0,17 y;c -32,0 0,-9 32,0 0,9 w
firecracker|Rocket firework|festival|r -4 -150 8 150 2 B;r -20 -180 40 86 6 r;p -26,-178 26,-178 0,-222 y;f -20 -150 40 14 0 y
mask|Mask|show festival|c -66,-40 -76,-96 -30,-112 30,-112 76,-96 66,-40 24,-22 0,-40 -24,-22 v;mo -30 -72 18 11 w;l 5 -60,-108 -80,-132 y;l 5 60,-108 80,-132 y;d 0 -96 8 y
flag|Flag|travel|r -90 -260 10 260 3 M;c -80,-254 -20,-266 30,-242 96,-256 96,-168 30,-156 -20,-178 -80,-166 t;o 8 -210 20 20 w
candle|Candle|home festival|r -18 -96 36 96 6 c;c -10,-104 0,-140 10,-104 0,-98 o;g 0 -118 110 #ffb23a
crystalball|Crystal ball|fantasy|p -46,0 46,0 30,-30 -30,-30 y;o 0 -76 52 52 v;o -10 -84 24 20 p;g 0 -76 110 #b98aff
wand|Magic wand|fantasy|l 11 -40,0 26,-96 k;p 30,-140 40,-114 68,-112 46,-94 54,-66 30,-82 6,-66 14,-94 -8,-112 20,-114 y;g 30 -100 80 #ffe06a
sword|Sword|fantasy story|p -9,-60 9,-60 9,-200 0,-222 -9,-200 m;r -40 -66 80 13 5 y;r -8 -54 16 46 5 b;d 0 -4 10 y
shield|Shield|fantasy safety|c -64,-150 0,-168 64,-150 58,-62 0,0 -58,-62 s;c -36,-128 0,-140 36,-128 32,-72 0,-34 -32,-72 y
cauldron|Cauldron|fantasy spooky food|c -86,-96 86,-96 96,-44 48,0 -48,0 -96,-44 k;o 0 -98 90 18 g;o -30 -108 14 14 g;o 20 -114 18 18 g;ml 9 -52,-4 -64,16 k
castle|Castle|fantasy story|r -96 -190 192 190 3 m;mr -136 -250 68 250 3 M;mp -146,-248 -58,-248 -102,-326 r;r -34 -86 68 86 30 b;r -16 -160 32 40 14 k;mr -112 -196 22 34 10 k
temple|Temple|india place|r -130 -30 260 30 3 c;r -104 -140 208 112 3 o;c -84,-138 -60,-230 0,-286 60,-230 84,-138 o;r -30 -112 60 84 26 b;ml 7 -76,-130 -76,-34 c;r -3 -326 6 44 1 y;p 3,-324 44,-312 3,-298 r;o 0 -288 13 10 y
mosque|Mosque|place|r -118 -136 236 136 3 c;c -78,-134 -82,-190 0,-250 82,-190 78,-134 t;mr -158 -250 30 250 3 w;mc -164,-248 -160,-276 -143,-296 -126,-276 -122,-248 t;c -32,0 -32,-72 0,-104 32,-72 32,0 k;o 0 -258 6 10 y
church|Church|place|r -100 -140 200 140 3 w;p -114,-138 114,-138 0,-216 b;r -32 -262 64 130 3 w;p -42,-260 42,-260 0,-330 b;l 7 0,-364 0,-328 y;l 7 -13,-350 13,-350 y;c -24,0 -24,-52 0,-76 24,-52 24,0 b;o 0 -204 17 17 s
stall|Tea stall|india food city|mr -138 -210 12 210 3 b;r -146 -104 292 104 6 s;p -168,-206 168,-206 134,-262 -134,-262 r;p -100,-206 -40,-206 -30,-262 -80,-262 c;p 40,-206 100,-206 80,-262 30,-262 c;t 0 -52 44 w CHAI;c -90,-104 -96,-142 -52,-146 -48,-104 m;r 20 -128 20 24 3 S;r 48 -128 20 24 3 S
cart|Vegetable cart|india food work|mo -86 -34 34 34 b;mo -86 -34 25 25 c;r -134 -90 268 30 4 B;o -96 -100 24 20 r;o -56 -104 24 22 g;o -14 -102 24 20 o;o 28 -106 26 22 G;o 70 -102 24 20 r;o 104 -98 20 17 y
reception|Counter|work place|r -170 -118 340 118 10 B;r -180 -134 360 22 8 b;f -120 -84 240 9 0 c;f -120 -58 240 9 0 c
locker|Lockers|school|r -110 -232 72 232 4 s;r -36 -232 72 232 4 t;r 38 -232 72 232 4 s;f -94 -206 40 6 0 n;f -94 -192 40 6 0 n;f -20 -206 40 6 0 n;f -20 -192 40 6 0 n;f 54 -206 40 6 0 n;f 54 -192 40 6 0 n;d -50 -116 6 y;d 24 -116 6 y;d 98 -116 6 y
handcuffs|Handcuffs|law|l 10 -20,-36 20,-36 m;l 10 -62,-36 -52,-60 -30,-60 -20,-36 -30,-12 -52,-12 -62,-36 m;l 10 62,-36 52,-60 30,-60 20,-36 30,-12 52,-12 62,-36 m
bomb|Cartoon bomb|funny|o 0 -48 48 48 k;r -12 -108 24 18 4 M;l 6 0,-108 14,-130 34,-126 B;g 36 -128 44 #ff9a3a;d 36 -128 8 y
magnifier|Magnifying glass|learn detective|l 17 30,-46 74,0 b;o 0 -84 50 50 y;o 0 -84 38 38 S;l 6 -16,-96 2,-110 w
hourglass|Hourglass|time|r -50 -14 100 14 5 b;r -50 -152 100 14 5 b;p -38,-138 38,-138 6,-76 38,-14 -38,-14 -6,-76 S;p -22,-118 22,-118 0,-80 y;p -30,-16 30,-16 0,-44 y
calendar|Calendar|time work|r -64 -132 128 132 8 w;r -64 -132 128 34 8 r;ml 8 -30,-144 -30,-120 k;t 0 -48 62 n 1
box|Cardboard box|daily|r -78 -84 156 84 3 B;p -78,-84 -112,-112 -34,-112 0,-84 #dba66c;p 78,-84 112,-112 34,-112 0,-84 #dba66c
bin|Dustbin|city home|p -46,-116 46,-116 36,0 -36,0 g;r -56 -130 112 17 6 G;r -14 -140 28 11 4 G;ml 5 -20,-100 -16,-14 G;l 5 0,-100 0,-14 G
hat|Magician's hat|show fantasy|r -84 -16 168 16 8 k;p -46,-16 46,-16 52,-120 -52,-120 k;f -48 -44 97 19 0 r
crown|Crown|fantasy reward|p -66,0 66,0 76,-74 38,-40 0,-90 -38,-40 -76,-74 y;d 0 -22 9 r;d -36 -18 7 s;d 36 -18 7 s;md -76 -78 7 r
`.trim().split("\n").map((row) => { const [id, label, tags, art] = row.split("|"); return { id, label, tags: tags.split(" "), art: art.split(";").map((s) => { const [, m, kind, rest] = /^(m?)([ropcldftg]) (.*)$/.exec(s), v = rest.split(" "); return { m: !!m, kind, v }; }) }; });
const colour = (v) => COLOUR[v] || v, pts = (v) => v.map((q) => q.split(",").map(Number));
/** Turn the short drawing into a function that draws it. `kit` has solid and line from world.js. */
export const drawing = (art, { solid, line, flat }) => (c, k) => { for (const { m, kind, v } of art) for (const side of m ? [1, -1] : [1]) at(c, 0, 0, 0, side, 1, () => {
  const n = v.map(Number);
  if (kind === "r") solid(c, k, () => box(c, n[0], n[1], n[2], n[3], n[4]), colour(v[5])); else if (kind === "f") flat(c, k, colour(v[5]), () => box(c, n[0], n[1], n[2], n[3], n[4])); else if (kind === "o") solid(c, k, () => oval(c, n[0], n[1], n[2], n[3]), colour(v[4]), { size: Math.min(90, n[2] * 1.2) }); else if (kind === "d") flat(c, k, colour(v[3]), () => oval(c, n[0], n[1], n[2]));
  else if (kind === "p") { const p = pts(v.slice(0, -1)); solid(c, k, () => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); }, colour(v.at(-1))); } else if (kind === "c") { const p = pts(v.slice(0, -1)); solid(c, k, () => curve(c, p), colour(v.at(-1))); }
  else if (kind === "l") { const p = pts(v.slice(1, -1)), path = () => p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); if (n[0] > 6) line(c, k, "#2a1a35", n[0] + 8, path); line(c, k, colour(v.at(-1)), n[0], path); } else if (kind === "g") glow(c, n[0], n[1], n[2], colour(v[3]), 0.6); else if (kind === "t") { c.save(); c.font = `800 ${n[2]}px "Scene", "Baloo 2", system-ui, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = k(colour(v[3])); c.fillText(v.slice(4).join(" "), n[0], n[1]); c.restore(); }
}); };
