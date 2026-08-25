import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, addDoc, deleteDoc, doc, updateDoc, query, where, writeBatch } from 'firebase/firestore';

// Initialize Firebase Client SDK
const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
let db: any;
if (fs.existsSync(configPath)) {
  const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
} else {
  console.error("Missing firebase-applet-config.json. Firestore will not work.");
  process.exit(1);
}

type VPSStatus = 'running' | 'stop' | 'suspended';
interface VPS {
  id: string;
  name: string;
  ip: string;
  ram: number;
  cpu: number;
  disk: number;
  status: VPSStatus;
  os: string;
}

const INITIAL_VPS_DATA = [
  { name: 'web-node-01', ip: '192.168.1.101', ram: 8, cpu: 4, disk: 120, status: 'running', os: 'Ubuntu 22.04' },
  { name: 'db-node-02', ip: '192.168.1.102', ram: 16, cpu: 8, disk: 240, status: 'running', os: 'Debian 12' },
  { name: 'cache-node-03', ip: '192.168.1.103', ram: 4, cpu: 2, disk: 60, status: 'stop', os: 'Ubuntu 22.04' },
  { name: 'app-node-04', ip: '192.168.1.104', ram: 8, cpu: 4, disk: 80, status: 'suspended', os: 'CentOS 9' },
  { name: 'worker-node-05', ip: '192.168.1.105', ram: 12, cpu: 6, disk: 160, status: 'running', os: 'Ubuntu 22.04' },
  { name: 'backup-node-06', ip: '192.168.1.106', ram: 16, cpu: 4, disk: 480, status: 'running', os: 'Debian 12' }
];

async function seedDatabase() {
  const usersRef = collection(db, 'users');
  const vpsRef = collection(db, 'vps');

  const usersSnapshot = await getDocs(usersRef);
  if (usersSnapshot.empty) {
    console.log("Seeding initial admin user...");
    await addDoc(usersRef, {
      email: 'admin@svm.com',
      username: 'admin',
      password: 'password'
    });
  }

  const vpsSnapshot = await getDocs(vpsRef);
  if (vpsSnapshot.empty) {
    console.log("Seeding initial VPS data...");
    const batch = writeBatch(db);
    for (const vps of INITIAL_VPS_DATA) {
      const newVpsRef = doc(vpsRef);
      batch.set(newVpsRef, vps);
    }
    await batch.commit();
  }
}

async function startServer() {
  await seedDatabase();

  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post('/api/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', email), where('password', '==', password));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        const userDoc = snapshot.docs[0].data();
        res.json({ success: true, user: { username: userDoc.username, email: userDoc.email } });
      } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
      }
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  });

  app.post('/api/register', async (req, res) => {
    try {
      const { username, email, password } = req.body;
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', email));
      const existingUser = await getDocs(q);
      
      if (!existingUser.empty) {
        return res.status(400).json({ success: false, message: 'Email already exists' });
      }
      
      await addDoc(usersRef, { username, email, password });
      res.json({ success: true });
    } catch (err) {
      console.error('Registration error:', err);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  });

  app.get('/api/vps', async (req, res) => {
    try {
      const vpsRef = collection(db, 'vps');
      const snapshot = await getDocs(vpsRef);
      const vpsData = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      res.json(vpsData);
    } catch (err) {
      console.error('Fetch VPS error:', err);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  });

  app.delete('/api/vps/:id', async (req, res) => {
    try {
      const id = req.params.id;
      await deleteDoc(doc(db, 'vps', id));
      res.json({ success: true });
    } catch (err) {
      console.error('Delete VPS error:', err);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  });

  // Background task to randomly change statuses
  setInterval(async () => {
    try {
      const vpsRef = collection(db, 'vps');
      const snapshot = await getDocs(vpsRef);
      const batch = writeBatch(db);
      let hasUpdates = false;
      
      snapshot.docs.forEach(d => {
        if (Math.random() < 0.15) {
          const statuses: VPSStatus[] = ['running', 'stop', 'suspended'];
          const newStatus = statuses[Math.floor(Math.random() * statuses.length)];
          batch.update(d.ref, { status: newStatus });
          hasUpdates = true;
        }
      });
      
      if (hasUpdates) {
        await batch.commit();
      }
    } catch (err) {
      console.error('Background status update error:', err);
    }
  }, 30000);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
