import SignUpForm from "../sign-up-form";

// Authentication requires request-time data.
export const instant = false;

export default function SignUpPage() {
  return <SignUpForm />;
}