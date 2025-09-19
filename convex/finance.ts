import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const addTransaction = mutation({
  args: {
    amount: v.number(),
    type: v.union(v.literal("income"), v.literal("expense")),
    category: v.string(),
    description: v.string(),
    date: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    
    return await ctx.db.insert("transactions", {
      userId,
      ...args,
    });
  },
});

export const addAsset = mutation({
  args: {
    name: v.string(),
    value: v.number(),
    type: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    
    return await ctx.db.insert("assets", {
      userId,
      ...args,
      lastUpdated: Date.now(),
    });
  },
});

export const addLiability = mutation({
  args: {
    name: v.string(),
    amount: v.number(),
    type: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    
    return await ctx.db.insert("liabilities", {
      userId,
      ...args,
      lastUpdated: Date.now(),
    });
  },
});

export const getTransactions = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    
    return await ctx.db
      .query("transactions")
      .withIndex("by_user_and_date", q => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const getNetWorthData = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    
    const assets = await ctx.db
      .query("assets")
      .withIndex("by_user", q => q.eq("userId", userId))
      .collect();
      
    const liabilities = await ctx.db
      .query("liabilities")
      .withIndex("by_user", q => q.eq("userId", userId))
      .collect();
      
    const totalAssets = assets.reduce((sum, asset) => sum + asset.value, 0);
    const totalLiabilities = liabilities.reduce((sum, liability) => sum + liability.amount, 0);
    
    return {
      assets,
      liabilities,
      netWorth: totalAssets - totalLiabilities
    };
  },
});
