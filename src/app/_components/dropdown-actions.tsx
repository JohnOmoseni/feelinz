import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import FormWrapper from "@/components/forms/FormWrapper";
import { Modal } from "@/components/ui/components/Modal";
import { MobileSheet } from "@/components/ui/components/MobileSheet";
import { useFormik } from "formik";
import { useState } from "react";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { genders } from "@/constants/data";

import { SelectItem } from "@/components/ui/select";
import { useGetUserPreference } from "@/server/actions/utils/useUtils";
import { cn, showToast } from "@/lib/utils";
import {
	setBreakDuration,
	setCurrentHomeScreen,
} from "@/redux/features/appSlice";
import { useAppDispatch, useAppSelector } from "@/types";
import CustomSubmit from "@/components/reuseables/CustomSubmit";
import { UserPreferenceSkeleton } from "@/components/fallback/SkeletonLoader";
import { UserPreferenceForm } from "./user-preference";

const MODAL_TYPES = ["take-break", "preference", "confirm"] as const;
export type DropdownModalType = (typeof MODAL_TYPES)[number];

function UserPreference() {
	const { currentHomeScreen, isMobile } = useAppSelector(
		(state) => state.appState,
	);
	const { data: userPreference, isLoading: isLoadingPreference } =
		useGetUserPreference();
	const [modalParam, setModalParam] = useQueryState(
		"modal",
		parseAsStringLiteral(MODAL_TYPES).withOptions({ shallow: true }),
	);

	return (
		<>
			<div className="flex-column items-center gap-3.5 w-full">
				{currentHomeScreen === "active" && (
					<h2 className="text-center">Serendipitous Seven</h2>
				)}

				<div className="row-flex gap-14 sm:gap-20">
					<button
						type="button"
						onClick={() => setModalParam("preference")}
						className="text-sm sm:text-base font-semibold text-foreground underline underline-offset-4 transition hover:opacity-75"
					>
						Preferences
					</button>

					<button
						type="button"
						onClick={() => setModalParam("take-break")}
						className="text-sm sm:text-base font-semibold text-foreground underline underline-offset-4 transition hover:opacity-75"
					>
						Take a Break
					</button>
				</div>
			</div>

			{modalParam === "preference" &&
				(isMobile ? (
					<MobileSheet
						open={modalParam === "preference"}
						onClose={() => setModalParam(null)}
						title="Preferences"
					>
						{isLoadingPreference ? (
							<UserPreferenceSkeleton />
						) : (
							<UserPreferenceForm
								userPreference={userPreference}
								closeModal={() => setModalParam(null)}
							/>
						)}
					</MobileSheet>
				) : (
					<Modal
						openModal={modalParam === "preference"}
						setOpenModal={() => setModalParam(null)}
						title="Preferences"
						showCloseIcon
					>
						{isLoadingPreference ? (
							<UserPreferenceSkeleton />
						) : (
							<UserPreferenceForm
								userPreference={userPreference}
								closeModal={() => setModalParam(null)}
							/>
						)}
					</Modal>
				))}

			{modalParam === "take-break" && (
				<Modal
					openModal={modalParam === "take-break"}
					setOpenModal={() => setModalParam(null)}
				>
					<TakeBreakModal
						closeModal={() => setModalParam(null)}
						setOpenModal={setModalParam}
					/>
				</Modal>
			)}
		</>
	);
}

export default UserPreference;

const BREAK_OPTIONS = ["1 Week", "1 Month", "1 Quarter"] as const;

const TakeBreakModal = ({
	closeModal,
}: {
	closeModal: () => void;
	setOpenModal?: any;
}) => {
	const dispatch = useAppDispatch();
	const { breakDuration } = useAppSelector((state) => state.appState);
	const [duration, setDuration] = useState<string | null>(
		() => breakDuration || localStorage.getItem("breakDuration"),
	);

	const handleSubmitBreak = () => {
		if (!duration) {
			showToast("info", "Please select a break duration");
			return;
		}

		dispatch(setBreakDuration(duration));
		dispatch(setCurrentHomeScreen("break"));
		showToast("success", `Break set for ${duration}`);
		closeModal();
	};

	return (
		<div className="flex-column gap-1">
			<h3 className="text-base font-semibold">Need Some Time Away?</h3>
			<p className="pr-2 text-foreground-100 text-sm">
				How long would you like to take a break?
			</p>

			<div className="mt-4 px-1 flex-column gap-5">
				{BREAK_OPTIONS.map((option, index) => {
					const isSelected = duration === option;

					return (
						<div
							key={index}
							onClick={() => setDuration(option)}
							className={cn(
								"row-flex-start cursor-pointer border gap-2.5 py-3 px-3 rounded-md bg-background-subtle transition",
								isSelected ? "border-secondary" : "border-border",
							)}
						>
							<input
								type="radio"
								name="break-duration"
								checked={isSelected}
								onChange={() => setDuration(option)}
								className="aspect-square size-5 cursor-pointer accent-secondary rounded-full border border-input-200 ring-offset-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
							/>

							<p className="font-light tracking-tighter mt-px">{option}</p>
						</div>
					);
				})}
			</div>

			<CustomSubmit
				actionText="Submit"
				cancelText="Cancel"
				handleSubmit={handleSubmitBreak}
				handleClose={closeModal}
			/>
		</div>
	);
};

