import type { ReactNode } from "react";

import type { ArcItem, ArcScene } from "./projects-archive";

/* Ảnh bìa minh hoạ cho dự án trong "Kho dự án" chưa có ảnh chụp thật: bản vẽ kỹ thuật nét vàng và
   bạc trên nền thép (nền, lưới và quầng sáng vẽ bằng CSS ở kim-archive.css, .kim-arc-blue). Mỗi loại
   dự án một cảnh. Trên thẻ có ghi rõ "Bản vẽ minh hoạ", không giả làm ảnh chụp.

   Chữ trong hình chỉ là nhãn kỹ thuật tiếng Anh/ký hiệu (helmet 0.96, km/h…) để dùng chung cho cả hai
   thứ tiếng. Biển số, mã số… là chữ minh hoạ, không phải dữ liệu thật.

   Lớp nét (kim-archive.css): g = vàng, gf = vàng tô, s = bạc, sf = bạc tô, d = nét mờ, f = mặt thép,
   t = chữ bạc, tg = chữ vàng, scan = vạch quét chạy khi rê chuột, blink = nhấp nháy, draw = vẽ dần. */

const V = { w: 320, h: 200 };

/** hộp nhận diện có nhãn */
function Box({ x, y, w, h, label, alert }: { x: number; y: number; w: number; h: number; label: string; alert?: boolean }) {
  return (
    <g className={alert ? "bx alert" : "bx"}>
      <rect className="g" x={x} y={y} width={w} height={h} rx="2" strokeDasharray={alert ? "5 3" : undefined} />
      <rect className="gf" x={x - 0.75} y={y - 11} width={label.length * 4.6 + 8} height="11" rx="1.5" />
      <text className="tl" x={x + 3.5} y={y - 3}>
        {label}
      </text>
    </g>
  );
}

/** hình người đơn giản (đầu + thân) */
function Person({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle className="sf" cx="0" cy="0" r="7" />
      <path className="sf" d="M-11 32 Q-11 11 0 11 Q11 11 11 32 Z" />
      <path className="sf" d="M-7 32h5v26h-5zM2 32h5v26h-5z" />
    </g>
  );
}

const LABELS: Record<string, [string, string]> = {
  "helmet-guard": ["helmet 0.96", "no-helmet 0.91"],
  "site-safety": ["vest 0.93", "no-vest 0.88"],
};

