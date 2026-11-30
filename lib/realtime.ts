import type { TurnRole } from "@/lib/types";

const REALTIME_CALLS = "https://api.openai.com/v1/realtime/calls";

type ServerEvent = {
  type?: string;
  transcript?: string;
  item_id?: string;
};

export type RealtimeConnection = {
  close: () => void;
};

export async function connectRealtime(
  clientSecret: string,
  stream: MediaStream,
  onTurn: (role: TurnRole, text: string, itemId: string) => void,
): Promise<RealtimeConnection> {
  const pc = new RTCPeerConnection();
  const audio = document.createElement("audio");
  audio.autoplay = true;

  pc.ontrack = (event) => {
    const [remote] = event.streams;
    if (!remote) return;
    audio.srcObject = remote;
    void audio.play().catch(() => undefined);
  };

  for (const track of stream.getTracks()) pc.addTrack(track, stream);

  const channel = pc.createDataChannel("oai-events");
  channel.addEventListener("message", (event) => {
    let payload: ServerEvent;
    try {
      payload = JSON.parse(String(event.data)) as ServerEvent;
    } catch {
      return;
    }
    const text = payload.transcript?.trim();
    const itemId = payload.item_id;
    if (!text || !itemId) return;
    if (payload.type === "conversation.item.input_audio_transcription.completed") {
      onTurn("user", text, itemId);
      return;
    }
    if (payload.type === "response.output_audio_transcript.done") {
      onTurn("assistant", text, itemId);
    }
  });

  const offer = await pc.createOffer();
  if (!offer.sdp) throw new Error("The conversation line didn't open.");
  await pc.setLocalDescription(offer);

  const response = await fetch(REALTIME_CALLS, {
    method: "POST",
    body: offer.sdp,
    headers: {
      Authorization: `Bearer ${clientSecret}`,
      "Content-Type": "application/sdp",
    },
  });
  if (!response.ok) {
    close();
    throw new Error("The conversation line didn't open.");
  }
  await pc.setRemoteDescription({ type: "answer", sdp: await response.text() });

  function close() {
    channel.close();
    stream.getTracks().forEach((track) => track.stop());
    pc.close();
    audio.srcObject = null;
  }

  return { close };
}
