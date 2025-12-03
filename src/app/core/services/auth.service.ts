import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';
import { environment } from '../../../environments/environment';
import { AutoProctorCredentials } from '../../shared/models/autoproctor.models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor() { }

  /**
   * Generates the HMAC SHA256 hash of the test attempt ID using the client secret
   * Implementation matches AutoProctor playground logic
   */
  getHashedTestAttemptId(testAttemptId: string): string {
    const clientSecret = environment.autoproctor.clientSecret;
    
    if (!clientSecret || clientSecret === 'YOUR_CLIENT_SECRET_HERE') {
      throw new Error('AutoProctor Client Secret is not configured. Please update src/environments/environment.ts');
    }

    const secretWordArray = CryptoJS.enc.Utf8.parse(clientSecret);
    const messageWordArray = CryptoJS.enc.Utf8.parse(testAttemptId);
    const hash = CryptoJS.HmacSHA256(messageWordArray, secretWordArray);
    const base64HashedString = CryptoJS.enc.Base64.stringify(hash);
    
    return base64HashedString;
  }

  /**
   * Constructs the credentials object required by AutoProctor SDK
   */
  getCredentials(testAttemptId: string): AutoProctorCredentials {
    const clientId = environment.autoproctor.clientId;
    
    if (!clientId || clientId === 'YOUR_CLIENT_ID_HERE') {
      throw new Error('AutoProctor Client ID is not configured. Please update src/environments/environment.ts');
    }
    
    const hashedTestAttemptId = this.getHashedTestAttemptId(testAttemptId);
    
    return {
      clientId: clientId,
      testAttemptId: testAttemptId,
      hashedTestAttemptId: hashedTestAttemptId
    };
  }
}
