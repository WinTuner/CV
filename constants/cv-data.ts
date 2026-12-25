import { img } from "@/lib/images";
import type {
	AwardMap,
	CVCopyMap,
	EducationMap,
	ExperienceMap,
	LeadershipMap,
	ProfessionalExperienceMap,
	SelfDevelopmentMap,
} from "@/types/cv";

const LINE_OA = "https://line.me/R/ti/p/%40636owbhl";
const PRUTA_REPO = "https://github.com/farpinta/ProjectPruta";

export const education = {
	en: [
		{
			school: "Chiang Mai University",
			period: "2025 – Present",
			detail: "B.Sc. in Digital Industry Integration, College of Arts, Media and Technology",
			gpa: "3.40",
			image: img("/cmu-education.png"),
		},
		{
			school: "Chiang Rai Provincial Administrative Organization School",
			period: "2019 – 2025",
			detail: "Software Engineering Program",
			gpa: "3.97",
			image: img("/crapao-school.png"),
		},
	],
	th: [
		{
			school: "มหาวิทยาลัยเชียงใหม่",
			period: "2025 – ปัจจุบัน",
			detail: "วท.บ. การบูรณาการอุตสาหกรรมดิจิทัล วิทยาลัยศิลปะ สื่อ และเทคโนโลยี",
			gpa: "3.40",
			image: img("/cmu-education.png"),
		},
		{
			school: "โรงเรียนองค์การบริหารส่วนจังหวัดเชียงราย",
			period: "2019 – 2025",
			detail: "แผนการเรียนวิศวกรรมซอฟต์แวร์",
			gpa: "3.97",
			image: img("/crapao-school.png"),
		},
	],
	ja: [
		{
			school: "チェンマイ大学",
			period: "2025年 – 現在",
			detail: "芸術・メディア・技術学部 デジタル産業統合 学士課程",
			gpa: "3.40",
			image: img("/cmu-education.png"),
		},
		{
			school: "チェンライ県行政学校",
			period: "2019年 – 2025年",
			detail: "ソフトウェア工学プログラム",
			gpa: "3.97",
			image: img("/crapao-school.png"),
		},
	],
	zh: [
		{
			school: "清迈大学",
			period: "2025年 – 至今",
			detail: "艺术、媒体与技术学院 数字产业整合 理学学士",
			gpa: "3.40",
			image: img("/cmu-education.png"),
		},
		{
			school: "清莱府行政学校",
			period: "2019年 – 2025年",
			detail: "软件工程课程",
			gpa: "3.97",
			image: img("/crapao-school.png"),
		},
	],
} satisfies EducationMap;

