/* Original transfer problems. The 25-2 final review reports question types, not these texts. */
globalThis.COMPOUND = (() => {
  const row=(formula,rule,refs='',depth=0,arbitrary='')=>({formula,rule,refs,depth,arbitrary});
  function item(id,title,unit,level,concept,source,prompt,prelude,alternatives,second,goal,steps,hints,solution){
    const premises=[alternatives[0],second];
    return {id:'mix-'+id,kind:'proof',title,unit,level,concept,origin:'variant',source,mode:'basic',prompt,
      translationPrelude:{prompt:prelude,answers:alternatives,premiseIndex:0},premises,goal,
      model:[...premises.map(f=>row(f,'Prem')),...steps],hints:[...hints,solution],solution};
  }
  return [
    item('mentor','학생은 누구에게 질문하는가','13',4,'조건문 도입과 보편 도입',
      '창작 변형 · 25년 2학기 기말 후기 유형 2 · 핸드아웃 11 §3, 13 §§1.1·1.3',
      '논의영역은 사람이다. Sx는 x가 학생, Mxy는 x가 y를 지도함, Qxy는 x가 y에게 질문함, c는 시드이다. 모든 학생은 자신을 지도하는 사람 모두에게 질문한다. 시드는 모든 학생을 지도한다. 따라서 모든 학생은 시드에게 질문한다. 첫 전제를 번역한 뒤 기본 규칙으로 결론을 증명하라.',
      '“모든 학생은 자신을 지도하는 사람 모두에게 질문한다.” 학생과 지도하는 사람의 자리를 구분하여 첫 전제를 번역하세요.',
      ['∀x (Sx → ∀y (Myx → Qxy))','∀x ∀y ((Sx ∧ Myx) → Qxy)','∀y ∀x ((Myx ∧ Sx) → Qxy)'],
      '∀x (Sx → Mcx)','∀x (Sx → Qxc)',
      [row('Sa','Ass','',1),row('Sa → ∀y (Mya → Qay)','∀E','1',1),row('∀y (Mya → Qay)','→E','3,4',1),row('Mca → Qac','∀E','5',1),row('Sa → Mca','∀E','2',1),row('Mca','→E','3,7',1),row('Qac','→E','8,6',1),row('Sa → Qac','→I','3-9'),row('∀x (Sx → Qxc)','∀I','10',0,'a')],
      ['학생을 x, 그 학생을 지도하는 사람을 y로 두면 “자신을 지도한다”는 Myx가 된다.','목표는 모든 학생에 대한 조건문이다. 임의 이름 a를 준비한 뒤 Sa를 가정한다.','Sa를 사용해 ∀y(Mya → Qay)를 확보하고 y 자리에 c를 넣는다. 두 번째 전제로 Mca를 얻으면 Qac가 나온다.'],
      '첫 전제의 Myx에서 지도자는 두 번째 양화사의 변항 y이다. Qxy에서는 학생 x가 질문하는 주체다. Sa를 가정한 동안에는 a가 특정 학생이므로 일반화할 수 없다. 3–9행의 가정을 →I로 해제한 뒤 Sa → Qac의 a를 모두 일반화한다. 시드의 이름 c는 그대로 남는다.'),
    item('registration','한 명뿐인 등록자와 두 이름','15',5,'동일성 추론',
      '창작 변형 · 25년 2학기 기말 후기 유형 5 · 핸드아웃 15 §§1.2·1.5, 13 §1.4',
      '논의영역은 사람이다. Rx는 x가 등록했다는 뜻이고 j와 m은 신청서에 적힌 두 이름이다. 등록자는 정확히 한 명이다. j도 m도 등록했다. 두 이름이 같은 사람을 가리킨다는 결론을 기본 규칙으로 증명하라.',
      '“등록자는 정확히 한 명이다.” 존재와 유일성을 모두 포함해 첫 전제를 번역하세요.',
      ['∃x (Rx ∧ ∀y (Ry → y=x))','∃x ∀y (Ry ↔ y=x)','(∃x Rx) ∧ ∀x ∀y ((Rx ∧ Ry) → x=y)'],
      'Rj ∧ Rm','j=m',
      [row('Ra ∧ ∀y (Ry → y=a)','Ass','',1),row('∀y (Ry → y=a)','∧E','3',1),row('Rj → j=a','∀E','4',1),row('Rj','∧E','2',1),row('j=a','→E','5,6',1),row('Rm → m=a','∀E','4',1),row('Rm','∧E','2',1),row('m=a','→E','8,9',1),row('j=m','=E','10,7',1),row('j=m','∃E','1,3-11')],
      ['정확히 한 명이면 어떤 등록자가 있고 모든 등록자가 그와 동일하다. 이름 j와 m이 다르게 쓰여 있어도 지시 대상은 같을 수 있다.','존재 제거에 사용할 새 이름을 a로 두고 Ra ∧ ∀y(Ry → y=a)를 가정한다.','등록자 j와 m을 유일성 조건에 각각 넣어 j=a와 m=a를 만든다. j=a의 오른쪽 a만 m으로 바꾸면 된다.'],
      '존재문의 대체예를 새 이름 a로 가정한다. 보편 조건을 j와 m에 한 번씩 적용하면 각각 a와 같음을 알 수 있다. m=a를 거꾸로 사용해 j=a의 마지막 항을 치환한다. 결론 j=m에는 a가 없어 ∃E로 보조 증명을 닫을 수 있다. 두 번째 전제가 이미 등록자의 존재를 함축하더라도 첫 문장 자체의 번역에는 존재 조건이 들어간다.'),
    item('father','함수 항을 보편문에 넣기','16',3,'함수 항과 양화 규칙',
      '창작 변형 · 25년 2학기 기말 후기 유형 2와 핸드아웃 16 §3의 함수 항 결합',
      '논의영역은 사람이고 각각의 아버지도 영역 안에 있다. f(x)는 x의 아버지, Mxy는 x가 y를 지도함, Rxy는 x가 y를 존경함이다. j는 지우, m은 민재다. 누구든 자기 아버지를 지도하는 사람은 모두 존경한다. 민재는 지우의 친할아버지를 지도한다. 따라서 누군가는 민재를 존경한다. 첫 문장을 번역한 뒤 기본 규칙으로 결론을 증명하라.',
      '“누구든 자기 아버지를 지도하는 사람은 모두 존경한다.” 아버지 함수 f의 논항과 존경하는 사람의 위치를 구분해 번역하세요.',
      ['∀x ∀y (M(y,f(x)) → Rxy)','∀y ∀x (M(y,f(x)) → Rxy)'],
      'M(m,f(f(j)))','∃x Rxm',
      [row('∀y (M(y,f(f(j))) → R(f(j),y))','∀E','1'),row('M(m,f(f(j))) → R(f(j),m)','∀E','3'),row('R(f(j),m)','→E','2,4'),row('∃x Rxm','∃I','5')],
      ['존경하는 사람 x와 그 아버지를 지도하는 사람 y를 구분한다.','지우의 친할아버지는 f(f(j))이다. 그가 아버지인 사람은 여기서 f(j)다.','첫 전제의 바깥 x 자리에 f(j)를 넣고, 안쪽 y 자리에 m을 넣어 두 번째 전제와 연결한다.'],
      '첫 전제를 ∀E로 예화할 때 x 자리에 닫힌 항 f(j) 전체를 넣는다. 그러면 f(x)는 f(f(j))가 되어 둘째 전제와 연결된다. R(f(j),m)에서 f(j) 전체를 존재 일반화하면 결론이 된다. 이 증명에서 함수 항은 ∀E와 ∃I의 대체 항으로 쓰였다.')
  ];
})();
