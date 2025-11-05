import { View, Text, Button } from "react-native";
import { Link, router } from "expo-router";

export default function Index() {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontSize: 22, marginBottom: 20 }}>
        Controle Robótico via BLE
      </Text>

      <Link href="/scanTela" asChild>
        <Button title="Buscar Dispositivo" />
      </Link>
      <Button onPress={()=>{router.push('/control')}} title="Ir para Controle" />

    </View>
  );
}