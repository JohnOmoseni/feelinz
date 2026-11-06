import { useAppDispatch } from "@/types";
import { PostSkeleton } from "@/components/fallback/SkeletonLoader";
import { useGetAllArticles } from "@/server/actions/explore/useExplore";
import { useInView } from "react-intersection-observer";
import {
	Fragment,
	Suspense,
	useCallback,
	useContext,
	useEffect,
	useMemo,
} from "react";
import { parseAsString, useQueryState } from "nuqs";
import { useDebounce } from "@/hooks/useDebounce";
import { setPosts } from "@/redux/features/postSlice";
import { LoadMoreIcon } from "@/constants/icons";
import { debounce } from "lodash";
import { ScrollContext } from "@/layouts/DashboardLayout";
import Search from "@/components/reuseables/Search";
import useEmptyState from "@/hooks/useEmptyState";
import Post from "../_components/Post";
import { mockArticles, mockChannels } from "@/constants/data";
import { cn } from "@/lib/utils";

function ExploreContent() {
	const dispatch = useAppDispatch();
	const { ref, inView } = useInView({
		threshold: 0.1,
		rootMargin: "200px",
	});
	const [searchParam, setSearchParam] = useQueryState(
		"search",
		parseAsString.withDefault("").withOptions({ shallow: true }),
	);
	const [channelParam, setChannelParam] = useQueryState(
		"channel",
		parseAsString.withDefault("all").withOptions({ shallow: true }),
	);
	const debouncedSearch = useDebounce(searchParam, 500);
	const { scrollRef } = useContext(ScrollContext);

	const {
		data,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isLoading,
		isError,
		error,
	} = useGetAllArticles({ searchValue: debouncedSearch });

	const flattenedArticles = useMemo(() => {
		const apiArticles =
			data?.pages.flatMap((page: PaginatedResponse) => page?.data?.data ?? []) ?? [];
		let articles: ArticleType[] = [];

		if (apiArticles.length > 0) {
			articles = apiArticles;
		} else if (isError || (!isLoading && (!data || apiArticles.length === 0))) {
			if (!debouncedSearch) {
				articles = mockArticles;
			} else {
				const query = debouncedSearch.toLowerCase();
				articles = mockArticles.filter(
					(art) =>
						art.title.toLowerCase().includes(query) ||
						art.caption.toLowerCase().includes(query) ||
						art.content.toLowerCase().includes(query) ||
						art.channel.name.toLowerCase().includes(query),
				);
			}
		}

		if (channelParam && channelParam !== "all") {
			articles = articles.filter(
				(art) => String(art.channel_id) === channelParam,
			);
		}

		return articles;
	}, [data, isError, isLoading, debouncedSearch, channelParam]);

	const availableChannels = useMemo(() => {
		const channelsMap = new Map<string, { id: number; name: string }>();
		mockChannels.forEach((ch) =>
			channelsMap.set(String(ch.id), { id: ch.id, name: ch.name }),
		);
		mockArticles.forEach((art) => {
			if (art.channel?.id) {
				channelsMap.set(String(art.channel.id), {
					id: art.channel.id,
					name: art.channel.name,
				});
			}
		});
		return Array.from(channelsMap.values());
	}, []);

	useEffect(() => {
		if (inView && hasNextPage && !isFetchingNextPage) {
			fetchNextPage().catch(console.error);
		}
	}, [inView, fetchNextPage, hasNextPage, isFetchingNextPage]);

	const activeChannelName = useMemo(() => {
		if (!channelParam || channelParam === "all") return null;
		return availableChannels.find((ch) => String(ch.id) === channelParam)?.name;
	}, [channelParam, availableChannels]);

	const { emptyState } = useEmptyState({
		data: flattenedArticles,
		isError: isError && flattenedArticles.length === 0,
		error,
		noResultTitle: searchParam
			? `No results for "${searchParam}"`
			: activeChannelName
				? `No articles found in ${activeChannelName}`
				: "No articles found",
		noResultSubText: searchParam
			? "Try a different search term."
			: activeChannelName
				? "Try selecting another channel or viewing all channels."
				: "Check back later for new content.",
	});

	useEffect(() => {
		dispatch(setPosts(flattenedArticles));
	}, [flattenedArticles, dispatch]);

	const saveScrollPosition = useCallback(
		debounce(() => {
			if (scrollRef.current) {
				sessionStorage.setItem(
					"exploreScrollPosition",
					String(scrollRef.current.scrollTop),
				);
			}
		}, 200),
		[scrollRef],
	);

	useEffect(() => {
		const container = scrollRef.current;
		if (container) {
			container.addEventListener("scroll", saveScrollPosition);
			return () => {
				container.removeEventListener("scroll", saveScrollPosition);
				saveScrollPosition.flush();
			};
		}
	}, [saveScrollPosition, scrollRef]);

	useEffect(() => {
		if (
			!isLoading &&
			flattenedArticles.length > 0 &&
			scrollRef.current
		) {
			const scrollY = sessionStorage.getItem("exploreScrollPosition");
			if (scrollY) {
				scrollRef.current.scrollTo({
					top: parseInt(scrollY),
					behavior: "smooth",
				});
			}
		}
	}, [isLoading, flattenedArticles, scrollRef]);

	return (
		<div className="page-container !pt-4 sm:!pt-6">
			<div className="flex-column gap-4 max-w-2xl mx-auto">
				<div className="sticky top-0 z-20 bg-background/90 backdrop-blur-md pt-2 pb-3 flex-column gap-3 border-b border-border/80">
					<div className="row-flex-btwn">
						<div>
							<h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
								Explore
							</h1>
							<p className="text-xs sm:text-sm text-foreground-100">
								A little more perspective.
							</p>
						</div>

						<div className="text-right text-xs text-foreground-100">
							<span className="font-medium text-foreground">
								{flattenedArticles.length}
							</span>{" "}
							{flattenedArticles.length === 1 ? "piece" : "pieces"} ·{" "}
							<span className="font-medium text-foreground">
								{availableChannels.length}
							</span>{" "}
							channels
						</div>
					</div>

					<Search
						disabled={isLoading}
						value={searchParam}
						placeholder="Search channels, topics, or insights..."
						containerStyles="h-10 rounded-full bg-background-100 border border-transparent focus-within:border-primary/40 focus-within:bg-background transition-all shadow-none px-3.5"
						onChange={(value) => setSearchParam(value || null)}
					/>

					<div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 scrollbar-none">
						<button
							type="button"
							onClick={() => setChannelParam(null)}
							className={cn(
								"whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition active:scale-95",
								!channelParam || channelParam === "all"
									? "bg-primary text-primary-foreground shadow-sm"
									: "bg-background-100 text-foreground-100 hover:text-foreground hover:bg-secondary/40",
							)}
						>
							All Channels
						</button>
						{availableChannels.map((channel) => {
							const isSelected = channelParam === String(channel.id);
							return (
								<button
									key={channel.id}
									type="button"
									onClick={() =>
										setChannelParam(isSelected ? null : String(channel.id))
									}
									className={cn(
										"whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition active:scale-95",
										isSelected
											? "bg-primary text-primary-foreground shadow-sm"
											: "bg-background-100 text-foreground-100 hover:text-foreground hover:bg-secondary/40",
									)}
								>
									{channel.name}
								</button>
							);
						})}
					</div>
				</div>

				<div className="rounded-2xl border border-border/80 bg-background overflow-hidden divide-y divide-border/70 shadow-sm">
					{isLoading ? (
						<div className="flex-column divide-y divide-border/70">
							{Array.from({ length: 3 }).map((_, idx) => (
								<div key={idx} className="p-4 sm:p-5">
									<PostSkeleton />
								</div>
							))}
						</div>
					) : flattenedArticles.length === 0 ? (
						<div className="p-6">{emptyState}</div>
					) : (
						<>
							{data?.pages?.length &&
							(!channelParam || channelParam === "all") ? (
								data.pages.map((page: PaginatedResponse, pageIndex: number) => (
									<Fragment key={pageIndex}>
										<ul className="divide-y divide-border/70">
											{page?.data?.data?.map((article: ArticleType) => (
												<Post key={article.id} post={article} />
											))}
										</ul>
									</Fragment>
								))
							) : (
								<ul className="divide-y divide-border/70">
									{flattenedArticles.map((article: ArticleType) => (
										<Post key={article.id} post={article} />
									))}
								</ul>
							)}

							<div ref={ref}>
								{isFetchingNextPage && (
									<div className="w-full py-4 flex justify-center">
										<LoadMoreIcon className="size-6 animate-spin text-foreground-100" />
									</div>
								)}
							</div>
						</>
					)}
				</div>
			</div>
		</div>
	);
}

function Explore() {
	return (
		<Suspense fallback={<div className="page-container" />}>
			<ExploreContent />
		</Suspense>
	);
}

export default Explore;