const SCENES: Record<ArcScene, (it: ArcItem, uid: string) => ReactNode> = {
  detect: (it) => {
    const [a, b] = LABELS[it.slug] ?? ["person 0.95", "person 0.89"];
    return (
      <>
        <path className="d" d="M0 168 L320 150 M0 186 L320 176 M70 200 L150 120 M250 200 L190 120" />
        <Person x={108} y={88} s={1.15} />
        <Person x={210} y={96} s={1} />
        <Box x={88} y={74} w={42} h={82} label={a} />
        <Box x={192} y={84} w={37} h={70} label={b} alert />
        <g className="scan">
          <path className="g" d="M0 0H320" />
        </g>
        <text className="t" x="306" y="14" textAnchor="end">
          ByteTrack · ID 7, 12
        </text>
      </>
    );
  },
  plate: () => (
    <>
      <path className="sf" d="M58 120 Q62 72 104 66 H196 Q238 72 242 120 V150 H58 Z" />
      <path className="d" d="M86 92 H214 M70 120 H230" />
      <circle className="f" cx="90" cy="152" r="14" />
      <circle className="f" cx="210" cy="152" r="14" />
      <rect className="f" x="118" y="118" width="64" height="22" rx="2" />
      <text className="tg big" x="150" y="134" textAnchor="middle">
        51F-268.39
      </text>
      <Box x={114} y={114} w={72} h={30} label="plate 0.98" />
      <rect className="f" x="248" y="40" width="62" height="52" rx="4" />
      <text className="t" x="254" y="54">
        OCR · CCT
      </text>
      <path className="g" d="M254 64h40M254 74h28M254 84h46" />
      <g className="scan">
        <path className="g" d="M0 0H320" />
      </g>
    </>
  ),
  label: () => (
    <>
      <rect className="f" x="14" y="16" width="214" height="168" rx="4" />
      <path className="sf" d="M70 140 L92 70 L150 58 L184 96 L170 150 Z" />
      <path className="g draw" d="M70 140 L92 70 L150 58 L184 96 L170 150 Z" />
      {[
        [70, 140],
        [92, 70],
        [150, 58],
        [184, 96],
        [170, 150],
      ].map(([x, y]) => (
        <rect key={x} className="gf" x={x - 3} y={y - 3} width="6" height="6" />
      ))}
      <rect className="g" x="40" y="40" width="70" height="40" rx="2" strokeDasharray="4 3" />
      <rect className="f" x="238" y="16" width="70" height="168" rx="4" />
      {["car", "truck", "bike", "person"].map((c, i) => (
        <g key={c}>
          <rect className={i === 0 ? "gf" : "sf"} x="246" y={30 + i * 22} width="8" height="8" rx="2" />
          <text className="t" x="260" y={37 + i * 22}>
            {c}
          </text>
        </g>
      ))}
      <text className="tg" x="246" y="140">
        need review
      </text>
      <text className="t" x="246" y="156">
        YOLO11 · SAM2
      </text>
    </>
  ),
  zone: () => null,
  count: () => (
    <>
      <path className="d" d="M0 150 H320 M0 170 H320" />
      {[30, 90, 150, 210, 270].map((x, i) => (
        <g key={x} className={i === 2 ? "hot" : undefined}>
          <rect className="sf" x={x - 16} y="104" width="32" height="44" rx="3" />
          <ellipse className="f" cx={x} cy="104" rx="16" ry="5" />
          <path className="d" d={`M${x - 16} 118 H${x + 16} M${x - 16} 134 H${x + 16}`} />
        </g>
      ))}
      <rect className="g" x="120" y="88" width="66" height="66" rx="2" strokeDasharray="5 3" />
      <text className="t" x="122" y="82">
        ROI
      </text>
      <text className="tg huge" x="300" y="56" textAnchor="end">
        17
      </text>
      <text className="t" x="300" y="70" textAnchor="end">
        barrels · NMS 0.15
      </text>
      <g className="scan">
        <path className="g" d="M0 0H320" />
      </g>
    </>
  ),
  tree: () => (
    <>
      <path className="d" d="M0 172 Q160 158 320 174" />
      {/* cây còn đứng */}
      <rect className="sf" x="44" y="112" width="8" height="58" rx="3" />
      <circle className="sf" cx="48" cy="98" r="24" />
      <circle className="sf" cx="34" cy="112" r="14" />
      {/* hai cây đổ nằm ngang trên mặt đất */}
      <g transform="rotate(-6 150 160)">
        <rect className="sf" x="104" y="154" width="86" height="9" rx="4" />
        <circle className="sf" cx="200" cy="150" r="20" />
        <circle className="sf" cx="214" cy="160" r="12" />
        <path className="s" d="M150 154 l-6 -12 M170 154 l4 -10" />
      </g>
      <g transform="rotate(4 270 160)">
        <rect className="sf" x="236" y="156" width="70" height="8" rx="4" />
        <circle className="sf" cx="238" cy="150" r="16" />
        <path className="s" d="M270 156 l5 -10" />
      </g>
      <Box x={98} y={126} w={140} h={46} label="treefall 0.92" alert />
      <Box x={220} y={130} w={92} h={40} label="treefall 0.87" alert />
      <text className="tg" x="14" y="20">
        fallen: 2
      </text>
      <g className="scan">
        <path className="g" d="M0 0H320" />
      </g>
    </>
  ),
  face: () => (
    <>
      <ellipse className="d" cx="160" cy="100" rx="52" ry="68" />
      {Array.from({ length: 7 }, (_, r) =>
        Array.from({ length: 6 }, (_, c) => {
          const x = 160 + (c - 2.5) * 16 + (r % 2 ? 8 : 0);
          const y = 46 + r * 18;
          const inside = ((x - 160) / 50) ** 2 + ((y - 100) / 66) ** 2 < 1;
          return inside ? <circle key={`${r}-${c}`} className="gf blink" cx={x} cy={y} r="1.8" style={{ animationDelay: `${(r * 6 + c) * 0.05}s` }} /> : null;
        })
      )}
      <path className="g" d="M128 84 h16 M176 84 h16 M150 132 q10 8 20 0" />
      <path className="s" d="M72 100 h-30 l8 -6 m-8 6 l8 6 M248 100 h30 l-8 -6 m8 6 l-8 6 M160 20 v-12 l-6 8 m6 -8 l6 8" />
      <circle className="d" cx="270" cy="168" r="18" />
      <path className="g" d="M270 150 A18 18 0 1 1 252.4 172" />
      <text className="tg" x="270" y="172" textAnchor="middle">
        7/10
      </text>
    </>
  ),
  wave: () => (
    <>
      {[0, 1, 2, 3].map((ch) => {
        const y = 40 + ch * 38;
        let d = `M10 ${y}`;
        for (let x = 10; x <= 310; x += 6) {
          const burst = x > 170 && x < 240;
          const a = burst ? 13 + ((x * 7 + ch * 13) % 9) : 3 + ((x * 3 + ch * 5) % 5);
          d += ` L${x} ${y + (((x / 6) | 0) % 2 ? a : -a)}`;
        }
        return (
          <g key={ch}>
            <text className="t" x="2" y={y - 12}>
              {["Fp1", "C3", "T7", "O1"][ch]}
            </text>
            <path className={ch === 1 ? "g draw" : "s"} d={d} />
          </g>
        );
      })}
      <rect className="g" x="168" y="20" width="76" height="160" rx="2" strokeDasharray="5 3" />
      <text className="tg" x="172" y="16">
        seizure 0.94
      </text>
      <path className="d" d="M10 190 H310" />
    </>
  ),
  thermal: (_it, uid) => (
    <>
      <defs>
        <radialGradient id={"arc-heat-" + uid} cx="0.5" cy="0.35" r="0.6">
          <stop offset="0" stopColor="#fff6d8" />
          <stop offset="0.35" stopColor="#f3d58a" />
          <stop offset="0.75" stopColor="#8a6a25" />
          <stop offset="1" stopColor="#2a2e33" />
        </radialGradient>
      </defs>
      <path fill={`url(#arc-heat-${uid})`} opacity="0.95" d="M110 200 Q112 128 160 124 Q208 128 210 200 Z" />
      <ellipse fill={`url(#arc-heat-${uid})`} cx="160" cy="84" rx="30" ry="38" />
      <path className="g" d="M160 40 v18 M160 110 v18 M116 84 h18 M186 84 h18" />
      <circle className="g" cx="160" cy="84" r="9" />
      <rect className="gf" x="196" y="52" width="58" height="16" rx="2" />
      <text className="tl big" x="225" y="64" textAnchor="middle">
        37.9 °C
      </text>
      <rect className="f" x="276" y="24" width="12" height="150" rx="3" />
      <rect fill={`url(#arc-heat-${uid})`} x="278" y="26" width="8" height="146" rx="2" />
      <text className="t" x="14" y="24">
        THERMAL · BLEND
      </text>
    </>
  ),
  sensors: () => (
    <>
      {[
        [62, "28.4°", 0.62],
        [160, "86%", 0.86],
        [258, "pH 6.8", 0.5],
      ].map(([x, v, p]) => {
        const cx = x as number;
        const a = Math.PI * (1 - (p as number));
        return (
          <g key={cx}>
            <path className="d" d={`M${cx - 38} 96 A38 38 0 0 1 ${cx + 38} 96`} style={{ strokeWidth: 6 }} />
            <path className="g" d={`M${cx - 38} 96 A38 38 0 0 1 ${cx + 38 * Math.cos(a)} ${96 - 38 * Math.sin(a)}`} style={{ strokeWidth: 6 }} />
            <path className="s" d={`M${cx} 96 L${cx + 28 * Math.cos(a)} ${96 - 28 * Math.sin(a)}`} />
            <circle className="gf" cx={cx} cy="96" r="3.5" />
            <text className="tg big" x={cx} y="122" textAnchor="middle">
              {v as string}
            </text>
          </g>
        );
      })}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <rect key={i} className={i === 6 ? "gf" : "sf"} x={30 + i * 30} y={172 - (14 + ((i * 17) % 26))} width="16" height={14 + ((i * 17) % 26)} rx="2" />
      ))}
      <rect className="f" x="270" y="12" width="40" height="26" rx="3" />
      <text className="t" x="276" y="29">
        ESP32
      </text>
      <circle className="gf blink" cx="18" cy="20" r="3.5" />
      <text className="t" x="26" y="24">
        LoRa · live
      </text>
    </>
  ),
  lidar: () => (
    <>
      <path className="d" d="M40 0 V200 M280 0 V200" style={{ strokeWidth: 2 }} />
      <path className="d" d="M160 0 V200" strokeDasharray="10 8" />
      <g className="rays">
        {Array.from({ length: 19 }, (_, i) => {
          const a = (-170 + i * 9) * (Math.PI / 180);
          return <path key={i} className="s ray" d={`M160 150 L${160 + 150 * Math.cos(a)} ${150 + 150 * Math.sin(a)}`} />;
        })}
      </g>
      <rect className="sf" x="214" y="58" width="34" height="22" rx="3" />
      <rect className="g" x="210" y="54" width="42" height="30" rx="2" strokeDasharray="4 3" />
      <path className="g draw" d="M160 150 C160 110 150 92 178 76 S200 40 196 10" style={{ strokeWidth: 2.6 }} />
      <path className="d" d="M148 150 C148 104 136 86 162 70 S184 36 182 6 M172 150 C172 116 166 98 194 82 S216 44 212 14" strokeDasharray="3 4" />
      <rect className="f" x="148" y="140" width="24" height="40" rx="5" />
      <rect className="gf" x="152" y="144" width="16" height="6" rx="2" />
      <text className="tg" x="52" y="16">
        NMPC · Safe Corridor
      </text>
    </>
  ),
  inscription: () => (
    <>
      <path className="f" d="M22 186 V44 Q22 18 70 16 Q118 18 118 44 V186 Z" />
      {[0, 1, 2, 3, 4, 5].map((r) => (
        <path
          key={r}
          className="s"
          d={`M36 ${54 + r * 22} q6 -8 10 0 t10 0 m6 4 q4 -12 8 -2 m8 -6 q6 10 12 0 t8 2`}
        />
      ))}
      <rect className="g" x="30" y="40" width="80" height="130" rx="2" strokeDasharray="4 3" />
      <path className="g" d="M132 100 H170 l-8 -6 m8 6 l-8 6" />
      {[
        ["U+AA00", 0],
        ["ROM", 1],
        ["VI", 2],
      ].map(([k, i]) => (
        <g key={k as string}>
          <rect className="f" x="182" y={40 + (i as number) * 44} width="126" height="34" rx="4" />
          <text className="tg" x="190" y={54 + (i as number) * 44}>
            {k as string}
          </text>
          <path className="s" d={`M190 ${64 + (i as number) * 44} h${90 - (i as number) * 16}`} />
        </g>
      ))}
      <text className="t" x="182" y="30">
        Gemini · conf 0.86
      </text>
    </>
  ),
  voice: () => (
    <>
      <rect className="f" x="20" y="36" width="150" height="52" rx="12" />
      <rect className="sf" x="150" y="112" width="150" height="52" rx="12" />
      {Array.from({ length: 22 }, (_, i) => (
        <rect key={i} className="gf wavebar" x={32 + i * 6} y={62 - (4 + ((i * 7) % 14))} width="3" height={2 * (4 + ((i * 7) % 14))} rx="1.5" style={{ animationDelay: `${i * 0.06}s` }} />
      ))}
      <path className="s" d="M164 128 h120 M164 140 h92 M164 152 h104" />
      <text className="tg big" x="160" y="104" textAnchor="middle">
        VI ⇄ ZH · EN · JA · KO
      </text>
      <text className="t" x="24" y="28">
        Whisper → LLM
      </text>
    </>
  ),
  exam: () => (
    <>
      <rect className="f" x="14" y="14" width="186" height="172" rx="6" />
      <path className="s" d="M28 34 h120" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle className={i === 1 ? "gf" : "d"} cx="34" cy={62 + i * 26} r="6" />
          <path className="d" d={`M48 ${62 + i * 26} h${110 - i * 12}`} />
        </g>
      ))}
      <rect className="f" x="212" y="14" width="96" height="76" rx="6" />
      <ellipse className="s" cx="260" cy="48" rx="14" ry="18" />
      <path className="s" d="M236 90 q24 -26 48 0" />
      <circle className="gf blink" cx="222" cy="24" r="3.5" />
      <text className="t" x="228" y="27">
        REC
      </text>
      <rect className="f" x="212" y="100" width="96" height="86" rx="6" />
      <text className="tg huge" x="260" y="150" textAnchor="middle">
        24:59
      </text>
      <text className="t" x="260" y="170" textAnchor="middle">
        tab switch: 0
      </text>
    </>
  ),
  qr: () => {
    // mã QR minh hoạ: mẫu cố định, không mã hoá dữ liệu nào
    const cells: ReactNode[] = [];
    const n = 21;
    const s = 6;
    const ox = 34;
    const oy = 37;
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        const finder = (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
        if (finder) continue;
        if ((r * 31 + c * 17 + r * c) % 3 === 0) cells.push(<rect key={`${r}-${c}`} className="sf" x={ox + c * s} y={oy + r * s} width={s} height={s} />);
      }
    const finder = (x: number, y: number) => (
      <g key={`${x}-${y}`}>
        <rect className="g" x={x + 1.5} y={y + 1.5} width={s * 7 - 3} height={s * 7 - 3} style={{ strokeWidth: 3 }} />
        <rect className="gf" x={x + s * 2} y={y + s * 2} width={s * 3} height={s * 3} />
      </g>
    );
    return (
      <>
        {cells}
        {finder(ox, oy)}
        {finder(ox + s * 14, oy)}
        {finder(ox, oy + s * 14)}
        <path className="g" d="M24 27 h18 M24 27 v18 M176 27 h-18 M176 27 v18 M24 173 h18 M24 173 v-18 M176 173 h-18 M176 173 v-18" style={{ strokeWidth: 2.4 }} />
        <g className="scan">
          <path className="g" d="M24 0H176" />
        </g>
        <rect className="f" x="200" y="40" width="108" height="120" rx="6" />
        <text className="tg" x="210" y="58">
          ID 0427
        </text>
        <path className="s" d="M210 74 h84 M210 88 h64 M210 102 h76 M210 126 h40" />
        <text className="t" x="210" y="148">
          maintenance log
        </text>
      </>
    );
  },
  map: () => (
    <>
      <path className="d" d="M0 60 Q80 40 160 70 T320 60 M0 130 Q90 110 170 140 T320 128 M90 0 Q70 100 110 200 M230 0 Q250 100 210 200" />
      <path className="s" d="M40 20 L70 40 L60 80 L96 120 L84 160 L120 190" strokeDasharray="6 4" />
      {[
        [118, 86],
        [204, 120],
        [250, 58],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle className="g pulse" cx={x} cy={y} r="16" style={{ animationDelay: `${i * 0.6}s` }} />
          <path className="gf" d={`M${x} ${y + 2} c-8 -10 -8 -20 0 -20 s8 10 0 20z`} />
          <circle className="f" cx={x} cy={y - 10} r="3" />
        </g>
      ))}
      <rect className="f" x="186" y="140" width="124" height="36" rx="6" />
      <text className="tg" x="194" y="156">
        SOS · GPS 12.24, 109.19
      </text>
      <text className="t" x="194" y="169">
        Socket.IO · live
      </text>
    </>
  ),
  servers: () => (
    <>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect className="f" x="18" y={22 + i * 40} width="120" height="32" rx="4" />
          <circle className={i === 2 ? "gf blink" : "sf"} cx="32" cy={38 + i * 40} r="3.5" />
          <path className="d" d={`M44 ${34 + i * 40} h60 M44 ${42 + i * 40} h40`} />
          <rect className="gf" x="110" y={30 + i * 40} width={6 + i * 4} height="16" rx="1.5" />
        </g>
      ))}
      <rect className="f" x="152" y="22" width="156" height="152" rx="6" />
      <path className="d" d="M162 150 H298 M162 110 H298 M162 70 H298" />
      <path className="g draw" d="M162 140 L180 120 L196 128 L214 92 L232 104 L250 70 L268 84 L286 60 L298 66" />
      <text className="t" x="162" y="40">
        CPU · disk · net · temp
      </text>
      <text className="tg" x="162" y="166">
        64 °C · 12 d uptime
      </text>
    </>
  ),
  donut: () => {
    const segs = [0.42, 0.26, 0.18, 0.14];
    let a0 = -Math.PI / 2;
    const r = 56;
    return (
      <>
        {segs.map((p, i) => {
          const a1 = a0 + p * Math.PI * 2;
          const large = p > 0.5 ? 1 : 0;
          const d = `M${96 + r * Math.cos(a0)} ${100 + r * Math.sin(a0)} A${r} ${r} 0 ${large} 1 ${96 + r * Math.cos(a1)} ${100 + r * Math.sin(a1)}`;
          a0 = a1 + 0.04;
          return <path key={i} className={i === 0 ? "g" : i === 1 ? "s" : "d"} d={d} style={{ strokeWidth: 18 }} fill="none" />;
        })}
        <text className="tg big" x="96" y="104" textAnchor="middle">
          -12%
        </text>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect className={i === 0 ? "gf" : "sf"} x="186" y={50 + i * 28} width="8" height="8" rx="2" />
            <path className="d" d={`M202 ${54 + i * 28} h${84 - i * 14}`} />
          </g>
        ))}
        <text className="t" x="186" y="36">
          budget · savings
        </text>
      </>
    );
  },
  cluster: () => (
    <>
      {[
        [80, 50, "NameNode"],
        [240, 50, "Spark master"],
        [80, 150, "DataNode"],
        [240, 150, "Spark worker"],
        [160, 100, "Jupyter"],
      ].map(([x, y, n], i) => (
        <g key={i}>
          <rect className={i === 4 ? "gf" : "f"} x={(x as number) - 46} y={(y as number) - 16} width="92" height="32" rx="6" />
          <text className={i === 4 ? "tl" : "t"} x={x as number} y={(y as number) + 4} textAnchor="middle">
            {n as string}
          </text>
        </g>
      ))}
      <path className="g draw" d="M80 66 V134 M240 66 V134 M126 50 H194 M126 150 H194 M114 92 L94 66 M206 92 L226 66 M114 108 L94 134 M206 108 L226 134" />
      <text className="t" x="160" y="186" textAnchor="middle">
        docker compose up -d
      </text>
    </>
  ),
  robot: () => (
    <>
      <circle className="d" cx="250" cy="150" r="64" />
      <circle className="sf" cx="250" cy="150" r="46" />
      <path className="d" d="M210 130 q40 -14 80 0 M206 160 q44 12 88 0" />
      {[
        [40, 30],
        [110, 18],
        [290, 26],
        [180, 40],
      ].map(([x, y], i) => (
        <path key={i} className="gf blink" d={`M${x} ${y - 6} L${x + 2} ${y - 2} L${x + 6} ${y} L${x + 2} ${y + 2} L${x} ${y + 6} L${x - 2} ${y + 2} L${x - 6} ${y} L${x - 2} ${y - 2}Z`} style={{ animationDelay: `${i * 0.5}s` }} />
      ))}
      <path className="s" d="M104 48 V36" />
      <circle className="gf" cx="104" cy="32" r="5" />
      <rect className="f" x="70" y="48" width="68" height="54" rx="12" />
      <circle className="gf" cx="90" cy="74" r="7" />
      <circle className="gf" cx="118" cy="74" r="7" />
      <path className="s" d="M92 92 q12 6 24 0" />
      <rect className="sf" x="78" y="106" width="52" height="50" rx="8" />
      <path className="s" d="M78 118 l-18 16 M130 118 l18 16 M92 156 v20 M116 156 v20" style={{ strokeWidth: 5 }} />
      <text className="tg" x="14" y="16">
        mission 01 / 16
      </text>
    </>
  ),
  road: () => (
    <>
      <path className="s" d="M120 0 L20 200 M200 0 L300 200" />
      <path className="d" d="M160 0 V200" strokeDasharray="12 10" />
      <path className="g" d="M40 130 H280" style={{ strokeWidth: 2.4 }} />
      {[
        [104, 60, 30, 22, "car 62 km/h"],
        [176, 96, 40, 30, "truck 48 km/h"],
        [86, 148, 50, 36, "car 71 km/h"],
      ].map(([x, y, w, h, l], i) => (
        <g key={i}>
          <rect className="sf" x={x as number} y={y as number} width={w as number} height={h as number} rx="4" />
          <Box x={(x as number) - 3} y={(y as number) - 3} w={(w as number) + 6} h={(h as number) + 6} label={l as string} alert={i === 2} />
        </g>
      ))}
      <rect className="f" x="230" y="14" width="80" height="40" rx="6" />
      <text className="tg" x="238" y="30">
        IN 128
      </text>
      <text className="t" x="238" y="45">
        OUT 97
      </text>
    </>
  ),
  grid: () => {
    const cells: ReactNode[] = [];
    const arrows = "→→→↓↑→↓↓↑↑→↓↑←→→";
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 6; c++) {
        const x = 40 + c * 40;
        const y = 20 + r * 40;
        const wall = (r === 1 && c === 2) || (r === 2 && c === 4);
        cells.push(<rect key={`${r}-${c}`} className={wall ? "sf" : "d"} x={x} y={y} width="38" height="38" rx="3" />);
        if (!wall && !(r === 0 && c === 5))
          cells.push(
            <text key={`a${r}-${c}`} className="t" x={x + 19} y={y + 24} textAnchor="middle">
              {arrows[(r * 6 + c) % arrows.length]}
            </text>
          );
      }
    return (
      <>
        {cells}
        <path className="gf" d="M259 23 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1z" />
        <circle className="gf agent" cx="59" cy="159" r="10" />
        <path className="g draw" d="M59 159 V119 H139 V79 H179 V39 H259" />
        <text className="tg" x="40" y="12">
          +1 reward · Q-learning → PPO → RLHF
        </text>
      </>
    );
  },
};

/** uid: phân biệt cùng một hình vẽ ở thẻ và ở hộp chi tiết (id của gradient không được trùng) */
export default function KimArcCover({ item, uid }: { item: ArcItem; uid: string }) {
  const scene = item.scene ?? "detect";
  return (
    <svg className={"kim-arc-svg sc-" + scene} viewBox={`0 0 ${V.w} ${V.h}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {SCENES[scene](item, uid)}
    </svg>
  );
}
