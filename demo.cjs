// Offline harness for the two JavaScript nodes in the accompanying workflow.
// Run only with the reviewed workflow from this repository.
const assert = require('node:assert/strict');
const {nodes} = require('./Zayis_Lead_Finder_n8n.json');
const code = name => nodes.find(node => node.name === name).parameters.jsCode;
const build = new Function('$input', code('Build Search Queries'));
const score = new Function('$input', '$', code('Verify County, Dedupe & Score'));
const plan = json => build({first: () => ({json})});
const all = plan({});
const agencies = plan({County:'Fulton', 'Business types':['Insurance agencies']});
assert.equal(all.length,714);
assert.equal(agencies.length,15);
assert.ok(agencies.every(q => q.json.county === 'Fulton' && q.json.niche === 'Insurance agencies'));
function sample(id, county, fields = {}) {
  return {id, displayName:{text:id}, businessStatus:'OPERATIONAL',
    addressComponents:[{types:['administrative_area_level_2'],longText:county+' County'}],
    ...fields};
}
const agency = sample('Example A','Fulton',{nationalPhoneNumber:'555-0100',userRatingCount:22,rating:4.1});
const places = [agency,agency,sample('Example B','Fulton',{userRatingCount:120,websiteUri:'https://example.org'}),
  sample('Outside territory','Clayton'),sample('Closed','Fulton',{businessStatus:'CLOSED_PERMANENTLY'})];
const results = score({all:()=>[{json:{places}}]},()=>({all:()=>agencies.slice(0,1)}));
const summary = results.map(({json:r})=>[r['Business Name'],r['Lead Score'],r.Tier]);
assert.deepEqual(summary,[['Example A',80,'Hot'],['Example B',30,'Cool']]);
console.log('Full plan:',all.length,'| Fulton insurance queries:',agencies.length);
console.table(summary);
