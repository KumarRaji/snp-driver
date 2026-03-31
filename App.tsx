import React, { useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import DriverLoginWebView from './DriverLoginWebView'; // Adjust the path to your component

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // This function is passed as a prop and called by the WebView on success
  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
  };

  if (isLoggedIn) {
    // Render your main app dashboard after successful login
    return (
      <View style={styles.dashboard}>
        <Text style={styles.dashboardText}>Welcome, Driver!</Text>
        <Text>You are now in the native app.</Text>
        <Button title="Log Out" onPress={() => setIsLoggedIn(false)} />
      </View>
    );
  }

  // If not logged in, show the login WebView
  return <DriverLoginWebView onLoginSuccess={handleLoginSuccess} />;
};

const styles = StyleSheet.create({
  dashboard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dashboardText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
});

export default App;
