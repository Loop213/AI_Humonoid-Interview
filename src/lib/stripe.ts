import Stripe from "stripe";

const apiKey = process.env.STRIPE_SECRET_KEY;

export const stripe = apiKey
  ? new Stripe(apiKey, {
      apiVersion: "2026-04-22.dahlia" as any, // matches type versions in dependencies
    })
  : null;

if (!stripe) {
  console.warn("⚠️ STRIPE_SECRET_KEY is not defined. The app will run in MOCK STRIPE MODE.");
}
