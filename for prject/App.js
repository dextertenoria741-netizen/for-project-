import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Modal,
} from 'react-native';

import { db, auth } from './firebaseConfig';
import { ref, push, onValue, update, remove } from 'firebase/database';

import { onAuthStateChanged, signOut } from 'firebase/auth';
import AuthScreen from './AuthScreen';

export default function App() {
  const [user, setUser] = useState(undefined);

  const [subject, setSubject] = useState('');
  const [room, setRoom] = useState('');
  const [day, setDay] = useState('');
  const [time, setTime] = useState('');

  const [schedules, setSchedules] = useState([]);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const [editSubject, setEditSubject] = useState('');
  const [editRoom, setEditRoom] = useState('');
  const [editDay, setEditDay] = useState('');
  const [editTime, setEditTime] = useState('');

  // 🔐 AUTH LISTENER
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser || null);
    });

    return unsubscribe;
  }, []);

  // 📡 FETCH DATA
  useEffect(() => {
    if (!user) return;

    const scheduleRef = ref(db, 'schedules');

    const unsubscribe = onValue(scheduleRef, (snapshot) => {
      const data = snapshot.val();

      if (data) {
        const list = Object.entries(data).map(([id, value]) => ({
          id,
          ...value,
        }));

        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

        setSchedules(list);
      } else {
        setSchedules([]);
      }
    });

    return () => unsubscribe();
  }, [user]);

  // ➕ ADD SCHEDULE (FIXED)
  const addSchedule = () => {
    if (!user) {
      Alert.alert('Error', 'Please login first');
      return;
    }

    if (!subject || !room || !day || !time) {
      Alert.alert('Error', 'Fill all fields');
      return;
    }

    push(ref(db, 'schedules'), {
      subject,
      room,
      day,
      time,
      userId: user.uid,
      createdAt: Date.now(),
    })
      .then(() => {
        Alert.alert('Success', 'Schedule added');

        setSubject('');
        setRoom('');
        setDay('');
        setTime('');
      })
      .catch((err) => {
        console.log('Firebase Error:', err);
        Alert.alert('Error', err.message);
      });
  };

  // ✏️ OPEN EDIT
  const openEdit = (item) => {
    setSelectedId(item.id);
    setEditSubject(item.subject);
    setEditRoom(item.room);
    setEditDay(item.day);
    setEditTime(item.time);
    setModalVisible(true);
  };

  // 💾 SAVE EDIT
  const saveEdit = () => {
    if (!selectedId) return;

    update(ref(db, `schedules/${selectedId}`), {
      subject: editSubject,
      room: editRoom,
      day: editDay,
      time: editTime,
    })
      .then(() => {
        setModalVisible(false);
      })
      .catch((err) => console.log(err));
  };

  // 🗑 DELETE
  const deleteItem = (id) => {
    Alert.alert('Delete', 'Remove this schedule?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          remove(ref(db, `schedules/${id}`))
            .then(() => console.log('Deleted'))
            .catch((err) => console.log(err));
        },
      },
    ]);
  };

  // 📄 RENDER ITEM
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.text}>Subject: {item.subject}</Text>
      <Text style={styles.text}>Room: {item.room}</Text>
      <Text style={styles.text}>Day: {item.day}</Text>
      <Text style={styles.text}>Time: {item.time}</Text>

      <View style={styles.row}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => openEdit(item)}
        >
          <Text style={styles.btnText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => deleteItem(item.id)}
        >
          <Text style={styles.btnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // 🔐 LOADING STATE
  if (user === undefined) {
    return (
      <View style={styles.center}>
        <Text>Loading...</Text>
      </View>
    );
  }

  // 🔐 LOGIN SCREEN
  if (!user) {
    return <AuthScreen />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>SchedEase</Text>

      {/* LOGOUT */}
      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={() => signOut(auth)}
      >
        <Text style={styles.btnText}>Logout</Text>
      </TouchableOpacity>

      {/* ADD FORM */}
      <TextInput
        style={styles.input}
        placeholder="Subject"
        value={subject}
        onChangeText={setSubject}
      />

      <TextInput
        style={styles.input}
        placeholder="Room"
        value={room}
        onChangeText={setRoom}
      />

      <TextInput
        style={styles.input}
        placeholder="Day"
        value={day}
        onChangeText={setDay}
      />

      <TextInput
        style={styles.input}
        placeholder="Time"
        value={time}
        onChangeText={setTime}
      />

      <TouchableOpacity style={styles.addBtn} onPress={addSchedule}>
        <Text style={styles.btnText}>Add Schedule</Text>
      </TouchableOpacity>

      {/* LIST */}
      <FlatList
        data={schedules}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />

      {/* EDIT MODAL */}
      <Modal visible={modalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Edit Schedule</Text>

          <TextInput
            style={styles.input}
            value={editSubject}
            onChangeText={setEditSubject}
          />
          <TextInput
            style={styles.input}
            value={editRoom}
            onChangeText={setEditRoom}
          />
          <TextInput
            style={styles.input}
            value={editDay}
            onChangeText={setEditDay}
          />
          <TextInput
            style={styles.input}
            value={editTime}
            onChangeText={setEditTime}
          />

          <TouchableOpacity style={styles.saveBtn} onPress={saveEdit}>
            <Text style={styles.btnText}>Save Changes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => setModalVisible(false)}
          >
            <Text style={styles.btnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

// 🎨 STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#f2f2f2',
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },

  input: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ccc',
  },

  addBtn: {
    backgroundColor: 'green',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },

  logoutBtn: {
    backgroundColor: 'black',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },

  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },

  text: {
    fontSize: 14,
    marginBottom: 3,
  },

  row: {
    flexDirection: 'row',
    marginTop: 10,
  },

  editBtn: {
    backgroundColor: '#2196F3',
    flex: 1,
    padding: 10,
    marginRight: 5,
    borderRadius: 6,
  },

  deleteBtn: {
    backgroundColor: 'red',
    flex: 1,
    padding: 10,
    borderRadius: 6,
  },

  btnText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },

  modalContainer: {
    flex: 1,
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#fff',
  },

  saveBtn: {
    backgroundColor: 'green',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },

  cancelBtn: {
    backgroundColor: 'gray',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});