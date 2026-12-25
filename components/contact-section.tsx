"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "./language-provider";
import { cn } from "@/lib/utils";
import { Mail, CheckCircle2, ArrowRight, Gamepad2 } from "lucide-react";
import { CONTACT_EMAIL, CONTACT_MAILTO, GITHUB_USERNAME, SOCIAL_LINKS } from "@/lib/site";
import { GithubIcon, LinkedinIcon } from "./social-icons";
import { CopyEmailButton } from "./copy-email-button";

const COPY = {
	en: {
		title: "Contact",
		desc: "Open to new opportunities and collaborations. Send a message here, or email me directly.",
		name: "Name",
		email: "Email",
		message: "Message",
		send: "Send message",
		sending: "Sending…",
		sent: "Message sent",
		copyEmail: "Copy email",
		emailCopied: "Email copied",
		sendAnother: "Send another message",
		error: "The message was not sent. Please try again, or email me directly.",
		sentThanks: "Thank you for getting in touch. I will reply by email.",
	},
	th: {
		title: "ติดต่อ",
		desc: "ยินดีรับโอกาสใหม่และงานที่ทำร่วมกัน ส่งข้อความผ่านแบบฟอร์มนี้หรือทางอีเมลได้เลย",
		name: "ชื่อ",
		email: "อีเมล",
		message: "ข้อความ",
		send: "ส่งข้อความ",
		sending: "กำลังส่ง…",
		sent: "ส่งข้อความแล้ว",
		copyEmail: "คัดลอกอีเมล",
		emailCopied: "คัดลอกอีเมลแล้ว",
		sendAnother: "ส่งข้อความอีกครั้ง",
		error: "ส่งข้อความไม่สำเร็จ กรุณาลองใหม่ หรือติดต่อทางอีเมลโดยตรง",
		sentThanks: "ขอบคุณที่ติดต่อมา ผมจะตอบกลับทางอีเมล",
	},
	ja: {
		title: "お問い合わせ",
		desc: "新しい仕事や共同開発のご相談を受け付けています。フォームまたはメールでご連絡ください。",
		name: "お名前",
		email: "メールアドレス",
		message: "メッセージ",
		send: "送信する",
		sending: "送信中…",
		sent: "送信しました",
		copyEmail: "メールアドレスをコピー",
		emailCopied: "コピーしました",
		sendAnother: "別のメッセージを送る",
		error: "送信できませんでした。もう一度お試しいただくか、メールで直接ご連絡ください。",
		sentThanks: "ご連絡ありがとうございます。メールで返信いたします。",
	},
	zh: {
		title: "联系",
		desc: "欢迎新的工作机会与合作。可以在这里留言，也可以直接发送邮件。",
		name: "姓名",
		email: "邮箱",
		message: "留言",
		send: "发送",
		sending: "发送中…",
		sent: "已发送",
		copyEmail: "复制邮箱",
		emailCopied: "已复制邮箱",
		sendAnother: "再发一条",
		error: "发送失败，请重试，或直接发送邮件联系我。",
		sentThanks: "感谢你的来信，我会通过邮件回复。",
	},
} as const;

const PROFILES = [
	{ label: "GitHub", href: SOCIAL_LINKS.github, handle: `github.com/${GITHUB_USERNAME}`, icon: GithubIcon },
	{ label: "LinkedIn", href: SOCIAL_LINKS.linkedin, handle: "in/thanatphong-tarin", icon: LinkedinIcon },
	{ label: "Gearz", href: SOCIAL_LINKS.gearz, handle: "gearz.gg/Natto", icon: Gamepad2 },
];

const FIELD =
	"w-full border border-border bg-card px-3 py-2.5 text-base outline-none transition-colors hover:border-faint focus:border-primary";

