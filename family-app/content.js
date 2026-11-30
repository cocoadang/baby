const stages = [
  ['prenatal','출산 전',[
    ['room','조리원 제공 물품 확인','입소 안내와 퇴실 후 바로 필요한 품목을 확인하세요.'],
    ['car','차량 카시트 장착 확인','첫 차량 이동 전에 신생아 사용 범위와 후방 장착을 확인하세요.','supplies', 'https://www.nhtsa.gov/vehicle-safety/car-seats-and-booster-seats'],
    ['sleep','집의 아기 수면 공간 정하기','단단하고 평평한 매트리스와 밀착 시트를 준비하세요.','supplies','https://www.aap.org/en/patient-care/safe-sleep/'],
    ['clothes','귀가 후 쓸 옷과 기저귀 준비','이미 받은 선물과 조리원에서 쓰는 사이즈를 먼저 확인하세요.','supplies'],
    ['handoff','두 분의 돌봄 교대 정하기','밤과 아침의 교대 시간, 공유할 정보를 정해보세요.','family']
  ]],
  ['early','생후 0~3개월',[
    ['restock','기저귀와 옷 사용량 다시 보기','실제 교체 횟수와 세탁 주기에 맞춰 보충하세요.','supplies'],
    ['feeding','수유와 세척 동선 맞추기','두 사람이 같은 방식으로 관리할 수 있게 물품 위치를 정하세요.','supplies','https://www.cdc.gov/hygiene/about/clean-sanitize-store-infant-feeding-items.html'],
    ['talk','아기의 소리와 표정에 답하기','아기가 소리를 내면 잠시 기다렸다가 답해보세요.','compare/talk','https://www.cdc.gov/child-development/positive-parenting-tips/infants.html'],
    ['back','복직 전 돌봄 교대 점검','복직 예정일을 등록하고 교대 시간을 맞춰보세요.','family']
  ]],
  ['middle','생후 4~6개월',[
    ['play','아기가 흥미를 보이는 놀이 찾기','손을 뻗고 바라보는 물건을 두고 함께 놀아보세요.','compare/play'],
    ['food','이유식 시작 상담과 식사 도구 준비','다음 진료에서 아이 상태와 시작 계획을 상의하세요.'],
    ['floor','바닥에서 놀 공간 살피기','아이가 손을 뻗을 수 있는 높이와 주변 물건을 살펴보세요.','supplies'],
    ['care','어린이집 사용 계획 정리','희망 입소일과 신청 가능 시기를 별도로 확인하세요.','family']
  ]],
  ['late','생후 7~12개월',[
    ['moving','움직이는 아이 눈높이로 집 점검','가구 주변과 손에 닿는 작은 물건을 살펴보세요.'],
    ['book','아이가 고른 그림책 같이 보기','그림을 가리키면 이름을 말하고 반응을 기다려보세요.','compare/talk'],
    ['first','첫돌 이후 돌봄 계획 돌아보기','복직·입소 일정과 두 분의 일정을 확인하세요.','family']
  ]],
  ['toddler','만 1~2세',[
    ['emotion','감정 표현과 생활 규칙 맞추기','반복되는 상황에서 두 분이 할 말과 행동을 정해보세요.','compare/limits'],
    ['chores','스스로 해볼 작은 역할 주기','안전한 물건 정리나 식탁 준비를 함께 해보세요.']
  ]],
  ['preschool','만 3~5세',[
    ['school','유치원·영어 프로그램의 하루 비교','자유놀이, 바깥활동, 숙제와 이동 시간을 확인하세요.','compare/english'],
    ['math','놀이로 글자와 수 만나기','블록과 역할놀이에서 아이가 어떤 방법을 찾는지 살펴보세요.','compare/math'],
    ['shopping','장보기에서 고르고 기다려보기','작은 선택을 아이가 해볼 기회를 주세요.','compare/money']
  ]],
  ['schoolage','초등 이후',[
    ['allowance','첫 용돈 기준 정하기','주기와 아이에게 맡길 지출 범위를 정하세요.','compare/money'],
    ['study','숙제·학원에 개입할 기준 정하기','시작하는 목적과 다시 검토할 날짜를 정해보세요.','family']
  ]]
];
const supplies = [
 ['seat','카시트','이동','개',1,'첫 차량 이동 전','신생아 사용 범위, 후방 장착과 실제 차량 호환성을 확인하세요.','https://www.nhtsa.gov/vehicle-safety/car-seats-and-booster-seats'],
 ['crib','아기 침대','수면','개',1,'귀가 전','모델에 맞는 단단하고 평평한 매트리스와 밀착 시트를 준비하세요.','https://www.aap.org/en/patient-care/safe-sleep/'],
 ['sheet','밀착 시트','수면','장',2,'귀가 전','한 장을 세탁할 때 교대할 수 있도록 두 장을 시작값으로 잡았습니다.','https://www.aap.org/en/patient-care/safe-sleep/'],
 ['top','배냇저고리','의류','벌',4,'귀가 전','아이사랑 출산 준비 안내는 3~4벌을 제시합니다. 받은 선물과 조리원 제공품을 확인하세요.','https://www.childcare.go.kr/index.html?menuno=265'],
 ['suit','우주복','의류','벌',3,'귀가 전','국내 병원의 2~3벌 안내를 참고했습니다. 사이즈는 실제 체격에 맞춰 보충하세요.','https://www.cbrh.or.kr/upload/faq/1700547800694_264.pdf'],
 ['diaper','기저귀','소모품','장',40,'귀가 전','하루 10장 × 귀가 후 4일을 가정한 우리 집 시작 예시입니다.','https://www.nhs.uk/baby/caring-for-a-newborn/how-to-change-your-babys-nappy/'],
 ['stroller','유모차','이동','대',0,'외출 계획이 생기면','신생아 사용 조건과 접었을 때 크기·무게를 비교하세요.'],
 ['sanitizer','젖병 소독기','수유','대',0,'수유 방식이 정해지면','젖병 사용량과 제품이 허용하는 세척·소독 방식부터 확인하세요.','https://www.cdc.gov/hygiene/about/clean-sanitize-store-infant-feeding-items.html'],
 ['mat','놀이매트','놀이','장',0,'놓을 공간이 정해지면','실제로 깔 면적과 접거나 청소할 때의 동선을 확인하세요.']
];
const topics = [
 ['talk','생활과 관계','0~3개월','아기와 어떻게 말을 주고받을까?','아기의 시선·소리·몸짓에 반응하는 놀이부터 시작합니다.'],
 ['play','배움과 교육','유아기','아이 주도 놀이에서 교사는 무엇을 할까?','같은 놀이 시간에도 공간, 재료, 질문을 제공하는 방식이 다릅니다.'],
 ['english','배움과 교육','만 3~5세','영어유치원에 보내야 할까?','주변의 참여율과 실제 일과, 시작 연령에 관한 근거를 함께 봅니다.'],
 ['math','배움과 교육','만 3~5세','유아 수학을 놀이로 배울 수 있을까?','교사가 목표를 정하고 아이가 풀이를 탐색한 사례입니다.'],
 ['limits','생활과 관계','만 1~2세','장난감을 던지면 어떻게 반응할까?','안전한 한계를 정하고 가능한 다른 행동을 제시합니다.'],
 ['money','돈과 선택','유아기~초등','첫 용돈과 돈 이야기는 어떻게 시작할까?','어릴 때는 선택과 기다리기부터, 초등 이후에는 작은 예산으로 시작합니다.']
];
const cases = [
 ['한국','play','누리과정 현장 사례집','아이들이 지도를 보고 길을 그렸고, 교사는 요청에 따라 더 큰 종이를 제공했습니다. 놀이가 길어지자 아이들과 복도 공간을 쓸 방법을 의논했습니다.','https://www.i-nuri.go.kr/board/boardFile/download/28/622/1303.do'],
 ['핀란드','play','헬싱키 네울라넨 어린이집','3~5세 아이들이 동네 숲에서 나뭇가지를 모아 아지트를 만들었습니다. 교사는 아이들이 숲을 반복해 찾는 활동을 운영했습니다.','https://yle.fi/a/3-11109676'],
 ['일본','play','나라시노시 미모미 유치원','아이들이 모래밭에서 물과 진흙을 탐색했습니다. 놀이가 이어지며 긴 물길이 생겼습니다.','https://www.mimomi-youchien.com/news/260511-mimomi-nikki29/'],
 ['프랑스','math','유아학교 교사 수업 기록','아이들은 두 칸짜리 상자에 말 다섯 개를 여러 방법으로 나눴습니다. 교사는 아이가 요청하면 돕고 기록할 양을 조절했습니다.','https://afdm.apmep.fr/rubriques/eleves/decomposition-des-nombres-en-maternelle/'],
 ['잉글랜드','math','뉴베리스 초등학교 Reception','아이들은 이야기 재연과 요리를 했으며, 같은 주 수학 시간에는 5를 만드는 조합을 배웠습니다.','https://www.newberries.herts.sch.uk/reception/'],
 ['싱가포르','play','교육부 유치원 스프링데일','홍수 이야기에 관심을 보인 아이들과 교사가 영상을 보고, 재활용 병에 소용돌이를 만들어 관찰했습니다.','https://www.moe.gov.sg/-/media/files/mk/first-flight-9.pdf']
];
const research = {
 talk: [['국제 지침','영유아 돌봄','아이 신호를 알아차리고 반응하는 돌봄과 일상 속 배움의 기회를 강조합니다.','https://www.who.int/publications/i/item/9789241514064/']],
 math: [['메타분석 · 유사한 방식','교사가 돕는 놀이와 직접 교수 비교','종합 분석에서 기초 수리와 도형 이해에 유리한 결과가 보고됐습니다. 기초 수리의 평균 차이는 작았고, 개별 프랑스 학급의 추적 결과와는 별개입니다.','https://pubmed.ncbi.nlm.nih.gov/35018635/']],
 play: [['관찰 연구 · 별도 지표','취학 전 기관 이용과 15세 수학 점수','PISA 2022 OECD 평균에서 취학 전 기관 이용 2년 집단은 1년 미만 또는 미이용 집단보다 사회경제 여건 고려 후 수학 점수가 17점 높았습니다. 관찰된 연관성이며 개별 놀이의 효과를 측정한 것은 아닙니다.','https://www.oecd.org/en/publications/pisa-2022-results-volume-ii_a97db61c-en.html']],
 english: [['문헌 종합 · 42개 연구','교실 외국어 학습의 시작 연령','더 일찍 시작하는 것 자체가 단기·장기 언어 실력에 유리하다는 근거가 뚜렷하지 않았습니다. 실제 사용량과 교육 방식은 별도로 봅니다.','https://eric.ed.gov/?id=EJ1103974']],
 limits: [['미국소아과학회 권고','긍정적 훈육','바람직한 행동을 격려하고, 분명한 한계를 정하며, 다른 행동을 제안합니다.','https://www.healthychildren.org/English/family-life/family-dynamics/communication-discipline/pages/Where-We-Stand-Spanking.aspx']],
 money: [['미국 CFPB · 연령별 지침','돈을 다루는 힘의 발달','3~5세에는 선택과 기다리기, 초등 시기에는 돈 관리의 기본 습관을 다룹니다.','https://www.consumerfinance.gov/consumer-tools/money-as-you-grow/'],['OECD · 관찰 연구','15세의 부모와 돈 대화','부모와 구매·저축을 이야기한 학생의 금융 이해력이 더 높은 경향이 있었습니다.','https://www.oecd.org/en/publications/pisa-2022-results-volume-iv_5a849c2a-en.html']]
};
const principles = [
 ['relation','생활과 관계','속상한 마음은 들어주고, 사람을 때리는 행동은 바로 막는다.'],
 ['learning','배움과 교육','새 활동을 시작할 때 아이의 반응, 자유놀이 시간, 비용을 함께 본다.'],
 ['money','돈과 선택','작은 소비는 아이에게 맡기고, 큰 지출은 이유를 함께 이야기한다.']
];
const safeSleepGuide = 'https://www.cdc.gov/sudden-infant-death/sleep-safely/';
const glossary = [
  ['옆잠베개·수면 자세 고정 쿠션', ['옆방쿠', '옆잠쿠', '옆잠 쿠션', '자세 고정'], '출산 전 · 수면', '아기를 옆으로 눕히거나 특정 자세를 유지하도록 받치는 제품을 가리킵니다.', '낮잠과 밤잠 모두 아기를 등을 대고 단단하고 평평한 곳에 눕히고, 수면 공간에서는 쿠션과 베개를 빼세요.', safeSleepGuide],
  ['속싸개', ['스와들', '스와들업', 'swaddle'], '신생아 · 수면', '아기의 몸을 감싸는 천이나 착용형 제품입니다.', '사용한다면 등을 대고 눕히고, 뒤집으려는 징후가 보이면 사용을 중단하세요. 무게를 더한 속싸개는 피하세요.', 'https://www.healthychildren.org/English/ages-stages/baby/diapers-clothing/Pages/Swaddling-Is-it-Safe.aspx'],
  ['터미타임', ['tummy time', '엎드려 놀기', '배밀이 준비'], '신생아 · 놀이', '아기가 깨어 있을 때 보호자가 지켜보며 잠깐 엎드려 노는 시간입니다.', '수면 자세와 구분하세요. 잠들 때는 등을 대고 눕힙니다.', 'https://doi.org/10.1542/peds.2022-057990'],
  ['수면조끼', ['슬립색', '슬립백', 'sleep sack', '입는 이불'], '출산 전 · 수면', '이불처럼 덮는 대신 몸에 입히는 수면용 의류예요.', '수면 공간에 느슨한 이불을 넣기보다 입는 수면복을 고려할 수 있어요. 무게를 더한 제품은 피하세요.', safeSleepGuide],
  ['후방 장착 카시트', ['바구니 카시트', '뒤보기', 'rear facing', '신생아 카시트'], '출산 전 · 외출', '아기가 차량 진행 방향의 반대쪽을 보도록 설치하는 카시트입니다.', '출산 후 첫 이동 전에 사용할 자리와 차량 고정 방식, 제품의 키·체중 범위를 확인하세요.', 'https://www.nhtsa.gov/vehicle-safety/car-seats-and-booster-seats']
];
