import * as THREE from 'three';

const $ = (id) => document.getElementById(id);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const fmt = (n) => Math.round(n).toLocaleString('ko-KR');

// 밸런스 수치는 프로토타입용 기준값이며 추후 조정할 수 있다.
const SHIPS = [
  {id:'caravel',name:'케러벨',tier:1,desc:'작고 빠른 초기 탐험선',speed:25,cargo:450,armor:12,hp:650,shipDamage:58,crewDamage:48,ammo:22,crew:28,length:12,width:4.0,mast:9,cost:500},
  {id:'carrack',name:'캐럭',tier:2,desc:'장거리 항해와 화물 수송에 적합한 함선',speed:22,cargo:850,armor:20,hp:900,shipDamage:68,crewDamage:55,ammo:28,crew:38,length:14,width:4.6,mast:10,cost:900},
  {id:'fluyt',name:'플류트',tier:3,desc:'화물 운송에 특화된 교역선',speed:24,cargo:1250,armor:14,hp:850,shipDamage:52,crewDamage:43,ammo:20,crew:30,length:15,width:4.7,mast:10,cost:1200},
  {id:'galleon',name:'갤리온',tier:4,desc:'화력과 적재량의 균형이 좋은 전투선',speed:21,cargo:1000,armor:32,hp:1200,shipDamage:90,crewDamage:70,ammo:36,crew:52,length:17,width:5.3,mast:12,cost:2200},
  {id:'frigate',name:'프리깃',tier:5,desc:'기동력이 뛰어난 다목적 군함',speed:29,cargo:780,armor:30,hp:1250,shipDamage:105,crewDamage:82,ammo:40,crew:58,length:18,width:5.4,mast:13,cost:3000},
  {id:'ship-of-line',name:'전열함',tier:6,desc:'정면 화력과 장갑을 중시한 대형 군함',speed:18,cargo:1150,armor:58,hp:1900,shipDamage:155,crewDamage:100,ammo:54,crew:82,length:22,width:6.6,mast:15,cost:5200},
  {id:'super-frigate',name:'슈퍼 프리깃',tier:7,desc:'프리깃의 기동성과 대형 함포를 결합한 함선',speed:27,cargo:1050,armor:48,hp:1800,shipDamage:175,crewDamage:120,ammo:58,crew:78,length:23,width:6.8,mast:16,cost:7600},
  {id:'man-of-war',name:'맨 오브 워',tier:8,desc:'압도적인 포문과 방어력을 가진 군함',speed:16,cargo:1450,armor:78,hp:2700,shipDamage:225,crewDamage:145,ammo:72,crew:112,length:27,width:8.0,mast:18,cost:11000},
  {id:'windjammer',name:'원드재머',tier:9,desc:'거대한 선체와 적재 능력을 갖춘 범선',speed:20,cargo:2600,armor:62,hp:3000,shipDamage:195,crewDamage:135,ammo:68,crew:100,length:28,width:8.4,mast:19,cost:15000},
  {id:'gods-servant',name:'신의 하수인',tier:10,desc:'윈드재머의 1.5배 크기. 항해사 3명을 태우는 특별 함선',speed:19,cargo:3900,armor:110,hp:5200,shipDamage:330,crewDamage:220,ammo:108,crew:180,length:42,width:12.6,mast:28.5,cost:0,slots:3,special:true},
  {id:'turtle',name:'거북선',tier:'특수',desc:'높은 장갑을 갖춘 한국식 돌격 전투함',speed:18,cargo:520,armor:92,hp:2500,shipDamage:165,crewDamage:150,ammo:48,crew:75,length:14,width:6.2,mast:7,cost:6500,slots:1,special:true},
  {id:'panokseon',name:'판옥선',tier:'특수',desc:'화력과 승선 인원을 활용하는 한국식 전투함',speed:20,cargo:760,armor:66,hp:2200,shipDamage:180,crewDamage:175,ammo:56,crew:96,length:18,width:7.8,mast:11,cost:7200,slots:1,special:true}
];

