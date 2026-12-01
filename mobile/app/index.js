import { Redirect } from "expo-router";

// The dashboard remains browsable without a session because the existing film APIs
// are public; the Login screen is available from the profile action.
export default function Index() {
  return <Redirect href="/dashboard" />;
}
