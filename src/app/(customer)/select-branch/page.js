import { redirect } from "next/navigation";

export const metadata = {
  title: "Checkout | RoboPremium",
  description:
    "Proceed to checkout with the nearest branch selected automatically.",
};

export default function Page() {
  redirect("/checkout");
}