const NAVIGATORS = [
  {name:'이순신',origin:'역사 인물',role:'조선 수군 지휘관',skills:[['학익진','넓은 범위의 집중 포격','broadside',3],['철갑 수비','받는 피해 감소','armor',8],['필사즉생','내구도 일부 회복','repair',.24]],passive:['수군의 결의','장갑 +12','armor',12]},
  {name:'정화',origin:'역사 인물',role:'명나라 대항해가',skills:[['대원정','항해속도 증가','speed',1.35],['보급 정비','화약 보충','ammo',10],['원정 함대','대인 화력 강화','damage',1.25]],passive:['보급의 달인','화약 최대량 +8','ammo',8]},
  {name:'프랜시스 드레이크',origin:'역사 인물',role:'영국 사략선장',skills:[['기습 포격','강화 포탄 발사','broadside',3],['약탈 항로','항해속도 증가','speed',1.3],['노련한 포술','대함 화력 강화','damage',1.3]],passive:['사략선의 노련함','재장전 속도 증가','reload',.12]},
  {name:'호레이쇼 넬슨',origin:'역사 인물',role:'영국 해군 제독',skills:[['전열 돌파','강력한 집중 포격','broadside',4],['전투 지휘','대함 화력 강화','damage',1.35],['전열 재정비','내구도 회복','repair',.2]],passive:['전술적 우위','대함 화력 +8%','damage',.08]},
  {name:'정이상',origin:'역사 인물',role:'청나라 해적 연맹 지도자',skills:[['붉은 깃발','대인 화력 강화','damage',1.28],['함대 결집','선원 회복','crew',12],['포위 전술','적 포격 약화','suppress',.65]],passive:['연맹의 통솔','선원 최대 인원 +8','crew',8]},
  {name:'그레이스 오말리',origin:'역사 인물',role:'아일랜드 해상 지도자',skills:[['폭풍 항해','항해속도 증가','speed',1.4],['연안 기습','강화 포격','broadside',2],['선원 독려','선원 회복','crew',10]],passive:['거친 바다의 여왕','항해속도 +6%','speed',.06]},
  {name:'앤 보니',origin:'역사 인물',role:'해적',skills:[['쌍권총 사격','대인 화력 강화','damage',1.35],['과감한 돌격','강화 포격','broadside',2],['전리품 수리','내구도 회복','repair',.16]],passive:['대담한 기습','대인 화력 +10%','crewDamage',.1]},
  {name:'메리 리드',origin:'역사 인물',role:'해적',skills:[['검의 맹세','선원 회복','crew',10],['근접 제압','적 포격 약화','suppress',.7],['침착한 조준','강화 포격','broadside',2]],passive:['전투의 집중','대인 화력 +8%','crewDamage',.08]},
  {name:'에드워드 티치',origin:'역사 인물',role:'검은수염으로 알려진 해적',skills:[['검은 연기','적 포격 약화','suppress',.55],['공포의 일제사격','강화 포격','broadside',4],['전리품 보수','내구도 회복','repair',.18]],passive:['공포의 악명','대인 화력 +12%','crewDamage',.12]},
  {name:'바솔로뮤 로버츠',origin:'역사 인물',role:'해적 선장',skills:[['검은 깃발','대함 화력 강화','damage',1.32],['쾌속 추격','항해속도 증가','speed',1.32],['탄약 분배','화약 보충','ammo',8]],passive:['빠른 추격','항해속도 +5%','speed',.05]},
  {name:'헨리 모건',origin:'역사 인물',role:'사략선장',skills:[['상륙 준비','선원 회복','crew',14],['요새 제압','강화 포격','broadside',3],['전리품 수리','내구도 회복','repair',.2]],passive:['약탈자의 경험','화물 적재 효율 +8%','cargo',.08]},
  {name:'윌리엄 키드',origin:'역사 인물',role:'사략선장',skills:[['정밀 포격','강화 포격','broadside',2],['긴급 보급','화약 보충','ammo',10],['긴급 수리','내구도 회복','repair',.22]],passive:['선박 관리','내구도 회복 효과 +10%','repair',.1]},
  {name:'장 라피트',origin:'역사 인물',role:'해적·사략선장',skills:[['안개 속 기습','회피 강화','dodge',4],['밀수품 보급','화약 보충','ammo',8],['측면 사격','강화 포격','broadside',3]],passive:['밀수 항로','항해속도 +4%','speed',.04]},
  {name:'새뮤얼 벨러미',origin:'역사 인물',role:'해적 선장',skills:[['검은 종기','대함 화력 강화','damage',1.3],['전리품 확보','선원 회복','crew',9],['빠른 선회','회피 강화','dodge',3]],passive:['검은 샘의 기동력','재장전 속도 증가','reload',.1]},
  {name:'찰스 베인',origin:'역사 인물',role:'해적 선장',skills:[['무자비한 포격','강화 포격','broadside',3],['포탄 회피','회피 강화','dodge',4],['화약 확보','화약 보충','ammo',7]],passive:['무모한 돌격','대함 화력 +7%','damage',.07]},
  {name:'하이르 앗 딘 바르바로사',origin:'역사 인물',role:'오스만 해군 지휘관',skills:[['지중해의 포화','강화 포격','broadside',4],['함대 수리','내구도 회복','repair',.22],['함대 기동','항해속도 증가','speed',1.3]],passive:['해전의 노련함','장갑 +10','armor',10]},
  {name:'투르구트 레이스',origin:'역사 인물',role:'오스만 해군 제독',skills:[['해협 봉쇄','적 포격 약화','suppress',.6],['연속 포격','강화 포격','broadside',3],['노련한 항해','항해속도 증가','speed',1.25]],passive:['지중해의 사냥꾼','대함 화력 +9%','damage',.09]},
  {name:'페르디난드 마젤란',origin:'역사 인물',role:'탐험가·항해가',skills:[['세계 일주 항로','항해속도 증가','speed',1.4],['항로 계산','회피 강화','dodge',3],['장거리 보급','화약 보충','ammo',7]],passive:['항로 개척','항해속도 +7%','speed',.07]},
  {name:'바스쿠 다 가마',origin:'역사 인물',role:'포르투갈 항해가',skills:[['인도 항로','항해속도 증가','speed',1.3],['보급품 확보','화약 보충','ammo',8],['함선 정비','내구도 회복','repair',.17]],passive:['원양 항해','화물 적재 효율 +6%','cargo',.06]},
  {name:'제임스 쿡',origin:'역사 인물',role:'영국 탐험가·항해가',skills:[['정밀 측량','강화 포격','broadside',2],['항해 지도','회피 강화','dodge',3],['선체 점검','내구도 회복','repair',.2]],passive:['정확한 항해','회피 시간 +1초','dodge',1]},
  {name:'로베르 쉬르쿠프',origin:'역사 인물',role:'프랑스 사략선장',skills:[['빠른 기습','강화 포격','broadside',3],['추격 항해','항해속도 증가','speed',1.35],['전투 수리','내구도 회복','repair',.18]],passive:['기습 전술','재장전 속도 증가','reload',.11]},
  {name:'알바로 데 바산',origin:'역사 인물',role:'스페인 해군 제독',skills:[['대함 포격','강화 포격','broadside',4],['방어 진형','장갑 강화','armor',10],['함대 보급','화약 보충','ammo',9]],passive:['함대 지휘','장갑 +8','armor',8]},
  {name:'잭 스패로우',origin:'캐리비안의 해적 등장인물',role:'검은 진주의 선장',skills:[['기막힌 임기응변','회피 강화','dodge',5],['운 좋은 한 발','강화 포격','broadside',2],['슬쩍 챙긴 화약','화약 보충','ammo',6]],passive:['운명의 장난','일정 확률로 화약 소모 무시','freeShot',.12]},
  {name:'헥터 바르보사',origin:'캐리비안의 해적 등장인물',role:'해적 선장',skills:[['저주받은 일제사격','강화 포격','broadside',4],['선원 독려','선원 회복','crew',12],['선장 수리법','내구도 회복','repair',.2]],passive:['죽음도 피하는 집념','내구도 +8%','hull',.08]},
  {name:'데이비 존스',origin:'캐리비안의 해적 등장인물',role:'플라잉 더치맨의 선장',skills:[['심연의 포격','강화 포격','broadside',5],['바다의 저주','적 포격 약화','suppress',.5],['심해의 회복','내구도 회복','repair',.25]],passive:['심해의 선장','장갑 +14','armor',14]},
  {name:'사오 펭',origin:'캐리비안의 해적 등장인물',role:'싱가포르 해적 영주',skills:[['해적 영주의 명령','선원 회복','crew',14],['정교한 측면 사격','강화 포격','broadside',3],['항구의 보급망','화약 보충','ammo',8]],passive:['해상 교역망','화물 적재 효율 +10%','cargo',.1]},
  {name:'아르만도 살라자르',origin:'캐리비안의 해적 등장인물',role:'유령선 선장',skills:[['침묵의 추격','항해속도 증가','speed',1.38],['죽음의 포격','강화 포격','broadside',4],['유령의 기동','회피 강화','dodge',4]],passive:['바다의 망령','적 포탄 피해 -8%','damageReduction',.08]},
  {name:'에드워드 티그',origin:'캐리비안의 해적 등장인물',role:'해적 법전의 수호자',skills:[['해적 법전','적 포격 약화','suppress',.7],['노련한 포술','강화 포격','broadside',3],['항해사의 직감','회피 강화','dodge',3]],passive:['해적의 규율','재장전 속도 증가','reload',.13]},
  {name:'검은수염',origin:'캐리비안의 해적 등장인물',role:'앤 여왕의 복수호 선장',skills:[['마법의 검','대함 화력 강화','damage',1.45],['검은 연기','적 포격 약화','suppress',.55],['공포의 포격','강화 포격','broadside',4]],passive:['어둠의 기운','대인 화력 +12%','crewDamage',.12]},
  {name:'조카르 선장',origin:'캐리비안의 해적 등장인물',role:'해적 영주',skills:[['해적 영주의 포격','강화 포격','broadside',3],['측면 기동','회피 강화','dodge',3],['함대 보급','화약 보충','ammo',7]],passive:['형제단의 인맥','화약 최대량 +6','ammo',6]},
  ].map((n,i)=>({id:`nav-${i+1}`,index:i,...n,skills:n.skills.map((s,j)=>({name:s[0],desc:s[1],type:s[2],power:s[3],key:['J','K','L'][j]})),passive:{name:n.passive[0],desc:n.passive[1],type:n.passive[2],value:n.passive[3]}}));