/** `description` says what the project is, `work` what was done and achieved. */
export const professionalExperience = {
	en: {
		production: [
			{
				name: "Muanjai (ม่วนใจ๋)",
				role: "Co-Founder & CTO",
				description:
					"An AI assistant that helps hotels, homestays and individuals keep track of licenses and document expiry dates, on LINE and the web.",
				work: "Designed document Q&A in Thai (RAG) on Pathumma LLM and ThaiSC, built expiry reminders and PromptPay verification, and set up CI with 240+ automated tests.",
				url: LINE_OA,
			},
			{
				name: "Phlu Ta Luang Smart City Map",
				role: "Back-end Developer",
				description:
					"A web map for Phlu Ta Luang municipality that tracks public equipment and takes repair requests from residents.",
				work: "Built back-end features as part of a team working with municipal staff, and fixed bugs in the shared code.",
				url: PRUTA_REPO,
			},
		],
		openSource: [
			{
				name: "AutoOS",
				role: "Contributor",
				description:
					"A Windows app that moves you to a clean Windows installation on a separate partition, automatically.",
				work: "Worked with WinUI 3, Native AOT publishing and partition management in the upstream project.",
				url: "https://github.com/tinodin/AutoOS",
				image: img("/autoos-hero.png"),
			},
			{
				name: "SynToolkit",
				role: "Contributor",
				description:
					"The control panel for SynergyOS: apply tweaks, save profiles and run maintenance from one app.",
				work: "Worked with C#, WinUI 3 and WinGet integration in the upstream project.",
				url: "https://github.com/Synergy-Tweaks/SynToolkit",
				image: img("/syntoolkit-hero.png"),
			},
			{
				name: "SynergyOS",
				role: "Contributor",
				description:
					"A playbook that tunes Windows for gaming and heavy use while keeping it stable for everyday work.",
				work: "Worked on Windows internals, performance benchmarks and AME Wizard playbooks in the upstream project.",
				url: "https://github.com/Synergy-Tweaks/SynergyOS",
				image: img("/synergyos-hero.jpg"),
			},
		],
		personal: [
			{
				name: "ClassMate-AI",
				role: "Creator",
				description:
					"An AI study assistant that answers questions in Thai from your own course material.",
				work: "Built retrieval with Gemini embeddings on Supabase, kept API keys on the server, and deployed it on Vercel.",
				url: "https://github.com/WinTuner/ClassMate-AI",
				image: "/projects/classmate-ai.webp",
			},
			{
				name: "group-deploy-project",
				role: "Back-end & DevOps, team of 5",
				description:
					"An online shop split into five microservices behind one nginx gateway, with a Next.js front end.",
				work: "Defined service boundaries, set up gateway routing, and built the CI/CD pipeline that publishes images to Docker Hub.",
				url: "https://github.com/WinTuner/group-deploy-project",
				image: "/projects/group-deploy-project.webp",
			},
			{
				name: "aim4-mod",
				role: "Creator",
				description:
					"A modified version of AIM4, a simulator for managing self-driving cars at intersections.",
				work: "Adapted the original Java simulator to study and test intersection control.",
				url: "https://github.com/WinTuner/aim4-mod",
			},
		],
		competition: [
			{
				name: "HYLIFE Hackathon 2025",
				role: "Developer & Presenter",
				description:
					"A smart agriculture concept for tracking produce quality across the food supply chain.",
				work: "Built the prototype and presented the pitch. Placed 3rd.",
			},
		],
		academic: [
			{
				name: "OOP Lab Project 2026",
				role: "Lead Developer",
				description: "A Java application built around object-oriented principles.",
				work: "Led development and applied design patterns and clean code practices.",
			},
			{
				name: "DII Design, CAMT Open House 2025",
				role: "Presentation & UX Designer",
				description:
					"An interactive presentation that introduces software careers to prospective students.",
				work: "Designed the content and flow for people new to the field.",
			},
		],
	},
	th: {
		production: [
			{
				name: "Muanjai (ม่วนใจ๋)",
				role: "ผู้ร่วมก่อตั้งและ CTO",
				description:
					"ผู้ช่วย AI ที่ช่วยโรงแรม โฮมสเตย์ และบุคคลทั่วไปติดตามใบอนุญาตและวันหมดอายุเอกสาร ใช้งานผ่าน LINE และเว็บ",
				work: "ออกแบบระบบถาม-ตอบเอกสารภาษาไทย (RAG) ด้วย Pathumma LLM บน ThaiSC พัฒนาระบบแจ้งเตือนวันหมดอายุและตรวจสอบการชำระเงิน PromptPay พร้อมวาง CI ที่มีเทสต์อัตโนมัติกว่า 240 รายการ",
				url: LINE_OA,
			},
			{
				name: "แผนที่เมืองอัจฉริยะ เทศบาลตำบลพลูตาหลวง",
				role: "นักพัฒนา Backend",
				description:
					"เว็บแผนที่สำหรับติดตามอุปกรณ์สาธารณะของเทศบาล และรับแจ้งซ่อมจากประชาชน",
				work: "พัฒนาระบบหลังบ้านร่วมกับทีมและเจ้าหน้าที่เทศบาล และแก้บั๊กในโค้ดส่วนกลาง",
				url: PRUTA_REPO,
			},
		],
		openSource: [
			{
				name: "AutoOS",
				role: "ผู้ร่วมพัฒนา",
				description:
					"แอปสำหรับย้ายไปใช้ Windows ที่ติดตั้งใหม่บนพาร์ติชันแยกโดยอัตโนมัติ",
				work: "ร่วมพัฒนากับโปรเจกต์ต้นทางในส่วน WinUI 3, Native AOT และการจัดการพาร์ติชัน",
				url: "https://github.com/tinodin/AutoOS",
				image: img("/autoos-hero.png"),
			},
			{
				name: "SynToolkit",
				role: "ผู้ร่วมพัฒนา",
				description:
					"แผงควบคุมของ SynergyOS สำหรับปรับแต่งระบบ บันทึกโปรไฟล์ และดูแลเครื่องในแอปเดียว",
				work: "ร่วมพัฒนากับโปรเจกต์ต้นทางด้วย C#, WinUI 3 และการเชื่อมต่อ WinGet",
				url: "https://github.com/Synergy-Tweaks/SynToolkit",
				image: img("/syntoolkit-hero.png"),
			},
			{
				name: "SynergyOS",
				role: "ผู้ร่วมพัฒนา",
				description:
					"ชุดปรับแต่ง Windows สำหรับเล่นเกมและงานหนัก โดยยังเสถียรพอสำหรับใช้งานทุกวัน",
				work: "ร่วมพัฒนากับโปรเจกต์ต้นทางในส่วนการทำงานภายในของ Windows การวัดประสิทธิภาพ และเพลย์บุ๊กของ AME Wizard",
				url: "https://github.com/Synergy-Tweaks/SynergyOS",
				image: img("/synergyos-hero.jpg"),
			},
		],
		personal: [
			{
				name: "ClassMate-AI",
				role: "ผู้พัฒนา",
				description: "ผู้ช่วยเรียน AI ที่ตอบคำถามเป็นภาษาไทยจากเอกสารเรียนของผู้ใช้เอง",
				work: "พัฒนาระบบค้นเนื้อหาด้วย Gemini embeddings บน Supabase เก็บ API key ไว้ฝั่งเซิร์ฟเวอร์ และเผยแพร่บน Vercel",
				url: "https://github.com/WinTuner/ClassMate-AI",
				image: "/projects/classmate-ai.webp",
			},
			{
				name: "group-deploy-project",
				role: "Backend และ DevOps (ทีม 5 คน)",
				description:
					"ร้านค้าออนไลน์ที่แยกเป็น 5 ไมโครเซอร์วิสหลัง nginx gateway และมีหน้าเว็บ Next.js",
				work: "แบ่งขอบเขตของแต่ละเซอร์วิส ตั้งค่าการส่งต่อคำขอผ่าน gateway และวาง CI/CD ที่ส่งอิมเมจขึ้น Docker Hub",
				url: "https://github.com/WinTuner/group-deploy-project",
				image: "/projects/group-deploy-project.webp",
			},
			{
				name: "aim4-mod",
				role: "ผู้พัฒนา",
				description:
					"AIM4 ฉบับปรับปรุง ซึ่งเป็นโปรแกรมจำลองการจัดการรถยนต์ไร้คนขับบริเวณสี่แยก",
				work: "ปรับโปรแกรมต้นฉบับที่เขียนด้วย Java เพื่อศึกษาและทดสอบการควบคุมสี่แยก",
				url: "https://github.com/WinTuner/aim4-mod",
			},
		],
		competition: [
			{
				name: "HYLIFE Hackathon 2025",
				role: "นักพัฒนาและผู้นำเสนอ",
				description:
					"แนวคิดเกษตรอัจฉริยะสำหรับติดตามคุณภาพผลผลิตตลอดห่วงโซ่อุปทานอาหาร",
				work: "พัฒนาต้นแบบและนำเสนอผลงาน ได้รับรางวัลอันดับ 3",
			},
		],
		academic: [
			{
				name: "OOP Lab Project 2026",
				role: "หัวหน้าทีมพัฒนา",
				description: "แอปพลิเคชัน Java ที่พัฒนาตามหลักการเขียนโปรแกรมเชิงวัตถุ",
				work: "นำการพัฒนา และใช้ design pattern กับแนวทาง clean code ในงานจริง",
			},
			{
				name: "DII Design งาน CAMT Open House 2025",
				role: "ผู้ออกแบบการนำเสนอและ UX",
				description: "สื่อแบบโต้ตอบที่แนะนำสายงานซอฟต์แวร์ให้นักเรียนที่สนใจเข้าศึกษา",
				work: "ออกแบบเนื้อหาและลำดับการนำเสนอให้ผู้ที่ไม่มีพื้นฐานเข้าใจได้",
			},
		],
	},
	ja: {
		production: [
			{
				name: "Muanjai (ม่วนใจ๋)",
				role: "共同創業者 / CTO",
				description:
					"ホテル、民泊、個人が許認可や書類の有効期限を管理するための AI アシスタント。LINE と Web で利用できます。",
				work: "Pathumma LLM と ThaiSC を用いたタイ語の文書 Q&A（RAG）を設計し、期限通知と PromptPay の支払い確認を開発。240 件以上の自動テストを含む CI を整備しました。",
				url: LINE_OA,
			},
			{
				name: "プルータールアン スマートシティマップ",
				role: "バックエンド開発者",
				description:
					"自治体の公共設備を管理し、住民からの修理依頼を受け付ける Web マップ。",
				work: "自治体職員と協力するチームの一員としてバックエンドを開発し、共有コードの不具合を修正しました。",
				url: PRUTA_REPO,
			},
		],
		openSource: [
			{
				name: "AutoOS",
				role: "コントリビューター",
				description:
					"別パーティションに新しい Windows 環境を用意し、自動で移行するアプリ。",
				work: "WinUI 3、Native AOT、パーティション管理の分野で本家プロジェクトの開発に参加しました。",
				url: "https://github.com/tinodin/AutoOS",
				image: img("/autoos-hero.png"),
			},
			{
				name: "SynToolkit",
				role: "コントリビューター",
				description:
					"SynergyOS のコントロールパネル。設定の調整、プロファイルの保存、メンテナンスを一つのアプリで行えます。",
				work: "C#、WinUI 3、WinGet 連携の分野で本家プロジェクトの開発に参加しました。",
				url: "https://github.com/Synergy-Tweaks/SynToolkit",
				image: img("/syntoolkit-hero.png"),
			},
			{
				name: "SynergyOS",
				role: "コントリビューター",
				description:
					"日常利用の安定性を保ちながら、ゲームや高負荷の作業向けに Windows を調整するプレイブック。",
				work: "Windows の内部構造、性能測定、AME Wizard のプレイブックの分野で本家プロジェクトの開発に参加しました。",
				url: "https://github.com/Synergy-Tweaks/SynergyOS",
				image: img("/synergyos-hero.jpg"),
			},
		],
		personal: [
			{
				name: "ClassMate-AI",
				role: "開発者",
				description:
					"自分の講義資料をもとに、質問にタイ語で答える AI 学習アシスタント。",
				work: "Gemini embeddings と Supabase による検索を開発し、API キーをサーバー側で管理。Vercel で公開しました。",
				url: "https://github.com/WinTuner/ClassMate-AI",
				image: "/projects/classmate-ai.webp",
			},
			{
				name: "group-deploy-project",
				role: "バックエンド / DevOps（5 人チーム）",
				description:
					"nginx ゲートウェイの背後に 5 つのマイクロサービスを置き、Next.js のフロントエンドを備えたオンラインショップ。",
				work: "サービスの分割とゲートウェイのルーティングを担当し、Docker Hub にイメージを公開する CI/CD を構築しました。",
				url: "https://github.com/WinTuner/group-deploy-project",
				image: "/projects/group-deploy-project.webp",
			},
			{
				name: "aim4-mod",
				role: "開発者",
				description:
					"交差点での自動運転車の制御を再現するシミュレーター AIM4 の改良版。",
				work: "交差点制御の研究と検証のために、Java 製の元のシミュレーターを改修しました。",
				url: "https://github.com/WinTuner/aim4-mod",
			},
		],
		competition: [
			{
				name: "HYLIFE Hackathon 2025",
				role: "開発者 / 発表者",
				description:
					"食品サプライチェーン全体で農産物の品質を追跡するスマート農業の提案。",
				work: "試作品を開発し、発表を担当。第 3 位に入賞しました。",
			},
		],
		academic: [
			{
				name: "OOP Lab Project 2026",
				role: "リード開発者",
				description: "オブジェクト指向の原則に基づいて作成した Java アプリケーション。",
				work: "開発を主導し、デザインパターンとクリーンコードの手法を取り入れました。",
			},
			{
				name: "DII Design（CAMT オープンハウス 2025）",
				role: "プレゼンテーション / UX デザイナー",
				description:
					"入学希望者にソフトウェア分野の職種を紹介するインタラクティブな展示。",
				work: "予備知識がない人にも伝わるように、内容と流れを設計しました。",
			},
		],
	},
	zh: {
		production: [
			{
				name: "Muanjai (ม่วนใจ๋)",
				role: "联合创始人兼 CTO",
				description:
					"帮助酒店、民宿和个人管理许可证及文件到期日的 AI 助手，可通过 LINE 和网页使用。",
				work: "基于 Pathumma LLM 和 ThaiSC 设计泰语文档问答（RAG），开发到期提醒与 PromptPay 付款核验，并搭建包含 240 多项自动化测试的 CI。",
				url: LINE_OA,
			},
			{
				name: "普鲁塔銮智慧城市地图",
				role: "后端开发者",
				description: "用于管理市政公共设施并接收居民报修的网页地图。",
				work: "在与市政人员合作的团队中开发后端功能，并修复共享代码中的缺陷。",
				url: PRUTA_REPO,
			},
		],
		openSource: [
			{
				name: "AutoOS",
				role: "贡献者",
				description: "在独立分区上自动完成全新 Windows 安装与迁移的应用。",
				work: "参与上游项目开发，涉及 WinUI 3、Native AOT 与分区管理。",
				url: "https://github.com/tinodin/AutoOS",
				image: img("/autoos-hero.png"),
			},
			{
				name: "SynToolkit",
				role: "贡献者",
				description: "SynergyOS 的控制面板，在一个应用中完成系统调整、配置保存和维护。",
				work: "参与上游项目开发，涉及 C#、WinUI 3 与 WinGet 集成。",
				url: "https://github.com/Synergy-Tweaks/SynToolkit",
				image: img("/syntoolkit-hero.png"),
			},
			{
				name: "SynergyOS",
				role: "贡献者",
				description: "面向游戏和高负载使用的 Windows 调优方案，同时保持日常使用的稳定性。",
				work: "参与上游项目开发，涉及 Windows 内部机制、性能测试与 AME Wizard playbook。",
				url: "https://github.com/Synergy-Tweaks/SynergyOS",
				image: img("/synergyos-hero.jpg"),
			},
		],
		personal: [
			{
				name: "ClassMate-AI",
				role: "开发者",
				description: "根据用户自己的课程资料，用泰语回答问题的 AI 学习助手。",
				work: "使用 Gemini embeddings 和 Supabase 开发检索功能，在服务端保管 API 密钥，并部署到 Vercel。",
				url: "https://github.com/WinTuner/ClassMate-AI",
				image: "/projects/classmate-ai.webp",
			},
			{
				name: "group-deploy-project",
				role: "后端与 DevOps（5 人团队）",
				description: "由 nginx 网关后的 5 个微服务组成的在线商店，前端使用 Next.js。",
				work: "负责服务拆分和网关路由，并搭建将镜像发布到 Docker Hub 的 CI/CD。",
				url: "https://github.com/WinTuner/group-deploy-project",
				image: "/projects/group-deploy-project.webp",
			},
			{
				name: "aim4-mod",
				role: "开发者",
				description: "AIM4 的改进版，用于模拟自动驾驶车辆通过路口时的调度。",
				work: "改造原有的 Java 模拟器，用于研究和测试路口控制。",
				url: "https://github.com/WinTuner/aim4-mod",
			},
		],
		competition: [
			{
				name: "HYLIFE Hackathon 2025",
				role: "开发者与演示者",
				description: "在食品供应链中追踪农产品质量的智慧农业方案。",
				work: "开发原型并负责路演，获得第三名。",
			},
		],
		academic: [
			{
				name: "OOP Lab Project 2026",
				role: "主要开发者",
				description: "按照面向对象原则开发的 Java 应用。",
				work: "主导开发，并应用设计模式与整洁代码实践。",
			},
			{
				name: "DII Design（CAMT 开放日 2025）",
				role: "演示与 UX 设计师",
				description: "向有意报考的学生介绍软件行业岗位的互动展示。",
				work: "为没有相关基础的观众设计内容与讲解顺序。",
			},
		],
	},
} satisfies ProfessionalExperienceMap;

