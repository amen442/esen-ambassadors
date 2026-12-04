import Seo from "@/components/seo/Seo";
import Button from "@/components/buttons/Button";

export default function NotFoundPage() {
  return (
    <section className="container-wide grid min-h-[80svh] place-content-center pt-24 text-center">
      <Seo title="Lost in space" description="This page does not exist." />
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-6 text-mega font-medium">Lost in space.</h1>
      <p className="mx-auto mt-6 max-w-md text-ice/70">This coordinate doesn't lead anywhere. Let's bring you back to the portal.</p>
      <div className="mt-10 flex justify-center">
        <Button to="/" icon>Return to the universe</Button>
      </div>
    </section>
  );
}
