// Publish only generated static files to the existing GitHub Pages directory.
import fs from 'node:fs'
const domain=fs.readFileSync('docs/CNAME','utf8')
fs.rmSync('docs',{recursive:true,force:true})
fs.cpSync('dist','docs',{recursive:true})
fs.writeFileSync('docs/CNAME',domain)
fs.writeFileSync('docs/.nojekyll','')
fs.writeFileSync('docs/site.js','globalThis.staticSnapshot=true;\n'+fs.readFileSync('dist/site.js','utf8'))
