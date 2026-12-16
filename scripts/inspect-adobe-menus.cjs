'use strict';
// Parses PDF scripts as data. It never evaluates scripts or exports rule/menu prose.
const fs=require('node:fs'),crypto=require('node:crypto'),acorn=require('acorn');
function inspect(modules){
 return modules.map(({name,script})=>{
  const result={name,sha256:crypto.createHash('sha256').update(script).digest('hex'),functions:[],controls:[],menus:[],parseError:null};let ast;
  try{ast=acorn.parse(script,{ecmaVersion:2020,locations:true,allowReserved:true,allowReturnOutsideFunction:true});}catch(error){result.parseError={line:error.loc?.line||null,message:'Source syntax could not be statically expanded.'};return result;}
  function walk(node,owner=null){
   if(!node||typeof node!=='object')return;
   if(node.type==='FunctionDeclaration'&&node.id){owner={name:node.id.name,line:node.loc.start.line,endLine:node.loc.end.line,calls:[]};result.functions.push(owner);}
   if(node.type==='CallExpression'&&owner){const callee=node.callee.name||(node.callee.type==='MemberExpression'&&!node.callee.computed?node.callee.property.name:null);if(callee&&!owner.calls.includes(callee))owner.calls.push(callee);}
   if(node.type==='Property'){
    const key=node.key.name??node.key.value;
    if(key==='cReturn'||key==='item_id'){
     const value=node.value.type==='Literal'&&typeof node.value.value==='string'?node.value.value:null;
     (key==='cReturn'?result.menus:result.controls).push({owner:owner?.name||null,line:node.loc.start.line,staticId:value,expression:node.value.type});
    }
   }
   for(const [key,value]of Object.entries(node))if(!['loc','start','end'].includes(key)){if(Array.isArray(value))value.forEach(v=>walk(v,owner));else if(value&&typeof value==='object')walk(value,owner);}
  }
  walk(ast);return result;
 });
}
if(require.main===module){const [input,output]=process.argv.slice(2);if(!input||!output)throw Error('Provide private input JSON and metadata output JSON paths.');const result={format:1,scope:'Static function/control/operation IDs only. No script evaluation, rule prose, labels or filled values. Dynamic expressions remain unexpanded.',modules:inspect(JSON.parse(fs.readFileSync(input,'utf8')).modules)};fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({modules:result.modules.length,parseFailures:result.modules.filter(m=>m.parseError).length,functions:result.modules.flatMap(m=>m.functions).length,menuExpressions:result.modules.flatMap(m=>m.menus).length,controlExpressions:result.modules.flatMap(m=>m.controls).length}));}
module.exports={inspect};
