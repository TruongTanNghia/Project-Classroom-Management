import type { L } from "./i18n-kim";

/* "Kho dự án" ở trang /projects (KimArchive.tsx), dưới 7 dự án tiêu biểu.

   Anh Nghĩa dặn (29/11/2026) thêm 30–40 dự án "wow", có ảnh. Danh sách này lấy từ các kho mã CÔNG
   KHAI trên GitHub của anh (github.com/TruongTanNghia) và thư mục dự án trên máy; mọi câu mô tả viết
   theo README và mã nguồn thật của dự án đó, không thêm tính năng hay con số không có trong đó.

   Cố ý KHÔNG đưa vào: kho riêng tư (có thể là dự án khách hàng cần giữ kín), bài tập học thời 2023,
   mã dựng lại theo hướng dẫn của người khác (vd đề tài cảnh báo xâm nhập 2023 dựa trên bài của MìAI),
   và dự án quản lý hạn mức lô đề. Muốn thêm kho riêng tư nào
   thì hỏi anh trước.

   Ảnh: `images` là ảnh chụp thật (trong kho GitHub của dự án, hoặc khung hình video demo), đã cắt
   16:10 và nén WebP ở public/kim/projects (scripts: UI/aihoclaptrinh-design-mcp/scripts/
   make-project-images.py). Không dùng ảnh có mặt người thật hay ảnh chụp đơn vị. Dự án chưa có ảnh
   thì dùng `scene`: bản vẽ minh hoạ dựng bằng SVG (KimArcCover.tsx), có ghi rõ là bản vẽ. */

export type ArcCat = "vision" | "health" | "agri" | "robot" | "lang" | "system" | "edu";
export type ArcScene =
  | "detect"
  | "plate"
  | "label"
  | "zone"
  | "count"
  | "tree"
  | "face"
  | "wave"
  | "thermal"
  | "sensors"
  | "lidar"
  | "inscription"
  | "voice"
  | "exam"
  | "qr"
  | "map"
  | "servers"
  | "donut"
  | "cluster"
  | "robot"
  | "road"
  | "grid";

export type ArcItem = {
  slug: string;
  name: L;
  cat: ArcCat;
  /** một câu tóm tắt trên thẻ */
  sum: L;
  /** ba điểm nổi bật trong hộp chi tiết */
  points: readonly L[];
  tech: readonly string[];
  /** nhãn phụ, vd "Bản demo", "Không phải thiết bị y tế" */
  badge?: L;
  /** kho GitHub công khai */
  repo?: string;
  images?: readonly string[];
  scene?: ArcScene;
};

export const ARC_CATS: readonly { key: ArcCat; name: L }[] = [
  { key: "vision", name: ["Thị giác máy tính", "Computer vision"] },
  { key: "health", name: ["Y tế", "Healthcare"] },
  { key: "agri", name: ["Nông nghiệp & IoT", "Agriculture & IoT"] },
  { key: "robot", name: ["Robotics & học tăng cường", "Robotics & RL"] },
  { key: "lang", name: ["Ngôn ngữ & LLM", "Language & LLMs"] },
  { key: "system", name: ["Hệ thống & chuyển đổi số", "Systems & digitalisation"] },
  { key: "edu", name: ["Giáo trình", "Curricula"] },
];

const img = (slug: string, n: number) => Array.from({ length: n }, (_, i) => `/kim/projects/${slug}-${i + 1}.webp`);

