import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { NotFoundView } from "@/components/shared/not-found-view";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main>
        <NotFoundView />
      </main>
      <Footer />
    </>
  );
}
