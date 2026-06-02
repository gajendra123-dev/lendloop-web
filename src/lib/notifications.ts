import { supabase } from "./supabase";

type NotificationInput = {
  userId: string;
  title: string;
  message: string;
  type: string;
};

export async function createNotification({
  userId,
  title,
  message,
  type,
}: NotificationInput) {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!userId || !uuidPattern.test(userId)) {
    return null;
  }

  const { error } = await supabase.from("notifications").insert({
    user_id: userId,
    title,
    message,
    type,
  });

  return error;
}
