import { useEffect } from "react";
import { useFormik } from "formik";
import { useLocation, useNavigate } from "react-router-dom";
import CustomFormField, {
	FormFieldType,
} from "@/components/forms/CustomFormField";
import CustomButton from "@/components/reuseables/CustomButton";
import { location_preference } from "@/constants/data";
import { UserProfileDetailsSchema } from "@/schema/validation";
import { useAuth } from "@/context/AuthContext";
import { getLocationValue } from "@/lib";
import { parseDob } from "@/lib/date";
import useUser from "@/hooks/useUser";
import { PENDING_USER_INFO_KEY } from "./page";

interface StepOneState {
	first_name?: string;
	dob?: string;
	gender?: string;
}

interface DetailsFormValues {
	location: string;
	occupation: string;
}

function UserInfoDetails() {
	const navigate = useNavigate();
	const routeLocation = useLocation();
	const { handleUpdateUserProfile, isLoadingAuth } = useAuth();
	const { userInfo } = useUser();

	const stepOneState: StepOneState | null = (() => {
		const fromRoute = routeLocation.state as StepOneState | null;
		if (fromRoute?.first_name && fromRoute?.dob && fromRoute?.gender) {
			return fromRoute;
		}
		if (typeof window !== "undefined") {
			try {
				const raw = sessionStorage.getItem(PENDING_USER_INFO_KEY);
				if (raw) {
					const parsed = JSON.parse(raw) as StepOneState;
					if (parsed?.first_name && parsed?.dob && parsed?.gender) {
						return parsed;
					}
				}
			} catch {
				// ignore malformed storage
			}
		}
		if (userInfo?.first_name && userInfo?.dob && userInfo?.gender) {
			const parsedDob = parseDob(userInfo.dob);
			return {
				first_name: userInfo.first_name,
				dob: parsedDob ? parsedDob.format("DD-MM-YYYY") : userInfo.dob,
				gender: userInfo.gender,
			};
		}
		return null;
	})();

	useEffect(() => {
		if (!stepOneState) {
			navigate("/user-info", { replace: true });
		}
	}, [stepOneState, navigate]);

	const onSubmit = async (values: DetailsFormValues) => {
		if (
			!stepOneState?.first_name ||
			!stepOneState?.dob ||
			!stepOneState?.gender
		) {
			navigate("/user-info", { replace: true });
			return;
		}

		const data: UserInfoParams = {
			first_name: stepOneState.first_name,
			dob: stepOneState.dob,
			gender: stepOneState.gender,
			location: values.location,
			occupation: values.occupation.trim(),
		};

		if (typeof window !== "undefined") {
			sessionStorage.removeItem(PENDING_USER_INFO_KEY);
		}

		await handleUpdateUserProfile(data);
	};

	const {
		values,
		errors,
		touched,
		handleBlur,
		handleChange,
		handleSubmit,
		setFieldValue,
	} = useFormik<DetailsFormValues>({
		initialValues: {
			location: getLocationValue(userInfo) || "",
			occupation: userInfo?.occupation || "",
		},
		validationSchema: UserProfileDetailsSchema,
		onSubmit,
	});

	return (
		<div className="pt-3 w-full">
			<form onSubmit={handleSubmit} className="flex-column flex-1 gap-8">
				<div className="flex-column gap-6">
					<CustomFormField
						fieldType={FormFieldType.SELECT}
						name="location"
						label="Location/City"
						onBlur={handleBlur}
						errors={errors}
						touched={touched}
						field={{
							value: values.location,
							placeholder: "Select Location/City",
						}}
						onChange={(value: string) => {
							setFieldValue("location", value);
						}}
						selectList={location_preference}
					/>

					<CustomFormField
						fieldType={FormFieldType.INPUT}
						name="occupation"
						label="Occupation"
						field={{
							value: values.occupation,
							placeholder: "e.g. Architect",
						}}
						onChange={handleChange}
						onBlur={handleBlur}
						errors={errors}
						touched={touched}
					/>
				</div>

				<div className="flex-column gap-2">
					<CustomButton
						type="submit"
						title="Next"
						isLoading={isLoadingAuth}
						className="w-full"
					/>

					<CustomButton
						type="button"
						title="Back"
						variant="outline"
						className="w-full"
						onClick={() => {
							navigate("/user-info");
						}}
					/>
				</div>
			</form>
		</div>
	);
}

export default UserInfoDetails;
