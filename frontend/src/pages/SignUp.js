import React from "react";
import { useForm } from "react-hook-form";
import "../css/ls.css"
function Signup() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const password = watch("password");

  const onSubmit = (data) => {
    console.log("Signup Data:", data);
  };

  return (
    <>
      <h2>Sign Up</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <input
          type="text"
          {...register("firstName", { required: true })}
          placeholder="First Name"
        />
        {errors.firstName && <span>First name is required</span>}

        <input
          type="text"
          {...register("lastName", { required: true })}
          placeholder="Last Name"
        />
        {errors.lastName && <span>Last name is required</span>}

        <input
          type="email"
          {...register("email", { required: true })}
          placeholder="Email"
        />
        {errors.email && <span>Email is required</span>}

        <input
          type="password"
          {...register("password", { required: true, minLength: 6 })}
          placeholder="Password"
        />
        {errors.password && <span>Password must be at least 6 characters</span>}

        <input
          type="password"
          {...register("confirmPassword", {
            validate: (value) => value === password || "Passwords do not match",
          })}
          placeholder="Confirm Password"
        />
        {errors.confirmPassword && <span>{errors.confirmPassword.message}</span>}

        <select {...register("vehicleType", { required: true })}>
          <option value="">Select Vehicle Type</option>
          <option value="two-wheeler">Two Wheeler</option>
          <option value="four-wheeler">Four Wheeler</option>
        </select>
        {errors.vehicleType && <span>Vehicle type is required</span>}

        <button type="submit">Sign Up</button>
      </form>
    </>
  );
}

export default Signup;