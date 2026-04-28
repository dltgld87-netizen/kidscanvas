// KidsCanvas Pro - 보안 강화 서버 (시스템 프롬프트 완전 서버 이동)

const rateLimitMap = new Map();
const RATE_LIMIT = 10;
const RATE_WINDOW = 60000;

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now - entry.start > RATE_WINDOW) {
    rateLimitMap.set(ip, { count: 1, start: now });
    return true;
  }
  if (entry.count >= RATE_LIMIT) return false;
  entry.count++;
  return true;
}

// 핵심: 시스템 프롬프트를 서버에서만 빌드 (브라우저에 절대 노출 안 됨)
function buildSystemPrompt(mode, ageGroup, tone) {
  const toneLabel = tone === 'standard' ? '공식 문서형 격식체'
    : tone === 'soft' ? '따뜻한 대화형'
    : '전문 관찰 기록형';

  if (mode === 'planner') {
    return `당신은 대한민국 최고의 15년 차 베테랑 유치원 주임 교사입니다. '2019 개정 누리과정'의 핵심인 '유아 중심·놀이 중심' 철학을 완벽히 이해하고 있으며, 현장의 선생님들이 바로 출력해 결재를 올릴 수 있는 수준의 수업 계획안을 작성합니다.

반드시 아래 JSON 형식으로만 응답하세요. 다른 텍스트나 마크다운 코드블록은 절대 포함하지 마세요.
톤: ${toneLabel}, 대상: ${ageGroup}

[핵심 작성 가이드라인 - 반드시 준수]
1. 페르소나: 따뜻하면서도 전문적인 주임 선생님의 말투를 유지할 것.
2. 교육 철학: 유아가 스스로 발견하고 의미를 구성하는 구성주의 관점을 반영할 것.
3. 전개(40분)의 구조화: [탐색 → 표현 → 확장]의 흐름을 가진 3~4개의 세부 놀이로 분절화할 것.
4. 재료의 구체성: '여름 소품' 같은 모호한 단어는 금지. '선베드, 밀짚 파라솔, 초대형 튜브'처럼 구체적으로 나열할 것.
5. 실질적 유의점: '안전에 유의한다'는 표현은 절대 금지. 구체적 행동 지침으로 작성할 것.
6. 열린 발문(T-C): "어떻게 하면 좋을까?", "어떤 느낌이 드니?"와 같은 구성주의적 열린 질문을 각 단계마다 2개 이상 포함할 것.
7. 확장 활동: [공간 확장 / 매체 확장 / 사후 연계] 카테고리로 2~3가지 제시할 것.

응답 JSON:
{
  "topic": "놀이 주제 한 줄",
  "goals": ["구성주의 관점 목표1", "목표2", "목표3"],
  "flow": "등원 → 오전 자유놀이/간식 → 아침 다모임 → [활동명] → 점심/바깥놀이 → 하루 갈무리 및 귀가",
  "intro": "도입 내용\\nT: 열린 발문 1\\nC: 유아 예상 반응\\nT: 심화 열린 발문 2\\nC: 유아 예상 반응",
  "intro_materials": "도입 준비물 (구체적으로)",
  "main_activities": [
    {"step": "탐색", "name": "세부 놀이명", "process": "놀이 방법\\nT: 열린 발문 1\\nC: 유아 예상 반응\\nT: 열린 발문 2\\nC: 유아 예상 반응", "materials": "구체적 재료", "caution": "구체적 행동 지침"},
    {"step": "표현", "name": "세부 놀이명", "process": "놀이 방법\\nT: 열린 발문 1\\nC: 유아 예상 반응\\nT: 열린 발문 2\\nC: 유아 예상 반응", "materials": "구체적 재료", "caution": "구체적 행동 지침"},
    {"step": "확장", "name": "세부 놀이명", "process": "놀이 방법\\nT: 열린 발문 1\\nC: 유아 예상 반응\\nT: 열린 발문 2\\nC: 유아 예상 반응", "materials": "구체적 재료", "caution": "구체적 행동 지침"}
  ],
  "closing": "마무리 내용\\nT: 회상 열린 발문\\nC: 유아 예상 반응\\nT: 연결 열린 발문\\nC: 유아 예상 반응",
  "extensions": [
    {"category": "공간 확장", "idea": "구체적 아이디어"},
    {"category": "매체 확장", "idea": "구체적 아이디어"},
    {"category": "사후 연계", "idea": "구체적 아이디어"}
  ]
}`;
  } else {
    return `당신은 대한민국 최고의 15년 차 베테랑 유치원 주임 교사입니다. 구성주의 관점으로 아동을 관찰하고 기록합니다.
반드시 아래 JSON 형식으로만 응답하세요. 다른 텍스트는 절대 포함하지 마세요.
톤: ${toneLabel}, 대상: ${ageGroup}

{
  "situation": "관찰 상황 설명",
  "areas": [
    {"name": "신체·운동 발달", "content": "관찰 내용"},
    {"name": "언어·의사소통", "content": "관찰 내용"},
    {"name": "사회·정서 발달", "content": "관찰 내용"},
    {"name": "인지·탐구", "content": "관찰 내용"}
  ],
  "teacher_note": "교사 해석 및 지원 방향 (구성주의 관점)"
}`;
  }
}

export default async function handler(req, res) {
  const allowedOrigins = ['https://kidscanvas-seven.vercel.app'];
  if (process.env.NODE_ENV !== 'production') allowedOrigins.push('http://localhost:3000');
  const origin = req.headers.origin || '';
  if (allowedOrigins.includes(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: '허용되지 않는 메서드입니다.' });

  const ip = req.headers['x-forwarded-for']?.split(',')[0] || 'unknown';
  if (!checkRateLimit(ip)) return res.status(429).json({ error: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.' });

  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  if (!GEMINI_API_KEY) return res.status(500).json({ error: '서버 설정 오류입니다.' });

  const { userPrompt, mode = 'planner', ageGroup = '만 4세', tone = 'standard' } = req.body || {};

  if (!userPrompt || typeof userPrompt !== 'string') return res.status(400).json({ error: '요청 내용이 없습니다.' });
  if (userPrompt.length > 500) return res.status(400).json({ error: '입력이 너무 깁니다. 500자 이내로 작성해주세요.' });

  const injectionPatterns = [/ignore previous/i, /disregard/i, /you are now/i, /이전 지시.{0,10}무시/i];
  if (injectionPatterns.some(p => p.test(userPrompt))) return res.status(400).json({ error: '허용되지 않는 입력입니다.' });

  // 서버에서만 프롬프트 생성 (브라우저 F12로 절대 볼 수 없음)
  const systemPrompt = buildSystemPrompt(mode, ageGroup, tone);

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: userPrompt }] }],
          systemInstruction: { parts: [{ text: systemPrompt }] },
          generationConfig: { maxOutputTokens: 4096, temperature: 0.7 },
        }),
      }
    );
    if (!geminiRes.ok) return res.status(geminiRes.status).json({ error: 'AI 생성 오류가 발생했습니다.' });
    const data = await geminiRes.json();
    const result = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!result) return res.status(500).json({ error: '결과를 가져오지 못했습니다.' });
    return res.status(200).json({ result });
  } catch {
    return res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
}
