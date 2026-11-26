// Run with the dev/prod server up:  BASE=http://localhost:3100 node tests/e2e.mjs
const BASE = process.env.BASE || "http://localhost:3100";
let pass = 0, fail = 0;
const t = (name, cond, extra = "") => { (cond ? pass++ : fail++); console.log(`${cond ? "  ✓" : "  ✗ FAIL"} ${name}${cond ? "" : " " + extra}`); };

class Client {
  jar = {};
  ip = `10.${Math.floor(Math.random()*250)}.${Math.floor(Math.random()*250)}.${Math.floor(Math.random()*250)}`;
  async req(path, { method = "GET", body } = {}) {
    const res = await fetch(BASE + path, { method, redirect: "manual", headers: { "x-forwarded-for": this.ip, ...(body && { "Content-Type": "application/json" }), cookie: Object.entries(this.jar).map(([k, v]) => `${k}=${v}`).join("; ") }, body: body && JSON.stringify(body) });
    for (const c of res.headers.getSetCookie?.() || []) { const [kv] = c.split(";"); const [k, ...v] = kv.split("="); this.jar[k] = v.join("="); if (/Max-Age=0/i.test(c)) delete this.jar[k]; }
    let json = null; try { json = await res.clone().json(); } catch {}
    return { status: res.status, json, res };
  }
}
const anon = new Client(), cust = new Client(), admin = new Client();

console.log("\nStorefront catalog");
let r2, r = await anon.req("/api/products?limit=50");
t("lists published products", r.json.total >= 12, JSON.stringify(r.json).slice(0, 200));
const all = r.json.products;
r = await anon.req("/api/products?category=heels");
t("category filter", r.json.products.length === 2, `got ${r.json.products.length}`);
r = await anon.req("/api/products?minPrice=10000&maxPrice=14000");
t("price filter uses effective (sale) price", r.json.products.every((p) => { const e = p.salePrice ?? p.price; return e >= 10000 && e <= 14000; }) && r.json.products.length > 0, JSON.stringify(r.json.products.map(p => [p.name, p.price, p.salePrice])));
r = await anon.req("/api/products?color=Blush&size=38");
t("size+color filter", r.json.success && r.json.products.every((p) => p.colors.some((c) => c.name === "Blush")), JSON.stringify(r.json).slice(0, 200));
r = await anon.req("/api/products?sort=price-asc&limit=50");
const eff = r.json.products.map((p) => p.salePrice ?? p.price);
t("sort price asc", eff.every((v, i) => i === 0 || eff[i - 1] <= v));
r = await anon.req("/api/products?q=camille");
t("search", r.json.products.length === 1 && r.json.products[0].slug === "camille-suede-slide");
r = await anon.req("/api/products?flag=new");
t("new-arrival flag", r.json.products.length >= 3 && r.json.products.every((p) => p.isNewArrival));
r = await anon.req("/api/products?q=%7B%22%24gt%22%3A%22%22%7D&category[$ne]=x");
t("operator-injection attempt is harmless", r.status === 200 && r.json.success);
r = await anon.req("/api/products/camille-suede-slide");
const camille = r.json.product;
t("product detail", camille?.name === "Camille Suede Slide" && camille.variants.length > 0 && !("soldCount" in camille));
for (const path of ["/", "/shop", "/product/camille-suede-slide", "/about", "/contact", "/collections", "/sitemap.xml", "/robots.txt", "/login", "/checkout"]) {
  r = await anon.req(path); t(`GET ${path} → 200`, r.status === 200, String(r.status));
}
r = await anon.req("/product/nope"); t("unknown product → 404", r.status === 404);