// 함선 해금 진행도: 일반 함선 10종은 정해진 순서대로 영구 해금한다.
const MAIN_SHIP_ORDER = [
  'caravel','carrack','fluyt','galleon','frigate',
  'ship-of-line','super-frigate','man-of-war','windjammer','gods-servant'
];
const SPECIAL_SHIP_RULES = {
  turtle: { prerequisite: 'ship-of-line', label: '전열함 해금 후 이용 가능' },
  panokseon: { prerequisite: 'man-of-war', label: '맨 오브 워 해금 후 이용 가능' }
};
const SAVE_KEY = 'great-era-of-piracy-progress-v2';

function readProgress() {
  const fallback = { gold: 2500, unlockedShipIds: ['caravel'], selectedShipId: 'caravel' };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const savedIds = Array.isArray(parsed.unlockedShipIds) ? parsed.unlockedShipIds : ['caravel'];
    // 기본 함선은 앞에서부터 연속으로 해금되어야 한다.
    const unlocked = ['caravel'];
    for (const id of MAIN_SHIP_ORDER.slice(1)) {
      if (savedIds.includes(id)) unlocked.push(id);
      else break;
    }
    // 한국 특수 함선은 별도의 해금 조건을 적용한다.
    for (const [id, rule] of Object.entries(SPECIAL_SHIP_RULES)) {
      if (savedIds.includes(id) && unlocked.includes(rule.prerequisite)) unlocked.push(id);
    }
    const gold = Number.isFinite(Number(parsed.gold)) ? Math.max(0, Number(parsed.gold)) : fallback.gold;
    const selectedShipId = unlocked.includes(parsed.selectedShipId) ? parsed.selectedShipId : 'caravel';
    return { gold, unlockedShipIds: unlocked, selectedShipId };
  } catch (error) {
    console.warn('저장된 진행도를 불러오지 못했습니다. 기본 진행도로 시작합니다.', error);
    return fallback;
  }
}
const savedProgress = readProgress();
const startingShip = SHIPS.find(s => s.id === savedProgress.selectedShipId) || SHIPS[0];

const state = {
  ship: startingShip,
  navigators:[0,1,22],
  cargo:750,
  started:false,
  keys:{},
  speed:0,
  heading:0,
  hull:startingShip.hp,
  ammo:startingShip.ammo,
  crew:startingShip.crew,
  gold:savedProgress.gold,
  unlockedShipIds:[...savedProgress.unlockedShipIds],
  enemyHull:700,
  enemyMaxHull:700,
  enemyAlive:true,
  enemyRespawn:0,
  enemyFire:3,
  reload:0,
  playerBuffs:{speedUntil:0,damageUntil:0,armorUntil:0,dodgeUntil:0,damageReduction:1,enemyWeakUntil:0,enemyWeak:1},
  lastToast:0,
  clock:0
};

const renderer = new THREE.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));
renderer.setSize(window.innerWidth,window.innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
$('sceneHost').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fb4bb);
scene.fog = new THREE.FogExp2(0x8fb4bb,.0028);
const camera = new THREE.PerspectiveCamera(55,window.innerWidth/window.innerHeight,.1,1200);
const hemi = new THREE.HemisphereLight(0xd8e8e1,0x183342,2.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe3b5,2.5); sun.position.set(-70,100,-30); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

// 넓은 바다 표면과 가벼운 파도 변형
const seaGeo = new THREE.PlaneGeometry(1400,1400,110,110);
seaGeo.rotateX(-Math.PI/2);
const seaMat = new THREE.MeshStandardMaterial({color:0x16536a,roughness:.55,metalness:.08,flatShading:false});
const sea = new THREE.Mesh(seaGeo,seaMat); sea.position.y=-.8; sea.receiveShadow=true; scene.add(sea);
const seaPositions = seaGeo.attributes.position;
const seaBase = new Float32Array(seaPositions.array.length);
seaBase.set(seaPositions.array);

const horizon = new THREE.Mesh(new THREE.SphereGeometry(700,32,18),new THREE.MeshBasicMaterial({color:0x8fb4bb,side:THREE.BackSide}));
horizon.position.y=80; scene.add(horizon);

function makeIsland(x,z,scale=1){
  const group=new THREE.Group(); group.position.set(x,-.6,z); group.scale.setScalar(scale);
  const rockMat=new THREE.MeshStandardMaterial({color:0x4c6450,roughness:1});
  const sandMat=new THREE.MeshStandardMaterial({color:0x9f9570,roughness:1});
  const base=new THREE.Mesh(new THREE.CylinderGeometry(12,19,8,9),sandMat); base.position.y=-1; base.scale.set(1.4,.5,1); base.receiveShadow=true; group.add(base);
  const hill=new THREE.Mesh(new THREE.ConeGeometry(15,25,8),rockMat); hill.position.y=11; hill.scale.set(1.1,1,.9); hill.castShadow=true; group.add(hill);
  for(let i=0;i<5;i++){const palm=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.25,.45,6,5),new THREE.MeshStandardMaterial({color:0x655139}));trunk.position.y=4; palm.add(trunk);for(let j=0;j<5;j++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.55,5,4),new THREE.MeshStandardMaterial({color:0x365e43}));leaf.position.y=7;leaf.rotation.z=Math.PI/2;leaf.rotation.y=j*1.25;leaf.scale.set(.5,1,1);palm.add(leaf);}palm.position.set((Math.random()-.5)*9,0,(Math.random()-.5)*9);group.add(palm);}
  scene.add(group);return group;
}
makeIsland(-155,170,1.8);makeIsland(210,280,1.35);makeIsland(175,-260,1.6);makeIsland(-280,-210,1.2);

