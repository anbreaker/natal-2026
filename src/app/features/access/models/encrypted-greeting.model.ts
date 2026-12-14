/** PBKDF2 settings shared by the browser and the encryption script. */
export interface KdfParams {
  iterations: number;
  /** Base64 app-wide salt: it must be known before fetching, so it cannot be per file. */
  salt: string;
}

/** What gets published: nothing in it reveals the greeting or the code. */
export interface EncryptedGreeting {
  data: string;
  iv: string;
  version: 1;
}

export interface GreetingSecrets {
  /** Public file name of the greeting. */
  id: string;
  key: CryptoKey;
  /** Proof that the code was known, sent when a greeting opens so the server can count it. */
  receipt: string;
}
