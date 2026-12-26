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
for (const js of ['dress.js','fabric.js']) new Function(read(js))
new Function(html.split('<script>').pop().split('</script>')[0])
JSON.parse(html.split('application/ld+json">')[1].split('</script>')[0])
console.log('Boutique static files verified')
if (process.argv.includes('--output')) {
  const out = path.join(__dirname, 'dist')
  if (!process.env.VERCEL) throw Error('Output only runs in Vercel build environment')
  fs.cpSync(root, out, { recursive: true })
}