function createShipModel(shipData,enemy=false){
  const g=new THREE.Group(); const L=shipData.length, W=shipData.width, H=shipData.mast;
  const wood=new THREE.MeshStandardMaterial({color:enemy?0x4d2425:0x65472f,roughness:.88});
  const darkWood=new THREE.MeshStandardMaterial({color:enemy?0x261d20:0x332a23,roughness:.92});
  const deckMat=new THREE.MeshStandardMaterial({color:0x9a7950,roughness:.9});
  const sailMat=new THREE.MeshStandardMaterial({color:enemy?0x6d3335:0xe1d7bc,roughness:.95,side:THREE.DoubleSide});
  const trimMat=new THREE.MeshStandardMaterial({color:0xb18d55,metalness:.35,roughness:.55});
  const hull=new THREE.Mesh(new THREE.CylinderGeometry(W*.39,W*.57,L,12,1),wood); hull.rotation.x=Math.PI/2; hull.position.y=.7; hull.castShadow=true;hull.receiveShadow=true;g.add(hull);
  const keel=new THREE.Mesh(new THREE.BoxGeometry(W*.18,.45,L*.86),darkWood);keel.position.y=.15;g.add(keel);
  const deck=new THREE.Mesh(new THREE.BoxGeometry(W*.74,.6,L*.78),deckMat);deck.position.set(0,1.45,-.1);deck.castShadow=true;g.add(deck);
  const bow=new THREE.Mesh(new THREE.ConeGeometry(W*.24,L*.26,7),wood);bow.rotation.x=-Math.PI/2;bow.position.set(0,1.05,L*.53);bow.scale.set(1,.8,1);g.add(bow);
  const stern=new THREE.Mesh(new THREE.BoxGeometry(W*.56,2.0,L*.13),darkWood);stern.position.set(0,2.15,-L*.39);g.add(stern);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(W*.34,1.7,L*.2),deckMat);cabin.position.set(0,2.5,-L*.33);cabin.castShadow=true;g.add(cabin);
  const mastCount=L>35?5:L>24?4:L>16?3:2;
  const mastSpots=[];
  for(let i=0;i<mastCount;i++){
    const z=-L*.31+(L*.62/(Math.max(1,mastCount-1)))*i;
    const mh=H*(i===0||i===mastCount-1?.82:1);
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,mh,7),darkWood);pole.position.set(0,1.7+mh/2,z);pole.castShadow=true;g.add(pole);
    const yard=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,W*.83,6),darkWood);yard.rotation.z=Math.PI/2;yard.position.set(0,1.7+mh*.65,z);g.add(yard);
    const sail=new THREE.Mesh(new THREE.PlaneGeometry(W*.72,mh*.57,5,5),sailMat);sail.position.set(0,1.7+mh*.48,z+.18);sail.castShadow=true;g.add(sail);
    const topSail=new THREE.Mesh(new THREE.PlaneGeometry(W*.45,mh*.25),sailMat);topSail.position.set(0,1.7+mh*.82,z+.18);g.add(topSail);
    mastSpots.push(z);
  }
  // 포문과 현측 포구
  const cannonMat=new THREE.MeshStandardMaterial({color:0x242b2a,metalness:.65,roughness:.55});
  const cannonCount=Math.max(3,Math.floor(L/3));
  for(let i=0;i<cannonCount;i++){
    const z=-L*.34+(L*.68/(cannonCount-1))*i;
    for(const side of [-1,1]){
      const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,W*.12,7),cannonMat);barrel.rotation.z=Math.PI/2;barrel.position.set(side*W*.36,1.55,z);g.add(barrel);
    }
  }
  const flag=new THREE.Mesh(new THREE.PlaneGeometry(W*.3,H*.12),new THREE.MeshStandardMaterial({color:enemy?0x9c383b:0xc9ad6c,side:THREE.DoubleSide}));flag.position.set(0,1.7+H*.92,-L*.28);g.add(flag);
  // 난간
  for(const side of [-1,1]){const rail=new THREE.Mesh(new THREE.BoxGeometry(.18,.28,L*.68),trimMat);rail.position.set(side*W*.36,2,-.02);g.add(rail);}
  g.userData={length:L,width:W,mast:H};
  return g;
}

let player = createShipModel(state.ship,false);player.position.set(0,0,0);scene.add(player);
const enemyData={id:'enemy-frigate',name:'해적 프리깃',speed:13,cargo:400,armor:24,hp:700,shipDamage:80,crewDamage:55,ammo:30,crew:38,length:18,width:5.4,mast:13};
let enemy=createShipModel(enemyData,true);enemy.position.set(0,0,92);enemy.rotation.y=Math.PI;scene.add(enemy);

const fortGroup=new THREE.Group();fortGroup.position.set(115,0,250);scene.add(fortGroup);
const fortBase=new THREE.Mesh(new THREE.CylinderGeometry(13,17,12,8),new THREE.MeshStandardMaterial({color:0x7e7664,roughness:1}));fortBase.position.y=5;fortBase.castShadow=true;fortGroup.add(fortBase);
const fortWall=new THREE.Mesh(new THREE.CylinderGeometry(10,12,6,8),new THREE.MeshStandardMaterial({color:0x9a8d74,roughness:1}));fortWall.position.y=14;fortGroup.add(fortWall);
for(let i=0;i<8;i++){const tower=new THREE.Mesh(new THREE.BoxGeometry(5,12,5),new THREE.MeshStandardMaterial({color:0x817560}));const a=i*Math.PI/4;tower.position.set(Math.cos(a)*12,14,Math.sin(a)*12);fortGroup.add(tower);}
const fortFlag=new THREE.Mesh(new THREE.PlaneGeometry(5,3),new THREE.MeshStandardMaterial({color:0x3b2428,side:THREE.DoubleSide}));fortFlag.position.set(0,27,0);fortGroup.add(fortFlag);

const cannonballs=[];
const ballGeo=new THREE.SphereGeometry(.42,8,8);
const playerBallMat=new THREE.MeshStandardMaterial({color:0x191b1b,roughness:.75});
const enemyBallMat=new THREE.MeshStandardMaterial({color:0x261d1c,roughness:.8});
function fireBall(from,target,owner,damage){
  const ball=new THREE.Mesh(ballGeo,owner==='player'?playerBallMat:enemyBallMat);ball.castShadow=true;ball.position.copy(from);scene.add(ball);
  const dir=target.clone().sub(from).normalize();
  cannonballs.push({mesh:ball,dir,owner,damage,speed:owner==='player'?70:48,life:5});
}
function playerMuzzlePosition(){const f=new THREE.Vector3(Math.sin(state.heading),.8,Math.cos(state.heading));return player.position.clone().add(f.multiplyScalar(state.ship.length*.52)).add(new THREE.Vector3(0,2.5,0));}
function enemyMuzzlePosition(){return enemy.position.clone().add(new THREE.Vector3(0,2.5,0));}

