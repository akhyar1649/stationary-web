import { store } from "@/server/store";
import { Header, Footer, PromoBanner, DemoStrip } from "@/components/storefront";
export const dynamic = "force-dynamic";
export default async function Layout({ children }: { children: React.ReactNode }) {
  const s = await store.read();
  return (
    <>
      <DemoStrip />
      <div className="store-sticky">
        <Header name={s.settings.name} />
        <PromoBanner
          promos={s.promos.filter((p) => !p.validUntil)}
          serverTime={new Date().toISOString()}
        />
      </div>
      <main id="main">{children}</main>
      <Footer settings={s.settings} />
    </>
  );
}