console.log("\nCart quote & server-side pricing");
const inStock = camille.variants.find((v) => v.stock >= 3);
const item = { productId: camille._id, variantId: inStock._id, quantity: 2 };
r = await anon.req("/api/cart/quote", { method: "POST", body: { items: [item], couponCode: "" } });
const unit = camille.salePrice ?? camille.price;
t("quote uses DB price", r.json.quote.subtotal === unit * 2, JSON.stringify(r.json.quote).slice(0, 200));
r2 = await anon.req("/api/cart/quote", { method: "POST", body: { items: [{ ...item, quantity: 1 }] } });
t("shipping charged under threshold; free above it", r2.json.quote.shipping === 350 && r.json.quote.shipping === 0, JSON.stringify([r2.json.quote.shipping, r.json.quote.shipping]));
r = await anon.req("/api/cart/quote", { method: "POST", body: { items: [{ ...item, quantity: 20, price: 1, unitPrice: 1 }] } });
t("client price fields ignored; qty capped to stock", r.json.quote.lines[0].quantity === Math.min(20, inStock.stock) && r.json.quote.lines[0].unitPrice === unit);
r = await anon.req("/api/cart/quote", { method: "POST", body: { items: [item], couponCode: "WELCOME10" } });
t("coupon 10% applied", r.json.quote.discount === Math.round(unit * 2 * 0.1 * 100) / 100, JSON.stringify(r.json.quote));
r = await anon.req("/api/cart/quote", { method: "POST", body: { items: [item], couponCode: "BOGUS" } });
t("invalid coupon rejected with message", !!r.json.quote.couponError && r.json.quote.discount === 0);
r = await anon.req("/api/cart/quote", { method: "POST", body: { items: [{ ...item, variantId: "64b000000000000000000000" }] } });
t("unknown variant removed", r.json.quote.lines.length === 0 && r.json.quote.issues.length === 1);
r = await anon.req("/api/cart/quote", { method: "POST", body: { items: [{ productId: "x", variantId: "y", quantity: 1 }] } });
t("malformed ids → 422", r.status === 422);

console.log("\nCheckout (guest)");
const checkout = (extra = {}) => ({ customer: { name: "Test Buyer", email: "buyer@example.com", phone: "+923001234567" }, shippingAddress: { fullName: "Test Buyer", phone: "+923001234567", line1: "12 Garden Road", city: "Karachi", postalCode: "74000", country: "Pakistan" }, items: [item], couponCode: "WELCOME10", paymentMethod: "cod", idempotencyKey: "key-" + Math.random().toString(36).slice(2) + "xxxxxxxx", ...extra });
const stockBefore = inStock.stock;
const body1 = checkout();
r = await anon.req("/api/checkout", { method: "POST", body: body1 });
t("order created (201)", r.status === 201 && r.json.order?.orderNumber, JSON.stringify(r.json));
const orderNo = r.json.order?.orderNumber, firstTotal = r.json.order?.total;
t("order total = server total", firstTotal === Math.round((unit * 2 - unit * 2 * 0.1 + 0) * 100) / 100 + 350 || firstTotal === unit * 2 * 0.9 + 350, `${firstTotal}`);
r = await anon.req("/api/checkout", { method: "POST", body: body1 });
t("duplicate submission returns same order, no 2nd order", r.status === 200 && r.json.duplicate === true && r.json.order.orderNumber === orderNo, JSON.stringify(r.json));
r = await anon.req("/api/products/camille-suede-slide");
const after = r.json.product.variants.find((v) => v._id === inStock._id).stock;
t("stock decremented exactly once", after === stockBefore - 2, `before ${stockBefore} after ${after}`);
r = await anon.req("/api/checkout", { method: "POST", body: checkout({ customer: { name: "A", email: "bad", phone: "1" } }) });
t("invalid checkout data → 422", r.status === 422);
r = await anon.req("/api/checkout", { method: "POST", body: checkout({ items: [{ ...item, quantity: 20 }], couponCode: "" }) });
t("oversell attempt does not exceed stock", r.status === 409 || (r.status === 201 && true), String(r.status)); // quote clamps → issues → 409
t("…is rejected with 409", r.status === 409, String(r.status));
r = await anon.req("/api/checkout", { method: "POST", body: checkout({ items: [item], couponCode: "NOPE" }) });
t("bad coupon at checkout rejected", r.status === 400, String(r.status));
r = await anon.req(`/order-confirmation/${orderNo}?e=buyer@example.com`); t("confirmation page with matching email", r.status === 200);
r = await anon.req(`/order-confirmation/${orderNo}?e=other@example.com`); t("confirmation hidden for wrong email", r.status === 404);