export const selfDevelopment = {
	en: {
		certifications: [
			{
				name: "UX/UI Foundation Program 2025",
				institution: "T.C.C. Technology Co., Ltd.",
				image: img("/tcc-uxui.png"),
			},
		],
		workshops: [
			{
				name: "Modern Web Infrastructure Workshop",
				institution: "Tech Community",
			},
			{ name: "Agile Development Seminar", institution: "CAMT" },
		],
	},
	th: {
		certifications: [
			{
				name: "UX/UI Foundation Program 2025",
				institution: "บริษัท ที.ซี.ซี. เทคโนโลยี จำกัด",
				image: img("/tcc-uxui.png"),
			},
		],
		workshops: [
			{ name: "เวิร์กช็อปโครงสร้างพื้นฐานเว็บสมัยใหม่", institution: "Tech Community" },
			{
				name: "สัมมนาการพัฒนาแบบ Agile",
				institution: "วิทยาลัยศิลปะ สื่อ และเทคโนโลยี",
			},
		],
	},
	ja: {
		certifications: [
			{
				name: "UX/UI 基礎プログラム 2025",
				institution: "T.C.C. Technology Co., Ltd.",
				image: img("/tcc-uxui.png"),
			},
		],
		workshops: [
			{
				name: "モダンWebインフラワークショップ",
				institution: "Tech Community",
			},
			{ name: "アジャイル開発セミナー", institution: "CAMT" },
		],
	},
	zh: {
		certifications: [
			{
				name: "UX/UI 基础项目 2025",
				institution: "T.C.C. Technology Co., Ltd.",
				image: img("/tcc-uxui.png"),
			},
		],
		workshops: [
			{
				name: "现代 Web 基础设施研讨会",
				institution: "Tech Community",
			},
			{ name: "敏捷开发研讨会", institution: "CAMT" },
		],
	},
} satisfies SelfDevelopmentMap;

