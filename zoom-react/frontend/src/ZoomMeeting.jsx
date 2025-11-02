import React, { useEffect, useRef, useState } from "react";
import ZoomMtgEmbedded from "@zoom/meetingsdk/embedded";

export default function ZoomMeeting() {
  const zoomRef = useRef(null);
  const clientRef = useRef(null);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    if (!zoomRef.current) return;

    const client = ZoomMtgEmbedded.createClient();
    clientRef.current = client;

    client.init({
      debug: true,
      zoomAppRoot: zoomRef.current,
      language: 'es-ES',

      // 👇 ESTA ES LA LÍNEA IMPORTANTE 👇
      webComponentPath: '/moodle/mod/zoomforeeducationv1/app/lib',

      customize: {
        video: {
          isResizable: true,
          viewSizes: { default: { width: 800, height: 450 } },
        },
      },
      success: () => console.log('✅ SDK inicializado'),
      error: (err) => console.error('❌ Error init:', err),
    });
  }, []);

  const joinMeeting = async () => {
    if (!clientRef.current || joining) return;

    const { meetingNumber, password, sdkKey } = window.__ZOOM_MEETING || {};

    if (!meetingNumber) {
      console.error("No se encontró el número de reunión");
      return;
    }

    setJoining(true);

    try {
      const res = await fetch(
        `/mod/zoomforeeducationv1/signature.php?meetingNumber=${meetingNumber}&role=0`
      );
      const data = await res.json();
      const signature = data.signature;
      console.log(signature);

      await clientRef.current.join({
        sdkKey,
        signature,
        meetingNumber: meetingNumber.toString(),
        password: password || "",
        userName: "Invitado Moodle",
      });

      console.log("✅ Entraste a la reunión del curso");
    } catch (err) {
      console.error("❌ Error al unirse a la reunión:", err);
    } finally {
      setJoining(false);
    }
  };

  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h1>Zoom Embedded - Curso</h1>
      <button
        onClick={joinMeeting}
        style={{
          padding: "10px 20px",
          fontSize: "16px",
          background: "#28a745",
          color: "white",
          border: "none",
          borderRadius: "5px",
        }}
      >
        {joining ? "Uniéndose..." : "Unirse"}
      </button>

      <div
        ref={zoomRef}
        style={{
          width: "800px",
          height: "450px",
          backgroundColor: "#000",
          margin: "20px auto 0",
        }}
      ></div>
    </div>
  );
}
