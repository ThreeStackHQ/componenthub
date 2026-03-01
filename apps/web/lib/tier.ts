import { db, users, subscriptions, purchases, components, eq, and } from "@componenthub/db";

export type UserTier = "free" | "pro";

export async function getUserTier(userId: string): Promise<UserTier> {
  const [activeSub] = await db
    .select()
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.userId, userId),
        eq(subscriptions.status, "active"),
        eq(subscriptions.tier, "pro")
      )
    )
    .limit(1);

  return activeSub ? "pro" : "free";
}

export async function canDownload(
  userId: string,
  componentId: string
): Promise<boolean> {
  // Check if component is free
  const [component] = await db
    .select({ isFree: components.isFree })
    .from(components)
    .where(eq(components.id, componentId))
    .limit(1);

  if (!component) return false;
  if (component.isFree) return true;

  // Check if user has active pro subscription
  const tier = await getUserTier(userId);
  if (tier === "pro") return true;

  // Check if user has purchased this specific component
  const [purchase] = await db
    .select()
    .from(purchases)
    .where(
      and(
        eq(purchases.buyerId, userId),
        eq(purchases.componentId, componentId)
      )
    )
    .limit(1);

  return !!purchase;
}

export async function canCreateComponent(userId: string): Promise<boolean> {
  const [user] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) return false;
  return user.role === "seller" || user.role === "admin";
}
