export const STYLES = `
.cd{position:fixed;inset:0;z-index:45;overflow:hidden;font:14px/1.42 -apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,"Segoe UI",system-ui,sans-serif;color:var(--cd-ink);-webkit-font-smoothing:antialiased;
--cd-ink:#12201b;--cd-dim:#4d5e57;--cd-glass:rgba(250,253,251,.8);--cd-panel:#fbfdfc;--cd-line:rgba(18,50,38,.13);--cd-hover:rgba(18,80,58,.08);--cd-field:rgba(18,60,45,.055);--cd-card:#fff;
--cd-go:#0a7a55;--cd-warn:#9a5200;--cd-bad:#c22a22;--cd-calm:#5d6d66;--cd-link:#0a63c9;--cd-shadow:0 0 0 .5px rgba(0,0,0,.16),0 18px 50px rgba(0,30,20,.3);
--cd-w1a:#d9f2e4;--cd-w1b:#a8dcc4;--cd-w2a:#8fd3b4;--cd-w2b:#4fae8b;--cd-w3a:#3f9f7d;--cd-w3b:#1d7a5d;--cd-w4a:#176a50;--cd-w4b:#0b4a38;--cd-trace:.95}
.cd[data-theme=dark]{color-scheme:dark;--cd-ink:#eef5f1;--cd-dim:#a5b6ae;--cd-glass:rgba(22,34,29,.72);--cd-panel:#18201d;--cd-line:rgba(220,255,240,.13);--cd-hover:rgba(190,255,225,.09);--cd-field:rgba(210,255,235,.055);--cd-card:#2a3530;
--cd-go:#4fd6a0;--cd-warn:#ffb562;--cd-bad:#ff8379;--cd-calm:#a5b6ae;--cd-link:#7db8ff;--cd-shadow:0 0 0 .5px rgba(255,255,255,.2),0 18px 50px rgba(0,0,0,.6);
--cd-w1a:#0f3a2e;--cd-w1b:#06211a;--cd-w2a:#0d4a39;--cd-w2b:#072b21;--cd-w3a:#0a3a2c;--cd-w3b:#041d16;--cd-w4a:#062a20;--cd-w4b:#02110d;--cd-trace:.75}
.cd *{box-sizing:border-box}.cd h2,.cd h3,.cd p,.cd ul{margin:0;padding:0}.cd ul{list-style:none}
:where(.cd button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:start}:where(.cd a){color:inherit;text-decoration:none}.cd time{font-family:inherit;font-size:inherit}
.cd b{font-weight:600}.cd small{font-size:12.5px;color:var(--cd-dim)}
.cd :focus-visible{outline:3px solid #3b8cff;outline-offset:1px}
.cd-wall{position:absolute;inset:0;width:100%;height:100%}
.cd-menu,.cd-dock,.cd-widget{background:var(--cd-glass);-webkit-backdrop-filter:blur(26px) saturate(1.7);backdrop-filter:blur(26px) saturate(1.7)}
.cd-menu{position:relative;z-index:9999;display:flex;align-items:center;gap:4px;height:32px;padding:0 14px;font-size:13.5px;white-space:nowrap}
.cd-menu strong{font-weight:700;margin-inline-end:8px;overflow:hidden;text-overflow:ellipsis}
.cd-menu a,.cd-menu button{padding:3px 9px;border-radius:6px}.cd-menu a:hover,.cd-menu button:hover{background:var(--cd-hover)}
.cd-menu mark{background:#ffd9a8;color:#5b2c00;border-radius:99px;padding:1px 10px;font-weight:600;font-size:12.5px;margin-inline-start:6px}
.cd-status{margin-inline-start:auto;overflow:hidden;text-overflow:ellipsis}.cd-status::before{content:"";display:inline-block;width:8px;height:8px;border-radius:9px;background:var(--cd-calm);margin-inline-end:7px}
.cd-status[data-state=live]::before{background:var(--cd-go);animation:cd-pulse 2s infinite}.cd-status[data-state=bad]{color:var(--cd-bad);font-weight:600}.cd-status[data-state=bad]::before{background:var(--cd-bad)}
.cd-menu time{margin-inline-start:14px;font-variant-numeric:tabular-nums}
@keyframes cd-pulse{50%{opacity:.35}}
.cd-widgets{position:absolute;top:46px;inset-inline-start:14px;width:302px;display:grid;gap:12px}
.cd-widget{display:block;width:100%;border-radius:20px;padding:15px 17px;box-shadow:0 0 0 .5px var(--cd-line),0 6px 22px rgba(0,40,25,.16);transition:transform .15s}
.cd-widget:hover{transform:scale(1.012)}.cd-widget big{display:block;font-size:19px;font-weight:650;line-height:1.22;letter-spacing:-.01em}.cd-widget em{font-style:normal;font-weight:450;font-size:15px;color:var(--cd-dim)}.cd-widget small{display:block}
.cd .cd-hello{background:linear-gradient(140deg,#c9692a,#a34a12);color:#fff}.cd-hello big{font-size:25px;margin-top:2px}.cd .cd-hello small{color:#fff}
.cd-target{display:flex!important;align-items:center;gap:15px}.cd-target>span:last-child{flex:1;min-width:0}.cd-target small{margin-top:3px}
.cd-ring{position:relative;width:88px;height:88px;flex:none}.cd-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
.cd-ring circle{fill:none;stroke:var(--cd-line);stroke-width:9}.cd-ring circle+circle{stroke:var(--cd-go);stroke-linecap:round;transition:stroke-dasharray .5s}
.cd-ring>span{position:absolute;inset:0;display:grid;place-content:center;text-align:center;font-size:12.5px;line-height:1.1;color:var(--cd-dim)}.cd-ring b{font-size:25px;font-weight:700;color:var(--cd-ink)}
.cd-counts{display:grid!important;grid-template-columns:repeat(3,1fr);gap:8px}.cd-counts big{font-size:25px}.cd-counts [data-bad] big{color:var(--cd-bad)}
.cd-meter{display:block;height:7px;border-radius:9px;background:var(--cd-line);margin-top:8px;overflow:hidden}.cd-meter i{display:block;height:100%;border-radius:9px;background:var(--cd-go)}
.cd-meter[data-level=near] i{background:var(--cd-warn)}.cd-meter[data-level=over] i{background:var(--cd-bad)}
.cd-window{position:absolute;display:flex;flex-direction:column;background:var(--cd-panel);border-radius:14px;box-shadow:0 0 0 .5px rgba(0,0,0,.14),0 8px 26px rgba(0,30,20,.2);overflow:hidden}
.cd-window[data-front]{box-shadow:var(--cd-shadow)}
.cd-window>header{position:relative;flex:none;display:flex;align-items:center;height:40px;padding:0 14px;border-bottom:.5px solid var(--cd-line);cursor:default;touch-action:none;user-select:none}
.cd-window h2{position:absolute;inset-inline:90px;text-align:center;font-size:14px;font-weight:650;pointer-events:none}
.cd-lights{display:flex;gap:1px;margin-inline-start:-6px}
.cd .cd-lights button{position:relative;width:21px;height:24px;font-size:12px;line-height:24px;text-align:center;font-weight:800;color:transparent;z-index:0}
.cd-lights button::before{content:"";position:absolute;inset:6px 4.5px;border-radius:9px;background:#9aa8a1;z-index:-1}
.cd-window[data-front] .cd-lights button:nth-child(1)::before{background:#ff5f57}.cd-window[data-front] .cd-lights button:nth-child(2)::before{background:#febc2e}.cd-window[data-front] .cd-lights button:nth-child(3)::before{background:#28c840}
.cd .cd-lights:hover button,.cd .cd-lights button:focus-visible{color:rgba(0,0,0,.65)}
.cd-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain}.cd-body:focus-visible{outline-offset:-3px}
.cd-grip{position:absolute;inset-inline-end:0;bottom:0;width:18px;height:18px;cursor:nwse-resize;touch-action:none}
.cd-dock{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);z-index:9998;display:flex;gap:10px;padding:9px 13px 5px;border-radius:24px;box-shadow:0 0 0 .5px var(--cd-line),0 10px 34px rgba(0,30,20,.32)}
.cd .cd-app{position:relative;display:grid;justify-items:center;gap:3px}
.cd-icon{position:relative;display:grid;place-items:center;width:52px;height:52px;border-radius:13.5px;color:#fff;background:var(--tile);box-shadow:inset 0 .5px 0 rgba(255,255,255,.5),0 2px 5px rgba(0,0,0,.25);transition:transform .16s cubic-bezier(.3,1.5,.6,1)}
.cd-icon svg{width:31px;height:31px}.cd-app:hover .cd-icon{transform:translateY(-6px) scale(1.09)}
.cd-icon b{position:absolute;top:-6px;inset-inline-end:-6px;min-width:21px;height:21px;padding:0 6px;border-radius:99px;background:#d92c23;color:#fff;font-size:12.5px;line-height:21px;text-align:center}
.cd-icon[data-app=needsYou]{--tile:linear-gradient(#f0913f,#bf5a14)}.cd-icon[data-app=pickups]{--tile:linear-gradient(#2fb583,#0a7150)}.cd-icon[data-app=leads]{--tile:linear-gradient(#4a9bf5,#1c5fc4)}.cd-icon[data-app=dropoffs]{--tile:linear-gradient(#26b3b8,#0c747b)}
.cd-icon[data-app=team]{--tile:linear-gradient(#8f7bf0,#5b41c8)}.cd-icon[data-app=tasks]{--tile:linear-gradient(#66727c,#343d45)}.cd-icon[data-app=budget]{--tile:linear-gradient(#e0ac2b,#a06f06)}.cd-icon[data-app=activity]{--tile:linear-gradient(#ee6a88,#b92f56)}
.cd-dock .cd-name{position:absolute;bottom:calc(100% + 14px);padding:4px 11px;border-radius:8px;background:var(--cd-panel);box-shadow:var(--cd-shadow);font-size:13px;white-space:nowrap;opacity:0;pointer-events:none}
.cd-dock .cd-app:hover .cd-name,.cd-dock .cd-app:focus-visible .cd-name{opacity:1}
.cd-app i{width:4px;height:4px;border-radius:4px}.cd-app i[data-on]{background:var(--cd-ink)}
.cd-list>li+li{border-top:.5px solid var(--cd-line)}.cd-list a,.cd-list p{display:flex;align-items:center;gap:12px;padding:10px 16px;min-height:44px}.cd-list a:hover{background:var(--cd-hover)}
.cd-list small{flex:none;text-align:end;font-variant-numeric:tabular-nums}
.cd-main{flex:1;min-width:0;display:grid;gap:1px;overflow-wrap:anywhere}.cd-main>span:not(.cd-meter){color:var(--cd-dim);font-size:13px}.cd-list p .cd-main>span{color:inherit;font-size:14px}
.cd-clamp{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cd-tag{flex:none;min-width:66px;padding:3px 9px;border-radius:7px;font-size:12.5px;font-weight:650;text-align:center;color:#fff;background:#5d6d66}
.cd-tag[data-kind=Email]{background:#1c5fc4}.cd-tag[data-kind=Quote]{background:#0a7150}.cd-tag[data-kind=Spend],.cd-tag[data-kind=Budget]{background:#8f5f00}.cd-tag[data-kind=Hire]{background:#5b41c8}.cd-tag[data-kind=Problem]{background:#c22a22}
.cd-face{position:relative;flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:linear-gradient(#8f7bf0,#5b41c8);color:#fff;font-weight:650;font-size:16px}
.cd-face::after{content:"";position:absolute;inset-inline-end:-1px;bottom:-1px;width:12px;height:12px;border-radius:50%;border:2px solid var(--cd-panel);background:var(--cd-calm)}
.cd-face[data-state=working]::after{background:var(--cd-go)}.cd-face[data-state=paused]::after{background:var(--cd-warn)}.cd-face[data-state=problem]::after{background:var(--cd-bad)}
.cd-state{flex:none;font-size:13px;color:var(--cd-dim)}.cd-state[data-state=working]{color:var(--cd-go);font-weight:600}.cd-state[data-state=paused],.cd .cd-warn{color:var(--cd-warn)}.cd-state[data-state=problem]{color:var(--cd-bad);font-weight:600}
.cd-dot{flex:none;width:11px;height:11px;border-radius:50%;border:2px solid var(--cd-calm)}.cd-dot[data-status=in_progress]{border-color:var(--cd-link);background:var(--cd-link)}.cd-dot[data-status=blocked]{border-color:var(--cd-bad);background:var(--cd-bad)}.cd-dot[data-status=in_review]{border-color:var(--cd-warn);background:var(--cd-warn)}.cd-dot[data-status=done]{border-color:var(--cd-go);background:var(--cd-go)}
.cd-board{display:grid;grid-template-columns:repeat(var(--n),minmax(158px,1fr));gap:9px;padding:12px;min-height:100%}
.cd-board section{background:var(--cd-field);border-radius:11px;padding:9px;display:grid;gap:7px;align-content:start}
.cd-board h3{display:flex;justify-content:space-between;font-size:13px;font-weight:650;padding:0 3px}.cd-board h3 span{font-weight:500;color:var(--cd-dim)}
.cd-card{display:grid;gap:3px;background:var(--cd-card);border-radius:9px;padding:9px 11px;box-shadow:0 0 0 .5px var(--cd-line),0 1px 3px rgba(0,30,20,.1);overflow-wrap:anywhere}.cd-card:hover{box-shadow:0 0 0 1.5px var(--cd-go)}
.cd-card span{font-size:12.5px;color:var(--cd-dim);line-height:1.35}
.cd-money>p{padding:16px 16px 0;color:var(--cd-dim)}.cd-money big{font-size:30px;font-weight:700;color:var(--cd-ink);letter-spacing:-.02em}.cd-money>.cd-meter{margin:10px 16px 14px;height:10px}.cd-money .cd-meter i{min-width:2px}
.cd-empty{display:grid;gap:4px;place-content:center;justify-items:center;text-align:center;min-height:100%;padding:28px 24px;color:var(--cd-dim);max-width:420px;margin:auto!important}.cd-empty b{color:var(--cd-ink);font-size:16px}
.cd-more{display:block;padding:14px 16px;color:var(--cd-link)!important;border-top:.5px solid var(--cd-line)}
.cd-phone{display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}.cd-phone .cd-menu{flex:none;height:44px;gap:2px;padding:0 12px}.cd-phone .cd-menu a,.cd-phone .cd-menu button{padding:10px 7px}.cd-phone .cd-menu strong{display:none}
.cd-home{position:relative;flex:1;min-height:0;overflow:auto;display:grid;align-content:start;gap:12px;padding:20px 16px calc(24px + env(safe-area-inset-bottom))}
.cd-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px 6px;margin-bottom:8px}.cd-grid .cd-icon{width:60px;height:60px;border-radius:15px}.cd-grid .cd-name{font-size:13px;font-weight:550;padding:0 7px;border-radius:7px;background:var(--cd-glass);white-space:nowrap}
.cd-sheet{position:absolute;inset:0;z-index:10000;display:flex;flex-direction:column;background:var(--cd-panel);padding-top:env(safe-area-inset-top);animation:cd-rise .22s ease-out}
.cd-sheet>header{position:relative;flex:none;display:flex;align-items:center;height:50px;border-bottom:.5px solid var(--cd-line)}.cd-sheet h2{position:absolute;inset-inline:90px;text-align:center;font-size:17px;font-weight:650;pointer-events:none}.cd .cd-back{padding:12px 16px;font-size:16px;color:var(--cd-link)}
.cd-sheet .cd-board{grid-template-columns:minmax(0,1fr);min-height:0}.cd-sheet .cd-board [data-empty]{display:none}.cd-sheet{font-size:15px}
@keyframes cd-rise{from{transform:translateY(24px);opacity:0}}
@media(prefers-reduced-motion:reduce){.cd *{animation:none!important;transition:none!important}}
@media(prefers-reduced-transparency:reduce){.cd-menu,.cd-dock,.cd-widget{background:var(--cd-panel);backdrop-filter:none;-webkit-backdrop-filter:none}}
`;
