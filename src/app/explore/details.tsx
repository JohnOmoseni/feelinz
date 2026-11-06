import {
	ArrowBack,
	BookmarkFill,
	BookmarkOutline,
	Dislike,
	DislikeFill,
	Heart,
	HeartFill,
	ShareIcon,
	Star,
	StarFilled,
} from "@/constants/icons";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
	useGetArticleById,
	useSubscribeToChannel,
} from "@/server/actions/explore/useExplore";
import { useParams } from "react-router-dom";
import { PostDetailsSkeleton } from "@/components/fallback/SkeletonLoader";
import dayjs from "dayjs";
import BackArrow from "@/components/reuseables/BackArrow";
import CustomIcon from "@/components/reuseables/CustomIcon";
import AvatarWrapper from "@/components/ui/components/AvatarWrapper";
import images from "@/constants/images";
import useBookmarkToggle from "@/hooks/useBookmarkToggle";
import useReactToggle from "@/hooks/useReactToggle";
import useUser from "@/hooks/useUser";
import CustomShare from "@/components/reuseables/CustomShare";
import MDEditor from "@uiw/react-md-editor";
import { mockArticles } from "@/constants/data";

function PostDetails() {
	const { id: article_id } = useParams();
	const { userInfo } = useUser();

	const { data, isLoading, isError, error } = useGetArticleById(article_id!);

	const [isBookmarked, setIsBookmarked] = useState<boolean | null>(null);
	const [isSubscribedToChannel, setIsSubscribedToChannel] =
		useState<boolean>(false);
	const [reaction, setReaction] = useState<ArticleReactionType>(null);

	const { mutateAsync: toggleChannelSubscription } = useSubscribeToChannel();

	const rawArticle = useMemo(() => {
		const targetArticle =
			data ||
			mockArticles.find((art) => art.id === article_id) ||
			mockArticles[0];
		return targetArticle;
	}, [data, article_id]);

	const post = useMemo(() => {
		if (!rawArticle) return null;
		return {
			id: String(rawArticle.id),
			channel: {
				id: rawArticle.channel?.id,
				image: rawArticle.channel?.image || images.default_channel,
				is_favorited: rawArticle.channel?.is_favorited ?? false,
				name: rawArticle.channel?.name || "Feelinz Channel",
				handle: rawArticle.channel?.name
					? `@${rawArticle.channel.name.toLowerCase().replace(/[^a-z0-9]/g, "")}`
					: "@feelinz",
			},
			caption: rawArticle.caption,
			content: rawArticle.content,
			banner: rawArticle.image,
			is_bookmarked: rawArticle?.is_bookmarked ?? false,
			title: rawArticle.title,
			formattedTime: rawArticle.created_at
				? dayjs(rawArticle.created_at).format("h:mm A · MMM D, YYYY")
				: "",
			reactions: rawArticle.reactions || [],
			readingTime: Math.max(
				1,
				Math.ceil(
					((rawArticle.content || rawArticle.caption || "").split(/\s+/).length || 200) /
						180,
				),
			),
		};
	}, [rawArticle]);

	const { handleBookmarkToggle, element: bookmarkElement } = useBookmarkToggle({
		isBookmarked,
		setIsBookmarked,
		article: rawArticle!,
	});

	const { handleReaction } = useReactToggle({
		reaction,
		setReaction,
		article: rawArticle!,
	});

	useEffect(() => {
		if (rawArticle) {
			setIsBookmarked(rawArticle.is_bookmarked ?? false);
			setIsSubscribedToChannel(rawArticle.channel?.is_favorited ?? false);

			if (rawArticle.reactions?.length) {
				const userReactionObject = rawArticle.reactions?.find(
					(r: { user_id: string; type: string }) =>
						r.user_id === userInfo?.userId,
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
		}
	}, [rawArticle, userInfo?.userId]);

	const baseLikes = useMemo(() => {
		return (
			rawArticle?.reactions?.filter(
				(r: { type: string }) => r.type === "like",
			).length ?? 0
		);
	}, [rawArticle?.reactions]);

	const hasUserLikedInitially = useMemo(() => {
		return (
			rawArticle?.reactions?.some(
				(r: { user_id: string; type: string }) =>
					r.user_id === userInfo?.userId && r.type === "like",
			) ?? false
		);
	}, [rawArticle?.reactions, userInfo?.userId]);

	const displayLikes = useMemo(() => {
		let count = baseLikes;
		if (reaction === "like" && !hasUserLikedInitially) count += 1;
		if (reaction !== "like" && hasUserLikedInitially)
			count = Math.max(0, count - 1);
		return count;
	}, [baseLikes, hasUserLikedInitially, reaction]);

	const handleSubscribeToggle = async () => {
		try {
			setIsSubscribedToChannel((prev) => !prev);
			await toggleChannelSubscription({
				channel_id: String(post?.channel.id),
			});
		} catch {
			setIsSubscribedToChannel((prev) => !prev);
		}
	};

	if (isLoading) {
		return (
			<div className="loader-container">
				<PostDetailsSkeleton />
			</div>
		);
	}

	if (isError && !post) {
		return (
			<div className="max-w-2xl mx-auto py-12 px-4 text-center">
				<h2 className="text-xl font-semibold text-foreground">
					Unable to Load Article
				</h2>
				<p className="mt-2 text-foreground-100 text-sm">
					{error?.message || "Something went wrong. Please try again later."}
				</p>
			</div>
		);
	}

	if (!post || !rawArticle) return null;

	return (
		<>
			<div className="max-w-2xl mx-auto px-4 py-4 sm:py-6">
				<div className="sticky top-0 z-30 bg-background/85 backdrop-blur-md -mx-4 px-4 py-3 border-b border-border/80 flex items-center justify-between">
					<div className="flex items-center gap-3">
						<BackArrow>
							<button
								type="button"
								aria-label="Back to explore"
								className="size-9 rounded-full flex items-center justify-center hover:bg-secondary/40 transition text-foreground"
							>
								<CustomIcon icon={ArrowBack} className="size-5" />
							</button>
						</BackArrow>

						<div>
							<h1 className="font-bold text-base sm:text-lg text-foreground leading-tight">
								Article
							</h1>
							<span className="text-xs text-foreground-100">
								{post.readingTime} min read
							</span>
						</div>
					</div>

					<div className="flex items-center gap-2">
						<CustomShare
							post={rawArticle}
							trigger={
								<span className="size-9 rounded-full flex items-center justify-center hover:bg-secondary/30 transition text-foreground-100 hover:text-foreground">
									<CustomIcon icon={ShareIcon} className="size-5" />
								</span>
							}
						/>
					</div>
				</div>

				<div className="pt-4 flex items-center justify-between gap-3">
					<div className="flex items-center gap-3 min-w-0">
						<AvatarWrapper
							src={post.channel.image}
							containerClassName="size-11 sm:size-12 ring-1 ring-border/70"
						/>
						<div className="min-w-0">
							<h3 className="font-bold text-base text-foreground leading-snug truncate">
								{post.channel.name}
							</h3>
							<p className="text-xs sm:text-sm text-foreground-100 truncate">
								{post.channel.handle}
							</p>
						</div>
					</div>

					<button
						type="button"
						onClick={handleSubscribeToggle}
						className={cn(
							"px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition active:scale-95 flex items-center gap-1.5",
							isSubscribedToChannel
								? "border border-border text-foreground hover:bg-secondary/30"
								: "bg-primary text-primary-foreground shadow-sm hover:opacity-90",
						)}
					>
						<CustomIcon
							icon={isSubscribedToChannel ? StarFilled : Star}
							className={cn(
								"size-3.5 sm:size-4",
								isSubscribedToChannel && "fill-yellow-400 text-yellow-400",
							)}
						/>
						<span>{isSubscribedToChannel ? "Following" : "Follow Channel"}</span>
					</button>
				</div>

				<div className="mt-4">
					<h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight leading-tight">
						{post.title}
					</h2>

					{post.caption && (
						<p className="text-base sm:text-lg text-foreground-100 font-normal leading-relaxed italic border-l-2 border-primary/40 pl-3.5 my-3.5">
							{post.caption}
						</p>
					)}
				</div>

				{post.banner && (
					<div className="rounded-2xl border border-border/80 overflow-hidden aspect-[16/9] sm:aspect-[2/1] w-full max-h-[460px] bg-background-100 my-4 shadow-sm">
						<img
							src={post.banner}
							alt={post.title}
							className="size-full object-cover"
						/>
					</div>
				)}

				<div className="mt-6 text-foreground leading-relaxed">
					<MDEditor.Markdown
						source={post?.content || ""}
						style={{ whiteSpace: "pre-wrap" }}
					/>
				</div>

				<div className="pt-6 mt-6 border-t border-border/70 text-xs sm:text-sm text-foreground-100 flex items-center gap-2">
					<span>{post.formattedTime}</span>
					<span>·</span>
					<span>Feelinz Explore</span>
				</div>

				<div className="border-y border-border/70 py-3 my-3 flex items-center gap-6 text-xs sm:text-sm text-foreground-100">
					<div>
						<span className="font-bold text-foreground">{displayLikes}</span>{" "}
						<span>{displayLikes === 1 ? "Like" : "Likes"}</span>
					</div>
					<div>
						<span className="font-bold text-foreground">
							{post.reactions?.length || 0}
						</span>{" "}
						<span>Reactions</span>
					</div>
				</div>

				<div className="flex items-center justify-around py-1 text-foreground-100">
					<button
						type="button"
						onClick={() => handleReaction(reaction === "like" ? null : "like")}
						aria-label="Like piece"
						className={cn(
							"group flex items-center gap-2 text-sm transition-colors",
							reaction === "like"
								? "text-rose-500 font-medium"
								: "hover:text-rose-500",
						)}
					>
						<span className="size-9 rounded-full flex items-center justify-center group-hover:bg-rose-500/10 transition-colors">
							<CustomIcon
								icon={reaction === "like" ? HeartFill : Heart}
								className={cn(
									"size-5",
									reaction === "like" && "fill-rose-500 text-rose-500",
								)}
							/>
						</span>
						<span>{displayLikes > 0 ? displayLikes : "Like"}</span>
					</button>

					<button
						type="button"
						onClick={() =>
							handleReaction(reaction === "dislike" ? null : "dislike")
						}
						aria-label="Dislike piece"
						className={cn(
							"group flex items-center gap-2 text-sm transition-colors",
							reaction === "dislike"
								? "text-foreground font-medium"
								: "hover:text-foreground",
						)}
					>
						<span className="size-9 rounded-full flex items-center justify-center group-hover:bg-secondary/40 transition-colors">
							<CustomIcon
								icon={reaction === "dislike" ? DislikeFill : Dislike}
								className={cn(
									"size-5",
									reaction === "dislike" && "fill-foreground text-foreground",
								)}
							/>
						</span>
						<span>Dislike</span>
					</button>

					<button
						type="button"
						onClick={handleBookmarkToggle}
						aria-label="Bookmark piece"
						className={cn(
							"group flex items-center gap-2 text-sm transition-colors",
							isBookmarked ? "text-accent font-medium" : "hover:text-accent",
						)}
					>
						<span className="size-9 rounded-full flex items-center justify-center group-hover:bg-accent/10 transition-colors">
							<CustomIcon
								icon={isBookmarked ? BookmarkFill : BookmarkOutline}
								className={cn(
									"size-5",
									isBookmarked && "fill-accent text-accent",
								)}
							/>
						</span>
						<span>Bookmark</span>
					</button>

					<div className="flex items-center text-foreground-100 hover:text-sky-500 transition-colors">
						<CustomShare
							post={rawArticle}
							trigger={
								<span className="size-9 rounded-full flex items-center justify-center hover:bg-sky-500/10 transition-colors cursor-pointer">
									<CustomIcon icon={ShareIcon} className="size-5" />
								</span>
							}
						/>
					</div>
				</div>
			</div>

			{bookmarkElement}
		</>
	);
}

export default PostDetails;
