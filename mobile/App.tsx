import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { LiveRoomState } from '../shared/apiContract';
import { auth } from './firebaseConfig';
import { connectLiveRoomSocket, fetchLiveRoom } from './src/api/client';
import { QrConnectScreen } from './src/screens/QrConnectScreen';
import { QuickLogScreen } from './src/screens/QuickLogScreen';
import { RaceCardScreen } from './src/screens/RaceCardScreen';
import { RaceSimulationScreen } from './src/screens/RaceSimulationScreen';
import { RulebookScreen } from './src/screens/RulebookScreen';
import { SalonCompanionScreen } from './src/screens/SalonCompanionScreen';
import { WorkoutTimerScreen } from './src/screens/WorkoutTimerScreen';
import { COLORS } from './src/theme/tokens';

const Tab = createBottomTabNavigator();

export default function App() {
  const [roomId, setRoomId] = useState('open-1900');
  const [liveRoom, setLiveRoom] = useState<LiveRoomState | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  useEffect(() => {
    let active = true;
    void fetchLiveRoom(roomId).then((state) => {
      if (active && state) setLiveRoom(state);
    });

    const conn = connectLiveRoomSocket(
      roomId,
      (nextState) => {
        if (active) setLiveRoom(nextState);
      },
      (connected) => {
        if (active) setWsConnected(connected);
      }
    );

    return () => {
      active = false;
      conn.close();
    };
  }, [roomId]);

  const userName = user?.displayName || 'Ahmet Taner';
  const userEmail = user?.email || 'ahmet.taner@gmail.com';
  const personalQr = `HYX-${(user?.uid || 'SCHIPHOL01').slice(0, 8).toUpperCase()}`;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <NavigationContainer>
        <View style={styles.topHeader}>
          <View>
            <Text style={styles.brand}>AMS • HYROX COMPANION</Text>
            <Text style={styles.subBrand}>
              ODA: {roomId} • {wsConnected ? 'CANLI BAĞLI' : 'YEREL MOD'}
            </Text>
          </View>
          <TouchableOpacity style={styles.roomChip} onPress={() => setRoomId('open-1900')}>
            <Text style={styles.roomChipText}>SCHIPHOL</Text>
          </TouchableOpacity>
        </View>

        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarActiveTintColor: COLORS.signalYellow,
            tabBarInactiveTintColor: '#A8A29E',
            tabBarStyle: {
              backgroundColor: COLORS.bgDark,
              borderTopWidth: 2,
              borderTopColor: COLORS.signalYellow,
              height: 64,
              paddingBottom: 8,
              paddingTop: 6,
            },
            tabBarLabelStyle: { fontSize: 10, fontWeight: '800' },
            tabBarIcon: ({ color, size }) => {
              const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
                Salon: 'pulse',
                Sayaç: 'timer',
                Yarış: 'speedometer',
                Kayıt: 'create',
                QR: 'qr-code',
                Kural: 'book',
                Kart: 'card',
              };
              return <Ionicons name={iconMap[route.name] || 'ellipse'} size={size - 2} color={color} />;
            },
          })}
        >
          <Tab.Screen name="Salon">
            {({ navigation }) => (
              <SalonCompanionScreen
                liveRoom={liveRoom}
                wsConnected={wsConnected}
                onGoToTimer={() => navigation.navigate('Sayaç')}
                onGoToQuickLog={() => navigation.navigate('Kayıt')}
              />
            )}
          </Tab.Screen>
          <Tab.Screen name="Sayaç" component={WorkoutTimerScreen} />
          <Tab.Screen name="Yarış" component={RaceSimulationScreen} />
          <Tab.Screen name="Kayıt" component={QuickLogScreen} />
          <Tab.Screen name="QR">
            {({ navigation }) => (
              <QrConnectScreen
                activeRoomId={roomId}
                personalQr={personalQr}
                onJoinRoom={(nextRoom) => {
                  setRoomId(nextRoom);
                  navigation.navigate('Salon');
                }}
              />
            )}
          </Tab.Screen>
          <Tab.Screen name="Kural" component={RulebookScreen} />
          <Tab.Screen name="Kart">
            {() => (
              <RaceCardScreen
                userName={userName}
                userEmail={userEmail}
                qrPayload={personalQr}
                signedIn={Boolean(user)}
                onSignOut={() => void signOut(auth)}
              />
            )}
          </Tab.Screen>
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    backgroundColor: COLORS.bgDark,
    paddingTop: 46,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: COLORS.signalYellow,
  },
  brand: { color: COLORS.signalYellow, fontSize: 15, fontWeight: '900', letterSpacing: 1 },
  subBrand: { color: '#D6D3CD', fontSize: 11, fontWeight: '700', marginTop: 2 },
  roomChip: { backgroundColor: COLORS.signalYellow, paddingHorizontal: 10, paddingVertical: 5 },
  roomChipText: { color: COLORS.inkPrimary, fontSize: 11, fontWeight: '900' },
});
