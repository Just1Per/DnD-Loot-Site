'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8')),meta=read('data/adobe-pages/optional-ability.json'),page=read('data/adobe-pages/page-1.json'),inventory=read('docs/adobe-inventory/inventory.json');
const sourceRect=name=>{const r=inventory.widgets.find(w=>w.location==='page-1'&&w.field===name).rect;return[r[0],page.height-r[3],r[2],page.height-r[1]];};
test('optional frame and six controls match pinned source positions and contain metadata only',()=>{
 assert.deepEqual(page.optionalAbility,meta);assert.equal(meta.fields.length,6);const known=[inventory.sourceSha256,read('docs/adobe-inventory/populated-reference.json').sourceSha256];assert.ok(known.includes(meta.sourceSha256));
 for(const field of meta.fields){assert.deepEqual(Object.keys(field).sort(),['id','label','kind','rect','fontSize','printable'].sort());const expected=sourceRect(field.id);for(let i=0;i<4;i++)assert.ok(Math.abs(field.rect[i]-expected[i])<0.005,field.id);}
 const expected=sourceRect('Image.HoS');for(let i=0;i<4;i++)assert.ok(Math.abs(meta.artwork.rect[i]-expected[i])<0.005);
 const art=fs.readFileSync(path.join(root,'data/adobe-pages',meta.artwork.asset));assert.equal(art.subarray(0,4).toString(),'RIFF');assert.equal(art.subarray(8,12).toString(),'WEBP');assert.ok(art.length<100000);
});
test('alternate senses/passive fields are inside the frame and primary six-score metadata remains unchanged',()=>{
 for(const [id,rect]of Object.entries(meta.replacements)){assert.ok(page.fields.some(f=>f.id===id));assert.ok(rect[0]>meta.artwork.rect[0]);assert.ok(rect[2]<=meta.artwork.rect[2]);assert.ok(rect[1]>=meta.artwork.rect[1]);assert.ok(rect[3]<=meta.artwork.rect[3]);}
 assert.equal(page.fields.some(f=>f.id==='HoS'),false);assert.equal(read('data/adobe-pages/pages.json').pages.find(p=>p.id==='page-1').fields,page.fields.length);
});
