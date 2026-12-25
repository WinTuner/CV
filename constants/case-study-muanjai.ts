import type { SupportedLanguageCode } from "./languages";

/** Muanjai case study, written in every site language. */
export interface CaseStudySection {
	id: string;
	title: string;
	body: string[];
}

export interface CaseStudyMetric {
	value: string;
	label: string;
}

export interface CaseStudyCopy {
	kicker: string;
	title: string;
	subtitle: string;
	role: string;
	period: string;
	stackLabel: string;
	metrics: CaseStudyMetric[];
	sections: CaseStudySection[];
	/** One question, from chat message to reply. */
	flow: string[];
	flowCaption: string;
	pictureAlt: string;
	learningsLabel: string;
	learnings: string[];
	ctaTitle: string;
	ctaLineOa: string;
	ctaProjects: string;
	backToProjects: string;
}

export const MUANJAI_STACK = [
	"TypeScript",
	"Next.js",
	"LINE Messaging API",
	"Python · FastAPI",
	"PostgreSQL · pgvector",
	"RAG",
	"Pathumma LLM",
	"ThaiSC",
	"PromptPay",
	"CI/CD",
];

export const muanjaiCaseStudy: Record<SupportedLanguageCode, CaseStudyCopy> = {
	en: {
		kicker: "Case study",
		title: "Muanjai (ม่วนใจ๋)",
		subtitle:
			"An AI assistant that helps hotels, homestays and individuals keep track of licenses, certificates and document expiry dates, on LINE and the web.",
		role: "Co-Founder & CTO",
		period: "June 2025 – Present",
		stackLabel: "Built with",
		metrics: [
			{ value: "240+", label: "automated tests run on every change" },
			{ value: "30 s", label: "LINE's limit for a reply, which every answer has to meet" },
			{ value: "2", label: "channels: LINE Official Account and web" },
		],
		sections: [
			{
				id: "problem",
				title: "The problem",
				body: [
					"Small hotels and homestays keep license and certificate dates in paper folders and scattered spreadsheets. Missing a renewal can mean a fine, or running without a valid license.",
					"Owners needed a tool inside an app they already use: a LINE chat, in Thai, that answers from their own documents.",
				],
			},
			{
				id: "architecture",
				title: "Answering from Thai documents",
				body: [
					"The core is question answering over Thai documents (RAG), using NECTEC's Pathumma LLM on ThaiSC supercomputers. Uploaded documents are split, indexed and looked up when a question arrives, so answers refer to the owner's own paperwork.",
					"Search and answer generation are separate. New license types and regulations can be added without retraining the model.",
				],
			},
			{
				id: "payments",
				title: "PromptPay verification",
				body: [
					"Subscriptions are paid through PromptPay, Thailand's national payment system. The system checks payment slips and QR payments automatically, with no admin in between.",
					"The result goes straight back to the chat, so a user can get an expiry warning, pay and receive confirmation without leaving LINE.",
				],
			},
			{
				id: "reliability",
				title: "A dependable LINE webhook",
				body: [
					"LINE allows about 30 seconds to reply to a message. The webhook limits how much work runs at once and tracks the time left, so replies go out within that window. It also records each delivery, so a repeated one does not cause a second charge, reminder or reply.",
					"Serious problems, such as a jump in webhook errors, send an alert to the admin's LINE account. Alerts are limited so they do not pile up.",
				],
			},
			{
				id: "devops",
				title: "Testing and deployment",
				body: [
					"Every change goes through CI with linting, type checks and 240+ tests before it reaches the cloud.",
					"The app refuses to start if a session secret is missing, and only accepts requests from approved origins.",
				],
			},
		],
		flow: [
			"Question arrives in LINE",
			"Webhook checks the time left and skips repeats",
			"Search the owner's documents",
			"Pathumma LLM writes the answer in Thai",
			"Reply within 30 seconds",
		],
		flowCaption: "The path of one question.",
		pictureAlt: "Pixel art of a guesthouse at night. A chat bubble shows its license with a check mark and a reminder bell.",
		learningsLabel: "What I learned",
		learnings: [
			"Good search matters more than model size. A modest Thai model with the right context answers better than a larger one that has to guess.",
			"Messaging platform limits, such as reply windows and retries, shaped the back end more than the choice of framework.",
			"Users notice when a repeated message is handled correctly: nobody is charged twice.",
			"Limiting alerts keeps the important ones visible during an outage.",
		],
		ctaTitle: "Try Muanjai",
		ctaLineOa: "Chat on LINE",
		ctaProjects: "View all projects",
		backToProjects: "Back to projects",
	},
	th: {
		kicker: "กรณีศึกษา",
		title: "Muanjai (ม่วนใจ๋)",
		subtitle:
			"ผู้ช่วย AI ที่ช่วยโรงแรม โฮมสเตย์ และบุคคลทั่วไปติดตามใบอนุญาต ใบรับรอง และวันหมดอายุเอกสาร ใช้งานผ่าน LINE และเว็บ",
		role: "ผู้ร่วมก่อตั้งและ CTO",
		period: "มิถุนายน 2025 – ปัจจุบัน",
		stackLabel: "เทคโนโลยีที่ใช้",
		metrics: [
			{ value: "240+", label: "เทสต์อัตโนมัติที่รันทุกครั้งที่แก้โค้ด" },
			{ value: "30 วินาที", label: "เวลาที่ LINE กำหนดให้ตอบกลับ ทุกคำตอบต้องทันเวลานี้" },
			{ value: "2", label: "ช่องทางใช้งาน: LINE Official Account และเว็บ" },
		],
		sections: [
			{
				id: "problem",
				title: "ปัญหา",
				body: [
					"โรงแรมขนาดเล็กและโฮมสเตย์มักเก็บวันหมดอายุของใบอนุญาตไว้ในแฟ้มกระดาษและสเปรดชีตหลายไฟล์ หากลืมต่ออายุอาจถูกปรับ หรือเปิดกิจการโดยไม่มีใบอนุญาตที่ถูกต้อง",
					"เจ้าของกิจการต้องการเครื่องมือในแอปที่ใช้อยู่แล้ว คือแชต LINE ภาษาไทยที่ตอบจากเอกสารของตัวเอง",
				],
			},
			{
				id: "architecture",
				title: "ระบบตอบคำถามจากเอกสารภาษาไทย",
				body: [
					"หัวใจของระบบคือการถาม-ตอบเอกสารภาษาไทย (RAG) ด้วย Pathumma LLM ของ NECTEC บนซูเปอร์คอมพิวเตอร์ ThaiSC เอกสารที่อัปโหลดจะถูกแบ่งเป็นส่วน ทำดัชนี และค้นมาใช้เมื่อมีคำถาม คำตอบจึงอ้างอิงจากเอกสารของเจ้าของกิจการเอง",
					"ส่วนค้นหากับส่วนสร้างคำตอบแยกออกจากกัน จึงเพิ่มประเภทใบอนุญาตหรือระเบียบใหม่ได้โดยไม่ต้องฝึกโมเดลใหม่",
				],
			},
			{
				id: "payments",
				title: "ตรวจสอบการชำระเงิน PromptPay",
				body: [
					"ผู้ใช้จ่ายค่าสมาชิกผ่าน PromptPay ระบบตรวจสอบสลิปและการสแกนจ่ายโดยอัตโนมัติ ไม่ต้องรอผู้ดูแลตรวจ",
					"ผลการตรวจสอบส่งกลับเข้าแชตทันที ผู้ใช้จึงรับคำเตือน ชำระเงิน และได้รับการยืนยันได้ครบใน LINE",
				],
			},
			{
				id: "reliability",
				title: "LINE webhook ที่เชื่อถือได้",
				body: [
					"LINE ให้เวลาตอบข้อความประมาณ 30 วินาที ระบบจึงจำกัดจำนวนงานที่ทำพร้อมกันและคอยดูเวลาที่เหลือ เพื่อให้ตอบทันเสมอ และบันทึกทุกข้อความที่ได้รับ เมื่อ LINE ส่งข้อความเดิมซ้ำ จึงไม่เกิดการเก็บเงิน แจ้งเตือน หรือตอบซ้ำ",
					"เมื่อเกิดปัญหาร้ายแรง เช่น webhook ผิดพลาดมากผิดปกติ ระบบจะแจ้งผู้ดูแลทาง LINE โดยจำกัดความถี่ไม่ให้แจ้งถี่เกินไป",
				],
			},
			{
				id: "devops",
				title: "การทดสอบและเผยแพร่",
				body: [
					"โค้ดทุกครั้งที่แก้ต้องผ่าน CI ที่ตรวจ lint, type และเทสต์กว่า 240 รายการก่อนขึ้นระบบจริง",
					"แอปจะไม่เริ่มทำงานหากไม่ได้ตั้งค่ารหัสลับของเซสชัน และรับคำขอจากต้นทางที่อนุญาตเท่านั้น",
				],
			},
		],
		flow: [
			"รับคำถามจาก LINE",
			"ตรวจเวลาที่เหลือและข้ามข้อความซ้ำ",
			"ค้นเอกสารของเจ้าของกิจการ",
			"Pathumma LLM เขียนคำตอบภาษาไทย",
			"ตอบกลับภายใน 30 วินาที",
		],
		flowCaption: "เส้นทางของหนึ่งคำถาม",
		pictureAlt: "ภาพพิกเซลโรงแรมยามค่ำคืน มีกรอบแชตแสดงใบอนุญาตพร้อมเครื่องหมายถูกและกระดิ่งแจ้งเตือน",
		learningsLabel: "สิ่งที่ได้เรียนรู้",
		learnings: [
			"การค้นข้อมูลที่ดีสำคัญกว่าขนาดของโมเดล โมเดลภาษาไทยขนาดพอเหมาะที่ได้บริบทถูกต้อง ตอบได้ดีกว่าโมเดลใหญ่ที่ต้องเดา",
			"ข้อจำกัดของแพลตฟอร์มแชต เช่น เวลาตอบกลับและการส่งซ้ำ มีผลต่อการออกแบบหลังบ้านมากกว่าการเลือก framework",
			"การจัดการข้อความซ้ำให้ถูกต้องเป็นเรื่องที่ผู้ใช้สัมผัสได้ เพราะไม่มีใครถูกเก็บเงินซ้ำ",
			"การจำกัดจำนวนการแจ้งเตือนช่วยให้เห็นเรื่องสำคัญได้ชัดในช่วงที่ระบบมีปัญหา",
		],
		ctaTitle: "ทดลองใช้ Muanjai",
		ctaLineOa: "แชตผ่าน LINE",
		ctaProjects: "ดูโปรเจกต์ทั้งหมด",
		backToProjects: "กลับไปหน้าโปรเจกต์",
	},
	ja: {
		kicker: "ケーススタディ",
		title: "Muanjai (ม่วนใจ๋)",
		subtitle:
			"ホテル、民泊、個人が許認可、証明書、書類の有効期限を管理するための AI アシスタント。LINE と Web で利用できます。",
		role: "共同創業者 / CTO",
		period: "2025年6月 – 現在",
		stackLabel: "使用技術",
		metrics: [
			{ value: "240+", label: "変更のたびに実行される自動テスト" },
			{ value: "30 秒", label: "LINE の返信制限時間。すべての回答がこの時間内に必要" },
			{ value: "2", label: "利用チャネル：LINE 公式アカウントと Web" },
		],
		sections: [
			{
				id: "problem",
				title: "課題",
				body: [
					"小規模なホテルや民泊では、許認可の期限を紙のファイルや複数の表計算ファイルで管理しています。更新を忘れると、罰金や無許可営業につながるおそれがあります。",
					"求められていたのは、普段使っているアプリの中で動く道具でした。つまり、自分の書類をもとにタイ語で答える LINE チャットです。",
				],
			},
			{
				id: "architecture",
				title: "タイ語の書類から回答する仕組み",
				body: [
					"中心となるのは、NECTEC の Pathumma LLM と ThaiSC のスーパーコンピューターを使った、タイ語文書への質問応答（RAG）です。アップロードされた書類を分割して索引を作り、質問が届いたときに検索するため、利用者自身の書類にもとづいて回答できます。",
					"検索と回答の生成は分離しています。モデルを再学習せずに、新しい許認可の種類や規則を追加できます。",
				],
			},
			{
				id: "payments",
				title: "PromptPay の支払い確認",
				body: [
					"利用料はタイの全国的な決済システム PromptPay で支払います。振込明細と QR 決済をシステムが自動で確認するため、管理者の作業は不要です。",
					"結果はすぐにチャットに届きます。期限の通知、支払い、確認までを LINE の中で完了できます。",
				],
			},
			{
				id: "reliability",
				title: "信頼できる LINE Webhook",
				body: [
					"LINE では約 30 秒以内に返信する必要があります。同時に実行する処理の数を制限し、残り時間を確認することで、時間内に返信します。配信はすべて記録しているため、同じ配信が再度届いても、請求、通知、返信が重複しません。",
					"Webhook のエラー急増などの重大な問題は、管理者の LINE に通知します。通知が多くなりすぎないように回数を制限しています。",
				],
			},
			{
				id: "devops",
				title: "テストとデプロイ",
				body: [
					"すべての変更は、クラウドに反映する前に lint、型チェック、240 件以上のテストを CI で通過します。",
					"セッションの秘密鍵が設定されていない場合は起動せず、許可したオリジンからのリクエストだけを受け付けます。",
				],
			},
		],
		flow: [
			"LINE で質問を受け取る",
			"残り時間を確認し、重複を除く",
			"利用者の書類を検索",
			"Pathumma LLM がタイ語で回答を作成",
			"30 秒以内に返信",
		],
		flowCaption: "一つの質問が処理される流れ",
		pictureAlt: "夜の宿泊施設のドット絵。吹き出しの中に、チェックマークと通知ベルの付いた許可証が表示されている。",
		learningsLabel: "学んだこと",
		learnings: [
			"モデルの大きさより検索の質が重要です。適切な文脈を与えた中規模のタイ語モデルは、推測に頼る大きなモデルより良い回答を返します。",
			"返信時間や再送といったメッセージング基盤の制約は、フレームワークの選択よりもバックエンドの設計に影響しました。",
			"重複したメッセージを正しく処理することは、二重請求が起きないという形で利用者に伝わります。",
			"通知の数を制限すると、障害時に重要な通知を見落としにくくなります。",
		],
		ctaTitle: "Muanjai を試す",
		ctaLineOa: "LINE で話す",
		ctaProjects: "すべてのプロジェクトを見る",
		backToProjects: "プロジェクト一覧に戻る",
	},
	zh: {
		kicker: "案例研究",
		title: "Muanjai (ม่วนใจ๋)",
		subtitle:
			"帮助酒店、民宿和个人管理许可证、证书及文件到期日的 AI 助手，可通过 LINE 和网页使用。",
		role: "联合创始人兼 CTO",
		period: "2025年6月 – 至今",
		stackLabel: "使用技术",
		metrics: [
			{ value: "240+", label: "每次修改都会运行的自动化测试" },
			{ value: "30 秒", label: "LINE 规定的回复时限，所有回答都必须满足" },
			{ value: "2", label: "使用渠道：LINE 官方账号和网页" },
		],
		sections: [
			{
				id: "problem",
				title: "问题",
				body: [
					"小型酒店和民宿通常把许可证日期记在纸质文件夹和零散的表格里。一旦忘记续期，可能被罚款，甚至在没有有效许可证的情况下营业。",
					"业主需要的是一个融入日常应用的工具：用泰语交流、根据自己的文件作答的 LINE 聊天。",
				],
			},
			{
				id: "architecture",
				title: "根据泰语文件回答问题",
				body: [
					"核心是基于 NECTEC 的 Pathumma LLM 和 ThaiSC 超级计算机的泰语文档问答（RAG）。上传的文件会被拆分并建立索引，收到提问时再进行检索，因此回答以业主自己的文件为依据。",
					"检索与生成相互独立，无需重新训练模型就能加入新的许可证类型和法规。",
				],
			},
			{
				id: "payments",
				title: "PromptPay 付款核验",
				body: [
					"订阅费用通过泰国国家支付系统 PromptPay 支付。系统会自动核验付款凭证和扫码支付，无需管理员处理。",
					"核验结果会立即返回聊天窗口，用户在 LINE 中就能完成到期提醒、付款和确认。",
				],
			},
			{
				id: "reliability",
				title: "可靠的 LINE Webhook",
				body: [
					"LINE 要求在约 30 秒内回复消息。系统限制同时处理的任务数量并跟踪剩余时间，确保按时回复。每次推送都有记录，因此重复推送不会造成重复扣款、提醒或回复。",
					"出现严重问题时，例如 Webhook 错误激增，系统会通知管理员的 LINE 账号，并限制通知频率。",
				],
			},
			{
				id: "devops",
				title: "测试与部署",
				body: [
					"每次修改都要先在 CI 中通过 lint、类型检查和 240 多项测试，然后才会部署到云端。",
					"如果缺少会话密钥，应用不会启动；系统只接受来自许可来源的请求。",
				],
			},
		],
		flow: [
			"收到 LINE 提问",
			"检查剩余时间并忽略重复消息",
			"检索业主的文件",
			"Pathumma LLM 用泰语撰写回答",
			"30 秒内回复",
		],
		flowCaption: "一个问题的处理过程",
		pictureAlt: "夜晚旅馆的像素画，聊天气泡中显示带有对勾和提醒铃铛的许可证。",
		learningsLabel: "收获",
		learnings: [
			"检索质量比模型大小更重要。获得正确上下文的中等规模泰语模型，比只能猜测的大模型回答得更好。",
			"消息平台的限制，例如回复时限和重复推送，对后端设计的影响大于框架的选择。",
			"正确处理重复消息是用户能感受到的：没有人会被重复扣款。",
			"限制告警数量，能让重要告警在故障期间保持醒目。",
		],
		ctaTitle: "试用 Muanjai",
		ctaLineOa: "在 LINE 上聊天",
		ctaProjects: "查看所有项目",
		backToProjects: "返回项目列表",
	},
};
