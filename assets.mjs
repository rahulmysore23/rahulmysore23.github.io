import fs from 'node:fs'
import sharp from 'sharp'
import {createHash} from 'node:crypto'

export async function assets(){
  const cache='.asset-cache'
  fs.mkdirSync(cache,{recursive:true})
  const sizes=new Map()
  for(const file of fs.readdirSync('public',{recursive:true})){
    if(!/\.(png|jpeg|jpg)$/i.test(file)) continue
    const input=fs.readFileSync('public/'+file)
    const width=file.startsWith('stickers/')?224:file==='profile.jpg'?820:file==='studio.png'?1500:1920
    const key=createHash('sha256').update(input).update('webp-86-'+width).digest('hex')
    const path=cache+'/'+key+'.webp'
    if(!fs.existsSync(path))await sharp(input).rotate().resize({width,withoutEnlargement:true}).webp({quality:86}).toFile(path)
    const info=await sharp(path).metadata()
    const useWebp=fs.statSync(path).size<input.length || file==='profile.jpg'
    const src='/'+file+(useWebp?'.webp':'')
    if(useWebp) fs.copyFileSync(path,'dist'+src)
    const {height,width:w}=useWebp?info:await sharp(input).metadata()
    sizes.set('/'+file,{src,w,height})
  }
  const rewrite=html=>html.replace(/<img\b[^>]*>/g,tag=>{
    const path=tag.match(/\bsrc="([^"]+)"/)?.[1]
    const size=sizes.get(path)
    if(!size)return tag
    const attrs=tag.includes('width=')?'':` width="${size.w}" height="${size.height}"`
    const lazy=path.startsWith('/images/')&&!tag.includes('loading=')?' loading="lazy"':''
    return tag.replace('src="'+path+'"','src="'+size.src+'"'+attrs+lazy+' decoding="async"')
  })
  const cover=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#1e1e2e"/>
  <g font-family="DejaVu Sans Mono"><text x="86" y="155" fill="#a6e3a1" font-size="36">rahul@linux ~ $ whoami</text>
  <text x="80" y="346" fill="#cdd6f4" font-family="DejaVu Sans" font-size="122" font-weight="bold">Rahul Mysore</text>
  <text x="90" y="484" font-size="42" fill="#cba6f7">Code, music, and everything in between.</text></g></svg>`)
  await sharp(cover).png().toFile('dist/share.png')
  return {rewrite,sizes}
}