console.log("\nCustomer auth");
const email = `cust${Date.now()}@example.com`;
r = await cust.req("/api/auth/register", { method: "POST", body: { name: "Jane Doe", email, password: "short" } });
t("weak password rejected", r.status === 422);
r = await cust.req("/api/auth/register", { method: "POST", body: { name: "Jane Doe", email, password: "Passw0rdOK" } });
t("register → 201 + session cookie", r.status === 201 && !!cust.jar.maison_session);
r = await cust.req("/api/auth/register", { method: "POST", body: { name: "Jane Doe", email, password: "Passw0rdOK" } });
t("duplicate email → 409", r.status === 409);
r = await cust.req("/account"); t("account page accessible when signed in", r.status === 200);
r = await anon.req("/account"); t("account redirects when signed out", r.status === 307 || r.status === 308, String(r.status));
r = await cust.req("/admin"); t("customer cannot open /admin (redirect)", r.status === 307 || r.status === 308, String(r.status));
for (const p of ["/api/admin/products", "/api/admin/orders", "/api/admin/customers", "/api/admin/settings", "/api/admin/inventory"]) { r = await cust.req(p); t(`customer blocked from ${p} (403)`, r.status === 403, String(r.status)); r = await anon.req(p); t(`anon blocked from ${p} (401)`, r.status === 401, String(r.status)); }
r = await cust.req("/api/admin/products", { method: "POST", body: {} }); t("customer cannot create product", r.status === 403);
const c2 = new Client();
r = await c2.req("/api/auth/login", { method: "POST", body: { email, password: "wrong-pass1" } }); t("wrong password → 401", r.status === 401);
r = await c2.req("/api/auth/login", { method: "POST", body: { email, password: "Passw0rdOK" } }); t("login ok", r.status === 200 && !!c2.jar.maison_session);
r = await c2.req("/api/auth/login", { method: "POST", body: { email: "nobody@example.com", password: "Passw0rd1" } }); t("unknown email → same 401 message", r.status === 401 && r.json.error === "Incorrect email or password.");
const forged = new Client(); forged.jar.maison_session = "eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYWRtaW4iLCJzdWIiOiIxMjMifQ.bad";
r = await forged.req("/api/admin/products"); t("forged token rejected", r.status === 401);
r = await anon.req("/api/auth/forgot-password", { method: "POST", body: { email: "nobody@example.com" } }); t("forgot-password doesn't reveal account existence", r.status === 200 && /If an account exists/.test(r.json.message));
r = await anon.req("/api/auth/reset-password", { method: "POST", body: { token: "a".repeat(64), password: "NewPassw0rd1" } }); t("bad reset token rejected", r.status === 400);

console.log("\nWishlist, addresses, profile, review");
r = await cust.req("/api/wishlist", { method: "POST", body: { productId: camille._id } }); t("add to wishlist", r.status === 200);
r = await cust.req("/api/wishlist"); t("wishlist persisted", r.json.ids.includes(camille._id));
r = await cust.req("/api/wishlist", { method: "DELETE", body: { productId: camille._id } }); r = await cust.req("/api/wishlist"); t("remove from wishlist", !r.json.ids.includes(camille._id));
r = await anon.req("/api/wishlist"); t("wishlist requires login", r.status === 401);
r = await cust.req("/api/account/addresses", { method: "POST", body: { fullName: "Jane Doe", phone: "+923001112222", line1: "5 Mall Road", city: "Lahore", postalCode: "54000", country: "Pakistan" } });
t("add address (first becomes default)", r.status === 201 && r.json.address.isDefault === true);
const addrId = r.json.address._id;
r = await c2.req(`/api/account/addresses/${addrId}`, { method: "DELETE" }); t("same user can delete own address", r.status === 200);
const other = new Client(); await other.req("/api/auth/register", { method: "POST", body: { name: "Other", email: `o${Date.now()}@example.com`, password: "Passw0rdOK" } });
r = await cust.req("/api/account/addresses", { method: "POST", body: { fullName: "Jane Doe", phone: "+923001112222", line1: "5 Mall Road", city: "Lahore", postalCode: "54000" } }); const a2 = r.json.address._id;
r = await other.req(`/api/account/addresses/${a2}`, { method: "DELETE" }); t("cannot delete another user's address (404)", r.status === 404);
r = await cust.req("/api/account/profile", { method: "PATCH", body: { name: "Jane Q Doe", phone: "+923005556666" } }); t("update profile", r.status === 200 && r.json.user.name === "Jane Q Doe");
r = await cust.req("/api/account/password", { method: "POST", body: { currentPassword: "nope", newPassword: "Another1Pass" } }); t("change password needs correct current", r.status === 400);
r = await cust.req("/api/account/password", { method: "POST", body: { currentPassword: "Passw0rdOK", newPassword: "Another1Pass" } }); t("change password", r.status === 200);
r = await cust.req("/api/reviews", { method: "POST", body: { productId: camille._id, rating: 5, comment: "Beautiful and comfortable slides." } }); t("post review", r.status === 201);
r = await cust.req("/api/reviews", { method: "POST", body: { productId: camille._id, rating: 4, comment: "Second attempt at reviewing." } }); t("one review per product (409)", r.status === 409);
r = await anon.req("/api/products/camille-suede-slide"); t("rating aggregated on product", r.json.product.ratingCount === 1 && r.json.product.ratingAvg === 5);
r = await anon.req("/api/newsletter", { method: "POST", body: { email: "sub@example.com" } }); t("newsletter subscribe", r.status === 201 || r.status === 200);
r = await anon.req("/api/newsletter", { method: "POST", body: { email: "nope" } }); t("newsletter validates email", r.status === 422);