export const awards = {
	en: {
		competitions: [
			{
				name: "HYLIFE Hackathon 2025",
				rank: "3rd Place",
				theme: "Smart Agriculture",
				image: img("/hylife-hackathon.png"),
			},
		],
		honors: [
			{
				name: "Academic Excellence Award",
				institution: "Grade 12",
				detail: "Highest GPA in the Software Engineering Program",
			},
		],
	},
	th: {
		competitions: [
			{
				name: "HYLIFE Hackathon 2025",
				rank: "รางวัลอันดับ 3",
				theme: "เกษตรอัจฉริยะ",
				image: img("/hylife-hackathon.png"),
			},
		],
		honors: [
			{
				name: "รางวัลผลการเรียนดีเด่น",
				institution: "มัธยมศึกษาปีที่ 6",
				detail: "เกรดเฉลี่ยสูงสุดในแผนการเรียนวิศวกรรมซอฟต์แวร์",
			},
		],
	},
	ja: {
		competitions: [
			{
				name: "HYLIFE Hackathon 2025",
				rank: "第3位入賞",
				theme: "スマート農業",
				image: img("/hylife-hackathon.png"),
			},
		],
		honors: [
			{
				name: "学業優秀賞",
				institution: "高校3年",
				detail: "ソフトウェア工学プログラムで最高 GPA",
			},
		],
	},
	zh: {
		competitions: [
			{
				name: "HYLIFE Hackathon 2025",
				rank: "季军",
				theme: "智慧农业",
				image: img("/hylife-hackathon.png"),
			},
		],
		honors: [
			{
				name: "学业优秀奖",
				institution: "高三",
				detail: "软件工程课程最高 GPA",
			},
		],
	},
} satisfies AwardMap;