export const ARCHIVE: readonly ArcItem[] = [
  /* ---------------- Thị giác máy tính ---------------- */
  {
    slug: "fireguard",
    name: "FireGuard AI",
    cat: "vision",
    sum: [
      "Camera AI phát hiện lửa và khói, hú còi trên giao diện web và gửi cảnh báo kèm ảnh tới Zalo trong vài giây.",
      "Camera AI that spots fire and smoke, sounds an alarm on the web dashboard and sends a Zalo alert with a photo within seconds.",
    ],
    points: [
      ["YOLOv8s soi từng khung hình của luồng camera, phân biệt lửa và khói.", "YOLOv8s checks every frame of the camera stream and tells fire from smoke."],
      ["Trung tâm giám sát nhiều camera, sơ đồ vị trí trên bản đồ vệ tinh.", "A multi-camera monitoring centre with camera positions on a satellite map."],
      ["Cảnh báo kèm ảnh hiện trường gửi thẳng tới Zalo của người trực.", "Alerts with a snapshot of the scene go straight to the duty officer's Zalo."],
    ],
    tech: ["YOLOv8s", "OpenCV", "Zalo Bot", "Web dashboard"],
    badge: ["Cùng Học viện PCCC & CNCH", "With the Fire and Rescue Academy"],
    repo: "fireguard-ai-canh-bao-chay-zalo",
    images: img("fireguard", 3),
  },
  {
    slug: "traffic-monitor",
    name: "Traffic Monitor Desktop",
    cat: "vision",
    sum: [
      "Phần mềm giám sát giao thông: phát hiện và phân loại xe, đếm lượt vào/ra, đo tốc độ và cảnh báo vượt tốc độ theo thời gian thực.",
      "Traffic-monitoring software: detects and classifies vehicles, counts them in and out, measures speed and flags speeding in real time.",
    ],
    points: [
      ["YOLOv8n chạy trên GPU (CUDA, FP16), tự chuyển sang CPU khi máy không có GPU.", "YOLOv8n on the GPU (CUDA, FP16), falling back to the CPU automatically."],
      ["ByteTrack bám từng xe; đo km/h bằng biến đổi phối cảnh.", "ByteTrack follows each vehicle; speed in km/h comes from a perspective transform."],
      ["Xuất video đã gắn nhãn, báo cáo JSON, CSV và ảnh vi phạm.", "Exports annotated video, JSON and CSV reports, and violation snapshots."],
    ],
    tech: ["YOLOv8n", "ByteTrack", "Supervision", "PySide6"],
    repo: "Traffic-Monitor-YoloV8",
    images: img("traffic-monitor", 3),
  },
  {
    slug: "helmet-guard",
    name: "Helmet Guard AI",
    cat: "vision",
    sum: [
      "Phát hiện người đi xe máy không đội mũ bảo hiểm trên video và webcam, ghi lại từng sự kiện vi phạm.",
      "Spots motorcyclists without helmets in video and webcam feeds and logs every violation.",
    ],
    points: [
      ["YOLO kèm theo dõi ByteTrack, mỗi người một mã riêng suốt đoạn video.", "YOLO with ByteTrack tracking: each rider keeps one ID through the clip."],
      ["Xử lý video tải lên tới 500 MB, khung hình kết quả đẩy về trình duyệt qua WebSocket.", "Handles uploads up to 500 MB, streaming annotated frames to the browser over WebSocket."],
      ["Số liệu trên bảng điều khiển lấy từ SQLite, không có dữ liệu mẫu.", "Dashboard figures come straight from SQLite, with no seeded sample data."],
    ],
    tech: ["YOLO", "ByteTrack", "FastAPI", "SQLite", "WebSocket"],
    repo: "yolov8-TRAFFIC-SAFETY",
    scene: "detect",
  },
  {
    slug: "alpr",
    name: ["Nhận diện biển số qua camera RTSP", "Licence-plate recognition over RTSP"],
    cat: "vision",
    sum: [
      "Đọc biển số xe Việt Nam theo thời gian thực từ camera IP, quản lý nhiều camera trên một bảng điều khiển.",
      "Reads Vietnamese licence plates in real time from IP cameras, with several cameras on one dashboard.",
    ],
    points: [
      ["YOLOv9 (ONNX) tìm biển số trong khung hình, mô hình CCT đọc ký tự.", "YOLOv9 (ONNX) finds the plate in the frame and a CCT model reads the characters."],
      ["Kết nối camera qua RTSP, luồng hình truyền về trình duyệt bằng WebSocket.", "Cameras connect over RTSP and the feed streams to the browser over WebSocket."],
      ["Máy chủ FastAPI, giao diện Next.js 16 + React 19.", "A FastAPI server with a Next.js 16 + React 19 front end."],
    ],
    tech: ["YOLOv9", "CCT OCR", "FastAPI", "Next.js", "RTSP"],
    repo: "RTSP_BIEN_SO",
    scene: "plate",
  },
  {
    slug: "autolabel",
    name: "AutoLabel Studio AI",
    cat: "vision",
    sum: [
      "Phần mềm desktop tự tạo bộ dữ liệu thị giác máy tính từ video: cắt khung, AI gán nhãn, sửa tay, xuất 7 định dạng và huấn luyện ngay trong máy.",
      "A desktop app that builds computer-vision datasets from video: frame extraction, AI labelling, manual editing, 7 export formats and built-in training.",
    ],
    points: [
      ["5 cách cắt khung, lọc ảnh trùng (pHash + SSIM), ảnh mờ, ảnh thiếu hoặc cháy sáng.", "5 frame-extraction modes; drops duplicates (pHash + SSIM), blurred, under- and over-exposed shots."],
      ["Gán nhãn bằng YOLOv8/11/12: phát hiện, phân đoạn, OBB, tư thế; nhãn kém tự cắm cờ cần duyệt.", "Labels with YOLOv8/11/12 for detection, segmentation, OBB and pose; weak predictions get flagged for review."],
      ["Trình sửa nhãn có bút tô, tẩy, tách vùng trên hình học thật (Shapely).", "An annotation editor with brush, eraser and split working on real geometry (Shapely)."],
    ],
    tech: ["PySide6", "YOLO11", "SAM2", "Shapely"],
    repo: "Auto-Labeling",
    scene: "label",
  },
  {
    slug: "site-safety",
    name: ["Giám sát an toàn công trường", "Construction-site safety monitor"],
    cat: "vision",
    sum: [
      "Giám sát công trường qua nhiều camera: AI phát hiện lửa, khói và người thiếu đồ bảo hộ, báo ngay qua Zalo.",
      "Watches a building site through several cameras: AI spots fire, smoke and missing protective gear, and alerts via Zalo right away.",
    ],
    points: [
      ["Ba mô hình chạy song song: lửa và khói, hai mô hình đồ bảo hộ (áo phản quang, mũ…).", "Three models side by side: fire and smoke, plus two protective-gear models (hi-vis vests, helmets…)."],
      ["Máy chủ FastAPI quản lý nhiều luồng camera cùng lúc, tự chọn GPU nếu có.", "A FastAPI server runs several camera streams at once and uses the GPU when available."],
      ["Cảnh báo gửi qua Zalo; giao diện theo dõi dựng bằng Next.js.", "Alerts go out on Zalo; the monitoring UI is built with Next.js."],
    ],
    tech: ["YOLOv8", "FastAPI", "Next.js", "Zalo"],
    badge: ["Bản demo", "Demo"],
    repo: "Construction-site-safety",
    scene: "detect",
  },
  {
    slug: "barrel-count",
    name: ["Đếm thùng hàng trong video", "Counting barrels in video"],
    cat: "vision",
    sum: [
      "Tải video lên, khoanh vùng cần đếm, hệ thống tự đếm từng thùng hàng bằng mô hình YOLO huấn luyện riêng.",
      "Upload a video, draw the counting zone, and a custom-trained YOLO model counts every barrel.",
    ],
    points: [
      ["Mô hình YOLO huấn luyện riêng cho thùng hàng.", "A YOLO model trained specifically on barrels."],
      ["Lọc trùng hai lớp (NMS lần hai, IoU 0,15) để mỗi thùng chỉ đếm một lần.", "Two-stage duplicate removal (a second NMS at IoU 0.15) so each barrel counts once."],
      ["Vẽ vùng đếm (ROI) và xem kết quả ngay trên giao diện Next.js.", "Draw the ROI and review results right in the Next.js interface."],
    ],
    tech: ["YOLO", "PyTorch", "FastAPI", "Next.js"],
    repo: "Dem_thung",
    scene: "count",
  },
  {
    slug: "treefall",
    name: ["Phát hiện cây đổ sau bão", "Fallen-tree detection after storms"],
    cat: "vision",
    sum: [
      "Tải ảnh hiện trường lên, AI khoanh từng cây đổ để thống kê thiệt hại và dọn dẹp nhanh hơn.",
      "Upload a scene photo and the AI boxes each fallen tree, speeding up damage counts and clean-up.",
    ],
    points: [
      ["Mô hình phát hiện cây đổ (treefall_2025) huấn luyện trên Roboflow.", "A fallen-tree detector (treefall_2025) trained on Roboflow."],
      ["API dựng ngay trong Next.js, nhận ảnh tới 10 MB.", "The API lives inside Next.js and accepts images up to 10 MB."],
      ["Đếm và đánh dấu từng cây trên ảnh kết quả.", "Counts and marks every tree on the result image."],
    ],
    tech: ["Roboflow", "Next.js", "Object detection"],
    repo: "Fall-Tree",
    scene: "tree",
  },
  {
    slug: "face-checkin",
    name: ["Chấm công bằng khuôn mặt", "Face check-in attendance"],
    cat: "vision",
    sum: [
      "Hệ thống chấm công nhận diện khuôn mặt: đăng ký bằng 10 bước quét nhiều góc, chấm vào/ra có ảnh lưu lại.",
      "A face-recognition attendance system: 10-step multi-angle enrolment and check-in/out with a saved snapshot.",
    ],
    points: [
      ["Đăng ký có hướng dẫn quét trái, phải, trên, dưới, chính diện.", "Guided enrolment scanning left, right, up, down and straight on."],
      ["Nhận diện bằng thư viện face_recognition trên máy chủ FastAPI.", "Recognition with the face_recognition library on a FastAPI server."],
      ["Giao diện Next.js, có quản lý nhân viên và lịch sử chấm công.", "A Next.js interface with staff management and attendance history."],
    ],
    tech: ["face_recognition", "FastAPI", "Next.js"],
    repo: "Face_Check-In",
    scene: "face",
  },

  /* ---------------- Y tế ---------------- */
  {
    slug: "neurosim",
    name: "NeuroSim",
    cat: "health",
    sum: [
      "Mô phỏng vi phẫu chạy trên trình duyệt: một ca kẹp clip túi phình động mạch não, đủ 6 bước từ mở khe Sylvius tới chụp ICG xác nhận.",
      "A microsurgery simulator in the browser: one cerebral aneurysm clipping case, all 6 steps from opening the Sylvian fissure to ICG confirmation.",
    ],
    points: [
      ["Làm để dạy trình tự và nguyên tắc cho sinh viên y.", "Built to teach medical students the sequence and the principles."],
      ["Đồ hoạ 3D WebGL 2, có dụng cụ, kính hiển vi xoay quanh điểm ngắm, Doppler, monitor sinh hiệu.", "WebGL 2 3D with instruments, a microscope that orbits the target, Doppler and a vital-signs monitor."],
      ["Giải phẫu là mô hình sơ đồ; phải được bác sĩ ngoại thần kinh duyệt trước khi dạy chính thức.", "The anatomy is schematic; a neurosurgeon must review it before it is used in real teaching."],
    ],
    tech: ["WebGL 2", "TypeScript", "Vite"],
    badge: ["Bản thử nghiệm · chưa qua bác sĩ duyệt", "Prototype · not yet reviewed by surgeons"],
    images: img("neurosim", 3),
  },
  {
    slug: "brain-mri",
    name: ["Phân loại khối u não trên ảnh MRI", "Brain-tumour classification on MRI"],
    cat: "health",
    sum: [
      "Mô hình YOLOv12 phân loại ảnh MRI não thành 4 nhóm: u thần kinh đệm, u màng não, u tuyến yên, không có u.",
      "A YOLOv12 model that sorts brain MRI scans into 4 classes: glioma, meningioma, pituitary tumour, or no tumour.",
    ],
    points: [
      ["Huấn luyện YOLOv12-CLS, theo dõi độ chính xác top-1 qua từng epoch.", "Trained with YOLOv12-CLS, tracking top-1 accuracy epoch by epoch."],
      ["API FastAPI nhận ảnh và trả về nhóm kèm xác suất.", "A FastAPI endpoint takes an image and returns the class with its probabilities."],
      ["Chỉ để nghiên cứu, không dùng để chẩn đoán.", "Research only, not for diagnosis."],
    ],
    tech: ["YOLOv12-CLS", "Ultralytics", "FastAPI"],
    badge: ["Nghiên cứu · không dùng chẩn đoán", "Research · not for diagnosis"],
    repo: "Mri-Brain",
    images: img("brain-mri", 3),
  },
  {
    slug: "eeg",
    name: ["Phát hiện cơn động kinh từ điện não EEG", "Seizure detection from EEG"],
    cat: "health",
    sum: [
      "Phân tích điện não định lượng (qEEG) trên bộ dữ liệu CHB-MIT để nhận ra đoạn tín hiệu có cơn động kinh.",
      "Quantitative EEG (qEEG) analysis on the CHB-MIT dataset to pick out seizure segments.",
    ],
    points: [
      ["Đọc tín hiệu EDF bằng MNE, tách đặc trưng phổ và thống kê (độ nhọn, độ lệch).", "Reads EDF signals with MNE and extracts spectral and statistical features (kurtosis, skew)."],
      ["So sánh Random Forest, Gradient Boosting và XGBoost.", "Compares Random Forest, Gradient Boosting and XGBoost."],
      ["Giao diện web xem kết quả, có API Python đi kèm.", "A web interface to browse results, backed by a Python API."],
    ],
    tech: ["MNE", "scikit-learn", "XGBoost", "Node.js"],
    badge: ["Nghiên cứu", "Research"],
    repo: "EEG-Brain-Analysis",
    scene: "wave",
  },
  {
    slug: "feverguard",
    name: "FeverGuard",
    cat: "health",
    sum: [
      "Bảng theo dõi thời gian thực cho hệ thống ước lượng nguy cơ sốt qua camera nhiệt, có ba chế độ hình: thường, nhiệt và chồng lớp.",
      "A real-time dashboard for a thermal-camera fever-risk system, with normal, thermal and blended views.",
    ],
    points: [
      ["Luồng hình trực tiếp, bốn thẻ chỉ số và bảng các lần phát hiện.", "A live stream, four vitals cards and a table of detections."],
      ["Cảnh báo bật lên khi nhiệt độ ước lượng vượt ngưỡng.", "An alert pops up when the estimated temperature crosses the threshold."],
      ["Nhiệt độ chỉ là ước lượng, không phải thiết bị y tế.", "Temperatures are estimates only; this is not a medical device."],
    ],
    tech: ["Next.js 16", "Tailwind CSS", "Recharts", "FastAPI"],
    badge: ["Không phải thiết bị y tế", "Not a medical device"],
    repo: "Do-Nhiet-Do",
    scene: "thermal",
  },

  /* ---------------- Nông nghiệp & IoT ---------------- */
  {
    slug: "nha-nam",
    name: ["Nhà Nấm · trạm giám sát AI", "Mushroom house AI station"],
    cat: "agri",
    sum: [
      "Giám sát nhà nấm, nhà kính bằng cảm biến ESP32; máy chủ AI tự bật tắt thiết bị 24/7, báo và nhận lệnh qua Zalo Bot.",
      "Monitors mushroom and greenhouse sensors on ESP32; an AI server switches equipment 24/7 and talks through a Zalo Bot.",
    ],
    points: [
      ["ESP32 đẩy dữ liệu lên Firebase, web xem và điều khiển trực tiếp.", "ESP32 pushes readings to Firebase; the web app shows and controls everything live."],
      ["Phân tích bằng luật chuyên gia + mô hình học máy (IsolationForest, dự báo).", "Analysis combines expert rules with machine learning (IsolationForest, forecasting)."],
      ["LLM viết nhận định và báo cáo; lịch sử lưu SQLite.", "An LLM writes assessments and reports; history is kept in SQLite."],
    ],
    tech: ["ESP32", "Firebase", "IsolationForest", "Zalo Bot", "LLM"],
    repo: "nha-nam-ai-monitor",
    images: img("nha-nam", 3),
  },
  {
    slug: "plantai",
    name: "PlantAI",
    cat: "agri",
    sum: [
      "Website nhận diện bệnh cây qua ảnh lá: chụp hoặc tải ảnh lên, AI phân loại bệnh và gợi ý cách xử lý.",
      "A website that diagnoses plant disease from a leaf photo: snap or upload, and the AI names the disease and suggests treatment.",
    ],
    points: [
      ["CNN MobileNetV2 đạt độ chính xác khoảng 99%.", "A MobileNetV2 CNN at about 99% accuracy."],
      ["Hiện 5 dự đoán cao nhất, mô tả bệnh và khuyến nghị xử lý.", "Shows the top 5 predictions, a description of the disease and treatment advice."],
      ["Bảng thống kê lịch sử phân tích; Next.js + FastAPI.", "A dashboard of past analyses; Next.js + FastAPI."],
    ],
    tech: ["MobileNetV2", "Grad-CAM", "FastAPI", "Next.js"],
    repo: "tomato_plant_diseases",
    images: img("plantai", 2),
  },
  {
    slug: "smart-farm",
    name: ["Nông trại thông minh", "Smart farm"],
    cat: "agri",
    sum: [
      "Hệ thống IoT giám sát 10 thông số môi trường nông nghiệp và tự bật tắt thiết bị theo ngưỡng, có AI phân tích đất và môi trường.",
      "An IoT system that tracks 10 farm environment readings and switches equipment by threshold, with AI analysis of soil and conditions.",
    ],
    points: [
      ["Nhiệt độ, độ ẩm không khí và đất, pH, EC, N-P-K, độ mặn, ánh sáng.", "Air and soil temperature and humidity, pH, EC, N-P-K, salinity and light."],
      ["ESP32 truyền LoRa; chỉnh ngưỡng trên web hoặc màn LCD, đồng bộ hai chiều.", "ESP32 over LoRa; thresholds set on the web or the LCD, synced both ways."],
      ["Google Gemini đưa ra khuyến nghị cho từng loại cây.", "Google Gemini gives recommendations for each crop."],
    ],
    tech: ["ESP32", "LoRa", "WebSocket", "Gemini"],
    repo: "Nong_Trai_Thong_Minh",
    scene: "sensors",
  },

  /* ---------------- Robotics & học tăng cường ---------------- */
  {
    slug: "drone-trainer",
    name: "Drone Pilot Trainer",
    cat: "robot",
    sum: [
      "Phần mềm tập lái drone: học viên cầm tay cầm USB bay trong sân tập 3D theo giáo trình, AI chấm điểm và chỉ ra lỗi sau mỗi bài.",
      "Drone pilot training software: trainees fly a 3D range with a USB controller through a set syllabus, and AI scores each run and points out mistakes.",
    ],
    points: [
      ["AI chấm chuỗi thao tác cần và quỹ đạo, phát hiện tay run, gắt cần, điều khiển quá tay.", "AI scores stick inputs and the flight path, catching shaky hands, harsh inputs and over-control."],
      ["Giáo trình từng bài có mục tiêu và điểm đạt, gợi ý bài kế tiếp.", "A lesson syllabus with goals and pass marks, suggesting the next lesson."],
      ["Phòng lab học tăng cường đi kèm: PPO trên gym-pybullet-drones.", "A companion RL lab: PPO on gym-pybullet-drones."],
    ],
    tech: ["Three.js", "Next.js", "PPO", "PyBullet"],
    repo: "drone-rl-lab",
    images: img("drone-trainer", 2),
  },
  {
    slug: "autonomous-car",
    name: ["Xe tự hành tỉ lệ 1/7", "1/7-scale autonomous car"],
    cat: "robot",
    sum: [
      "Xe tự hành Ackermann chạy ROS 2 trên Raspberry Pi 5: bám làn bằng NMPC, né vật cản bằng LiDAR.",
      "An Ackermann self-driving car on ROS 2 and a Raspberry Pi 5: lane keeping with NMPC, obstacle avoidance with LiDAR.",
    ],
    points: [
      ["Bộ điều khiển dự báo phi tuyến (NMPC) bám làn đường.", "Nonlinear model predictive control (NMPC) for lane keeping."],
      ["Safe Corridor: vật cản LiDAR → hành lang Frenet → máy trạng thái → NMPC có ràng buộc.", "Safe Corridor: LiDAR obstacles → Frenet corridor → state machine → constrained NMPC."],
      ["Có giám sát an toàn; phần né vật cản đã xong mã và kiểm thử ngoại tuyến, chưa chạy thật trên xe.", "A safety monitor is included; obstacle avoidance is coded and tested offline, not yet run on the car."],
    ],
    tech: ["ROS 2 Humble", "Raspberry Pi 5", "NMPC", "LiDAR"],
    badge: ["Đang phát triển", "In development"],
    repo: "xe-tu-hanh-1-7-safe-corridor",
    scene: "lidar",
  },

  /* ---------------- Ngôn ngữ & LLM ---------------- */
  {
    slug: "specloop",
    name: "SpecLoop",
    cat: "lang",
    sum: [
      "LLM đọc tài liệu REST API, sinh đặc tả OpenAPI 3.0.3 có trích dẫn nguyên văn, rồi gọi API thật để tự tìm ràng buộc sai và đề xuất sửa.",
      "An LLM reads REST API docs, writes an OpenAPI 3.0.3 spec with verbatim citations, then calls the real API to find wrong constraints and propose fixes.",
    ],
    points: [
      ["Mỗi chi tiết trong đặc tả đều trỏ về câu gốc trong tài liệu.", "Every detail in the spec points back to the original sentence in the docs."],
      ["Kiểm thử trên API thật để phát hiện chỗ tài liệu và thực tế lệch nhau.", "Tests against the live API to find where docs and reality disagree."],
      ["Người dùng duyệt từng đề xuất sửa trước khi áp dụng.", "Users review every proposed fix before it is applied."],
    ],
    tech: ["LLM", "OpenAPI 3.0.3", "FastAPI", "React"],
    repo: "specloop",
    images: img("specloop", 3),
  },
  {
    slug: "cham-inscription",
    name: ["Đọc và dịch văn bia chữ Chăm", "Reading and translating Cham inscriptions"],
    cat: "lang",
    sum: [
      "Chụp ảnh văn bia đá, AI nhận dạng chữ Chăm, chuyển sang Unicode, phiên âm Latin và dịch sang tiếng Việt kèm độ tin cậy.",
      "Photograph a stone inscription and the AI reads the Cham script, converts it to Unicode, romanises it and translates it into Vietnamese with a confidence score.",
    ],
    points: [
      ["Mô hình đa phương thức Gemini đọc thẳng ảnh bia đá.", "A multimodal Gemini model reads the stone photo directly."],
      ["Kết quả có chữ Chăm Unicode (U+AA00–U+AA5F), phiên âm và bản dịch.", "Output includes Cham Unicode (U+AA00–U+AA5F), a romanisation and a translation."],
      ["Máy chủ FastAPI, giao diện Next.js.", "A FastAPI server with a Next.js interface."],
    ],
    tech: ["Gemini", "OCR", "FastAPI", "Next.js"],
    repo: "Translate-Cham-language",
    scene: "inscription",
  },
  {
    slug: "voice-translate",
    name: ["Phiên dịch hội thoại bằng giọng nói", "Voice conversation interpreter"],
    cat: "lang",
    sum: [
      "Hai người nói hai thứ tiếng vẫn trò chuyện được: máy nghe, chuyển giọng thành chữ và dịch qua lại giữa Việt, Anh, Trung, Nhật, Hàn.",
      "Two people, two languages, one conversation: it listens, transcribes and translates back and forth between Vietnamese, English, Chinese, Japanese and Korean.",
    ],
    points: [
      ["Nhận giọng nói bằng Whisper, có chế độ hội thoại tự động.", "Speech recognition with Whisper, plus an automatic conversation mode."],
      ["Dịch bằng LLM (GPT-4o mini hoặc DeepSeek).", "Translation by an LLM (GPT-4o mini or DeepSeek)."],
      ["Chạy trên trình duyệt, dựng bằng Next.js.", "Runs in the browser, built with Next.js."],
    ],
    tech: ["Whisper", "GPT-4o mini", "DeepSeek", "Next.js"],
    repo: "Chinese-translation",
    scene: "voice",
  },

  /* ---------------- Hệ thống & chuyển đổi số ---------------- */
  {
    slug: "smart-mlms",
    name: "Smart MLMS",
    cat: "system",
    sum: [
      "Nền tảng đào tạo và thi cử cho học viện quân sự: khoá học nhiều chương, thi trắc nghiệm chấm tự động, giám sát thi bằng camera.",
      "A learning and exam platform for a military academy: multi-chapter courses, auto-graded tests and camera-based exam proctoring.",
    ],
    points: [
      ["Ba vai trò quản trị, giảng viên, học viên; đơn vị phân cấp Học viện → Khoa → Bộ môn.", "Three roles (admin, lecturer, cadet) and a unit tree: Academy → Faculty → Department."],
      ["Giám sát thi: xem trước camera, phát hiện chuyển tab, ghi nhận vi phạm.", "Proctoring: camera preview, tab-switch detection and a violation log."],
      ["NestJS + MongoDB, giao diện Next.js; báo cáo bằng biểu đồ.", "NestJS + MongoDB with a Next.js front end and chart reports."],
    ],
    tech: ["NestJS", "Next.js", "MongoDB", "JWT"],
    repo: "LMS",
    scene: "exam",
  },
  {
    slug: "qr-equipment",
    name: ["Quản lý VKTBKT bằng mã QR", "QR-based equipment management"],
    cat: "system",
    sum: [
      "Phần mềm desktop chuyển công tác quản lý vũ khí, trang bị kỹ thuật ở đơn vị từ sổ sách giấy sang quản lý điện tử bằng mã QR.",
      "Desktop software that moves a unit's weapons and technical equipment records from paper ledgers to QR-based digital management.",
    ],
    points: [
      ["Mỗi thiết bị một mã QR định danh, in dán lên thiết bị.", "Each item gets its own QR code to print and attach."],
      ["Quét bằng webcam để tra cứu nhanh hồ sơ.", "Scan with a webcam to pull up its record instantly."],
      ["Nhật ký sửa chữa, bảo dưỡng; xuất báo cáo PDF.", "Repair and maintenance logs; PDF reports."],
    ],
    tech: ["Python", "QR", "OpenCV", "PDF"],
    repo: "QR-Code-Weapon-Management",
    scene: "qr",
  },
  {
    slug: "rescue",
    name: "Rescue Website",
    cat: "system",
    sum: [
      "Nền tảng báo cứu hộ khẩn cấp: người gặp nạn bấm một nút, vị trí GPS hiện ngay trên bản đồ Việt Nam cho đội cứu hộ.",
      "An emergency rescue platform: one tap and the caller's GPS position appears on a map of Vietnam for rescue teams.",
    ],
    points: [
      ["Tự lấy vị trí GPS, báo sự cố chỉ với một cú bấm.", "Automatic GPS location; reporting takes a single tap."],
      ["Bản đồ cập nhật tức thì qua Socket.IO, dùng OpenStreetMap.", "The map updates instantly over Socket.IO, on OpenStreetMap."],
      ["React + Leaflet, Node.js + Express; kiểm thử tự động bằng GitHub Actions.", "React + Leaflet, Node.js + Express; automated checks on GitHub Actions."],
    ],
    tech: ["React", "Leaflet", "Socket.IO", "Express"],
    repo: "Rescue-Website",
    scene: "map",
  },
  {
    slug: "machine-room",
    name: ["Giám sát phòng máy thời gian thực", "Real-time machine-room monitor"],
    cat: "system",
    sum: [
      "Bảng điều khiển theo dõi từng máy trong phòng máy: CPU, ổ đĩa, mạng, nhiệt độ, thời gian chạy, cập nhật tức thì.",
      "A dashboard that tracks every machine in a room: CPU, disk, network, temperature and uptime, updated live.",
    ],
    points: [
      ["Số liệu đẩy về qua socket, không cần tải lại trang.", "Metrics stream in over a socket with no page reloads."],
      ["Xem chi tiết từng máy với biểu đồ lịch sử.", "Drill into any machine with history charts."],
      ["Có đăng nhập và hai ngôn ngữ.", "Login and two languages included."],
    ],
    tech: ["Next.js", "Socket", "Recharts"],
    repo: "Engine-room-management",
    scene: "servers",
  },
  {
    slug: "personal-finance",
    name: ["Quản lý tài chính cá nhân", "Personal finance manager"],
    cat: "system",
    sum: [
      "Ứng dụng ghi thu, chi, đặt ngân sách và mục tiêu tiết kiệm, có báo cáo tổng hợp.",
      "An app for income, expenses, budgets and savings goals, with summary reports.",
    ],
    points: [
      ["Bảng tổng quan dòng tiền.", "A cash-flow overview dashboard."],
      ["Ngân sách theo danh mục và mục tiêu tiết kiệm.", "Category budgets and savings goals."],
      ["Báo cáo tổng hợp; dựng bằng Next.js.", "Summary reports; built with Next.js."],
    ],
    tech: ["Next.js", "TypeScript"],
    repo: "Personal_Financial_Management",
    scene: "donut",
  },
  {
    slug: "hadoop-lab",
    name: ["Phòng lab Hadoop + Spark", "Hadoop + Spark lab"],
    cat: "system",
    sum: [
      "Môi trường dữ liệu lớn dựng bằng Docker cho học viên thực hành: HDFS, Spark và Jupyter Lab có sẵn PySpark.",
      "A Docker big-data environment for hands-on practice: HDFS, Spark and Jupyter Lab with PySpark ready to go.",
    ],
    points: [
      ["HDFS gồm NameNode và DataNode.", "HDFS with a NameNode and a DataNode."],
      ["Spark standalone gồm master và worker.", "Spark standalone with a master and a worker."],
      ["Bật, tắt cả cụm bằng một lệnh docker compose.", "Start or stop the whole cluster with one docker compose command."],
    ],
    tech: ["Hadoop", "Spark", "Jupyter", "Docker"],
    repo: "Hadoop-Code",
    scene: "cluster",
  },

  /* ---------------- Giáo trình ---------------- */
  {
    slug: "robotics-bitbo",
    name: ["Biệt đội Kỹ sư Nhí: Cứu Hành tinh Bít-Bô", "Junior Engineers: Saving Planet Bit-Bo"],
    cat: "edu",
    sum: [
      "Giáo trình robotics 32 buổi cho học sinh tiểu học chưa biết gì về robot, dẫn dắt bằng câu chuyện giải cứu hành tinh Bít-Bô.",
      "A 32-session robotics course for primary pupils new to robots, told as a mission to save planet Bit-Bo.",
    ],
    points: [
      ["Mỗi nhiệm vụ gồm một buổi lý thuyết và một buổi thực hành.", "Each mission is one theory session plus one hands-on session."],
      ["Có bài giảng, phiếu bài tập và hình ảnh minh hoạ cho từng buổi.", "Lessons, worksheets and illustrations for every session."],
      ["Đang dạy trong khoá Robotics của AIhoclaptrinh.", "Taught in the AIhoclaptrinh Robotics course."],
    ],
    tech: ["Robotics", "STEM"],
    repo: "giao-trinh-robotics-bit-bo",
    scene: "robot",
  },
  {
    slug: "supervision-course",
    name: ["Giáo trình Supervision (Roboflow)", "Supervision course (Roboflow)"],
    cat: "edu",
    sum: [
      "Từ số 0 tới một hệ thống giám sát giao thông hoàn chỉnh với thư viện Supervision: đếm xe, phân loại, đo tốc độ, thống kê theo vùng.",
      "From zero to a complete traffic-monitoring system with the Supervision library: counting, classifying, measuring speed and zone statistics.",
    ],
    points: [
      ["Bài nào cũng hiện kết quả ngay trên cửa sổ, vừa chạy vừa thấy.", "Every lesson shows results live in a window as the code runs."],
      ["Dùng Supervision ≥ 0.26 cùng YOLO và OpenCV.", "Uses Supervision ≥ 0.26 with YOLO and OpenCV."],
      ["Sản phẩm cuối khoá chạy trên video giao thông thật.", "The final project runs on real traffic footage."],
    ],
    tech: ["Supervision", "YOLO", "OpenCV"],
    repo: "Supervision-TH",
    scene: "road",
  },
  {
    slug: "rl-course",
    name: ["Khoá Học tăng cường 20 buổi", "20-session reinforcement learning course"],
    cat: "edu",
    sum: [
      "Học tăng cường từ Multi-Armed Bandit tới RLHF: 20 buổi, khoảng 60 giờ, toàn bộ bằng tiếng Việt, lý thuyết đi cùng mã chạy được.",
      "Reinforcement learning from multi-armed bandits to RLHF: 20 sessions, about 60 hours, all in Vietnamese, with runnable code alongside the theory.",
    ],
    points: [
      ["Đi từ bài toán bandit, MDP tới Q-learning, DQN, policy gradient.", "From bandits and MDPs to Q-learning, DQN and policy gradients."],
      ["Kết thúc bằng phần nâng cao và RLHF, nền của các mô hình ngôn ngữ.", "Ends with advanced topics and RLHF, the basis of language models."],
      ["Thực hành bằng notebook Jupyter.", "Hands-on work in Jupyter notebooks."],
    ],
    tech: ["Python", "Jupyter"],
    repo: "Training-Reinforcement-Learning",
    scene: "grid",
  },
];
