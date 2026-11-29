import type { CSSProperties, ReactNode } from "react";

import KimCareersFx from "./KimCareersFx";
import { tx, type KimLang, type L } from "./i18n-kim";

/* "Bản đồ nghề nghiệp ngành AI", đặt dưới bản đồ roadmap ở trang /roadmap.

   Dựng lại tấm hình anh Nghĩa đưa ngày 29/11/2026, anh dặn "y chang hình nhưng màu là màu của mình":
   giữ đúng bố cục của hình (tiêu đề in hoa có thước kẻ hai bên, câu dẫn trong khung bo tròn, nền lưới
   có nẹp bốn góc; 6 thẻ lĩnh vực có ô số tối đè lên mép trên, biểu tượng bên trái, các vị trí là ô
   bằng nhau; giữa là con chip "AI" trong các vòng tròn nối dây gấp khúc tới từng thẻ, nhãn
   "AI CAREER MAP"; hai dải "Lộ trình phát triển" và "Công nghệ cốt lõi" có khối tiêu đề tối), còn màu
   là màu Xưởng Kim của trang: thép, nhôm, đồng thau, vàng (luật mệnh Kim), không dùng xanh ngọc.

   Tên vị trí giữ tiếng Anh như trong hình (tên chức danh ngoài thị trường); câu chữ khác có hai thứ
   tiếng. Dây nối giữa thẻ và con chip do KimCareersFx đo và vẽ (theo đúng chỗ của từng thẻ). */

type IconKey = "ml" | "cv" | "nlp" | "robot" | "infra" | "product";
type Field = { icon: IconKey; name: string; desc: L; roles: string[] };

const FIELDS: readonly Field[] = [
  {
    icon: "ml",
    name: "Machine Learning & Data Science",
    desc: ["Khai thác dữ liệu, xây dựng và nghiên cứu mô hình học máy.", "Mining data, and building and researching machine-learning models."],
    roles: ["Data Scientist", "ML Engineer", "Applied Scientist", "AI Research Scientist"],
  },
  {
    icon: "cv",
    name: "Deep Learning & Computer Vision",
    desc: ["Xây dựng các hệ thống AI hiểu và phân tích hình ảnh, video.", "Building AI systems that understand and analyse images and video."],
    roles: ["Computer Vision Eng.", "Image Processing Eng.", "Video Analytics Eng.", "3D Vision Eng."],
  },
  {
    icon: "nlp",
    name: "NLP, Generative AI & LLM",
    desc: ["Xử lý ngôn ngữ, mô hình ngôn ngữ lớn và AI tạo sinh.", "Language processing, large language models and generative AI."],
    roles: ["NLP Engineer", "LLM Engineer", "Generative AI Engineer", "AI Agent Engineer"],
  },
  {
    icon: "robot",
    name: "Robotics & Autonomous Systems",
    desc: ["Kết hợp AI với robot, UAV, xe tự hành và hệ thống nhúng.", "Bringing AI to robots, drones, self-driving vehicles and embedded systems."],
    roles: ["Robotics AI Engineer", "Autonomous Systems Eng.", "Edge AI Engineer"],
  },
  {
    icon: "infra",
    name: "Data Engineering, MLOps & AI Infrastructure",
    desc: ["Xây dựng dữ liệu, hạ tầng và vận hành mô hình AI ở quy mô lớn.", "Building the data, the infrastructure and the operations that run AI models at scale."],
    roles: ["Data Engineer", "MLOps Engineer", "LLMOps Engineer", "AI Infra Engineer"],
  },
  {
    icon: "product",
    name: "AI Product, Architecture & Governance",
    desc: ["Thiết kế giải pháp, phát triển sản phẩm và đảm bảo AI an toàn, tin cậy.", "Designing solutions, building products and keeping AI safe and trustworthy."],
    roles: ["AI Solutions Architect", "AI Product Manager", "AI Evaluation & Safety Eng."],
  },
];

const STEPS: readonly [L, string, L][] = [
  [["Nền tảng", "Foundations"], "Programming, Math, CS", ["", ""]],
  ["ML & DL", "", ["Thuật toán, mô hình", "Algorithms, models"]],
  [["Chuyên sâu", "Specialisation"], "CV / NLP / LLM / Robotics", ["", ""]],
  [["MLOps & Triển khai", "MLOps & deployment"], "", ["DevOps, Cloud, Monitor", "DevOps, cloud, monitoring"]],
  [["Kiến trúc & Sản phẩm", "Architecture & product"], "", ["System Design, Governance", "System design, governance"]],
];