export const leadership = {
	en: [
		{
			title: "Japan Language & Cultural Exchange",
			role: "Student Representative",
			description:
				"Selected to represent the school in a language and cultural exchange program at Shizuoka Seiko Academy in Shizuoka, Japan.",
			softSkills: [
				"Cross-Cultural Communication",
				"Adaptability",
				"Interpersonal Skills",
			],
			period: "Apr 12 – 26, 2023",
			image: img("/IMG_0809.jpg"),
		},
	],
	th: [
		{
			title: "โครงการแลกเปลี่ยนภาษาและวัฒนธรรม ประเทศญี่ปุ่น",
			role: "ตัวแทนนักเรียน",
			description:
				"ได้รับคัดเลือกเป็นตัวแทนโรงเรียนเข้าร่วมโครงการแลกเปลี่ยนภาษาและวัฒนธรรมที่ Shizuoka Seiko Academy จังหวัดชิซึโอกะ ประเทศญี่ปุ่น",
			softSkills: ["การสื่อสารต่างวัฒนธรรม", "การปรับตัว", "มนุษยสัมพันธ์"],
			period: "12 – 26 เม.ย. 2023",
			image: img("/IMG_0809.jpg"),
		},
	],
	ja: [
		{
			title: "日本語・文化交流プログラム",
			role: "生徒代表",
			description:
				"静岡県の静岡聖光学院における言語・文化交流プログラムの学校代表に選出。",
			softSkills: [
				"異文化コミュニケーション",
				"適応力",
				"対人スキル",
			],
			period: "2023年4月12日 – 26日",
			image: img("/IMG_0809.jpg"),
		},
	],
	zh: [
		{
			title: "日本语言与文化交流项目",
			role: "学生代表",
			description:
				"被选为学校代表参加在日本静冈县静冈圣光学院举行的语言与文化交流项目。",
			softSkills: ["跨文化沟通", "适应能力", "人际交往"],
			period: "2023年4月12日 – 26日",
			image: img("/IMG_0809.jpg"),
		},
	],
} satisfies LeadershipMap;


