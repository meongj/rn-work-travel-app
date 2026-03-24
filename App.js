import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  ScrollView,
  Alert,
} from "react-native";
import { theme } from "./colors";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Checkbox } from "expo-checkbox";

const STORAGE_KEY = "@toDos";
const IS_WORK_TYPE_STORAGE_KEY = "@type";

export default function App() {
  const [working, setWorking] = useState(true);
  const [text, setText] = useState("");
  const [toDos, setToDos] = useState({});

  const onChangeText = (payload) => setText(payload);

  const saveToDos = async (toSave) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (e) {
      console.error(e);
    }
  };
  const loadToDos = async () => {
    try {
      const s = await AsyncStorage.getItem(STORAGE_KEY);
      s !== null ? setToDos(JSON.parse(s)) : null;
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadToDos();

    const loadType = async () => {
      const s = await AsyncStorage.getItem(IS_WORK_TYPE_STORAGE_KEY);
      if (s !== null) setWorking(JSON.parse(s));
    };
    loadType();
  }, []);

  const addToDo = () => {
    if (text === "") {
      return;
    }
    // save to do
    const newToDos = { ...toDos, [Date.now()]: { text, working, done: false } };
    setToDos(newToDos);
    saveToDos(newToDos);
    setText("");
  };

  const deleteToDo = async (key) => {
    Alert.alert("Delete To Do", "Are you sure?", [
      { text: "Cancel" },
      {
        text: "I'm sure",
        style: "destructive",
        onPress: () => {
          const newToDos = { ...toDos }; // 복사
          delete newToDos[key]; // 삭제
          setToDos(newToDos);
          saveToDos(newToDos);
        },
      },
    ]);
    return;
  };

  const onPressType = async (type) => {
    try {
      const isWork = type === "work";
      setWorking(isWork);
      await AsyncStorage.setItem(
        IS_WORK_TYPE_STORAGE_KEY,
        JSON.stringify(isWork),
      );
    } catch (e) {
      console.error(e);
    }
  };

  const toggleDone = (key) => {
    const newToDos = { ...toDos };
    newToDos[key].done = !newToDos[key].done;
    setToDos(newToDos);
    saveToDos(newToDos);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => onPressType("work")}>
          <Text
            style={{
              ...styles.btnText,
              color: working ? "white" : theme.grey,
            }}
          >
            Work
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onPressType("travel")}>
          <Text
            style={{
              ...styles.btnText,
              color: !working ? "white" : theme.grey,
            }}
          >
            Travel
          </Text>
        </TouchableOpacity>
      </View>
      <View>
        <TextInput
          onSubmitEditing={addToDo}
          onChangeText={onChangeText}
          returnKeyType="done" // 완료
          submitBehavior="submit"
          placeholder={working ? "Add a TO DO" : "Where do you want to go?"}
          style={styles.input}
          value={text}
        />
      </View>

      <ScrollView>
        {Object.keys(toDos)
          .filter((key) => toDos[key].working === working)
          .sort((a, b) =>
            toDos[a].done === toDos[b].done ? 0 : toDos[a].done ? 1 : -1,
          )
          .map((key) =>
            toDos[key].working === working ? (
              <View key={key} style={styles.toDo}>
                <Text
                  style={{
                    ...styles.toDoText,
                    textDecorationLine: toDos[key].done ? "line-through" : "",
                    textDecorationColor: toDos[key].done ? "grey" : "",
                    color: toDos[key].done ? "grey" : "white",
                  }}
                >
                  {toDos[key].text}
                </Text>
                <View style={styles.toDoBtn}>
                  <TouchableOpacity>
                    <Checkbox
                      style={styles.checkbox}
                      value={toDos[key].done}
                      onValueChange={() => toggleDone(key)}
                      color="#808000"
                      hitSlop={{ top: 2, bottom: 2, left: 2, right: 2 }}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteToDo(key)}>
                    <FontAwesome name="trash" size={28} color={theme.grey} />
                  </TouchableOpacity>
                </View>
              </View>
            ) : null,
          )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
    paddingHorizontal: 20,
  },
  header: {
    justifyContent: "space-between",
    flexDirection: "row",
    marginTop: 100,
  },
  btnText: {
    fontSize: 38,
    fontWeight: "600",
  },
  input: {
    backgroundColor: "white",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 30,
    marginTop: 20,
    fontSize: 18,
    marginVertical: 20,
  },
  toDo: {
    backgroundColor: theme.toDoBg,
    marginBottom: 10,
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  toDoText: {
    color: "white",
    fontSize: 16,
    fontWeight: "500",
  },
  toDoBtn: {
    flexDirection: "row",
    gap: 15,
    alignItems: "center",
  },
  checkbox: {},
});
