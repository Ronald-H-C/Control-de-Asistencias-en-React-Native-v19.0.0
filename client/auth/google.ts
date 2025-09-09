import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useEffect } from 'react';
import { Platform } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

// const ANDROID_CLIENT_ID = '624465986484-dvbc6q7g36rqlaeegjlcnesvtn1i0on5.apps.googleusercontent.com';

const ANDROID_CLIENT_ID = '624465986484-olpt139qmlgnu68of1pdbv9rm10grm0d.apps.googleusercontent.com';
const WEB_CLIENT_ID = '624465986484-ljtkf108o8e2193g8totqiksne65jeo1.apps.googleusercontent.com';

export function useGoogleAuth() {
    const [request, response, promptAsync] = Google.useAuthRequest({
        clientId: Platform.select({
            android: ANDROID_CLIENT_ID,
            ios: '',
            web: WEB_CLIENT_ID,
            default: WEB_CLIENT_ID,
        }),
        responseType: 'id_token',
        scopes: ['profile', 'email'],
    });

    return { request, response, promptAsync };
}