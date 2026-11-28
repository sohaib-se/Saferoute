import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCall } from '../../context/CallContext';
import { radii, shadows } from '../../lib/theme';

export const ActiveCallSheet: React.FC = () => {
  const { activeCall, endCall, toggleMute, toggleSpeaker } = useCall();

  if (!activeCall) return null;

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isDriverRemote = activeCall.remoteRole === 'driver';
  const roleDisplay = isDriverRemote
    ? `Assigned Route Driver • ${activeCall.vehicleName || 'School Bus'}`
    : `Parent / Guardian • ${activeCall.studentName || 'Student'}`;

  // Call status text
  let statusText = 'Connecting...';
  let isConnected = false;
  let statusColor = '#38BDF8';
  let statusBg = 'rgba(2, 132, 199, 0.16)';
  let statusBorder = 'rgba(56, 189, 248, 0.3)';

  if (activeCall.status === 'connected') {
    isConnected = true;
    statusText = `Connected • ${formatTimer(activeCall.durationSeconds)}`;
    statusColor = '#34D399';
    statusBg = 'rgba(16, 185, 129, 0.15)';
    statusBorder = 'rgba(52, 211, 153, 0.35)';
  } else if (activeCall.status === 'ringing') {
    statusText = activeCall.isIncoming ? 'Connecting...' : 'Ringing...';
    statusColor = '#38BDF8';
  } else if (activeCall.status === 'declined') {
    statusText = 'Call Declined';
    statusColor = '#EF4444';
    statusBg = 'rgba(239, 68, 68, 0.15)';
    statusBorder = 'rgba(239, 68, 68, 0.35)';
  } else if (activeCall.status === 'missed') {
    statusText = 'No Answer';
    statusColor = '#F59E0B';
    statusBg = 'rgba(245, 158, 11, 0.15)';
    statusBorder = 'rgba(245, 158, 11, 0.35)';
  } else if (activeCall.status === 'ended') {
    statusText = 'Call Ended';
    statusColor = '#94A3B8';
    statusBg = 'rgba(148, 163, 184, 0.15)';
    statusBorder = 'rgba(148, 163, 184, 0.35)';
  }

  return (
    <Modal
      visible={!!activeCall}
      transparent={false}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={endCall}
    >
      <StatusBar style="light" />
      <SafeAreaView style={styles.fullScreenContainer} edges={['top', 'bottom']}>
        {/* Top Header & VoIP Security Badge */}
        <View style={styles.headerSection}>
          <View style={styles.secureBadge}>
            <Ionicons name="shield-checkmark" size={14} color="#34D399" />
            <Text style={styles.secureText}>SafeRoute VoIP Audio</Text>
          </View>
        </View>

        {/* Center Section: Avatar & Contact Info */}
        <View style={styles.callerSection}>
          <View style={styles.avatarHalo}>
            <View style={styles.avatarRingOuter}>
              <View style={styles.avatarRingInner}>
                <Ionicons
                  name={isDriverRemote ? 'bus' : 'person'}
                  size={46}
                  color="#FFFFFF"
                />
              </View>
            </View>
          </View>

          <Text style={styles.callerName}>{activeCall.remoteUserName}</Text>
          <Text style={styles.callerSub}>{roleDisplay}</Text>

          <View style={[styles.statusRow, { backgroundColor: statusBg, borderColor: statusBorder }]}>
            {isConnected ? (
              <View style={styles.connectedDot} />
            ) : (
              <Ionicons
                name={
                  activeCall.status === 'declined'
                    ? 'close-circle'
                    : activeCall.status === 'missed'
                    ? 'time'
                    : 'call-outline'
                }
                size={14}
                color={statusColor}
              />
            )}
            <Text style={[styles.callStatusText, { color: statusColor }]}>
              {statusText}
            </Text>
          </View>
        </View>

        {/* Bottom Section: Call Controls (Mute / Speaker) & End Call */}
        <View style={styles.bottomSection}>
          <View style={styles.controlsGrid}>
            {/* Mute Button */}
            <View style={styles.controlItem}>
              <TouchableOpacity
                style={[styles.controlBtn, activeCall.isMuted && styles.controlBtnMuted]}
                onPress={toggleMute}
                activeOpacity={0.75}
              >
                <Ionicons
                  name={activeCall.isMuted ? 'mic-off' : 'mic'}
                  size={26}
                  color={activeCall.isMuted ? '#EF4444' : '#FFFFFF'}
                />
              </TouchableOpacity>
              <Text style={[styles.controlLabel, activeCall.isMuted && styles.controlLabelActive]}>
                {activeCall.isMuted ? 'Muted' : 'Mute'}
              </Text>
            </View>

            {/* Speaker Button */}
            <View style={styles.controlItem}>
              <TouchableOpacity
                style={[styles.controlBtn, activeCall.isSpeaker && styles.controlBtnSpeaker]}
                onPress={toggleSpeaker}
                activeOpacity={0.75}
              >
                <Ionicons
                  name={activeCall.isSpeaker ? 'volume-high' : 'volume-medium-outline'}
                  size={26}
                  color={activeCall.isSpeaker ? '#38BDF8' : '#FFFFFF'}
                />
              </TouchableOpacity>
              <Text style={[styles.controlLabel, activeCall.isSpeaker && styles.controlLabelSpeaker]}>
                {activeCall.isSpeaker ? 'Speaker On' : 'Speaker'}
              </Text>
            </View>
          </View>

          {/* End Call Button */}
          <View style={styles.endCallSection}>
            <TouchableOpacity
              style={styles.endCallBtn}
              onPress={endCall}
              activeOpacity={0.85}
            >
              <Ionicons name="call" size={32} color="#FFFFFF" style={styles.endCallIcon} />
            </TouchableOpacity>
            <Text style={styles.endCallLabel}>End Call</Text>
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
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.35)',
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
  callerSub: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: radii.full,
    gap: 8,
  },
  connectedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#34D399',
  },
  callStatusText: {
    fontSize: 13.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  bottomSection: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
  },
  controlsGrid: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 40,
    marginBottom: 32,
    width: '100%',
  },
  controlItem: {
    alignItems: 'center',
    gap: 8,
  },
  controlBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  controlBtnMuted: {
    backgroundColor: 'rgba(239, 68, 68, 0.22)',
    borderColor: 'rgba(239, 68, 68, 0.5)',
  },
  controlBtnSpeaker: {
    backgroundColor: 'rgba(56, 189, 248, 0.22)',
    borderColor: 'rgba(56, 189, 248, 0.5)',
  },
  controlLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },
  controlLabelActive: {
    color: '#EF4444',
    fontWeight: '700',
  },
  controlLabelSpeaker: {
    color: '#38BDF8',
    fontWeight: '700',
  },
  endCallSection: {
    alignItems: 'center',
    gap: 8,
  },
  endCallBtn: {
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
  endCallIcon: {
    transform: [{ rotate: '135deg' }],
  },
  endCallLabel: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#EF4444',
    letterSpacing: 0.2,
  },
});

export default ActiveCallSheet;