const clock=new THREE.Clock();
let toastTimer=0;
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2200);}
function saveProgress() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      gold: state.gold,
      unlockedShipIds: state.unlockedShipIds,
      selectedShipId: state.ship.id
    }));
  } catch (error) {
    console.warn('진행도를 브라우저에 저장하지 못했습니다.', error);
  }
}
function isShipUnlocked(shipId) { return state.unlockedShipIds.includes(shipId); }
function renderShipOptions() {
  const select = $('shipSelect');
  select.innerHTML = '';
  SHIPS.filter(ship => isShipUnlocked(ship.id)).forEach(ship => {
    const option = document.createElement('option');
    option.value = ship.id;
    option.textContent = ship.name + (ship.id === 'gods-servant' ? ' · 특별 함선' : ship.tier === '특수' ? ' · 한국 특수 함선' : ` · ${ship.tier}등급`);
    select.appendChild(option);
  });
  select.value = state.ship.id;
}
function renderUnlockPanel() {
  $('goldAmount').textContent = fmt(state.gold);
  const nextId = MAIN_SHIP_ORDER.find(id => !isShipUnlocked(id));
  const nextShip = nextId ? SHIPS.find(ship => ship.id === nextId) : null;
  const unlockedMainCount = MAIN_SHIP_ORDER.filter(isShipUnlocked).length;
  $('unlockProgressText').textContent = `기본 함선 ${unlockedMainCount} / ${MAIN_SHIP_ORDER.length}종 해금`;
  const nextButton = $('unlockNextButton');
  if (nextShip) {
    const cost = nextShip.cost || 0;
    $('unlockNextText').textContent = `다음 함선: ${nextShip.name} · ${nextShip.desc}`;
    nextButton.textContent = cost > 0 ? `영구 해금 · ${fmt(cost)} 금화` : '영구 해금 · 무료';
    nextButton.disabled = state.gold < cost;
    nextButton.dataset.shipId = nextShip.id;
    nextButton.classList.remove('complete');
  } else {
    $('unlockNextText').textContent = '기본 함선 10종을 모두 해금했다.';
    nextButton.textContent = '기본 함선 해금 완료';
    nextButton.disabled = true;
    nextButton.dataset.shipId = '';
    nextButton.classList.add('complete');
  }

  const specialHost = $('specialUnlocks');
  specialHost.innerHTML = '';
  for (const shipId of ['turtle', 'panokseon']) {
    const ship = SHIPS.find(item => item.id === shipId);
    const rule = SPECIAL_SHIP_RULES[shipId];
    const unlocked = isShipUnlocked(shipId);
    const requirementMet = isShipUnlocked(rule.prerequisite);
    const card = document.createElement('div');
    card.className = 'special-unlock-row';
    const copy = document.createElement('div');
    copy.className = 'special-unlock-copy';
    const title = document.createElement('strong');
    title.textContent = ship.name;
    const description = document.createElement('small');
    description.textContent = unlocked ? '영구 보유 · 언제든 선택 가능' : `${rule.label} · ${fmt(ship.cost)} 금화`;
    copy.append(title, description);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ui-button secondary unlock-special-button';
    button.textContent = unlocked ? '해금 완료' : '해금';
    button.disabled = unlocked || !requirementMet || state.gold < ship.cost;
    button.addEventListener('click', () => unlockShip(ship.id));
    card.append(copy, button);
    specialHost.appendChild(card);
  }
}
function unlockShip(shipId) {
  const ship = SHIPS.find(item => item.id === shipId);
  if (!ship || isShipUnlocked(shipId)) return;
  const isMainShip = MAIN_SHIP_ORDER.includes(shipId);
  if (isMainShip) {
    const expectedNext = MAIN_SHIP_ORDER.find(id => !isShipUnlocked(id));
    if (expectedNext !== shipId) {
      toast('함선은 정해진 순서대로 해금해야 한다.');
      return;
    }
  } else {
    const rule = SPECIAL_SHIP_RULES[shipId];
    if (!rule || !isShipUnlocked(rule.prerequisite)) {
      toast('아직 이 특수 함선을 해금할 조건이 갖춰지지 않았다.');
      return;
    }
  }
  const cost = ship.cost || 0;
  if (state.gold < cost) {
    toast(`금화가 부족하다. ${fmt(cost - state.gold)}개가 더 필요하다.`);
    return;
  }
  state.gold -= cost;
  state.unlockedShipIds.push(shipId);
  saveProgress();
  renderShipOptions();
  setShip(shipId);
  renderUnlockPanel();
  toast(`${ship.name} 영구 해금 완료! 다음 출항부터 비용 없이 선택할 수 있다.`);
}

