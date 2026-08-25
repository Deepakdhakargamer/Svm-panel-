import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';

const config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
const app = initializeApp({ projectId: config.projectId, credential: applicationDefault() });
try {
  const db = getFirestore(app, config.firestoreDatabaseId);
  console.log('Successfully initialized db with custom id', db.databaseId);
  process.exit(0);
} catch (e) {
  console.error(e);
  process.exit(1);
}