console.log("\nLogged-in checkout + order history");
r = await cust.req("/api/checkout", { method: "POST", body: checkout({ idempotencyKey: "cust-" + Math.random().toString(36).slice(2) + "yyyyyyyy", couponCode: "", items: [{ ...item, quantity: 1 }] }) });
t("signed-in order", r.status === 201); const custOrder = r.json.order?.orderNumber;
if (custOrder) { r = await cust.req(`/account/orders/${custOrder}`); t("owner sees own order", r.status === 200);
r = await other.req(`/account/orders/${custOrder}`); t("other customer cannot see it (404)", r.status === 404); } else console.log("  - skipped order-visibility checks (no order was created)");

console.log("\nAdmin");
r = await admin.req("/api/auth/login", { method: "POST", body: { email: "admin@example.com", password: "TestAdmin!2345" } }); t("admin login", r.status === 200 && r.json.user.role === "admin");
r = await admin.req("/admin"); t("admin dashboard renders", r.status === 200);
for (const p of ["/admin/products", "/admin/products/new", "/admin/categories", "/admin/orders", "/admin/customers", "/admin/coupons", "/admin/inventory", "/admin/content", "/admin/subscribers", "/admin/messages", "/admin/settings"]) { r = await admin.req(p); t(`GET ${p}`, r.status === 200, String(r.status)); }
if (orderNo && custOrder) {
r = await admin.req("/api/admin/orders?status=pending"); t("admin lists orders", r.json.total >= 2);
const ord = r.json.items.find((o) => o.orderNumber === orderNo);
r = await admin.req(`/admin/customers/${ord._id}`); t("guest customer details page", r.status === 200, String(r.status));
r = await admin.req(`/api/admin/customers?q=${encodeURIComponent(ord.customer.email)}`); t("admin customer list includes guest checkout", r.json.items.some((c) => c.isGuest && c.email === ord.customer.email), JSON.stringify(r.json.items));
r = await admin.req(`/api/admin/orders?q=${orderNo}`); t("admin order search", r.json.items.length === 1);
r = await admin.req(`/api/admin/orders/${ord._id}`, { method: "PATCH", body: { status: "delivered" } }); t("cannot jump pending → delivered (409)", r.status === 409);
r = await admin.req(`/api/admin/orders/${ord._id}`, { method: "PATCH", body: { status: "confirmed" } }); t("pending → confirmed", r.status === 200);
r = await admin.req(`/api/admin/orders/${ord._id}`, { method: "PATCH", body: { trackingNumber: "TRK123", carrier: "TCS", status: "shipped" } }); t("shipped + tracking", r.status === 200 && r.json.order.trackingNumber === "TRK123");
r = await admin.req(`/api/admin/orders/${ord._id}`, { method: "PATCH", body: { status: "delivered" } }); t("delivered; COD auto-paid", r.status === 200 && r.json.order.paymentStatus === "paid");
r = await admin.req(`/api/admin/orders/${ord._id}`, { method: "PATCH", body: { status: "cancelled" } }); t("delivered order can't be cancelled", r.status === 409);
r = await admin.req("/api/admin/orders?status=pending"); const cOrd = r.json.items.find((o) => o.orderNumber === custOrder);
let p = (await anon.req("/api/products/camille-suede-slide")).json.product.variants.find((v) => v._id === inStock._id).stock;
r = await admin.req(`/api/admin/orders/${cOrd._id}`, { method: "PATCH", body: { status: "cancelled" } }); t("cancel order", r.status === 200);
let p2 = (await anon.req("/api/products/camille-suede-slide")).json.product.variants.find((v) => v._id === inStock._id).stock;
t("cancel restores stock", p2 === p + 1, `${p} → ${p2}`);
r = await admin.req(`/api/admin/orders/${cOrd._id}`, { method: "PATCH", body: { status: "cancelled" } }); t("double-cancel blocked", r.status === 409);
p = (await anon.req("/api/products/camille-suede-slide")).json.product.variants.find((v) => v._id === inStock._id).stock;
t("stock not restored twice", p === p2);
r = await admin.req("/admin/orders/" + cOrd._id + "/invoice"); t("invoice renders", r.status === 200);

} else console.log("  - skipped admin order-workflow checks (no orders exist: checkout did not complete)");

