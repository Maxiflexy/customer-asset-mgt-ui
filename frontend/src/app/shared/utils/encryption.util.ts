import { Buffer } from 'buffer';
import * as CryptoJS from 'crypto-js';
import * as forge from 'node-forge';

type KeyPair = { publicKey: string; privateKey: string };

export class EncryptionUtils {
  // Convert  key string to ASN.1 format
  public static convertKeyToAsn1(publicKey: any) {
    return forge.util.decode64(publicKey);
  }

  // Generate AES key
  public static generateAESKey() {
    const keyBytes = forge.random.getBytesSync(32); // 256-bit key
    return forge.util.encode64(keyBytes);
  }

  // generate key and IV
  public static async generateKeyAndIV() {
    // Generate a random 16-byte key/IV
    const key = window.crypto.getRandomValues(new Uint8Array(16));
    return key;
  }

  public static reconstructKeys(exposedKey: string, delimiter: string): KeyPair {
    const parts = exposedKey.split(delimiter);

    if (parts.length !== 4) {
      throw new Error('Invalid exposed key format');
    }

    const reversed = parts.map((p) => p.split('').reverse().join(''));

    const publicKey = reversed[3] + reversed[0];
    const privateKey = reversed[2] + reversed[1];

    return { publicKey, privateKey };
  }

