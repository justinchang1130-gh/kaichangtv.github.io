// Only repository code runs in the VM. Treat every field from the public form as data.
const fs=require('node:fs'), vm=require('node:vm')
const api={}
vm.runInNewContext(fs.readFileSync('google/Registration.gs','utf8'),api)
const source=JSON.parse(fs.readFileSync(0,'utf8'))
const classes=source?.[0]?api.schedule_(source[0],source[1],Date.now()):[]
if(source&&!source[1].length&&classes.some(c=>!c.sold))throw Error('Missing checkboxes')
for(const item of classes){item.sold=item.listed;delete item.listed;delete item.value}
fs.writeFileSync('docs/class-feed.json',JSON.stringify({closed:!source,classes,announcement:source?.[2]},null,2)+'\n')
