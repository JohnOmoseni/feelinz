import { useMemo, useRef } from "react";
import dayjs from "dayjs";
import { BeatLoader } from "react-spinners";
import { DocumentIcon, FileIcon } from "@/constants/icons";
import {
	Bubble,
	BubbleContent,
	BubbleFooter,
	BubbleReaction,
	BubbleReactions,
} from "@/components/ui/bubble";
import { cn } from "@/lib/utils";
import { getFileType } from "./previews";

function Chat({ chat }: { chat: MessageType }) {
	const you = chat?.outgoing;
	const variant = you ? "sent" : "received";
	const isLoading = false;
	const elemRef = useRef<HTMLDivElement>(null);

	const groupedReactions = useMemo(() => {
		if (!Array.isArray(chat?.reactions) || chat.reactions.length === 0) {
			return [];
		}

		const map = new Map<
			string,
			{ emoji: string; count: number; reacted: boolean }
		>();
		for (const r of chat.reactions) {
			if (!r?.emoji) continue;
			const existing = map.get(r.emoji);
			if (existing) {
				existing.count += r.count ?? 1;
				existing.reacted = existing.reacted || Boolean(r.reacted);
			} else {
				map.set(r.emoji, {
					emoji: r.emoji,
					count: r.count ?? 1,
					reacted: Boolean(r.reacted),
				});
			}
		}
		return Array.from(map.values());
	}, [chat?.reactions]);

	return (
		<Bubble ref={elemRef} variant={variant} className="mb-5">
			<BubbleContent variant={variant} className={cn(isLoading && "py-2")}>
				{isLoading ? (
					<BeatLoader size={7} color="var(--foreground-100)" />
				) : (
					<>
						<p
							className={cn("break-words text-sm sm:text-base leading-relaxed")}
						>
							{chat?.message}
						</p>

						{Array.isArray(chat?.attachments) &&
							chat.attachments.length > 0 &&
							chat.attachments.map((file: string | File, idx: number) => (
								<div
									key={idx}
									className="my-2 max-h-[180px] grid place-items-center overflow-hidden"
								>
									<AttachmentDisplay file={file} />
								</div>
							))}
					</>
				)}
			</BubbleContent>

			{groupedReactions.length > 0 && (
				<BubbleReactions variant={variant}>
					{groupedReactions.map((reaction) => (
						<BubbleReaction
							key={reaction.emoji}
							emoji={reaction.emoji}
							count={reaction.count}
							active={reaction.reacted}
						/>
					))}
				</BubbleReactions>
			)}

			<BubbleFooter variant={variant}>
				{you ? (
					<span>
						{chat?.timestamp
							? `${dayjs(chat.timestamp).format("h:mmA").toLowerCase()} · `
							: ""}
						Sent
					</span>
				) : (
					chat?.timestamp && dayjs(chat.timestamp).format("h:mmA").toLowerCase()
				)}
			</BubbleFooter>
		</Bubble>
	);
}
export default Chat;

const AttachmentDisplay = ({ file }: { file: File | string }) => {
	const fileType = getFileType(file);
	const fileUrl = typeof file === "string" ? file : URL.createObjectURL(file);

	return (
		<>
			{fileType === "image" && (
				<img
					src={fileUrl}
					alt="Chat attachment"
					className="object-cover object-center rounded-md max-w-full h-auto"
				/>
			)}

			{fileType === "video" && (
				<video controls className="rounded-md w-full h-auto">
					<source src={fileUrl} type="video/mp4" />
				</video>
			)}

			{fileType === "audio" && (
				<audio controls className="w-full">
					<source src={fileUrl} type="audio/mpeg" />
				</audio>
			)}

			{fileType === "pdf" && (
				<a
					href={fileUrl}
					target="_blank"
					rel="noopener noreferrer"
					className="flex items-center justify-start gap-2 text-sm text-primary bg-gray-100 px-3 py-2 rounded-md"
				>
					<DocumentIcon className="size-6 text-gray-700" />
					View PDF
				</a>
			)}

			{fileType === "document" && (
				<a
					href={fileUrl}
					target="_blank"
					rel="noopener noreferrer"
					className="flex items-center justify-start gap-2 text-sm text-primary bg-gray-100 px-3 py-2 rounded-md"
				>
					<FileIcon className="size-6 text-gray-700" />
					View Document
				</a>
			)}

			{fileType === "unknown" && (
				<p className="text-xs text-muted p-1">Unsupported format</p>
			)}
		</>
	);
};