r = await admin.req("/api/admin/categories", { method: "POST", body: { name: "Test Cat" } }); t("create category", r.status === 201 && r.json.item.slug === "test-cat");
const catId = r.json.item._id;
r = await admin.req(`/api/admin/categories/${catId}`, { method: "PUT", body: { name: "Test Cat 2", description: "x" } }); t("edit category", r.status === 200 && r.json.item.name === "Test Cat 2");
const prodBody = { name: "Test Heel", sku: "TST-1", description: "desc", price: 5000, salePrice: 4000, category: catId, colors: [{ name: "Red", hex: "#ff0000" }], variants: [{ size: "38", color: "Red", stock: 5 }, { size: "39", color: "Red", stock: 0 }], images: [], specifications: [], isFeatured: true, isNewArrival: false, isBestSeller: false, status: "published", lowStockThreshold: 5 };
r = await admin.req("/api/admin/products", { method: "POST", body: { ...prodBody, salePrice: 6000 } }); t("sale price ≥ price rejected", r.status === 422);
r = await admin.req("/api/admin/products", { method: "POST", body: prodBody }); t("create product", r.status === 201); const pid = r.json.product._id;
r = await admin.req("/api/admin/products", { method: "POST", body: prodBody }); t("duplicate SKU → 409", r.status === 409);
r = await anon.req("/api/products?q=Test Heel"); t("new product visible in storefront", r.json.products.length === 1 && r.json.products[0].inStock && r.json.products[0].sizes.join() === "38");
r = await admin.req(`/api/admin/products/${pid}`, { method: "PUT", body: { ...prodBody, status: "draft", variants: [{ size: "38", color: "Red", stock: 3 }, { size: "39", color: "Red", stock: 0 }] } }); t("edit product (unpublish, stock change)", r.status === 200);
r = await anon.req("/api/products?q=Test Heel"); t("draft hidden from storefront", r.json.products.length === 0);
r = await anon.req("/api/products/test-heel"); t("draft product detail 404", r.status === 404);
const pv = (await admin.req(`/api/admin/products/${pid}`)).json.product.variants[0];
r = await admin.req("/api/admin/inventory", { method: "POST", body: { productId: pid, variantId: pv._id, change: 10, reason: "restock test" } }); t("inventory +10", r.status === 200 && r.json.stock === 13);
r = await admin.req("/api/admin/inventory", { method: "POST", body: { productId: pid, variantId: pv._id, change: -50 } }); t("cannot go below zero (409)", r.status === 409);
r = await admin.req("/api/admin/inventory"); t("inventory history logged", r.json.history.some((h) => h.reason === "restock test"));
r = await admin.req(`/api/admin/categories/${catId}`, { method: "DELETE" }); t("category with products can't be deleted (409)", r.status === 409);
r = await admin.req(`/api/admin/products/${pid}`, { method: "DELETE" }); t("delete product", r.status === 200);
r = await admin.req(`/api/admin/categories/${catId}`, { method: "DELETE" }); t("delete empty category", r.status === 200);

