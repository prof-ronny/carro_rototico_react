// BleService.ts
import { BleManager, Device, Characteristic } from "react-native-ble-plx";
import { encode as b64encode } from "base-64";

class BLEService {
  private static instance: BLEService;
  private manager = new BleManager();
  private device: Device | null = null;
  private txChar: Characteristic | null = null;

  // escolha de terminador (mude aqui conforme seu firmware)
  private term: "LF" | "CRLF" | "HASH" | "NONE" | { custom: string } = "CRLF";

  private constructor() { }

  static getInstance() {
    if (!BLEService.instance) BLEService.instance = new BLEService();
    return BLEService.instance;
  }

  public setTerminator(t: "CRLF" | "LF" | "HASH" | "NONE" | { custom: string }) {
    this.term = t;
  }

  private applyTerminator(s: string) {
    if (typeof this.term === "object" && "custom" in this.term) return s + this.term.custom;
    switch (this.term) {
      case "LF": return s.replace(/[\r\n]+$/g, "") + "\n";
      case "CRLF": return s.replace(/[\r\n]+$/g, "") + "\r\n";
      case "HASH": return s.replace(/[#\r\n]+$/g, "") + "#";
      case "NONE": default: return s;
    }
  }

  startScan(cb: (d: Device) => void) {
    this.manager.startDeviceScan(null, null, (err, dev) => {
      if (err) return;
      if (dev) cb(dev);
    });
  }
  stopScan() { this.manager.stopDeviceScan(); }

  async connect(device: Device) {
    this.device = await device.connect();
    try { /* @ts-ignore */ await this.device.requestMTU?.(185); } catch { }
    await this.device.discoverAllServicesAndCharacteristics();

    // procure uma characteristic de escrita; prefira withoutResponse
    const services = await this.device.services();
    let candidate: Characteristic | null = null;
    for (const s of services) {
      const chars = await s.characteristics();
      const wo = chars.find(c => c.isWritableWithoutResponse);
      const w = chars.find(c => c.isWritableWithResponse);
      if (wo) { this.txChar = wo; return; }
      if (!candidate && w) candidate = w;
    }
    this.txChar = candidate; // pode ser withResponse se não tiver without
  }

  async send(text: string) {
    if (!this.txChar) return;
    const final = this.applyTerminator(text);
    const base64 = b64encode(final);
    // log opcional:
    // console.log("BLE >>", JSON.stringify(final));

    if (this.txChar.isWritableWithoutResponse) {
      await this.txChar.writeWithoutResponse(base64);
    } else if (this.txChar.isWritableWithResponse) {
      await this.txChar.writeWithResponse(base64);
    }
  }

  async disconnect() {
    if (this.device) {
      try { await this.device.cancelConnection(); } catch { }
      this.device = null;
      this.txChar = null;
    }
  }
}

export const BLEManager = BLEService.getInstance();
