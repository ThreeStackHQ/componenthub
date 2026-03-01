import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db, components, purchases, users, subscriptions, eq, and } from "@componenthub/db";
import { auth } from "@/lib/auth";
import { getStripe, PLANS } from "@/lib/stripe";

const CheckoutSchema = z.union([
  z.object({ component_id: z.string().uuid(), plan: z.undefined().optional() }),
  z.object({ plan: z.literal("pro"), component_id: z.undefined().optional() }),
]);

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// POST /api/checkout — create Stripe checkout session
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: unknown = await request.json();
    const parsed = CheckoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 422 }
      );
    }

    const data = parsed.data;
    const stripe = getStripe();

    // Pro subscription checkout
    if (data.plan === "pro") {
      // Get or create Stripe customer
      let stripeCustomerId: string | null = null;

      const [existingSub] = await db
        .select({ stripeCustomerId: subscriptions.stripeCustomerId })
        .from(subscriptions)
        .where(eq(subscriptions.userId, session.user.id))
        .limit(1);

      stripeCustomerId = existingSub?.stripeCustomerId ?? null;

      if (!stripeCustomerId) {
        const customer = await stripe.customers.create({
          email: session.user.email ?? undefined,
          name: session.user.name ?? undefined,
          metadata: { userId: session.user.id },
        });
        stripeCustomerId = customer.id;
      }

      const checkoutSession = await stripe.checkout.sessions.create({
        customer: stripeCustomerId,
        mode: "subscription",
        payment_method_types: ["card"],
        line_items: [{ price: PLANS.pro.priceId, quantity: 1 }],
        success_url: `${appUrl}/dashboard/purchases?success=1`,
        cancel_url: `${appUrl}/dashboard/purchases?canceled=1`,
        metadata: { userId: session.user.id, plan: "pro" },
      });

      return NextResponse.json({ url: checkoutSession.url });
    }

    // Individual component purchase
    const componentId = data.component_id!;
    const [component] = await db
      .select({
        id: components.id,
        title: components.title,
        priceCents: components.priceCents,
        isFree: components.isFree,
        status: components.status,
      })
      .from(components)
      .where(eq(components.id, componentId))
      .limit(1);

    if (!component || component.status !== "published") {
      return NextResponse.json({ error: "Component not found" }, { status: 404 });
    }

    // Check if already purchased
    const [existing] = await db
      .select()
      .from(purchases)
      .where(
        and(
          eq(purchases.buyerId, session.user.id),
          eq(purchases.componentId, componentId)
        )
      )
      .limit(1);

    if (existing) {
      return NextResponse.json({ success: true, message: "Already purchased" });
    }

    // Free component — create purchase record directly
    if (component.isFree || component.priceCents === 0) {
      await db.insert(purchases).values({
        buyerId: session.user.id,
        componentId,
        amountCents: 0,
      });
      return NextResponse.json({ success: true });
    }

    // Paid component — create Stripe checkout session
    const [user] = await db
      .select({ email: users.email, name: users.name })
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1);

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: user?.email ?? undefined,
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: component.title,
            },
            unit_amount: component.priceCents,
          },
          quantity: 1,
        },
      ],
      success_url: `${appUrl}/dashboard/purchases?success=1`,
      cancel_url: `${appUrl}/dashboard/purchases?canceled=1`,
      metadata: {
        userId: session.user.id,
        componentId,
      },
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (err: unknown) {
    console.error("POST /api/checkout error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
