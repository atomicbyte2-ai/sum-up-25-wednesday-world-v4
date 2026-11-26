// SPDX-License-Identifier: MIT
// build.ts — renders the Sum Up 25 v4 newspaper page and screenshots it at 1024x1024.
// Node 24, standard library only. Run: node build.ts (from the repo directory).
import { writeFileSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const PAGE = join(DIR, "page.html");
const PNG = join(DIR, "entry.png");
const SHELL =
  "/home/hatch/.cache/ms-playwright/chromium_headless_shell-1148/chrome-linux/headless_shell";

const RC = {
  eastAsia: "#c0392b",
  seAsia: "#e67e22",
  southAsia: "#b7950b",
  oceania: "#1e8449",
  middleEast: "#7d3c98",
  northAfrica: "#935116",
  subSaharan: "#117a65",
  europe: "#2471a3",
  northAmerica: "#2e4053",
  latinAmerica: "#c2185b",
  global: "#5d6d7e",
};

const badge = (label: string) => {
  const color =
    label === "CONFIRMED" ? "#1e8449" : label === "REPORTED" ? "#a86a00" : "#7d3c98";
  return `<span class="badge" style="background:${color}">${label}</span>`;
};

const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#f7f1de}
.page{width:1024px;height:1024px;padding:0 12px;background:#f7f1de;color:#161513;font-family:"Liberation Sans",sans-serif;display:flex;flex-direction:column;overflow:hidden}
/* 1 kicker */
.kicker{height:20px;flex:none;background:#161513;color:#fff;display:flex;justify-content:space-between;align-items:center;padding:0 8px;font-size:11px;letter-spacing:1px}
.kicker b{font-weight:700}
.kicker .r{font-size:10px;letter-spacing:.5px}
/* 2 masthead */
.mast{text-align:center;padding-top:3px;flex:none}
.mast h1{font-family:"DejaVu Serif",serif;font-weight:700;font-size:52px;line-height:56px;letter-spacing:-.5px;color:#141210}
.mast .sub{font-family:"DejaVu Serif",serif;font-style:italic;font-size:16px;line-height:19px;color:#a81e1e;margin-top:3px}
/* 3 number tiles */
.tiles{display:flex;margin-top:6px;border-top:2px solid #161513;border-bottom:1px solid #161513;height:50px;flex:none}
.tile{flex:1;padding:3px 7px 2px;border-left:1px solid #c9c0a8}
.tile:first-child{border-left:none}
.tile .n{font-size:23px;line-height:25px;font-weight:700;color:#a81e1e}
.tile .c{font-size:9.5px;line-height:10.5px;color:#33302a;margin-top:1px}
/* 4 region band */
.regions{display:flex;height:16px;margin-top:5px;flex:none}
.regions div{color:#fff;font-size:8.5px;font-weight:700;line-height:16px;text-align:center;white-space:nowrap;overflow:hidden}
/* 5 timeline */
.timeline{height:18px;flex:none;margin-top:5px;background:#161513;color:#fff;font-size:10px;line-height:18px;padding:0 8px;white-space:nowrap;overflow:hidden}
.timeline b{color:#ffd166;margin-right:6px}
/* 6 leads */
.leads{display:flex;gap:11px;margin-top:6px;height:216px;flex:none}
.lead{width:326px;border:1px solid #b9b09a;background:#fffdf6;display:flex;flex-direction:column;overflow:hidden}
.scene{width:100%;display:block}
.ltext{padding:5px 8px 4px;display:flex;flex-direction:column}
.kick{display:flex;justify-content:space-between;align-items:center;font-size:9.5px;font-weight:700;letter-spacing:.4px}
.kick .num{display:inline-block;width:13px;height:13px;border-radius:50%;background:#a81e1e;color:#fff;text-align:center;line-height:13px;font-size:9px;margin-right:4px}
.badge{font-size:8px;font-weight:700;color:#fff;padding:2px 5px;border-radius:2px;letter-spacing:.5px}
.lead h2{font-family:"DejaVu Serif",serif;font-weight:700;font-size:19px;line-height:21px;margin-top:3px}
.lead .body{font-size:11.5px;line-height:13.5px;margin-top:3px;color:#26241f}
.lead .why{font-size:10px;line-height:12px;color:#7a1d1d;margin-top:3px}
.lead .src{font-size:9px;color:#8a8378;margin-top:2px}
/* 7 cards */
.cards{margin-top:6px;flex:none}
.crow{display:flex;gap:7.5px;height:153px}
.crow + .crow{margin-top:6px}
.card{width:194px;border:1px solid #b9b09a;background:#fffdf6;display:flex;flex-direction:column;overflow:hidden}
.ctext{padding:4px 7px 3px;display:flex;flex-direction:column}
.card h3{font-family:"DejaVu Serif",serif;font-weight:700;font-size:14px;line-height:15.5px;margin-top:3px}
.card .body{font-size:11px;line-height:12.5px;margin-top:3px;color:#26241f}
.card .src{font-size:8.5px;color:#8a8378;margin-top:2px}
/* 8 bottom */
.bottom{display:flex;gap:12px;margin-top:6px;flex:none}
.mapcol{width:300px;flex:none}
.briefcol{flex:1}
.sect{font-size:11px;font-weight:700;letter-spacing:.4px;border-bottom:2px solid #161513;padding-bottom:2px}
.mapcol .legend{font-size:9px;line-height:11px;color:#55524a;margin-top:3px}
.briefs{display:flex;gap:14px;margin-top:4px}
.bcol{width:337px}
.bitem{display:flex;font-family:"Noto Sans Condensed",sans-serif;font-size:10.5px;line-height:11px;margin-top:0}
.bitem .bn{width:17px;flex:none;font-weight:700}
.bitem .bp{font-weight:700}
.bitem .claim{color:#8a8378;font-style:italic}
/* 9 date check */
.datecheck{margin-top:5px;border:1.5px solid #a81e1e;padding:3px 7px;font-size:8.5px;line-height:10.5px;flex:none}
.datecheck b{color:#a81e1e}
/* 10 footer */
.footer{margin-top:4px;font-size:8px;line-height:10px;color:#55524a;flex:none}
</style></head><body><div class="page">

<div class="kicker"><b>THE WORLD IN ONE DAY</b><span class="r">50 STORIES &middot; 11 REGIONS &middot; ALL FIRST REPORTED ON WEDNESDAY 25 NOVEMBER 2026</span></div>

<div class="mast"><h1>Wednesday 25 November 2026</h1>
<div class="sub">AI doubts sink Asian chip stocks &middot; US proposes tariffs on 14 economies &middot; Pakistani is first foreigner aboard China&rsquo;s station</div></div>

<div class="tiles">
<div class="tile"><div class="n">&minus;6.2%</div><div class="c">Kospi close, worst day of rout</div></div>
<div class="tile"><div class="n">20%</div><div class="c">Top proposed US tariff on China</div></div>
<div class="tile"><div class="n">1st</div><div class="c">Foreigner aboard Tiangong station</div></div>
<div class="tile"><div class="n">31</div><div class="c">Killed in Cairo tanker fire</div></div>
<div class="tile"><div class="n">+26%</div><div class="c">UK energy price cap from January</div></div>
<div class="tile"><div class="n">4.3%</div><div class="c">US Q3 GDP, revised up</div></div>
</div>

<div class="regions">
<div style="width:250px;background:${RC.europe}">EUROPE 12</div>
<div style="width:110px;background:${RC.eastAsia}">EAST ASIA 6</div>
<div style="width:110px;background:${RC.middleEast}">MIDDLE EAST 6</div>
<div style="width:110px;background:${RC.subSaharan}">SUB-SAHARAN AFRICA 6</div>
<div style="width:72px;background:${RC.northAmerica}">N. AMERICA 4</div>
<div style="width:72px;background:${RC.global}">GLOBAL/SPACE 4</div>
<div style="width:56px;background:${RC.southAsia}">S. ASIA 3</div>
<div style="width:56px;background:${RC.oceania}">OCEANIA 3</div>
<div style="width:56px;background:${RC.latinAmerica}">LATIN AM. 3</div>
<div style="width:54px;background:${RC.seAsia}">SE ASIA 2</div>
<div style="width:54px;background:${RC.northAfrica}">N AFRICA 1</div>
</div>

<div class="timeline"><b>THE DAY IN UTC</b>00:18 Shenzhou-24 lifts off &middot; 00:30 Australia CPI 4.9% &middot; 03:56 Shenzhou docks &middot; ~06:30 Seoul &amp; Taipei close &middot; 13:30 US GDP 4.3% &middot; 20:00 Champions League &middot; 21:00 Wall St close</div>

<div class="leads">
<div class="lead">
<svg class="scene" width="324" height="88" viewBox="0 0 324 88"><defs><linearGradient id="gL1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e2238"/><stop offset="1" stop-color="#14456e"/></linearGradient></defs>
<rect width="324" height="88" fill="url(#gL1)"/>
<g stroke="#ffffff" stroke-opacity="0.12"><line x1="0" y1="22" x2="324" y2="22"/><line x1="0" y1="44" x2="324" y2="44"/><line x1="0" y1="66" x2="324" y2="66"/></g>
<g><rect x="30" y="52" width="7" height="12" fill="#ff7a6e"/><rect x="48" y="46" width="7" height="18" fill="#ff7a6e"/><rect x="66" y="40" width="7" height="24" fill="#ff7a6e"/><rect x="84" y="30" width="7" height="34" fill="#ff7a6e"/><rect x="102" y="20" width="7" height="44" fill="#ff7a6e"/></g>
<polyline points="8,14 40,20 75,30 110,26 150,44 195,52 240,66 290,80 320,84" fill="none" stroke="#ff5a4e" stroke-width="3"/>
<g fill="#fff"><circle cx="8" cy="14" r="3"/><circle cx="110" cy="26" r="3"/><circle cx="195" cy="52" r="3"/><circle cx="290" cy="80" r="3"/></g>
<text x="12" y="80" font-family="Liberation Sans" font-size="11" font-weight="700" fill="#ffd166">KOSPI 4,697.51</text>
<text x="196" y="14" font-family="Liberation Sans" font-size="19" font-weight="700" fill="#ffffff">KOSPI &minus;6.2%</text>
<text x="196" y="30" font-family="Liberation Sans" font-size="9.5" fill="#cfe3f5">SK HYNIX &minus;11.1%</text>
<text x="196" y="42" font-family="Liberation Sans" font-size="9.5" fill="#cfe3f5">SAMSUNG &minus;9.9%</text>
</svg>
<div class="ltext">
<div class="kick"><span><span class="num">1</span>SEOUL &middot; TOKYO &middot; TAIPEI &middot; MARKETS</span>${badge("CONFIRMED")}</div>
<h2>AI doubts crash Asia&rsquo;s chip stocks</h2>
<div class="body">Kospi closed down 6.2% at 4,697.51; SK hynix fell 11.1% and Samsung 9.9% as the AI rally fizzled.</div>
<div class="why"><b>WHY IT MATTERS &mdash;</b> Investors doubt the AI boom will pay off.</div>
<div class="src">Yonhap &middot; WSJ &middot; Korea Exchange</div>
</div></div>

<div class="lead">
<svg class="scene" width="324" height="88" viewBox="0 0 324 88"><defs><linearGradient id="gL2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7b733"/><stop offset=".55" stop-color="#e85d3d"/><stop offset="1" stop-color="#7b2d8b"/></linearGradient></defs>
<rect width="324" height="88" fill="url(#gL2)"/>
<circle cx="268" cy="20" r="13" fill="#fff3c4"/>
<rect y="58" width="324" height="30" fill="#274b73"/>
<g stroke="#ffffff" stroke-opacity="0.25"><path d="M0 66 Q20 62 40 66 T80 66 T120 66 T160 66 T200 66 T240 66 T280 66 T324 66" fill="none"/></g>
<g><rect x="52" y="30" width="14" height="14" fill="#d64545"/><rect x="68" y="30" width="14" height="14" fill="#3a7bd5"/><rect x="84" y="30" width="14" height="14" fill="#f2c14e"/><rect x="100" y="30" width="14" height="14" fill="#4caf7d"/><rect x="116" y="30" width="14" height="14" fill="#d64545"/><rect x="132" y="30" width="14" height="14" fill="#3a7bd5"/><rect x="52" y="16" width="14" height="12" fill="#4caf7d"/><rect x="68" y="16" width="14" height="12" fill="#f2c14e"/><rect x="84" y="16" width="14" height="12" fill="#d64545"/><rect x="100" y="16" width="14" height="12" fill="#3a7bd5"/></g>
<polygon points="40,46 168,46 158,60 50,60" fill="#1c2733"/>
<rect x="150" y="34" width="6" height="12" fill="#1c2733"/>
<rect x="196" y="8" width="116" height="26" fill="#a81e1e"/>
<text x="254" y="26" font-family="Liberation Sans" font-size="17" font-weight="700" fill="#fff" text-anchor="middle">UP TO 20%</text>
<text x="196" y="48" font-family="Liberation Sans" font-size="9.5" font-weight="700" fill="#fff">14 ECONOMIES</text>
<text x="12" y="80" font-family="Liberation Sans" font-size="10" fill="#dce9f5">SECTION 301 &middot; HEARINGS 25 JANUARY</text>
</svg>
<div class="ltext">
<div class="kick"><span><span class="num">2</span>WASHINGTON &middot; TRADE</span>${badge("CONFIRMED")}</div>
<h2>US proposes tariffs on 14 economies</h2>
<div class="body">China faces up to 20% (40% if no deal); Vietnam 35%, India 25%; the EU, Japan and Korea stay capped at 15%.</div>
<div class="why"><b>WHY IT MATTERS &mdash;</b> Nothing in force; hearings open 25 January.</div>
<div class="src">USTR &middot; Reuters &middot; CNBC</div>
</div></div>

<div class="lead">
<svg class="scene" width="324" height="88" viewBox="0 0 324 88"><defs><linearGradient id="gL3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04060f"/><stop offset="1" stop-color="#0b2a4a"/></linearGradient></defs>
<rect width="324" height="88" fill="url(#gL3)"/>
<g fill="#fff"><circle cx="20" cy="12" r="1.4"/><circle cx="60" cy="26" r="1"/><circle cx="120" cy="10" r="1.4"/><circle cx="180" cy="18" r="1"/><circle cx="240" cy="8" r="1.4"/><circle cx="300" cy="24" r="1"/><circle cx="90" cy="40" r="1"/><circle cx="150" cy="34" r="1.2"/><circle cx="40" cy="52" r="1"/></g>
<circle cx="292" cy="16" r="10" fill="#f5f0dc"/>
<path d="M-20 96 Q160 40 344 96 L344 88 L-20 88 Z" fill="#2a6db0" opacity="0.85"/>
<path d="M30 78 Q90 30 165 30" fill="none" stroke="#ffd166" stroke-width="1.5" stroke-dasharray="5 4"/>
<g transform="translate(150 12) rotate(35) scale(1.5)"><polygon points="0,-14 5,-4 4,12 -4,12 -5,-4" fill="#f2f2f2"/><polygon points="-5,-4 0,-14 5,-4 0,-1" fill="#d64545"/><polygon points="-4,12 4,12 7,20 0,16 -7,20" fill="#ff9f1c"/><rect x="-7" y="-2" width="3" height="8" fill="#3a7bd5"/><rect x="4" y="-2" width="3" height="8" fill="#3a7bd5"/></g>
<g><rect x="222" y="46" width="36" height="9" fill="#cfd6dd"/><rect x="258" y="46" width="36" height="9" fill="#8fa3b0"/><rect x="234" y="44" width="16" height="13" fill="#e8ecf0"/><rect x="252" y="49" width="6" height="4" fill="#d64545"/></g>
<text x="10" y="16" font-family="Liberation Sans" font-size="10" font-weight="700" fill="#fff">00:18 UTC &middot; LIFT-OFF</text>
<text x="196" y="76" font-family="Liberation Sans" font-size="10" font-weight="700" fill="#fff">03:56 UTC &middot; DOCKED</text>
<text x="240" y="40" font-family="Liberation Sans" font-size="9" font-weight="700" fill="#cfe3f5" text-anchor="middle">TIANGONG</text>
</svg>
<div class="ltext">
<div class="kick"><span><span class="num">3</span>JIUQUAN &middot; SPACE</span>${badge("CONFIRMED")}</div>
<h2>Pakistani is first foreigner aboard China&rsquo;s station</h2>
<div class="body">Shenzhou-24 lifted off at 00:18 UTC and docked at 03:56 UTC, carrying Muhammad Zeeshan Ali, 40.</div>
<div class="why"><b>WHY IT MATTERS &mdash;</b> China&rsquo;s station gets its first foreign guest.</div>
<div class="src">Xinhua &middot; AFP &middot; Reuters</div>
</div></div>
</div>

<div class="cards">
<div class="crow">
<div class="card">
<svg class="scene" width="192" height="56" viewBox="0 0 192 56"><rect width="192" height="56" fill="#0f4c5c"/><rect y="34" width="192" height="22" fill="#0a3540"/>
<polygon points="30,34 150,34 142,46 38,46" fill="#123"/><rect x="120" y="22" width="6" height="12" fill="#123"/>
<circle cx="160" cy="18" r="6" fill="#111"/><g stroke="#111" stroke-width="1.5"><line x1="160" y1="6" x2="160" y2="30"/><line x1="148" y1="18" x2="172" y2="18"/><line x1="152" y1="10" x2="168" y2="26"/><line x1="168" y1="10" x2="152" y2="26"/></g>
<polygon points="168,8 172,16 180,16 174,21 176,29 168,24 160,29 162,21 156,16 164,16" fill="#ff9f1c"/>
<rect y="40" width="192" height="16" fill="#000" opacity="0.45"/><text x="8" y="52" font-family="Liberation Sans" font-size="12" font-weight="700" fill="#fff">STRAIT OF HORMUZ</text></svg>
<div class="ctext">
<div class="kick"><span><span class="num">4</span>HORMUZ &middot; CONFLICT</span>${badge("CLAIM")}</div>
<h3>Iran says mines hit two tankers</h3>
<div class="body">The IRGC says two tankers hit mines in the strait; unverified.</div>
<div class="src">Reuters &middot; Arab News</div>
</div></div>

<div class="card">
<svg class="scene" width="192" height="56" viewBox="0 0 192 56"><rect width="192" height="56" fill="#1a1a1a"/>
<g><polygon points="20,56 30,20 40,56" fill="#ff7a1a"/><polygon points="44,56 56,12 68,56" fill="#ffb020"/><polygon points="70,56 82,24 94,56" fill="#ff5a1a"/><polygon points="100,56 112,16 124,56" fill="#ffb020"/><polygon points="128,56 140,26 152,56" fill="#ff7a1a"/></g>
<polygon points="150,44 186,44 182,52 154,52" fill="#123"/>
<text x="8" y="20" font-family="Liberation Sans" font-size="22" font-weight="700" fill="#fff">31</text>
<text x="44" y="20" font-family="Liberation Sans" font-size="11" font-weight="700" fill="#ffd166">KILLED</text>
<rect y="40" width="192" height="16" fill="#000" opacity="0.4"/><text x="8" y="52" font-family="Liberation Sans" font-size="12" font-weight="700" fill="#fff">CAIRO RING ROAD</text></svg>
<div class="ctext">
<div class="kick"><span><span class="num">5</span>CAIRO &middot; DISASTER</span>${badge("CONFIRMED")}</div>
<h3>Tanker fire kills 31 near Cairo</h3>
<div class="body">A tanker fire on Cairo&rsquo;s Ring Road killed 31 and injured 21.</div>
<div class="src">Reuters &middot; Egypt Health Ministry</div>
</div></div>

<div class="card">
<svg class="scene" width="192" height="56" viewBox="0 0 192 56"><rect width="192" height="56" fill="#f4e3c2"/>
<polygon points="28,34 64,34 64,52 28,52" fill="#f7f1de"/><polygon points="22,36 46,14 70,36" fill="#b03a2e"/><rect x="56" y="16" width="8" height="14" fill="#b03a2e"/><rect x="40" y="40" width="11" height="12" fill="#7a5a2e"/>
<polygon points="88,22 94,32 88,30 82,40 90,40 80,52 74,38 80,40 76,32 84,34" fill="#f2c14e"/>
<circle cx="158" cy="22" r="16" fill="#ffd166"/><text x="158" y="28" font-family="Liberation Sans" font-size="13" font-weight="700" fill="#7a5a00" text-anchor="middle">&pound;2,166</text>
<rect y="40" width="192" height="16" fill="#000" opacity="0.45"/><text x="8" y="52" font-family="Liberation Sans" font-size="12" font-weight="700" fill="#fff">PRICE CAP &middot; FROM 1 JAN</text></svg>
<div class="ctext">
<div class="kick"><span><span class="num">6</span>LONDON &middot; ENERGY</span>${badge("CONFIRMED")}</div>
<h3>UK energy bills to jump 26% in January</h3>
<div class="body">Ofgem lifts the price cap to &pound;2,166 a year from January.</div>
<div class="src">Ofgem &middot; BBC</div>
</div></div>

<div class="card">
<svg class="scene" width="192" height="56" viewBox="0 0 192 56"><rect width="192" height="56" fill="#23232b"/>
<g fill="#111"><rect x="8" y="30" width="14" height="26"/><rect x="26" y="22" width="12" height="34"/><rect x="42" y="32" width="16" height="24"/><rect x="62" y="26" width="12" height="30"/><rect x="78" y="34" width="18" height="22"/><rect x="100" y="24" width="12" height="32"/><rect x="116" y="30" width="16" height="26"/></g>
<g stroke="#ffb020" stroke-width="2"><line x1="150" y1="56" x2="150" y2="14"/><line x1="138" y1="26" x2="162" y2="26"/><line x1="142" y1="18" x2="158" y2="18"/></g>
<g fill="#ffd166"><circle cx="150" cy="12" r="2.5"/><circle cx="142" cy="20" r="2"/><circle cx="160" cy="22" r="2"/></g>
<polygon points="176,10 178,16 184,16 179,20 181,26 176,22 171,26 173,20 168,16 174,16" fill="#ff5a4e"/>
<rect y="40" width="192" height="16" fill="#000" opacity="0.45"/><text x="8" y="52" font-family="Liberation Sans" font-size="12" font-weight="700" fill="#fff">5 REGIONS WITHOUT POWER</text></svg>
<div class="ctext">
<div class="kick"><span><span class="num">7</span>UKRAINE &middot; WAR</span>${badge("CONFIRMED")}</div>
<h3>Russian strikes cut power in five regions</h3>
<div class="body">ZNPP lost outside power for the 17th time this year; 5 killed.</div>
<div class="src">IAEA</div>
</div></div>

<div class="card">
<svg class="scene" width="192" height="56" viewBox="0 0 192 56"><rect width="192" height="56" fill="#dff0d8"/>
<g><circle cx="26" cy="14" r="10" fill="#f2c14e" stroke="#b7950b" stroke-width="1.5"/><circle cx="46" cy="22" r="8" fill="#f2c14e" stroke="#b7950b" stroke-width="1.5"/><circle cx="166" cy="14" r="10" fill="#f2c14e" stroke="#b7950b" stroke-width="1.5"/><circle cx="180" cy="26" r="7" fill="#f2c14e" stroke="#b7950b" stroke-width="1.5"/></g>
<text x="26" y="18" font-family="Liberation Sans" font-size="9" font-weight="700" fill="#7a5a00" text-anchor="middle">TK</text>
<polygon points="76,16 64,24 72,32 76,28" fill="#186a3b"/><polygon points="116,16 128,24 120,32 116,28" fill="#186a3b"/>
<rect x="76" y="14" width="40" height="34" fill="#1e8449"/><path d="M86 14 Q96 22 106 14 L106 18 Q96 26 86 18 Z" fill="#f7f1de"/>
<rect y="40" width="192" height="16" fill="#000" opacity="0.45"/><text x="8" y="52" font-family="Liberation Sans" font-size="12" font-weight="700" fill="#fff">17,500 TAKA A MONTH</text></svg>
<div class="ctext">
<div class="kick"><span><span class="num">8</span>DHAKA &middot; LABOUR</span>${badge("CONFIRMED")}</div>
<h3>Garment wage rises to 17,500 taka</h3>
<div class="body">Bangladesh lifts the garment minimum wage from 12,500 taka.</div>
<div class="src">BSS &middot; AFP</div>
</div></div>
</div>

<div class="crow">
<div class="card">
<svg class="scene" width="192" height="56" viewBox="0 0 192 56"><defs><linearGradient id="gC9" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8956d"/><stop offset="1" stop-color="#7b4a6e"/></linearGradient></defs><rect width="192" height="56" fill="url(#gC9)"/>
<circle cx="160" cy="14" r="9" fill="#f5d76e" opacity="0.9"/>
<g fill="#2b2130"><rect x="10" y="32" width="16" height="24"/><rect x="30" y="26" width="12" height="30"/><rect x="46" y="34" width="18" height="22"/><rect x="68" y="28" width="5" height="28"/><polygon points="68,28 73,14 78,28"/><rect x="84" y="32" width="14" height="24"/><rect x="102" y="24" width="12" height="32"/></g>
<g fill="#5a4a55" opacity="0.7"><ellipse cx="60" cy="18" rx="22" ry="6"/><ellipse cx="120" cy="14" rx="26" ry="7"/></g>
<rect y="40" width="192" height="16" fill="#000" opacity="0.45"/><text x="8" y="52" font-family="Liberation Sans" font-size="12" font-weight="700" fill="#fff">GAZA CITY</text></svg>
<div class="ctext">
<div class="kick"><span><span class="num">9</span>GAZA &middot; CONFLICT</span>${badge("REPORTED")}</div>
<h3>Israeli strike kills Hamas security chief</h3>
<div class="body">Mohammad Abuelouf and his family were killed in Gaza.</div>
<div class="src">Reuters &middot; Al Jazeera &middot; AP</div>
</div></div>

<div class="card">
<svg class="scene" width="192" height="56" viewBox="0 0 192 56"><rect width="192" height="56" fill="#c9b18a"/>
<polygon points="0,56 60,8 130,56" fill="#8a6d4b"/><polygon points="60,8 130,56 192,56 150,20" fill="#7a5f40"/>
<rect x="82" y="38" width="22" height="18" fill="#1a1a1a"/><polygon points="82,38 93,30 104,38" fill="#1a1a1a"/>
<g fill="#ffd166"><circle cx="30" cy="44" r="2.5"/><circle cx="52" cy="48" r="2.5"/><circle cx="150" cy="46" r="2.5"/><circle cx="170" cy="40" r="2.5"/></g>
<rect y="40" width="192" height="16" fill="#000" opacity="0.45"/><text x="8" y="52" font-family="Liberation Sans" font-size="12" font-weight="700" fill="#fff">9 DEAD &middot; 17 TRAPPED</text></svg>
<div class="ctext">
<div class="kick"><span><span class="num">10</span>BOGOR &middot; DISASTER</span>${badge("REPORTED")}</div>
<h3>Gold-mine collapse kills 9 in Bogor</h3>
<div class="body">An illegal gold mine collapsed in Bogor; 17 miners are trapped.</div>
<div class="src">Reuters &middot; AP &middot; AFP</div>
</div></div>

<div class="card">
<svg class="scene" width="192" height="56" viewBox="0 0 192 56"><rect width="192" height="56" fill="#eaf2f8"/>
<g><polygon points="12,8 88,8 88,38 12,38" fill="#1a4d8f"/><g fill="#fff"><circle cx="70" cy="15" r="1.8"/><circle cx="78" cy="23" r="1.8"/><circle cx="66" cy="31" r="1.8"/><circle cx="78" cy="11" r="1.3"/></g><polygon points="12,8 88,8 88,15 12,15" fill="#c0392b"/><polygon points="12,31 88,31 88,38 12,38" fill="#c0392b"/><polygon points="12,8 44,23 12,38" fill="#1a4d8f"/></g>
<g><polygon points="104,8 180,8 180,38 104,38" fill="#1a4d8f"/><polygon points="104,8 180,8 180,23 104,23" fill="#1e8449"/><g fill="#ffd166"><circle cx="122" cy="15" r="1.8"/><circle cx="136" cy="15" r="1.8"/><circle cx="150" cy="15" r="1.8"/><circle cx="129" cy="19" r="1.8"/><circle cx="143" cy="19" r="1.8"/></g></g>
<rect y="40" width="192" height="16" fill="#000" opacity="0.45"/><text x="8" y="52" font-family="Liberation Sans" font-size="12" font-weight="700" fill="#fff">NO FOREIGN BASES</text></svg>
<div class="ctext">
<div class="kick"><span><span class="num">11</span>HONIARA &middot; DIPLOMACY</span>${badge("CONFIRMED")}</div>
<h3>Solomons pick Australia as security partner</h3>
<div class="body">Australia&ndash;Solomons treaty signed; no foreign bases allowed.</div>
<div class="src">ABC &middot; AFP</div>
</div></div>

<div class="card">
<svg class="scene" width="192" height="56" viewBox="0 0 192 56"><rect width="192" height="56" fill="#e8f5e9"/>
<g fill="#2e9e5b"><rect x="24" y="40" width="16" height="12"/><rect x="48" y="34" width="16" height="18"/><rect x="72" y="28" width="16" height="24"/><rect x="96" y="20" width="16" height="32"/><rect x="120" y="12" width="16" height="40"/></g>
<polyline points="24,38 56,30 80,24 104,16 128,8 152,4" fill="none" stroke="#1e8449" stroke-width="2.5"/>
<text x="148" y="20" font-family="Liberation Sans" font-size="19" font-weight="700" fill="#1e8449">4.3%</text>
<rect y="40" width="192" height="16" fill="#000" opacity="0.45"/><text x="8" y="52" font-family="Liberation Sans" font-size="12" font-weight="700" fill="#fff">US Q3 GDP &middot; REVISED UP</text></svg>
<div class="ctext">
<div class="kick"><span><span class="num">12</span>WASHINGTON &middot; ECONOMY</span>${badge("CONFIRMED")}</div>
<h3>US economy grew 4.3% in third quarter</h3>
<div class="body">GDP revised up from 3.4%; jobless claims fell 13,000 to 189,000.</div>
<div class="src">BEA</div>
</div></div>

<div class="card">
<svg class="scene" width="192" height="56" viewBox="0 0 192 56"><rect width="192" height="56" fill="#fdecea"/>
<g stroke="#c0392b" stroke-width="3" fill="none"><polyline points="16,48 48,42 80,44 112,30 144,22 176,10"/></g>
<g fill="#c0392b"><circle cx="16" cy="48" r="3"/><circle cx="80" cy="44" r="3"/><circle cx="144" cy="22" r="3"/><circle cx="176" cy="10" r="3"/></g>
<polygon points="168,4 180,4 174,14" fill="#c0392b"/>
<text x="146" y="36" font-family="Liberation Sans" font-size="19" font-weight="700" fill="#c0392b">4.9%</text>
<rect y="40" width="192" height="16" fill="#000" opacity="0.45"/><text x="8" y="52" font-family="Liberation Sans" font-size="12" font-weight="700" fill="#fff">OCTOBER CPI &middot; ABS</text></svg>
<div class="ctext">
<div class="kick"><span><span class="num">13</span>SYDNEY &middot; ECONOMY</span>${badge("CONFIRMED")}</div>
<h3>Australia&rsquo;s inflation jumps to 4.9%</h3>
<div class="body">October CPI rose from 4.3%; electricity up 25.2%.</div>
<div class="src">ABS</div>
</div></div>
</div>
</div>

<div class="bottom">
<div class="mapcol">
<div class="sect">WHERE IT HAPPENED &mdash; PINS 1&ndash;13 ARE THE PICTURED STORIES</div>
<svg width="300" height="168" viewBox="0 0 300 170" style="margin-top:4px"><rect width="300" height="170" fill="#dce9ec"/>
<g fill="#cfc7ae" stroke="#b3a888" stroke-width="0.7">
<path d="M18,58 L28,34 L48,26 L70,24 L92,30 L104,40 L96,52 L84,58 L78,72 L66,78 L52,72 L40,80 L28,74 L16,66 Z"/>
<path d="M100,16 L116,12 L122,20 L110,26 L100,22 Z"/>
<path d="M78,92 L96,86 L110,94 L106,112 L96,132 L88,138 L82,118 L76,102 Z"/>
<path d="M140,34 L156,24 L172,26 L180,36 L172,48 L158,50 L146,44 Z"/>
<path d="M136,30 L142,28 L144,34 L138,36 Z"/>
<path d="M142,58 L162,52 L182,56 L192,68 L188,88 L178,106 L164,110 L152,96 L144,78 L140,66 Z"/>
<path d="M186,30 L214,18 L248,14 L282,20 L296,32 L288,48 L272,58 L258,66 L244,80 L232,72 L216,64 L200,58 L188,46 Z"/>
<path d="M292,38 L298,36 L300,44 L294,46 Z"/>
<path d="M246,88 L254,86 L256,92 L248,94 Z"/><path d="M258,96 L266,94 L268,100 L260,102 Z"/><path d="M240,98 L246,96 L248,102 L242,104 Z"/>
<path d="M262,108 L288,102 L300,110 L292,124 L274,126 L262,118 Z"/>
<path d="M296,128 L300,126 L302,132 L298,134 Z"/>
</g>
<g font-family="Liberation Sans" font-size="8" font-weight="700" fill="#fff" text-anchor="middle">
<g><circle cx="272" cy="40" r="6.5" fill="${RC.eastAsia}" stroke="#fff" stroke-width="1.2"/><text x="272" y="43">1</text></g>
<g><circle cx="86" cy="60" r="6.5" fill="${RC.northAmerica}" stroke="#fff" stroke-width="1.2"/><text x="86" y="63">2</text></g>
<g><circle cx="238" cy="38" r="6.5" fill="${RC.global}" stroke="#fff" stroke-width="1.2"/><text x="238" y="41">3</text></g>
<g><circle cx="200" cy="58" r="6.5" fill="${RC.middleEast}" stroke="#fff" stroke-width="1.2"/><text x="200" y="61">4</text></g>
<g><circle cx="168" cy="72" r="6.5" fill="${RC.northAfrica}" stroke="#fff" stroke-width="1.2"/><text x="168" y="75">5</text></g>
<g><circle cx="148" cy="34" r="6.5" fill="${RC.europe}" stroke="#fff" stroke-width="1.2"/><text x="148" y="37">6</text></g>
<g><circle cx="172" cy="38" r="6.5" fill="${RC.europe}" stroke="#fff" stroke-width="1.2"/><text x="172" y="41">7</text></g>
<g><circle cx="232" cy="58" r="6.5" fill="${RC.southAsia}" stroke="#fff" stroke-width="1.2"/><text x="232" y="61">8</text></g>
<g><circle cx="184" cy="68" r="6.5" fill="${RC.middleEast}" stroke="#fff" stroke-width="1.2"/><text x="184" y="71">9</text></g>
<g><circle cx="252" cy="94" r="6.5" fill="${RC.seAsia}" stroke="#fff" stroke-width="1.2"/><text x="252" y="97">10</text></g>
<g><circle cx="292" cy="102" r="6.5" fill="${RC.oceania}" stroke="#fff" stroke-width="1.2"/><text x="292" y="105">11</text></g>
<g><circle cx="68" cy="44" r="6.5" fill="${RC.northAmerica}" stroke="#fff" stroke-width="1.2"/><text x="68" y="47">12</text></g>
<g><circle cx="288" cy="118" r="6.5" fill="${RC.oceania}" stroke="#fff" stroke-width="1.2"/><text x="288" y="121">13</text></g>
</g></svg>
<div class="legend">Leads 1&ndash;3, cards 4&ndash;13. Pin colour = region (see band above).<br>1 Seoul &middot; 2 Washington &middot; 3 Jiuquan &middot; 4 Hormuz &middot; 5 Cairo &middot; 6 London &middot; 7 Ukraine &middot; 8 Dhaka &middot; 9 Gaza &middot; 10 Bogor &middot; 11 Solomons &middot; 12 US &middot; 13 Sydney</div>
</div>

<div class="briefcol">
<div class="sect">ALSO ON WEDNESDAY 25 NOVEMBER &mdash; 37 MORE STORIES</div>
<div class="briefs">
<div class="bcol">
<div class="bitem"><span class="bn" style="color:${RC.europe}">14</span><span><span class="bp">ODESA &mdash;</span> Russian strike kills 2.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.subSaharan}">15</span><span><span class="bp">SUDAN &mdash;</span> RSF drones kill 19 in Blue Nile.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.eastAsia}">16</span><span><span class="bp">N. KOREA &mdash;</span> Swiss envoy expelled, 48 hours to leave.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.europe}">17</span><span><span class="bp">POLAND &mdash;</span> No-fly zone planned on eastern border.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.europe}">18</span><span><span class="bp">FRANCE &mdash;</span> Calls Putin&rsquo;s stance a &ldquo;colonial and imperialist delusion&rdquo;.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.eastAsia}">19</span><span><span class="bp">JAPAN &mdash;</span> Aims to be No. 3 AI power.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.eastAsia}">20</span><span><span class="bp">CHINA &mdash;</span> Death sentence for leaking state secrets.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.europe}">21</span><span><span class="bp">DECATHLON &mdash;</span> Hack exposes 130,000+ customers.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.latinAmerica}">22</span><span><span class="bp">MEXICO &mdash;</span> &ldquo;El Chapo Isidro&rdquo; captured with US drones.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.latinAmerica}">23</span><span><span class="bp">CARTAGENA &mdash;</span> &Eacute;xito supermarket hostages freed.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.subSaharan}">24</span><span><span class="bp">NIGERIA &mdash;</span> 30 killed in attack in Niger state.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.global}">25</span><span><span class="bp">POPE LEO XIV &mdash;</span> Laments COP31 failure.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.global}">26</span><span><span class="bp">UN &mdash;</span> Chief warns on AI in warfare.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.middleEast}">27</span><span><span class="bp">JAZAN &mdash;</span> Houthi rocket hits Saudi port.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.europe}">28</span><span><span class="bp">UKRAINE &mdash;</span> Says it downed 88 of 112 Russian drones. <span class="claim">claim</span></span></div>
<div class="bitem"><span class="bn" style="color:${RC.europe}">29</span><span><span class="bp">BBC &mdash;</span> Appeals against Trump&rsquo;s $10bn lawsuit.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.eastAsia}">30</span><span><span class="bp">S. KOREA &mdash;</span> Tracks N. Korean vessel near NLL.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.middleEast}">31</span><span><span class="bp">GAZA &mdash;</span> Israeli airstrike kills 3 Palestinians.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.southAsia}">32</span><span><span class="bp">INDIA &mdash;</span> Buys record volumes of Russian oil.</span></div>
</div>
<div class="bcol">
<div class="bitem"><span class="bn" style="color:${RC.seAsia}">33</span><span><span class="bp">MALAYSIA &mdash;</span> MCMC files 2 suits vs Google over YouTube, RM600m.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.middleEast}">34</span><span><span class="bp">NETANYAHU &mdash;</span> Judges propose dropping Case 4000 charge.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.southAsia}">35</span><span><span class="bp">KARACHI &mdash;</span> Building collapse kills 3, hurts 14.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.subSaharan}">36</span><span><span class="bp">NIGERIA &mdash;</span> Nollywood great Pete Edochie dies, 79.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.europe}">37</span><span><span class="bp">CHAMPIONS LEAGUE &mdash;</span> Sporting 2-2 Man Utd; Liverpool 3-0.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.europe}">38</span><span><span class="bp">EU &mdash;</span> Proposes Quantum Act and &euro;50bn tech fund.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.latinAmerica}">39</span><span><span class="bp">BRAZIL &mdash;</span> Paran&aacute; storm deaths reach 6.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.eastAsia}">40</span><span><span class="bp">HONG KONG &mdash;</span> URBTIX hack hits ~1.3m users.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.northAmerica}">41</span><span><span class="bp">FCC &mdash;</span> OKs SpaceX &ldquo;Starmind&rdquo;: up to 1m satellites.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.global}">42</span><span><span class="bp">ESA &mdash;</span> Hera shows DART crater on Dimorphos.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.subSaharan}">43</span><span><span class="bp">SUDAN &mdash;</span> Govt rejects Ethiopia dialogue offer.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.latinAmerica}">44</span><span><span class="bp">MEXICO &mdash;</span> Sheinbaum protests US extradition refusal.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.subSaharan}">45</span><span><span class="bp">SENEGAL &mdash;</span> FA chief denies Morocco&rsquo;s CAS claim.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.oceania}">46</span><span><span class="bp">NEW ZEALAND &mdash;</span> Plans NZ$300m strike drones.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.middleEast}">47</span><span><span class="bp">RAS TANURA &mdash;</span> Houthis say they attacked the refinery. <span class="claim">claim</span></span></div>
<div class="bitem"><span class="bn" style="color:${RC.subSaharan}">48</span><span><span class="bp">FARMGATE &mdash;</span> S. Africa court sets aside panel report.</span></div>
<div class="bitem"><span class="bn" style="color:${RC.europe}">49</span><span><span class="bp">SAVASLEYKA &mdash;</span> Ukraine says it hit 5 jets at the airbase. <span class="claim">claim</span></span></div>
<div class="bitem"><span class="bn" style="color:${RC.europe}">50</span><span><span class="bp">EUROSTAR &mdash;</span> Surprise strike cancels 8+ trains.</span></div>
</div>
</div>
</div>
</div>

<div class="datecheck"><b>DATE CHECK &mdash;</b> Left out as earlier news (all Tue 24 Nov unless noted): Nvidia reinstates Huang &middot; Huawei convicted &middot; Houthi strike on Riyadh PIF Tower &middot; Miss Universe &middot; Dow above 50,000 &middot; Dell Q3 &middot; COP31 ends without deal (Sun 22) &middot; UN femicide report &middot; ICJ Myanmar ruling (Thu 19) &middot; Shenzhou crew named &middot; US measles status lost &middot; Chatunga Mugabe arrest warrant &middot; Lula signs fiscal law &middot; Takaichi orders extra budget &middot; CAS AFCON ruling &middot; Sydney Baird/Davies verdict (Wed morning AEDT = Tue UTC)</div>

<div class="footer">OFFICIAL / CONFIRMED = official figure or &ge;2 major outlets &middot; REPORTED = one credible outlet &middot; CLAIM = one side&rsquo;s account, unverified &nbsp;|&nbsp; Sources: Reuters, AP, AFP, BBC, Al Jazeera, Xinhua, Yonhap, ABC, USTR, Ofgem, ABS, BEA &middot; Drawings original, no photos.</div>

</div></body></html>`;

writeFileSync(PAGE, html, "utf8");
execFileSync(
  SHELL,
  [
    "--no-sandbox",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--window-size=1024,1024",
    `--screenshot=${PNG}`,
    `file://${PAGE}`,
  ],
  { stdio: "inherit" },
);
const size = statSync(PNG).size;
console.log(`entry.png: ${size} bytes (${(size / 1024).toFixed(1)} KB)`);
