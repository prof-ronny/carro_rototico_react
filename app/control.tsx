// app/control.tsx
import { useEffect, useMemo, useState } from "react";
import { View, Text, Button, TouchableOpacity, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { BLEManager } from "../src/ble/BleService";
import { ScrollView } from "react-native";

type TermOpt = "CRLF" | "LF" | "HASH" | "NONE" | "CUSTOM";

export default function Control() {
  const router = useRouter();
  const [mode, setMode] = useState("Manual");

  // ======= estado do terminador =======
  const [termOpt, setTermOpt] = useState<TermOpt>("CRLF");
  const [customTerm, setCustomTerm] = useState("\\r\\n"); // sugestão inicial

  // aplica imediatamente no service sempre que mudar a escolha
  useEffect(() => {
    if (termOpt === "CUSTOM") {
      // converte as sequências \n, \r, \t para caracteres reais
      const resolved = customTerm
        .replace(/\\r/g, "\r")
        .replace(/\\n/g, "\n")
        .replace(/\\t/g, "\t");
      // @ts-ignore – se seu service aceitar objeto { custom: string }
      BLEManager.setTerminator?.({ custom: resolved });
    } else {
      BLEManager.setTerminator?.(termOpt);
    }
  }, [termOpt, customTerm]);

  const send = (cmd: string) => BLEManager.send(cmd);

  const changeMode = (m: string) => {
    setMode(m);
    const commands: Record<string, string> = {
      "Manual": "%G#",
      "Seguir Linha": "%T#",
      "Seguir Luz": "%P#",
      "Evitar Obstáculos": "%A#",
      "Seguir Obstáculo": "%F#",
      "Nenhum": "%Q",
    };
    send(commands[m]);
  };

  const TermButton = ({ value, label }: { value: TermOpt; label: string }) => (
    <TouchableOpacity
      onPress={() => setTermOpt(value)}
      style={{
        paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8,
        borderWidth: 1, borderColor: termOpt === value ? "#007aff" : "#ccc",
        backgroundColor: termOpt === value ? "#eaf3ff" : "#fff", marginRight: 8, marginBottom: 8
      }}
    >
      <Text style={{ fontWeight: termOpt === value ? "700" : "400" }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView>
      <View style={{ flex: 1, padding: 20, gap: 16 }}>
        <Text style={{ fontSize: 20 }}>Modo Atual: {mode}</Text>

        {/* ======= Seletor de terminação ======= */}
        <View style={{ marginTop: 4 }}>
          <Text style={{ fontSize: 16, marginBottom: 8 }}>Terminação BLE</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            <TermButton value="CRLF" label="CRLF (\r\n)" />
            <TermButton value="LF" label="LF (\n)" />
            <TermButton value="HASH" label="HASH (#)" />
            <TermButton value="NONE" label="NONE" />
            <TermButton value="CUSTOM" label="CUSTOM" />
          </View>

          {termOpt === "CUSTOM" && (
            <View style={{ marginTop: 8 }}>
              <Text style={{ marginBottom: 6 }}>
                Custom (use escapes: {"\\r"}, {"\\n"}, {"\\t"}):
              </Text>
              <TextInput
                value={customTerm}
                onChangeText={setCustomTerm}
                placeholder="ex.: \r\n  ou  \n#"
                autoCapitalize="none"
                autoCorrect={false}
                style={{
                  borderWidth: 1, borderColor: "#ccc", borderRadius: 8,
                  paddingHorizontal: 12, paddingVertical: 8
                }}
              />
            </View>
          )}
        </View>

        {/* ======= Botões de modo ======= */}
        <View style={{ gap: 8 }}>
          <Button title="Modo Manual" onPress={() => changeMode("Manual")} />
          <Button title="Seguir Linha" onPress={() => changeMode("Seguir Linha")} />
          <Button title="Seguir Luz" onPress={() => changeMode("Seguir Luz")} />
          <Button title="Evitar Obstáculos" onPress={() => changeMode("Evitar Obstáculos")} />
          <Button title="Seguir Obstáculo" onPress={() => changeMode("Seguir Obstáculo")} />
          <Button title="Nenhum" onPress={() => changeMode("Nenhum")} />
        </View>

        {/* ======= Controles manuais ======= */}
        {mode === "Manual" && (
          <View style={{ marginTop: 8, gap: 8 }}>
            <Button title="Frente" onPress={() => send("@90#")} />
            <Button title="Esquerda" onPress={() => send("%L")} />
            <Button title="Direita" onPress={() => send("%R")} />
            <Button title="Parar" onPress={() => send("%S")} />
          </View>
        )}

        {/* ======= Teste rápido ======= */}
        <View style={{ marginTop: 8, gap: 8 }}>
          <Button title="Teste: Enviar PING" onPress={() => send("%PING#")} />
        </View>

        {/* ======= Desconectar ======= */}
        <View style={{ marginTop: 8 }}>
          <Button
            title="Desconectar"
            onPress={() => {
              send("%Q");
              BLEManager.disconnect();
              router.back();
            }}
          />
        </View>
      </View>
    </ScrollView>
  );
}
