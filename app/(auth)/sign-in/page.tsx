import SignInForm from "../sign-in-form";

// Authentication requires request-time data.
export const instant = false;

export default function SignInPage() {
  return <SignInForm />;
}