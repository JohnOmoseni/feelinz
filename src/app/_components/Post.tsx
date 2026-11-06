import images from "@/constants/images";
import {
	Star,
	StarFilled,
	BookmarkFill,
	BookmarkOutline,
	Dislike,
	DislikeFill,
	Heart,
	HeartFill,
	ShareIcon,
} from "@/constants/icons";
import { truncateText } from "@/lib";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { useSubscribeToChannel } from "@/server/actions/explore/useExplore";
import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import useBookmarkToggle from "@/hooks/useBookmarkToggle";
import useReactToggle from "@/hooks/useReactToggle";
import dayjs from "dayjs";
import useUser from "@/hooks/useUser";
import CustomShare from "@/components/reuseables/CustomShare";
import { cn } from "@/lib/utils";

function Post({ post }: { post: ArticleType }) {
	const { userInfo } = useUser();
	const [isBookmarked, setIsBookmarked] = useState<boolean | null>(null);
	const [isSubscribedToChannel, setIsSubscribedToChannel] = useState(false);
	const [reaction, setReaction] = useState<ArticleReactionType>(null);
	const { handleBookmarkToggle, element: bookmarkElement } = useBookmarkToggle({
		isBookmarked,
		setIsBookmarked,
		article: post,
	});
	const { handleReaction } = useReactToggle({
		reaction,
		setReaction,
		article: post,
	});

	const { mutateAsync: toggleChannelSubscription } = useSubscribeToChannel();

	useEffect(() => {
		setIsBookmarked(post.is_bookmarked ?? false);
		setIsSubscribedToChannel(post.channel?.is_favorited ?? false);

		if (post.reactions?.length) {
			const userReactionObject = post.reactions?.find(
				(r) => r.user_id === userInfo?.userId,
			);
			if (!userReactionObject) {
				setReaction(null);
				return;
			}
			const userReaction =
				userReactionObject?.type === "like"
					? "like"
					: userReactionObject?.type === "unlike"
						? "dislike"
						: null;
			setReaction(userReaction);
		}
	}, [post, userInfo?.userId]);

	const article = useMemo(() => {
		return {
			id: String(post.id),
			channel: {
				id: post.channel?.id,
				image: post.channel?.image || images.default_channel,
				name: post.channel?.name || "Feelinz Channel",
				handle: post.channel?.name
					? `@${post.channel.name.toLowerCase().replace(/[^a-z0-9]/g, "")}`
					: "@feelinz",
			},
			caption: post.caption,
			content: post.content,
			image: post.image || images.fallback_post_image,
			is_bookmarked: post?.is_bookmarked ?? false,
			title: post.title || "Untitled",
			created_at: post.created_at
				? dayjs(post.created_at).format("MMM D")
				: "",
			readingTime: Math.max(
				1,
				Math.ceil(
					((post.content || post.caption || "").split(/\s+/).length || 200) /
						180,
				),
			),
			reactions: post.reactions || [],
		};
	}, [post]);

	const baseLikes = useMemo(() => {
		return post.reactions?.filter((r) => r.type === "like").length ?? 0;
	}, [post.reactions]);

	const hasUserLikedInitially = useMemo(() => {
		return (
			post.reactions?.some(
				(r) => r.user_id === userInfo?.userId && r.type === "like",
			) ?? false
		);
	}, [post.reactions, userInfo?.userId]);

	const displayLikes = useMemo(() => {
		let count = baseLikes;
		if (reaction === "like" && !hasUserLikedInitially) count += 1;
		if (reaction !== "like" && hasUserLikedInitially)
			count = Math.max(0, count - 1);
		return count;
	}, [baseLikes, hasUserLikedInitially, reaction]);

	const handleSubscribeToggle = async (e: React.MouseEvent) => {
		e.stopPropagation();
		try {
			setIsSubscribedToChannel((prev) => !prev);
			await toggleChannelSubscription({
				channel_id: String(article.channel.id),
			});
		} catch {
			setIsSubscribedToChannel((prev) => !prev);
		}
	};

	return (
		<>
			<li className="flex gap-3 sm:gap-3.5 p-4 sm:p-5 border-b border-border/70 hover:bg-secondary/[0.04] transition-colors duration-150">
				<div className="flex-shrink-0 pt-0.5">
					<AvatarWrapper
						src={article.channel.image}
						containerClassName="size-10 sm:size-11 ring-1 ring-border/60 hover:opacity-90 transition"
					/>
				</div>

				<div className="flex-1 min-w-0">
					<div className="flex items-center justify-between gap-2">
						<div className="flex items-center gap-1.5 min-w-0 overflow-hidden text-sm">
							<span className="font-bold text-foreground truncate hover:underline cursor-pointer">
								{article.channel.name}
							</span>
							<span className="text-foreground-100 text-xs sm:text-sm font-normal truncate">
								{article.channel.handle}
							</span>
							<span className="text-foreground-100 text-xs select-none">·</span>
							<span className="text-foreground-100 text-xs sm:text-sm whitespace-nowrap">
								{article.created_at}
							</span>
						</div>

						<div className="flex items-center gap-1 flex-shrink-0">
							<button
								type="button"
								onClick={handleSubscribeToggle}
								aria-label={
									isSubscribedToChannel ? "Unstar channel" : "Star channel"
								}
								className={cn(
									"size-8 rounded-full flex items-center justify-center transition-colors",
									isSubscribedToChannel
										? "text-yellow-500 hover:bg-yellow-500/10"
										: "text-foreground-100 hover:text-yellow-500 hover:bg-secondary/30",
								)}
							>
								<CustomIcon
									icon={isSubscribedToChannel ? StarFilled : Star}
									className={cn(
										"size-4 sm:size-[18px]",
										isSubscribedToChannel && "fill-yellow-400 text-yellow-400",
									)}
								/>
							</button>

							<div className="size-8 rounded-full flex items-center justify-center text-foreground-100 hover:text-sky-500 hover:bg-sky-500/10 transition-colors">
								<CustomShare
									post={post}
									triggerClassName="size-4 sm:size-[18px]"
								/>
							</div>
						</div>
					</div>

					<Link to={`/explore/${article.id}`} className="block mt-1 group">
						<h3 className="text-base sm:text-[17px] font-bold text-foreground leading-snug group-hover:text-foreground/80 transition-colors">
							{article.title}
						</h3>
					</Link>

					<p className="mt-1.5 text-sm sm:text-[15px] text-foreground/80 leading-relaxed break-words">
						{article.caption
							? truncateText(article.caption, 180)
							: truncateText(article.content || "", 180)}
						<Link
							to={`/explore/${article.id}`}
							className="inline-flex items-center text-xs font-semibold text-accent hover:underline ml-1.5"
						>
							Read piece →
						</Link>
					</p>

					{article.image && (
						<Link
							to={`/explore/${article.id}`}
							className="mt-3 block overflow-hidden rounded-2xl border border-border/80 bg-background-100 group relative aspect-[16/9] sm:aspect-[2/1] w-full"
						>
							<img
								src={article.image}
								alt={article.title}
								className="w-full h-full object-cover group-hover:scale-[1.015] transition-transform duration-300"
								loading="lazy"
							/>
						</Link>
					)}

					<div className="flex items-center justify-between max-w-md pt-3 mt-1 text-foreground-100 text-xs sm:text-sm">
						<button
							type="button"
							onClick={() => handleReaction(reaction === "like" ? null : "like")}
							aria-label="Like post"
							className={cn(
								"group flex items-center gap-1.5 transition-colors",
								reaction === "like"
									? "text-rose-500 font-medium"
									: "hover:text-rose-500",
							)}
						>
							<span className="size-8 rounded-full flex items-center justify-center group-hover:bg-rose-500/10 transition-colors">
								<CustomIcon
									icon={reaction === "like" ? HeartFill : Heart}
									className={cn(
										"size-4 sm:size-[18px]",
										reaction === "like" && "fill-rose-500 text-rose-500",
									)}
								/>
							</span>
							<span>{displayLikes > 0 ? displayLikes : ""}</span>
						</button>

						<button
							type="button"
							onClick={() =>
								handleReaction(reaction === "dislike" ? null : "dislike")
							}
							aria-label="Dislike post"
							className={cn(
								"group flex items-center gap-1.5 transition-colors",
								reaction === "dislike"
									? "text-foreground font-medium"
									: "hover:text-foreground",
							)}
						>
							<span className="size-8 rounded-full flex items-center justify-center group-hover:bg-secondary/40 transition-colors">
								<CustomIcon
									icon={reaction === "dislike" ? DislikeFill : Dislike}
									className={cn(
										"size-4 sm:size-[18px]",
										reaction === "dislike" && "fill-foreground text-foreground",
									)}
								/>
							</span>
						</button>

						<button
							type="button"
							onClick={handleBookmarkToggle}
							aria-label="Bookmark post"
							className={cn(
								"group flex items-center gap-1.5 transition-colors",
								isBookmarked
									? "text-accent font-medium"
									: "hover:text-accent",
							)}
						>
							<span className="size-8 rounded-full flex items-center justify-center group-hover:bg-accent/10 transition-colors">
								<CustomIcon
									icon={isBookmarked ? BookmarkFill : BookmarkOutline}
									className={cn(
										"size-4 sm:size-[18px]",
										isBookmarked && "fill-accent text-accent",
									)}
								/>
							</span>
						</button>

						<div className="flex items-center text-foreground-100 hover:text-sky-500 transition-colors">
							<CustomShare
								post={post}
								trigger={
									<span className="size-8 rounded-full flex items-center justify-center hover:bg-sky-500/10 transition-colors">
										<CustomIcon
											icon={ShareIcon}
											className="size-4 sm:size-[18px]"
										/>
									</span>
								}
							/>
						</div>

						<span className="text-[11px] sm:text-xs text-foreground-100/70 font-medium whitespace-nowrap">
							{article.readingTime} min read
						</span>
					</div>
				</div>
			</li>

			{bookmarkElement}
		</>
	);
}

export default Post;