// @ts-ignore
const Help = ({ closeModal }: { closeModal: () => void }) => {
	// @ts-ignore
	const onSubmit = async (values: any) => {
		try {
		} catch (error: any) {}
	};

	const { values, errors, touched, handleBlur, handleSubmit, handleChange } =
		useFormik({
			initialValues: {
				message: "",
			},
			validationSchema: "",
			onSubmit,
		});

	return (
		<div className="flex-column gap-1">
			<h3 className="text-base">Need Assistance.</h3>
			<p className="pr-2 text-foreground-100 text-sm">
				Let us know how we can help you. Our support team will get back to you
				as soon as possible.
			</p>

			<FormWrapper
				containerStyles="max-w-full px-1"
				footerSection={
					<CustomSubmit
						actionText="Send"
						handleSubmit={() => null}
						handleClose={closeModal}
					/>
				}
				onSubmit={handleSubmit}
			>
				<CustomFormField
					fieldType={FormFieldType.TEXTAREA}
					name="message"
					label="Message"
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
					onChange={handleChange}
					field={{
						value: values.message,
						placeholder: "Write your message here",
					}}
				/>
			</FormWrapper>
		</div>
	);
};

// @ts-ignore
const InviteAFriend = ({ closeModal }: { closeModal: () => void }) => {
	// @ts-ignore
	const onSubmit = async (values: any) => {
		try {
		} catch (error: any) {}
	};

	const {
		values,
		errors,
		touched,
		handleBlur,
		handleSubmit,
		setFieldValue,
		handleChange,
	} = useFormik({
		initialValues: {
			friend_name: "",
			gender: "",
			friend_email: "",
		},
		validationSchema: "",
		onSubmit,
	});

	return (
		<div className="flex-column gap-2">
			<h3 className="text-base">Share the Love!</h3>
			<p className="pr-2 text-foreground-100 text-sm">
				Invite your friends to join the fun and start their journey to
				meaningful connections. They’ll thank you later!
			</p>

			<FormWrapper
				containerStyles="max-w-full px-1"
				footerSection={
					<CustomSubmit
						actionText="Submit"
						handleSubmit={() => null}
						handleClose={closeModal}
					/>
				}
				onSubmit={handleSubmit}
			>
				<CustomFormField
					fieldType={FormFieldType.INPUT}
					name="friend_name"
					label="Friend's Name"
					field={{
						value: values.friend_name,
					}}
					onChange={handleChange}
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
				/>

				<CustomFormField
					fieldType={FormFieldType.SKELETON}
					name="gender"
					errors={errors}
					onBlur={handleBlur}
					touched={touched}
					renderSkeleton={() => (
						<>
							<CustomFormField
								fieldType={FormFieldType.SELECT}
								name="gender"
								label="Gender"
								onBlur={handleBlur}
								errors={errors}
								touched={touched}
								field={{
									value: values.gender,
									placeholder: "",
								}}
								onChange={(value: any) => {
									setFieldValue("gender", value);
								}}
								selectList={genders}
							>
								{genders?.map((item: any, index: number) => (
									<SelectItem key={index} value={item?.value} className="">
										{item?.label}
									</SelectItem>
								))}
							</CustomFormField>
						</>
					)}
				/>

				<CustomFormField
					fieldType={FormFieldType.INPUT}
					name="friend_email"
					label="Friend's email address"
					field={{
						value: values.friend_email,
					}}
					onChange={handleChange}
					onBlur={handleBlur}
					errors={errors}
					touched={touched}
				/>
			</FormWrapper>
		</div>
	);
};