function getSelectedNavigators(){const count=state.ship.slots||1;return state.navigators.slice(0,count).map(i=>NAVIGATORS[i]);}
function passiveTotals(){
  const out={armor:0,damage:0,crewDamage:0,ammo:0,speed:0,repair:0,crew:0,reload:0,hull:0,damageReduction:0,cargo:0,freeShot:0,dodge:0};
  for(const n of getSelectedNavigators()){const p=n.passive;if(out[p.type]!==undefined)out[p.type]+=p.value;}
  return out;
}
function getMaxHull(){const p=passiveTotals();return state.ship.hp*(1+(p.hull||0));}
function getMaxAmmo(){const p=passiveTotals();return state.ship.ammo+(p.ammo||0);}
function getMaxCrew(){const p=passiveTotals();return state.ship.crew+(p.crew||0);}
function getBaseSpeed(){const load=state.ship.cargo?state.cargo/state.ship.cargo:1;const cargoFactor=1+.1*(1-clamp(load,0,1));const passive=1+(passiveTotals().speed||0);return state.ship.speed*cargoFactor*passive;}
function updateShipModel(){
  const old=player;const pos=old.position.clone();const rot=old.rotation.y;scene.remove(old);player=createShipModel(state.ship,false);player.position.copy(pos);player.rotation.y=rot;
  // 신의 하수인은 원드재머의 1.5배 치수(42m 대 28m)로 설계되어 있다.
  scene.add(player);state.heading=rot;
}
function updateShipSelect(){
  const ship=state.ship;$('activeShipName').textContent=ship.name;$('shipClassTag').textContent=ship.special?'특수 함선':`등급 ${ship.tier}`;
  $('previewCaption').textContent=ship.desc;
  const stats=[['항해속도',ship.speed],['적재량',`${fmt(ship.cargo)} t`],['장갑',ship.armor],['내구도',fmt(ship.hp)],['대함 화력',ship.shipDamage],['대인 화력',ship.crewDamage],['화약',ship.ammo],['선원 정원',ship.crew]];
  $('shipStatsList').innerHTML=stats.map(s=>`<div class="ship-stat"><span>${s[0]}</span><b>${s[1]}</b></div>`).join('');
  $('cargoRange').max=ship.cargo;$('cargoRange').value=Math.min(state.cargo,ship.cargo);state.cargo=Number($('cargoRange').value);$('cargoRange').step=Math.max(5,Math.round(ship.cargo/100));
  const slots=ship.slots||1;renderNavigatorSlots();
  $('keyLayoutNote').textContent=ship.id==='gods-servant'?'신의 하수인 전용: 1번 I / O / P · 2번 J / K / L · 3번 B / N / M · M은 스킬, Shift+M은 지도':'일반 함선: 항해사 1명 · J / K / L · M은 전체 지도';
  $('cargoAmountLabel').textContent=`${fmt(state.cargo)} / ${fmt(ship.cargo)} t`;
  $('cargoSpeedNote').textContent=`현재 적재 상태 예상 속도: ${getBaseSpeed().toFixed(1)} · 비적재 시 최대 +10%`;
}
function renderNavigatorSlots(){
  const slots=state.ship.slots||1;const host=$('navigatorSlots');host.innerHTML='';
  for(let i=0;i<slots;i++){
    const n=NAVIGATORS[state.navigators[i]];
    const div=document.createElement('div');div.className='navigator-slot';
    const label=document.createElement('div');label.className='slot-label';label.innerHTML=`항해사 ${i+1}<small>${state.ship.id==='gods-servant'?['I / O / P','J / K / L','B / N / M'][i]:'J / K / L'}</small>`;
    const body=document.createElement('div');
    const select=document.createElement('select');select.className='select-input';select.dataset.slot=String(i);
    NAVIGATORS.forEach((nav,index)=>{const opt=document.createElement('option');opt.value=index;opt.textContent=`${nav.name} · ${nav.origin}`;select.appendChild(opt);});select.value=state.navigators[i];
    const info=document.createElement('div');info.className='slot-info';info.innerHTML=`<strong>${n.passive.name}</strong> · ${n.passive.desc}`;
    select.addEventListener('change',()=>{state.navigators[i]=Number(select.value);renderNavigatorSlots();renderRoster();updateHud();renderSkills();});
    body.append(select,info);div.append(label,body);host.appendChild(div);
  }
}
function renderRoster(){
  const host=$('navigatorRoster');host.innerHTML='';
  NAVIGATORS.forEach((n,i)=>{const b=document.createElement('button');b.className='roster-item'+(state.navigators.slice(0,state.ship.slots||1).includes(i)?' active':'');b.innerHTML=`<strong>${String(i+1).padStart(2,'0')}. ${n.name}</strong><small>${n.origin}</small>`;b.addEventListener('click',()=>{const slot=Number(document.querySelector('.navigator-slot select')?.dataset.slot||0);state.navigators[slot]=i;renderNavigatorSlots();renderRoster();updateHud();renderSkills();});host.appendChild(b);});
}
function renderSkills(){
  const selected=getSelectedNavigators();const host=$('skillButtons');host.innerHTML='';
  const special=state.ship.id==='gods-servant';
  const keyGroups=special?[[ 'I','O','P'],['J','K','L'],['B','N','M']]:[['J','K','L']];
  selected.forEach((nav,idx)=>nav.skills.forEach((skill,j)=>{
    const key=keyGroups[idx][j];const b=document.createElement('button');b.className='skill-button';b.dataset.key=key;b.title=`${nav.name}: ${skill.name} · ${skill.desc}`;
    b.innerHTML=`<span class="skill-key">${key}</span><span class="skill-name">${skill.name}</span><span class="skill-desc">${skill.desc}</span>`;
    b.addEventListener('click',()=>useSkill(idx,j,key));host.appendChild(b);
  }));
  $('skillCaptainLabel').textContent=selected.map(n=>n.name).join(' · ');
  $('navigatorNames').textContent=selected.map(n=>n.name).join(' / ');
}
function updateHud(){
  const maxHull=getMaxHull(),maxAmmo=getMaxAmmo();
  $('hullText').textContent=`${fmt(state.hull)} / ${fmt(maxHull)}`;$('hullMeter').style.width=`${clamp(state.hull/maxHull*100,0,100)}%`;
  $('ammoText').textContent=`${fmt(state.ammo)} / ${fmt(maxAmmo)}`;$('ammoMeter').style.width=`${clamp(state.ammo/maxAmmo*100,0,100)}%`;
  $('crewText').textContent=`${fmt(state.crew)} / ${fmt(getMaxCrew())}`;$('crewMeter').style.width=`${clamp(state.crew/getMaxCrew()*100,0,100)}%`;
  $('armorValue').textContent=fmt(state.ship.armor+passiveTotals().armor);$('shipDamageValue').textContent=fmt(state.ship.shipDamage*(1+passiveTotals().damage));$('crewDamageValue').textContent=fmt(state.ship.crewDamage*(1+passiveTotals().crewDamage));
  $('cargoValue').textContent=`${fmt(state.cargo)} t`;$('shipSpeed').textContent=`속도 ${state.speed.toFixed(1)}`;
  $('enemyHullText').textContent=state.enemyAlive?`${fmt(state.enemyHull)} / ${fmt(state.enemyMaxHull)}`:'격침';$('enemyHullMeter').style.width=`${state.enemyAlive?clamp(state.enemyHull/state.enemyMaxHull*100,0,100):0}%`;
  $('enemyStatus').textContent=state.enemyAlive?'교전 중':'격침';$('enemyName').textContent=state.enemyAlive?'해적 프리깃':'침몰한 해적선';
  const dist=player.position.distanceTo(enemy.position);$('enemyRange').textContent=`거리 ${fmt(dist)} m`;
}
function setShip(shipId){
  if (!isShipUnlocked(shipId)) {
    toast('아직 해금하지 않은 함선이다.');
    return;
  }
  const next=SHIPS.find(s=>s.id===shipId);
  if (!next) return;
  state.ship=next;
  updateShipSelect();renderRoster();updateShipModel();
  state.hull=clamp(state.hull,1,getMaxHull());state.ammo=clamp(state.ammo,0,getMaxAmmo());state.crew=clamp(state.crew,0,getMaxCrew());
  saveProgress();
  updateHud();renderSkills();renderUnlockPanel();
}

function setPrepVisible(visible) {
  const overlay = $('prepOverlay');
  // hidden 속성과 클래스, 인라인 표시를 함께 동기화해 브라우저별 표시 상태 꼬임을 방지한다.
  overlay.hidden = !visible;
  overlay.classList.toggle('hidden', !visible);
  overlay.style.display = visible ? '' : 'none';
}
function launchVoyage() {
  if (state.started) return;
  if (!isShipUnlocked(state.ship.id)) {
    toast('해금한 함선만 출항할 수 있다.');
    return;
  }
  // 준비 화면을 먼저 닫는다. 이후 초기화 과정에서 오류가 발생해도 화면이 남지 않는다.
  setPrepVisible(false);
  state.started=true;
  state.hull=getMaxHull();
  state.ammo=getMaxAmmo();
  state.crew=getMaxCrew();
  state.speed=0;
  state.enemyAlive=true;
  state.enemyHull=state.enemyMaxHull;
  state.enemyRespawn=0;
  state.enemyFire=3;
  for (const ball of cannonballs) scene.remove(ball.mesh);
  cannonballs.length=0;
  // 적 함선 객체는 state.enemy가 아니라 enemy 변수에 보관되어 있다.
  enemy.position.set(0,0,92);
  enemy.rotation.y=Math.PI;
  scene.add(enemy);
  $('objectiveText').textContent='해적 함선을 격침하라';
  toast(`${state.ship.name} 출항! 해금된 함선은 다음 항해에도 계속 보유한다.`);
  updateHud();
  renderSkills();
}

// 출항 전 함선 / 항해사 UI
renderShipOptions();
$('shipSelect').value=state.ship.id;
$('shipSelect').addEventListener('change',e=>setShip(e.target.value));
$('unlockNextButton').addEventListener('click',e=>{
  const shipId=e.currentTarget.dataset.shipId;
  if(shipId) unlockShip(shipId);
});
$('cargoRange').addEventListener('input',e=>{
  state.cargo=Number(e.target.value);
  $('cargoAmountLabel').textContent=`${fmt(state.cargo)} / ${fmt(state.ship.cargo)} t`;
  $('cargoSpeedNote').textContent=`현재 적재 상태 예상 속도: ${getBaseSpeed().toFixed(1)} · 비적재 시 최대 +10%`;
});
$('startButton').addEventListener('click',launchVoyage);
$('prepButton').addEventListener('click',()=>{
  state.started=false;
  setPrepVisible(true);
  renderShipOptions();
  renderUnlockPanel();
});
renderNavigatorSlots();renderRoster();updateShipSelect();renderUnlockPanel();renderSkills();updateHud();

