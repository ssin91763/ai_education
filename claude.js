// api/claude.js
//
// 이 파일 하나가 "프록시 서버"의 전부입니다.
// 학생들의 브라우저는 절대 Anthropic API 키를 보지 못하고,
// 대신 이 함수(Vercel이 대신 실행해주는 작은 코드 조각)를 거쳐서만
// Claude에게 요청을 보냅니다.
//
// 실제 API 키는 이 파일 안에 적지 않고, Vercel 프로젝트의
// "환경 변수(Environment Variables)"에 등록합니다. (배포 가이드 참고)

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";

// 요청 1건당 최대 토큰 수를 제한해서, 혹시 모를 남용으로 인한
// 과도한 비용 발생을 막습니다. (학생용 앱은 max_tokens 1000이면 충분)
const MAX_TOKENS_CAP = 1200;

module.exports = async function handler(req, res) {
  // CORS 허용: 학생 HTML이 어느 주소에서 열리든 이 프록시를 호출할 수 있게 함
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-class-token");

  // 브라우저가 실제 요청 전에 보내는 사전 확인 요청(preflight) 처리
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "POST 요청만 허용됩니다." });
    return;
  }

  // 간단한 "학급 암호" 체크 — 이 값을 모르는 외부인이 프록시 주소를
  // 알아내더라도 함부로 호출해서 API 비용을 쓰지 못하도록 막는 최소한의 장치입니다.
  // CLASS_TOKEN을 Vercel에 등록하지 않았다면 이 체크는 건너뜁니다.
  const expectedToken = process.env.CLASS_TOKEN;
  if (expectedToken) {
    const providedToken = req.headers["x-class-token"];
    if (providedToken !== expectedToken) {
      res.status(403).json({ error: "인증에 실패했습니다 (class token 불일치)." });
      return;
    }
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "서버에 ANTHROPIC_API_KEY 환경 변수가 설정되어 있지 않습니다." });
    return;
  }

  try {
    const body = req.body || {};
    const model = typeof body.model === "string" ? body.model : "claude-sonnet-5";
    const requestedMaxTokens = Number(body.max_tokens) || 1000;
    const max_tokens = Math.min(requestedMaxTokens, MAX_TOKENS_CAP);
    const system = typeof body.system === "string" ? body.system : undefined;
    const messages = Array.isArray(body.messages) ? body.messages : [];

    const upstream = await fetch(ANTHROPIC_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": ANTHROPIC_VERSION,
      },
      body: JSON.stringify({ model, max_tokens, system, messages }),
    });

    const data = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (err) {
    res.status(500).json({ error: "프록시 서버 오류: " + (err && err.message ? err.message : String(err)) });
  }
};
