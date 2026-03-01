import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { db, purchases, subscriptions, components, eq, and, sql } from "@componenthub/db";
import { getStripe } from "@/lib/stripe";

export const config = {
  api: {
    bodyParser: false,
  },
};

// POST /api/stripe/webhook — handle Stripe events
export async function POST(request: NextRequest): Promise<NextResponse> {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET is not set");
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 }
    );
  }

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const stripe = getStripe();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Webhook signature verification failed:", message);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const metadata = session.metadata ?? {};

        if (session.mode === "payment" && metadata.componentId && metadata.userId) {
          // Individual component purchase
          const componentId = metadata.componentId;
          const userId = metadata.userId;
          const amountCents = session.amount_total ?? 0;
          const paymentIntentId =
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : session.payment_intent?.id ?? null;

          // Upsert purchase (idempotent)
          await db
            .insert(purchases)
            .values({
              buyerId: userId,
              componentId,
              stripePaymentIntentId: paymentIntentId,
              amountCents,
            })
            .onConflictDoNothing();

          // Increment purchases count
          await db
            .update(components)
            .set({ purchasesCount: sql`${components.purchasesCount} + 1` })
            .where(eq(components.id, componentId));
        } else if (session.mode === "subscription" && metadata.userId) {
          // Pro subscription created via checkout — handled by subscription events
          // Just ensure the customer ID is saved
          const customerId =
            typeof session.customer === "string"
              ? session.customer
              : session.customer?.id ?? null;

          if (customerId) {
            await db
              .insert(subscriptions)
              .values({
                userId: metadata.userId,
                tier: "pro",
                status: "active",
                stripeCustomerId: customerId,
              })
              .onConflictDoNothing();
          }
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId =
          typeof subscription.customer === "string"
            ? subscription.customer
            : subscription.customer.id;

        const priceId = subscription.items.data[0]?.price.id ?? null;
        const currentPeriodEnd = new Date(
          (subscription as unknown as { current_period_end: number }).current_period_end * 1000
        );
        const status = mapStripeStatus(subscription.status);

        await db
          .insert(subscriptions)
          .values({
            userId: subscription.metadata?.userId ?? "",
            tier: "pro",
            status,
            stripeCustomerId: customerId,
            stripeSubscriptionId: subscription.id,
            stripePriceId: priceId,
            currentPeriodEnd,
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
          })
          .onConflictDoNothing();

        // Try to update existing subscription by stripe ID
        await db
          .update(subscriptions)
          .set({
            status,
            stripePriceId: priceId,
            currentPeriodEnd,
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.stripeSubscriptionId, subscription.id));
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;

        await db
          .update(subscriptions)
          .set({ status: "canceled", updatedAt: new Date() })
          .where(eq(subscriptions.stripeSubscriptionId, subscription.id));
        break;
      }

      default:
        // Unhandled event
        break;
    }

    return NextResponse.json({ received: true });
  } catch (err: unknown) {
    console.error("Webhook handler error:", err);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}

function mapStripeStatus(
  status: Stripe.Subscription["status"]
): "active" | "canceled" | "past_due" {
  switch (status) {
    case "active":
    case "trialing":
      return "active";
    case "canceled":
    case "unpaid":
    case "incomplete_expired":
      return "canceled";
    case "past_due":
    case "incomplete":
    default:
      return "past_due";
  }
}
