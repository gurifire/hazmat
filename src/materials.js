const MATERIALS = [
  {
    "id": "1",
    "group": "제1류",
    "name": "아염소산염류",
    "units": "kg",
    "options": [
      50
    ]
  },
  {
    "id": "2",
    "group": "제1류",
    "name": "염소산염류",
    "units": "kg",
    "options": [
      50
    ]
  },
  {
    "id": "3",
    "group": "제1류",
    "name": "과염소산염류",
    "units": "kg",
    "options": [
      50
    ]
  },
  {
    "id": "4",
    "group": "제1류",
    "name": "무기과산화물",
    "units": "kg",
    "options": [
      50
    ]
  },
  {
    "id": "5",
    "group": "제1류",
    "name": "브로민산염류",
    "units": "kg",
    "options": [
      300
    ]
  },
  {
    "id": "6",
    "group": "제1류",
    "name": "질산염류",
    "units": "kg",
    "options": [
      300
    ]
  },
  {
    "id": "7",
    "group": "제1류",
    "name": "아이오딘산염류",
    "units": "kg",
    "options": [
      300
    ]
  },
  {
    "id": "8",
    "group": "제1류",
    "name": "과망가니즈산염류",
    "units": "kg",
    "options": [
      1000
    ]
  },
  {
    "id": "9",
    "group": "제1류",
    "name": "다이크로뮴산염류",
    "units": "kg",
    "options": [
      1000
    ]
  },
  {
    "id": "10",
    "group": "제1류",
    "name": "그 밖에 행정안전부령으로 정하는 것 / 제1호부터 제10호까지의 어느 하나에 해당하는 위험물을 하나 이상 함유한 것",
    "units": "kg",
    "options": [
      50,
      300,
      1000
    ]
  },
  {
    "id": "11",
    "group": "제2류",
    "name": "황화인",
    "units": "kg",
    "options": [
      100
    ]
  },
  {
    "id": "12",
    "group": "제2류",
    "name": "적린",
    "units": "kg",
    "options": [
      100
    ]
  },
  {
    "id": "13",
    "group": "제2류",
    "name": "황",
    "units": "kg",
    "options": [
      100
    ]
  },
  {
    "id": "14",
    "group": "제2류",
    "name": "철분",
    "units": "kg",
    "options": [
      500
    ]
  },
  {
    "id": "15",
    "group": "제2류",
    "name": "금속분",
    "units": "kg",
    "options": [
      500
    ]
  },
  {
    "id": "16",
    "group": "제2류",
    "name": "마그네슘",
    "units": "kg",
    "options": [
      500
    ]
  },
  {
    "id": "17",
    "group": "제2류",
    "name": "그 밖에 행정안전부령으로 정하는 것 / 제1호부터 제7호까지의 어느 하나에 해당하는 위험물을 하나 이상 함유한 것",
    "units": "kg",
    "options": [
      100,
      500
    ]
  },
  {
    "id": "18",
    "group": "제2류",
    "name": "인화성고체",
    "units": "kg",
    "options": [
      1000
    ]
  },
  {
    "id": "19",
    "group": "제3류",
    "name": "칼륨",
    "units": "kg",
    "options": [
      10
    ]
  },
  {
    "id": "20",
    "group": "제3류",
    "name": "나트륨",
    "units": "kg",
    "options": [
      10
    ]
  },
  {
    "id": "21",
    "group": "제3류",
    "name": "알킬알루미늄",
    "units": "kg",
    "options": [
      10
    ]
  },
  {
    "id": "22",
    "group": "제3류",
    "name": "알킬리튬",
    "units": "kg",
    "options": [
      10
    ]
  },
  {
    "id": "23",
    "group": "제3류",
    "name": "황린",
    "units": "kg",
    "options": [
      20
    ]
  },
  {
    "id": "24",
    "group": "제3류",
    "name": "알칼리금속(칼륨 및 나트륨을 제외한다) 및 알칼리토금속",
    "units": "kg",
    "options": [
      50
    ]
  },
  {
    "id": "25",
    "group": "제3류",
    "name": "유기금속화합물(알킬알루미늄 및 알킬리튬을 제외한다)",
    "units": "kg",
    "options": [
      50
    ]
  },
  {
    "id": "26",
    "group": "제3류",
    "name": "금속의 수소화물",
    "units": "kg",
    "options": [
      300
    ]
  },
  {
    "id": "27",
    "group": "제3류",
    "name": "금속의 인화물",
    "units": "kg",
    "options": [
      300
    ]
  },
  {
    "id": "28",
    "group": "제3류",
    "name": "칼슘 또는 알루미늄의 탄화물",
    "units": "kg",
    "options": [
      300
    ]
  },
  {
    "id": "29",
    "group": "제3류",
    "name": "그 밖에 행정안전부령으로 정하는 것 / 제1호 내지 제11호의 1에 해당하는 어느 하나 이상을 함유한 것",
    "units": "kg",
    "options": [
      10,
      20,
      50,
      300
    ]
  },
  {
    "id": "30",
    "group": "제4류",
    "name": "특수인화물",
    "units": "L",
    "options": [
      50
    ]
  },
  {
    "id": "31",
    "group": "제4류",
    "name": "제1석유류 비수용성액체",
    "units": "L",
    "options": [
      200
    ]
  },
  {
    "id": "32",
    "group": "제4류",
    "name": "제1석유류 수용성액체",
    "units": "L",
    "options": [
      400
    ]
  },
  {
    "id": "33",
    "group": "제4류",
    "name": "알코올류",
    "units": "L",
    "options": [
      400
    ]
  },
  {
    "id": "34",
    "group": "제4류",
    "name": "제2석유류 비수용성액체",
    "units": "L",
    "options": [
      1000
    ]
  },
  {
    "id": "35",
    "group": "제4류",
    "name": "제2석유류 수용성액체",
    "units": "L",
    "options": [
      2000
    ]
  },
  {
    "id": "36",
    "group": "제4류",
    "name": "제3석유류 비수용성액체",
    "units": "L",
    "options": [
      2000
    ]
  },
  {
    "id": "37",
    "group": "제4류",
    "name": "제3석유류 수용성액체",
    "units": "L",
    "options": [
      4000
    ]
  },
  {
    "id": "38",
    "group": "제4류",
    "name": "제4석유류",
    "units": "L",
    "options": [
      6000
    ]
  },
  {
    "id": "39",
    "group": "제4류",
    "name": "동식물유류",
    "units": "L",
    "options": [
      10000
    ]
  },
  {
    "id": "40",
    "group": "제5류",
    "name": "유기과산화물",
    "units": "kg",
    "options": [
      10,
      100
    ]
  },
  {
    "id": "41",
    "group": "제5류",
    "name": "질산에스터류",
    "units": "kg",
    "options": [
      10,
      100
    ]
  },
  {
    "id": "42",
    "group": "제5류",
    "name": "나이트로화합물",
    "units": "kg",
    "options": [
      10,
      100
    ]
  },
  {
    "id": "43",
    "group": "제5류",
    "name": "나이트로소화합물",
    "units": "kg",
    "options": [
      10,
      100
    ]
  },
  {
    "id": "44",
    "group": "제5류",
    "name": "아조화합물",
    "units": "kg",
    "options": [
      10,
      100
    ]
  },
  {
    "id": "45",
    "group": "제5류",
    "name": "다이아조화합물",
    "units": "kg",
    "options": [
      10,
      100
    ]
  },
  {
    "id": "46",
    "group": "제5류",
    "name": "하이드라진 유도체",
    "units": "kg",
    "options": [
      10,
      100
    ]
  },
  {
    "id": "47",
    "group": "제5류",
    "name": "하이드록실아민",
    "units": "kg",
    "options": [
      10,
      100
    ]
  },
  {
    "id": "48",
    "group": "제5류",
    "name": "하이드록실아민염류",
    "units": "kg",
    "options": [
      10,
      100
    ]
  },
  {
    "id": "49",
    "group": "제5류",
    "name": "그 밖에 행정안전부령으로 정하는 것",
    "units": "kg",
    "options": [
      10,
      100
    ]
  },
  {
    "id": "50",
    "group": "제5류",
    "name": "제1호부터 제10호까지의 어느 하나에 해당하는 위험물을 하나 이상 함유한 것",
    "units": "kg",
    "options": [
      10,
      100
    ]
  },
  {
    "id": "51",
    "group": "제6류",
    "name": "과염소산",
    "units": "kg",
    "options": [
      300
    ]
  },
  {
    "id": "52",
    "group": "제6류",
    "name": "과산화수소",
    "units": "kg",
    "options": [
      300
    ]
  },
  {
    "id": "53",
    "group": "제6류",
    "name": "질산",
    "units": "kg",
    "options": [
      300
    ]
  },
  {
    "id": "54",
    "group": "제6류",
    "name": "그 밖에 행정안전부령으로 정하는 것",
    "units": "kg",
    "options": [
      300
    ]
  },
  {
    "id": "55",
    "group": "제6류",
    "name": "제1호 내지 제4호의 1에 해당하는 어느 하나 이상을 함유한 것",
    "units": "kg",
    "options": [
      300
    ]
  }
];
