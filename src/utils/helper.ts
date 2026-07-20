export const generatePrompts = (
  prompt: string,
  base64Image: string,
  mimeType: string,
) => [
  {
    type: "text",
    text: prompt,
  },
  {
    type: "image",
    mime_type: mimeType,
    data: base64Image,
  },
];
