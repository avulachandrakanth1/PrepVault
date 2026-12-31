import { importPKCS8, importSPKI, jwtVerify, SignJWT } from 'jose';

/**
 * Proof that a request came from the gateway.
 *
 * The gateway signs with a private key and the other services check with the public key.
 * If notes-service were ever broken into, its key still could not create a valid token.
 */
const ALGORITHM = 'EdDSA';
const ISSUER = 'prepvault-gateway';
const LIFETIME = '60s';

export type InternalAudience = 'notes-service' | 'practice-service';
export type SignInternalToken = (audience: InternalAudience) => Promise<string>;
export type VerifyInternalToken = (token: string) => Promise<void>;

export async function createInternalTokenSigner(privateKeyPem: string): Promise<SignInternalToken> {
  const key = await importPKCS8(privateKeyPem, ALGORITHM);
  return (audience) =>
    new SignJWT()
      .setProtectedHeader({ alg: ALGORITHM })
      .setIssuer(ISSUER)
      .setAudience(audience)
      .setIssuedAt()
      .setExpirationTime(LIFETIME)
      .sign(key);
}

export async function createInternalTokenVerifier(
  publicKeyPem: string,
  audience: InternalAudience,
): Promise<VerifyInternalToken> {
  const key = await importSPKI(publicKeyPem, ALGORITHM);
  return async (token) => {
    await jwtVerify(token, key, {
      algorithms: [ALGORITHM],
      issuer: ISSUER,
      audience,
      requiredClaims: ['exp', 'iat'],
    });
  };
}
