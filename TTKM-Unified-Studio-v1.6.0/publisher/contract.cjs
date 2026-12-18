'use strict';
const sdk=require('../engine/packages/sdk'),world=require('../engine/packages/world');
const apis=['world/info','world/catalog','world/demo','world/list','world/draft','world/runtime','world/event','world/compile','world/draft/save','world/deploy','world/enqueue','world/step','world/start','world/pause','platform/info','platform/projects','platform/graphs','platform/graph','platform/project/create','simulation/run','world/building/read','world/building/example','world/building/save','world/building/deploy','world/legacy/import','world/entities','world/domains'];
function contract(){const c=sdk.nodeCatalog();return {publisher:1,sdkVersion:c.sdkVersion,sdkCatalogHash:c.catalogHash,worldVersion:world.version,platformVersion:require('../engine/packages/platform/package.json').version}}
function validate(m){const c=contract();if(!m||Object.keys(c).some(k=>m[k]!==c[k])||Object.keys(m).length!==Object.keys(c).length)throw Error('SDK/World/Platform contract differs; rebuild module from this SDK');return c}
module.exports={contract,validate,apis};