function useSkill(navIndex,skillIndex,key){
  if(!state.started){toast('먼저 출항해야 한다.');return;}
  const nav=getSelectedNavigators()[navIndex];if(!nav)return;const skill=nav.skills[skillIndex];const now=state.clock;
  if(!state.skillCooldowns)state.skillCooldowns={};const cdKey=`${nav.id}-${skillIndex}`;if((state.skillCooldowns[cdKey]||0)>now){toast(`${skill.name}: 재사용 대기 중`);return;}
  state.skillCooldowns[cdKey]=now+12;
  const p=passiveTotals();
  switch(skill.type){
    case'repair':state.hull=clamp(state.hull+state.ship.hp*skill.power*(1+(p.repair||0)),0,getMaxHull());toast(`${nav.name}: ${skill.name} · 내구도 회복`);break;
    case'ammo':state.ammo=clamp(state.ammo+skill.power,0,getMaxAmmo());toast(`${nav.name}: ${skill.name} · 화약 ${skill.power}개 보충`);break;
    case'speed':state.playerBuffs.speedUntil=now+8;state.playerBuffs.speedMult=skill.power;toast(`${nav.name}: ${skill.name} · 항해속도 상승`);break;
    case'damage':state.playerBuffs.damageUntil=now+8;state.playerBuffs.damageMult=skill.power;toast(`${nav.name}: ${skill.name} · 화력 상승`);break;
    case'armor':state.playerBuffs.armorUntil=now+8;state.playerBuffs.armorBonus=skill.power;toast(`${nav.name}: ${skill.name} · 장갑 강화`);break;
    case'broadside':{
      if(state.enemyAlive){const shots=Math.max(1,Math.round(skill.power));for(let i=0;i<shots;i++){const from=playerMuzzlePosition();from.x+=(Math.random()-.5)*state.ship.width*.7;from.y+=(Math.random()-.5)*1.5;const activeBoost=now<state.playerBuffs.damageUntil?(state.playerBuffs.damageMult||1):1;fireBall(from,enemy.position.clone().add(new THREE.Vector3((Math.random()-.5)*5,1,(Math.random()-.5)*5)),'player',state.ship.shipDamage*(1+(p.damage||0))*activeBoost*1.1);}
      }toast(`${nav.name}: ${skill.name} · 집중 포격`);break;}
    case'crew':state.crew=clamp(state.crew+skill.power,0,getMaxCrew());toast(`${nav.name}: ${skill.name} · 선원 ${skill.power}명 회복`);break;
    case'suppress':state.playerBuffs.enemyWeakUntil=now+8;state.playerBuffs.enemyWeak=skill.power;toast(`${nav.name}: ${skill.name} · 적 화력 약화`);break;
    case'dodge':state.playerBuffs.dodgeUntil=now+skill.power;toast(`${nav.name}: ${skill.name} · 회피 기동`);break;
    default:toast(`${nav.name}: ${skill.name}`);
  }
  updateHud();
}
function firePlayer(){
  if(!state.started)return;if(!state.enemyAlive){toast('사격할 적 함선이 없다.');return;}if(state.reload>0)return;if(state.ammo<=0){toast('화약이 부족하다. 항해사 스킬로 보충하라.');return;}
  const p=passiveTotals();const free=Math.random()<(p.freeShot||0);if(!free)state.ammo--;
  const multiplier=state.clock<state.playerBuffs.damageUntil?(state.playerBuffs.damageMult||1):1;
  const damage=state.ship.shipDamage*(1+(p.damage||0))*multiplier;
  const from=playerMuzzlePosition();fireBall(from,enemy.position.clone().add(new THREE.Vector3(0,1,0)),'player',damage);
  state.reload=Math.max(.5,1.15-(p.reload||0));updateHud();
}
function enemyFire(){
  if(!state.enemyAlive)return;
  const from=enemyMuzzlePosition();const target=player.position.clone().add(new THREE.Vector3(0,1.5,0));fireBall(from,target,'enemy',enemyData.shipDamage);
  $('combatLog').textContent='적 함선이 포탄을 발사했다. 선회하여 회피하라.';
}
function hitEnemy(damage){
  if(!state.enemyAlive)return;const effective=damage*100/(100+enemyData.armor);state.enemyHull-=effective;
  $('combatLog').textContent=`적 함선에 ${fmt(effective)} 피해를 입혔다.`;
  if(state.enemyHull<=0){state.enemyHull=0;state.enemyAlive=false;scene.remove(enemy);state.gold+=120;saveProgress();renderUnlockPanel();$('objectiveText').textContent='첫 해적선을 격침했다 · 교역요새로 항해하라';$('combatLog').textContent='적 함선이 침몰했다. 금화 120을 획득했다.';state.enemyRespawn=8;toast('적 함선 격침! 금화 120 획득');}
}
function hitPlayer(damage){
  if(state.clock<state.playerBuffs.dodgeUntil){toast('회피 성공! 적 포탄이 빗나갔다.');return;}
  const p=passiveTotals();const armor=state.ship.armor+p.armor+(state.clock<state.playerBuffs.armorUntil?(state.playerBuffs.armorBonus||0):0);
  const reduction=state.playerBuffs.damageReduction*(1-(p.damageReduction||0));const weakness=state.clock<state.playerBuffs.enemyWeakUntil?state.playerBuffs.enemyWeak:1;const effective=damage*weakness*100/(100+armor)*reduction;
  state.hull-=effective;$('combatLog').textContent=`우리 함선이 ${fmt(effective)} 피해를 입었다.`;
  if(state.hull<=0){state.hull=0;state.speed=0;toast('함선의 내구도가 0이 되었다. 준비 화면에서 다시 출항하라.');$('objectiveText').textContent='함선이 침몰했다';state.started=false;setPrepVisible(true);}
}

const keys={};
window.addEventListener('keydown',(e)=>{
  const key=e.key.toLowerCase();
  if([' ','tab','arrowup','arrowdown','arrowleft','arrowright'].includes(key))e.preventDefault();
  if(key==='m'){
    if(state.ship.id==='gods-servant'&&state.started&&!e.shiftKey){
      if(!keys[key])useSkill(2,2,'M');
      keys[key]=true;
      return;
    }
    toggleMap(true);return;
  }
  if(key==='tab'){if(!$('prepOverlay').classList.contains('hidden'))return;$('miniMapPanel').classList.toggle('hidden');return;}
  if(key==='escape'){$('mapOverlay').classList.add('hidden');return;}
  if(!keys[key]){
    if(key===' ')firePlayer();
    const special=state.ship.id==='gods-servant';
    if(special){const mapping={i:[0,0],o:[0,1],p:[0,2],j:[1,0],k:[1,1],l:[1,2],b:[2,0],n:[2,1],m:[2,2]};if(mapping[key])useSkill(mapping[key][0],mapping[key][1],key.toUpperCase());}
    else{const mapping={j:[0,0],k:[0,1],l:[0,2]};if(mapping[key])useSkill(mapping[key][0],mapping[key][1],key.toUpperCase());}
  }
  keys[key]=true;
});
window.addEventListener('keyup',(e)=>{keys[e.key.toLowerCase()]=false;});
function toggleMap(show){$('mapOverlay').classList.toggle('hidden',!show);if(show)drawMap($('largeMap'));}
$('mapButton').addEventListener('click',()=>toggleMap(true));$('closeMap').addEventListener('click',()=>toggleMap(false));

