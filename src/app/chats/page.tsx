import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ChatSkeletonLoader } from "@/components/fallback/SkeletonLoader";
import {
	useGetAllUserChats,
	useGetUserChatMessages,
} from "@/server/actions/chat/useChat";
import { setChatLog } from "@/redux/features/chatSlice";
import { useAppDispatch } from "@/types";
import { useParams } from "react-router-dom";

import ChatListing from "./chat-listing";
import ConversationView from "./conversation-view";
import FallbackLoader from "@/components/fallback/FallbackLoader";
import useEmptyState from "@/hooks/useEmptyState";
import withActiveStatusProtection from "@/hocs/withActiveStatusProtection";

function ChatPage() {
	const { chat_id } = useParams();
	const dispatch = useAppDispatch();

	const {
		data: apiChats = [],
		isLoading: isFetchingChats,
		isError,
		error,
	} = useGetAllUserChats();

	const chats = useMemo(() => apiChats || [], [apiChats]);

	const computedChatIndex = useMemo(() => {
		if (chat_id && chats.length > 0) {
			const idx = chats.findIndex((c) => c.chat_id === chat_id);
			return idx !== -1 ? idx : 0;
		}
		const retrieved = localStorage.getItem("activeChatIndex");
		return retrieved ? parseInt(retrieved, 10) : 0;
	}, [chat_id, chats]);

	const [activeChatIndex, setActiveChatIndex] =
		useState<number>(computedChatIndex);

	useEffect(() => {
		setActiveChatIndex(computedChatIndex);
		localStorage.setItem("activeChatIndex", computedChatIndex.toString());
	}, [computedChatIndex]);

	const activeChat = useMemo(() => {
		if (chat_id && chats.length > 0) {
			const found = chats.find((c) => c.chat_id === chat_id);
			if (found) return found;
		}
		return chats[activeChatIndex] || null;
	}, [chat_id, chats, activeChatIndex]);

	const { data: apiChatMessages = [], isLoading: isFetchingChatMsgs } =
		useGetUserChatMessages(activeChat?.chat_id || "");

	const chatMessages = useMemo(() => apiChatMessages || [], [apiChatMessages]);
	const hasUserChatMessagesFetched = useRef(false);

	useEffect(() => {
		const adjustBodyHeight = () => {
			const header = document.querySelector(".chat-header") as HTMLElement;
			const footer = document.querySelector(".chat-footer") as HTMLElement;
			const body = document.querySelector(".chat-body") as HTMLElement;

			if (header && footer && body) {
				const headerHeight = header.offsetHeight;
				const footerHeight = footer.offsetHeight;
				const availableHeight =
					window.innerHeight - (headerHeight + footerHeight);
				body.style.height = `${availableHeight}px`;
			}
		};

		window.addEventListener("load", adjustBodyHeight);
		window.addEventListener("resize", adjustBodyHeight);
		adjustBodyHeight(); // Initial adjustment

		return () => {
			window.removeEventListener("load", adjustBodyHeight);
			window.removeEventListener("resize", adjustBodyHeight);
		};
	}, []);

	// Reset chat log when no chat is selected
	useEffect(() => {
		if (!chats[activeChatIndex]) {
			dispatch(setChatLog([]));
		}
	}, [activeChatIndex, chats, dispatch]);

	const { emptyState } = useEmptyState({
		data: chats,
		isError: isError && chats.length === 0,
		error,
		noResultTitle: "No Chats",
		noResultSubText:
			"You haven't started any chats yet. Start a chat to get started.",
	});

	if (isFetchingChats && chats.length === 0) {
		return (
			<div className="loader-full">
				<FallbackLoader />
			</div>
		);
	}

	if (!chat_id) {
		return (
			<ChatListing
				chats={chats}
				onSelectChat={(index: number) => {
					setActiveChatIndex(index);
					localStorage.setItem("activeChatIndex", index.toString());
					// navigate(`/chat/${selectedChatId}`);
				}}
			/>
		);
	}

	return (
		<div className={cn("size-full bg-background overflow-hidden flex-column")}>
			{isFetchingChatMsgs && hasUserChatMessagesFetched.current ? (
				<ChatSkeletonLoader />
			) : (isError && chats.length === 0) ||
			  chats.length === 0 ||
			  !activeChat ? (
				emptyState
			) : (
				<ConversationView
					activeChat={activeChat}
					chats={chats}
					chatMessages={chatMessages}
					activeChatIndex={activeChatIndex}
					setActiveChatIndex={(index: number) => setActiveChatIndex(index)}
				/>
			)}
		</div>
	);
}

export default withActiveStatusProtection(ChatPage);