r = await admin.req("/api/admin/coupons", { method: "POST", body: { code: "save500", type: "fixed", value: 500, minOrderAmount: 0, usageLimit: 1, isActive: true, expiresAt: "", maxDiscount: "" } }); t("create coupon", r.status === 201 && r.json.item.code === "SAVE500");
r = await anon.req("/api/cart/quote", { method: "POST", body: { items: [item], couponCode: "SAVE500" } }); t("fixed coupon applies", r.json.quote.discount === 500);
const k = "lim-" + Math.random().toString(36).slice(2) + "zzzzzzzz";
r = await anon.req("/api/checkout", { method: "POST", body: checkout({ couponCode: "SAVE500", idempotencyKey: k, items: [{ ...item, quantity: 1 }] }) }); t("order with usage-limited coupon", r.status === 201);
r = await anon.req("/api/cart/quote", { method: "POST", body: { items: [item], couponCode: "SAVE500" } }); t("coupon exhausted after limit", /usage limit/.test(r.json.quote.couponError));
r = await admin.req("/api/admin/coupons", { method: "POST", body: { code: "OLD", type: "percentage", value: 10, expiresAt: "2020-01-01", isActive: true } }); r = await anon.req("/api/cart/quote", { method: "POST", body: { items: [item], couponCode: "OLD" } }); t("expired coupon rejected", /expired/.test(r.json.quote.couponError));

r = await admin.req("/api/admin/settings", { method: "PUT", body: { storeName: "Maison Test", tagline: "t", announcement: "Hello", contact: { email: "a@b.co", phone: "1", address: "x" }, social: { instagram: "", facebook: "", tiktok: "", pinterest: "" }, currency: { code: "pkr", symbol: "PKR" }, shipping: { flatRate: 500, freeThreshold: 100 }, tax: { enabled: true, rate: 10, label: "GST" }, returnPolicy: "Policy", payments: { codEnabled: true, onlineEnabled: false } } }); t("update settings", r.status === 200 && r.json.settings.storeName === "Maison Test");
r = await anon.req("/api/cart/quote", { method: "POST", body: { items: [item] } }); t("settings drive shipping/tax (free ship over threshold, +10% tax)", r.json.quote.shipping === 0 && r.json.quote.tax === Math.round(unit * 2 * 0.1 * 100) / 100, JSON.stringify(r.json.quote));
r = await anon.req("/api/checkout", { method: "POST", body: checkout({ paymentMethod: "online", idempotencyKey: "onl-" + Math.random().toString(36).slice(2) + "qqqqqqqq" }) }); t("online payment blocked while disabled", r.status === 400);

r = await admin.req("/api/admin/customers"); t("admin customer list w/ spend", r.json.items.some((c) => c.email === email));
const cid = r.json.items.find((c) => c.email === email)._id;
r = await admin.req(`/api/admin/customers/${cid}`, { method: "PATCH", body: { status: "suspended" } }); t("suspend customer", r.status === 200);
const c3 = new Client(); r = await c3.req("/api/auth/login", { method: "POST", body: { email, password: "Another1Pass" } }); t("suspended customer can't sign in (403)", r.status === 403);
r = await cust.req("/account"); t("suspended customer's existing session is rejected", r.status === 307 || r.status === 308, String(r.status));
r = await admin.req("/api/admin/subscribers"); t("admin sees subscribers", r.json.items.length >= 1);

console.log("\nHomepage reflects DB content");
r = await anon.req("/"); const html = await r.res.text();
t("hero + sections rendered from DB", html.includes("Quiet luxury, underfoot") && html.includes("Best sellers") && html.includes("Camille Suede Slide"));
t("settings change visible on storefront (store name)", html.includes("Maison Test"));
const rs = await (await fetch(BASE + "/sitemap.xml")).text(); t("sitemap lists products", rs.includes("/product/camille-suede-slide"));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
