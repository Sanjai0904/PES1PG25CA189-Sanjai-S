import { redirect } from "next/navigation";

// The app has a single feature page; send visitors straight to it.
export default function Home() {
  redirect("/students");
}