type TechKey = "py" | "sql" | "dl" | "det" | "hf" | "ops" | "cloud";
const TECH: readonly [TechKey, string, L][] = [
  ["py", "Python", ["Phát triển & AI", "Development & AI"]],
  ["sql", "SQL / Big Data", ["Dữ liệu", "Data"]],
  ["dl", "PyTorch / TensorFlow", "Deep Learning"],
  ["det", "OpenCV / YOLO", "Computer Vision"],
  ["hf", "Hugging Face", "LLM / NLP"],
  ["ops", "Docker / Kubernetes", ["Triển khai", "Deployment"]],
  ["cloud", "AWS / GCP / Azure", ["Hạ tầng Cloud", "Cloud infrastructure"]],
];

/* Biểu tượng tự vẽ cùng bộ nét với cả trang (khung 64, lớp .s .p .l .bl… ở kim.css). Không dùng
   logo thương hiệu của các công cụ (Python, Docker…): vẽ hình chung cho từng nhóm. */
const ICON: Record<IconKey | TechKey, ReactNode> = {
  // cột số liệu tăng dần, có đường xu hướng chấm vàng
  ml: (
    <>
      <rect className="s" x="12.5" y="36.5" width="10" height="18" rx="2" />
      <rect className="p" x="10" y="34" width="10" height="18" rx="2" />
      <rect className="s" x="27.5" y="26.5" width="10" height="28" rx="2" />
      <rect className="p" x="25" y="24" width="10" height="28" rx="2" />
      <rect className="bl" x="40" y="14" width="10" height="38" rx="2" />
      <path className="pb" d="M14 26 L30 15 L46 7" />
      <path className="l" d="M7 56h50" />
    </>
  ),
  // máy ảnh
  cv: (
    <>
      <rect className="s" x="10.5" y="20.5" width="46" height="32" rx="6" />
      <path className="p" d="M8 24a6 6 0 0 1 6-6h8l4-6h12l4 6h8a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" />
      <circle className="sl" cx="32" cy="33" r="10.5" />
      <circle className="bl" cx="32" cy="33" r="5" />
      <circle className="k" cx="47" cy="25" r="1.8" />
    </>
  ),
  // trang giấy có dòng chữ và bong bóng hội thoại vàng
  nlp: (
    <>
      <rect className="s" x="12.5" y="8.5" width="32" height="44" rx="4" />
      <rect className="p" x="10" y="6" width="32" height="44" rx="4" />
      <path className="l" d="M17 16h18M17 23h18M17 30h12" />
      <path className="bl" d="M32 36h22a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-8l-6 5v-5h-8a4 4 0 0 1-4-4V40a4 4 0 0 1 4-4z" />
      <circle className="k" cx="39" cy="45" r="1.6" />
      <circle className="k" cx="45" cy="45" r="1.6" />
      <circle className="k" cx="51" cy="45" r="1.6" />
    </>
  ),
  // cánh tay robot
  robot: (
    <>
      <rect className="bl" x="10" y="48" width="24" height="8" rx="2" />
      <path className="arm" d="M22 46 L22 32 L40 18" />
      <circle className="sl" cx="22" cy="32" r="5" />
      <circle className="sl" cx="40" cy="18" r="4.5" />
      <path className="l" d="M44 14l8-4M44 22l8 4M52 10v4M52 26v-4" />
    </>
  ),
  // tủ máy chủ ba tầng
  infra: (
    <>
      <rect className="s" x="12.5" y="10.5" width="44" height="44" rx="4" />
      <rect className="p" x="10" y="8" width="44" height="13" rx="3" />
      <rect className="p" x="10" y="25" width="44" height="13" rx="3" />
      <rect className="p" x="10" y="42" width="44" height="13" rx="3" />
      <circle className="b" cx="17" cy="14.5" r="2.2" />
      <circle className="b" cx="17" cy="31.5" r="2.2" />
      <circle className="b" cx="17" cy="48.5" r="2.2" />
      <path className="l" d="M26 14.5h20M26 31.5h20M26 48.5h20" />
    </>
  ),
  // ba lớp chồng nhau
  product: (
    <>
      <path className="sl" d="M32 34 56 42 32 52 8 42z" />
      <path className="p" d="M32 23 56 31 32 41 8 31z" />
      <path className="bl" d="M32 10 56 18 32 28 8 18z" />
    </>
  ),
  // dấu mã lệnh </>
  py: (
    <>
      <rect className="s" x="10.5" y="12.5" width="46" height="40" rx="6" />
      <rect className="p" x="8" y="10" width="46" height="40" rx="6" />
      <path className="l" d="M23 22l-8 8 8 8M39 22l8 8-8 8" />
      <path className="hb" d="M34 18l-6 24" />
    </>
  ),
  // trụ cơ sở dữ liệu
  sql: (
    <>
      <path className="p" d="M12 14v34c0 4 9 7 20 7s20-3 20-7V14" />
      <ellipse className="p" cx="32" cy="14" rx="20" ry="7" />
      <path className="l" d="M12 26c0 4 9 7 20 7s20-3 20-7M12 37c0 4 9 7 20 7s20-3 20-7" />
      <ellipse className="b" cx="32" cy="14" rx="9" ry="2.6" />
    </>
  ),
  // mạng nơ-ron ba lớp
  dl: (
    <>
      <path className="g" d="M14 18 32 14M14 18 32 32M14 18 32 50M14 46 32 14M14 46 32 32M14 46 32 50M32 14 50 32M32 32 50 32M32 50 50 32" />
      <circle className="p" cx="14" cy="18" r="5" />
      <circle className="p" cx="14" cy="46" r="5" />
      <circle className="sl" cx="32" cy="14" r="5" />
      <circle className="sl" cx="32" cy="32" r="5" />
      <circle className="sl" cx="32" cy="50" r="5" />
      <circle className="bl" cx="50" cy="32" r="6" />
    </>
  ),
  // khung nhắm và hộp nhận diện có nhãn
  det: (
    <>
      <path className="l" d="M8 18v-6a4 4 0 0 1 4-4h6M46 8h6a4 4 0 0 1 4 4v6M56 46v6a4 4 0 0 1-4 4h-6M18 56h-6a4 4 0 0 1-4-4v-6" />
      <rect className="p" x="17" y="22" width="30" height="26" rx="3" />
      <rect className="bl" x="17" y="15" width="18" height="7" rx="1.5" />
      <circle className="sl" cx="32" cy="35" r="6" />
    </>
  ),
  // hai bong bóng hội thoại
  hf: (
    <>
      <path className="p" d="M10 14a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H22l-7 6v-6h-1a4 4 0 0 1-4-4z" />
      <path className="bl" d="M26 34a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-1v6l-7-6H30a4 4 0 0 1-4-4z" />
      <path className="l" d="M17 18h18M17 24h11" />
      <path className="l" d="M33 40h14" />
    </>
  ),
  // ba thùng hàng xếp chồng
  ops: (
    <>
      <rect className="p" x="8" y="34" width="15" height="15" rx="2" />
      <rect className="sl" x="25" y="34" width="15" height="15" rx="2" />
      <rect className="p" x="42" y="34" width="15" height="15" rx="2" />
      <rect className="bl" x="16.5" y="17" width="15" height="15" rx="2" />
      <rect className="p" x="33.5" y="17" width="15" height="15" rx="2" />
      <path className="l" d="M5 53c8 4 46 4 54 0" />
    </>
  ),
  // đám mây có mũi tên tải lên
  cloud: (
    <>
      <path className="p" d="M18 46a10 10 0 0 1-1-20 14 14 0 0 1 27-4 11 11 0 0 1 3 24z" />
      <path className="hb" d="M32 42V28M26 34l6-6 6 6" />
    </>
  ),
};

