import './style.css'
import javascriptLogo from './javascript.svg'
import viteLogo from '/vite.svg'
import { setupCounter } from './counter.js'

const API_KEY = import.meta.env.VITE_OPENAI_KEY;

const app = document.getElementById('app');
app.innerHTML = `
  <style>
    .chat { max-width:720px;margin:24px auto;font-family:Inter,system-ui,Arial; }
    .messages { border:1px solid #e6e6e6;padding:12px;height:320px;overflow:auto;background:#fff;border-radius:8px }
    .msg { margin:8px 0; padding:8px 12px;border-radius:12px;display:inline-block }
    .user { background:#e6f7ff; align-self:flex-end }
    .bot { background:#f5f5f5 }
    .controls { display:flex;gap:8px;margin-top:12px }
    textarea { flex:1; min-height:48px; resize:vertical;padding:8px;border-radius:6px;border:1px solid #ddd }
    button { padding:8px 12px;border-radius:6px;border:0;background:#0b5fff;color:#fff;cursor:pointer }
    .meta { color:#666;font-size:13px;margin-bottom:8px }
  </style>

  <div class="chat">
    <div class="meta">저녁 메뉴 추천 챗봇 — 간단한 설명을 입력하면 추천을 제공합니다.</div>
    <div class="messages" id="messages" aria-live="polite"></div>
    <div class="controls">
      <textarea id="input" placeholder="예: 오늘은 고기가 먹고 싶은데, 간단하고 빠른 걸로 추천해줘."></textarea>
      <button id="send">보내기</button>
    </div>
  </div>
`;

const messagesEl = document.getElementById('messages');
const inputEl = document.getElementById('input');
const sendBtn = document.getElementById('send');

let conversation = [
  { role: 'system', content: '너는 친절하고 현실적인 저녁 메뉴 추천 도우미야. 사용자의 상황(시간, 재료, 선호 등)을 고려해 3가지 추천을 제안하고, 각 추천에 짧은 이유와 예상 조리시간(분)을 포함해줘.' }
];

function appendMessage(text, who='bot') {
  const el = document.createElement('div');
  el.className = 'msg ' + (who === 'user' ? 'user' : 'bot');
  el.textContent = text;
  messagesEl.appendChild(el);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

async function callOpenAI(messages) {
  if (!API_KEY) throw new Error('VITE_OPENAI_KEY가 설정되어 있지 않습니다.');
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages,
      max_tokens: 500,
      temperature: 0.8
    })
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`API 오류: ${res.status} ${errText}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}

sendBtn.addEventListener('click', send);
inputEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send(); });

async function send() {
  const userText = inputEl.value.trim();
  if (!userText) return;
  appendMessage(userText, 'user');
  inputEl.value = '';
  conversation.push({ role: 'user', content: userText });

  const thinkingEl = document.createElement('div');
  thinkingEl.className = 'msg bot';
  thinkingEl.textContent = '추천을 준비 중...';
  messagesEl.appendChild(thinkingEl);
  messagesEl.scrollTop = messagesEl.scrollHeight;

  try {
    const reply = await callOpenAI(conversation);
    conversation.push({ role: 'assistant', content: reply });
    thinkingEl.remove();
    appendMessage(reply, 'bot');
  } catch (err) {
    thinkingEl.remove();
    appendMessage('오류 발생: ' + String(err), 'bot');
    console.error(err);
  }
}
