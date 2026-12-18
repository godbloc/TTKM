'use strict';
// SDK-owned, explicit allowlist. No runtime reflection or evaluation of graph code.
const obj=(properties={},required=[],additionalProperties=false)=>({type:'object',properties,required,additionalProperties});
const str=(maxLength=160)=>({type:'string',minLength:1,maxLength});
const en=(...values)=>({type:'string',enum:values});
const int=(minimum,maximum)=>({type:'integer',minimum,maximum});
const num=(minimum=0,maximum=Number.MAX_SAFE_INTEGER)=>({type:'number',minimum,maximum});
const arr=(items,minItems=0,maxItems=10000)=>({type:'array',items,minItems,maxItems});
const ref=name=>({$ref:'#/$defs/'+name});
const optional=(schema,defaultValue)=>({...schema,default:defaultValue});
const anyObj=obj({},[],true);
const birthDate={type:'string',format:'date',pattern:'^\\d{4}-\\d{2}-\\d{2}$'};
const clock={type:'string',format:'date-time',pattern:'^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z$'};
const seed=int(0,4294967295), layer=int(0,60), level=int(1,120), gender=en('nam','nu'), side=en('VONG','CHAN');
const elementMap=obj(Object.fromEntries(['Kim','Mộc','Thủy','Hỏa','Thổ'].map(k=>[k,num()])),['Kim','Mộc','Thủy','Hỏa','Thổ']);
const gameStats=obj({...Object.fromEntries(['HP','MP','ATK','DMG','AVD','CRT','Stamina','SPRecovery','SustainedAPS'].map(k=>[k,num()])),EATK:elementMap,ERES:elementMap,effectiveResistance:elementMap},['HP','MP','ATK','DMG','AVD','CRT','Stamina','SPRecovery','SustainedAPS','EATK','ERES','effectiveResistance'],true);
const defs={
  CharacterState:obj({identity:obj({id:str(100),name:str(160),birthDate,gender},['id','name','birthDate','gender'],true),mind:anyObj,spirit:anyObj,cultivationLevel:layer},['identity','mind','spirit','cultivationLevel'],true),
  CharacterInput:obj({name:str(160),birthDate,gender,birthTime:{type:['string','null'],pattern:'^([01]\\d|2[0-3]):[0-5]\\d$',maxLength:5}},['name','birthDate','gender']),
  BaseStats:obj(Object.fromEntries(['HP','MP','STR','VIT','DEF','INT','DEX','SP'].map(x=>[x,num()])),['HP','MP','STR','VIT','DEF','INT','DEX','SP'],true),
  RuntimeStats:gameStats,
  CombatStats:anyObj,
  Astro:anyObj,
  Elements:anyObj,
  SkillProfile:anyObj,
  SkillList:arr(anyObj),
  EffectSet:anyObj,
  CharacterList:arr(ref('CharacterState')),
  TrialFighter:anyObj,
  TrialPool:arr(ref('TrialFighter'),0,500),
  KoanRequirements:arr(obj({koanId:int(1,30),outcome:en('C','V')},['koanId'],false),4,4),
  BalanceMode:en('natural','balanced'),
  Context:obj({now:clock,seed,id:str(100)},['now','seed']),
};
const state=ref('CharacterState'),profile=ref('SkillProfile'),stats=ref('BaseStats'),balance=ref('BalanceMode');
const p=(schema,label,opts={})=>({schema,label,...opts});
const out=(schema,label,pointer='')=>p(schema,label,{pointer});
const root=(schema,label='Kết quả')=>({result:out(schema,label)});
const stateOut={state:out(state,'Trạng thái mới')};
const stateIn={state:p(state,'Trạng thái nhân vật')};
const charIn={input:p(ref('CharacterInput'),'Thông tin nhân vật')};
const exampleChar={name:'Lý An',birthDate:'0600-01-01',gender:'nu'};
const catalog=[];
function add(category,key,engine,title,description,inputs,outputs,bindings,options={}){
  const {example=null,effect='read-only',requiresId=false,domainGuard=false}=options;
  catalog.push({id:'ttkm.'+category+'.'+key,version:1,category,title,description,engineFunction:engine,effect,domainGuard,
    context:{required:['now','seed',...(requiresId?['id']:[])],schema:ref('Context')},
    inputs:Object.entries(inputs).map(([id,v])=>({id,direction:'input',required:!Object.hasOwn(v.schema,'default')&&!v.optional,...v})),
    outputs:Object.entries(outputs).map(([id,v])=>({id,direction:'output',required:!v.optional,...v})),
    bindings,example});
}
const byObject={object:true}, noArgs=[];
const singleState=['state'];
const candidate={effect:'candidate-state'};
add('character','calculate','calculate','Tính chỉ số','Tính thiên mệnh, Bát Đồ và tăng trưởng theo thông số mô phỏng.',{
 birthDate:p(optional(birthDate,'2006-08-15'),'Ngày sinh'),gender:p(optional(gender,'nu'),'Giới tính'),layer:p(optional(layer,0),'Tầng'),level:p(optional(level,1),'Level'),points:p(optional(arr(int(0,30),8,8),Array(8).fill(0)),'8 điểm Hoán Mạch'),minute:p(optional(int(0,1439),720),'Phút trong ngày')
},{...root(anyObj),stats:out(stats,'Bát Đồ','/growth/stats'),astro:out(ref('Astro'),'Thiên mệnh','/astro'),elements:out(ref('Elements'),'Ngũ hành','/elements'),tuViRequirement:out(num(),'Tu vi cần','/tuViRequirement')},byObject,{example:{birthDate:'2000-01-01',gender:'nam',level:24,layer:10}});
add('catalog','masters','masters','Dữ liệu gốc','Danh mục kỹ thuật của Engine.',{},root(anyObj),noArgs,{example:{}});
add('character','snapshot','snapshot','Chỉ số hiện tại','Tính trạng thái và chỉ số hiện hành mà không thay đổi dữ liệu.',{...stateIn,previewLevel:p({...layer, type:['integer','null'],default:null},'Tầng mô phỏng'),previewTier:p({...int(1,10),type:['integer','null'],default:null},'Cấp bàn mô phỏng'),balanceMode:p({...balance, type:['string','null'],enum:['natural','balanced',null],default:null},'Chế độ cân bằng')},{...root(anyObj),stats:out(stats,'Bát Đồ','/growth/stats'),astro:out(ref('Astro'),'Thiên mệnh','/astro'),elements:out(ref('Elements'),'Ngũ hành','/elements')},byObject);
add('character','destinyPreview','destinyPreview','Xem trước Tam Nguyên','Tính trước thiên mệnh theo thời gian trong context.',{...charIn,balanceMode:p(optional(balance,'balanced'),'Cân bằng')},{...root(anyObj),astro:out(ref('Astro'),'Thiên mệnh','/astro'),destiny:out(anyObj,'Tam Nguyên','/destiny')},[{merge:['input','balanceMode']},'$now'],{example:{input:exampleChar}});
add('character','create','createCharacter','Khởi tạo nhân vật','Trả về hồ sơ ứng viên; không lưu và không cấp ID tự động.',{...charIn,mode:p(optional(en('player','draft'),'player'),'Chế độ')},{state:out(state,'Trạng thái nhân vật','/state'),profile:out(anyObj,'Hồ sơ bao bọc')},['input','$now','mode'],{...candidate,requiresId:true,example:{input:exampleChar}});
add('character','validate','validateProfile','Kiểm tra hồ sơ','Xác thực và chuẩn hóa trạng thái theo Engine.',stateIn,stateOut,singleState,candidate);
add('spirit','action','spiritAction','Hành động tâm tính','Mô phỏng hành động và trả trạng thái ứng viên.',{...stateIn,actionId:p(en('KILL_TARGET','BREAK_GUARD','ACTIVATE_SAT_YI','ENDURE_PRESSURE','AID_AND_KEEP_WORD','STEALTH_AND_EXPLOIT_GAP','FLIP_DEAL_OR_DECOY','DECODE_RULE_OR_CLARIFY','OUTBURST_UNDER_SURROUND','SETTLE_GRUDGE_TARGET'),'Hành động'),balanceMode:p({...balance,type:['string','null'],enum:['natural','balanced',null],default:null},'Cân bằng')},{state:out(state,'Trạng thái mới','/state'),impact:out(anyObj,'Ảnh hưởng','/impact')},byObject,candidate);
add('journey','entry','entryContext','Bối cảnh nhập thế','Tính bối cảnh nhập thế của nhân vật.',stateIn,root(anyObj),singleState);
add('journey','calculate','journey','Hành trình','Tính vận trình, chỉ số runtime, chiến đấu và kỹ năng.',{...stateIn,links:p(optional(arr(obj({status:str(40),causeId:{type:['string','integer']},pairId:int(1,30),side,strength:num()},['status','causeId','pairId','side','strength'],true),0,1000),[]),'Liên kết nhân quả'),worldMinute:p(int(0,Number.MAX_SAFE_INTEGER),'Phút thế giới',{optional:true}),transitionMatrix:p(arr(arr(num(0,1),30,30),30,30),'Ma trận chuyển tiếp',{optional:true})},{...root(anyObj),runtimeStats:out(ref('RuntimeStats'),'Chỉ số game','/runtimeStats'),combatStats:out(ref('CombatStats'),'Chỉ số chiến đấu','/combatStats'),skills:out(ref('SkillList'),'Kỹ năng sử dụng','/skills'),effects:out(ref('EffectSet'),'Hiệu ứng','/cultivationEffects')},byObject);
add('journey','responses','entryResponses','Danh sách nhập thế','60 đáp ứng của tượng.',{},root(arr(anyObj,60,60)),noArgs,{example:{}});
add('koan','resolve','koanResolve','Giải công án','Đắc quả một công án; Engine kiểm tra điều kiện.',{...stateIn,koanId:p(int(1,30),'ID công án'),side:p(side,'Ngã')},stateOut,['state','koanId','side'],{...candidate,domainGuard:true});
add('huyen','forms','hiddenForms','28 thức','Tính danh sách thức và các đường lĩnh hội.',stateIn,root(arr(anyObj,28,28)),singleState);
add('koan','inspect','koanInspect','Kiểm tra công án','Tính tiến độ công án và huyền công.',stateIn,{...root(anyObj),koan:out(anyObj,'Công án','/koan'),forms:out(arr(anyObj),'Huyền công','/forms')},singleState);
add('cultivation','effects','cultivationEffects','Diệu dụng công pháp','Tổng hợp hiệu ứng tầng công pháp.',stateIn,root(ref('EffectSet')),singleState);
add('cultivation','effectRegistry','cultivationEffectRegistry','Danh mục diệu dụng','Danh mục hiệu ứng công pháp.',{},root(anyObj),noArgs,{example:{}});
add('celestial','registry','celestialRegistry','Danh mục thiên cơ','Danh mục nhiệm vụ thiên cơ.',{},root(anyObj),noArgs,{example:{}});
add('celestial','inspect','celestialInspect','Tiến độ thiên cơ','Kiểm tra điều kiện và tiến độ thiên cơ.',stateIn,root(arr(anyObj)),singleState);
add('cultivation','recover','recoverSimulator','Mô phỏng hồi phục','Đầy tu vi trong trạng thái mô phỏng, không phải hành động live.',stateIn,stateOut,singleState,candidate);
add('cultivation','sudden','sudden','Đốn ngộ','Ứng viên đốn ngộ tầng kế tiếp, cần đủ điều kiện.',{...stateIn,layer:p(int(1,60),'Tầng đích')},stateOut,['state','layer'],{...candidate,domainGuard:true});
add('skill','validateProfile','validateSkillProfile','Kiểm tra profile kỹ năng','Kiểm tra tham số cân bằng kỹ năng theo Engine.',{overrides:p(profile,'Profile')},root(profile),['overrides'],{example:{overrides:{}}});
add('skill','registry','skillRegistry','Danh sách kỹ năng','Tính roster kỹ năng với profile tùy chọn.',{overrides:p(optional(profile,{}),'Profile')},root(ref('SkillList')),['overrides'],{example:{}});
add('combat','trialPool','trialPool','Tạo đấu thủ mô phỏng','Sinh tập đấu thủ thử nghiệm. SDK giới hạn mỗi lần 30 đấu thủ.',{count:p(optional(int(1,30),2),'Số lượng'),minLevel:p(optional(level,1),'Level tối thiểu'),maxLevel:p(optional(level,120),'Level tối đa'),mode:p(optional(en('random','specialist'),'random'),'Chế độ'),school:p(optional({...str(80),minLength:0},''),'Môn phái')},root(ref('TrialPool')),{object:true,seed:true},{example:{count:2,minLevel:10,maxLevel:15}});
add('skill','transition','skillTransition','Chuyển trạng thái kỹ năng','Kiểm tra thay đổi kỹ năng giữa hai hồ sơ; Engine kiểm tra điều kiện.',{previous:p(state,'Trạng thái trước'),next:p(state,'Trạng thái đề xuất')},stateOut,['previous','next'],{...candidate,domainGuard:true});
add('skill','inspect','skillInspect','Kiểm tra kỹ năng','Danh sách và điều kiện sử dụng kỹ năng.',stateIn,root(ref('SkillList')),singleState);
add('combat','trial','trial','Thí luyện','Mô phỏng hai nhân vật, tối đa 30 vòng. Không gọi addon.',{left:p(state,'Nhân vật trái'),right:p(state,'Nhân vật phải'),maxRounds:p(optional(int(1,30),10),'Số vòng'),skillProfile:p(profile,'Profile kỹ năng',{optional:true})},{...root(anyObj),rounds:out(int(0,30),'Số vòng','/rounds'),winner:out({type:['integer','null'],enum:[0,1,null]},'Bên thắng (0 trái, 1 phải)','/winner'),logs:out(arr(anyObj),'Nhật ký','/logs')},['left','right',{options:['maxRounds','skillProfile'],seed:true}],{domainGuard:true});
add('combat','resolveElementalDamage','resolveElementalDamage','Sát thương ngũ hành','Tách sát thương, phản lại và hấp thụ.',{P:p(num(),'Công'),A:p(num(),'Hấp thụ'),R:p(num(),'Phản xạ')},{damage:out(num(),'Sát thương','/damage'),reflect:out(num(),'Phản xạ','/reflect'),absorbed:out(num(),'Hấp thụ','/absorbed')},['P','A','R'],{example:{P:100,A:20,R:10}});
add('combat','resolveElementalHit','resolveElementalHit','Đòn đánh ngũ hành','Tính đòn đánh và tiêu hao nội lực.',{P:p(num(),'Công'),A:p(num(),'Hấp thụ'),R:p(num(),'Phản xạ'),defenderMP:p(num(),'MP phòng thủ'),attackerMP:p(num(),'MP công'),castCost:p(optional(num(),0),'MP cần')},{cast:out({type:'boolean'},'Thi triển','/cast'),damage:out(num(),'Sát thương','/damage'),reflect:out(num(),'Phản xạ','/reflect'),absorbed:out(num(),'Hấp thụ','/absorbed'),attackerMPCost:out(num(),'MP công mất','/attackerMPCost'),defenderMPCost:out(num(),'MP thủ mất','/defenderMPCost'),effectiveR:p(num(),'Phản xạ hiệu dụng',{pointer:'/effectiveR',optional:true})},byObject,{example:{P:100,A:20,R:10,defenderMP:60,attackerMP:50,castCost:5}});
add('huyen','resonance','huyenResonance','Cộng hưởng huyền công','Tính cộng hưởng bốn công án phân biệt theo thức.',{requirements:p(ref('KoanRequirements'),'Bốn công án'),formId:p(int(1,28),'ID thức')},{...root(anyObj),valid:out({type:'boolean'},'Hợp lệ','/valid')},['requirements','formId'],{example:{requirements:[1,2,3,4].map(koanId=>({koanId})),formId:1},domainGuard:true});
for(const [key,engine,title] of [['cancel','cancelHuyen','Hủy lĩnh hội'],['claim','claimHuyen','Lĩnh hội']])add('huyen',key,engine,title,'Tính trạng thái ứng viên; điều kiện và chữ ký do Engine xác thực.',{...stateIn,formId:p(int(1,28),'ID thức'),signature:p(str(256),'Chữ ký cục')},stateOut,['state','formId','signature'],{...candidate,domainGuard:true});
module.exports={defs,catalog,obj};