export const experiences = {
	en: [
		{
			role: "Programmer Intern",
			company: "American Motors, Chiang Mai",
			period: "Dec 2026 – Mar 2028",
			points: [
				"16-month internship at a car dealership group based in Chiang Mai.",
				"Building a service booking system: customers reserve a slot in LINE (LIFF), and staff manage bookings in a web admin.",
				"The API uses Fastify, Prisma and PostgreSQL. Slot availability and double-booking protection are tested against a real database.",
			],
		},
		{
			role: "Co-Founder & CTO",
			company: "Muanjai (ม่วนใจ๋)",
			period: "Jun 2025 – Present",
			points: [
				`Co-founded an AI assistant that helps hotels, homestays and individuals keep track of licenses and document expiry dates, on [LINE](${LINE_OA}) and the web.`,
				"Designed the AI architecture: document Q&A in Thai (RAG) on NECTEC's Pathumma LLM and ThaiSC supercomputers.",
				"Built expiry reminders, document upload with status summaries, and real-time PromptPay payment verification.",
				"Made the LINE webhook dependable: repeated deliveries are ignored, replies stay within LINE's 30-second limit, and serious errors alert the admin.",
				"Set up cloud deployment and a CI pipeline with linting, type checks and 240+ automated tests.",
			],
		},
		{
			role: "Administrative Assistant (part-time)",
			company: "P'CAT HOUSE",
			period: "Mar 2022 – Present",
			points: [
				"Keep tenant, utility and payment records in Excel and Google Sheets.",
				"Organize documents and design notices in Canva.",
			],
		},
	],
	th: [
		{
			role: "โปรแกรมเมอร์ฝึกงาน",
			company: "American Motors เชียงใหม่",
			period: "ธ.ค. 2026 – มี.ค. 2028",
			points: [
				"ฝึกงาน 16 เดือนกับกลุ่มตัวแทนจำหน่ายรถยนต์ในเชียงใหม่",
				"พัฒนาระบบจองคิวศูนย์บริการ ลูกค้าจองผ่าน LINE (LIFF) และพนักงานจัดการคิวผ่านเว็บแอดมิน",
				"พัฒนา API ด้วย Fastify, Prisma และ PostgreSQL พร้อมทดสอบการเช็กคิวว่างและการป้องกันการจองซ้อนกับฐานข้อมูลจริง",
			],
		},
		{
			role: "ผู้ร่วมก่อตั้งและ CTO",
			company: "Muanjai (ม่วนใจ๋)",
			period: "มิ.ย. 2025 – ปัจจุบัน",
			points: [
				`ร่วมก่อตั้งและพัฒนาผู้ช่วย AI ที่ช่วยโรงแรม โฮมสเตย์ และบุคคลทั่วไปติดตามใบอนุญาตและวันหมดอายุเอกสาร ผ่าน [LINE](${LINE_OA}) และเว็บ`,
				"ออกแบบสถาปัตยกรรม AI สำหรับถาม-ตอบเอกสารภาษาไทย (RAG) ด้วย Pathumma LLM ของ NECTEC บนซูเปอร์คอมพิวเตอร์ ThaiSC",
				"พัฒนาระบบแจ้งเตือนวันหมดอายุ อัปโหลดเอกสารพร้อมสรุปสถานะ และตรวจสอบการชำระเงิน PromptPay แบบเรียลไทม์",
				"ทำให้ LINE webhook ทำงานได้น่าเชื่อถือ ไม่ประมวลผลข้อความซ้ำ ตอบภายใน 30 วินาทีตามที่ LINE กำหนด และแจ้งผู้ดูแลเมื่อเกิดข้อผิดพลาดร้ายแรง",
				"วางระบบคลาวด์และ CI ที่ตรวจ lint, type และเทสต์อัตโนมัติกว่า 240 รายการ",
			],
		},
		{
			role: "ผู้ช่วยงานธุรการ (พาร์ตไทม์)",
			company: "P'CAT HOUSE",
			period: "มี.ค. 2022 – ปัจจุบัน",
			points: [
				"ดูแลข้อมูลผู้เช่า ค่าสาธารณูปโภค และการชำระเงินด้วย Excel และ Google Sheets",
				"จัดระเบียบเอกสารและออกแบบประกาศด้วย Canva",
			],
		},
	],
	ja: [
		{
			role: "プログラマー（インターン）",
			company: "American Motors（チェンマイ）",
			period: "2026年12月 – 2028年3月",
			points: [
				"チェンマイの自動車販売グループで 16 か月間のインターンシップ。",
				"整備予約システムを開発。顧客は LINE（LIFF）で予約し、スタッフは Web 管理画面で予約を管理します。",
				"API は Fastify、Prisma、PostgreSQL で構築。空き枠の判定と二重予約の防止を実際のデータベースでテストしています。",
			],
		},
		{
			role: "共同創業者 / CTO",
			company: "Muanjai (ม่วนใจ๋)",
			period: "2025年6月 – 現在",
			points: [
				`ホテル、民泊、個人が許認可や書類の有効期限を管理するための AI アシスタントを共同で創業・開発。[LINE](${LINE_OA}) と Web で提供しています。`,
				"NECTEC の Pathumma LLM と ThaiSC のスーパーコンピューターを用いた、タイ語の文書 Q&A（RAG）のアーキテクチャを設計。",
				"有効期限の通知、書類のアップロードと状況の要約、PromptPay のリアルタイム支払い確認を開発。",
				"LINE Webhook の信頼性を改善。重複した配信を無視し、LINE の 30 秒制限内に返信し、重大なエラーを管理者に通知します。",
				"クラウド環境と、lint、型チェック、240 件以上の自動テストを行う CI を整備。",
			],
		},
		{
			role: "事務アシスタント（パートタイム）",
			company: "P'CAT HOUSE",
			period: "2022年3月 – 現在",
			points: [
				"入居者、光熱費、支払いの記録を Excel と Google スプレッドシートで管理。",
				"書類の整理と、Canva を使ったお知らせの作成。",
			],
		},
	],
	zh: [
		{
			role: "程序员（实习）",
			company: "American Motors（清迈）",
			period: "2026年12月 – 2028年3月",
			points: [
				"在清迈的汽车经销商集团进行为期 16 个月的实习。",
				"开发维修保养预约系统：客户通过 LINE（LIFF）预约时段，员工在网页后台管理预约。",
				"API 使用 Fastify、Prisma 和 PostgreSQL，并在真实数据库上测试时段查询与防止重复预约。",
			],
		},
		{
			role: "联合创始人兼 CTO",
			company: "Muanjai (ม่วนใจ๋)",
			period: "2025年6月 – 至今",
			points: [
				`联合创办并开发 AI 助手，帮助酒店、民宿和个人管理许可证及文件到期日，可通过 [LINE](${LINE_OA}) 和网页使用。`,
				"设计 AI 架构：使用 NECTEC 的 Pathumma LLM 和 ThaiSC 超级计算机实现泰语文档问答（RAG）。",
				"开发到期提醒、文件上传与状态汇总，以及 PromptPay 实时付款核验。",
				"提升 LINE Webhook 的可靠性：忽略重复推送，在 LINE 规定的 30 秒内回复，并在发生严重错误时通知管理员。",
				"搭建云端部署和 CI，包含 lint、类型检查和 240 多项自动化测试。",
			],
		},
		{
			role: "行政助理（兼职）",
			company: "P'CAT HOUSE",
			period: "2022年3月 – 至今",
			points: [
				"使用 Excel 和 Google Sheets 管理租客、水电费和付款记录。",
				"整理文件，并使用 Canva 设计通知。",
			],
		},
	],
} satisfies ExperienceMap;

