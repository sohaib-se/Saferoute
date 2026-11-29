import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radii, shadows } from '../../../../lib/theme';

interface SchoolAdminCardProps {
  adminName?: string;
  phone?: string;
  hours?: string;
  email?: string;
}

export const SchoolAdminCard: React.FC<SchoolAdminCardProps> = ({
  adminName = 'School Transport Administration',
  phone = '+92 51 111-222-33',
  hours = '07:30 AM - 04:30 PM (Mon - Fri)',
  email = 'transport@school.edu.pk',
}) => {
  const cleanPhone = phone.replace(/[^\d+]/g, '');

  const handleCall = async () => {
    const url = `tel:${cleanPhone}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        await Linking.openURL(url);
      }
    } catch {
      Alert.alert('School Administration', `Please dial manually: ${phone}`);
    }
  };

  return (
    <View style={styles.card}>
      {/* Top Header */}
      <View style={styles.headerRow}>
        <View style={styles.avatarWrapper}>
          <View style={styles.avatarCircle}>
            <Ionicons name="business" size={28} color="#007AFF" />
          </View>
          <View style={styles.badgeDot} />
        </View>

        <View style={styles.infoCol}>
          <Text style={styles.name}>{adminName}</Text>
          <View style={styles.officialBadge}>
            <Ionicons name="shield-checkmark" size={12} color="#007AFF" />
            <Text style={styles.officialText}>Official School Desk</Text>
          </View>
          <View style={styles.phoneRow}>
            <Ionicons name="call" size={12} color="#64748B" />
            <Text style={styles.phoneLabel}>Direct: </Text>
            <Text style={styles.phoneNumber}>{phone}</Text>
          </View>
        </View>
      </View>

      {/* Operating Hours Info */}
      <View style={styles.hoursRow}>
        <Ionicons name="time-outline" size={14} color="#64748B" />
        <Text style={styles.hoursLabel}>Hours: </Text>
        <Text style={styles.hoursValue}>{hours}</Text>
      </View>

      {/* Direct Mobile Dialer Action Button */}
      <TouchableOpacity
        style={styles.callButton}
        onPress={handleCall}
        activeOpacity={0.85}
      >
        <View style={styles.callContent}>
          <View style={styles.callIconBadge}>
            <Ionicons name="call" size={18} color="#FFFFFF" />
          </View>
          <View style={styles.callTextCol}>
            <Text style={styles.callButtonTitle}>Call School Administration</Text>
            <Text style={styles.callButtonSubtitle}>Opens mobile phone dialer • {phone}</Text>
          </View>
        </View>
        <View style={styles.chevronCircle}>
          <Ionicons name="chevron-forward" size={16} color="#FFFFFF" />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: radii.xl,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#E6EFF7',
    marginTop: 14,
    marginBottom: 20,
    ...shadows.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#EBF4FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#D0E4FF',
  },
  badgeDot: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#007AFF',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  infoCol: {
    flex: 1,
  },
  name: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  officialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF4FF',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: radii.sm,
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: 3,
    marginBottom: 3,
  },
  officialText: {
    fontSize: 10.5,
    color: '#007AFF',
    fontWeight: '700',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 1,
  },
  phoneLabel: {
    fontSize: 11.5,
    color: '#64748B',
    marginLeft: 3,
    fontWeight: '500',
  },
  phoneNumber: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '700',
  },
  hoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: radii.md,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  hoursLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    marginLeft: 4,
  },
  hoursValue: {
    fontSize: 11,
    color: '#1E293B',
    fontWeight: '700',
    flex: 1,
  },
  callButton: {
    backgroundColor: '#007AFF',
    borderRadius: radii.lg,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  callContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  callIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  callTextCol: {
    flex: 1,
  },
  callButtonTitle: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  callButtonSubtitle: {
    color: '#E0F2FE',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  chevronCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
});

export default SchoolAdminCard;
