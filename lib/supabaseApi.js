import { supabase } from "./supabaseClient";

export const ensureProfile = async (profile) => {
  if (!profile?.email) return null;
  const { data: existing, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("email", profile.email)
    .single();

  if (existing && !error) return existing;

  const { data, error: insertError } = await supabase
    .from("profiles")
    .insert({
      email: profile.email,
      name: profile.name || "User",
      phone: profile.phone || null,
      provider: profile.provider || "email",
    })
    .select("*")
    .single();

  if (insertError) throw insertError;
  return data;
};

export const loadUserState = async (email) => {
  if (!email) return { user: null, settings: null, txns: [] };

  const { data: user } = await supabase
    .from("profiles")
    .select("*")
    .eq("email", email)
    .single();

  if (!user) return { user: null, settings: null, txns: [] };

  const { data: settings } = await supabase
    .from("settings")
    .select("*")
    .eq("user_id", user.id)
    .single();

  const { data: txns } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: false })
    .limit(500);

  return { user, settings: settings || null, txns: txns || [] };
};

export const saveUserSettings = async (userId, settings) => {
  if (!userId || !settings) return null;
  const payload = {
    user_id: userId,
    email_alerts: settings.emailAlerts,
    push_alerts: settings.pushAlerts,
    dark_mode: settings.darkMode,
    auto_categorize: settings.autoCategorize,
    currency: settings.currency,
  };
  const { data, error } = await supabase
    .from("settings")
    .upsert(payload, { onConflict: "user_id" })
    .select("*")
    .single();
  if (error) throw error;
  return data;
};

export const replaceUserTransactions = async (userId, txns = []) => {
  if (!userId) return;
  await supabase.from("transactions").delete().eq("user_id", userId);
  if (!txns.length) return;
  const payload = txns.map((t) => ({
    user_id: userId,
    merchant: t.merchant,
    category: t.category,
    amount: t.amount,
    type: t.type,
    date: t.date,
    payment_mode: t.paymentMode,
    upi_id: t.upiId || null,
    account_id: t.accountId || null,
    anomaly_score: t.anomalyScore || 0,
    ai_confidence: t.aiConfidence || 0,
    is_recurring: t.isRecurring || false,
    note: t.note || null,
    source: t.source || null,
  }));
  const { error } = await supabase.from("transactions").insert(payload);
  if (error) throw error;
};

export const appendTransaction = async (userId, txn) => {
  if (!userId || !txn) return;
  const payload = {
    user_id: userId,
    merchant: txn.merchant,
    category: txn.category,
    amount: txn.amount,
    type: txn.type,
    date: txn.date,
    payment_mode: txn.paymentMode,
    upi_id: txn.upiId || null,
    account_id: txn.accountId || null,
    anomaly_score: txn.anomalyScore || 0,
    ai_confidence: txn.aiConfidence || 0,
    is_recurring: txn.isRecurring || false,
    note: txn.note || null,
    source: txn.source || null,
  };
  const { error } = await supabase.from("transactions").insert(payload);
  if (error) throw error;
};
