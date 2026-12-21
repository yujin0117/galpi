(() => {
  "use strict";

  const $ = (s) => scope.querySelector(s),
    esc = (s) =>
      String(s)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll('"', "&quot;");
  const rows = [
    ["이승만", "1948–1960"],
    ["윤보선 · 장면 내각", "1960–1961"],
    ["박정희", "1963–1979"],
    ["최규하", "1979–1980"],
    ["전두환", "1980–1988"],
    ["노태우", "1988–1993"],
    ["김영삼", "1993–1998"],
    ["김대중", "1998–2003"],
    ["노무현", "2003–2008"],
    ["이명박", "2008–2013"],
    ["박근혜", "2013–2017"],
    ["문재인", "2017–2022"],
    ["윤석열", "2022–2025"],
  ];
  const sources = [
    [
      "통일은 외세에 의존하거나 외세의 간섭을 받지 않고 자주적으로 해결해야 한다.",
      "7·4 남북 공동 성명",
      "박정희",
      "1972",
      "자주·평화·민족 대단결",
    ],
    [
      "남과 북은 서로 상대방의 체제를 인정하고 존중한다.",
      "남북 기본 합의서",
      "노태우",
      "1991",
      "화해·불가침·교류 협력",
    ],
    [
      "남측의 연합제 안과 북측의 낮은 단계의 연방제 안이 서로 공통성이 있다고 인정",
      "6·15 남북 공동 선언",
      "김대중",
      "2000",
      "제1차 정상 회담",
    ],
    [
      "남과 북은 6·15 공동 선언을 고수하고 적극 구현해 나간다.",
      "10·4 남북 정상 선언",
      "노무현",
      "2007",
      "제2차 정상 회담",
    ],
    [
      "남과 북은 한반도에서 첨예한 군사적 긴장 상태를 완화하고 전쟁 위험을 실질적으로 해소하기 위하여 공동으로 노력해 나갈 것이다.",
      "판문점 선언",
      "문재인",
      "2018",
      "평화 체제 구축",
    ],
  ];
  const excerpts = [
    [
      "1. 통일은 외세에 의존하거나 외세의 간섭을 받지 않고 자주적으로 해결해야 한다.",
      "2. 통일은 상대를 반대하는 무력행사에 의거하지 않고 평화적 방법으로 실현해야 한다.",
      "3. 사상과 이념, 제도의 차이를 초월하여 하나의 민족으로서 민족적 대단결을 도모하여야 한다.",
    ],
    [
      "남과 북은 7·4 남북 공동 성명에서 천명된 조국 통일 3대 원칙을 재확인하고, …… 쌍방 사이의 관계가 나라와 나라 사이의 관계가 아닌 통일을 지향하는 과정에서 잠정적으로 형성되는 특수 관계라는 것을 인정하고, …… 다음과 같이 합의하였다.",
      "1. 남과 북은 서로 상대방의 체제를 인정하고 존중한다.",
      "9. 남과 북은 상대방에 대하여 무력을 사용하지 않으며 상대방을 무력으로 침략하지 아니한다.",
    ],
    [
      "1. 남과 북은 나라의 통일 문제를 그 주인인 우리 민족끼리 서로 힘을 합쳐 자주적으로 해결해 나가기로 하였다.",
      "2. 남과 북은 나라의 통일을 위한 남측의 연합제 안과 북측의 낮은 단계의 연방제 안이 서로 공통성이 있다고 인정하고, 앞으로 이 방향에서 통일을 지향시켜 나가기로 하였다.",
      "4. 남과 북은 경제 협력을 통하여 민족 경제를 균형적으로 발전시키고, 사회, 문화, 체육, 보건, 환경 등 제반 분야의 협력과 교류를 활성화하여 서로의 신뢰를 다져 나가기로 하였다.",
    ],
    [
      "1. 남과 북은 6·15 공동 선언을 고수하고 적극 구현해 나간다.",
      "4. 남과 북은 현 정전 체제를 종식시키고 항구적인 평화 체제를 구축해 나가야 한다는 데 인식을 같이하고…… 종전을 선언하는 문제를 추진하기 위해 협력해 나가기로 하였다.",
      "5. 남과 북은 민족 경제의 균형적 발전과 공동의 번영을 위해 경제 협력 사업을 공리공영과 유무상통의 원칙에서 적극 활성화하고 지속적으로 확대 발전시켜 나가기로 하였다.",
    ],
    [
      "1. 남과 북은 남북 관계의 전면적이며 획기적인 개선과 발전을 이룩함으로써 끊어진 민족의 혈맥을 잇고 공동 번영과 자주 통일의 미래를 앞당겨 나갈 것이다.",
      "2. 남과 북은 한반도에서 첨예한 군사적 긴장 상태를 완화하고 전쟁 위험을 실질적으로 해소하기 위하여 공동으로 노력해 나갈 것이다.",
      "3. 남과 북은 한반도의 항구적이며 공고한 평화 체제 구축을 위하여 적극 협력해 나갈 것이다. 한반도에서 비정상적인 현재의 정전 상태를 종식시키고 확고한 평화 체제를 수립하는 것은 더 이상 미룰 수 없는 역사적 과제이다.",
    ],
  ];
  const photos = [
    {
      gov: "이승만",
      title: "발췌 개헌 당시 국회 통근 버스",
      source: "김유진 T 한국사 수업 자료 · 2단원 PDF 59쪽",
      url: "modern-0.jpg",
    },
    {
      gov: "박정희",
      title: "통일 주체 국민 회의의 대통령 선출",
      source: "김유진 T 한국사 수업 자료 · 2단원 PDF 86쪽",
      url: "modern-1.jpg",
    },
    {
      gov: "전두환",
      title: "6월 민주 항쟁",
      source: "김유진 T 한국사 수업 자료 · 2단원 PDF 105쪽",
      url: "modern-2.jpg",
    },
    {
      gov: "김대중",
      title: "2000년 제1차 남북 정상 회담",
      source: "김유진 T 한국사 수업 자료 · 3단원 PDF 11쪽",
      url: "modern-3.jpg",
    },
    {
      gov: "박정희",
      url: "assets/history/gyeongbu-1970.jpg",
      title: "경부 고속 도로 교통량 조사",
      source: "e영상역사관 · 1970",
      link: "https://www.ehistory.go.kr/view/photo?mediadtl=2719&mediaid=16&mediasrcgbn=BK",
    },
    {
      gov: "박정희",
      url: "assets/history/ulsan-1975.jpg",
      title: "울산 현대조선소의 유조선",
      source: "e영상역사관 · 1975",
      link: "https://www.ehistory.go.kr/view/photo?mediadtl=3310&mediaid=18&mediasrcgbn=BK",
    },
  ];
  function photoButton(p) {
    return `<button class="photobtn" data-photo="${photos.indexOf(p)}"><img src="${p.url}" alt="${p.title}"><span>${p.title} ↗</span></button>`;
  }
  function openPhoto(i) {
    let p = photos[i],
      d = $("#docDialog");
    d.innerHTML = `<button style="float:right" data-close>닫기 ×</button><small>기록 사진 · ${p.gov} 정부</small><h2>${p.title}</h2><img class="largephoto" src="${p.url}" alt="${p.title}"><p>${p.source}</p>${p.link ? '<a target="_blank" rel="noopener" href="' + p.link + '">사진 출처 ↗</a>' : ""}`;
    d.showModal();
  }
  function openDoc(i) {
    let t = sources[i];
    let d = $("#docDialog");
    d.innerHTML = `<button style="float:right" data-close>닫기 ×</button><small>역사 사료 · ${t[3]} · ${t[2]}</small><h2>${t[1]}</h2><p><strong>${t[4]}</strong></p><hr><small>수업 자료 수록 발췌문 전체 · ${[9, 10, 11, 12, 14][i]}쪽 (원문 전문 아님)</small>${excerpts[i].map((x) => `<p>${esc(x)}</p>`).join("")}<hr><p><a href="${i === 4 ? "https://www.korea.kr/briefing/speechView.do?newsId=132030512" : "https://contents.history.go.kr/front/hm/view.do?levelId=hm_153_" + ["0050", "0070", "0090", "0100"][i]}" target="_blank" rel="noopener">${i === 4 ? "대한민국 정책브리핑" : "국사편찬위원회"}에서 사료 원문 보기 ↗</a></p>`;
    d.showModal();
  }
  const summaries = [
    "정부 수립과 전후 복구",
    "4·19 혁명 이후의 변화",
    "산업화와 유신 체제, 남북 대화의 시작",
    "정권 교체기의 혼란",
    "경제 성장과 민주화 요구",
    "직선제 정부와 남북 관계의 변화",
    "문민정부와 외환 위기",
    "외환 위기 극복과 남북 화해",
    "평화 번영과 남북 경제 협력",
    "성장 정책과 남북 관계의 긴장",
    "세월호 참사와 대통령 탄핵",
    "남북 정상 회담과 평화 체제 모색",
    "비상계엄 선포와 대통령 탄핵",
  ];
  function eventText(v) {
    let m = v.match(/^(\d{4}(?:[–·]\d{4})?(?:년대)?(?:년)?)\s+(.+)$/);
    return m
      ? `<span class="event-year">${esc(m[1])}</span>${esc(m[2])}`
      : esc(v);
  }
  const topics = ["경제·사회", "남북 관계·통일", "정치·민주주의"],
    names = rows.map((r) => r[0].replace("윤보선 · 장면 내각", "장면 내각")),
    tabs = ["현대사 연표", "백지 연표", "연습 문제", "기출 문제"];
  const data = [
    [
      "1949 농지 개혁법 제정|1950년대 미국 원조와 삼백 산업",
      "북진 통일론",
      "1952 발췌 개헌으로 대통령 직선제 도입|1954 사사오입 개헌으로 초대 대통령 중임 제한 철폐|1960 3·15 부정 선거와 4·19 혁명",
    ],
    ["경제 개발 계획 수립", "선 경제 건설, 후 통일", "의원 내각제 채택"],
    [
      "1962~1971 제1·2차 경제 개발 5개년 계획|1970 경부 고속 도로 개통|1972~1976 제3차 계획과 중화학 공업 육성|1977~1981 제4차 경제 개발 5개년 계획",
      "선 건설, 후 통일|1972 7·4 남북 공동 성명|통일 원칙은 자주·평화·민족 대단결",
      "1963·1967 대통령 직선제 당선|1969 3선 개헌|1971 제7대 대통령 선거|1972 유신 헌법과 통일 주체 국민 회의 간선제|1978 제9대 대통령 선출",
    ],
    [
      "1979 제2차 석유 파동의 여파",
      "",
      "1979 10·26 사태 이후 취임과 12·12 군사 반란|1980 5·18 민주화 운동",
    ],
    [
      "1980년대 중반 3저 호황|저유가·저금리·저달러",
      "1985 최초 남북 이산가족 고향 방문단 교환",
      "1980 제11대 대통령 간선제 선출|1981 제12대 대통령 선출|1987 6월 민주 항쟁|1987 제9차 개헌으로 대통령 직선제와 5년 단임제 채택",
    ],
    [
      "3저 호황 종료와 무역 수지 악화",
      "북방 외교 추진|1991 남북한 유엔 동시 가입|1991 남북 기본 합의서 채택|1992 한반도 비핵화 공동 선언 발효",
      "1988 여소야대 형성|1990 3당 합당",
    ],
    [
      "1993 금융 실명제 시행|1996 OECD 가입|1997 외환 위기 발생",
      "1994 민족 공동체 통일 방안 발표",
      "문민정부 출범과 역사 바로 세우기|1995 조선 총독부 청사 해체 시작",
    ],
    [
      "기업·금융 구조 조정|2001 IMF 차입금 조기 상환",
      "햇볕 정책 추진|1998 금강산 관광 시작|2000 제1차 남북 정상 회담과 6·15 남북 공동 선언|2000 개성 공단 건설·운영 합의서 체결",
      "선거를 통한 최초의 여야 정권 교체|2001 국가 인권 위원회 설치",
    ],
    [
      "국가 균형 발전과 혁신 도시 추진",
      "평화 번영 정책|2003 개성 공단 착공|2007 제2차 남북 정상 회담과 10·4 남북 정상 선언",
      "지방 분권과 과거사 정리",
    ],
    [
      "성장 위주 경제 정책",
      "2010 천안함 피격 사건과 연평도 포격전",
      "4대강 살리기 사업",
    ],
    [
      "일자리 중심 창조 경제|2014.04.16 세월호 참사|2015.11.03 중·고등학교 역사 교과서 국정화 확정 고시",
      "2016 개성 공단 가동 전면 중단",
      "2017 대통령 탄핵 인용",
    ],
    [
      "더불어 잘사는 경제",
      "2018 평창 동계 올림픽과 판문점 선언|2019 하노이 북·미 정상 회담 결렬",
      "코로나19 대응",
    ],
    [
      "2022.10.29 이태원 참사",
      "",
      "2022.05.10 제20대 대통령 취임|2024.12.03 비상계엄 선포|2024.12.04 국회의 계엄 해제 요구 결의 후 계엄 해제|2024.12.14 국회의 대통령 탄핵소추안 가결|2025.04.04 헌법재판소의 탄핵 인용으로 대통령 파면",
    ],
  ];
  const keys = [
    ["농지 개혁|삼백", "북진", "발췌|사사오입|4·19"],
    ["경제 개발", "후 통일", "의원 내각제"],
    [
      "경제 개발 5개년|경부|중화학|제4차",
      "선 건설|7·4 남북 공동 성명|민족 대단결",
      "직선제|3선|제7대|통일 주체 국민 회의|제9대",
    ],
    ["석유 파동", "", "12·12|5·18"],
    ["3저|저달러", "이산가족", "간선제|제12대|6월 민주|직선제"],
    ["무역 수지", "북방|유엔|남북 기본 합의서|비핵화", "여소야대|3당"],
    ["금융 실명제|OECD|외환", "민족 공동체", "문민정부|조선 총독부"],
    [
      "구조 조정|IMF",
      "햇볕|금강산|6·15 남북 공동 선언|합의서",
      "여야|국가 인권 위원회",
    ],
    ["혁신 도시", "평화 번영|개성|10·4 남북 정상 선언", "지방 분권"],
    ["성장", "연평도", "4대강"],
    ["창조|세월호|국정화", "개성", "탄핵"],
    ["더불어", "판문점 선언|하노이", "코로나19"],
    ["이태원", "", "제20대|비상계엄|국회|탄핵소추안|헌법재판소"],
  ];
  let calls = [],
    scope,
    backQ = false;
  let tab = 0,
    area = 0,
    gov = -1,
    level = 0,
    pics = true,
    dates = true,
    printMode = 0,
    wrong = null,
    fields = {},
    saved = {},
    idx = [0, 0],
    picks = {},
    activeGov = 0;
  try {
    saved = JSON.parse(localStorage["galpi:modern:v1"] || "{}");
  } catch {}
  function save() {
    try {
      localStorage["galpi:modern:v1"] = JSON.stringify(saved);
    } catch {
      if ($("#storage")) $("#storage").textContent = "이 창에서만 유지";
    }
  }
  const btn = (label, fn, on = false) =>
    `<button class="${on ? "on" : ""}" data-call="${calls.push(fn) - 1}">${label}</button>`;
  const group = (items, n, key) =>
    "<div class=group>" +
    items
      .map((x, i) =>
        btn(
          x,
          () => {
            if (key === "level") level = i;

            wrong = null;
            render();
          },
          i === n,
        ),
      )
      .join("") +
    "</div>";
  const cols = () => [2, 0, 1].filter((j) => !area || area === j + 1);
  let observer;
  function markGov(i) {
    const strip = $(".jump");
    if (!strip) return;
    activeGov = i;
    strip.querySelectorAll("[data-gov]").forEach((b, k) => {
      b.classList.toggle("on", k === i);
      if (k !== i) {
        b.removeAttribute("aria-current");
        return;
      }
      b.setAttribute("aria-current", "true");
      if (
        b.offsetLeft < strip.scrollLeft ||
        b.offsetLeft + b.offsetWidth > strip.scrollLeft + strip.clientWidth
      )
        strip.scrollLeft =
          b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2;
    });
  }
  function jump(i) {
    const el = $("#g" + i);
    if (!el) return;
    el.scrollIntoView({ block: "start", behavior: "instant" });
    markGov(i);
  }
  function watchGov() {
    observer?.disconnect();
    if (!$(".jump")) return;
    const eras = [...scope.querySelectorAll(".era")];
    markGov(activeGov);
    observer = new IntersectionObserver(
      () => {
        if (!scope.host.isConnected) return observer.disconnect();
        if (
          window.scrollY + innerHeight >=
          document.documentElement.scrollHeight - 3
        )
          return;
        const current = eras
          .filter((el) => el.getBoundingClientRect().top <= 125)
          .pop();
        markGov(current ? Number(current.id.slice(1)) : 0);
      },
      { rootMargin: "-105px 0px 0px 0px" },
    );
    eras.forEach((el) => observer.observe(el));
  }
  function go(i) {
    syncHash(i);
    backQ = false;
    tab = i;
    activeGov = 0;
    wrong = null;
    render();
    scrollTo({ top: 0, behavior: "instant" });
  }
  function topicFilters() {
    const buttons = [0, 3, 1, 2].map((key) => {
      const title = key ? topics[key - 1] : "전체";
      return btn(
        title,
        () => {
          area = key;
          wrong = null;
          render();
        },
        area === key,
      ).replace(
        "<button",
        `<button aria-pressed="${area === key}" data-topic="${key}"`,
      );
    });
    return (
      '<div class="topics" role="group" aria-label="학습 영역">' +
      buttons.join("") +
      "</div>"
    );
  }
  function controls() {
    return `<div class=bar>${tab ? group(["핵심어 복습", "사건명 복습", "전체 백지"], level, "level") : ""}${topicFilters()}${tab ? `<select aria-label="정부 선택" data-filter="gov"><option value="-1">모든 정부</option>${names.map((x, i) => `<option value="${i}" ${i === gov ? "selected" : ""}>${x}</option>`).join("")}</select>${level < 2 ? `<label><input type=checkbox ${dates ? "checked" : ""} data-filter="dates"> 연도 표시</label>` : ""}` : `<label><input type=checkbox ${pics ? "checked" : ""} data-filter="pics"> 기록 사진 표시</label>`}</div>
${tab ? `<div class=studyline><small>${level === 2 ? "기억나는 내용을 쓰고 모범 연표와 비교해 보세요." : "사건의 흐름을 떠올리며 빈칸을 완성해 보세요."}</small><span id=storage>✓ 자동 저장</span><div>${btn("학습지 ▾", sheetOptions)}${btn("↻ 초기화", clearRange)}</div></div>` : ""}
${(!tab || gov < 0) && !wrong ? "<div class=jump>" + (backQ ? btn("← 문제 복귀", () => go(backQ), true) : "") + names.map((n, i) => (i === 12 && area === 2 ? "" : btn(`<span>${n}</span><small>${!tab || (dates && level !== 2) ? rows[i][1].slice(0, 4) : ""}</small>`, () => jump(i), i === activeGov).replace("<button", `<button data-gov="${i}"`))).join("") + "</div>" : ""}`;
  }
  const photoAt = [
    "발췌 개헌",
    "유신 헌법",
    "6월 민주 항쟁",
    "제1차 남북",
    "경부 고속",
    "중화학 공업",
  ];
  function event(i, j, v, k) {
    let [, y = "", t] = v.match(/^(?:(\d[0-9.·~]*(?:년대 중반|년대)?) )?(.+)$/),
      id = [level, i, j, k].join("_"),
      a = level ? t : keys[i][j].split("|")[k],
      doc = sources.findIndex((x) => v.includes(x[1])),
      p = photoAt.findIndex((x) => v.includes(x)),
      html = t;
    if (tab === 1 && level === 0) {
      const prompts = {
        "0_0_0": [
          "{농지 개혁}은 유상 매수·유상 분배를 원칙으로 했다.",
          "농지 개혁",
        ],
        "0_2_2": [
          "3·15 부정 선거에 항의한 {4·19} 혁명으로 이승만 대통령이 하야했다.",
          "4·19",
        ],
        "1_2_0": ["제2공화국은 {의원 내각제}를 채택했다.", "의원 내각제"],
        "2_1_1": ["남북은 {7·4} 남북 공동 성명을 발표했다.", "7·4"],
        "2_1_2": ["통일의 3대 원칙은 자주·{평화}·민족 대단결이다.", "평화"],
        "4_0_0": ["저유가·저금리·저달러로 {3저} 호황을 맞았다.", "3저"],
        "5_1_2": [
          "남북은 화해·불가침·교류 협력을 담은 {남북 기본 합의서}를 채택했다.",
          "남북 기본 합의서",
        ],
        "12_2_4": [
          "{헌법재판소}가 탄핵을 인용해 대통령을 파면했다.",
          "헌법재판소",
        ],
      };
      const prompt = prompts[[i, j, k].join("_")];
      if (prompt) {
        if (a !== prompt[1]) id += "_v6";
        t = prompt[0].replace(/[{}]/g, "");
        a = prompt[1];
      }
    }
    if (tab === 1 && level === 1 && i === 2 && j === 1 && k === 1) {
      t = "남북이 통일의 3대 원칙을 밝힌 문서 · 7·4 남북 공동 성명";
      a = "7·4 남북 공동 성명";
    }
    if (tab === 1 && wrong && !wrong.includes(id)) return "";
    if (tab === 1 && level !== 2) {
      fields[id] = a;
      let inp =
        printMode === 2
          ? "<b class=ok>" + a + "</b>"
          : `<input aria-label="${names[i]} ${topics[j]} ${k + 1}번" autocomplete=off class=answer id="a${id}" style="width:${level ? "100%" : Math.min(23, a.length + 2) + "em"}" value="${printMode ? "" : esc(saved[id] || "")}" data-field="${id}" enterkeyhint="next">`;
      html =
        t.replace(a, () => inp) +
        (printMode
          ? ""
          : btn("확인", () => check(id)).replace('class=""', 'class="check"') +
            `<span aria-live=polite class=feedback id=f${id}></span>`);
    }
    if (!tab) {
      if (doc >= 0)
        html = `<button class=doclink data-doc="${doc}">${t} ↗</button>`;
      if (v.startsWith("1962~1971"))
        html += '<small class="plan-start">제1차는 군정기에 시작</small>';
      if (v.startsWith("2025.04.04"))
        html +=
          '<a class="plan-start" href="https://ccourt.go.kr/site/kor/ex/bbs/View.do?bcIdx=4253958&cbIdx=1106" target="_blank" rel="noopener">헌법재판소 결정 요지 ↗</a>';
      if (pics && p >= 0) html += photoButton(photos[p]);
    }
    if (!y || (tab && !dates && level !== 2))
      return `<div class=event>${html}</div>`;
    const date = y.replace("~", "–");
    return `<div class="event dated"><span class="date${y.length > 4 ? " long" : ""}">${date}</span><div class="event-body">${html}</div></div>`;
  }
  // The same visual key identifies each topic across the timeline and workbook.
  const topicIcons = [
    '<path d="M3 20h18M5 16v-4h3v4M11 16V9h3v7M17 16V6h3v10M3 8l5-4 4 1 7-3"/>',
    '<path d="M4 4h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-4-3h-4a2 2 0 0 1-2-2M6 8.5h6"/>',
    '<path d="M2 8l10-5 10 5H2ZM5 11v6m4.7-6v6m4.6-6v6m4.7-6v6M3 20h18"/>',
  ];
  function topicTitle(j) {
    return `<h3><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${topicIcons[j]}</svg>${topics[j]}</h3>`;
  }
  function lane(i, j) {
    let list = data[i][j] ? data[i][j].split("|") : [],
      body = list.map((v, k) => event(i, j, v, k)).join("");
    if (wrong && !body) return "";
    if (tab && level === 2 && list.length && printMode !== 2) {
      let id = "free" + i + j;
      fields[id] = list.join(" / ");
      body = `<div class=event><textarea aria-label="${names[i]} ${topics[j]}" rows="${Math.max(3, list.length)}" data-field="${id}">${printMode ? "" : esc(saved[id] || "")}</textarea><details><summary>모범 연표</summary>${body}</details></div>`;
    }
    return `<div class="lane c${j}">${topicTitle(j)}${body || "<div class=event>—</div>"}</div>`;
  }
  function tree() {
    fields = {};
    return rows
      .map((r, i) => {
        if (tab && gov >= 0 && i !== gov) return "";
        if (i === 12 && area === 2)
          return gov === 12 && tab
            ? '<p class="sub">선택한 정부에 이 영역의 수록 내용이 없습니다.</p>'
            : "";
        let visibleCols = cols().filter((j) => i !== 12 || j !== 1);
        let body = visibleCols.map((j) => lane(i, j)).join("");
        return !body
          ? ""
          : `<section id=g${i} class="era" style="--n:${visibleCols.length}"><div class=head>${!tab || (dates && level !== 2) ? `<span class=year aria-label="${r[1]}">${r[1].replace("–", "<i aria-hidden=true></i>")}</span>` : ""}<h2>${r[0]}</h2>${tab ? "" : "<small>" + summaries[i] + "</small>"}</div><div class=grid>${body}</div></section>`;
      })
      .join("");
  }
  function writeAnswer(id, el) {
    saved[id] = el.value;
    save();
    if ($("#f" + id)) $("#f" + id).textContent = "";
    progress();
  }
  function progress() {
    let ids = Object.keys(fields);
    if ($("#count"))
      $("#count").textContent =
        ids.filter((id) => saved[id]?.trim()).length +
        " / " +
        ids.length +
        " 작성";
  }
  function nextField(e, el) {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      let ar = [...scope.querySelectorAll(".answer")],
        n = ar[ar.indexOf(el) + 1];
      if (n) {
        n.focus();
        n.scrollIntoView({ block: "center" });
      } else el.blur();
    }
  }
  const norm = (x) =>
    (x || "")
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[\s·ㆍ.,~・-]/g, "")
      .replace(/국제연합|un$/g, "유엔")
      .replace(/국제통화기금/g, "imf")
      .replace(/경제협력개발기구/g, "oecd");
  const correct = (id) => {
    const typed = norm(saved[id]),
      target = norm(fields[id]);
    return (
      typed === target ||
      Boolean(
        typed &&
        level === 1 &&
        target.replace(
          /(시행|발표|채택|시작|추진|설치|개통|발생|제정|도입|형성)$/,
          "",
        ) === typed,
      )
    );
  };
  function check(id) {
    let f = $("#f" + id);
    f.textContent = correct(id) ? "✓ 정답" : "정답 예시 · " + fields[id];
    f.className = "feedback " + (correct(id) ? "ok" : "");
  }
  function toggleAll() {
    let ds = [...scope.querySelectorAll("details")],
      show = ds.some((d) => !d.open);
    ds.forEach((d) => (d.open = show));
  }
  function grade() {
    let ids = Object.keys(fields);
    ids.forEach(check);
    $("#count").textContent =
      ids.filter(correct).length + " / " + ids.length + " 정답";
  }
  function retry() {
    let ids = Object.keys(fields).filter(
      (id) => saved[id]?.trim() && !correct(id),
    );
    if (!ids.length) {
      $("#count").textContent = "작성한 답 중 오답 없음";
      return;
    }
    wrong = ids;
    render();
    scrollTo({ top: 0, behavior: "instant" });
  }
  function clearRange() {
    if (confirm("현재 보이는 답안만 지울까요?")) {
      Object.keys(fields).forEach((id) => delete saved[id]);
      save();
      render();
    }
  }
  function sheetOptions() {
    const d = $("#docDialog");
    d.innerHTML = `<button data-close style="float:right">닫기 ×</button><h2>학습지</h2><p>선택한 범위를 A4 가로로 출력하거나 PDF로 저장할 수 있어요.</p><div class="flex"><button data-sheet="1" class="primary">학생용 빈칸 학습지</button><button data-sheet="2">교사용 정답지</button></div>`;
    d.querySelectorAll("[data-sheet]").forEach(
      (button) =>
        (button.onclick = () => {
          d.close();
          paper(Number(button.dataset.sheet));
        }),
    );
    d.showModal();
  }
  function paper(n) {
    const y = scrollY;
    printMode = n;
    render();
    try {
      window.print();
    } finally {
      printMode = 0;
      render();
      window.scrollTo({ top: y, behavior: "instant" });
    }
  }
  function render() {
    const offset = $(".jump")?.scrollLeft || 0;
    calls = [];
    $("nav").innerHTML = tabs
      .map((x, i) =>
        btn("<small>0" + (i + 1) + "</small>" + x, () => go(i), i === tab),
      )
      .join("");
    $("#content").innerHTML =
      tab > 1
        ? quiz()
        : `<div class=paper>한국사 2　·　현대사 ${printMode === 2 ? "정답지" : "백지 연표"}　　　　1학년 ____반 ____번　이름 __________________</div>${controls()}${tree()}${
            !tab
              ? ""
              : `<div class=bottom><span id=count class=sub aria-live=polite></span>${
                  level === 2
                    ? btn("모범 연표 보기 / 접기", toggleAll)
                    : btn("전체 확인", grade, true) +
                      (wrong
                        ? btn("전체 복귀", () => {
                            wrong = null;
                            render();
                          })
                        : btn("오답만 보기", retry))
                }</div>`
          }`;
    if ($(".jump")) $(".jump").scrollLeft = offset;
    watchGov();
    progress();
    record();
  }
  const pdf =
    "https://wdown.ebsi.co.kr/W61001/01exam/20220324/go1/his_main_mun_OE729E7M.pdf#page=4";
  const practice = [
    [
      "경제 × 통일",
      "3저 호황이 시작된 정부에서 있었던 남북 교류는?",
      "국제 유가와 금리, 달러 가치가 낮아지면서 우리나라의 수출에 유리한 환경이 조성되었다.",
      "남북 기본 합의서 채택|이산가족 고향 방문단 첫 교환|금강산 관광 시작|남북한 유엔 동시 가입|개성 공단 가동 시작",
      1,
      "1980년대 중반 전두환 정부가 단서입니다. 1985년 남북 이산가족이 서울과 평양을 오갔습니다. 합의서 채택과 유엔 가입은 1991년입니다.",
      4,
    ],
    [
      "사료 읽기",
      "이 문서가 발표된 해에 일어난 정치적 변화는?",
      excerpts[0].join("\n"),
      "대통령 직선제 도입을 위한 발췌 개헌|3선 개헌|유신 헌법 제정|6월 민주 항쟁|문민정부 출범",
      2,
      "자주·평화·민족 대단결은 1972년 7·4 남북 공동 성명의 세 원칙입니다. 그해 유신 헌법으로 대통령 선거가 간선제로 바뀌었습니다.",
      2,
    ],
    [
      "사진 읽기",
      "사진 속 민주화 운동이 이끌어 낸 개헌의 결과는?",
      2,
      "대통령 5년 단임 직선제|초대 대통령 중임 제한 철폐|의원 내각제 도입|대통령 3선 허용|통일 주체 국민 회의 설치",
      0,
      "1987년 6월 민주 항쟁 이후 제9차 개헌으로 대통령 직선제와 5년 단임제가 확립되었습니다.",
      4,
    ],
    [
      "시기 판단",
      "두 사건 사이에 발생한 일은?",
      "(가) 남북한 유엔 동시 가입\n(나) 금강산 관광 시작",
      "7·4 남북 공동 성명 발표|6월 민주 항쟁|제1차 남북 정상 회담|금융 실명제 시행|판문점 선언 발표",
      3,
      "1991년과 1998년 사이에 김영삼 정부가 금융 실명제를 시행했습니다. 1993년의 일입니다.",
      6,
    ],
    [
      "사료 비교",
      "이 합의서가 채택된 정부에서 추진한 외교 정책은?",
      excerpts[1][1] + "\n" + excerpts[1][2],
      "한일 국교 정상화|북방 외교|햇볕 정책|평화 번영 정책|한미 상호 방위 조약 체결",
      1,
      "서로의 체제 인정과 불가침이 단서입니다. 1991년 남북 기본 합의서를 채택한 노태우 정부는 북방 외교를 추진했습니다.",
      5,
    ],
    [
      "시간 순서",
      "남북 관계의 변화를 이른 순서대로 배열하면?",
      "ㄱ. 판문점 선언　　ㄴ. 6·15 남북 공동 선언\nㄷ. 남북 기본 합의서　　ㄹ. 10·4 남북 정상 선언",
      "ㄱ → ㄴ → ㄷ → ㄹ|ㄴ → ㄷ → ㄹ → ㄱ|ㄷ → ㄹ → ㄴ → ㄱ|ㄹ → ㄷ → ㄱ → ㄴ|ㄷ → ㄴ → ㄹ → ㄱ",
      4,
      "1991년 노태우 → 2000년 김대중 → 2007년 노무현 → 2018년 문재인 정부 순입니다.",
      11,
    ],
    [
      "사진 읽기",
      "사진 속 두 정상이 합의한 문서는?",
      3,
      "판문점 선언|남북 기본 합의서|6·15 남북 공동 선언|7·4 남북 공동 성명|10·4 남북 정상 선언",
      2,
      "2000년 평양에서 김대중 대통령과 김정일 국방위원장이 처음으로 남북 정상 회담을 열고 6·15 남북 공동 선언을 발표했습니다.",
      7,
    ],
  ];
  const exams = [
    [
      "2022년 3월 고1 한국사 · 19번",
      "이승만 대통령의 하야로 이어진 시민 저항의 직접적인 계기는?",
      "1960년 학생과 시민의 시위 이후 과도 정부가 들어섰고, 의원 내각제를 채택하는 개헌이 이루어졌다.",
      "신탁 통치 논쟁|순종의 장례|남한 단독 선거 추진|광주 민주화 운동|3·15 부정 선거",
      4,
      "3·15 부정 선거에 대한 항의가 4·19 혁명으로 이어졌습니다. 5·18 민주화 운동은 1980년의 일입니다.",
      0,
    ],
    [
      "2022년 3월 고1 한국사 · 20번",
      "자료 속 대통령의 임기 중에 있었던 일은?",
      "2000년 6월, 평양을 방문한 대통령이 귀국해 국민에게 남북 정상이 서명한 선언의 의미를 설명했다.",
      "최씨 무신 정권의 교정도감 설치|갑오개혁 중 홍범 14조 공포|유엔의 한반도 총선 결의|남북의 개성 공단 개발 합의|제헌 국회의 반민 특위 구성",
      3,
      "첫 남북 정상 회담이 열린 김대중 정부 시기입니다. 2000년 8월에 개성 공단 건설·운영 합의서를 체결했고, 2002년에는 남북 당국이 건설에 합의했습니다. 실제 착공은 노무현 정부 때인 2003년 6월입니다.",
      7,
    ],
  ];
  function quiz() {
    let qs = tab === 2 ? practice : exams,
      n = idx[tab - 2],
      q = qs[n],
      id = tab + "-" + n,
      p = picks[id],
      done = p !== undefined;
    return `<article><div class=heading><strong>${tab === 2 ? "갈피 연습 문제" : "전국연합학력평가 · 기출 재구성"}</strong><small>${n + 1} / ${qs.length}</small></div><div class=flex>${qs.map((a, i) => btn((picks[tab + "-" + i] === undefined ? "" : picks[tab + "-" + i] === a[4] ? "✓ " : "× ") + (i + 1), () => moveQ(i), i === n)).join("")}</div><hr style="border:0;border-top:1px solid #dae4de;margin:20px 0"><div class=heading><small>${q[0]}</small>${tab === 3 ? '<a class=sub href="' + pdf + '" target=_blank>EBSi 원문 4쪽 ↗</a>' : ""}</div><h2>${q[1]}</h2>${typeof q[2] === "number" ? '<img alt="탐구 사진" src="' + photos[q[2]].url + '">' : "<blockquote>" + q[2] + "</blockquote>"}${q[3]
      .split("|")
      .map(
        (a, i) =>
          `<button class="choice ${done && i === q[4] ? "good" : p === i ? "bad" : ""}" data-pick="${i}" ${done ? "disabled" : ""}>${"①②③④⑤"[i]}　${a}</button>`,
      )
      .join("")}
${
  done
    ? `<div class=note><b>${p === q[4] ? "정답입니다" : "다시 살펴보세요"} · 정답 ${q[4] + 1}번</b><p>${q[5]}</p>${q === exams[1] ? '<p><a class="sub" href="https://theme.archives.go.kr/next/govpo/detail.do?policySeq=610" target="_blank" rel="noopener">국가기록원 · 개성 공단 추진 과정 ↗</a></p>' : ""}${btn(
        "관련 연표 보기",
        () => {
          backQ = tab;
          area = 0;
          goToEvent(q[6]);
        },
      )}</div>`
    : ""
}
<div class=heading>${n ? btn("← 이전", () => moveQ(n - 1)) : "<span></span>"}${n < qs.length - 1 ? btn("다음 →", () => moveQ(n + 1), true) : btn("다시 풀기", restart)}</div></article>`;
  }
  function moveQ(i) {
    idx[tab - 2] = i;
    render();
    scrollTo({ top: 0, behavior: "instant" });
  }
  function restart() {
    sessions[tab] = {};
    Object.keys(picks)
      .filter((k) => k.startsWith(tab + "-"))
      .forEach((k) => delete picks[k]);
    moveQ(0);
  }
  const paths = ["timeline", "workbook", "practice", "exams"];
  const sessions = { 2: {}, 3: {} };
  function syncHash(i) {
    const hash = "#modern/" + paths[i];
    if (location.hash !== hash) history.replaceState(null, "", hash);
  }
  function goToEvent(i) {
    tab = 0;
    syncHash(0);
    render();
    jump(i);
  }
  function record() {
    const host = document.querySelector("#modern-record");
    if (!host) return;
    host.replaceChildren();
    if (tab < 2) return;
    const qs = tab === 2 ? practice : exams;
    if (!qs.every((_, i) => picks[tab + "-" + i] !== undefined)) return;
    const items = qs.map((q, i) => ({
      label: i + 1,
      correct: picks[tab + "-" + i] === q[4],
      detail: q[0],
    }));
    const missing = items.findIndex((x) => !x.correct);
    host.innerHTML = window.GalpiLearningRecord.render({
      session: sessions[tab],
      title: "대한민국, 시대를 잇다",
      kind: tabs[tab],
      score: items.filter((x) => x.correct).length,
      total: items.length,
      items,
      complete: true,
      rewardEligible: false,
      weak: missing < 0 ? "" : qs[missing][0] + "부터 다시 확인해 보세요.",
    });
    if (missing >= 0) {
      const retry = document.createElement("button");
      retry.className = "btn primary";
      retry.textContent = "틀린 문제 다시 풀기";
      retry.onclick = () => {
        items.forEach((item, i) => {
          if (!item.correct) delete picks[tab + "-" + i];
        });
        sessions[tab] = {};
        moveQ(missing);
      };
      host.prepend(retry);
    }
  }
  function bind() {
    scope.addEventListener("input", (e) => {
      if (e.target.dataset.field) writeAnswer(e.target.dataset.field, e.target);
    });
    scope.addEventListener("keydown", (e) => {
      if (e.target.matches(".answer")) nextField(e, e.target);
    });
    scope.addEventListener("change", (e) => {
      const el = e.target;
      switch (el.dataset.filter) {
        case "dates":
          dates = el.checked;
          break;
        case "pics":
          pics = el.checked;
          break;
        case "gov":
          gov = +el.value;
          wrong = null;
          break;
        default:
          return;
      }
      render();
    });
    scope.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const d = b.dataset;
      if (d.call !== undefined) calls[+d.call]();
      if (d.photo !== undefined) openPhoto(+d.photo);
      if (d.doc !== undefined) openDoc(+d.doc);
      if (d.close !== undefined) $("#docDialog").close();
      if (d.pick !== undefined) {
        picks[tab + "-" + idx[tab - 2]] = +d.pick;
        render();
      }
    });
  }
  function open(i = 0, fromHash = false) {
    const root = document.getElementById("content");
    setNav("history");
    document.body.classList.remove("teacher-mode");
    if (!fromHash) history.pushState(null, "", "#modern/" + paths[i]);
    root.innerHTML =
      '<section class="learning-v2 modern-lesson"><style>@page{size:A4 landscape;margin:10mm}</style><div class="modern-toolbar"><button class="page-return" data-nav="history">← 한국사2</button><div data-classroom-slot></div></div><galpi-modern role="tabpanel" id="modern-panel" aria-label="대한민국, 시대를 잇다"></galpi-modern><div id="modern-record"></div></section>';
    scope = document
      .getElementById("modern-panel")
      .attachShadow({ mode: "open" });
    scope.innerHTML =
      '<link rel="stylesheet" href="modern-history.css?v=6">' +
      "<main><div class=hero><small>한국사 2　 /　 현대사　 <b>1948 – 2025</b></small><h1>대한민국, <span>시대를 잇다</span></h1><p>정부별로 정치와 경제, 남북 관계의 변화를 비교해 보세요.</p></div><nav></nav><div id=content></div></main><dialog id=docDialog></dialog>\n";
    $(".hero").insertAdjacentHTML(
      "beforeend",
      `<svg aria-hidden="true" class="river" viewBox="0 0 460 134" fill="none">
<circle cx="335" cy="53" r="38" fill="#ffce78"/>
<path d="M0 113Q33 96 64 99T140 77Q160 56 199 74T264 66Q293 49 325 69T408 71L460 55V134H0" fill="#d4e6e5"/>
<path d="M85 106Q160 99 211 65Q225 57 253 72L347 109" fill="#91bcb5"/>
<g fill="#40756f"><path d="M218 63l1-29h4l1 29zM216 31h10v6h-10zM215 27h12v3h-12zM220 9h2v18h-2z"/><path d="M221 0v12" stroke="#40756f"/></g>
<path d="M220 77h18v25h5V89h15v12h5V74h22v32h7V87h11v14h14V67h13V54h4v13h7v35h7V84h16v15h5V72h22v28h5V89h12V59h24v47h28v18H220" fill="#76a2ae"/>
<path d="M271 79v18m7-18v18m46-23v23m7-23v23m46-20v17m7-17v17m32-29v32m8-32v32" stroke="#dbebee" stroke-width="2" stroke-dasharray="3 3"/>
<path d="M10 119Q84  90 125 98T244 103T371 100T460 86V134H10" fill="#488375"/>
<path d="M0 114h460v20H0" fill="#a2cdcf"/>
<path d="M28 112H460M70 112v10m95-10v10m95-10v10m95-10v10m95-10v10" stroke="#365b62" stroke-width="3"/>
<path d="M70 110q47-44 95 0q47-44 95 0q47-44 95 0q47-44 95 0M90 97v13m28-21v21m27-13v13m40-13v13m28-21v21m27-13v13m40-13v13m28-21v21m27-13v13m40-13v13m28-21v21m27-13v13" stroke="#bf6354" stroke-width="2.5"/>
<path d="M90 127h63m32-5h50m51 6h71m12-8h33" stroke="white" opacity=".7" stroke-width="2"/>
<path d="M138 38q6-2 10 4q3-7 10-6m5-10q4-2 8 3q3-5 8-5" stroke="#426f71" stroke-width="1.8"/>
</svg>
`,
    );
    bind();
    go(i);
    root.focus({ preventScroll: true });
  }
  window.GalpiModern = {
    open,
    openRoute(hash) {
      const match = /^#modern(?:\/(timeline|workbook|practice|exams))?$/.exec(
        hash,
      );
      if (!match) return false;
      open(Math.max(0, paths.indexOf(match[1])), true);
      return true;
    },
  };
})();
