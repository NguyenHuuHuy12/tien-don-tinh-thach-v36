const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(__dirname);
let d={mode:{value:'cases'},idx:{value:1}};
const ctx={document:{getElementById:k=>d[k]??={}}};
vm.runInNewContext(fs.readFileSync('Elysion9_339.html','utf8').split('<script>')[1].split('</script>')[0],ctx);
let hits=0;
for(const [m,n] of [['cases',339],['classic',339],['singles',48]]){
 d.mode.value=m;ctx.reset();
 for(let i=1;i<=n;i++){ctx.show(i);assert(d.result.innerHTML.includes('PASS'));assert(!d.result.innerHTML.includes('undefined'));hits++}
}
console.log(hits+' display checks passed')