export function ContactSection() {
	const sectionRef = useRef<HTMLElement>(null);

	// The home page streams in, so the browser's own jump to #contact can run
	// before this section exists, or stop short when content appears above it.
	useEffect(() => {
		if (window.location.hash === "#contact") {
			sectionRef.current?.scrollIntoView({ behavior: "instant" });
		}
	}, []);

	const { language } = useLanguage();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isSent, setIsSent] = useState(false);
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [message, setMessage] = useState("");
	const [error, setError] = useState("");

	const t = COPY[language];

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (isSubmitting) return;

		setIsSubmitting(true);
		setError("");
		try {
			const response = await fetch("/api/contact", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ name, email, message }),
			});
			if (!response.ok) throw new Error(`Contact failed: ${response.status}`);
			setName("");
			setEmail("");
			setMessage("");
			setIsSubmitting(false);
			setIsSent(true);
		} catch {
			setError(t.error);
			setIsSubmitting(false);
		}
	};

	return (
		<section
			ref={sectionRef}
			id="contact"
			className="px-4 sm:px-6 py-20 sm:py-24 border-t border-border content-visibility-auto"
		>
			<div className="mx-auto max-w-7xl">
				<div className="grid gap-14 lg:grid-cols-2 lg:gap-20 lg:items-start">
					<div className="space-y-8">
						<div className="space-y-3">
							<h2 className="font-serif text-3xl sm:text-4xl">{t.title}</h2>
							<p className="max-w-lg text-base sm:text-lg text-muted-foreground leading-relaxed">{t.desc}</p>
						</div>

						<div className="divide-y divide-border border-y border-border">
							<div className="flex items-center gap-3 py-3.5">
								<a
									href={CONTACT_MAILTO}
									className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground transition-colors hover:text-foreground"
								>
									<Mail className="h-4 w-4 shrink-0" />
									<span className="flex-1 text-sm">{t.email}</span>
									<span className="text-sm text-foreground">{CONTACT_EMAIL}</span>
								</a>
								<CopyEmailButton
									email={CONTACT_EMAIL}
									copyLabel={t.copyEmail}
									copiedLabel={t.emailCopied}
									className="h-8 w-8 shrink-0"
								/>
							</div>
							{PROFILES.map((profile) => (
								<a
									key={profile.label}
									href={profile.href}
									target="_blank"
									rel="noopener noreferrer"
									className="flex items-center gap-3 py-3.5 text-muted-foreground transition-colors hover:text-foreground"
								>
									<profile.icon className="h-4 w-4 shrink-0" />
									<span className="flex-1 text-sm">{profile.label}</span>
									<span className="text-sm text-foreground">{profile.handle}</span>
								</a>
							))}
						</div>
					</div>

					<div>
						{isSent ? (
							<div
								role="status"
								aria-live="polite"
								className="flex flex-col items-center justify-center py-14 text-center animate-fade-in"
							>
								<div className="mb-6 flex items-center justify-center gap-2 text-sm text-foreground">
									<CheckCircle2 className="h-4 w-4" />
									<span>{t.sent}</span>
								</div>
								<p className="max-w-sm text-sm text-muted-foreground">{t.sentThanks}</p>
								<button
									onClick={() => setIsSent(false)}
									className="mt-8 min-h-[44px] text-sm text-foreground underline underline-offset-4 decoration-line-strong hover:decoration-primary"
								>
									{t.sendAnother}
								</button>
							</div>
						) : (
							<form onSubmit={handleSubmit} className="space-y-5" aria-label={t.title}>
								<div className="grid gap-5 sm:grid-cols-2">
									<div className="space-y-2">
										<label
											htmlFor="contact-name"
											className="text-sm text-muted-foreground"
										>
											{t.name}
										</label>
										<input
											id="contact-name"
											required
											type="text"
											autoComplete="name"
											value={name}
											onChange={(e) => setName(e.target.value)}
											aria-invalid={error ? "true" : undefined}
											aria-describedby={error ? "contact-error" : undefined}
											className={FIELD}
										/>
									</div>
									<div className="space-y-2">
										<label
											htmlFor="contact-email"
											className="text-sm text-muted-foreground"
										>
											{t.email}
										</label>
										<input
											id="contact-email"
											required
											type="email"
											autoComplete="email"
											value={email}
											onChange={(e) => setEmail(e.target.value)}
											aria-invalid={error ? "true" : undefined}
											aria-describedby={error ? "contact-error" : undefined}
											className={FIELD}
										/>
									</div>
								</div>
								<div className="space-y-2">
									<label
										htmlFor="contact-message"
										className="text-sm text-muted-foreground"
									>
										{t.message}
									</label>
									<textarea
										id="contact-message"
										required
										rows={6}
										minLength={10}
										maxLength={5000}
										value={message}
										onChange={(e) => setMessage(e.target.value)}
										aria-invalid={error ? "true" : undefined}
										aria-describedby={error ? "contact-error" : undefined}
										className={cn(FIELD, "resize-y")}
									/>
								</div>

								{error && (
									<p
										id="contact-error"
										role="alert"
										aria-live="assertive"
										className="text-sm leading-snug text-foreground"
									>
										{error}
									</p>
								)}

								<button
									disabled={isSubmitting}
									type="submit"
									className="btn-hud group w-full sm:w-auto disabled:opacity-70"
								>
									{isSubmitting ? t.sending : t.send}
									{!isSubmitting && (
										<ArrowRight className="arrow-spring h-4 w-4" />
									)}
								</button>
							</form>
						)}
					</div>
				</div>
			</div>
		</section>
	);
}
