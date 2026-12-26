import { store } from "@/server/store";
import { CartPage } from "@/features/cart/cart-page";
export const metadata = { title: "Keranjang belanja" };
export default async function Page() {
  const s = await store.read();
  return (
    <div className="container page-space">
      <CartPage settings={s.settings} />
    </div>
  );
}
