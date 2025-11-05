import { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { Device } from "react-native-ble-plx";
import { useRouter } from "expo-router";
import { BLEManager } from "../src/ble/BleService";

export default function ScanTela() {
 
  const router = useRouter();
  const [devices, setDevices] = useState<Device[]>([]);

  useEffect(() => {
    BLEManager.startScan(device => {
      setDevices(prev => prev.find(d => d.id === device.id) ? prev : [...prev, device]);
    });
    return () => BLEManager.stopScan();
  }, []);

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 20, marginBottom: 10 }}>Selecione o JDY-16</Text>
      <FlatList
        data={devices}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={{ padding: 15, backgroundColor: "#eee", marginBottom: 10 }}
            onPress={async () => {
              await BLEManager.connect(item);
              router.push("/control");
            }}
          >
            <Text>{item.name ?? "Sem nome"}</Text>
            <Text>{item.id}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
  /*
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Funcionalidade de escaneamento desativada.</Text>
    </View>
  );
  */
}