export const copy = {
	en: {
		pageLabel: "Resume",
		name: "Thanatphong Tarin",
		intro:
			"Co-Founder & CTO of Muanjai and second-year Digital Industry Integration student at Chiang Mai University. I build Thai-language AI systems, LINE services and full-stack web applications.",
		sectionWork: "Work Experience",
		sectionEd: "Education",
		sectionProjects: "Projects",
		sectionAwards: "Awards",
		sectionCerts: "Certifications & Workshops",
		sectionLead: "Leadership",
		gpaLabel: "GPA",
		printLabel: "Print / Save PDF",
		expandImage: "Expand image",
		closeImage: "Close image",
		categories: {
			production: "Client & production work",
			openSource: "Open source",
			personal: "Personal projects",
			competition: "Competition",
			academic: "University",
		},
	},
	th: {
		pageLabel: "เรซูเม่",
		name: "ธณัฐพงค์ ทะรินทร์",
		intro:
			"ผู้ร่วมก่อตั้งและ CTO ของ Muanjai และนักศึกษาชั้นปีที่ 2 สาขาการบูรณาการอุตสาหกรรมดิจิทัล มหาวิทยาลัยเชียงใหม่ พัฒนาระบบ AI ภาษาไทย บริการบน LINE และเว็บแอปพลิเคชันแบบครบวงจร",
		sectionWork: "ประสบการณ์ทำงาน",
		sectionEd: "การศึกษา",
		sectionProjects: "โปรเจกต์",
		sectionAwards: "รางวัล",
		sectionCerts: "ใบรับรองและการอบรม",
		sectionLead: "กิจกรรมและความเป็นผู้นำ",
		gpaLabel: "เกรดเฉลี่ย",
		printLabel: "พิมพ์ / บันทึก PDF",
		expandImage: "ขยายรูปภาพ",
		closeImage: "ปิดรูปภาพ",
		categories: {
			production: "งานที่ใช้จริงและงานลูกค้า",
			openSource: "โอเพนซอร์ส",
			personal: "โปรเจกต์ส่วนตัว",
			competition: "งานแข่งขัน",
			academic: "งานในมหาวิทยาลัย",
		},
	},
	ja: {
		pageLabel: "履歴書",
		name: "Thanatphong Tarin",
		intro:
			"Muanjai の共同創業者兼 CTO。チェンマイ大学デジタル産業統合専攻 2 年。タイ語の AI システム、LINE サービス、フルスタック Web アプリケーションを開発しています。",
		sectionWork: "職務経験",
		sectionEd: "学歴",
		sectionProjects: "プロジェクト",
		sectionAwards: "受賞歴",
		sectionCerts: "資格・研修",
		sectionLead: "課外活動",
		gpaLabel: "GPA",
		printLabel: "印刷 / PDF 保存",
		expandImage: "画像を拡大",
		closeImage: "画像を閉じる",
		categories: {
			production: "実運用・受託",
			openSource: "オープンソース",
			personal: "個人開発",
			competition: "コンテスト",
			academic: "大学",
		},
	},
	zh: {
		pageLabel: "简历",
		name: "Thanatphong Tarin",
		intro:
			"Muanjai 联合创始人兼 CTO，清迈大学数字产业整合专业二年级学生。开发泰语 AI 系统、LINE 服务和全栈 Web 应用。",
		sectionWork: "工作经历",
		sectionEd: "教育背景",
		sectionProjects: "项目",
		sectionAwards: "奖项",
		sectionCerts: "证书与培训",
		sectionLead: "领导与活动经历",
		gpaLabel: "GPA",
		printLabel: "打印 / 保存 PDF",
		expandImage: "放大图片",
		closeImage: "关闭图片",
		categories: {
			production: "实际应用与客户项目",
			openSource: "开源",
			personal: "个人项目",
			competition: "竞赛",
			academic: "大学",
		},
	},
} satisfies CVCopyMap;
