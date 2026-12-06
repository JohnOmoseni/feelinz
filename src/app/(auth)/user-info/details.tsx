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
import useUser from "@/hooks/useUser";

interface DetailsFormValues {
	location: string;
	occupation: string;
}

function UserInfoDetails() {
	const navigate = useNavigate();
	const { handleUpdateUserProfile, isLoadingAuth } = useAuth();
	const { userInfo } = useUser();
	const { state } = useLocation();
	const from = state?.from;

	const onSubmit = async (values: DetailsFormValues) => {
		const data: UserInfoParams = {
			state: values.location,
			occupation: values.occupation.trim(),
		};

		await handleUpdateUserProfile(data, from);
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
		enableReinitialize: true,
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
