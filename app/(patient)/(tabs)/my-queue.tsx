import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// ---------- Colours (taken from the Figma design) ----------
const COLORS = {
  background: '#f5f8fa',
  card: '#ffffff',
  text: '#14171a',
  muted: '#657786',
  border: '#e1e8ed',
  primary: '#1da1f2',
  primaryLight: '#e8f5fd',
  primaryBorder: '#8ed0f9',
  danger: '#e0245e',
  dangerLight: '#fce8ee',
  success: '#17bf63',
  successLight: '#e8f8f0',
};

// ---------- Types ----------
type QueueStatus = 'registered' | 'up_next' | 'in_consultation';

type ActivePass = {
  hospital: string;
  ticketNumber: string;
  department: string;
  peopleAhead: number;
  estWaitMins: number;
  status: QueueStatus;
};

type PastVisit = {
  id: string;
  hospital: string;
  department: string;
  date: string;
  result: string;
};

// ---------- Sample data (replace with real data from the backend later) ----------
const SAMPLE_PASS: ActivePass = {
  hospital: 'St. Nicholas Hospital',
  ticketNumber: 'A-04',
  department: 'Emergency / Triage',
  peopleAhead: 2,
  estWaitMins: 15,
  status: 'up_next',
};

const SAMPLE_VISITS: PastVisit[] = [
  {
    id: '1',
    hospital: 'Reddington Hospital',
    department: 'General Outpatient',
    date: 'Nov 28, 2026',
    result: 'Completed',
  },
];

const STEPS: { key: QueueStatus; label: string }[] = [
  { key: 'registered', label: 'Registered' },
  { key: 'up_next', label: 'Up Next' },
  { key: 'in_consultation', label: 'In Consultation' },
];

