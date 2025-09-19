import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

const applicationTables = {
  transactions: defineTable({
    userId: v.id("users"),
    amount: v.number(),
    type: v.union(v.literal("income"), v.literal("expense")),
    category: v.string(),
    description: v.string(),
    date: v.number(),
  }).index("by_user_and_date", ["userId", "date"]),

  assets: defineTable({
    userId: v.id("users"),
    name: v.string(),
    value: v.number(),
    type: v.string(),
    lastUpdated: v.number(),
  }).index("by_user", ["userId"]),

  liabilities: defineTable({
    userId: v.id("users"),
    name: v.string(),
    amount: v.number(),
    type: v.string(),
    lastUpdated: v.number(),
  }).index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
