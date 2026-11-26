import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import FormWrapper from "@/components/forms/FormWrapper";
import { useFormik } from "formik";
import { useEffect, useState } from "react";
import {
	location_preference,
	religions_preference,
	SOCIAL_TEMPERAMENTS,
	zodiac_signs,
} from "@/constants/data";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { useMutateUserPreference } from "@/server/actions/utils/useUtils";
import { InferType } from "yup";
import { UserPreferenceSchema } from "@/schema/validation";
import { getLocationValue } from "@/lib";
import { cn } from "@/lib/utils";
import CustomSubmit from "@/components/reuseables/CustomSubmit";

const minDistance = 5;

export const UserPreferenceForm = ({
	closeModal,
	userPreference,
}: {
	userPreference?: UserPreferenceType;
	closeModal: () => void;
}) => {
	const { mutateAsync: mutateUserPreference, isPending } =
		useMutateUserPreference();
	const [ageRange, setAgeRange] = useState<number[]>([21, 55]);

	useEffect(() => {
		setAgeRange([userPreference?.min_age || 21, userPreference?.max_age || 55]);
	}, [userPreference]);

	const onSubmit = async (values: InferType<typeof UserPreferenceSchema>) => {
		const selectedLocation = values.location || "";
		const data = {
			type: userPreference ? "update" : "create",
			min_age: ageRange[0],
			max_age: ageRange[1],
			location: selectedLocation,
			city: selectedLocation,
			state: selectedLocation,
			zodiac: values.zodiac,
			faith: values.religion,
			social_temperament: values.social_temperament,
		} as any;

		try {
			const res = await mutateUserPreference(data);

			if (res.status !== 200)
				throw new Error(res?.message || "Something went wrong");

			closeModal();
		} catch (error: unknown) {
			const message =
				error instanceof Error ? error.message : "Error updating preferences";
			console.log("Error", message);
		}
	};

	const initialLocationValue = getLocationValue(userPreference);

	const { values, errors, touched, handleBlur, handleSubmit, setFieldValue } =
		useFormik({
			initialValues: {
				age_range: "",
				location: initialLocationValue,
				zodiac: userPreference?.zodiac || "",
				religion: userPreference?.faith || "",
				social_temperament: userPreference?.social_temperament || "",
			},
			validationSchema: UserPreferenceSchema,
			onSubmit,
			enableReinitialize: true,
		});

	return (
		<FormWrapper
			containerStyles="max-w-full px-0.5 pt-2"
			footerSection={
				<CustomSubmit
					actionText="Apply"
					cancelText="Go back"
					isLoading={isPending}
					handleSubmit={() => null}
					handleClose={closeModal}
				/>
			}
			onSubmit={handleSubmit}
		>
			<CustomFormField
				fieldType={FormFieldType.SKELETON}
				name="age_range"
				errors={errors}
				onBlur={handleBlur}
				touched={touched}
				renderSkeleton={() => (
					<div className="space-y-4 mt-1 mb-2">
						<div className="grid grid-cols-[max-content_1fr] items-center gap-2">
							<Label className="labelStyles">Age Range</Label>
							<output className="text-sm text-end font-semibold tabular-nums text-foreground">
								{ageRange[0]} – {ageRange[1]}
							</output>
						</div>
						<Slider
							value={ageRange}
							onValueChange={(value) => {
								setAgeRange(value);
							}}
							min={21}
							max={55}
							step={1}
							minStepsBetweenThumbs={minDistance}
							aria-label="Age range"
							showTooltip
							tooltipContent={(value) => `${value} years`}
						/>
					</div>
				)}
			/>

			<CustomFormField
				fieldType={FormFieldType.SELECT}
				name="location"
				label="Location/City"
				labelStyles="labelStyles"
				onBlur={handleBlur}
				errors={errors}
				touched={touched}
				field={{
					value: values.location,
					placeholder: "Select Location/City",
				}}
				selectList={location_preference}
				onChange={(value: string) => {
					setFieldValue("location", value);
				}}
			/>

			<CustomFormField
				fieldType={FormFieldType.SELECT}
				name="religion"
				label="Faith"
				labelStyles="labelStyles"
				onBlur={handleBlur}
				errors={errors}
				touched={touched}
				field={{
					value: values.religion,
					placeholder: "",
				}}
				selectList={religions_preference}
				onChange={(value: any) => {
					setFieldValue("religion", value);
				}}
			/>

			<CustomFormField
				fieldType={FormFieldType.SELECT}
				name="zodiac"
				label="Zodiac"
				labelStyles="labelStyles"
				onBlur={handleBlur}
				errors={errors}
				touched={touched}
				field={{
					value: values.zodiac,
					placeholder: "Select Zodiac",
				}}
				selectList={zodiac_signs}
				onChange={(value: string) => {
					setFieldValue("zodiac", value);
				}}
			/>

			<CustomFormField
				fieldType={FormFieldType.SKELETON}
				name="social_temperament"
				errors={errors}
				onBlur={handleBlur}
				touched={touched}
				renderSkeleton={() => (
					<div className="flex flex-col gap-2">
						<Label className="labelStyles">Social Temperament</Label>
						<div className="grid grid-cols-3 gap-2">
							{SOCIAL_TEMPERAMENTS.map((item) => {
								const isSelected = values.social_temperament === item.value;
								return (
									<button
										key={item.value}
										type="button"
										onClick={() =>
											setFieldValue(
												"social_temperament",
												isSelected ? "" : item.value,
											)
										}
										className={cn(
											"rounded-lg border px-3 py-2 text-[13px] sm:text-sm font-medium transition cursor-pointer",
											isSelected
												? "bg-accent text-foreground border-accent font-semibold"
												: "bg-background text-foreground border-border hover:bg-background-subtle",
										)}
									>
										{item.label}
									</button>
								);
							})}
						</div>
					</div>
				)}
			/>
		</FormWrapper>
	);
};