// ---------- Small pieces ----------
function ProgressSteps({ status }: { status: QueueStatus }) {
  const current = STEPS.findIndex((s) => s.key === status);

  return (
    <View style={styles.stepsRow}>
      {STEPS.map((step, i) => {
        const isDone = i < current;
        const isCurrent = i === current;
        const leftBlue = i <= current; // line before the circle
        const rightBlue = i < current; // line after the circle

        return (
          <View key={step.key} style={styles.stepColumn}>
            <View style={styles.stepCircleRow}>
              <View
                style={[
                  styles.stepLine,
                  leftBlue && styles.stepLineActive,
                  i === 0 && styles.stepLineHidden,
                ]}
              />
              {isDone ? (
                <View style={[styles.stepCircle, styles.stepCircleDone]}>
                  <Ionicons name="checkmark" size={14} color="#ffffff" />
                </View>
              ) : isCurrent ? (
                <View style={[styles.stepCircle, styles.stepCircleCurrent]}>
                  <View style={styles.stepCurrentDot} />
                </View>
              ) : (
                <View style={[styles.stepCircle, styles.stepCirclePending]} />
              )}
              <View
                style={[
                  styles.stepLine,
                  rightBlue && styles.stepLineActive,
                  i === STEPS.length - 1 && styles.stepLineHidden,
                ]}
              />
            </View>
            <Text
              style={[
                styles.stepLabel,
                isDone && { color: COLORS.text },
                isCurrent && { color: COLORS.primary },
              ]}
            >
              {step.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

// ---------- The screen ----------
export default function MyQueueScreen() {
  const [pass, setPass] = useState<ActivePass | null>(SAMPLE_PASS);

  const handleCancel = () => {
    Alert.alert('Cancel queue pass?', 'You will lose your place in the queue.', [
      { text: 'Keep my place', style: 'cancel' },
      {
        text: 'Yes, cancel',
        style: 'destructive',
        onPress: () => setPass(null), // later: call the backend here
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>My Queue Pass</Text>

        {pass ? (
          <>
            {/* Digital ticket */}
            <View style={styles.ticket}>
              <View style={styles.ticketHeader}>
                <Text style={styles.ticketHeaderText}>
                  ACTIVE QUEUE PASS • {pass.hospital.toUpperCase()}
                </Text>
              </View>

              <View style={styles.ticketBody}>
                <View style={styles.ticketTop}>
                  <Text style={styles.ticketNumber}>{pass.ticketNumber}</Text>
                  <View style={styles.departmentPill}>
                    <Text style={styles.departmentText}>{pass.department}</Text>
                  </View>
                </View>

                <View style={styles.metricBox}>
                  <View style={styles.metric}>
                    <Text style={styles.metricValue}>{pass.peopleAhead}</Text>
                    <Text style={styles.metricLabel}>People Ahead</Text>
                  </View>
                  <View style={[styles.metric, styles.metricDivider]}>
                    <Text style={[styles.metricValue, { color: COLORS.primary }]}>
                      ~{pass.estWaitMins} mins
                    </Text>
                    <Text style={styles.metricLabel}>Est. Wait Time</Text>
                  </View>
                </View>

                <ProgressSteps status={pass.status} />
              </View>
            </View>

            {/* Cancel card */}
            <View style={styles.cancelCard}>
              <Text style={styles.cancelPrompt}>Wait getting too long?</Text>
              <Pressable
                onPress={handleCancel}
                style={({ pressed }) => [styles.cancelButton, pressed && { opacity: 0.7 }]}
                accessibilityRole="button"
              >
                <Text style={styles.cancelButtonText}>Cancel / Go Another Time</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <View style={styles.cancelCard}>
            <Text style={styles.cancelPrompt}>You have no active queue pass.</Text>
          </View>
        )}

        {/* Past visits */}
        <View style={styles.pastSection}>
          <Text style={styles.sectionTitle}>Past Visits</Text>
          {SAMPLE_VISITS.map((visit) => (
            <View key={visit.id} style={styles.visitCard}>
              <View style={{ flexShrink: 1 }}>
                <Text style={styles.visitHospital}>{visit.hospital}</Text>
                <Text style={styles.visitMeta}>
                  {visit.department} • {visit.date}
                </Text>
              </View>
              <View style={styles.completedBadge}>
                <Text style={styles.completedText}>{visit.result}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 32, gap: 16 },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: COLORS.text,
    marginBottom: 8,
  },

  // Ticket
  ticket: {
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: COLORS.primaryBorder,
    borderRadius: 16,
    padding: 2,
    overflow: 'hidden',
  },
  ticketHeader: {
    backgroundColor: COLORS.primary,
    paddingTop: 13.5,
    paddingBottom: 10.5,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  ticketHeaderText: {
    color: '#ffffff',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  ticketBody: { padding: 24, gap: 16 },
  ticketTop: { alignItems: 'center', gap: 8 },
  ticketNumber: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.7,
    color: COLORS.text,
  },
  departmentPill: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 9999,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  departmentText: {
    color: COLORS.primary,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    letterSpacing: 0.1,
  },

  // Metrics
  metricBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metric: { flex: 1, alignItems: 'center', padding: 16, gap: 4 },
  metricDivider: { borderLeftWidth: 1, borderLeftColor: COLORS.border },
  metricValue: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
    letterSpacing: -0.2,
    color: COLORS.text,
  },
  metricLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    letterSpacing: 0.1,
    color: COLORS.muted,
  },

  // Progress steps
  stepsRow: { flexDirection: 'row', paddingTop: 4 },
  stepColumn: { flex: 1, alignItems: 'center', gap: 4 },
  stepCircleRow: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  stepLine: { flex: 1, height: 2, backgroundColor: COLORS.border },
  stepLineActive: { backgroundColor: COLORS.primary },
  stepLineHidden: { backgroundColor: 'transparent' },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleDone: { backgroundColor: COLORS.primary },
  stepCircleCurrent: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  stepCurrentDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  stepCirclePending: { backgroundColor: COLORS.border },
  stepLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    letterSpacing: 0.1,
    color: COLORS.muted,
    textAlign: 'center',
  },

  // Cancel card
  cancelCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 17,
    gap: 8,
  },
  cancelPrompt: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
    textAlign: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.dangerLight,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    color: COLORS.danger,
  },

  // Past visits
  pastSection: { gap: 8, paddingTop: 4 },
  sectionTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    letterSpacing: -0.1,
    color: COLORS.text,
  },
  visitCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  visitHospital: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: COLORS.text },
  visitMeta: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    letterSpacing: 0.1,
    color: COLORS.muted,
    marginTop: 4,
  },
  completedBadge: {
    backgroundColor: COLORS.successLight,
    borderRadius: 9999,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  completedText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    letterSpacing: 0.1,
    color: COLORS.success,
  },
});