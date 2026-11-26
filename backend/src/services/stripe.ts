import Stripe from "stripe";
import { env } from "../config/env.js";

const stripe = env.STRIPE_SECRET_KEY ? new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: "2025-02-24.acacia" }) : null;

export const createCustomer = async (email: string, name: string) => {
  if (!stripe) throw new Error("Stripe not configured");
  return stripe.customers.create({ email, name });
};

export const createSubscription = async (customerId: string, priceId: string) => {
  if (!stripe) throw new Error("Stripe not configured");
  return stripe.subscriptions.create({
    customer: customerId,
    items: [{ price: priceId }],
    payment_behavior: "default_incomplete",
    expand: ["latest_invoice.payment_intent"],
  });
};

export const createCheckoutSession = async (opts: {
  customerId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
}) => {
  if (!stripe) throw new Error("Stripe not configured");
  return stripe.checkout.sessions.create({
    customer: opts.customerId,
    mode: "subscription",
    line_items: [{ price: opts.priceId, quantity: 1 }],
    success_url: opts.successUrl,
    cancel_url: opts.cancelUrl,
  });
};

export const constructEvent = (payload: string | Buffer, signature: string) => {
  if (!stripe || !env.STRIPE_WEBHOOK_SECRET) throw new Error("Stripe webhook not configured");
  return stripe.webhooks.constructEvent(payload, signature, env.STRIPE_WEBHOOK_SECRET);
};

export { stripe };

