// Phase 0 Security Verification Specification (Rules Unit Test Blueprint)
// Designed for @firebase/rules-unit-testing against firestore.rules

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payloadSummary: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unverified email user creates profile',
    collection: 'users/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: { uid: 'userA', role: 'ATHLETE', email_verified: false },
  },
  {
    id: 2,
    name: 'User self-assigns COACH role on create',
    collection: 'users/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: { uid: 'userA', role: 'COACH' },
  },
  {
    id: 3,
    name: 'Shadow ghost field on quickLogs create',
    collection: 'quickLogs/log1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: { ownerId: 'userA', isVerified: true },
  },
  {
    id: 4,
    name: 'Identity spoofing ownerId on quickLogs',
    collection: 'quickLogs/log2',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: { ownerId: 'victimUid' },
  },
  {
    id: 5,
    name: 'Cross-user PII read on private subcollection',
    collection: 'users/victimUid/private/info',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    payloadSummary: { callerUid: 'attackerUid' },
  },
  {
    id: 6,
    name: 'Oversized document ID poisoning',
    collection: `plans/${'a'.repeat(200)}`,
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: { ownerId: 'userA' },
  },
  {
    id: 7,
    name: 'Array exceeding 24 items in workout blockLabels',
    collection: 'workouts/w1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: { blockLabelsCount: 50 },
  },
  {
    id: 8,
    name: 'Unfiltered list query on quickLogs',
    collection: 'quickLogs',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    payloadSummary: { whereClause: 'none' },
  },
  {
    id: 9,
    name: 'Client-forged createdAt timestamp',
    collection: 'assignments/a1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 10,
    name: 'Update completed assignment (terminal state lock)',
    collection: 'assignments/a1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payloadSummary: { existingStatus: 'completed', nextStatus: 'pending' },
  },
  {
    id: 11,
    name: 'Type/size poisoning on assignment result',
    collection: 'assignments/a1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payloadSummary: { rpe: 'invalid', result: 'x'.repeat(200) },
  },
  {
    id: 12,
    name: 'Non-admin writes /admins/{uid}',
    collection: 'admins/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: { uid: 'userA', grantedBy: 'userA' },
  },
];
