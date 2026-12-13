// usage: node test_js_harness.js '<spec json>' <codefile>  -> prints worker messages
const vm=require('vm'),fs=require('fs');const msgs=[];
const ctx={postMessage:m=>msgs.push(m),performance,console:{log(){}},Math,JSON,Array,Object,Number,String,Set,Map,Error,ArrayBuffer};ctx.self=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname+'/harness.js','utf8'),ctx);
const spec=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const code=fs.readFileSync(process.argv[3],'utf8');
ctx.onmessage({data:{kind:'tests',spec,code}});console.log(JSON.stringify(msgs));
