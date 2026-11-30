
'use server';

import { getUser, updateUser } from './user.actions';
import webpush, { type PushSubscription } from 'web-push';

interface NotificationPayload {
  userId: string;
  title: string;
  body: string;
  url?: string;
}

const vapidPublicKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
const vapidKeysAreValid = Boolean(
  vapidPublicKey &&
  vapidPrivateKey &&
  Buffer.from(vapidPublicKey, 'base64url').length === 65 &&
  Buffer.from(vapidPrivateKey, 'base64url').length === 32,
);

if (vapidKeysAreValid && vapidPublicKey && vapidPrivateKey) {
  webpush.setVapidDetails(
    'mailto:contact@campusconnect.com',
    vapidPublicKey,
    vapidPrivateKey
  );
} else {
  console.warn('VAPID keys are missing or invalid. Push notifications are disabled; the rest of the app can still run.');
}

export async function sendPushNotification(payload: NotificationPayload): Promise<void> {
  const user = await getUser(payload.userId);

  if (!user) {
    console.log(`[Push Notification] User ${payload.userId} not found in database.`);
    return;
  }

  if (!user.pushSubscription) {
    console.log(`[Push Notification] User ${payload.userId} has not enabled push notifications. Subscription is missing.`);
    return;
  }
  
  if (!vapidKeysAreValid) {
      console.warn("[Push Notification] VAPID keys are missing or invalid. Run 'npx web-push generate-vapid-keys' and add the matching pair to .env.local.");
      return;
  }

  const subscription = user.pushSubscription as unknown as PushSubscription;

  const notificationData = JSON.stringify({
    title: payload.title,
    body: payload.body,
    icon: '/icon-192x192.png',
    data: {
      url: payload.url || '/feed', 
    },
  });

  try {
    await webpush.sendNotification(subscription, notificationData);
    console.log(`[Push Notification] Successfully sent notification to user ${payload.userId}: "${payload.title}"`);
  } catch (error: any) {
    console.error('[Push Notification] Error sending notification:', {
      userId: payload.userId,
      statusCode: error.statusCode,
      message: error.message,
      body: error.body
    });
    
    // If the subscription is gone or invalid (404 or 410), remove it from the database
    if (error.statusCode === 404 || error.statusCode === 410) {
      console.log(`[Push Notification] Subscription expired for user ${payload.userId}. Removing from database.`);
      await updateUser(user.uid, { pushSubscription: undefined });
    }
  }
}
