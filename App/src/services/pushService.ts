import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { supabase } from '../lib/supabase';

const EAS_PROJECT_ID = '0fb75ebf-14b4-46c7-a755-270db49c5c31';

/**
 * Requests push notification permissions and saves the Expo push token
 * to Supabase in the respective user table (`drivers` or `parents`).
 */
export const registerPushToken = async (
  userId: string,
  role: 'driver' | 'parent'
): Promise<string | null> => {
  if (Platform.OS === 'web') return null;

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Push notification permission was not granted');
      return null;
    }

    const tokenResponse = await Notifications.getExpoPushTokenAsync({
      projectId: EAS_PROJECT_ID,
    });

    const pushToken = tokenResponse?.data;
    if (!pushToken) return null;

    // Persist push token to Supabase for the user
    const table = role === 'driver' ? 'drivers' : 'parents';
    const { error } = await supabase
      .from(table)
      .update({ push_token: pushToken })
      .eq('id', userId);

    if (error) {
      // If column push_token does not exist or user record not found, log gracefully
      console.warn(`Could not save push_token to ${table}:`, error.message);
    }

    return pushToken;
  } catch (err) {
    console.warn('registerPushToken error:', err);
    return null;
  }
};

/**
 * Sends a high-priority push notification to the callee's device via Expo's Push API
 * so their phone rings and alerts them even if the app is closed or backgrounded.
 */
export const sendIncomingCallPush = async (params: {
  calleeId: string;
  calleeRole: 'driver' | 'parent';
  callerName: string;
  callerRole: 'driver' | 'parent';
  sessionId: string;
  studentName?: string;
  vehicleName?: string;
}): Promise<boolean> => {
  try {
    const table = params.calleeRole === 'driver' ? 'drivers' : 'parents';
    const { data, error } = await supabase
      .from(table)
      .select('push_token')
      .eq('id', params.calleeId)
      .maybeSingle();

    if (error || !data?.push_token) {
      console.warn('No push token found for callee:', params.calleeId);
      return false;
    }

    const pushToken = data.push_token;
    if (!pushToken || typeof pushToken !== 'string' || !pushToken.startsWith('ExponentPushToken[')) {
      return false;
    }

    const callerSubtitle =
      params.callerRole === 'driver'
        ? `Driver • ${params.vehicleName || 'School Bus'}`
        : `Parent • ${params.studentName || 'Student'}`;

    const message = {
      to: pushToken,
      title: `📞 Incoming Call from ${params.callerName}`,
      body: `${callerSubtitle} is calling you on SafeRoute. Tap to answer.`,
      sound: 'default',
      priority: 'high',
      channelId: 'calls',
      data: {
        type: 'incoming_call',
        sessionId: params.sessionId,
        callerId: params.calleeId,
        callerName: params.callerName,
        callerRole: params.callerRole,
      },
    };

    const res = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-Encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });

    const result = await res.json();
    return result?.data?.status === 'ok';
  } catch (err) {
    console.warn('sendIncomingCallPush error:', err);
    return false;
  }
};
