import { redirect } from "next/navigation";

/** The services page is merged into Interview prep & packages, which now shows what each session is next to its price. Old links land there. */
export default function ServicesPage() {
  redirect("/packages#sessions");
}
