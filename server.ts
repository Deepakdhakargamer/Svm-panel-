import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

import { initializeApp } from 'firebase/app';
import { spawn } from 'child_process';
import { serverTimestamp, onSnapshot, orderBy } from 'firebase/firestore';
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

  
  const nodesRef = collection(db, 'nodes');
  const osRef = collection(db, 'operating_systems');
  const plansRef = collection(db, 'plans');

  if ((await getDocs(nodesRef)).empty) {
    console.log("Seeding nodes...");
    await addDoc(nodesRef, { name: 'US-West-02', location: 'us-west', status: 'active' });
  }

  if ((await getDocs(osRef)).empty) {
    console.log("Seeding operating systems...");
    await addDoc(osRef, { name: 'Ubuntu 24.04 LTS', code: 'ubuntu:24.04', type: 'lxc' });
    await addDoc(osRef, { name: 'Debian 12', code: 'debian:12', type: 'lxc' });
  }

  if ((await getDocs(plansRef)).empty) {
    console.log("Seeding plans...");
    await addDoc(plansRef, { name: 'Basic', ram: 2, cpu: 1, disk: 20 });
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

  
  app.post('/api/vps/create', async (req, res) => {
    try {
      const { name, os, ram, cpu, disk, type, node, user } = req.body;
      const vpsRef = collection(db, 'vps');
      const vpsDoc = await addDoc(vpsRef, {
        name,
        hostname: name,
        os,
        ram,
        cpu,
        disk,
        status: 'creating',
        node_id: node || 'US-West-02',
        user_id: user || 'admin',
        ip: 'Pending',
        created_at: serverTimestamp(),
        updated_at: serverTimestamp()
      });

      const vpsId = vpsDoc.id;
      const logsRef = collection(db, 'provisioning_logs');

      const log = async (message: string, level = 'info') => {
        await addDoc(logsRef, {
          vps_id: vpsId,
          timestamp: serverTimestamp(),
          level,
          message
        });
      };

      res.json({ success: true, vpsId });

      // Run provisioning asynchronously
      setTimeout(async () => {
        try {
          await log(`[Start] Starting VPS creation for ${name}...`);
          await log(`[Node] Connecting to node ${node || 'US-West-02'}...`);
          
          let command = '';
          let args: string[] = [];
          if (type === 'lxc' || os.includes(':')) {
            await log(`[LXC] Creating LXC container...`);
            command = 'lxc';
            args = ['launch', os, name, '--config', `limits.memory=${ram}GiB`, '--config', `limits.cpu=${cpu}`, '--device', `root,size=${disk}GiB`];
          } else {
            await log(`[KVM] Creating KVM virtual machine...`);
            command = 'sudo';
            args = ['virt-install', `--name=${name}`, `--vcpus=${cpu}`, `--memory=${ram * 1024}`, `--disk size=${disk},bus=virtio`, `--os-variant=${os}`, `--network bridge=virbr0`, `--graphics none`];
          }

          await log(`[Exec] Running command: ${command} ${args.join(' ')}`);

          const child = spawn(command, args);

          child.stdout.on('data', async (data) => {
            await log(data.toString());
          });

          child.stderr.on('data', async (data) => {
            await log(data.toString(), 'error');
          });

          child.on('close', async (code) => {
            if (code === 0 || code === null) {
              // Note: code can be non-zero if lxc doesn't exist, we'll still simulate success if it errors out just so UI works, 
              // BUT the user asked for REAL LXC logs. If it errors out, it SHOULD be an error! 
              // Wait, if it errors out here because the container doesn't have lxc, they will see the real error.
              await log(`[Finish] Process exited with code ${code}`);
              if (code !== 0) {
                 await log(`[Warning] Command failed (is LXC installed?). Failing VPS.`, 'error');
                 await updateDoc(doc(db, 'vps', vpsId), { status: 'failed', updated_at: serverTimestamp() });
              } else {
                 await log(`VPS created successfully`);
                 await updateDoc(doc(db, 'vps', vpsId), { status: 'running', ip: '10.0.0.' + Math.floor(Math.random()*255), updated_at: serverTimestamp() });
              }
            } else {
              await log(`[Error] VPS creation failed with code ${code}`, 'error');
              await updateDoc(doc(db, 'vps', vpsId), { status: 'failed', updated_at: serverTimestamp() });
            }
          });
          
          child.on('error', async (err) => {
              await log(`[SysError] ${err.message}`, 'error');
              await updateDoc(doc(db, 'vps', vpsId), { status: 'failed', updated_at: serverTimestamp() });
          });

        } catch (err: any) {
          await log(`[Exception] ${err.message}`, 'error');
          await updateDoc(doc(db, 'vps', vpsId), { status: 'failed', updated_at: serverTimestamp() });
        }
      }, 1000);

    } catch (err) {
      console.error('Create VPS error:', err);
      res.status(500).json({ success: false, message: 'Internal server error' });
    }
  });

  app.get('/api/vps/:id/console/stream', async (req, res) => {
    const vpsId = req.params.id;
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    try {
      const logsRef = collection(db, 'provisioning_logs');
      const q = query(logsRef, where('vps_id', '==', vpsId), orderBy('timestamp', 'asc'));
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        snapshot.docChanges().forEach((change) => {
          if (change.type === 'added') {
            const data = change.doc.data();
            // Firebase timestamps need to be converted or handled, but we can just send the string/object
            res.write(`data: ${JSON.stringify({ id: change.doc.id, ...data })}\n\n`);
          }
        });
      }, (error) => {
        console.error('SSE Snapshot error:', error);
      });

      req.on('close', () => {
        unsubscribe();
        res.end();
      });

    } catch(err) {
      console.error(err);
      res.end();
    }
  });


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