function Ico({ k }: { k: keyof typeof ICON }) {
  return (
    <svg className="kim-ico" viewBox="0 0 64 64" aria-hidden="true">
      {ICON[k]}
    </svg>
  );
}

/** con chip "AI" giữa bảng: vòng ngoài, vòng cung đồng thau chia bốn đoạn, vạch chia, mặt thép, chip */
function Emblem() {
  const pins = [-15, 0, 15];
  return (
    <svg className="kim-cm-emb" viewBox="0 0 240 240" aria-hidden="true">
      <defs>
        <linearGradient id="kim-cm-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dc8e" />
          <stop offset="0.55" stopColor="#d4a843" />
          <stop offset="1" stopColor="#a47b28" />
        </linearGradient>
        <radialGradient id="kim-cm-face" cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#3b4148" />
          <stop offset="0.7" stopColor="#1a1d21" />
          <stop offset="1" stopColor="#111315" />
        </radialGradient>
      </defs>
      <circle className="e-out" cx="120" cy="120" r="117" />
      <circle className="e-trk" cx="120" cy="120" r="104" />
      <g className="e-arcs">
        <circle cx="120" cy="120" r="104" pathLength="400" strokeDasharray="78 22" />
      </g>
      <circle className="e-mid" cx="120" cy="120" r="90" />
      <circle className="e-tick" cx="120" cy="120" r="82" />
      <circle className="e-face" cx="120" cy="120" r="72" />
      <g className="e-pins">
        {pins.map((d) => (
          <path key={d} d={`M${120 + d} 70v18M${120 + d} 152v18M70 ${120 + d}h18M152 ${120 + d}h18`} />
        ))}
      </g>
      <rect className="e-chip" x="88" y="88" width="64" height="64" rx="11" />
      <text className="e-ai" x="120" y="132" textAnchor="middle">
        AI
      </text>
    </svg>
  );
}

