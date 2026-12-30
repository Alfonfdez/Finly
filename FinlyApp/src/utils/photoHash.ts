/** Lowercase SHA-256 hex digest of a stored base64 payload. */
export async function sha256Base64(base64: string): Promise<string> {
  // Load expo-crypto lazily so modules that only parse/scan photo metadata do
  // not pull the native modules into unit tests and non-photo bundles.
  const Crypto = await import('expo-crypto');
  const digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, base64);
  return digest.toLowerCase();
}
