const fs = require('node:fs')
const path = require('node:path')
const root = path.join(__dirname,'boutique')
const read = file => fs.readFileSync(path.join(root,file),'utf8')
const html = read('index.html')
const auth = read('BingSiteAuth.xml').match(/<user>([^<]+)<\/user>/)[1]
if (!html.includes('name="msvalidate.01" content="' + auth + '"')) throw Error('Bing validation mismatch')
for (const match of html.matchAll(/(?:src|poster|href)="([^"#:/?]+\.[a-z0-9]+)"/gi)) {
  if(!fs.statSync(path.join(root,match[1])).size) throw Error(match[1])
}
for (const js of ['dress.js']) new Function(read(js))
new Function(html.split('<script>').pop().split('</script>')[0])
JSON.parse(html.split('application/ld+json">')[1].split('</script>')[0])
for(const f of ['blouse','dress','chaniya','bridal'])for(const ext of ['mp4','webp']) fs.statSync(path.join(root,f+'.'+ext))
for(const f of ['blue','ruby','green','violet','yellow']) fs.statSync(path.join(root,f+'-look.webp'))
for(const f of ['index.html','tailor-dress-material-nadiad.html','dress.js']){
  if(/[\u0a80-\u0aff]/.test(read(f))) throw Error('English-only check failed '+f)
}
console.log('Boutique static files verified')
if (process.argv.includes('--output')) {
  const out = path.join(__dirname, 'dist')
  if (!process.env.VERCEL) throw Error('Output only runs in Vercel build environment')
  fs.cpSync(root, out, { recursive: true })
}

for(const file of fs.readdirSync(root).filter(n=>n.endsWith('.html'))){
  const page=read(file)
  const url='https://krishnanadiad.vercel.app/'+(file==='index.html'?'':file)
  if(!page.includes('rel="canonical" href="'+url+'"')||!read('sitemap.xml').includes('<loc>'+url+'</loc>')) throw Error('Canonical or sitemap mismatch: '+file)
  if(!page.includes('08:00-21:00')||!page.includes('8 AM')||!page.includes('9 PM')||!page.includes('src="analytics.js"')||page.includes('href="index.html')) throw Error('Inconsistent shop page: '+file)
  JSON.parse(page.split('application/ld+json">')[1].split('</script>')[0])
}