export default function KimCareers({ lang }: { lang: KimLang }) {
  const x = (l: L) => tx(lang, l);
  const roles = FIELDS.reduce((n, f) => n + f.roles.length, 0);
  const card = (f: Field, i: number) => (
    <article key={f.name} className={"kim-cm-card " + (i < 3 ? "is-l" : "is-r")} data-row={i % 3} style={{ "--i": i } as CSSProperties}>
      <span className="kim-cm-no">{String(i + 1).padStart(2, "0")}</span>
      <div className="kim-cm-top">
        <Ico k={f.icon} />
        <div>
          <h3>{f.name}</h3>
          <p>{x(f.desc)}</p>
        </div>
      </div>
      <ul className="kim-cm-roles" style={{ "--n": f.roles.length } as CSSProperties} aria-label={x(["Vị trí tiêu biểu", "Typical roles"])}>
        {f.roles.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </article>
  );

  return (
    <section className="kim-sec kim-cm" id="kim-careers" aria-labelledby="kim-cm-h">
      <div className="kim-cm-frame">
        <span className="kim-cm-corner c1" aria-hidden="true" />
        <span className="kim-cm-corner c2" aria-hidden="true" />
        <span className="kim-cm-corner c3" aria-hidden="true" />
        <span className="kim-cm-corner c4" aria-hidden="true" />

        <header className="kim-cm-head">
          <div className="kim-cm-titlerow">
            <span className="kim-cm-ruler" aria-hidden="true" />
            <h2 id="kim-cm-h">{x(["Bản đồ nghề nghiệp ngành AI", "The AI career map"])}</h2>
            <span className="kim-cm-ruler is-r" aria-hidden="true" />
          </div>
          <p className="kim-cm-sub">
            {x(["Tổng quan các vị trí, lĩnh vực và lộ trình phát triển trong ngành Trí tuệ Nhân tạo", "An overview of the roles, fields and growth path in artificial intelligence"])}
          </p>
        </header>

        <div className="kim-cm-board" id="kim-cm-board">
          <svg className="kim-cm-wires" id="kim-cm-wires" aria-hidden="true" />
          {FIELDS.slice(0, 3).map((f, i) => card(f, i))}
          <div className="kim-cm-hub">
            <Emblem />
            <b className="kim-cm-pill">AI Career Map</b>
            <p>
              {roles}+ {x(["vị trí tiêu biểu", "typical roles"])}
              <br />
              {x(["trong hệ sinh thái AI", "across the AI ecosystem"])}
            </p>
          </div>
          {FIELDS.slice(3).map((f, i) => card(f, i + 3))}
        </div>

        <div className="kim-cm-strip kim-cm-path">
          <div className="kim-cm-label">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="5" />
              <circle cx="12" cy="12" r="1.2" />
              <path d="M12 12l7.5-7.5M16.5 4.5h3v3" />
            </svg>
            <b>{x(["Lộ trình phát triển", "Growth path"])}</b>
          </div>
          <ol>
            {STEPS.map(([name, sub, subL], i) => (
              <li key={i} style={{ "--i": i } as CSSProperties}>
                <span className="kim-cm-num">{i + 1}</span>
                <b>{x(name)}</b>
                <small>({sub || x(subL)})</small>
              </li>
            ))}
          </ol>
        </div>

        <div className="kim-cm-strip kim-cm-tech">
          <div className="kim-cm-label">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="3.4" />
              <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
              <circle cx="12" cy="12" r="7" />
            </svg>
            <b>{x(["Công nghệ cốt lõi", "Core technologies"])}</b>
          </div>
          <ul>
            {TECH.map(([k, name, sub]) => (
              <li key={k}>
                <Ico k={k} />
                <b>{name}</b>
                <small>({x(sub)})</small>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <KimCareersFx />
    </section>
  );
}
