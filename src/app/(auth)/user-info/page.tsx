import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import CustomButton from "@/components/reuseables/CustomButton";
import { genders } from "@/constants/data";
import { UserProfileSchema } from "@/schema/validation";
import { useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/components/DatePicker";
import { parseDob } from "@/lib/date";
import dayjs from "dayjs";
import useUser from "@/hooks/useUser";

type GenderType = "male" | "female" | "other" | undefined;

interface ProfileFormValues {
	firstName: string;
	dob: string;
	gender: GenderType;
}

export const PENDING_USER_INFO_KEY = "pending_user_info";

function UserInfo() {
	const navigate = useNavigate();
	const { userInfo } = useUser();

	const savedDraft = (() => {
		if (typeof window === "undefined") return null;
		try {
			const raw = sessionStorage.getItem(PENDING_USER_INFO_KEY);
			return raw
				? (JSON.parse(raw) as {
						first_name?: string;
						dob?: string;
						gender?: string;
					})
				: null;
		} catch {
			return null;
		}
	})();

	const onSubmit = async (values: ProfileFormValues) => {
		const parsedDob = parseDob(values.dob);
		const stepOneData = {
			first_name: values.firstName.trim(),
			dob: parsedDob ? parsedDob.format("DD-MM-YYYY") : values.dob,
			gender: values.gender as string,
		};

		if (typeof window !== "undefined") {
			sessionStorage.setItem(
				PENDING_USER_INFO_KEY,
				JSON.stringify(stepOneData),
			);
		}

		navigate("/user-info/details", { state: stepOneData });
	};

	const {
		values,
		errors,
		touched,
		handleBlur,
		handleChange,
		handleSubmit,
		setFieldValue,
		setFieldTouched,
	} = useFormik<ProfileFormValues>({
		initialValues: {
			firstName: savedDraft?.first_name || userInfo?.first_name || "",
			dob:
				savedDraft?.dob ||
				parseDob(userInfo?.dob)?.format("DD-MM-YYYY") ||
				"",
			gender:
				((savedDraft?.gender || userInfo?.gender) as GenderType) || undefined,
		},
		validationSchema: UserProfileSchema,
		onSubmit,
	});

	return (
		<div className="pt-3 w-full">
			<form onSubmit={handleSubmit} className="flex-column flex-1 gap-8">
				<div className="flex-column gap-6">
					<CustomFormField
						fieldType={FormFieldType.INPUT}
						name="firstName"
						label="First Name"
						field={{
							value: values.firstName,
						}}
						onChange={handleChange}
						onBlur={handleBlur}
						errors={errors}
						touched={touched}
					/>

					<div className="flex-column gap-1.5">
						<CustomFormField
							fieldType={FormFieldType.SKELETON}
							name="dob"
							errors={errors}
							onBlur={handleBlur}
							touched={touched}
							renderSkeleton={() => (
								<div className="flex-column gap-0.5">
									<Label className="labelStyles">Date of Birth</Label>
									<DatePicker
										value={parseDob(values.dob)?.toDate() ?? null}
										endYear={dayjs().subtract(18, "year").year()}
										maxDate={dayjs()
											.startOf("day")
											.subtract(18, "year")
											.toDate()}
										onChange={(date: Date) => {
											const parsed = dayjs(date);
											if (!parsed.isValid()) return;
											setFieldTouched("dob", true, false);
											setFieldValue("dob", parsed.format("DD-MM-YYYY"), true);
										}}
									/>
								</div>
							)}
						/>

						<p className="italic text-xs font-light ml-1">
							Please note this information is for matching and verification
							purposes only. On the Feelinz app, your age is NEVER displayed to
							other users on the app{" "}
						</p>
					</div>

					<CustomFormField
						fieldType={FormFieldType.SELECT}
						name="gender"
						label="Gender"
						onBlur={handleBlur}
						errors={errors}
						touched={touched}
						field={{
							value: values.gender,
							placeholder: "Select Gender",
						}}
						onChange={(value: string) => {
							setFieldValue("gender", value);
						}}
						selectList={genders}
					/>
				</div>

				<div className="flex-column gap-2">
					<CustomButton type="submit" title="Next" className="w-full" />

					<CustomButton
						type="button"
						title="Back"
						variant="outline"
						className="w-full"
						onClick={() => {
							navigate(-1);
						}}
					/>
				</div>
			</form>
		</div>
	);
}

export default UserInfo;
