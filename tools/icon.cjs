// 16 x 16 pixel star, also used in the system tray.
const fs=require('node:fs')
const pattern=[
'................',
'.......oo.......',
'......owyo......',
'......owyo......',
'.....owyyyo.....',
'.oooowyyyyaoooo.',
'owwwyyyyyyyyyyao',
'.owyyyyyyyyyyao.',
'..oyyyoyyoyyao..',
'...oyyoyyoyao...',
'...oyppyyppao...',
'...oyyyyyyaao...',
'..oyyyaaaayaa o..'.replace(' ',''),
'..oyaaooooaaoo..',
'..oao......oao..',
'...o........o...']
const colors={o:0xff995725,w:0xfffffff1,y:0xffffdf47,a:0xffffa22e,p:0xffed9083}
const sizes=[16,32,48,64,128,256]
const header=Buffer.alloc(6+16*sizes.length)
header.writeUInt16LE(1,2)
header.writeUInt16LE(sizes.length,4)
let offset=header.length
const icons=sizes.map((n,i)=>{
 const data=Buffer.alloc(40+n*n*4+Math.ceil(n/32)*4*n)
 data.writeUInt32LE(40); data.writeUInt32LE(n,4); data.writeUInt32LE(n*2,8)
 data.writeUInt16LE(1,12); data.writeUInt16LE(32,14)
 for(let y=0;y<n;y++) for(let x=0;x<n;x++){
   const ch=pattern[15-Math.floor(16*y/n)][Math.floor(16*x/n)]
   data.writeUInt32LE(colors[ch]||0,40+4*(y*n+x))
   if(!colors[ch]) data[40+n*n*4+y*Math.ceil(n/32)*4+(x>>3)] |= 128>>(x%8)
 }
 const p=6+i*16
 header[p]=header[p+1]=n%256
 header.writeUInt16LE(1,p+4); header.writeUInt16LE(32,p+6)
 header.writeUInt32LE(data.length,p+8); header.writeUInt32LE(offset,p+12)
 offset+=data.length
 return data
})
fs.writeFileSync('app/star.ico',Buffer.concat([header,...icons]))
