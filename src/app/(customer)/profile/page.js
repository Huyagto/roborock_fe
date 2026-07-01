import ProfilePage from "@/features/customer/profile/ProfilePage";

export default async function Page({ searchParams }) {
  const params = await searchParams;
  return <ProfilePage redirectTo={params?.redirect || ""} />;
}
