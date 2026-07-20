interface InteractionsInput {
  steps: (
    | { type: string; text: string; mime_type?: undefined; data?: undefined }
    | { type: string; mime_type: string; data: string; text?: undefined }
  )[];
  // Add any other properties required by InteractionsInput
}

export type { InteractionsInput };
