import { collection, doc, getDoc, getDocs, setDoc, deleteDoc, query, where, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { Task, UserSettings } from './types';

let localTasks: Task[] = [];
let localSettings: UserSettings | null = null;

export const fetchFirebaseTasks = async (uid: string): Promise<Task[]> => {
  if (uid.startsWith('local-guest-')) return localTasks.filter(t => t.userId === uid);
  const q = query(collection(db, 'tasks'), where('userId', '==', uid));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    ...doc.data()
  } as Task));
};

export const saveFirebaseTask = async (uid: string, task: Partial<Task>): Promise<Task> => {
  const taskId = task.id || crypto.randomUUID();
  const taskData = {
    ...task,
    id: taskId,
    userId: uid,
    createdAt: task.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  if (uid.startsWith('local-guest-')) {
    const idx = localTasks.findIndex(t => t.id === taskId);
    if (idx >= 0) localTasks[idx] = taskData as Task;
    else localTasks.push(taskData as Task);
    return taskData as Task;
  }

  const taskRef = doc(db, 'tasks', taskId);
  await setDoc(taskRef, taskData, { merge: true });
  return taskData as Task;
};

export const deleteFirebaseTask = async (uid: string, taskId: string): Promise<void> => {
  if (uid.startsWith('local-guest-')) {
    localTasks = localTasks.filter(t => t.id !== taskId);
    return;
  }
  await deleteDoc(doc(db, 'tasks', taskId));
};

export const fetchFirebaseSettings = async (uid: string): Promise<UserSettings | null> => {
  if (uid.startsWith('local-guest-')) return localSettings;
  const docRef = doc(db, 'settings', uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as UserSettings;
  }
  return null;
};

export const saveFirebaseSettings = async (uid: string, settings: UserSettings): Promise<void> => {
  if (uid.startsWith('local-guest-')) {
    localSettings = settings;
    return;
  }
  const docRef = doc(db, 'settings', uid);
  await setDoc(docRef, {
    ...settings,
    userId: uid,
    updatedAt: new Date().toISOString()
  }, { merge: true });
};
