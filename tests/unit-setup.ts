import 'dotenv/config';
import { resetEnvCacheForTests } from '@/lib/env';

process.env.SESSION_SECRET =
  process.env.SESSION_SECRET ||
  'test-session-secret-at-least-thirty-two-bytes-long-12345';
process.env.CLAIM_CODE_SECRET =
  process.env.CLAIM_CODE_SECRET ||
  'test-claim-hmac-secret-at-least-thirty-two-bytes-long-67890';
process.env.WEBHOOK_HMAC_SECRET =
  process.env.WEBHOOK_HMAC_SECRET ||
  'test-webhook-hmac-secret-at-least-thirty-two-bytes-long-999';
process.env.CRON_SECRET =
  process.env.CRON_SECRET || 'test-cron-housekeeping-secret-1234567890';

resetEnvCacheForTests();