function updateShip(dt){
  const controls=state.started;
  if(controls){
    const maxSpeed=getBaseSpeed()*(state.clock<state.playerBuffs.speedUntil?(state.playerBuffs.speedMult||1):1);
    const forward=keys['w']?1:0;const brake=keys['s']?1:0;
    if(forward)state.speed+=maxSpeed*.52*dt;else state.speed-=maxSpeed*.16*dt;
    if(brake)state.speed-=maxSpeed*.95*dt;
    state.speed=clamp(state.speed,0,maxSpeed);
    const turnRate=1.05*(.35+.65*(state.speed/Math.max(1,maxSpeed)));
    if(keys['a'])state.heading+=turnRate*dt;
    if(keys['d'])state.heading-=turnRate*dt;
  }else{state.speed*=.98;}
  const direction=new THREE.Vector3(Math.sin(state.heading),0,Math.cos(state.heading));
  player.position.addScaledVector(direction,state.speed*dt*.55);player.rotation.y=state.heading;
  const waveY=Math.sin(state.clock*1.2)*.22;player.position.y=waveY;
  player.rotation.z=Math.sin(state.clock*.7)*.012;
  const desiredCamera=new THREE.Vector3(0,13,-25).applyAxisAngle(new THREE.Vector3(0,1,0),state.heading).add(player.position);
  camera.position.lerp(desiredCamera,1-Math.pow(.001,dt));const look=player.position.clone().add(direction.clone().multiplyScalar(15));look.y+=2;camera.lookAt(look);
}
function updateEnemy(dt){
  if(!state.started)return;
  if(!state.enemyAlive){state.enemyRespawn-=dt;if(state.enemyRespawn<=0){state.enemyAlive=true;state.enemyHull=state.enemyMaxHull;enemy.position.copy(player.position).add(new THREE.Vector3(0,0,95));enemy.rotation.y=Math.PI;scene.add(enemy);$('combatLog').textContent='새로운 해적선이 수평선에 나타났다.';}return;}
  const toward=player.position.clone().sub(enemy.position);toward.y=0;const dist=toward.length();
  if(dist>42){toward.normalize();enemy.position.addScaledVector(toward,enemyData.speed*dt*.28);enemy.rotation.y=Math.atan2(toward.x,toward.z);}
  else{enemy.rotation.y+=Math.sin(state.clock*.45)*.002;}
  enemy.position.y=Math.sin(state.clock*1.1+1.4)*.2;
  state.enemyFire-=dt;if(state.enemyFire<=0&&dist<150){enemyFire();state.enemyFire=4.5+Math.random()*1.6;}
}
function updateBalls(dt){
  for(let i=cannonballs.length-1;i>=0;i--){const b=cannonballs[i];b.mesh.position.addScaledVector(b.dir,b.speed*dt);b.life-=dt;let remove=b.life<=0;
    if(!remove&&b.owner==='player'&&state.enemyAlive&&b.mesh.position.distanceTo(enemy.position.clone().add(new THREE.Vector3(0,1,0)))<3.7){hitEnemy(b.damage);remove=true;}
    else if(!remove&&b.owner==='enemy'&&b.mesh.position.distanceTo(player.position.clone().add(new THREE.Vector3(0,1.5,0)))<3.7){hitPlayer(b.damage);remove=true;}
    if(remove){scene.remove(b.mesh);cannonballs.splice(i,1);}
  }
}
function updateSea(){const a=seaGeo.attributes.position;for(let i=0;i<a.count;i++){const x=seaBase[i*3],z=seaBase[i*3+2];a.array[i*3+1]=Math.sin(x*.035+state.clock*.8)*.38+Math.cos(z*.042+state.clock*.65)*.28;}a.needsUpdate=true;seaGeo.computeVertexNormals();}
function drawMap(canvas){
  if(!canvas)return;const ctx=canvas.getContext('2d');const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
  ctx.fillStyle='#123d4c';ctx.fillRect(0,0,w,h);
  for(let i=0;i<22;i++){const x=(i*73+31)%w,y=(i*47+19)%h;ctx.strokeStyle='rgba(160,207,205,.12)';ctx.beginPath();ctx.arc(x,y,9+(i%5)*3,0,Math.PI*2);ctx.stroke();}
  ctx.strokeStyle='rgba(201,215,184,.24)';ctx.lineWidth=2;ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(w*.5,h*.65);ctx.lineTo(w*.62,h*.28);ctx.stroke();ctx.setLineDash([]);
  const px=w*.5+(player.position.x/500)*w*.42,py=h*.55+(player.position.z/500)*h*.42;
  const ex=w*.5+(enemy.position.x/500)*w*.42,ey=h*.55+(enemy.position.z/500)*h*.42;
  const fx=w*.5+(115/500)*w*.42,fy=h*.55+(250/500)*h*.42;
  ctx.fillStyle='#75bca6';ctx.beginPath();ctx.arc(fx,fy,canvas=== $('largeMap')?8:5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#e16c65';if(state.enemyAlive){ctx.beginPath();ctx.arc(ex,ey,canvas===$('largeMap')?7:4,0,Math.PI*2);ctx.fill();}
  ctx.save();ctx.translate(px,py);ctx.rotate(-state.heading);ctx.fillStyle='#f1d58d';ctx.beginPath();ctx.moveTo(0,-(canvas===$('largeMap')?12:7));ctx.lineTo(canvas===$('largeMap')?8:5,canvas===$('largeMap')?9:6);ctx.lineTo(0,canvas===$('largeMap')?5:3);ctx.lineTo(canvas===$('largeMap')?-8:-5,canvas===$('largeMap')?9:6);ctx.closePath();ctx.fill();ctx.restore();
  ctx.fillStyle='rgba(239,242,223,.8)';ctx.font=canvas===$('largeMap')?'16px sans-serif':'9px sans-serif';ctx.fillText('교역요새',fx+10,fy-8);ctx.fillText('플레이어',px+10,py+12);
  if(state.enemyAlive)ctx.fillText('해적선',ex+8,ey+12);
}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);state.clock+=dt;if(state.reload>0)state.reload=Math.max(0,state.reload-dt);updateSea();updateShip(dt);updateEnemy(dt);updateBalls(dt);updateHud();drawMap($('miniMap'));if(!$('mapOverlay').classList.contains('hidden'))drawMap($('largeMap'));renderer.render(scene,camera);}
animate();

window.addEventListener('resize',()=>{camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();renderer.setSize(window.innerWidth,window.innerHeight);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));});
