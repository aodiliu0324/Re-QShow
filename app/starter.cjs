// Original vector wardrobe. Each layer shares the same 140 x 226 viewBox.
const { Buffer } = require('node:buffer')
const line='#402f55', skin='#ffe2ce', white='#fffaf0'
const path=(d,c,s=line,w=1.8)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const dot=(x,y,r,c,s='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="1.8"/>'
const star=(x,y,c='#ffe064',s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+path('M0-9 3-3 10-2 5 3 6 9 0 6-6 9-5 3-10-2-3-3Z',c)+'</g>'
const pair=el=>el+'<g transform="translate(140 0) scale(-1 1)">'+el+'</g>'
const svg=art=>'data:image/svg+xml;base64,'+Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="140" height="226" viewBox="0 0 140 226" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>').toString('base64')
const palettes=[
 ['蜜桃','#ff88aa','#a23d72'],['晴空','#77cfff','#4067ba'],['葡萄','#ae94ff','#604991'],
 ['薄荷','#78dfc4','#328b92'],['奶杏','#ffd377','#d07254'],['莓果','#f46975','#902d54']
]
function face(iris,wink){
 const eye=dot(54,68,6,line)+dot(54,69,4.4,iris)+dot(52,66,2.1,'white')+dot(56,71,1,'white')
 return pair(dot(34,72,6,skin,line))+path('M65 85H75V106H65Z',skin)+
 path('M34 56Q36 26 70 26Q106 26 106 62Q106 94 70 95Q34 94 34 62Z',skin)+
 pair(dot(45,78,4,'#ffb5ad')+path('M46 59Q52 55 58 58','none'))+
 (wink?eye+path('M81 70Q86 62 92 70','none',line,3):pair(eye))+
 path('M65 82Q70 87 75 82','none')
}
function locks(c,i){
 const back=path('M29 65Q25 14 70 16Q115 14 111 65L118 117Q105 134 70 125Q35 134 22 117Z',c)+
 (i%2?pair(dot(35,32,16,c,line)+dot(31,28,6,'#ffffff55')):'')
 const front=path('M28 64Q21 18 69 17Q117 15 112 64L103 86L99 54Q89 52 80 39Q77 51 63 57L65 48Q56 58 39 59L38 87Q28 79 28 64Z',c)+
 path('M40 38Q49 27 63 27','none','#ffffff58',5)+dot(35,45,2,'#ffffffaa')+star(97,42,'#ffdf62',.82)
 return [front,back]
}
function shirt(c,d,i){
 const collar=path('M59 98Q70 111 81 98L78 107 70 110 62 107Z',white)
 return pair(path('M53 103Q40 109 34 139L42 145 55 123Z',c)+dot(37,146,6,skin,line)+
 path('M31 133L46 137 43 145 29 141Z',white))+
 path('M60 96L50 102 48 138Q70 145 92 138L90 102 80 96Q70 104 60 96Z',c)+
 path('M50 134Q70 139 90 134V140Q70 145 50 140Z',d)+collar+
 (i%3===0?star(70,121):i%3===1?path('M70 130Q50 116 63 114Q67 113 70 117Q74 111 79 115Q86 119 70 130Z',white):pair(path('M54 115H86M54 122H86','none',white,4)))
}
function lower(c,d,i){
 const feet=pair(path('M51 146H67L65 200H51Z',skin)+path('M51 173H66L65 201H50Z',white)+
 path('M51 179H65','none',c,3)+path('M50 194H65V211H40Q36 198 50 194Z',d)+path('M40 208H65V213H40Z',white)+dot(50,200,2,white))
 const skirt=path('M51 130H89L103 162Q70 173 37 162Z',d)+pair(path('M58 143L53 164M66 144L65 165','none',c,3))
 const pants=path('M49 131H91L96 188H73L70 154 67 188H44Z',d)+pair(path('M45 183H66','none',c,4))
 return feet+(i%2?pants:skirt)
}
module.exports=function starter(){
 const rows=[]
 function add(cat,name,art,box,back){
   const item={cat,name,id:'local-'+cat+'-'+rows.length,src:svg(art),box}
   if(back)item.back=svg(back)
   rows.push(item)
 }
 const hairs=['#704155','#4c4366','#bf7746','#865cc1','#438191','#d76483']
 palettes.forEach(([name,c,d],i)=>{
   const [hair,back]=locks(hairs[i],i)
   add('outfit',name+(i%2?'休闲装':'星光裙'),lower(c,d,i)+shirt(c,d,i),[26,94,114,215])
   add('hair',name+(i%2?'丸子头':'长发'),hair,[23,14,117,88],back)
   add('makeup',name+(i%2?'眨眼':'微笑'),face(d,i%2),[27,25,113,96])
   add('top',name+'卫衣',shirt(c,d,i),[25,95,115,154])
   add('bottom',name+(i%2?'长裤':'百褶裙'),lower(c,d,i),[35,130,105,214])
   add('head-set',name+'妆发',back+face(d,i%2)+hair,[20,13,120,130])
   add('backgrounds',name+'天空','<rect width="140" height="226" fill="'+c+'"/>'+dot(110,36,21,white)+pair(dot(17,181,45,white)+dot(57,205,51,white))+star(21,50),[0,0,140,226])
   if(i>2)return
   add('headwear',name+'蝴蝶结',path('M69 21Q44 0 45 21Q44 42 69 25Q96 42 95 21Q96 0 69 21Z',c)+dot(70,22,7,d,line),[42,5,98,38])
   add('glasses',name+'圆眼镜',pair(dot(54,69,12,'#ffffff30',d))+path('M66 69H74','none',d,2),[40,55,100,83])
   add('earrings',name+'耳坠',pair(star(33,83,c,.65)),[24,74,116,93])
   add('neckwear',name+'围巾',path('M52 96Q70 104 88 96L92 108 86 110 91 135 80 136 77 111Q65 113 49 108Z',d)+star(82,105,c,.7),[45,94,95,139])
   add('face-decor',name+'贴纸',star(95,78,c,.55),[88,71,102,85])
   add('other-accessories',name+'挎包',path('M51 103L95 140','none',line,4)+path('M80 137H105V157H80Z',c)+star(93,148,white,.6),[48,100,108,160])
   add('wings',name+'蝶翼',pair(path('M55 120Q-6 45 15 119Q1 170 55 134Z',c)+dot(24,112,6,white)),[5,75,135,160])
   add('companion',name+'团子',dot(115,196,17,c,line)+pairBuddy()+star(122,178,white,.6),[96,170,135,216])
   add('vehicle',name+'滑板',dot(45,220,4,d,line)+dot(95,220,4,d,line)+path('M20 209Q70 218 120 209L112 217H28Z',c),[17,205,123,225])
   add('sparkle',name+'流星',star(15,44,c)+star(122,91,c,.7)+star(18,153,c,.6),[4,35,133,163])
   add('text',name+'星章',path('M42 3H98L92 19H48Z',d)+star(70,11,white,.65),[40,2,100,20])
   add('background-decor',name+'泡泡',pair(dot(15,90,10,'#ffffff70',c)+dot(22,67,5,'#ffffff50',d)),[3,60,137,103])
   add('frame',name+'相框','<rect x="3" y="3" width="134" height="220" rx="10" fill="none" stroke="'+d+'" stroke-width="5"/>'+pair(star(11,12,c,.8)),[0,0,140,226])
 })
 return rows
}
function pairBuddy(){return dot(109,195,2,line)+dot(121,195,2,line)+path('M112 201Q115 204 118 201','none')}