  // Encrypt data using AES key
  public static encryptBody(data: any, aesKey: any) {
    const key = CryptoJS.enc.Base64.parse(aesKey);
    const iv = CryptoJS.enc.Base64.parse(aesKey);
    const encrypted = CryptoJS.AES.encrypt(data, key, {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    const cipherText = iv.concat(encrypted.ciphertext).toString(CryptoJS.enc.Base64);
    return cipherText;
  }

  // Encrypt Data Using AES Key
  public static async encryptBodyAlt(body: any) {
    // Generate a Uint8 key of length 16
    const key = await this.generateKeyAndIV();

    // Encode and decode the body to and from base64 to convert the string to utf8 format
    const utf8 = decodeURIComponent(encodeURIComponent(body));

    // Generate a Uint8Array with length equal to the that of the current string
    const data = new Uint8Array(utf8.length);

    // Get the unicode version of each character in th string and add to the Uint8Array (bytes)
    for (let i = 0; i < utf8.length; i++) {
      data[i] = utf8.charCodeAt(i);
    }

    // Generate the AES compliant key that will be used to encrypt the body
    const importedKey = await window.crypto.subtle.importKey(
      'raw',
      key,
      { name: 'AES-CBC' },
      false,
      ['encrypt', 'decrypt'],
    );

    // encrypt the body with the generated key
    const encryptedData = await window.crypto.subtle.encrypt(
      {
        name: 'AES-CBC',
        iv: key,
      },
      importedKey,
      data,
    );

    return { body: encryptedData, iv: key };
  }

  // Decrypt AES key using RSA private key
  public static getDecryptedSecretKey(encryptedSecretKey: any, privateKey: string) {
    // convert the private key string to pem
    const pem = this.rsaPrivateKeyToPem(privateKey);
    this.rsaPrivateKeyToString(pem);

    // generate the usable RSA key for decrypting the secret key
    const rsa = forge.pki.privateKeyFromPem(pem);

    // decode the secret key from base64
    const encryptedKey = forge.util.decode64(encryptedSecretKey);

    // decrept the key
    const decryptedKey = rsa.decrypt(encryptedKey, 'RSA-OAEP');

    return decryptedKey;
  }

  // Encrypt AES key using RSA public key
  public static encryptKey(aesKey: any, publicKey: string) {
    // convert the public key string to PEM
    const pem = this.rsaPublicKeyToPem(publicKey);

    // Generate the public RSA key
    const rsa = forge.pki.publicKeyFromPem(pem);

    // Encrypt the AES key using RSA
    const encryptedKey = rsa.encrypt(aesKey, 'RSA-OAEP');
    return forge.util.encode64(encryptedKey);
  }

  // Convert RSA public key string to PEM format
  private static rsaPublicKeyToPem(publicKeyStr: any) {
    // Decode the Base64 encoded RSA public key string
    const publicKeyBytes = forge.util.decode64(publicKeyStr);

    // Parse the ASN.1 encoded public key bytes
    const publicKeyAsn1 = forge.asn1.fromDer(publicKeyBytes);

    // Convert ASN.1 public key to PEM format
    const pem = forge.pki.publicKeyToPem(forge.pki.publicKeyFromAsn1(publicKeyAsn1));

    return pem;
  }

  // Convert RSA public key string to PEM format
  private static rsaPrivateKeyToPem(privateKeyStr: any) {
    // Add PEM header and footer to the private key string
    const pemHeader = '-----BEGIN RSA PRIVATE KEY-----\n';
    const pemFooter = '-----END RSA PRIVATE KEY-----\n';

    // Format the private key string into lines of 64 characters each
    const formattedKey = privateKeyStr.match(/.{1,64}/g).join('\n');

    // Concatenate the PEM header, formatted key, and PEM footer
    const pem = pemHeader + formattedKey + pemFooter;

    return pem;
  }

  private static rsaPrivateKeyToString(privateKeyPem: any) {
    // Convert PEM format to string
    const privateKeyStr = privateKeyPem.toString();

    return privateKeyStr;
  }

  public static async generateEncryptedRequest(data: any, rsaKey: string, delimiter: string) {
    const aesKey = this.generateAESKey();

    // retrieve public key from the RSA
    const { publicKey } = EncryptionUtils.reconstructKeys(rsaKey, delimiter);

    const encryptedBody = this.encryptAES(data, aesKey);

    // encrypt the aes key with RSA
    const encryptedAesKey = this.encryptRSA(aesKey, publicKey);

    return {
      body: encryptedBody,
      key: encryptedAesKey,
    };
  }

  public static async decryptEncryptedBody(
    body: string,
    secretKey: any,
    rsaKey: string,
    delimiter: string,
  ) {
    // retrieve private key from the RSA
    const { privateKey } = EncryptionUtils.reconstructKeys(rsaKey, delimiter);

    // Decrypt the secret Key Using RSA
    const decryptedAesKey = this.decryptRSA(secretKey, privateKey);

    try {
      const decryptedBody = this.decryptAES(body, decryptedAesKey);

      return JSON.parse(decryptedBody);
    } catch (error) {
      // Ignore error
    }
  }

  public static async decryptData(
    encryptedDataBase64: string,
    keyBase64: string,
    ivBase64: string,
  ) {
    // Decode Base64-encoded key, IV, and ciphertext
    const keyBytes = Uint8Array.from(Buffer.from(keyBase64, 'base64'));
    const iv = Uint8Array.from(Buffer.from(ivBase64, 'base64'));
    const encryptedData = Uint8Array.from(Buffer.from(encryptedDataBase64, 'base64'));

    // Import the AES key
    const key = await window.crypto.subtle.importKey(
      'raw',
      keyBytes,
      {
        name: 'AES-CBC',
      },
      false,
      ['decrypt'],
    );

    // Decrypt the data
    const decryptedData = await window.crypto.subtle.decrypt(
      {
        name: 'AES-CBC',
        iv: iv,
      },
      key,
      encryptedData,
    );

    return decryptedData.toString();
  }

  public static async decryptDataAlt(
    encryptedDataBase64: string,
    keyBase64: string,
    ivBase64: string,
  ) {
    // decode base64 encoded body
    const keyBinary = forge.util.decode64(keyBase64);

    const keyBytes = this.createUint8ArrayFromBinary(keyBinary);
    const iv = this.createUint8ArrayFromBinary(forge.util.decode64(ivBase64));

    // decode the base64 data and create a Uint8Array from the decoded binary
    const encryptedData = this.createUint8ArrayFromBinary(forge.util.decode64(encryptedDataBase64));

    // Import the AES key
    const key = await window.crypto.subtle.importKey(
      'raw',
      keyBytes,
      {
        name: 'AES-CBC',
      },
      false,
      ['decrypt'],
    );

    // Decrypt the data
    const decryptedData = await window.crypto.subtle.decrypt(
      {
        name: 'AES-CBC',
        iv: iv,
      },
      key,
      encryptedData,
    );

    const data = Buffer.from(decryptedData);

    const utf8String = forge.util.decodeUtf8(data.toString('binary'));

    return utf8String;
  }

  static createUint8ArrayFromBinary(binary: any) {
    const uint8Array = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
      uint8Array[i] = binary.charCodeAt(i);
    }

    return uint8Array;
  }

  /**
   * === RSA Helpers ===
   */
  public static toPublicPem(base64Key: string): string {
    const formatted = base64Key.match(/.{1,64}/g)?.join('\n') || base64Key;
    return `-----BEGIN PUBLIC KEY-----\n${formatted}\n-----END PUBLIC KEY-----`;
  }

  public static toPrivatePem(base64Key: string): string {
    const formatted = base64Key.match(/.{1,64}/g)?.join('\n') || base64Key;
    return `-----BEGIN PRIVATE KEY-----\n${formatted}\n-----END PRIVATE KEY-----`;
  }

  /**
   * RSA Encrypt (PKCS#1 v1.5 padding — same as crypto.constants.RSA_PKCS1_PADDING)
   */
  public static encryptRSA(data: string, base64PublicKey: string): string {
    const pem = this.toPublicPem(base64PublicKey);
    const publicKey = forge.pki.publicKeyFromPem(pem);
    const encrypted = publicKey.encrypt(data, 'RSAES-PKCS1-V1_5');
    return forge.util.encode64(encrypted);
  }

  /**
   * RSA Decrypt (PKCS#1 v1.5)
   */
  public static decryptRSA(encryptedBase64: string, base64PrivateKey: string): string {
    const pem = this.toPrivatePem(base64PrivateKey);
    const privateKey = forge.pki.privateKeyFromPem(pem);
    const encryptedBytes = forge.util.decode64(encryptedBase64);
    const decrypted = privateKey.decrypt(encryptedBytes, 'RSAES-PKCS1-V1_5');
    return decrypted;
  }

  public static encryptAES(data: string, base64Key: string): string {
    const keyBytes = forge.util.decode64(base64Key);
    const iv = forge.random.getBytesSync(16);

    const cipher = forge.cipher.createCipher('AES-CBC', keyBytes);
    cipher.start({ iv });
    cipher.update(forge.util.createBuffer(data, 'utf8'));
    cipher.finish();

    const encrypted = cipher.output.getBytes();

    // Combine IV + Ciphertext
    const combined = iv + encrypted;
    return forge.util.encode64(combined);
  }

  public static decryptAES(encryptedBase64: string, base64Key: string): string {
    const keyBytes = forge.util.decode64(base64Key);
    const combinedBytes = forge.util.decode64(encryptedBase64);

    // Split IV (first 16 bytes) and ciphertext
    const iv = combinedBytes.slice(0, 16);
    const ciphertext = combinedBytes.slice(16);

    const decipher = forge.cipher.createDecipher('AES-CBC', keyBytes);
    decipher.start({ iv });
    decipher.update(forge.util.createBuffer(ciphertext));
    decipher.finish();

    return decipher.output.toString();
  }
}
