import React, { useState, useRef, useCallback } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  ActivityIndicator,
  View,
  BackHandler,
} from 'react-native';
import { WebView, WebViewNavigation } from 'react-native-webview';
import { useEffect } from 'react';

// Define the props for our component for type safety
interface DriverLoginWebViewProps {
  onLoginSuccess: () => void;
}

const DRIVER_LOGIN_URL = "https://makecallsnp.com/login";

const DriverLoginWebView: React.FC<DriverLoginWebViewProps> = ({ onLoginSuccess }) => {
  const webViewRef = useRef<WebView>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [canGoBack, setCanGoBack] = useState(false);

  /**
   * This function monitors the WebView's navigation state. It's crucial for:
   * 1. Detecting a successful login by checking the URL.
   * 2. Knowing if the user can navigate backward within the WebView.
   */
  const handleNavigationStateChange = (navState: WebViewNavigation): void => {
    const { url, canGoBack: webViewCanGoBack, loading } = navState;
    console.log('Current URL:', url);
    setCanGoBack(webViewCanGoBack);
    setIsLoading(loading);

    // --- IMPORTANT: Logic to detect successful login ---
    // Replace '/dashboard' with the actual URL path you are redirected to after a successful login.
    // The !loading check prevents this from firing during a redirect.
    if (!loading && (url.includes('/dashboard') || url.includes('/home'))) {
      console.log("Login successful! Triggering onLoginSuccess callback.");
      onLoginSuccess();
    }
  };

  /**
   * This hook handles the Android hardware back button. If the user can go back
   * in the WebView's history, it does that. Otherwise, it allows the default
   * app behavior (e.g., closing the screen or app).
   */
  useEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (canGoBack && webViewRef.current) {
          webViewRef.current.goBack();
          return true; // Prevents the event from bubbling up (e.g., closing the app)
        }
        return false; // Allows default behavior
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [canGoBack])
  );

  /**
   * Renders a loading spinner overlay while the page is loading.
   */
  const renderLoadingView = () => (
    <View style={styles.loaderContainer}>
      <ActivityIndicator size="large" color="#007AFF" />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ uri: DRIVER_LOGIN_URL }}
        style={styles.webview}
        // Core settings for modern web apps
        javaScriptEnabled={true}
        domStorageEnabled={true}
        // UX Enhancements
        startInLoadingState={true}
        renderLoading={renderLoadingView}
        // Event Handlers
        onNavigationStateChange={handleNavigationStateChange}
        // The loading state is now managed by onNavigationStateChange
        onHttpError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.warn(
            'HTTP error reported from WebView: ',
            nativeEvent.statusCode,
          );
          setIsLoading(false);
        }}
        onError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.warn('WebView error: ', nativeEvent);
          setIsLoading(false);
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  webview: {
    flex: 1,
  },
  loaderContainer: {
    ...StyleSheet.absoluteFillObject, // This makes the loader cover the entire WebView
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    zIndex: 1, // Ensures loader is on top
  },
});

export default DriverLoginWebView;
