import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import FormWrapper from "@/components/forms/FormWrapper";
import { useFormik } from "formik";
import { useEffect, useState } from "react";
import {
	location_preference,
	religions_preference,
	SOCIAL_TEMPERAMENTS_PREFERENCE,
	zodiac_signs,
} from "@/constants/data";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { MultiSelectCombobox } from "@/components/ui/components/MultiSelectCombobox";
import { useMutateUserPreference } from "@/server/actions/utils/useUtils";
import { InferType } from "yup";
import { UserPreferenceSchema } from "@/schema/validation";
import { getLocationValue } from "@/lib";
import { cn } from "@/lib/utils";
import CustomSubmit from "@/components/reuseables/CustomSubmit";

const minDistance = 5;
const DEFAULT_MIN_AGE = 21;
const DEFAULT_MAX_AGE = 35;
const DEFAULT_LOCATION = "lagos";

function normalizeMultiValue(
	raw: string | string[] | null | undefined,
	exclusiveValue: string,
): string[] {
	if (Array.isArray(raw)) {
		return raw.filter(Boolean);
	}
	if (!raw) return [];
	const parts = raw
		.split(",")
		.map((v) => v.trim())
		.filter(Boolean);
	if (parts.includes("all") || parts.includes(exclusiveValue)) {
		return [exclusiveValue];
	}
	return parts;
}

function toggleExclusiveMultiSelect(
	current: string[],
	clickedValue: string,
	exclusiveValue: string,
): string[] {
	if (clickedValue === exclusiveValue) {
		return current.includes(exclusiveValue) ? [] : [exclusiveValue];
	}
	const withoutExclusive = current.filter((v) => v !== exclusiveValue);
	return withoutExclusive.includes(clickedValue)
		? withoutExclusive.filter((v) => v !== clickedValue)
		: [...withoutExclusive, clickedValue];
}

export const UserPreferenceForm = ({
	closeModal,
	userPreference,
}: {
	userPreference?: UserPreferenceType;
	closeModal: () => void;
}) => {
	const { mutateAsync: mutateUserPreference, isPending } =
		useMutateUserPreference();
	const [ageRange, setAgeRange] = useState<number[]>([
		DEFAULT_MIN_AGE,
		DEFAULT_MAX_AGE,
	]);

	useEffect(() => {
		setAgeRange([
			userPreference?.min_age || DEFAULT_MIN_AGE,
			userPreference?.max_age || DEFAULT_MAX_AGE,
		]);
	}, [userPreference]);

	const onSubmit = async (values: InferType<typeof UserPreferenceSchema>) => {
		const selectedLocation = values.location || DEFAULT_LOCATION;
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

	const initialLocationValue =
		getLocationValue(userPreference) || DEFAULT_LOCATION;

	const {
		values,
		errors,
		touched,
		handleBlur,
		handleSubmit,
		setFieldValue,
		setFieldTouched,
	} = useFormik({
		initialValues: {
			age_range: "",
			location: initialLocationValue,
			zodiac: normalizeMultiValue(userPreference?.zodiac, "not_important"),
			religion: normalizeMultiValue(userPreference?.faith, "any"),
			social_temperament: normalizeMultiValue(
				userPreference?.social_temperament,
				"any",
			),
		},
		validationSchema: UserPreferenceSchema,
		onSubmit,
		enableReinitialize: true,
	});

	const updateExclusiveField = (
		fieldName: "religion" | "zodiac" | "social_temperament",
		clickedValue: string,
		exclusiveValue: string,
	) => {
		const next = toggleExclusiveMultiSelect(
			values[fieldName],
			clickedValue,
			exclusiveValue,
		);
		setFieldTouched(fieldName, true, false);
		setFieldValue(fieldName, next, true);
	};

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
					<div className="space-y-3 mt-1 mb-2">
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
						<p className="text-xs text-foreground-100">
							Matches are shown within your selected age range.
						</p>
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
				fieldType={FormFieldType.SKELETON}
				name="religion"
				errors={errors}
				onBlur={handleBlur}
				touched={touched}
				renderSkeleton={() => (
					<div className="flex flex-col gap-1.5">
						<Label className="labelStyles">Faith</Label>
						<MultiSelectCombobox
							options={religions_preference}
							value={values.religion}
							exclusiveValue="any"
							placeholder="Select faith preferences"
							searchPlaceholder="Search faith..."
							onChange={(next) => {
								setFieldTouched("religion", true, false);
								setFieldValue("religion", next, true);
							}}
							onToggleOption={(optValue) =>
								updateExclusiveField("religion", optValue, "any")
							}
							onBlur={() => setFieldTouched("religion", true, true)}
						/>
						<p className="text-xs text-foreground-100">
							Select one or more affiliations, or choose Any to match with
							anyone.
						</p>
					</div>
				)}
			/>

			<CustomFormField
				fieldType={FormFieldType.SKELETON}
				name="zodiac"
				errors={errors}
				onBlur={handleBlur}
				touched={touched}
				renderSkeleton={() => (
					<div className="flex flex-col gap-1.5">
						<Label className="labelStyles">Zodiac</Label>
						<MultiSelectCombobox
							options={zodiac_signs}
							value={values.zodiac}
							exclusiveValue="not_important"
							placeholder="Select zodiac preferences"
							searchPlaceholder="Search zodiac signs..."
							onChange={(next) => {
								setFieldTouched("zodiac", true, false);
								setFieldValue("zodiac", next, true);
							}}
							onToggleOption={(optValue) =>
								updateExclusiveField("zodiac", optValue, "not_important")
							}
							onBlur={() => setFieldTouched("zodiac", true, true)}
						/>
						<p className="text-xs text-foreground-100">
							Select specific signs together, or choose Not important to me.
						</p>
					</div>
				)}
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
						<div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
							{SOCIAL_TEMPERAMENTS_PREFERENCE.map((item) => {
								const isSelected = values.social_temperament.includes(
									item.value,
								);
								return (
									<button
										key={item.value}
										type="button"
										onClick={() =>
											updateExclusiveField(
												"social_temperament",
												item.value,
												"any",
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
						<p className="text-xs text-foreground-100">
							Accepted partner temperaments. Select one or more, or choose Any.
						</p>
					</div>
				)}
			/>
		</FormWrapper>
	);
};
