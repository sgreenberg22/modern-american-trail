// Party colors for the DOM side, without pulling in three.js.
export interface FaceLook { shirt: string; skin: string; hair?: string; hat?: string; hatColor?: string }
const LOOKS: Record<string, FaceLook> = {
  alex: { shirt: "#32363d", skin: "#e8b98f", hair: "#2a9d8f" }, sam: { shirt: "#e9c46a", skin: "#a56a43", hair: "#2b2018" },
  jordan: { shirt: "#6a7f3f", skin: "#d79b6c", hat: "straw" }, casey: { shirt: "#3f7cac", skin: "#f0c49c", hair: "#c4502f" },
  taylor: { shirt: "#f5f5f0", skin: "#7a4a2e", hair: "#1e1713" }, morgan: { shirt: "#55435f", skin: "#e2ad82", hair: "#8b8b8b" },
  riley: { shirt: "#8a8f94", skin: "#c98d5f", hat: "cap", hatColor: "#23303d" }, jessie: { shirt: "#7d2f3b", skin: "#b87b50", hat: "beanie", hatColor: "#26282b" },
  pat: { shirt: "#1f2226", skin: "#8b5a3a", hair: "#d8d8d8" }, quinn: { shirt: "#c65f2f", skin: "#e6b48c", hat: "cap", hatColor: "#2f7d4f" }, robin: { shirt: "#58a6a0", skin: "#f1c9a5", hair: "#6d4326" }
};
export const lookOf = (id: string): FaceLook => LOOKS[id] ?? { shirt: "#6c8a4f", skin: "#e4b48a", hair: "#54331f" };
