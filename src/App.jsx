import { useState, useEffect } from "react";
import qz from "qz-tray";
import { PDFDocument, rgb } from "pdf-lib";

function App() {
  const [logs, setLogs] = useState([]);
  const [printers, setPrinters] = useState([]);
  const [selectedPrinter, setSelectedPrinter] = useState("");

  const log = (msg) => setLogs((prev) => [...prev, msg]);

  async function conectar() {
    try {
      await qz.websocket.connect();
      log("✅ Conectado a QZ Tray");
      const list = await qz.printers.find();
      setPrinters(list);
      log("🖨️ Impresoras encontradas: " + list.join(", "));
      if (list.length > 0) setSelectedPrinter(list[0]);
    } catch (err) {
      log("❌ Error al conectar: " + err);
    }
  }

  async function imprimirDemo() {
    if (!selectedPrinter) {
      log("⚠️ No hay impresora seleccionada");
      return;
    }

    try {
      // 1️⃣ Crear PDF en memoria
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([300, 200]); // ancho x alto en puntos
      page.drawText("¡Hola desde React + QZ Tray!", {
        x: 20,
        y: 150,
        size: 18,
        color: rgb(0, 0, 0),
      });

      const pdfBytes = await pdfDoc.save(); // Uint8Array

      // 2️⃣ Convertir a Base64
      const base64 = btoa(
        pdfBytes.reduce((data, byte) => data + String.fromCharCode(byte), "")
      );

      // 3️⃣ Imprimir con QZ
      const config = qz.configs.create(selectedPrinter);
      await qz.print(config, [
        {
          type: "pdf",
          format: "base64",
          data: base64,
        },
      ]);

      log("✅ PDF generado e impreso en: " + selectedPrinter);
    } catch (err) {
      log("❌ Error al imprimir: " + err);
    }
  }


  return (
    <div style={{ fontFamily: "sans-serif", padding: "1rem" }}>
      <h1>Prueba QZ Tray con React</h1>

      <div style={{ marginBottom: "1rem" }}>
        <button onClick={conectar} style={{ marginRight: "1rem" }}>
          Conectar y listar impresoras
        </button>

        {printers.length > 0 && (
          <select
            value={selectedPrinter}
            onChange={(e) => setSelectedPrinter(e.target.value)}
            style={{ marginRight: "1rem" }}
          >
            {printers.map((p, idx) => (
              <option key={idx} value={p}>
                {p}
              </option>
            ))}
          </select>
        )}

        <button onClick={imprimirDemo}>Imprimir Prueba</button>
      </div>

      <pre style={{ marginTop: "1rem", background: "#eee", padding: "1rem" }}>
        {logs.join("\n")}
      </pre>
    </div>
  );
}

export default App; 