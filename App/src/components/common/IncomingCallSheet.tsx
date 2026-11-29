import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCall } from '../../context/CallContext';
import { radii, shadows } from '../../lib/theme';

export const IncomingCallSheet: React.FC = () => {
  const { incomingCall, acceptCall, declineCall } = useCall();

  if (!incomingCall) return null;

  const isDriverCaller = incomingCall.caller_role === 'driver';
  const roleDisplay = isDriverCaller
    ? `Assigned Route Driver • ${incomingCall.vehicle_name || 'School Bus'}`
    : `Parent / Guardian • ${incomingCall.student_name || 'Student'}`;

  return (
    <Modal
      visible={!!incomingCall}
      transparent={false}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={declineCall}
    >
      <StatusBar style="light" />
      <SafeAreaView style={styles.fullScreenContainer} edges={['top', 'bottom']}>
        {/* Top Header & VoIP Security Badge */}
        <View style={styles.headerSection}>
          <View style={styles.secureBadge}>
            <Ionicons name="shield-checkmark" size={14} color="#34D399" />
            <Text style={styles.secureText}>SafeRoute Secure VoIP Call</Text>
          </View>
          <Text style={styles.incomingLabel}>Incoming Audio Call</Text>
        </View>

        {/* Center Section: Avatar & Caller Identity */}
        <View style={styles.callerSection}>
          <View style={styles.avatarHalo}>
            <View style={styles.avatarRingOuter}>
              <View style={styles.avatarRingInner}>
                <Ionicons
                  name={isDriverCaller ? 'bus' : 'person'}
                  size={46}
                  color="#FFFFFF"
                />
              </View>
            </View>
          </View>

          <Text style={styles.callerName}>{incomingCall.caller_name}</Text>
          <Text style={styles.callerRole}>{roleDisplay}</Text>

          <View style={styles.ringingStatusRow}>
            <View style={styles.pulsingDot} />
            <Text style={styles.ringingStatusText}>Ringing...</Text>
          </View>
        </View>

        {/* Bottom Actions: Decline (Red) and Accept (Green) */}
        <View style={styles.actionsContainer}>
          <View style={styles.actionBtnCol}>
            <TouchableOpacity
              style={styles.declineBtn}
              onPress={declineCall}
              activeOpacity={0.8}
            >
              <Ionicons
                name="call"
                size={32}
                color="#FFFFFF"
                style={styles.declineIcon}
              />
            </TouchableOpacity>
            <Text style={styles.declineLabel}>Decline</Text>
          </View>

          <View style={styles.actionBtnCol}>
            <TouchableOpacity
              style={styles.acceptBtn}
              onPress={acceptCall}
              activeOpacity={0.8}
            >
              <Ionicons name="call" size={32} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.acceptLabel}>Accept</Text>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fullScreenContainer: {
    flex: 1,
    backgroundColor: '#051329',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: Platform.OS === 'android' ? 24 : 12,
    paddingBottom: Platform.OS === 'ios' ? 40 : 36,
  },
  headerSection: {
    alignItems: 'center',
    paddingTop: 16,
    gap: 8,
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.4)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.full,
    gap: 6,
  },
  secureText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#34D399',
    letterSpacing: 0.2,
  },
  incomingLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginTop: 6,
  },
  callerSection: {
    alignItems: 'center',
    width: '100%',
  },
  avatarHalo: {
    width: 144,
    height: 144,
    borderRadius: 72,
    backgroundColor: 'rgba(0, 122, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.2)',
  },
  avatarRingOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(0, 122, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(0, 122, 255, 0.4)',
  },
  avatarRingInner: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  callerName: {
    fontSize: 27,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.4,
    textAlign: 'center',
    marginBottom: 6,
  },
  callerRole: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  ringingStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    backgroundColor: 'rgba(2, 132, 199, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: radii.full,
    gap: 8,
  },
  pulsingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#38BDF8',
  },
  ringingStatusText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#38BDF8',
    letterSpacing: 0.3,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 32,
    marginBottom: 10,
  },
  actionBtnCol: {
    alignItems: 'center',
    gap: 10,
  },
  declineBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 8,
  },
  declineIcon: {
    transform: [{ rotate: '135deg' }],
  },
  declineLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#EF4444',
    letterSpacing: 0.2,
  },
  acceptBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 8,
  },
  acceptLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#10B981',
    letterSpacing: 0.2,
  },
});

export default IncomingCallSheet;
