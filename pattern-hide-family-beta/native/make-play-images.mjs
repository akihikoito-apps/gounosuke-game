// Google Play の掲載用画像。9:16 の画面写真（見出し付き）と、1024×500 のフィーチャー グラフィック。
// 使い方（native フォルダで）: node build-www.mjs && PLAY=1 node store-shots.mjs && node make-play-images.mjs → store-shots/play/
import { chromium } from '@playwright/test';
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const src = join(here, 'store-shots');
const out = join(src, 'play');
mkdirSync(out, { recursive: true });
const CAPTIONS = {
  title: ['もように まぎれて', 'かくれんぼ'],
  courses: ['つぎの ごほうびが', 'みえるから がんばれる'],
  course5: ['ぼうしや うごく どうぶつで', 'だんだん むずかしく'],
  myroom: ['なかまと かぐで', 'じぶんの へや'],
  stickers: ['みつけて あつめる', 'シールちょう'],
  dino: ['追加パック', 'きょうりゅうの たに'],
};
const FONT = `'Hiragino Maru Gothic ProN','Yu Gothic UI','Yu Gothic','Meiryo',sans-serif`;
const SIZES = { play: [1080, 1920, 412 / 840], playtab: [1440, 2560, 800 / 1280] };
const b = await chromium.launch();
async function render(html, W, H, name) {
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await p.setContent(html);
  await p.waitForTimeout(300);
  await p.screenshot({ path: join(out, name) });
  await p.close();
}
const uri = (f, t) => `data:${t};base64,` + readFileSync(f).toString('base64');
for (const f of readdirSync(src).filter((f) => /^(play|playtab)-\d+-\w+\.png$/.test(f))) {
  const [dev, , key] = f.replace('.png', '').split('-');
  const [W, H, ar] = SIZES[dev];
  const cap = CAPTIONS[key];
  const capH = Math.round(H * 0.165);
  let h = H - capH - Math.round(H * 0.035);
  let w = Math.round(h * ar);
  await render(`<!doctype html><meta charset="utf-8"><style>
    html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden}
    body{background:repeating-linear-gradient(90deg,#fff6e8 0 ${W / 30}px,#fdebd6 ${W / 30}px ${W / 15}px);font-family:${FONT};color:#4a3a40;display:flex;flex-direction:column;align-items:center}
    .cap{height:${capH}px;display:flex;flex-direction:column;justify-content:center;align-items:center;font-weight:800;font-size:${Math.round(W * 0.069)}px;line-height:1.28;letter-spacing:.04em}
    .cap span:last-child{background:linear-gradient(transparent 62%,#ffd66b 62% 92%,transparent 92%);padding:0 .2em}
    .shot{width:${w}px;height:${h}px;border-radius:${Math.round(W * 0.045)}px;overflow:hidden;border:${Math.round(W * 0.008)}px solid #4a3a40;box-shadow:0 ${Math.round(W * 0.012)}px 0 rgba(74,58,64,.25);box-sizing:border-box}
    .shot img{width:100%;height:100%;display:block}
  </style><div class="cap"><span>${cap[0]}</span><span>${cap[1]}</span></div><div class="shot"><img src="${uri(join(src, f), 'image/png')}"></div>`, W, H, f);
}
// フィーチャー グラフィック：アプリの起動画面と同じ絵を右に、題名を左に
await render(`<!doctype html><meta charset="utf-8"><style>
  html,body{margin:0;width:1024px;height:500px;overflow:hidden;font-family:${FONT};color:#4a3a40}
  body{background:repeating-linear-gradient(90deg,#fff6e8 0 34px,#fdebd6 34px 68px);position:relative}
  .art{position:absolute;right:20px;top:20px;width:500px;height:460px;display:flex;align-items:center;justify-content:center}
  .art img{height:400px;width:400px;border-radius:88px;border:8px solid #4a3a40;box-shadow:0 12px 0 rgba(74,58,64,.22);box-sizing:border-box}
  .t{position:absolute;left:64px;top:0;height:500px;display:flex;flex-direction:column;justify-content:center;font-weight:800}
  .t b{font-size:86px;line-height:1.18;letter-spacing:.04em}
  .t span{margin-top:26px;font-size:30px;letter-spacing:.04em;align-self:flex-start;background:linear-gradient(transparent 60%,#ffd66b 60% 94%,transparent 94%);padding:0 .2em}
</style><div class="t"><b>もようの<br>かくれんぼ</b><span>もように まぎれた ともだちを さがそう</span></div>
<div class="art"><img src="${uri(join(here, '..', 'art', 'app', 'icon.svg'), 'image/svg+xml')}"></div>`, 1024, 500, 'feature-1024x500.png');
await b.close();
