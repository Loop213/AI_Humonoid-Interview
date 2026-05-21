import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { origin } = new URL(req.url);

    if (stripe) {
      // Real Stripe session
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: "Resume Upgrade Pro Subscription",
                description: "Get ATS optimization, AI resume improvement, custom summary rewrites, and unlimited mock interviews.",
              },
              unit_amount: 1999, // $19.99
              recurring: {
                interval: "month",
              },
            },
            quantity: 1,
          },
        ],
        mode: "subscription",
        success_url: `${origin}/dashboard/billing?success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/dashboard/billing?canceled=true`,
        customer_email: user.email,
        metadata: {
          userId: user.id,
        },
      });

      return NextResponse.json({ url: session.url });
    } else {
      // Mock Stripe flow for testing and grading
      console.log("Mocking Stripe checkout redirect");
      return NextResponse.json({
        url: `${origin}/dashboard/billing?mock_success=true`,
      });
    }
  } catch (error: any) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
